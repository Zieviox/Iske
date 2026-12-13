// Screens and layers: the top bar, the screen, banners, drawers and panels, the toast,
// the tooltip and the guide card, all as one root node.

import { hasMod, modOf } from './data.js';
import { drawerOf } from './grammar.js';
import { parseHeading } from './parse.js';
import { render } from './view.js';
import { read } from './ctx.js';

const rootCx = (app, store, dark, out, key) => ({ app, data: store.data, state: store.state, dark, out, key,
  scope: { params: {}, itemPath: null }, part: null, inh: null, pick: null, headParts: null, depth: 0 });
const kids = (lines, cx) => lines.map(c => render(c, cx)).filter(Boolean);
export const noteKind = g => g && (hasMod(g, 'ts') ? 'toast' : hasMod(g, 'bn') ? 'banner' : null);

// The screen's first line, if it has its own back button ("<"), is its bar.
function ownBar(g) {
  const first = g && g.children[0];
  const parts = first ? first.parts || [first] : [];
  return parts.some(p => p.nav && p.nav.type === '<');
}

// A group's top bar is the line it could write itself: "‹ < | Title T" (the ‹ only
// with somewhere to go back to) plus the heading's own parts. "+ hd" leaves the name out;
// "+ ac" centres the title (M3 centre-aligned top app bar).
export function barFor(name, withBack, cx) {
  const g = cx.app.groups[name];
  const title = g.title.replace(/[|@$"']/g, '');
  const line = parseHeading(2, (withBack ? '‹ < | ' : '') + title + ' T | x', 0, () => {});
  line.parts.pop();
  if (hasMod(g, 'hd')) line.parts.pop();
  else line.parts.slice(-1)[0].kS = cx.app.styles.bar ? 'bar' : null;
  line.parts.push(...(g.barParts || []));
  // "# Welcome -- hd" with nothing after it: a full screen, no bar.
  if (!line.parts.length) return null;
  const row = render(line, { ...cx, key: 'bar:' + name });
  return { t: 'bar', k: 'bar:' + name, center: hasMod(g, 'ac'), row };
}

// "# Chats -- d" (d, then f for full, then side s/e/u/b; bottom by default): M3 modal navigation
// drawer. ">>" to any other group: a floating panel (M3 dialog). Both close on the scrim.
function popNode(p, cx) {
  const g = cx.app.groups[p];
  const cxp = { ...cx, key: 'pop:' + p };
  const d = drawerOf(g);
  const anim = g.anim || {};
  if (!d) {
    // "-- hd" on a panel leaves its name out (the lines under it say what it is); a data word
    // in the heading ("# Dialog @TITLE") is its title instead, as a toast's is.
    const title = g.refs && g.refs.length ? String(read(cx, g.refs[0]) ?? '') : hasMod(g, 'hd') ? '' : g.title;
    return { t: 'panel', k: 'pop:' + p, title, busy: busyOf(g, cx), kids: kids(g.children, cxp), close: { t: 'back' },
      motion: { enter: anim.open || 'panel', exit: anim.close || 'panel' } };
  }
  const side = d.id.replace(/^df?/, '') || 'b';
  return { t: 'drawer', k: 'pop:' + p, side, full: d.id[1] === 'f', bar: barFor(p, false, cxp), busy: busyOf(g, cx),
    kids: kids(g.children, cxp), close: { t: 'back' },
    motion: { enter: anim.open || 'drawer', exit: anim.close || 'drawer', side } };
}

// "+ ts" toast (M3 snackbar) and "+ bn" banner: the heading is the message (or its data:
// "# Toast @TEXT -- ts" shows TEXT, as a row's label would), the lines under it its buttons;
// a tap on a button closes it.
function noteNode(p, cx) {
  const g = cx.app.groups[p];
  const kind = noteKind(g);
  const anim = g.anim || {};
  const nodes = kids(g.children, { ...cx, key: 'note:' + p });
  const isAct = x => x.on && x.on.tap && x.t === 'row';
  const msg = g.refs && g.refs.length ? String(read(cx, g.refs[0]) ?? '') : g.title;
  return { t: 'note', k: 'note:' + p, kind, msg, extra: nodes.filter(x => !isAct(x)),
    acts: nodes.filter(isAct), motion: { enter: anim.open || kind, exit: anim.close || kind } };
}

// "# Page -- bd@BUSY" on a page's heading: while BUSY is "busy" (or yes), an M3 linear
// progress indicator (indeterminate) runs across the page's top.
function busyOf(g, cx) {
  const m = g && g.mods.find(x => x.id === 'bd' && x.src);
  const v = m ? read(cx, m.src) : null;
  return v === 'busy' || v === true;
}

function screenNode(cx) {
  const { state, app } = cx;
  const g = state.page && app.groups[state.page];
  const top = g && !ownBar(g) ? barFor(state.page, state.stack.length > 0, { ...cx, key: state.page }) : null;
  return { top, screen: { t: 'screen', k: 'screen:' + (state.page || ''), busy: busyOf(g, cx),
    kids: g ? kids(g.children, { ...cx, key: state.page }) : [],
    empty: g ? null : 'Start with "# Home".' } };
}

// A text field full screen: an editor page with the field's label as its title, the box
// filling it (as bare "ml"); back closes it. Gone if the field is.
function fullNode(f) {
  if (!f || f.t !== 'field') return null;
  return { t: 'full', k: 'full:' + f.k, title: f.label || f.placeholder || '', close: { t: 'full', k: null },
    field: { ...f, fill: true, full: null, form: false, label: null, placeholder: f.label || f.placeholder } };
}

// The whole view. env = { dark }. Returns the tree plus what the reducer needs to know.
export function view(app, store, env = {}) {
  const out = { warnings: [], keys: [], byKey: {}, lists: {}, follows: {} };
  const cx = rootCx(app, store, !!env.dark, out, store.state.page || '');
  const { top, screen } = screenNode(cx);
  const s = store.state;
  const root = { t: 'app', k: 'app', tipMode: s.tipMode, top, screen,
    banners: s.banners.filter(p => app.groups[p]).map(p => noteNode(p, cx)),
    pops: s.pops.filter(p => app.groups[p]).map(p => popNode(p, cx)),
    toast: s.toast && app.groups[s.toast] ? noteNode(s.toast, cx) : null };
  root.guide = s.guide ? guideNode(s.guide, cx, root) : null;
  root.tip = s.tip ? tipNode(s.tip, out) : null;
  root.full = s.full ? fullNode(out.byKey[s.full]) : null;
  // env.busy: the app is working; the bar runs on the top-most page (the last pop-up, else the screen).
  if (env.busy) (root.pops[root.pops.length - 1] || root.screen).busy = true;
  return { root, ...out };
}

// The tooltip: plain (on hover or hold) or rich (tooltip mode, with "Do it").
function tipNode(tip, out) {
  const node = out.byKey[tip.k];
  if (!node) return null;
  const name = node.label || node.text || node.placeholder || node.cap || (tip.act && tip.act.label) || '';
  return { t: 'tip', k: 'tip:' + tip.k + ':' + tip.id, anchor: tip.k, rich: tip.rich, name,
    text: node.help || (tip.rich ? 'No tooltip yet.' : ''), doIt: tip.rich && tip.act ? { t: 'doIt' } : null,
    motion: { enter: 'tooltip', exit: 'tooltip' } };
}

// The drawn node whose title is the name (not folded away or hidden), and every key under it.
export function findByLabel(node, want, acc = null) {
  if (!node || typeof node !== 'object') return acc;
  if (Array.isArray(node)) return node.reduce((a, x) => a || findByLabel(x, want, a), acc);
  const own = node.k && String(node.label ?? node.text ?? '').trim().toLowerCase() === want;
  if (own) return node;
  return Object.keys(node).reduce((a, key) => a || (typeof node[key] === 'object' ? findByLabel(node[key], want, a) : a), acc);
}

export function keysUnder(node, acc = new Set()) {
  if (!node || typeof node !== 'object') return acc;
  if (Array.isArray(node)) node.forEach(x => keysUnder(x, acc));
  else {
    if (node.k) acc.add(node.k);
    Object.values(node).forEach(v => { if (typeof v === 'object') keysUnder(v, acc); });
  }
  return acc;
}

// "# Quick start -- gd": each ## line is a step. "Name > Screen" lights the line called Name
// on that screen; the quoted text (or that line's tooltip) is the card text; lines under a
// step are extra buttons. Skip guide, Back and Next come by default.
function guideNode(gs, cx, root) {
  const steps = cx.app.groups[gs.g].children;
  const step = steps[gs.i];
  const to = step.nav && step.nav.type === '>' ? step.nav.to || step.title : null;
  const lit = to ? findByLabel([root.top, root.screen, root.pops], step.title.trim().toLowerCase()) : null;
  const missing = to && !lit;
  const extra = kids(step.children, { ...cx, key: 'guide:' + gs.g });
  const btn = (label, act) => ({ k: 'guide:' + label, label, act });
  const buttons = [missing && btn('Take me there', { t: 'go', nav: { type: '>', to }, label: to }), btn('Skip guide', { t: 'guideEnd' }),
    gs.i > 0 && btn('Back', { t: 'guideStep', d: -1 }),
    btn(missing ? 'Skip step' : gs.i === steps.length - 1 ? 'Done' : 'Next', { t: 'guideStep', d: 1 })].filter(Boolean);
  return { t: 'guide', k: 'guide:' + gs.g + ':' + gs.i, title: step.title, lit: lit ? lit.k : null,
    text: missing ? "That's not on this screen." : step.help || (lit && lit.help) || '', extra, buttons,
    motion: { enter: 'tooltip', exit: 'tooltip' }, spot: lit ? { enter: 'spot', exit: 'spot' } : null };
}

export { modOf };
