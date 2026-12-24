#!/usr/bin/env node
/* Checks a lesson or cheatsheet page in headless Chrome. No packages needed: Node 22 or later, and Chrome.

   node tools/check-lesson.mjs <page.html> [--only <section id>] [--widths 1920,800] [--themes light,dark] [--out <folder>]

   It goes through every step of every stepper in light and dark, opens the tooltips and the hidden answers, and
   reports: broken links, script errors, horizontal overflow, labels in a drawing that are cut off or overlap,
   empty tooltips, and arithmetic that does not come out. It writes a picture of each state. tools/README.md has more. */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { auditText } from './arithmetic.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf(`--${name}`); return i < 0 ? fallback : args.splice(i, 2)[1]; };
const only = option('only', '');
const widths = option('widths', '1920').split(',').map(Number);
const themes = option('themes', 'light,dark').split(',');
const outOption = option('out', '');
const page = args[0] && resolve(args[0]);
if (!page || !existsSync(page)) {
  console.error(page ? `not found: ${page}` : 'usage: node tools/check-lesson.mjs <page.html> [--only <section id>] [--widths 1920,800] [--themes light,dark] [--out <folder>]');
  process.exit(2);
}
const out = resolve(outOption || join(tmpdir(), `check-${basename(page, '.html')}`));
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

/* ---------- problems, each printed once with the states it was seen in ---------- */
const problems = new Map();
function report(kind, text, where) {
  const key = `${kind}|${text}`;
  if (!problems.has(key)) problems.set(key, { kind, text, where: new Set() });
  problems.get(key).where.add(where);
}

const links = spawnSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), 'verify-lesson.mjs'), page, '--links-only'], { encoding: 'utf8' });
if (links.status !== 0) for (const line of links.stderr.trim().split('\n').slice(1)) report('broken link', line.trim(), 'page');

/* ---------- Chrome ---------- */
const chromePath = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean).find(existsSync);
if (!chromePath) {
  for (const p of problems.values()) console.log(`${p.kind}: ${p.text}`);
  console.error('Chrome was not found, so only the links were checked. Set CHROME_PATH to its program file.');
  process.exit(problems.size ? 1 : 3);
}
const profile = mkdtempSync(join(tmpdir(), 'check-chrome-'));
const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars',
  '--no-first-run', '--no-default-browser-check', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--force-device-scale-factor=1',
  ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const stop = () => { try { chrome.kill(); } catch {} };
process.on('exit', () => { stop(); try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {} });
process.on('SIGINT', () => process.exit(130));
const wsUrl = await new Promise((done, fail) => {
  let text = '';
  const timer = setTimeout(() => fail(new Error('Chrome did not start within 20 seconds')), 20000);
  chrome.stderr.on('data', d => { text += d; const m = text.match(/DevTools listening on (ws:\S+)/); if (m) { clearTimeout(timer); done(m[1]); } });
  chrome.on('exit', () => fail(new Error(`Chrome stopped: ${text.slice(-400)}`)));
});
const socket = new WebSocket(wsUrl);
await new Promise((done, fail) => { socket.onopen = done; socket.onerror = () => fail(new Error('no connection to Chrome')); });
let nextId = 0;
const waiting = new Map(), listeners = [];
socket.onmessage = event => {
  const m = JSON.parse(event.data);
  if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.fail(new Error(`${w.method}: ${m.error.message}`)) : w.done(m.result); }
  else for (const l of listeners) l(m);
};
const send = (method, params = {}, sessionId) => new Promise((done, fail) => {
  const id = ++nextId; waiting.set(id, { done, fail, method }); socket.send(JSON.stringify({ id, method, params, sessionId }));
});
const pause = ms => new Promise(r => setTimeout(r, ms));

