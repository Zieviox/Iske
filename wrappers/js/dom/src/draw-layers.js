// The root: top bar, banners, screen, drawers and panels, toast, tooltip, guide, jump pills.
// The "after" hooks only measure and place (centred title, tooltip, spotlight, pill).

import { v, t } from './vdom.js';
import { draw, register, send } from './draw.js';
import { placeTitle, placeTip, placeGuide, placeJump } from './measure.js';

function drawBar(node, D) {
  if (!node) return null;
  return v('div', node.center ? 'topbar center' : 'topbar', [draw(node.row, D)], { key: node.k, after: placeTitle });
}

function drawScreen(node, D, cls = 'screen') {
  const kids = node.kids.map(k => draw(k, D));
  if (node.empty) kids.push(t('div', 'sub2', node.empty));
  return v('div', cls, kids, { key: node.k });
}

const scrimMotion = (box, D) => ({ enter: box.enter && { ...box.enter, scrim: true }, exit: box.exit && { ...box.exit, scrim: true } });

function drawDrawer(node, D) {
  const m = { enter: D.spec(node.motion.enter, false, node.side), exit: D.spec(node.motion.exit, true, node.side) };
  const box = v('div', 'drawer' + (node.full ? ' full' : ''), [drawBar(node.bar, D), drawScreen({ k: node.k + '|scr', kids: node.kids }, D)],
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

function drawPanel(node, D) {
  const m = { enter: D.spec(node.motion.enter, false), exit: D.spec(node.motion.exit, true) };
  const box = v('div', 'floatp', [node.title ? t('div', 'fhead', node.title) : null, drawScreen({ k: node.k + '|scr', kids: node.kids }, D, 'screen fbody')],
    { attrs: { role: 'dialog', 'aria-modal': 'true' }, on: { click: e => e.stopPropagation() }, after: focusIn });
  return v('div', 'scrim center', [box], { key: node.k, on: { click: send(D, node.close, node.k) }, motion: scrimMotion(m, D) });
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

// One pill per list that keeps to its end ("L + ab"), placed over that list's screen.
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

export function drawRoot(root, D) {
  D.follows = follows(root.screen);
  const pops = root.pops.map(p => (p.t === 'drawer' ? drawDrawer : drawPanel)(p, D));
  const guide = root.guide ? drawGuide(root.guide, D) : [];
  return [drawBar(root.top, D), ...root.banners.map(b => drawNote(b, D)), drawScreen(root.screen, D), ...pops,
    root.toast ? drawNote(root.toast, D) : null, root.tip ? drawTip(root.tip, D) : null, ...guide, ...jumpPills(D)]
    .filter(Boolean).map(vn => withMotion(vn, root, D));
}

// Notes, the tooltip and the guide card play their open and close motion from the tree.
function withMotion(vn, root, D) {
  const node = [...root.banners, root.toast, root.tip, root.guide].find(n => n && n.k === vn.key);
  if (node && node.motion && !vn.motion) vn.motion = { enter: D.spec(node.motion.enter, false), exit: D.spec(node.motion.exit, true) };
  return vn;
}

register({ bar: drawBar });
