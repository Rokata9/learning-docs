#!/usr/bin/env node
/* Compiles and runs all Rust code of a lesson, and compares it with what the page says.
     node tools/check-lesson.mjs lesson-01-read-the-command.html

   Every <pre class="rust"> needs data-check:
     main      statements inside main (`words` and `ExitCode` exist)
     file      items at the top level of a file
     example   statements inside main, after the items of the example program, <pre id="code">
     solution  statements inside main, after the items of the solution's src/command.rs
     project   part of the solution: data-file="src/x.rs" is a whole file, data-tests="src/x.rs" is added to it
     part      lines from the solution: each one must stand in the file data-of="src/x.rs".
               data-of="example": lines from the example program
   data-before / data-after: extra code around the block that the page does not show.
   data-expect: "error" (does not compile), "panic" (stops while running) or "warning" (runs, but the compiler warns).
     The next <pre class="out"> must show the real message. Without it, the block must compile and run.
   <pre class="out" data-session>: "$ command" lines and their output, run with the solution.
     Leave data-session out for commands that open apps or wait for keys.
     data-session="Code" runs only when the app Code is open. Otherwise the checker says "skip".
   <pre class="out" data-example-session="desks">: the same with the example program under the name desks. All its
     commands run one after the other in one empty folder. <kbd>window</kbd> marks what the reader types, then Enter.
   <pre data-setup>: commands that change the project, such as cargo add. They run before the checks.
   <pre data-put="home:PATH"> or "example:PATH">: a sample file. It is written to the home folder of the
     sessions, or next to the example program and the blocks.
   <b data-passed>9 passed</b>: must be the real number of tests in the solution.
   Step-through, if the page has one: runExample(words) and `commands` between
     the comments "example:start" and "example:end". Its last step must match the real program.
   The solution builds on the files of the earlier lessons, so show only the files that change. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFile } from 'node:child_process';

const page = path.resolve(process.argv[2] ?? '');
if (!process.argv[2] || !fs.existsSync(page)) { console.error('Usage: node tools/check-lesson.mjs <lesson.html>'); process.exit(2); }
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'rust-lesson-'));
const folder = name => { const d = path.join(work, name); fs.mkdirSync(d, { recursive: true }); return d; };
const run = (cmd, args, cwd, env = {}) => new Promise(done => execFile(cmd, args, { cwd, timeout: 90000, maxBuffer: 1 << 26, env: { ...process.env, ...env } },
  (e, out, err) => done({ code: e ? e.code ?? 'stopped' : 0, out, err, all: out + err })));
const decode = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
let failed = 0;
const report = (ok, name, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || !detail ? '' : '\n     ' + detail.trim().slice(0, 1200).replaceAll('\n', '\n     ')}`); };

const read = file => {
  const html = fs.readFileSync(file, 'utf8');
  const blocks = [...html.matchAll(/<pre class="rust"([^>]*)>([\s\S]*?)<\/pre>/g)].map(m => ({
    ...Object.fromEntries([...m[1].matchAll(/data-(\w+)="([^"]*)"/g)].map(a => [a[1], decode(a[2])])),
    code: decode(m[2]), line: html.slice(0, m.index).split('\n').length,
    shown: decode(html.slice(m.index + m[0].length).match(/^(?:(?!<pre class="rust")[\s\S])*?<pre class="out">([\s\S]*?)<\/pre>/)?.[1] ?? ''),
  }));
  return { html, blocks, setup: [...html.matchAll(/<pre[^>]* data-setup[^>]*>([\s\S]*?)<\/pre>/g)].flatMap(m => decode(m[1]).split('\n').filter(l => l.trim())) };
};
const { html, blocks } = read(page);
const samples = [...html.matchAll(/<pre[^>]* data-put="(home|example):([^"]+)"[^>]*>([\s\S]*?)<\/pre>/g)].map(m => ({ where: m[1], name: m[2], text: decode(m[3]) }));
const putSamples = (where, d) => { for (const s of samples.filter(s => s.where === where)) { const f = path.join(d, s.name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s.text); } };

/* The solution: files of all lessons up to this one. A later file replaces an earlier one; tests are added. */
const files = {}, tests = {}, setup = [];
for (const name of fs.readdirSync(path.dirname(page)).filter(n => /^lesson-.*\.html$/.test(n) && n <= path.basename(page)).sort()) {
  const lesson = read(path.join(path.dirname(page), name));
  setup.push(...lesson.setup);
  for (const b of lesson.blocks) {
    if (b.file) files[b.file] = b.code;
    if (b.tests) (tests[b.tests] ??= []).push(b.code);
  }
}

