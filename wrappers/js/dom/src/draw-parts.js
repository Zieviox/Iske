// Fields, groups, expandables, splits, lists, tabs, dropdowns and chips.

import { v, t } from './vdom.js';
import { draw, register, dress, send, glyph, helpSpan, described, rowIcon, hooks } from './draw.js';
import { fitTabs } from './measure.js';

const inputOn = (node, D) => ({ input: e => D.send({ ...node.change, value: e.target.value }, node.k) });

function fitBox(f) {
  f.style.height = 'auto';
  f.style.height = f.scrollHeight + 'px';
}

function rangeInput(node, D) {
  const [min, max] = node.range || [0, 100];
  return { tag: 'input', attrs: { type: 'range', min, max, step: node.step || null, ...described(node) },
    props: { value: String(node.value), disabled: !!node.readOnly },
    on: { input: e => { e.target.previousSibling.textContent = e.target.value; },
      change: e => D.send({ ...node.change, value: +e.target.value }, node.k) } };
}

function plainField(node, D) {
  const range = node.input === 'range';
  const input = range ? rangeInput(node, D) : { tag: 'input', attrs: { type: node.input, ...described(node) },
    props: { value: String(node.value ?? ''), disabled: !!node.readOnly }, on: inputOn(node, D) };
  const ticks = node.ticks ? v('div', 'ticks', Array.from({ length: node.ticks }, () => t('i', '', ''))) : null;
  return v('label', 'fld', [t('span', 'lbl', node.label), range ? t('span', 'sub2', node.value) : null, input, ticks,
    ...(node.subs || []).map(s => draw(s, D)), helpSpan(node)]);
}

// A box that grows with its text up to maxLines, then scrolls; or an M3 search bar.
function textBox(node, D) {
  const attrs = { placeholder: node.placeholder, 'aria-label': node.label || node.placeholder, ...described(node) };
  const props = { value: String(node.value ?? ''), disabled: !!node.readOnly };
  if (node.variant === 'search') {
    return v('label', 'fld sbar', [glyph(D, '🔍', 'sico'), { tag: 'input', attrs: { type: 'text', ...attrs }, props, on: inputOn(node, D) }, helpSpan(node)]);
  }
  // The box is as tall as its text and the wrapper around it scrolls: Android hides a selection
  // handle scrolled out of a scrolling container, not one scrolled out of a text box that
  // scrolls itself (it was drawn over the screen above; PP bug, fixed before in 09be986).
  const style = node.fill ? {} : { 'max-height': `calc(${node.maxLines} * 24px * var(--t) + 16px * var(--u))` };
  const on = inputOn(node, D);
  const input = e => { fitBox(e.target); on.input(e); };
  const area = { tag: 'textarea', attrs: { rows: 1, ...attrs }, props, on: { ...on, input }, after: fitBox };
  const label = node.label ? t('span', 'lbl', node.label) : null;
  const cls = 'fld grow' + (node.fill ? ' fillh' : '') + (node.form ? ' form' : '');
  const big = node.full ? v('button', 'item iconbtn fullbtn', [glyph(D, '⤢')], { attrs: { title: 'Full screen', 'aria-label': 'Full screen' },
    on: { click: e => { e.preventDefault(); D.send(node.full, node.k); } } }) : null;
  return v('label', cls, [label, v('div', 'boxscroll', [area], { style }), big, ...(node.subs || []).map(s => draw(s, D)), helpSpan(node)]);
}

const drawField = (node, D) => dress(node.variant ? textBox(node, D) : plainField(node, D), node.look);

function drawGroup(node, D) {
  const cap = node.cap && (node.icon ? v('div', 'cap', [rowIcon(node.icon, D), t('span', '', node.cap)]) : t('div', 'cap', node.cap));
  return dress(v('div', 'grp', [cap || null, ...node.kids.map(k => draw(k, D))]), node.look);
}

// M3 expandable list item: header row (label, tools, chevron), then its rows when open.
// A tree item (an expandable that is a list's item) has its arrow first: › closed, ⌄ open.
function expHead(node, D) {
  const lbl = node.iconOnly ? glyph(D, node.label, 'lbl') : t('span', 'lbl', node.label);
  const chev = node.tree ? glyph(D, node.open ? '⌄' : '›', 'chev') : glyph(D, node.open ? '⌃' : '⌄', 'chev');
  if (node.compact) return compactHead(node, D, lbl, chev);
  return v('div', 'item exh', [node.tree ? chev : null, rowIcon(node.icon, D), v('span', 'main', [lbl]),
    v('span', 'exhtools', node.tools.map(k => draw(k, D)), { on: { click: e => e.stopPropagation() } }),
    node.tree ? null : chev],
  { key: node.k + '|head', attrs: { role: 'button', tabindex: 0, 'aria-expanded': String(node.open) },
    on: { ...hooks(node, D), click: send(D, node.toggle, node.k) } });
}

