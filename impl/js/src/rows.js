// Rows, buttons, toggles, fields, texts and groups as view-tree nodes.

import { ICONS, NAMED_ICONS } from './grammar.js';
import { modOf, tuckLines, allHold } from './data.js';
import { kOf, under, labelOf, helpOf, fnName, tapAct, atOf, read, get, dataRefOf, isPlainText, lookOf, hasMod, ctxOf, R } from './ctx.js';

const render = (n, cx) => R.render(n, cx);

// A picture's address: a data: image, a web address, or a file the app serves.
export const isPicture = v => typeof v === 'string' && /^(data:image\/|https?:\/\/|file:|content:|blob:)/.test(v);

// "+ i@./name", "+ i@DATA" or "+ i$value": a named Material icon, a picture (M3 avatar,
// round) when the value is a picture's address, else the first letter in a tile; the
// letter also stands in when the picture fails to load. Empty data draws no icon.
export function iconOf(n, cx) {
  const m = modOf(n, 'i');
  if (!m) return null;
  let name = '';
  if (m.src && m.src.startsWith('@./')) name = m.src.slice(3);
  else if (m.src) name = read(cx, m.src) || '';
  // Data with nothing in it (empty, null, false): no icon at all, not a letter.
  if (m.src && !m.src.startsWith('@./') && !name) return null;
  const pic = isPicture(name);
  return { letter: String((!pic && name) || labelOf(n, cx) || '?').slice(0, 1).toUpperCase(), src: m.src || null,
    sym: NAMED_ICONS[name] || null, ...(pic ? { img: name } : {}) };
}

// "+ n@DATA": a count or dot at the row's end.
export function markOf(n, cx) {
  const m = modOf(n, 'n');
  const v = m && m.src ? read(cx, m.src) : null;
  if (typeof v === 'number' && v > 0) return { text: String(v) };
  if (v === true) return { dot: true };
  return typeof v === 'string' && v ? { text: v } : null;
}

// The second lines of a row: plain words stay small text, anything else is drawn.
// U lines (hold, rclick, hover) attach to the row instead of showing.
export function subLines(n, cx) {
  return n.children.map(c => (!isPlainText(c) ? render(c, cx)
    : allHold(c, 'hd', cx.scope, ctxOf(cx)) ? null
      : { t: 'text', k: kOf(c, cx), text: labelOf(c, cx), format: 'bold', sub: true, ...(hasMod(c, 'ae') ? { align: 'end' } : {}) }))
    .filter(Boolean);
}

// U lines (hold, rclick, hover) put their action on the line they sit under.
function attachInputs(node, us) {
  us.forEach(u => {
    if (u.triggers.includes('hold')) node.on.hold = u.act;
    if (u.triggers.includes('rclick')) node.on.menu = u.act;
    if (u.triggers.includes('hover')) node.hover = [...(node.hover || []), { k: u.k, label: u.label, act: u.act }];
  });
  return node;
}

// A second line with "ae" goes to the row's end: M3 list item trailing supporting text
// (ListTokens TrailingSupportingTextFont LabelSmall), like a chat's time; an icon button
// with "ae" is the row's trailing control (M3 list item trailing icon, one per row).
function liftInputs(row) {
  const trail = row.subs.find(s => s.t === 'text' && s.align === 'end');
  if (trail) row.trail = trail.text;
  const tool = row.subs.find(s => s.t === 'row' && s.variant === 'icon' && s.align === 'end');
  if (tool) row.tool = tool;
  const us = row.subs.filter(s => s.t === 'u');
  row.subs = row.subs.filter(s => s.t !== 'u' && s !== trail && s !== tool && s.t !== 'gone');
  return attachInputs(row, us);
}

export function itemShell(n, cx, role) {
  const row = { t: 'row', k: kOf(n, cx), role, label: labelOf(n, cx), icon: iconOf(n, cx),
    subs: subLines(n, cx), help: helpOf(n, cx), mark: markOf(n, cx), on: {} };
  return liftInputs(row);
}

// A button whose title is one symbol (‹ ▷ ? ✕) and has no second line
// draws as a round icon button, wherever it is.
export function isIconButton(n, label) {
  return [...label].length <= 2 && !/[A-Za-z0-9]{2}/.test(label) && !n.children.length;
}

export function renderButton(n, cx, fn, iS) {
  const row = itemShell(n, cx, 'button');
  const icon = isIconButton(n, row.label);
  row.variant = icon ? 'icon' : n.input === 'b' ? 'button' : null;
  row.chev = !!(n.nav && n.nav.type !== '<' && !icon);
  row.look = lookOf(cx, iS, n.line, 'b');
  row.on.tap = tapAct(n, row.label, fn, atOf(cx));
  return row;
}