/* ---------- runs in the page and in each of its frames, before their own scripts ---------- */
function recorder() {
  const proto = CanvasRenderingContext2D.prototype, seen = new WeakMap();
  const rec = window.__check = { changes: 0, of: canvas => seen.get(canvas) || [] };
  /* A page draws a canvas again in one go. So the first thing drawn on it after a break starts a new list of labels,
     also when the page clears its canvas in a way that is not noticed here. */
  const busy = new Set();
  const start = canvas => {
    if (busy.has(canvas)) return;
    busy.add(canvas); queueMicrotask(() => busy.delete(canvas));
    seen.set(canvas, []);
  };
  const list = ctx => { start(ctx.canvas); return seen.get(ctx.canvas); };
  const box = (ctx, x0, y0, x1, y1) => {
    const t = ctx.getTransform(), p = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => [t.a * x + t.c * y + t.e, t.b * x + t.d * y + t.f]);
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  const wipe = (ctx, x, y, w, h) => {
    const b = box(ctx, x, y, x + w, y + h), c = ctx.canvas;
    if (b[0] <= 1 && b[1] <= 1 && b[2] >= c.width - 1 && b[3] >= c.height - 1) { start(c); seen.set(c, []); rec.changes++; }
  };
  const wrap = (name, before) => { const old = proto[name]; proto[name] = function (...a) { try { before(this, a); } catch {} return old.apply(this, a); }; };
  for (const name of ['fill', 'stroke', 'drawImage', 'putImageData', 'strokeRect', 'strokeText']) wrap(name, c => start(c.canvas));
  wrap('clearRect', (c, [x, y, w, h]) => wipe(c, x, y, w, h));
  wrap('fillRect', (c, [x, y, w, h]) => { start(c.canvas); if (c.globalAlpha > .95 && typeof c.fillStyle === 'string' && c.fillStyle[0] === '#') wipe(c, x, y, w, h); });
  wrap('fillText', (c, [s, x, y]) => {
    rec.changes++;
    s = String(s).trim();
    if (!s || c.globalAlpha < .25) return;
    const t = c.getTransform(), m = c.measureText(s);
    list(c).push({ s, turned: Math.abs(t.b) > .02 * Math.abs(t.a), b: box(c, x - m.actualBoundingBoxLeft, y - m.actualBoundingBoxAscent, x + m.actualBoundingBoxRight, y + m.actualBoundingBoxDescent) });
  });
  for (const side of ['width', 'height']) {
    const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, side);
    Object.defineProperty(HTMLCanvasElement.prototype, side, { ...d, set(v) { seen.set(this, []); rec.changes++; d.set.call(this, v); } });
  }
}