// A compact header: the label, the chevron right after it, then its tools; as wide as it needs.
function compactHead(node, D, lbl, chev) {
  const head = v('div', 'item exh compact', [lbl, chev], { key: node.k + '|head',
    attrs: { role: 'button', tabindex: 0, 'aria-expanded': String(node.open) }, on: { ...hooks(node, D), click: send(D, node.toggle, node.k) } });
  const tools = node.tools.map(k => draw(k, D));
  return v('div', 'exhc', [dress(head, node.look), ...tools], { key: node.k + '|line' });
}

const drawExpand = (node, D) => v('div', node.tree ? 'grp exp tree' : 'grp exp', [expHead(node, D), ...node.kids.map(k => draw(k, D))]);

function drawSplit(node, D) {
  return v('div', 'split', node.cells.map((c, i) => v('div', c.fill ? 'splitcell fill' : 'splitcell', [draw(c.node, D)],
    { key: node.k + '#' + i, style: c.grow ? { flex: `${c.grow} 1 0` } : {} })));
}

function selectBar(node, D) {
  const s = node.select;
  return v('div', s.selecting ? 'selbar' : 'selhead', [s.selecting ? t('span', '', s.count + ' selected') : null,
    t('button', '', s.selecting ? 'Done' : 'Select', { on: { click: send(D, s.toggle, node.k) } })], { key: node.k + '|sel' });
}

// Arrows are the one-tap way to reorder (WCAG 2.5.7 Dragging Movements); the first row
// can't go up nor the last down. The handle drags.
function moveControls(row, list, D) {
  const m = row.move;
  const last = list.rows.length - 1;
  const btn = (label, title, to, off) => v('button', 'item iconbtn', [glyph(D, label)], { attrs: { title, 'aria-label': title },
    props: { disabled: off }, on: { click: () => D.send({ t: 'move', k: list.k, pos: m.pos, to }, row.k) } });
  const handle = m.handle ? v('span', 'handle', [glyph(D, '⋮⋮')], { attrs: { title: 'Drag to move' },
    on: { pointerdown: e => D.drag(e, list.k, m.pos, row.k) } }) : null;
  if (!m.buttons) return handle;
  return v('div', 'mv', [handle, btn('↑', 'Move up', m.pos - 1, m.pos <= 0), btn('↓', 'Move down', m.pos + 1, m.pos >= last)]);
}

function listRow(row, list, D) {
  const check = row.check ? { tag: 'input', cls: 'chk', attrs: { type: 'checkbox' }, props: { checked: row.check.on },
    on: { change: send(D, row.check.change, row.k) } } : null;
  const lift = row.lift ? { pointerdown: e => D.lift(e, list.k, row.lift, row.k), contextmenu: e => e.preventDefault() } : undefined;
  const cls = (row.card ? 'row card' : 'row') + (row.lift ? ' lift' : '');
  return v('div', cls, [check, v('div', 'grp cell', row.kids.map(k => draw(k, D))),
    row.move ? moveControls(row, list, D) : null], { key: row.k, attrs: { 'data-k': row.k }, on: lift,
    motion: row.motion && { enter: D.spec(row.motion.enter, false), exit: D.spec(row.motion.exit, true) } });
}

// A list; with a head it folds under an expandable header (the header counts as the list for drops).
function drawList(node, D) {
  const fk = { 'data-fk': node.k, 'data-n': node.rows.length };
  const mg = node.drop ? { 'data-mg': node.drop, 'data-fk': node.k } : {};
  const drawn = node.rows.map(r => listRow(r, node, D));
  const flow = node.flow ? [v('div', node.flow, drawn, { key: node.k + '|flow' })] : drawn;
  const rows = [node.select ? selectBar(node, D) : null, ...flow];
  if (node.head) {
    const exp = v('div', 'grp exp', [expHead({ ...node.head, k: node.k }, D), ...rows], { key: node.k + '|exp', attrs: mg });
    return dress(v('div', 'grp', [exp], { attrs: fk }), node.look);
  }
  const cap = node.capTools ? v('div', 'caprow', [t('div', 'cap', node.cap || ''), ...node.capTools.map(k => draw(k, D))], { key: node.k + '|cap' })
    : node.cap ? t('div', 'cap', node.cap) : null;
  return dress(v('div', 'grp', [cap, ...rows], { attrs: { ...fk, ...mg } }), node.look);
}

const stopThen = f => e => { e.stopPropagation(); if (f) f(e); };

