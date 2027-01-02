/* Finds "a op b = c" in the text of a page and works it out again. Used by check-lesson.mjs.
   It reads + − × ÷ / √ | |, powers ² ³, brackets, and min, max, abs, length, clamp, smoothstep. A line that it
   cannot read in full is skipped, never guessed. The dot “ · ” separates parts of a line in the lessons, so it ends a
   sum here and does not multiply. */

const FUNCTIONS = {
  min: Math.min, max: Math.max, abs: Math.abs, sqrt: Math.sqrt, length: Math.hypot,
  clamp: (x, a, b) => Math.min(b, Math.max(a, x)),
  smoothstep: (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
};
const TOKEN = /\s*(?:(\d+(?:\.\d+)?)(?:\s*(?:pt|px|s|ms)\b)?|(min|max|abs|sqrt|length|clamp|smoothstep)(?=\s*\()|([+−\-–×*÷/()|,√²³]))/y;

function tokens(text) {
  const list = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.length) {
    const from = TOKEN.lastIndex, m = TOKEN.exec(text);
    if (!m) return text.slice(from).trim() ? null : list;
    list.push(m[1] !== undefined ? { n: +m[1] } : m[2] ? { f: m[2] } : { o: ({ '−': '-', '–': '-', '×': '*', '÷': '/' })[m[3]] || m[3] });
  }
  return list;
}

/* the value of an expression, and how many operations it has; null when it is not one */
function work(text) {
  const t = tokens(text);
  if (!t || !t.length) return null;
  let i = 0, count = 0, bars = 0;
  const op = (...s) => t[i]?.o && s.includes(t[i].o);
  const need = s => { if (!op(s)) throw 0; i++; };
  function sum() { let v = product(); while (op('+', '-')) { const o = t[i++].o; count++; const w = product(); v = o === '+' ? v + w : v - w; } return v; }
  function product() { let v = signed(); while (op('*', '/')) { const o = t[i++].o; count++; const w = signed(); v = o === '*' ? v * w : v / w; } return v; }
  function signed() { if (op('-')) { i++; return -signed(); } if (op('+')) { i++; return signed(); } return power(); }
  function power() { let v = atom(); while (op('²', '³')) { v = t[i++].o === '²' ? v * v : v ** 3; count++; } return v; }
  function atom() {
    const k = t[i];
    if (!k) throw 0;
    if (k.n !== undefined) { i++; return k.n; }
    if (k.f) { i++; need('('); const a = [sum()]; while (op(',')) { i++; a.push(sum()); } need(')'); count++; return FUNCTIONS[k.f](...a); }
    if (k.o === '√') { i++; count++; return Math.sqrt(atom()); }
    if (k.o === '(') { i++; const v = sum(); need(')'); return v; }
    if (k.o === '|' && !bars) { i++; bars = 1; const v = sum(); need('|'); bars = 0; count++; return Math.abs(v); }
    throw 0;
  }
  try { const v = sum(); return i === t.length && Number.isFinite(v) ? { v, count } : null; } catch { return null; }
}

/* the longest end of a piece that is an expression: "Half the width 58.44 ÷ 2" gives "58.44 ÷ 2" */
function ending(piece) {
  const starts = [...piece.matchAll(/(?<![\w.])(?=[\d(√|−-]|(?:min|max|abs|sqrt|length|clamp|smoothstep)\s*\()/g)].map(m => m.index);
  for (const s of starts) {
    const before = piece.slice(0, s).trimEnd();
    /* cut in the middle of a longer expression, or glued to a name such as f(3 + 4): leave it */
    if (/[+−–×*÷/(,√|²³^=≈<>≤≥%°]$/.test(before) || (piece[s] === '(' && /\w$/.test(piece.slice(0, s)))) continue;
    const r = work(piece.slice(s));
    if (r) return /[\p{L}\d)]\s+$/u.test(piece.slice(0, s)) && /^[−-]/.test(piece.slice(s)) ? null : r;
  }
  return null;
}

export function auditText(text) {
  const results = [];
  for (const raw of text.split(/[\n\t;]+/)) {
    /* 82 992, with a thin space for the thousands, is one number */
    const line = raw.replace(/(?<=\d)\u202f(?=\d{3}(?!\d))/g, '').replace(/\u00a0|\u202f|\u2009/g, ' ').replace(/\s+/g, ' ').trim();
    if (!/[=≈]/.test(line) || /[%°]/.test(line)) continue;
    const pieces = line.split(/([=≈])/);
    for (let k = 1; k < pieces.length; k += 2) {
      const left = ending(pieces[k - 1]);
      const m = pieces[k + 1].match(/^\s*([−+-]?)\s*(\d+(?:\.(\d+))?)(?!\s*[\d.])\s*(.*)$/) || pieces[k + 1].match(/^\s*\(([−-])(\d+(?:\.(\d+))?)\)(.*)$/);
      if (!left || !left.count || !m) continue;
      /* the right side goes on with an operation, "= 3 × 4": it is worked out in its own turn */
      if (/^(?:(?:pt|px|s|ms)\s*)?[+−–×*÷/²³]/.test(m[4])) continue;
      const shown = (m[1] === '−' || m[1] === '-' ? -1 : 1) * +m[2], digits = (m[3] || '').length;
      const gap = Math.abs(left.v - shown), half = .5 * 10 ** -digits;
      const exact = gap < 1e-9 * Math.max(1, Math.abs(shown));
      results.push({
        line: `${pieces[k - 1].trim()} ${pieces[k]} ${pieces[k + 1].trim()}`.slice(0, 200),
        /* “≈” off by one in the last digit: the page went on with more digits than it shows */
        problem: gap > half * 1.0001 + 1e-12 ? (pieces[k] === '≈' && gap <= 3.2 * half ? 'last digit differs' : 'wrong result') : pieces[k] === '=' && !exact ? '“=” with a rounded result' : ''
      });
      if (results.at(-1).problem) results.at(-1).line += `   (it is ${+left.v.toPrecision(10)})`;
    }
  }
  return results;
}
