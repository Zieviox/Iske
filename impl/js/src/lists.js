// Lists, pick-one (tabs, dropdown), chips, reusable pieces, U inputs and "A | B" splits.

import { hasMod, modOf, badges, refGet, allHold } from './data.js';
import { kOf, under, labelOf, fillRefs, fnName, tapAct, atOf, ref, get, warn, ctxOf, dataRefOf, lookOf, R } from './ctx.js';
import { expandable, markOf, isIconButton } from './rows.js';
import { newNode } from './parse.js';

const render = (n, cx) => R.render(n, cx);
const idOf = (item, i) => (item && typeof item === 'object' ? JSON.stringify(item) : item === undefined ? i : String(item));

// A list repeats per item when its title is data (@BLOCKS L), otherwise its children are the rows.
export function listItems(n, cx) {
  if (!n.titleRef) return { items: n.children.map((node, i) => ({ node, i, id: i })), path: null };
  const r = ref(cx, n.titleRef);
  const arr = get(cx, r);
  if (!Array.isArray(arr)) {
    warn(cx, `line ${n.line}: ${n.titleRef} is not a list in the data`);
    return { items: [], path: null };
  }
  const path = r.path || null;
  return { items: arr.map((item, i) => ({ item, i, id: idOf(item, i), itemPath: path && [...path, i] })), path };
}

function listOrder(n, k, items, cx) {
  const saved = cx.state.order[k];
  if (!n.titleRef && saved && saved.length === items.length) return saved;
  return items.map((_, i) => i);
}

// A data list with no children: each item is a row titled by the item.
const itemLine = (n, item) => ({ ...newNode(n.line), title: String(item) });

// An expandable that is itself a list's item (a folder in a list of folders) is a tree item,
// not a section header: its own row, the arrow first, its rows indented under it.
// (A composite's group of just that one line counts as the line.)
function treeOf(node) {
  if (node && node.t === 'expand') return { ...node, tree: true };
  if (node && node.t === 'group' && !node.cap && node.kids.length === 1) return { ...node, kids: [treeOf(node.kids[0])] };
  return node;
}

function listRow(n, cx, it, L, pos) {
  const scope = n.titleRef ? { params: cx.scope.params, itemPath: it.itemPath } : cx.scope;
  const lines = !n.titleRef ? [it.node] : n.children.length ? n.children : [itemLine(n, it.item)];
  const cx2 = { ...cx, scope, key: L.k + '|' + it.i, part: null, inh: n.inh, headParts: null, pick: L.pick };
  return { k: cx2.key, card: L.selectable || L.movable, id: it.id,
    check: L.selecting ? { on: L.sel.includes(it.id), change: { t: 'sel', k: L.k, id: it.id } } : null,
    move: L.movable ? { pos, buttons: L.selecting || L.arrows, handle: !L.selecting } : null,
    ...liftOf(L, pos, lines.map(c => treeOf(render(c, cx2))).filter(Boolean)) };
}

// Any "m" list drags on press and hold, handle or not, whatever m@DATA says (that governs
// only the handles and arrows). The row's own hold action (U hold, or its tooltip) moves to
// the row: it runs when the hold lets go without moving.
// (A reusable piece's group of one line counts as that line, as for tree items.)
function liftOf(L, pos, kids) {
  if (!L.lift) return { kids };
  const lone = kids[0] && kids[0].t === 'group' && !kids[0].cap && kids[0].kids.length === 1;
  const first = lone ? kids[0].kids[0] : kids[0];
  const hold = first && first.on && first.on.hold;
  if (!hold) return { kids, lift: { pos } };
  const { hold: _, ...on } = first.on;
  const bare = { ...first, on };
  const top = lone ? { ...kids[0], kids: [bare] } : bare;
  return { kids: [top, ...kids.slice(1)], lift: { pos, hold, from: first.k } };
}

