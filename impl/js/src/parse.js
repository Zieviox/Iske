// Layout text to a node tree. Pure: every problem goes to warn(message).

import { LETTER, MODS, DRAWER } from './grammar.js';

// Modifiers start with "--". A keyboard's — or – counts too, but only when everything after
// it is a modifier, so a dash in a title stays text.
export function tokenize(s) {
  const out = [];
  const re = /"([^"]*)"|'([^']*)'|\S+/g;
  let m;
  while ((m = re.exec(s))) {
    if (m[1] !== undefined) out.push({ q: m[1] });
    else if (m[2] !== undefined) out.push({ q: m[2] });
    else if (m[0] === '--') out.push({ t: '--' });
    else if (/^--[^-]/.test(m[0])) out.push({ t: '--' }, { t: m[0].slice(2) });
    else out.push({ t: m[0] });
  }
  return out;
}

const isTok = (x, list) => x.t !== undefined && list.includes(x.t);
const isRef = x => x.t !== undefined && /^[@$]/.test(x.t);
const text = x => x.t ?? x.q;

export function newNode(line) {
  return {
    line, title: '', titleRef: null,
    kind: null, kS: null, input: null, iS: null, inh: null,
    nav: null, help: null, helpRef: null,
    refs: [], dir: null, mods: [], children: [], range: null,
    isDef: false, params: [],
  };
}

function parseMod(x, n, warn) {
  if (x.q !== undefined) {
    n.help = x.q;
    return;
  }
  if (isRef(x)) {
    n.helpRef = x.t;
    return;
  }
  // Its source is data (hd@DATA) or, inside a reusable piece, a passed-in value (hd$picked).
  const m = (x.t || '').match(/^([a-z]+?)(?:([@$])([\w./]+)(-[^\s]*)?|(\d+(?:\.\d+)?))?$/);
  if (!m || !(MODS.includes(m[1]) || DRAWER.test(m[1]))) {
    warn(`line ${n.line}: unknown modifier "${text(x)}"`);
    return;
  }
  const val = m[4] === undefined ? undefined : m[4].slice(1);
  n.mods.push({ id: m[1], src: m[3] ? m[2] + m[3] : null, val, num: m[5] ? +m[5] : null });
}

const isMod = x => x.q !== undefined || isRef(x) || /^([a-z]+?)(?:@[\w./]+(-\S*)?|\d+(\.\d+)?)?$/.test(x.t || '');
const dashAt = tk => tk.findIndex((x, i) => isTok(x, ['—', '–']) && i < tk.length - 1 && tk.slice(i + 1).every(isMod));

function takeMods(tk, n, warn) {
  let at = tk.findIndex(x => isTok(x, ['--']));
  if (at < 0) at = dashAt(tk);
  if (at < 0) return tk;
  tk.slice(at + 1).forEach(x => parseMod(x, n, warn));
  return tk.slice(0, at);
}

function takeHelp(tk, n) {
  const last = tk[tk.length - 1];
  if (tk.length > 1 && last.q !== undefined) {
    n.help = last.q;
    tk.pop();
  }
}

function takeNav(tk, n) {
  const at = tk.findIndex(x => isTok(x, ['>', '>>', '<']));
  if (at < 0) return tk;
  const to = tk.slice(at + 1).map(text).join(' ');
  n.nav = { type: tk[at].t, to };
  return tk.slice(0, at);
}

function takeRefs(tk, n) {
  while (tk.length && isRef(tk[tk.length - 1])) n.refs.unshift(tk.pop().t);
  const last = tk[tk.length - 1];
  if (n.refs.length && last && isTok(last, [':', '::'])) {
    n.dir = last.t;
    tk.pop();
  }
}

// A range like 60,200: lowest and highest value. A range alone makes the line a slider
// ("UI scale 60,200 :: @SCALE"); there is no slider letter (Gtex 2026-12-13, "just use the range").
function takeRange(tk, n) {
  const last = tk[tk.length - 1];
  const m = last && last.t && last.t.match(/^(-?[\d.]+),(-?[\d.]+)$/);
  if (!m) return;
  n.range = [+m[1], +m[2]];
  tk.pop();
}