/* ---------- helpers that run in the page; every one gets the list of documents: the page and its frames ---------- */
function helpers() {
  const docs = () => { const all = []; (function add(w) { try { all.push(w.document); for (const f of w.document.querySelectorAll('iframe')) if (f.contentWindow) add(f.contentWindow); } catch {} })(window); return all; };
  const shown = e => !!e && e.getClientRects().length > 0 && e.ownerDocument.defaultView.getComputedStyle(e).visibility !== 'hidden';
  const inPage = e => { let r = e.getBoundingClientRect(), x = r.left, y = r.top, w = e.ownerDocument.defaultView; while (w !== window && w.frameElement) { const f = w.frameElement.getBoundingClientRect(); x += f.left + w.frameElement.clientLeft; y += f.top + w.frameElement.clientTop; w = w.parent; } return { x: x + scrollX, y: y + scrollY, width: r.width, height: r.height }; };
  const nameOf = e => e.id ? `#${e.id}` : e.closest('[id]') ? `#${e.closest('[id]').id} ${e.tagName.toLowerCase()}` : e.tagName.toLowerCase();
  const steppers = () => docs().flatMap(d => [...d.querySelectorAll('.stepnav')]).filter(shown);
  const button = (nav, word) => [...nav.querySelectorAll('button')].find(b => !b.closest('.stepCards') && (new RegExp(word, 'i').test(b.id) || new RegExp(`^\\W*${word}`, 'i').test(b.textContent.trim())));
  const roots = only => {
    if (only) { const e = document.getElementById(only); return e ? [e] : []; }
    return [document.querySelector('main') || document.body];
  };
  /* the page in pieces, each from one heading to the next */
  const pieces = only => {
    const root = roots(only)[0]; if (!root) return [];
    const all = inPage(root), heads = [...root.querySelectorAll('h1, h2')].filter(shown).map(h => ({ h, y: inPage(h).y }));
    const cuts = [{ id: root.id || 'top', y: all.y }, ...heads.filter(c => c.y > all.y + 200).map(({ h, y }) => ({ id: h.closest('section[id]')?.id || h.id || h.textContent.trim().slice(0, 30), y: y - 16 }))];
    return cuts.map((c, i) => ({ id: c.id, y: c.y, height: (cuts[i + 1]?.y ?? all.y + all.height) - c.y })).filter(c => c.height > 40);
  };
  const parts = root => [root, ...[...root.querySelectorAll('iframe')].map(f => { try { return f.contentDocument.body; } catch { return null; } }).filter(Boolean)];
  window.__h = {
    changes: () => docs().reduce((n, d) => n + (d.defaultView.__check?.changes || 0), 0),
    openAll: () => docs().forEach(d => d.querySelectorAll('details').forEach(e => { e.open = true; })),
    pieces,
    text: only => roots(only).flatMap(parts).map(p => p.innerText).join('\n'),
    scroll: y => scrollTo({ top: y, behavior: 'instant' }),
    header: () => Math.max(0, ...[...document.querySelectorAll('header, nav')].filter(e => /sticky|fixed/.test(getComputedStyle(e).position) && e.getBoundingClientRect().width > innerWidth / 2 && !e.classList.contains('stepnav')).map(e => e.offsetHeight)),
    steppers: only => steppers().map((nav, i) => ({ i, name: `stepper-${i + 1}`, hasNext: !!button(nav, 'next'), inside: !only || roots(only).some(r => r.contains(nav) || parts(r).some(p => p.contains(nav))) })),
    step: (i, word) => { const b = button(steppers()[i], word); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return false; b.click(); return true; },
    count: i => (steppers()[i].querySelector('.stepCount, .stepNumber')?.textContent || '').trim(),
    /* a stepper and what it steps through: down to the next heading of the same kind, or the end of its section */
    frame: i => {
      const nav = steppers()[i], s = nav.closest('section, article') || nav.parentElement, a = inPage(nav), b = inPage(s);
      const next = [...s.querySelectorAll('h2')].filter(shown).map(h => inPage(h).y).find(y => y > a.y + a.height);
      return { y: a.y, height: Math.max(a.height, (next ?? b.y + b.height) - a.y), text: s.innerText };
    },
    labels: () => docs().flatMap(d => [...d.querySelectorAll('canvas')].filter(shown).map(c => {
      const scale = c.getBoundingClientRect().width / c.width || 1, seen = new Set(), found = [];
      const list = (d.defaultView.__check?.of(c) || []).filter(t => { const k = t.s + t.b.map(v => Math.round(v)); if (seen.has(k)) return false; seen.add(k); return true; });
      const px = v => v * scale;
      for (const t of list) {
        const over = Math.max(-t.b[0], -t.b[1], t.b[2] - c.width, t.b[3] - c.height);
        const inside = t.b[2] > 0 && t.b[3] > 0 && t.b[0] < c.width && t.b[1] < c.height;
        if (inside && px(over) > 2) found.push(['label cut off', `${nameOf(c)}: “${t.s}” by ${Math.round(px(over))} px`]);
      }
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        if (a.turned || b.turned) continue;
        const w = Math.min(a.b[2], b.b[2]) - Math.max(a.b[0], b.b[0]), h = Math.min(a.b[3], b.b[3]) - Math.max(a.b[1], b.b[1]);
        if (px(w) < 3 || px(h) < 3) continue;
        const area = t => (t.b[2] - t.b[0]) * (t.b[3] - t.b[1]);
        if (w * h > .12 * Math.min(area(a), area(b))) found.push(['labels overlap', `${nameOf(c)}: “${a.s}” and “${b.s}”`]);
      }
      return found;
    })).flat(),
    overflow: () => docs().map(d => { const e = d.documentElement; return [d === document ? 'the page' : `the frame ${nameOf(d.defaultView.frameElement)}`, e.scrollWidth - e.clientWidth]; }).filter(([, n]) => n > 1),
    tips: only => {
      const found = [];
      for (const root of roots(only)) for (const part of parts(root)) {
        const d = part.ownerDocument, tip = d.getElementById('tip'), body = d.getElementById('tipBody') || tip;
        if (!tip) continue;
        for (const e of part.querySelectorAll('.tk, .info, .numberTip, .picLink, [data-tip], button[aria-haspopup]')) {
          if (!shown(e) || tip.contains(e) || e.closest('.stepnav')) continue;
          const before = body.innerHTML; body.innerHTML = ''; tip.classList.remove('open');
          e.click();
          const open = tip.classList.contains('open'), text = body.innerText.trim(), drawn = body.querySelector('canvas, svg, img');
          if (!open) body.innerHTML = before;
          const label = `${nameOf(e)} “${(e.getAttribute('aria-label') || e.textContent).trim().slice(0, 50)}”`;
          if (open) found.push({ label, text, empty: !text && !drawn });
          d.getElementById('tipClose')?.click(); tip.classList.remove('open');
        }
      }
      return found;
    }
  };
}

