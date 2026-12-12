// act(): one action in, a new store and effects out. Around the reducer it applies the
// rules that span lines: tooltip mode, guides, toast buttons, and following a list's end.

import { reduce } from './state.js';
import { view, findByLabel, keysUnder } from './screen.js';

// Taps: what tooltip mode turns into explanations and a guide may block.
const TAPS = ['go', 'run', 'press', 'set', 'pick', 'chip', 'open', 'sel', 'selMode', 'move', 'moveAcross'];

// While a guide lights a line, only that line and the card take taps (by identity, not area).
function blockedByGuide(before, a) {
  const g = before.root.guide;
  if (!g || !g.lit || !a.from || a.from.startsWith('guide:')) return false;
  return !keysUnder(before.byKey[g.lit]).has(a.from);
}

// A tap from an off line ("-- of") does nothing, whoever sends it.
const isOff = (before, a) => !!(a.from && before.byKey[a.from] && before.byKey[a.from].off);

// In tooltip mode a tap shows the line's rich tooltip; "Do it" then runs what was tapped.
function intercept(store, a, before) {
  if (store.state.tipMode && TAPS.includes(a.t) && a.from && !a.pass) {
    return { t: 'tip', k: a.from, rich: true, act: { ...a, pass: true } };
  }
  if (a.t === 'doIt') {
    const t = store.state.tip;
    return t && t.act ? { ...t.act, pass: true, then: 'hideTip' } : { t: 'hideTip' };
  }
  return TAPS.includes(a.t) && blockedByGuide(before, a) ? null : a;
}

// A tap on a toast's or banner's button also closes it.
function noteOf(a) {
  const m = a.from && TAPS.includes(a.t) && /^note:([^|]+)\|/.exec(a.from);
  return m ? m[1] : null;
}

// "L -- ab": a list seen for the first time goes to its end; new rows follow only when
// the reader was at the end, otherwise they count as unseen for the "N new" pill.
function settle(store, before, after) {
  const follow = { ...store.state.follow };
  const effects = [];
  Object.entries(after.follows).forEach(([k, n]) => {
    const f = follow[k];
    const fresh = !(k in before.follows) || !f;
    if (fresh || (n > f.n && f.low)) effects.push({ type: 'scroll', k, to: 'end' });
    const unseen = fresh ? 0 : f.unseen + (n > f.n && !f.low ? n - f.n : 0);
    follow[k] = { n, low: fresh ? true : f.low, unseen };
  });
  return { store: { ...store, state: { ...store.state, follow } }, effects };
}

export function act(app, store, action, env = {}) {
  const before = view(app, store, env);
  const a = intercept(store, action, before);
  if (a && TAPS.includes(a.t) && isOff(before, a)) return { store, effects: [{ type: 'log', text: 'off: the line is turned off' }] };
  if (!a) return { store, effects: [{ type: 'log', text: 'blocked: the guide lights another line' }] };
  let r = reduce(app, store, a, env);
  if (a.then) r = { ...reduce(app, r, { t: a.then }, env), effects: r.effects };
  const note = noteOf(a);
  if (note) r = { ...reduce(app, r, { t: 'closeNote', p: note }, env), effects: r.effects };
  // A tap that carries close (a dropdown's menu action) also folds that menu.
  const state = a.close && r.state.open[a.close] ? { ...r.state, open: { ...r.state.open, [a.close]: false } } : r.state;
  const next = { state, data: r.data };
  const s = settle(next, before, view(app, next, env));
  return { store: s.store, effects: [...r.effects, ...s.effects] };
}

export { findByLabel };
