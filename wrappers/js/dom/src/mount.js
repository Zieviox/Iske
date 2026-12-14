// mount(): draws an Iske app into an element and keeps it drawn. It sends every action
// to impl's act(), runs the effects it gets back, and draws the new tree.

import { view, act, playSpec, ICONS } from '../../../../impl/js/index.js';
import { patch } from './vdom.js';
import { drawRoot } from './draw-layers.js';
import { holdGesture, dragGesture, liftGesture, keyCombo, play } from './input.js';
import { scrollTo } from './measure.js';
import './draw-parts.js';

// The phone's look: colour roles and sizes as CSS custom properties.
function setVars(host, app, env, root) {
  Object.entries(app.roles).forEach(([k, pair]) => host.style.setProperty('--m-' + k, pair[env.dark ? 1 : 0]));
  host.style.setProperty('--u', app.sizing.u);
  host.style.setProperty('--t', app.sizing.t);
  host.style.setProperty('--dn', app.sizing.density + 'px');
  host.classList.toggle('tipmode', !!root.tipMode);
  host.classList.toggle('seg', app.sizing.grouped);
}

function makeD(m) {
  return {
    ICONS,
    get msym() { return !!m.opts.msym; },
    get md() { return m.opts.md || null; },
    get custom() { return m.opts.custom || {}; },
    send: (a, from) => m.dispatch({ ...a, from: a.from || from }),
    spec: (name, closing, side) => (name ? playSpec(m.app.motion, name, closing, side) : null),
    hold: (e, a, from) => { if (!m.last.root.tipMode) holdGesture(e, m.app.gestures.hold, () => m.dispatch({ ...a, from })); },
    drag: (e, k, pos, from) => { if (!m.last.root.tipMode) dragGesture(e, k, pos, a => m.dispatch({ ...a, from })); },
    lift: (e, k, lift, from) => { if (!m.last.root.tipMode) liftGesture(e, m.app.gestures.hold, k, lift, a => m.dispatch({ from, ...a })); },
  };
}

function runEffect(m, e) {
  if (e.type === 'timer') setTimeout(() => m.dispatch(e.action), e.ms);
  else if (e.type === 'scroll') m.later.push(() => scrollTo(m.host, e));
  else if (m.opts.onEffect) m.opts.onEffect(e);
  else if (e.type === 'copy' && navigator.clipboard) navigator.clipboard.writeText(e.text).catch(() => null);
}

function onKey(m, e) {
  // In a shadow root the event's target is the host; the first element of its path is the real one.
  const at = (e.composedPath && e.composedPath()[0]) || e.target;
  if (at.closest && at.closest('textarea, input, [contenteditable], .CodeMirror')) return;
  const combo = keyCombo(e);
  const known = combo === 'escape' || m.last.keys.some(k => k.combo === combo);
  if (!known) return;
  e.preventDefault();
  m.dispatch({ t: 'key', combo });
}

// opts: { app, store, env: { dark }, msym, md: { marked, purify }, onEffect, onStore }
export const mount = (host, opts) => createMount(host, opts, patch, () => { host.innerHTML = ''; });

// The same loop for any wrapper: drawInto(host, vnodes, play) puts the vnodes on screen
// (this keyed patcher, or Preact in wrappers/js/preact); clear() empties the host.
export function createMount(host, opts, drawInto, clear) {
  const m = { host, opts, app: opts.app, store: opts.store, env: opts.env || {}, later: [], last: null };
  const D = makeD(m);
  m.draw = () => {
    m.last = view(m.app, m.store, m.env);
    setVars(host, m.app, m.env, m.last.root);
    drawInto(host, drawRoot(m.last.root, D), play);
    m.later.splice(0).forEach(f => f());
    if (opts.onDraw) opts.onDraw(m.last);
  };
  m.dispatch = a => {
    const r = act(m.app, m.store, a, m.env);
    m.store = r.store;
    r.effects.forEach(e => runEffect(m, e));
    if (opts.onStore) opts.onStore(m.store, a);
    m.draw();
  };
  const keys = e => onKey(m, e);
  document.addEventListener('keydown', keys);
  m.dispatch({ t: 'init' });
  return api(m, keys, clear);
}

function api(m, keys, clear) {
  return {
    dispatch: m.dispatch,
    get store() { return m.store; },
    // The last view (its lists, keys, rows by key): what the app reads to map a move back.
    get last() { return m.last; },
    redraw: () => m.draw(),
    setOpts(o) { Object.assign(m.opts, o); m.draw(); },
    // The app is working (or not): the busy bar on the top-most page; nothing else changes.
    busy(on) { m.env = { ...m.env, busy: !!on }; m.draw(); },
    // A new app, store or env (dark mode): drawn at once, lists settle to their end.
    update(next) { Object.assign(m, next); m.dispatch({ t: 'init' }); },
    unmount() { document.removeEventListener('keydown', keys); clear(); },
  };
}