// "!rise>" plays rise when the line appears, "!rise<" when it goes, "!rise" both
// (on a drawer or panel heading it replaces the default motion).
function takeAnims(tk, n) {
  n.anim = {};
  return tk.filter(x => {
    const m = x.t && x.t.match(/^!([\w-]+)([<>]?)$/);
    if (!m) return true;
    if (m[2] !== '<') n.anim.open = m[1];
    if (m[2] !== '>') n.anim.close = m[1];
    return false;
  });
}

// "Find U ctrl+k f3 >> Find": the words after U are its triggers (keys, hover, hold, rclick).
// "## Route Map ~map": a custom element (SPEC 11.2); the app draws "map" itself.
function takeCustom(tk, n) {
  const at = tk.findIndex(x => x.t !== undefined && /^~[a-z][\w-]*$/.test(x.t));
  if (at >= 0) n.custom = tk.splice(at, 1)[0].t.slice(1);
}

function takeTriggers(tk, n) {
  const at = tk.findIndex(x => x.t === 'U');
  if (at < 0 || at === tk.length - 1) return;
  n.triggers = tk.splice(at + 1).map(x => text(x).toLowerCase());
}

function takeLetters(tk) {
  const found = [];
  while (tk.length) {
    const x = tk[tk.length - 1];
    const m = x.t && x.t.match(LETTER);
    if (!m) break;
    const id = m[2] || m[3];
    found.unshift({ id: m[1] || null, style: id ? id.replace(/^_/, '') : null });
    tk.pop();
  }
  return found;
}

// Order matters: input letters after L (or C, chips) pass down to the children,
// letters before L (or with no L) belong to the line itself.
function applyLetters(letters, n, warn) {
  let afterL = false;
  letters.forEach(l => {
    if (!l.id) n.iS = l.style;
    else if ('LTICU'.includes(l.id)) {
      if (n.kind) warn(`line ${n.line}: two structure letters (${n.kind}, ${l.id})`);
      n.kind = l.id;
      n.kS = l.style;
      afterL = afterL || l.id === 'L' || l.id === 'C';
    } else if (afterL) {
      n.inh = { input: l.id, iS: l.style };
    } else {
      n.input = l.id;
      n.iS = l.style;
    }
  });
  if (n.kind === 'L' && n.input) warn(`line ${n.line}: "${n.input}" before L belongs to the list itself, which isn't drawn yet`);
}

// A title can be data (@NAME). On a list, "Theme @THEMES" is a caption
// (Theme) and the data the list repeats over (@THEMES).
function takeTitle(tk, n) {
  const words = tk.map(text);
  const last = words[words.length - 1] || '';
  const one = tk.length === 1 && tk[0].t !== undefined && /^[@$]/.test(words[0]);
  if (one) n.titleRef = words[0];
  else if ('LC'.includes(n.kind) && n.kind && tk.length > 1 && /^[@$][A-Za-z]/.test(last)) {
    n.titleRef = last;
    n.title = words.slice(0, -1).join(' ');
  } else n.title = words.join(' ');
}

function parseLine(body, line, warn) {
  const n = newNode(line);
  let tk = tokenize(body);
  tk = takeAnims(tk, n);
  tk = takeMods(tk, n, warn);
  takeHelp(tk, n);
  tk = takeNav(tk, n);
  takeRefs(tk, n);
  takeRange(tk, n);
  takeCustom(tk, n);
  takeTriggers(tk, n);
  const letters = takeLetters(tk);
  if (!tk.length && letters.length) tk.push({ t: letters.shift().id });
  applyLetters(letters, n, warn);
  if (n.range && !n.input && !n.kind) n.input = 's';
  takeTitle(tk, n);
  // "@LABEL @run", "@NAME > Plugin": no words left, so the first data is the title
  // (unless it's the only data on a control, where it's the value).
  const solo = n.refs.length === 1 && n.input;
  if (!tk.length && !n.titleRef && n.refs.length && !solo && /^(@[A-Z]|\$[a-z])/.test(n.refs[0])) n.titleRef = n.refs.shift();
  return n;
}

