// The root: top bar, banners, screen, drawers and panels, toast, tooltip, guide, jump pills.
// The "after" hooks only measure and place (centred title, tooltip, spotlight, pill).

import { v, t } from './vdom.js';
import { draw, register, send, glyph } from './draw.js';
import { placeTitle, placeTip, placeGuide, placeJump, placeMenu } from './measure.js';

// A chip or icon button pressed in a top bar: a pop-up it opens draws as a menu under it.
function noteOpener(D, e) {
  const at = (e.composedPath && e.composedPath()[0]) || e.target;
  const el = at.closest && at.closest('.chip, .iconbtn');
  D.opener = el ? { rect: el.getBoundingClientRect(), at: Date.now() } : null;
}

function drawBar(node, D) {
  if (!node) return null;
  return v('div', node.center ? 'topbar center' : 'topbar', [draw(node.row, D)],
    { key: node.k, after: placeTitle, on: { pointerdown: e => noteOpener(D, e) } });
}

// A screen: its lines scroll; lines with "ab" are a bar under them, outside the scroll
// (M3 bottom app bar / the reference apps' message bar), so the bar is at the bottom however
// short the content is.
function drawScreen(node, D, cls = 'screen') {
  const low = node.kids.filter(k => k && k.stick === 'bottom');
  const kids = node.kids.filter(k => !low.includes(k)).map(k => draw(k, D));
  if (node.busy) kids.unshift(v('div', 'lprog', [t('i', '', '')], { key: node.k + '|busy', attrs: { role: 'progressbar', 'aria-label': 'Working' } }));
  if (node.empty) kids.push(t('div', 'sub2', node.empty));
  if (!low.length) return v('div', cls, kids, { key: node.k });
  const scroll = v('div', 'scroll', kids, { key: node.k + '|scroll' });
  return v('div', cls, [scroll, v('div', 'botbar', low.map(k => draw(k, D)), { key: node.k + '|bar' })], { key: node.k });
}

const scrimMotion = (box, D) => ({ enter: box.enter && { ...box.enter, scrim: true }, exit: box.exit && { ...box.exit, scrim: true } });

function drawDrawer(node, D) {
  const m = { enter: D.spec(node.motion.enter, false, node.side), exit: D.spec(node.motion.exit, true, node.side) };
  const box = v('div', 'drawer' + (node.full ? ' full' : ''), [drawBar(node.bar, D), drawScreen({ k: node.k + '|scr', kids: node.kids, busy: node.busy }, D)],
    { on: { click: e => e.stopPropagation() } });
  return v('div', 'scrim side d' + node.side, [box], { key: node.k, on: { click: send(D, node.close, node.k) }, motion: scrimMotion(m, D) });
}

// A dialog takes the focus when it opens (WAI-ARIA dialog pattern): its first text field, else
// its first button; focus already inside it stays where it is.
function focusIn(el) {
  if (el.contains(el.getRootNode().activeElement)) return;
  const first = el.querySelector('input[type=text],textarea,input[type=date]') || el.querySelector('button');
  if (first) first.focus({ preventScroll: true });
}

// A panel is an M3 dialog, or an M3 menu when a top-bar chip or icon button opened it:
// no title, no dimming, placed under its opener (see placeMenu).
function drawPanel(node, D) {
  const m = { enter: D.spec(node.motion.enter, false), exit: D.spec(node.motion.exit, true) };
  const at = D.anchors[node.k];
  const body = drawScreen({ k: node.k + '|scr', kids: node.kids, busy: node.busy }, D, 'screen fbody');
  const box = at
    ? v('div', 'floatp menu', [body], { attrs: { role: 'menu' }, on: { click: e => e.stopPropagation() }, after: el => placeMenu(el, at) })
    : v('div', 'floatp', [node.title ? t('div', 'fhead', node.title) : null, body],
      { attrs: { role: 'dialog', 'aria-modal': 'true' }, on: { click: e => e.stopPropagation() }, after: focusIn });
  return v('div', at ? 'scrim menu' : 'scrim center', [box], { key: node.k, on: { click: send(D, node.close, node.k) }, motion: scrimMotion(m, D) });
}

// Each panel keeps the opener it had when it first showed; a press older than a second
// (or a key) opened it some other way.
function anchorPanels(pops, D) {
  const was = D.anchors || {};
  D.anchors = {};
  pops.filter(p => p.t === 'panel').forEach(p => {
    const fresh = D.opener && Date.now() - D.opener.at < 1000;
    D.anchors[p.k] = p.k in was ? was[p.k] : fresh ? D.opener.rect : null;
    if (!(p.k in was)) D.opener = null;
  });
}

