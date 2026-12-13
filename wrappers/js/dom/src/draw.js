// Draws impl's view tree as DOM vnodes. No rules here: every choice is in the tree.
// D = { send(action, fromKey), spec(name, closing, side), msym, ICONS, md }.

import { v, t } from './vdom.js';

export const dp = n => `calc(${n}px * var(--u))`;
export const sp = n => `calc(${n}px * var(--t))`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const send = (D, a, k) => (a ? e => { if (e && e.stopPropagation && a.stop) e.stopPropagation(); D.send(a, k); } : undefined);
export const glyph = (D, s, cls = '') => (D.ICONS[s] && D.msym ? t('span', (cls + ' msym').trim(), D.ICONS[s]) : t('span', cls, s));
export const helpId = k => 'h:' + k;

const DRAW = {};
export const register = table => Object.assign(DRAW, table);

// One node to one vnode, with what every node can carry.
export function draw(node, D) {
  if (!node) return t('span', 'gone', '');
  const f = DRAW[node.t];
  if (!f) return t('span', 'gone', '');
  return deco(f(node, D), node, D);
}

// A look from the style sheet as CSS (lengths in dp, text in sp).
export function lookCss(look) {
  if (!look) return { style: {}, cls: '' };
  const s = {};
  if (look.bg) s.background = look.bg;
  if (look.fg) s.color = look.fg;
  if (look.radius != null) s['border-radius'] = dp(look.radius);
  if (look.font) Object.assign(s, { 'font-size': sp(look.font.size), 'line-height': sp(look.font.line) });
  if (look.weight) s['font-weight'] = look.weight;
  if (look.align) s['text-align'] = { start: 'left', end: 'right' }[look.align] || 'center';
  if (look.gap != null) s.gap = dp(look.gap);
  if (look.grow) s.flex = `${look.grow} 1 0`;
  if (look.width != null) s.width = typeof look.width === 'number' ? dp(look.width) : look.width;
  if (look.margin != null) s.margin = dp(look.margin);
  if (look.ring) s['--ring'] = look.ring;
  return { style: s, cls: (look.fg ? ' inkset' : '') + (look.ring ? ' ring' : '') };
}

export function dress(vn, look) {
  const c = lookCss(look);
  vn.style = { ...(vn.style || {}), ...c.style };
  vn.cls = (vn.cls || '') + c.cls;
  return vn;
}

const motionOf = (m, D) => (m ? { enter: m.enter && D.spec(m.enter, false, m.side), exit: m.exit && D.spec(m.exit, true, m.side) } : null);

// Badges: a status dot goes first, a count or dot at the end (on the first chip of chips).
function addBadges(vn, list) {
  const host = (vn.kids || []).find(k => k.cls && /\bchips\b/.test(k.cls))?.kids?.[0] || vn;
  list.forEach(b => {
    if (host.html != null) host.html = b.kind === 'status' ? `<span class="sdot ${b.state}"></span>` + host.html : host.html + `<span class="${b.kind === 'count' ? 'bdg big' : 'bdg'}">${b.count ?? ''}</span>`;
    else if (b.kind === 'status') host.kids = [t('span', 'sdot ' + b.state, ''), ...(host.kids || [])];
    else host.kids = [...(host.kids || []), t('span', b.kind === 'count' ? 'bdg big' : 'bdg', b.count ?? '')];
  });
}

const STICK = { bottom: ' stick-b', top: ' stick-t' };
const JUSTIFY = { center: 'center', start: 'flex-start', end: 'flex-end' };

// What a highlight marks: the line, or an expandable's header (not its open rows).
function litOf(vn, node) {
  if (node.t !== 'expand') return vn;
  const head = vn.kids[0];
  return head.cls === 'exhc' ? head.kids[0] : head;
}

// An off line: M3 disabled (no taps, no state layer), same size.
function turnOff(vn) {
  vn.cls += ' off';
  vn.attrs['aria-disabled'] = 'true';
  if (vn.tag === 'button') vn.props = { ...(vn.props || {}), disabled: true };
}

function deco(vn, node, D) {
  vn.key = node.k;
  vn.attrs = { ...(vn.attrs || {}), 'data-k': node.k };
  if (node.lit) litOf(vn, node).cls += ' hl';
  if (node.off) turnOff(vn);
  if (node.badges) addBadges(vn, node.badges);
  if (node.shape) (node.tuck ? vn.kids[0] : vn).cls += ' ' + node.shape;
  if (node.follow) vn.cls += ' follow';
  if (node.stick) vn.cls += STICK[node.stick];
  if (node.align) {
    vn.style = { ...(vn.style || {}), 'text-align': node.align, 'justify-content': JUSTIFY[node.align] };
    vn.cls += ' aligned';
  }
  const m = motionOf(node.motion, D);
  if (m) vn.motion = { ...m, ...(vn.motion || {}) };
  return vn;
}