/* ---------- one page, one theme, one width ---------- */
const texts = [];
let pictures = 0;
async function run(theme, width) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  const where = widths.length > 1 ? `${theme} ${width}` : theme;
  let at = where;
  listeners.length = 0;
  let loaded;
  const load = new Promise(r => { loaded = r; });
  listeners.push(m => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Page.loadEventFired') loaded();
    if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; report('script error', `${d.exception?.description?.split('\n')[0] || d.text} (line ${d.lineNumber + 1})`, at); }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') report('console error', m.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 200), at);
  });
  const js = async (fn, ...a) => {
    const r = await call('Runtime.evaluate', { expression: `(${fn})(...${JSON.stringify(a)})`, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(`in the page: ${r.exceptionDetails.exception?.description || r.exceptionDetails.text}`);
    return r.result.value;
  };
  await call('Page.enable'); await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride', { width, height: 1080, deviceScaleFactor: 1, mobile: false });
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
  await call('Page.addScriptToEvaluateOnNewDocument', { source: `(${recorder})()` });
  await call('Page.navigate', { url: pathToFileURL(page).href });
  await Promise.race([load, pause(20000)]);
  await js(helpers.toString());
  const settle = async () => { let last = -1; for (let i = 0; i < 25; i++) { await pause(90); const n = await js(() => window.__h.changes()); if (n === last) return; last = n; } };
  /* pictures as the learner's window shows them, under the page's own header: one, or a few when the piece is taller */
  const shoot = async (name, piece, most) => {
    const head = await js(() => window.__h.header()), view = 1080 - head;
    const count = Math.min(most, Math.max(1, Math.ceil((piece.height - 60) / view)));
    for (let k = 0; k < count; k++) {
      await js(y => window.__h.scroll(y), Math.max(0, piece.y - head + k * view));
      await settle(); await look();
      const { data } = await call('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(out, `${name}${count > 1 ? `-${'abcdefgh'[k]}` : ''}.png`.replace(/[^\w.-]+/g, '-')), Buffer.from(data, 'base64')); pictures++;
    }
  };
  const look = async () => { for (const [kind, text] of await js(() => window.__h.labels())) report(kind, text, at); };
  await js(() => window.__h.openAll());
  await settle();
  for (const [what, n] of await js(() => window.__h.overflow())) report('horizontal overflow', `${what} is ${n} px wider than the window`, at);

  const first = theme === themes[0] && width === widths[0];
  const tooltips = async () => { for (const t of await js(o => window.__h.tips(o), only)) { if (t.empty) report('empty tooltip', t.label, at); texts.push([`tooltip ${t.label}`, t.text]); } };

  const pieces = await js(o => window.__h.pieces(o), only);
  if (!pieces.length) throw new Error(`nothing to check${only ? `: no element has the id ${only}` : ''}`);
  for (const [i, p] of pieces.entries()) await shoot(`${theme}-${width}-${String(i).padStart(2, '0')}-${p.id}`, p, 6);
  if (first) { texts.push(['page', await js(o => window.__h.text(o), only)]); await tooltips(); }
  for (const nav of await js(o => window.__h.steppers(o), only)) {
    if (!nav.inside || !nav.hasNext) continue;
    for (let n = 0; n < 40 && await js(i => window.__h.step(i, 'back'), nav.i); n++);
    for (let n = 1; n <= 40; n++) {
      await settle();
      at = `${where}, ${nav.name} step ${n}`;
      const f = await js(i => window.__h.frame(i), nav.i);
      await shoot(`${theme}-${width}-${nav.name}-step-${String(n).padStart(2, '0')}`, f, 2);
      for (const [what, k] of await js(() => window.__h.overflow())) report('horizontal overflow', `${what} is ${k} px wider than the window`, at);
      if (first) { texts.push([`${nav.name} step ${n}`, f.text]); await tooltips(); }
      if (!await js(i => window.__h.step(i, 'next'), nav.i)) break;
    }
    at = where;
  }
  await send('Target.closeTarget', { targetId });
}

try { for (const width of widths) for (const theme of themes) await run(theme, width); }
catch (e) { console.error(`the check stopped: ${e.message}`); process.exitCode = 2; }

/* ---------- arithmetic ---------- */
let sums = 0;
const done = new Set();
for (const [where, text] of texts) for (const r of auditText(text)) {
  if (done.has(r.line)) continue;
  done.add(r.line); sums++;
  if (r.problem) report(r.problem, r.line, where);
}
writeFileSync(join(out, 'text.txt'), [...new Map(texts.map(([w, t]) => [t, w]))].map(([t, w]) => `===== ${w}\n${t}\n`).join('\n'));

/* ---------- result ---------- */
const order = ['broken link', 'script error', 'console error', 'wrong result', 'empty tooltip', 'horizontal overflow', 'label cut off', 'labels overlap', '“=” with a rounded result', 'last digit differs'];
const sorted = [...problems.values()].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
let kind = '';
for (const p of sorted) {
  if (p.kind !== kind) console.log(`\n${(kind = p.kind).toUpperCase()}`);
  const w = [...p.where];
  console.log(`  ${p.text}\n      ${w.slice(0, 2).join(' · ')}${w.length > 2 ? ` · and ${w.length - 2} more` : ''}`);
}
console.log(`\n${problems.size ? `${problems.size} to look at` : 'Nothing found'}. ${sums} sums checked, ${pictures} pictures and text.txt in ${out}`);
process.exit(process.exitCode || (problems.size ? 1 : 0));