function drawNote(node, D) {
  const msg = v('div', 'nmsg', [t('span', '', node.msg), ...node.extra.map(k => draw(k, D))]);
  return v('div', 'note ' + node.kind, [msg, v('div', 'nacts', node.acts.map(k => draw(k, D)))],
    { key: node.k, attrs: { 'data-note': node.k, role: node.kind === 'toast' ? 'status' : 'alert' } });
}

function drawTip(node, D) {
  const kids = [node.rich ? t('div', 'tsub', node.name) : null, t('div', 'ttxt', node.text),
    node.doIt ? t('button', 'tact', 'Do it', { on: { click: e => { e.stopPropagation(); D.send(node.doIt, node.k); } } }) : null];
  return v('div', node.rich ? 'tip rich' : 'tip', kids, { key: node.k, attrs: { role: 'tooltip', 'data-anchor': node.anchor }, after: placeTip });
}

function drawGuide(node, D) {
  const btns = node.buttons.map(b => t('button', 'tact', b.label, { key: b.k, on: { click: send(D, b.act, b.k) } }));
  const card = v('div', 'gcard', [t('div', 'gtitle', node.title), t('div', 'gtext', node.text),
    v('div', 'gbtns', [...node.extra.map(k => draw(k, D)), ...btns])],
  { key: node.k, attrs: { role: 'dialog', 'data-lit': node.lit || '' }, after: placeGuide });
  const spot = node.lit ? t('div', 'spot', '', { key: node.k + '|spot', motion: { enter: D.spec('spot', false), exit: D.spec('spot', true) } }) : null;
  return [spot, card];
}

// One pill per list that keeps to its end ("L -- ab"), placed over that list's screen.
function jumpPills(D) {
  return D.follows.map(f => t('button', f.unseen ? 'jump new' : 'jump', f.label,
    { key: 'jump:' + f.k, attrs: { 'data-for': f.k }, props: { hidden: true }, on: { click: send(D, f.jump, f.k) },
      after: el => placeJump(el, f, D) }));
}

// Lists that follow their end, found in the tree (the pill needs their numbers).
function follows(node, acc = []) {
  if (!node || typeof node !== 'object') return acc;
  if (Array.isArray(node)) node.forEach(x => follows(x, acc));
  else {
    if (node.follow) acc.push({ k: node.k, ...node.follow });
    Object.values(node).forEach(x => { if (typeof x === 'object') follows(x, acc); });
  }
  return acc;
}

// A text field full screen: a page over everything, ‹ and the field's label on top, the box
// filling the rest (M3 full-screen dialog).
function drawFull(node, D) {
  const bar = v('div', 'topbar', [v('div', 'split', [v('div', 'splitcell', [v('button', 'item iconbtn', [glyph(D, '‹')],
    { attrs: { title: 'Back', 'aria-label': 'Back' }, on: { click: send(D, node.close, node.k) } })]),
  v('div', 'splitcell fill', [t('span', 'txt ttl', node.title)])])]);
  return v('div', 'fullp', [bar, drawScreen({ k: node.k + '|scr', kids: [node.field] }, D)], { key: node.k, attrs: { role: 'dialog', 'aria-modal': 'true' } });
}

export function drawRoot(root, D) {
  D.follows = follows(root.screen);
  anchorPanels(root.pops, D);
  const pops = root.pops.map(p => (p.t === 'drawer' ? drawDrawer : drawPanel)(p, D));
  const guide = root.guide ? drawGuide(root.guide, D) : [];
  return [drawBar(root.top, D), ...root.banners.map(b => drawNote(b, D)), drawScreen(root.screen, D), ...pops,
    root.full ? drawFull(root.full, D) : null, root.toast ? drawNote(root.toast, D) : null, root.tip ? drawTip(root.tip, D) : null, ...guide, ...jumpPills(D)]
    .filter(Boolean).map(vn => withMotion(vn, root, D));
}

// Notes, the tooltip and the guide card play their open and close motion from the tree.
function withMotion(vn, root, D) {
  const node = [...root.banners, root.toast, root.tip, root.guide].find(n => n && n.k === vn.key);
  if (node && node.motion && !vn.motion) vn.motion = { enter: D.spec(node.motion.enter, false), exit: D.spec(node.motion.exit, true) };
  return vn;
}

register({ bar: drawBar });
