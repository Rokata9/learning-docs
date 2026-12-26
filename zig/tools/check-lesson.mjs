#!/usr/bin/env node
/* Compiles and runs all Zig code of a lesson, and compares it with what the page says.
     node tools/check-lesson.mjs lesson-01-read-the-command.html

   Every <pre class="zig"> needs data-check:
     main      statements inside main (`init` and `args` exist)
     file      declarations at the top level of a file
     example   statements inside main of the example program, <pre id="code">
     solution  statements inside main, after the declarations of the solution's src/root.zig
     project   part of the solution: data-file="src/x.zig" is a whole file, data-tests="src/x.zig" is added to it
   data-before / data-after: extra code around the block that the page does not show.
   data-expect: "error" (does not compile) or "panic" (fails while running): the next <pre class="out"> must show the real message;
     or "silent" (runs and prints nothing). Without it, the block must compile and run.
   <pre class="out" data-session>: "$ command" lines and their output, run with the solution.
     Leave data-session out for commands that open apps or wait for keys.
   <pre data-put="home:PATH"> or "example:PATH">: a sample file. It is written to the home folder of the
     sessions, or next to the example program and the blocks.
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
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'zig-lesson-'));
const folder = name => { const d = path.join(work, name); fs.mkdirSync(d, { recursive: true }); return d; };
const run = (cmd, args, cwd, env = {}) => new Promise(done => execFile(cmd, args, { cwd, timeout: 50000, env: { ...process.env, ...env } },
  (e, out, err) => done({ code: e ? e.code ?? 'stopped' : 0, out, err, all: out + err })));
const decode = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
let failed = 0;
const report = (ok, name, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok || !detail ? '' : '\n     ' + detail.trim().slice(0, 900).replaceAll('\n', '\n     ')}`); };

const read = file => {
  const html = fs.readFileSync(file, 'utf8');
  const blocks = [...html.matchAll(/<pre class="zig"([^>]*)>([\s\S]*?)<\/pre>/g)].map(m => ({
    ...Object.fromEntries([...m[1].matchAll(/data-(\w+)="([^"]*)"/g)].map(a => [a[1], decode(a[2])])),
    code: decode(m[2]), line: html.slice(0, m.index).split('\n').length,
    shown: decode(html.slice(m.index + m[0].length).match(/^(?:(?!<pre class="zig")[\s\S])*?<pre class="out">([\s\S]*?)<\/pre>/)?.[1] ?? ''),
  }));
  return { html, blocks };
};
const { html, blocks } = read(page);
const samples = [...html.matchAll(/<pre[^>]* data-put="(home|example):([^"]+)"[^>]*>([\s\S]*?)<\/pre>/g)].map(m => ({ where: m[1], name: m[2], text: decode(m[3]) }));
const putSamples = (where, d) => { for (const s of samples.filter(s => s.where === where)) { const f = path.join(d, s.name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s.text); } };

/* The solution: files of all lessons up to this one. A later file replaces an earlier one; tests are added. */
const files = {}, tests = {};
for (const name of fs.readdirSync(path.dirname(page)).filter(n => /^lesson-.*\.html$/.test(n) && n <= path.basename(page)).sort())
  for (const b of read(path.join(path.dirname(page), name)).blocks) {
    if (b.file) files[b.file] = b.code;
    if (b.tests) (tests[b.tests] ??= []).push(b.code);
  }

const std = 'const std = @import("std");\n';
const inMain = (before, b) => `${before}\npub fn main(init: std.process.Init) !u8 {\n    const args = try init.minimal.args.toSlice(init.arena.allocator());\n    _ = &args;\n${b.before ?? ''}\n${b.code}\n${b.after ?? ''}\nreturn 0;\n}\n`;
const example = decode(html.match(/<pre id="code"[^>]*>([\s\S]*?)<\/pre>/)?.[1] ?? '');
const programs = {
  main: b => inMain(std, b),
  file: b => `${std}${b.code}\npub fn main() void {\n${[...b.code.matchAll(/^(?:pub )?(const|fn) (\w+)/gm)].map(m => `    _ = ${m[1] === 'fn' ? '&' : ''}${m[2]};`).join('\n')}\n}\n`,
  example: b => inMain(example.slice(0, example.indexOf('pub fn main')), b),
  solution: b => inMain(files['src/root.zig'], b),
};