// "# Block $name $on" declares a reusable piece and its values.
// "# Plugins | ? @help | ✕ @close": the group, and parts for its bar.
function parseGroupBar(body, line, warn) {
  const [head, ...rest] = body.split(/\s+\|\s+/);
  const g = parseHeading(1, head, line, warn);
  g.barParts = rest.map(p => parseHeading(2, p, line, warn));
  return g;
}

// "A | B" (spaces around |): one line, parts side by side.
function parseSplit(depth, body, line, warn) {
  const n = newNode(line);
  n.depth = depth;
  n.parts = body.split(/\s+\|\s+/).map(p => parseHeading(depth, p, line, warn));
  return n;
}

export function parseHeading(depth, body, line, warn) {
  if (depth === 1 && /\S\s+\|\s+\S/.test(body)) return parseGroupBar(body, line, warn);
  if (depth > 1 && /\S\s+\|\s+\S/.test(body)) return parseSplit(depth, body, line, warn);
  if (body.trim() === '|') warn(`line ${line}: a line is "-"; "|" puts things side by side (A | B)`);
  const words = body.split(/\s+/);
  const params = depth === 1 ? words.filter(w => w[0] === '$') : [];
  const rest = params.length ? words.filter(w => w[0] !== '$').join(' ') : body;
  const n = parseLine(rest, line, warn);
  n.depth = depth;
  n.isDef = params.length > 0;
  n.params = params;
  return n;
}

// Indents instead of #: each step in (2 spaces, 4, a tab: whatever the first indented
// line uses) is one more #. One style per file; a mix gets a warning.
export function layoutStyle(src) {
  const lines = src.split('\n').map(r => r.trim()).filter(t => t && !t.startsWith('//'));
  const hashes = lines.filter(t => t.startsWith('#')).length;
  return hashes === lines.length ? 'hash' : hashes ? 'mixed' : 'indent';
}

export function toHashes(src, warn = () => {}) {
  const ind = r => r.match(/^[ \t]*/)[0];
  const real = r => r.trim() && !r.trim().startsWith('//');
  const unit = (src.split('\n').filter(real).map(ind).find(Boolean) || ' ').length;
  return src.split('\n').map((raw, i) => {
    const t = raw.trim();
    if (!real(raw)) return t;
    const w = ind(raw).length;
    if (w % unit) warn(`line ${i + 1}: indent is not a whole step of ${unit}`);
    return '#'.repeat(Math.round(w / unit) + 1) + ' ' + t;
  }).join('\n');
}

// Back the other way; a comment takes the indent of the line after it.
export function toIndents(src, step = '  ') {
  let depth = 1;
  return src.split('\n').reverse().map(raw => {
    const t = raw.trim();
    const m = t.match(/^(#+)\s*(.*)$/);
    if (m) depth = m[1].length;
    return t ? step.repeat(depth - 1) + (m ? m[2] : t) : '';
  }).reverse().join('\n');
}

export function parseLayout(src, warn = () => {}) {
  const style = layoutStyle(src);
  if (style === 'mixed') warn('this layout mixes # lines and indented lines: use one style per file');
  if (style === 'indent') src = toHashes(src, warn);
  const root = { children: [], depth: 0 };
  const stack = [root];
  src.split('\n').forEach((raw, i) => {
    const t = raw.trim();
    if (!t || t.startsWith('//')) return;
    const m = t.match(/^(#+)\s*(.*)$/);
    if (!m) {
      warn(`line ${i + 1}: a line must start with #`);
      return;
    }
    const n = parseHeading(m[1].length, m[2], i + 1, warn);
    while (stack.length > 1 && stack[stack.length - 1].depth >= n.depth) stack.pop();
    stack[stack.length - 1].children.push(n);
    stack.push(n.parts ? n.parts[0] : n);
  });
  return root.children;
}
