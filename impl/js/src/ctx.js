// Shared helpers for building the view tree. cx is the drawing context of one line:
//   { app, data, state, dark, out, scope, key, part, inh, pick, headParts, depth }
// out collects what the whole view needs: warnings, key bindings, nodes by key, lists.

import { makeRef, refGet, readTok, hasMod, styleOf } from './data.js';
import { SIZES, LINES, GAPS } from './grammar.js';

export const warn = (cx, m) => { if (!cx.out.warnings.includes(m)) cx.out.warnings.push(m); };
export const ctxOf = cx => ({ data: cx.data, warn: m => warn(cx, m) });
export const ref = (cx, tok) => makeRef(tok, cx.scope, ctxOf(cx));
export const read = (cx, tok) => readTok(tok, cx.scope, ctxOf(cx));
export const get = (cx, r) => refGet(r, cx.data);

// A node's stable key: where it sits (screen, list row ...) plus its line, plus its
// place on the line for "A | B" parts.
export const kOf = (n, cx) => cx.key + '|' + n.line + (cx.part != null ? '.' + cx.part : '');
// The context for a line's children: under its key, nothing inherited.
export const under = (n, cx, more = {}) => ({ ...cx, key: kOf(n, cx), part: null, inh: null, headParts: null, ...more });

export function fnName(n) {
  const r = n.refs.find(x => /^@[a-z_]\w*$/.test(x));
  return r ? r.slice(1) : null;
}

// A title that is data shows the data; "@DATA" words inside a title read theirs too
// ("AI page · @SITE T"), as in list captions.
export function labelOf(n, cx) {
  if (!n.titleRef) return /@[A-Z_]|\$[a-z_]/.test(n.title) ? fillRefs(n.title, cx) : n.title;
  const v = read(cx, n.titleRef);
  return v == null ? '' : String(v);
}

// "@NAME" words inside a caption read their data (a folder's name over its chats).
export function fillRefs(t, cx) {
  return t.replace(/@[A-Z_][\w.]*|\$[a-z_]\w*/g, w => {
    const v = read(cx, w);
    return v == null ? '' : String(v);
  });
}

// Help: a quoted text at the end of the line, or a value given as "+ $help".
export function helpOf(n, cx) {
  if (n.help) return n.help;
  if (!n.helpRef) return null;
  const v = read(cx, n.helpRef);
  return v == null ? null : String(v);
}

// The data a control reads or writes: its last @ that isn't a function (@lower).
export function dataRefOf(n, cx) {
  const r = n.refs.filter(x => !/^@[a-z_]\w*$/.test(x)).pop();
  return r ? ref(cx, r) : null;
}

// The list item a line sits in (or the item a reusable piece stands for).
export const atOf = cx => cx.scope.itemPath || cx.scope.at || null;

// What a tap does: go somewhere (> >> <), run the app's function, or just say it was pressed.
// at: the data path of the list item the line sits in, so the app knows which row ran it.
export function tapAct(n, label, fn = fnName(n), at = null) {
  if (n.nav) return { t: 'go', nav: n.nav, label };
  if (!fn) return { t: 'press', label };
  return at ? { t: 'run', fn, label, at } : { t: 'run', fn, label };
}

export const isPlainText = c => c.kind === 'T' || (!c.kind && !c.input && !c.nav && !c.children.length && !c.refs.length);

// A colour word (%primary or primary) to its value in the current mode.
export function colour(cx, v) {
  const k = String(v).replace(/^%/, '');
  const r = cx.app.roles[k];
  return r ? r[cx.dark ? 1 : 0] : v;
}

// A style sheet entry as plain numbers and colours (lengths in dp, text in sp).
export function lookOf(cx, id, line, letter) {
  const s = styleOf(cx.app.styles, id, line, letter, m => warn(cx, m));
  const o = {};
  if (s.bg) o.bg = colour(cx, s.bg);
  if (s.fg) o.fg = colour(cx, s.fg);
  if (s.round) o.radius = +s.round;
  if (s.size) o.font = { size: SIZES[+s.size] || 16, line: LINES[+s.size] || 24 };
  if (s.tw) o.weight = { regular: 400, medium: 500, bold: 700 }[s.tw] || +s.tw;
  if (s.align) o.align = { start: 'start', end: 'end' }[s.align] || 'center';
  if (s.gap !== undefined) o.gap = GAPS[+s.gap] ?? 8;
  if (s.weight) o.grow = +s.weight || 1;
  if (s.w) o.width = /^\d+$/.test(s.w) ? +s.w : s.w;
  if (s.m !== undefined) o.margin = GAPS[+s.m] ?? 8;
  if (s.ring) o.ring = colour(cx, s.ring);
  return Object.keys(o).length ? o : null;
}

export { hasMod };

// The one render function (set by view.js), so the node modules can call each other.
export const R = { render: null };