// Which way a list scrolls (SPEC A4b; s = scroll, Gtex 2026-12-13; scroll is the default):
// "-- sv" down (as with nothing); "-- sh" across, one row that scrolls sideways; a grid scrolls
// both ways, as many columns of at least 160 as the width fits, and the letter order is the
// fill order: "-- shv" fills across first (row by row), "-- svh" down first (column by column).
// Across and grid rows are M3 filled cards.
function flowOf(n) {
  if (hasMod(n, 'shv')) return { flow: 'grid' };
  if (hasMod(n, 'svh')) return { flow: 'grid down' };
  return hasMod(n, 'sh') ? { flow: 'across' } : {};
}

function listBody(n, cx, k) {
  const { items, path } = listItems(n, cx);
  const order = listOrder(n, k, items, cx);
  const selectable = hasMod(n, 'k');
  const sel = (cx.state.sel[k] || []).filter(id => items.some(it => it.id === id));
  const pr = hasMod(n, 'c') && n.refs.length ? ref(cx, n.refs[n.refs.length - 1]) : null;
  // "m@DATA" (as hd@DATA): it moves only while the data holds, like a select mode kept in data.
  const movable = hasMod(n, 'm') && allHold(n, 'm', cx.scope, ctxOf(cx));
  const L = { k, sel, selectable, selecting: selectable && !!cx.state.selMode[k], movable, lift: hasMod(n, 'm'),
    pick: hasMod(n, 'c') ? { k, ref: pr, dir: n.dir } : null };
  // Plain m: arrows always (WCAG 2.5.7). k or a drag group (m1) has its own single-pointer way.
  L.arrows = L.movable && !selectable && !n.mods.some(x => x.id === 'm' && (x.num || x.src));
  const m = n.mods.find(x => x.id === 'm' && x.num);
  const group = m && m.num && path ? String(m.num) : null;
  cx.out.lists[k] = { path, order, n: order.length, group };
  return { t: 'list', k, look: lookOf(cx, n.kS, n.line, 'L'), drop: group, ...flowOf(n),
    select: selectable ? { selecting: L.selecting, count: sel.length, toggle: { t: 'selMode', k } } : null,
    rows: order.map((ii, pos) => listRow(n, cx, items[ii], L, pos)) };
}

export function renderList(n, cx) {
  const k = kOf(n, cx);
  if (hasMod(n, 'ct')) return renderTabs(n, cx, k, 'tabs');
  if (hasMod(n, 'cd')) return renderDropdown(n, cx, k);
  const cap = n.titleRef ? fillRefs(n.title, cx) : labelOf(n, cx);
  const cx2 = { ...cx, headParts: null };
  if (!hasMod(n, 'e') && !hasMod(n, 'ec')) {
    // A caption's "|" parts sit at the end of the caption row (M3 list subheader + trailing action).
    const tools = (cx.headParts || []).map((p, i) => render(p, { ...cx, headParts: null, part: i + 1 })).filter(Boolean);
    return { ...listBody(n, cx2, k), cap: cap || null, ...(tools.length ? { capTools: tools } : {}) };
  }
  // An expandable list: its header row folds the rows; they play "expand" as they show.
  const ex = expandable(n, cx, cap, () => []);
  const body = ex.open ? listBody(n, cx2, k) : { t: 'list', k, look: null, drop: null, select: null, rows: [] };
  const rows = body.rows.map(r => ({ ...r, motion: { enter: 'expand', exit: 'expand' } }));
  return { ...body, rows, head: { label: ex.label, iconOnly: ex.iconOnly, open: ex.open, tools: ex.tools, toggle: ex.toggle } };
}

/* ---- pick one: tabs (-- ct), chips (C -- c) or a dropdown (-- cd) ---- */

// The choices: the list's lines, or its data items (an item's NAME, else the item).
// A line under data choices ("### @NAME + bd@STATE") dresses and fills each one.
// A choice line with "|" parts ("### @NAME | ✕ @close_tab"): the parts sit inside each tab.
// skip: lines that are not choices (a dropdown's menu actions).
function pickChoices(n, cx, skip = () => false) {
  const tpl = n.children.find(c => !skip(c)) || null;
  return listItems(n, cx).items.filter(it => !(it.node && skip(it.node))).map(it => {
    if (it.node) return { label: labelOf(it.node.parts ? it.node.parts[0] : it.node, cx), ...ownLine(it.node), cx };
    const v = it.item;
    const cxi = { ...cx, scope: { params: cx.scope.params, itemPath: it.itemPath } };
    return { label: String(v && typeof v === 'object' ? v.NAME ?? '' : v), ...ownLine(tpl), cx: cxi };
  });
}