const inMain = (before, b) => `${b.expect === 'warning' ? '' : '#![allow(unused)]\n'}${before}\nfn main() -> std::process::ExitCode {\n    let words: Vec<String> = std::env::args().skip(1).collect();\n${b.before ?? ''}\n${b.code}\n${b.after ?? ''}\n    std::process::ExitCode::SUCCESS\n}\n`;
const example = decode(html.match(/<pre id="code"[^>]*>([\s\S]*?)<\/pre>/)?.[1] ?? '');
const programs = {
  main: b => inMain('use std::process::ExitCode;', b),
  file: b => `#![allow(unused)]\n${b.before ?? ''}\n${b.code}\n${b.after ?? ''}\nfn main() {}\n`,
  example: b => inMain(example.slice(0, example.indexOf('fn main()')), b),
  solution: b => inMain(files['src/command.rs'].replace(/^\/\/!.*\n/gm, ''), b),
};

/* All blocks and the example are programs of one package, so one build compiles them together. */
const checkBlocks = async toml => {
  const d = folder('blocks'), bins = folder('blocks/src/bin'), programsOf = blocks.filter(b => programs[b.check]);
  fs.writeFileSync(path.join(d, 'Cargo.toml'), toml.replace('name = "fav"', 'name = "blocks"'));
  putSamples('example', d);
  for (const b of programsOf) fs.writeFileSync(path.join(bins, `line_${b.line}.rs`), programs[b.check](b));
  if (example) fs.writeFileSync(path.join(bins, 'example.rs'), example);
  const built = await run('cargo', ['build', '--bins', '--keep-going', '--message-format=json'], d);
  const said = {}, ready = new Set();
  for (const m of built.out.split('\n').filter(l => l.startsWith('{')).map(l => JSON.parse(l))) {
    if (m.reason === 'compiler-message') said[m.target.name] = (said[m.target.name] ?? '') + m.message.rendered;
    if (m.reason === 'compiler-artifact' && m.executable) ready.add(m.target.name);
  }
  const start = (name, words = []) => run(path.join(d, 'target/debug', name), words, d);

  await Promise.all(blocks.map(async b => {
    const name = `line ${b.line}: ${b.check}${b.expect ? ', expects ' + b.expect : ''}`, bin = `line_${b.line}`;
    if (b.check === 'project') return report(Boolean(b.file || b.tests), name, 'needs data-file or data-tests');
    if (b.check === 'part') { const real = ((b.of === 'example' ? example : files[b.of]) ?? '').split('\n'), no = b.code.split('\n').filter(l => l.trim() && !real.includes(l)); return report(!no.length, `${name} of ${b.of}`, `not in that file: ${no.join(' | ')}`); }
    if (!programs[b.check]) return report(false, `line ${b.line}`, 'data-check is missing or unknown');
    const messages = b.shown.split('\n').filter(Boolean), compiler = said[bin] ?? '';
    const shows = text => { const no = messages.length ? messages.filter(m => !text.includes(m)) : ['(the page shows no message)']; return [!no.length, `not in the real output: ${no.join(' | ')}\n${text}`]; };
    if (b.expect === 'error') { const [ok, why] = shows(compiler); return report(!ready.has(bin) && ok, name, why); }
    if (!ready.has(bin)) return report(false, name, compiler || built.err);
    const ran = await start(bin);
    if (b.expect === 'panic') { const [ok, why] = shows(ran.err); return report(ran.code !== 0 && ok, name, why); }
    if (b.expect === 'warning') { const [ok, why] = shows(compiler); return report(ran.code === 0 && ok, name, why); }
    report(!/panicked at/.test(ran.err), name, ran.err);
  }));

  if (!example) return;
  const format = await run('rustfmt', ['--check', '--edition', '2024', 'src/bin/example.rs'], d); report(format.code === 0, 'example: rustfmt', format.all);
  report(ready.has('example') && !said.example, 'example: compiles without warnings', said.example);
  for (const s of ready.has('example') ? html.matchAll(/<pre class="out" data-example-session="([^"]+)">([\s\S]*?)<\/pre>/g) : []) {
    const room = folder('session'), bin = folder('session-bin');
    fs.copyFileSync(path.join(d, 'target/debug/example'), path.join(bin, s[1]));
    for (const shown of s[2].split(/^\$ /m).filter(p => p.trim())) {
      const [command, ...rest] = shown.trimEnd().split('\n'), typed = [...shown.matchAll(/<kbd>(.*?)<\/kbd>/g)].map(m => decode(m[1]) + '\\n').join('');
      /* The typed text comes from printf, not from a keyboard, so the terminal does not repeat it. */
      const want = decode(rest.join('\n').replace(/<kbd>.*?<\/kbd>\n?/g, ''));
      const got = (await run('sh', ['-c', `printf '${typed}' | { ${decode(command)}; } 2>&1`], room, { PATH: `${bin}:${process.env.PATH}` })).out.trimEnd();
      report(got === want, `example: $ ${command}`, `page:\n${want}\nreal:\n${got}`);
    }
  }
  const js = html.match(/\/\* example:start \*\/([\s\S]*?)\/\* example:end \*\//)?.[1];
  if (!ready.has('example') || !js) return;
  const stage = vm.createContext({ source: example.replace(/\n$/, '').split('\n') });
  vm.runInContext(`${js}\nglobalThis.steps = runExample; globalThis.list = commands;`, stage);
  for (const command of stage.list) {
    const words = command.split(' ').filter(Boolean), last = stage.steps(words).at(-1).now, real = await start('example', words);
    report(last.stdout === real.out.trimEnd() && last.stderr === real.err.trimEnd() && last.exit === String(real.code), `step-through: ${command || '(no words)'}`,
      `page: ${JSON.stringify(last)}\nreal: ${JSON.stringify(real)}`);
  }
};