// Where a control's value lives:
//   no @     its own state         x @ON    shows ON, read only
//   x : @ON  starts from ON, writes into it      x :: @ON shows ON and writes into it
// In a pick-one list (L -- c) each row is a radio for the list's value.
export function valueModel(n, cx, label) {
  const r = dataRefOf(n, cx);
  const k = kOf(n, cx);
  const mode = n.dir === '::' ? 'both' : n.dir === ':' ? 'write' : r ? 'read' : 'local';
  const vals = cx.state.vals;
  const p = cx.pick;
  if (p) {
    const cur = p.ref && p.dir !== ':' ? get(cx, p.ref) : vals[p.k];
    const change = { t: 'pick', k: p.k, path: p.dir && p.ref ? p.ref.path : null, value: label };
    return { value: cur === label, change };
  }
  const value = r && mode !== 'write' ? get(cx, r) : k in vals ? vals[k] : get(cx, r);
  const path = r && (mode === 'write' || mode === 'both') ? r.path : null;
  return { value, readOnly: mode === 'read', change: { t: 'set', k, path } };
}

function renderToggle(n, cx, model) {
  const fn = fnName(n);
  const tap = !cx.pick && (n.nav || fn);
  const row = itemShell(n, cx, tap ? 'item' : 'label');
  if (tap) row.on.tap = tapAct(n, row.label, fn, atOf(cx));
  if (cx.pick) {
    row.radio = { on: !!model.value };
    row.on.tap = model.change;
    return row;
  }
  // A read-only toggle with a tap (x @ON @fn): the switch is live and runs the tap; the
  // function makes the change (data with no write path, as a plugin's).
  if (tap && model.readOnly) row.toggle = { on: !!model.value, readOnly: false, change: null, tap: row.on.tap };
  else row.toggle = { on: !!model.value, readOnly: model.readOnly, change: model.change };
  return row;
}

// Tick marks under a stepped slider (M3 discrete slider), when there are few enough.
const tickCount = ([lo, hi], step) => {
  const count = Math.floor((hi - lo) / step) + 1;
  return count <= 21 ? count : 0;
};

function renderField(n, cx, input, model) {
  const st = modOf(n, 'st');
  const step = st ? st.num || 1 : null;
  const range = n.range || (input === 's' ? [0, 100] : null);
  const f = { t: 'field', k: kOf(n, cx), input: { t: 'text', dt: 'date', s: 'range' }[input],
    label: labelOf(n, cx), value: model.value ?? (input === 's' ? range[0] : ''), readOnly: model.readOnly,
    range, step, ticks: input === 's' && step ? tickCount(range, step) : 0,
    subs: subLines(n, cx), help: helpOf(n, cx), change: model.change };
  if (input === 's') f.change = { ...f.change, number: true };
  return f;
}

// "t -- ml": a box that grows with the text from one line up to "ml N" lines (4 by
// default, as in Google's Jetchat), then scrolls. "t + sr": M3 search bar. The title
// is the placeholder in both.
// With "fl" a growing box is a form field: the title is its label above a filled container.
// A plain "t" is an M3 filled multi-line text field: its title the label, it grows with
// the text up to 8 lines then scrolls, and its ⤢ opens it full screen.
export const FORM_LINES = 8;

function renderTextBox(n, cx, model, variant) {
  // "ml" with no number: the box fills the screen's free height and scrolls inside past that
  // (M3 full-screen dialog body, an editor page); "ml6" grows to 6 lines.
  const ml = modOf(n, 'ml');
  const form = variant === 'form';
  const fill = variant === 'grow' && !ml.num;
  const lines = form ? FORM_LINES : variant === 'grow' ? ml.num || null : 1;
  const label = form || (variant === 'grow' && hasMod(n, 'fl')) ? labelOf(n, cx) : null;
  const k = kOf(n, cx);
  return { t: 'field', k, input: 'text', variant: form ? 'grow' : variant, maxLines: lines, ...(fill ? { fill: true } : {}),
    ...(form ? { form: true, full: { t: 'full', k } } : {}), label, placeholder: label ? null : labelOf(n, cx),
    value: model.value ?? '', readOnly: model.readOnly, help: helpOf(n, cx), change: model.change,
    ...(form ? { subs: subLines(n, cx) } : {}) };
}