const ownLine = line => (line && line.parts ? { node: line.parts[0], parts: line.parts.slice(1) } : { node: line, parts: [] });

function picked(n, cx, k, labels) {
  const r = dataRefOf(n, cx);
  const v = r && n.dir !== ':' ? get(cx, r) : cx.state.vals[k];
  const cur = labels.includes(v) || n.kind === 'C' ? v : labels[0];
  return { cur, set: v2 => ({ t: 'pick', k, path: r && n.dir ? r.path : null, value: v2 }) };
}

// Under the tabs or dropdown: the lines of the picked choice.
function pickedBody(choice, cx, k) {
  if (!choice || !choice.node) return [];
  const cx2 = { ...(choice.cx || cx), key: k + '|' + choice.node.line, part: null, inh: null, headParts: null };
  return choice.node.children.map(c => render(c, cx2)).filter(Boolean);
}

export function renderTabs(n, cx, k, variant) {
  const choices = pickChoices(n, cx);
  const p = picked(n, cx, k, choices.map(c => c.label));
  const items = choices.map((c, i) => ({ k: k + '#' + i, label: c.label, on: c.label === p.cur, act: p.set(c.label),
    mark: c.node ? markOf(c.node, c.cx) : null, badges: c.node ? badges(c.node, c.cx.scope, ctxOf(c.cx)) : [],
    parts: c.parts.map((x, j) => render(x, { ...c.cx, key: k + '#' + i, part: j + 1, headParts: null })).filter(Boolean) }));
  // "|" parts on the tab list line itself go at the end of the tab row (a + for a new tab).
  const end = (cx.headParts || []).map((x, j) => render(x, { ...cx, headParts: null, part: j + 1 })).filter(Boolean);
  return { t: 'tabs', k, variant, items, end, body: pickedBody(choices.find(c => c.label === p.cur), cx, k) };
}

// "-- cd": M3 exposed dropdown menu. Open, its choices show in a menu under the field
// (the picked one marked) and a pick closes it. Lines under it with their own tap
// (### New profile @profile_new) are menu actions, after a divider at the menu's end.
const isAction = c => !!(c.nav || fnName(c));

function renderDropdown(n, cx, k) {
  const choices = pickChoices(n, cx, isAction);
  const p = picked(n, cx, k, choices.map(c => c.label));
  const open = !!cx.state.open[k];
  const toggle = { t: 'open', k, was: open };
  const cx2 = { ...cx, key: k, part: null, inh: null, headParts: null };
  const actions = open ? n.children.filter(isAction).map(c => render(c, cx2)).filter(Boolean).map(a => closing(a, k)) : [];
  return { t: 'dropdown', k, value: p.cur || '', cap: (n.titleRef ? fillRefs(n.title, cx) : labelOf(n, cx)) || null, open,
    toggle, close: open ? toggle : null, actions,
    choices: (open ? choices : []).map((c, i) => ({ k: k + '#' + i, label: c.label, on: c.label === p.cur, act: { ...p.set(c.label), close: k } })),
    body: pickedBody(choices.find(c => c.label === p.cur), cx, k) };
}

// A menu action also closes the menu.
const closing = (a, k) => (a.on && a.on.tap ? { ...a, on: { ...a.on, tap: { ...a.on.tap, close: k } } } : a);