function tabItem(it, node, D) {
  const mark = it.mark ? (it.mark.dot ? t('span', 'dot', '') : t('span', 'badge', it.mark.text)) : null;
  // A tab with its own buttons (✕) is a div with role tab: a button can't hold buttons.
  const own = (it.parts || []).map(x => { const vn = draw(x, D); vn.on = { ...vn.on, click: stopThen(vn.on && vn.on.click) }; return vn; });
  const tag = own.length ? 'div' : 'button';
  const vn = v(tag, node.variant === 'chips' ? 'chip' : 'tab', [t('span', 'tl', it.label), mark, ...own],
    { key: it.k, attrs: own.length ? { role: 'tab', tabindex: 0 } : {}, on: { click: send(D, it.act, node.k) } });
  if (it.on) vn.cls += ' on';
  it.badges.forEach(b => {
    if (b.kind === 'status') vn.kids.unshift(t('span', 'sdot ' + b.state, ''));
    else vn.kids.push(t('span', b.kind === 'count' ? 'bdg big' : 'bdg', b.count ?? ''));
  });
  return vn;
}

function drawTabs(node, D) {
  const end = (node.end || []).map(x => draw(x, D));
  const bar = v('div', node.variant === 'chips' ? 'chips' : 'tabbar', [...node.items.map(it => tabItem(it, node, D)), ...end],
    { key: node.k + '|bar', after: node.variant === 'chips' ? null : fitTabs });
  return v('div', 'grp', [bar, ...node.body.map(k => draw(k, D))]);
}

// M3 exposed dropdown menu: the field, and when open a menu under it (MenuTokens:
// surface-container, corner 4, elevation 2, items 48) over a clear layer that closes it.
function drawDropdown(node, D) {
  const card = v('button', 'item dd' + (node.open ? ' open' : ''), [v('span', 'main', [t('span', 'lbl', node.value),
    node.cap ? t('span', 'sub2', node.cap) : null]), glyph(D, '▾', 'chev')],
  { key: node.k + '|card', attrs: { 'aria-haspopup': 'listbox', 'aria-expanded': String(node.open) }, on: { click: send(D, node.toggle, node.k) } });
  const field = v('div', 'ddw', [card, node.open ? ddMenu(node, D) : null], { key: node.k + '|w' });
  return v('div', 'grp', [field, ...node.body.map(k => draw(k, D))]);
}

function ddMenu(node, D) {
  const choices = node.choices.map(c => v('button', c.on ? 'item on' : 'item', [t('span', 'main', c.label)],
    { key: c.k, attrs: { role: 'option', 'aria-selected': String(c.on) }, on: { click: send(D, c.act, node.k) } }));
  const acts = node.actions.map(a => draw(a, D));
  const menu = v('div', 'ddmenu', [...choices, acts.length ? t('hr', 'divider', '') : null, ...acts],
    { key: node.k + '|menu', attrs: { role: 'listbox' } });
  return v('div', 'ddlayer', [v('div', 'ddscrim', [], { on: { click: send(D, node.close, node.k) } }), menu], { key: node.k + '|layer' });
}

function drawChips(node, D) {
  const chips = node.items.map(it => dress(v('button', it.on ? 'chip on' : 'chip', [t('span', 'tl', it.label), it.drop ? glyph(D, '▾', 'chev') : null],
    { key: it.k, attrs: it.drop ? { 'aria-haspopup': 'menu' } : {}, on: { click: send(D, it.act, node.k) } }), it.look));
  return v('div', 'grp', [node.cap ? t('div', 'cap', node.cap) : null, v('div', 'chips', chips, { key: node.k + '|bar' })]);
}

// A U line not attached to a row: an icon button when it is "hover", else nothing to see.
function drawU(node, D) {
  if (!node.triggers.includes('hover')) return t('span', 'ubind', '');
  return v('button', 'iconbtn onhover', [glyph(D, node.label)], { attrs: { title: node.label }, on: { click: send(D, node.act, node.k) } });
}

// A custom element (~name, SPEC 11.2): the app's own draw function from opts.custom
// (name -> (node, D) -> vnode); else its lines as the fallback; with none, its label.
function drawCustom(node, D) {
  const own = D.custom[node.name];
  if (own) return own(node, D);
  if (node.kids.length) return v('div', 'grp custom', node.kids.map(k => draw(k, D)));
  return t('div', 'custom', node.label);
}

register({ gone: () => t('span', 'gone', ''), field: drawField, group: drawGroup, expand: drawExpand, split: drawSplit, list: drawList,
  tabs: drawTabs, dropdown: drawDropdown, chips: drawChips, u: drawU, custom: drawCustom });