// Pointer hooks every node may carry (hold, right click, mouse hover); the mount wires them.
export function hooks(node, D) {
  const on = node.on || {};
  const out = {};
  if (on.tap) out.click = send(D, on.tap, node.k);
  if (on.menu) out.contextmenu = e => { e.preventDefault(); D.send(on.menu, node.k); };
  if (on.hover) out.pointerenter = e => { if (e.pointerType === 'mouse') D.send(on.hover, node.k); };
  if (on.leave) out.pointerleave = e => { if (e.pointerType === 'mouse') D.send(on.leave, node.k); };
  if (on.hold) out.pointerdown = e => D.hold(e, on.hold, node.k);
  return out;
}

const helpSpan = (node) => (node.help ? t('span', 'help', node.help, { attrs: { id: helpId(node.k) } }) : null);
const described = node => (node.help ? { 'aria-describedby': helpId(node.k) } : {});

// "**word**" in a text (a search match) is marked.
export const boldHtml = s => String(s).split(/(\*\*[^*]+\*\*)/).map(p => (p.startsWith('**') ? `<mark>${esc(p.slice(2, -2))}</mark>` : esc(p))).join('');

// Code blocks get a bar (their language, and Copy) and scroll across; tables scroll across
// in a box. Applied to the cleaned HTML, so nothing from the text gets through unchecked.
const LANG = /<code class="[^"]*\blanguage-([\w#+.-]+)/;
function blocksHtml(html) {
  return html
    .replace(/<pre>([\s\S]*?)<\/pre>/g, (all, inner) => {
      const m = LANG.exec(inner);
      const lang = m ? `<span class="clang">${esc(m[1])}</span>` : '<span class="clang"></span>';
      return `<div class="code"><div class="cbar">${lang}<button type="button" class="ccopy">Copy</button></div>${all}</div>`;
    })
    .replace(/<table>/g, '<div class="tblw"><table>').replace(/<\/table>/g, '</table></div>');
}

// A tap on a code block's Copy copies that block (a copy effect; the app does the copying).
function copyOn(on, D, k) {
  const tap = on.click;
  return { ...on, click: e => {
    const btn = e.target.closest && e.target.closest('.ccopy');
    if (!btn) return tap && tap(e);
    e.stopPropagation();
    D.send({ t: 'copy', text: btn.closest('.code').querySelector('pre').textContent }, k);
  } };
}

function textHtml(node, D) {
  const md = D.md;
  if (node.format === 'bold' || ((node.format === 'md-inline' || node.format === 'md-block') && !md)) return boldHtml(node.text);
  if (node.format === 'md-block') return blocksHtml(md.purify.sanitize(md.marked.parse(String(node.text), { breaks: true })));
  return md.purify.sanitize(md.marked.parseInline(String(node.text)));
}

function drawText(node, D) {
  const tap = !!(node.on && node.on.tap);
  const attrs = { ...described(node), ...(tap ? { role: 'button', tabindex: 0 } : {}) };
  const on = hooks(node, D);
  let vn;
  if (node.format === 'image' && node.src) vn = v('div', 'ico img pic', [{ tag: 'img', attrs: { src: node.src, alt: node.help || '' } }], { attrs, on });
  else if (node.format === 'image') vn = t('div', 'ico img', node.text, { attrs, on });
  else if (node.format === 'plain') vn = v('span', 'txt', [t('span', '', node.text), helpSpan(node)], { attrs, on });
  else {
    const plainMark = node.format === 'bold' || !D.md;
    const cls = node.sub ? 'sub2' : plainMark ? 'txt' : 'txt mdt';
    const help = node.help ? `<span class="help" id="${esc(helpId(node.k))}">${esc(node.help)}</span>` : '';
    const block = node.format === 'md-block' && !plainMark;
    vn = { tag: block ? 'div' : 'span', cls, html: textHtml(node, D) + help, attrs, on: block ? copyOn(on, D, node.k) : on };
  }
  if (tap) vn.cls += ' tap';
  dress(vn, node.look);
  return node.tuck ? tuck(vn, node, D) : vn;
}

// A long text shows N lines fading out, then "Show more" (open state comes from the tree).
function tuck(vn, node, D) {
  const open = node.tuck.open;
  if (!open) vn.cls += ' tuck';
  vn.style = { ...vn.style, '--tk': node.tuck.lines };
  const btn = v('button', 'tucktog', [glyph(D, open ? '⌃' : '⌄', 'chev'), t('span', '', open ? 'Show less' : 'Show more')],
    { attrs: { 'aria-expanded': String(open) }, on: { click: send(D, node.tuck.toggle, node.k) } });
  return v('div', 'tuckwrap', [vn, btn]);
}

const TAGS = { button: 'button', label: 'label', item: 'div' };

function rowMain(node, D, iconOnly) {
  const lbl = iconOnly ? glyph(D, node.label, 'lbl') : t('span', 'lbl', node.label);
  return v('span', 'main', [lbl, ...node.subs.map(s => draw(s, D)), helpSpan(node)]);
}

function rowEnd(node, D) {
  const m = node.mark;
  const end = [node.trail ? t('span', 'trail', node.trail) : null, m ? (m.dot ? t('span', 'dot', '') : t('span', 'badge', m.text)) : null];
  if (node.chev) end.push(glyph(D, '›', 'chev'));
  if (node.radio) end.push(t('span', 'rad' + (node.radio.on ? ' on' : ''), ''));
  if (node.toggle) end.push(toggle(node, D));
  if (node.tool) end.push(v('span', 'rtool', [draw(node.tool, D)], { on: { click: e => e.stopPropagation() } }));
  (node.hover || []).forEach(h => end.push(v('button', 'iconbtn onhover', [glyph(D, h.label)],
    { key: h.k, attrs: { title: h.label }, on: { click: e => { e.stopPropagation(); D.send(h.act, h.k); } } })));
  return end;
}

function toggle(node, D) {
  const tg = node.toggle;
  // A switch whose row has a tap runs that tap; it doesn't flip itself, the data does.
  const on = tg.tap ? { click: e => { e.preventDefault(); D.send(tg.tap, node.k); } }
    : { change: e => D.send({ ...tg.change, value: e.target.checked }, node.k) };
  const box = { tag: 'input', props: { type: 'checkbox', checked: tg.on, disabled: !!tg.readOnly }, on };
  return v('span', 'sw', [box, t('i', '', '')], { on: { click: e => e.stopPropagation() } });
}

function drawRow(node, D) {
  const iconOnly = node.variant === 'icon';
  const tag = TAGS[node.role] || 'div';
  const cls = 'item' + (iconOnly ? ' iconbtn' : node.variant === 'button' ? ' btn' : '');
  const tap = node.on && node.on.tap && tag === 'div';
  const attrs = { ...described(node), ...(tap ? { role: 'button', tabindex: 0 } : {}) };
  // An icon button shows its picture in place of its symbol (24, round); else just the symbol.
  const pic = iconOnly && node.icon && node.icon.img;
  const icon = iconOnly ? null : rowIcon(node.icon, D);
  const main = pic ? v('span', 'main', [picture(node.icon, 'ico pic small'), helpSpan(node)]) : rowMain(node, D, iconOnly);
  const vn = v(tag, cls, [icon, main, ...rowEnd(node, D)], { attrs, on: hooks(node, D) });
  return iconOnly && node.look && node.look.bg ? filledIcon(vn, node.look) : dress(vn, node.look);
}

// An icon button with a background is M3's filled icon button: a 40x40 round container
// (FilledIconButtonTokens ContainerSize 40, CornerFull) inside the 48 target; its size is fixed.
function filledIcon(vn, look) {
  const { bg, width, radius, ...rest } = look;
  const out = dress(vn, rest);
  out.cls += ' filled';
  out.style = { ...out.style, '--fill': bg };
  return out;
}

// A row's leading icon: its Material Symbol when it has one and the font is on, else a letter tile.
// A picture, round (M3 avatar); its letter shows if it fails to load.
function picture(icon, cls) {
  const img = { tag: 'img', attrs: { src: icon.img, alt: '', loading: 'lazy', decoding: 'async' },
    on: { error: e => { e.target.style.display = 'none'; } } };
  return v('span', cls, [t('span', 'pl', icon.letter), img], { attrs: { 'aria-hidden': 'true' } });
}

export function rowIcon(icon, D) {
  if (!icon) return null;
  if (icon.img) return picture(icon, 'ico pic');
  if (icon.sym && D.msym) return t('span', 'ico sym msym', icon.sym, { attrs: { 'aria-hidden': 'true' } });
  return t('span', 'ico', icon.letter, { attrs: { 'aria-hidden': 'true' } });
}

register({ text: drawText, row: drawRow, divider: n => t('hr', 'divider', '') });
export { esc, helpSpan, described };