const checkBlock = async b => {
  const name = `line ${b.line}: ${b.check}${b.expect ? ', expects ' + b.expect : ''}`;
  if (b.check === 'project') return report(Boolean(b.file || b.tests), name, 'needs data-file or data-tests');
  if (!programs[b.check]) return report(false, `line ${b.line}`, 'data-check is missing or unknown');
  const d = folder(`line-${b.line}`);
  fs.writeFileSync(path.join(d, 'x.zig'), programs[b.check](b)); putSamples('example', d);
  const built = await run('zig', ['build-exe', 'x.zig', '--cache-dir', 'cache', '-femit-bin=x'], d);
  const messages = b.shown.split('\n').filter(Boolean), missing = text => messages.length ? messages.filter(m => !text.includes(m)) : ['(the page shows no message)'];
  if (b.expect === 'error') { const m = missing(built.err); return report(built.code !== 0 && !m.length, name, `not in the real output: ${m.join(' | ')}\n${built.err}`); }
  if (built.code !== 0) return report(false, name, built.err);
  const ran = await run('./x', [], d);
  if (b.expect === 'panic') { const m = missing(ran.err); return report(ran.code !== 0 && !m.length, name, `not in the real output: ${m.join(' | ')}\n${ran.err}`); }
  if (b.expect === 'silent') return report(ran.code === 0 && !ran.all, name, ran.all);
  report(!/panic: /.test(ran.err), name, ran.err);
};

const checkSolution = async () => {
  if (!Object.keys(files).length) return;
  const d = folder('fav'), home = folder('home'); // sessions get an empty home folder, never yours
  putSamples('home', home);
  const init = await run('zig', ['init'], d);
  if (init.code) return report(false, 'zig init', init.err);
  for (const [name, code] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(d, name)), { recursive: true });
    fs.writeFileSync(path.join(d, name), [code, ...(tests[name] ?? [])].map(t => t.trimEnd()).join('\n\n') + '\n');
  }
  const format = await run('zig', ['fmt', '--check', 'src'], d); report(format.code === 0, 'solution: zig fmt', format.all);
  const built = await run('zig', ['build'], d); report(built.code === 0, 'solution: zig build', built.err);
  const tested = await run('zig', ['build', 'test'], d); report(tested.code === 0, 'solution: zig build test', tested.err);
  if (built.code) return;
  for (const s of html.matchAll(/<pre class="out" data-session>([\s\S]*?)<\/pre>/g))
    for (const part of decode(s[1]).split(/^\$ /m).filter(p => p.trim())) {
      const [command, ...rest] = part.trimEnd().split('\n'), want = rest.join('\n').trimEnd();
      const got = (await run('sh', ['-c', `{ ${command}; } 2>&1`], d, { HOME: home, PATH: `${d}/zig-out/bin:${process.env.PATH}` })).out.trimEnd();
      report(got === want, `$ ${command}`, `page:\n${want}\nreal:\n${got}`);
    }
};

const checkExample = async () => {
  if (!example) return;
  const d = folder('example'); fs.writeFileSync(path.join(d, 'x.zig'), example); putSamples('example', d);
  const format = await run('zig', ['fmt', '--check', 'x.zig'], d); report(format.code === 0, 'example: zig fmt', format.all);
  const built = await run('zig', ['build-exe', 'x.zig'], d); report(built.code === 0, 'example: compiles', built.err);
  const js = html.match(/\/\* example:start \*\/([\s\S]*?)\/\* example:end \*\//)?.[1];
  if (built.code || !js) return;
  const page = vm.createContext({ source: example.replace(/\n$/, '').split('\n') });
  vm.runInContext(`${js}\nglobalThis.steps = runExample; globalThis.list = commands;`, page);
  for (const command of page.list) {
    const words = command.split(' ').filter(Boolean), last = page.steps(words).at(-1).now, real = await run('./x', words, d);
    report(last.stdout === real.out.trimEnd() && last.stderr === real.err.trimEnd() && last.exit === String(real.code), `step-through: ${command || '(no words)'}`,
      `page: ${JSON.stringify(last)}\nreal: ${JSON.stringify(real)}`);
  }
};

await Promise.all([...blocks.map(checkBlock), checkSolution(), checkExample()]);
if (failed) console.log(`\n${failed} failed. The files are in ${work}`);
else { fs.rmSync(work, { recursive: true, force: true }); console.log('\nAll good.'); }
process.exit(failed ? 1 : 0);