const checkSolution = async d => {
  const home = folder('home'); // sessions get an empty home folder, never yours
  putSamples('home', home);
  for (const [name, code] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(d, name)), { recursive: true });
    fs.writeFileSync(path.join(d, name), [code, ...(tests[name] ?? [])].map(t => t.trimEnd()).join('\n\n') + '\n');
  }
  const format = await run('cargo', ['fmt', '--check'], d); report(format.code === 0, 'solution: cargo fmt', format.all);
  const lint = await run('cargo', ['clippy', '--all-targets', '--', '-D', 'warnings'], d); report(lint.code === 0, 'solution: cargo clippy, no warnings', lint.err);
  const built = await run('cargo', ['build'], d); report(built.code === 0, 'solution: cargo build', built.err);
  const tested = await run('cargo', ['test'], d); report(tested.code === 0, 'solution: cargo test', tested.all);
  const passed = tested.out.match(/\d+ passed/)?.[0];
  for (const m of html.matchAll(/<b data-passed>([^<]*)<\/b>/g)) report(m[1] === passed, `the page says "${m[1]}"`, `real: ${passed}`);
  if (built.code) return;
  for (const s of html.matchAll(/<pre class="out" data-session(?:="([^"]*)")?>([\s\S]*?)<\/pre>/g)) {
    if (s[1] && (await run('pgrep', ['-q', '-x', s[1]], d)).code) { console.log(`skip a session that needs ${s[1]}: open the app and run this again`); continue; }
    for (const part of decode(s[2]).split(/^\$ /m).filter(p => p.trim())) {
      const [command, ...rest] = part.trimEnd().split('\n'), want = rest.join('\n').trimEnd();
      const got = (await run('sh', ['-c', `{ ${command}; } 2>&1`], d, { HOME: home, PATH: `${d}/target/debug:${process.env.PATH}` })).out.trimEnd();
      report(got === want, `$ ${command}`, `page:\n${want}\nreal:\n${got}`);
    }
  }
};

const fav = folder('fav');
for (const command of ['cargo init --name fav', ...setup]) {
  const done = await run('sh', ['-c', command], fav);
  if (done.code) report(false, command, done.err);
}
await Promise.all([checkBlocks(fs.readFileSync(path.join(fav, 'Cargo.toml'), 'utf8')), checkSolution(fav)]);
if (failed) console.log(`\n${failed} failed. The files are in ${work}`);
else { fs.rmSync(work, { recursive: true, force: true }); console.log('\nAll good.'); }
process.exit(failed ? 1 : 0);