// M3 chips: C = filter chips, several on; C -- c = pick one. A chip line with @fn or >
// makes every chip a tap (assist chip: the site pill opens its menu).
export function renderChips(n, cx) {
  const k = kOf(n, cx);
  if (hasMod(n, 'c')) return renderTabs(n, cx, k, 'chips');
  const r = dataRefOf(n, cx);
  const cur = [].concat((r ? get(cx, r) : cx.state.vals[k]) || []);
  const look = lookOf(cx, n.kS, n.line, 'C');
  const items = pickChoices(n, cx).map((c, i) => {
    const tn = [c.node, n].find(x => x && (x.nav || fnName(x)));
    const act = tn ? tapAct(tn, c.label, fnName(tn), atOf(c.cx || cx)) : { t: 'chip', k, path: r && r.path ? r.path : null, label: c.label };
    const drop = act.t === 'go' && act.nav.type === '>>';
    return { k: k + '#' + i, label: c.label, on: !tn && cur.includes(c.label), act, look, drop };
  });
  const cap = n.titleRef ? (n.title ? fillRefs(n.title, cx) : '') : labelOf(n, cx);
  return { t: 'chips', k, cap: cap || null, items };
}

// A piece may use itself (folders in folders); it stops when its data runs out,
// and at depth 12 in case the data loops.
export function useDef(def, n, cx) {
  const depth = (cx.depth || 0) + 1;
  const k = kOf(n, cx);
  if (depth > 12) return warn(cx, `line ${n.line}: "${def.title}" uses itself more than 12 deep`), null;
  if (n.refs.length !== def.params.length) {
    warn(cx, `line ${n.line}: "${def.title}" takes ${def.params.length} values (${def.params.join(' ')}), got ${n.refs.length}`);
  }
  const params = {};
  def.params.forEach((p, i) => { if (n.refs[i]) params[p] = ref(cx, n.refs[i]); });
  // at: the list item the piece stands for, so a tap inside it tells the app which one.
  const cx2 = { ...cx, scope: { params, itemPath: null, at: atOf(cx) }, key: k, part: null, inh: null, headParts: null, depth };
  return { t: 'group', k, kids: def.children.map(c => render(c, cx2)).filter(Boolean) };
}

// U: user input. Keys run the action anywhere on the screen; hold and rclick act on the
// row the line sits under; hover shows the line as an icon button on that row.
export function renderInput(n, cx) {
  const label = labelOf(n, cx);
  const act = tapAct(n, label, fnName(n), atOf(cx));
  const tr = n.triggers || [];
  if (!tr.length) warn(cx, `line ${n.line}: U needs a trigger after it (keys, hover, hold, rclick)`);
  tr.filter(t => !['hover', 'hold', 'rclick'].includes(t)).forEach(combo => cx.out.keys.push({ combo, act }));
  return { t: 'u', k: kOf(n, cx), triggers: tr, label, act };
}

// Parts of "A | B" size from their content: buttons and toggles take what they
// need; text, fields, sliders, lists and custom elements (~name) fill the rest.
function fills(p) {
  const row = p.nav && !p.input && !p.kind && !isIconButton(p, p.title || 'xx');
  return row || !!p.custom || p.kind === 'T' || p.kind === 'L' || ['t', 's', 'dt'].includes(p.input);
}

// "A | B": the parts side by side. On an expandable header the other parts go into its header row.
export function renderSplit(n, cx) {
  const first = n.parts[0];
  const tabs = hasMod(first, 'ct') || (first.kind === 'C' && hasMod(first, 'c'));
  const captioned = first.kind === 'L' && !!first.title && !hasMod(first, 'cd') && !n.parts.slice(1).some(p => p.kind === 'L');
  if (tabs || captioned || hasMod(first, 'e') || hasMod(first, 'ec')) return render(first, { ...cx, headParts: n.parts.slice(1) });
  const cells = n.parts.map((p, i) => {
    // A text after a part that already fills (a shortcut, a count) sizes to its content.
    const fill = fills(p) && !(p.kind === 'T' && n.parts.slice(0, i).some(fills));
    const node = render(p, { ...cx, part: i });
    return { fill, grow: node && node.look && node.look.grow, node };
  }).filter(c => !c.node || c.node.t !== 'gone'); // a hidden part takes no room (no gap either)
  if (!cells.length) return { t: 'gone', k: kOf(n, cx) + '|gone' };
  return { t: 'split', k: kOf(n, cx) + '|split', cells };
}

export { refGet };
