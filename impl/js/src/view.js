// The view: layout + style + data + state in, one plain tree out. A wrapper draws the
// tree and sends back the actions it carries; it makes no choices of its own.

import { hasMod, allHold, badges } from './data.js';
import { R, ctxOf, fnName, kOf } from './ctx.js';
import { renderButton, renderControl, renderText, renderGroup, renderCustom } from './rows.js';
import { renderList, renderChips, useDef, renderInput, renderSplit } from './lists.js';

const ALIGN = { ac: 'center', as: 'start', ae: 'end' };
const LOOKS = { pl: 'plain', bu: 'bubble', fl: 'fill' };
// "L -- ab" keeps to its newest end: it follows only when under 80 dp from the bottom,
// and offers "Jump to latest" when over 60 dp up (PP chat).
export const FOLLOW = { seenUnder: 80, showOver: 60 };

function renderNode(n, cx) {
  if (n.kind === 'U') return renderInput(n, cx);
  if (n.custom) return renderCustom(n, cx);
  const def = !n.nav && !n.kind && !n.input && n.title && cx.app.defs[n.title.toLowerCase()];
  if (def) return useDef(def, n, cx);
  if (n.parts) return renderSplit(n, cx);
  if (n.title === '-' && !n.kind && !n.input && !n.nav) return { t: 'divider', k: kOf(n, cx) };
  if (n.kind === 'L') return renderList(n, cx);
  if (n.kind === 'C') return renderChips(n, cx);
  if (n.kind === 'T' || n.kind === 'I') return renderText(n, cx);
  const leaf = !n.children.length || n.input;
  const input = n.input || (leaf && cx.inh ? cx.inh.input : null);
  const iS = n.input ? n.iS : (input ? cx.inh.iS : n.iS);
  const fn = fnName(n);
  if (input !== 'x' && (n.nav || (fn && !input) || input === 'b')) return renderButton(n, cx, fn, iS);
  if (input) return renderControl(n, cx, input, iS);
  if (n.children.length) return renderGroup(n, cx);
  return renderText(n, cx);
}

// "-- of" (as hd): the line or part is shown but off, M3 disabled (38% content, no state
// layer, not tappable) at the same size, so nothing moves when it turns on. Its taps and
// changes go; a tooltip may stay.
function turnOff(node) {
  node.off = true;
  if (node.on) node.on = { hover: node.on.hover, leave: node.on.leave };
  delete node.change;
  if ('readOnly' in node) node.readOnly = true;
  if (node.toggle) node.toggle = { ...node.toggle, readOnly: true, change: null };
  return node;
}

// What every line can carry: highlight, badges, a look, sticking, alignment, motion.
function decorate(node, n, cx) {
  if (allHold(n, 'ht', cx.scope, ctxOf(cx))) node.lit = true;
  if (allHold(n, 'of', cx.scope, ctxOf(cx))) turnOff(node);
  const bd = badges(n, cx.scope, ctxOf(cx));
  if (bd.length) node.badges = bd;
  const look = Object.keys(LOOKS).find(k => hasMod(n, k));
  if (look) node.shape = LOOKS[look];
  if (hasMod(n, 'ab') && node.t === 'list') node.follow = { ...FOLLOW, ...followOf(cx, node) };
  else if (hasMod(n, 'ab')) node.stick = 'bottom';
  if (hasMod(n, 'at')) node.stick = 'top';
  const al = Object.keys(ALIGN).find(k => hasMod(n, k));
  if (al) node.align = ALIGN[al];
  if (n.anim && (n.anim.open || n.anim.close)) node.motion = { enter: n.anim.open, exit: n.anim.close };
  return node;
}

function followOf(cx, node) {
  const f = cx.state.follow[node.k] || { unseen: 0 };
  cx.out.follows[node.k] = node.rows.length;
  const label = f.unseen ? `${f.unseen} new ↓` : 'Jump to latest ↓';
  return { unseen: f.unseen, label, jump: { t: 'jump', k: node.k }, report: { t: 'scroll', k: node.k } };
}

// A line's quoted text is its tooltip: on mouse hover, or on press and hold (unless the
// line's own U hold uses it), gone 1500 ms after (M3 BasicTooltip).
// In tooltip mode every row, text and field explains itself when tapped.
function addTip(node, cx) {
  const lone = cx.state.tipMode && ['row', 'text', 'field'].includes(node.t);
  if (lone) node.on = node.on && node.on.tap ? node.on : { ...node.on, tap: { t: 'tip', k: node.k, rich: true } };
  if (!node.help) return node;
  node.on = node.on || {};
  node.on.hover = { t: 'tip', k: node.k };
  node.on.leave = { t: 'hideTip' };
  if (!node.on.hold) node.on.hold = { t: 'tip', k: node.k, ms: 1500 };
  return node;
}

export function render(n, cx) {
  // A hidden line still holds its place (so neighbours keep their keys).
  if (allHold(n, 'hd', cx.scope, ctxOf(cx))) return { t: 'gone', k: kOf(n, cx) + '|gone' };
  const node = renderNode(n, cx);
  if (!node) return null;
  cx.out.byKey[node.k] = node;
  return addTip(decorate(node, n, cx), cx);
}
R.render = render;