export function renderControl(n, cx, input, iS) {
  const model = valueModel(n, cx, labelOf(n, cx));
  const variant = input !== 't' ? null : hasMod(n, 'sr') ? 'search' : hasMod(n, 'ml') ? 'grow' : 'form';
  const node = input === 'x' ? renderToggle(n, cx, model)
    : variant ? renderTextBox(n, cx, model, variant) : renderField(n, cx, input, model);
  node.look = lookOf(cx, iS, n.line, input);
  return node;
}

// T text is Markdown; "+ nm" turns it off. One plain line stays inline;
// a newline or a block mark (# - * > 1. ```) makes blocks. **word** marks a match.
export function textFormat(n, t) {
  if (hasMod(n, 'nm')) return 'plain';
  return /\n|^\s*(#|[-*+] |>|\d+\. |```)/.test(t) ? 'md-block' : 'md-inline';
}

export function renderText(n, cx) {
  if (n.kind !== 'I' && n.children.length) return itemShell(n, cx, 'item');
  const text = labelOf(n, cx);
  const node = { t: 'text', k: kOf(n, cx), text, format: n.kind === 'I' ? 'image' : textFormat(n, text),
    ...(n.kind === 'I' && isPicture(text) ? { src: text } : {}),
    look: lookOf(cx, n.kS, n.line, n.kind), help: helpOf(n, cx), on: {} };
  // A text with > or @fn is a tap (a chat title that opens its sheet).
  if (n.nav || fnName(n)) node.on.tap = tapAct(n, text, fnName(n), atOf(cx));
  const lines = n.kind === 'T' && hasMod(n, 'ec') ? tuckLines(n, text) : 0;
  if (lines) node.tuck = { lines, open: !!cx.state.open[node.k], toggle: { t: 'open', k: node.k, was: !!cx.state.open[node.k] } };
  return node;
}

// "## Route Map ~map": a custom element (SPEC 11.2). The app draws "map" from its own
// list; the lines under it are the fallback for a wrapper that doesn't know it.
export function renderCustom(n, cx) {
  const k = kOf(n, cx);
  const label = labelOf(n, cx);
  const node = { t: 'custom', k, name: n.custom, label, help: helpOf(n, cx), look: lookOf(cx, n.kS, n.line),
    kids: n.children.map(c => render(c, under(n, cx))).filter(Boolean), on: {} };
  if (n.nav || fnName(n)) node.on.tap = tapAct(n, label, fnName(n), atOf(cx));
  return node;
}

export function renderGroup(n, cx) {
  const cx2 = under(n, cx);
  const label = labelOf(n, cx);
  if (hasMod(n, 'e') || hasMod(n, 'ec')) return expandable(n, cx, label, () => n.children.map(c => render(c, cx2)));
  const icon = label ? iconOf(n, cx) : null;
  return { t: 'group', k: kOf(n, cx), cap: label || null, kids: n.children.map(c => render(c, cx2)).filter(Boolean),
    look: lookOf(cx, n.kS, n.line), ...(icon ? { icon } : {}) };
}

// "+ e": M3 expandable list item; "+ ec" starts closed. Parts after "|" on the header
// line sit in the header row. Rows play "expand" as they show and backwards as they go.
// "e@DATA" starts open while DATA holds (as hd@DATA). A style ID alone on the header
// (@LABEL _hint -- ec) makes it compact: the label and a small chevron inline, not a full row.
export function expandable(n, cx, label, makeKids) {
  const k = kOf(n, cx);
  const cond = n.mods.some(m => m.id === 'e' && m.src);
  const start = cond ? allHold(n, 'e', cx.scope, ctxOf(cx)) : !hasMod(n, 'ec');
  const open = k in cx.state.open ? cx.state.open[k] : start;
  const tools = (cx.headParts || []).map((p, i) => render(p, { ...cx, headParts: null, part: i + 1 })).filter(Boolean);
  const kids = open ? makeKids().filter(Boolean) : [];
  const us = open ? kids.filter(c => c.t === 'u') : n.children.filter(c => c.kind === 'U').map(c => render(c, cx)).filter(Boolean);
  const shown = kids.filter(c => c.t !== 'u').map(c => ({ ...c, motion: { enter: 'expand', exit: 'expand', ...c.motion } }));
  return attachInputs({ t: 'expand', k, label, icon: iconOf(n, cx), iconOnly: !!ICONS[label], open, tools, kids: shown, on: {},
    toggle: { t: 'open', k, was: open }, ...(n.iS ? { compact: true, look: lookOf(cx, n.iS, n.line) } : {}) }, us);
}
