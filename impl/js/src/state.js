// State and the reducer. Everything is plain data: act(app, store, action) gives a new
// store = { state, data } and effects for the host: run (an app function), log, timer
// (send an action after ms), scroll (a list to its end or to a row).

import { hasMod, modOf, walk, setIn } from './data.js';
import { drawerOf } from './grammar.js';
import { firstGroup } from './app.js';
import { view, noteKind, keysUnder } from './screen.js';

export function initState(app) {
  return { page: firstGroup(app), stack: [], pops: [], banners: [], toast: null, vals: {}, open: {},
    sel: {}, selMode: {}, order: {}, tip: null, tipMode: false, guide: null, follow: {}, seq: 0, full: null };
}

// After the layout changes: pages and pop-ups that no longer exist are dropped.
export function fitState(app, state) {
  const has = p => !!app.groups[p];
  const page = has(state.page) ? state.page : firstGroup(app);
  const keep = page === state.page;
  return { ...state, page, stack: keep ? state.stack.filter(has) : [], pops: keep ? state.pops.filter(has) : [],
    banners: state.banners.filter(has), toast: has(state.toast) ? state.toast : null,
    guide: state.guide && has(state.guide.g) ? state.guide : null };
}

const ok = (state, data, effects = []) => ({ state, data, effects });
const log = text => ({ type: 'log', text });

// env.controlled: the app keeps where it is (its own screen stack); a tap that goes somewhere
// only tells it, and it answers with a "nav" action.
const told = (state, data, a) => ok(state, data, [{ type: 'nav', nav: a.nav || { type: '<' }, label: a.label || '', from: a.from || null }]);

function go(app, { state, data }, a, env = {}) {
  if (env.controlled) return told(state, data, a);
  if (a.nav.type === '<') return back(app, { state, data });
  const to = (a.nav.to || a.label).toLowerCase();
  const g = app.groups[to];
  if (!g) return ok(state, data, [log(`no group named "${a.nav.to || a.label}"`)]);
  if (hasMod(g, 'gd')) return ok({ ...state, pops: [], guide: { g: to, i: 0 } }, data);
  if (noteKind(g)) return showNote(g, to, state, data);
  if (a.nav.type === '>>' || drawerOf(g)) {
    return ok(state.pops.includes(to) ? state : { ...state, pops: [...state.pops, to] }, data);
  }
  // Switching screen from a drawer or pop-up closes it (M3: a drawer closes on pick).
  return ok({ ...state, pops: [], stack: [...state.stack, state.page], page: to }, data);
}

function back(app, { state, data }, a = {}, env = {}) {
  if (state.full) return ok({ ...state, full: null }, data);
  if (env.controlled) return told(state, data, { ...a, nav: { type: '<' } });
  if (state.pops.length) return ok({ ...state, pops: state.pops.slice(0, -1) }, data);
  if (!state.stack.length) return ok(state, data);
  return ok({ ...state, page: state.stack[state.stack.length - 1], stack: state.stack.slice(0, -1) }, data);
}

// A toast closes after "ts4" seconds; with no number after 4 s, or never if it has a
// button (Compose: SnackbarDuration Short = 4000 ms, Indefinite with an action).
function showNote(g, p, state, data) {
  if (noteKind(g) === 'banner') return ok(state.banners.includes(p) ? state : { ...state, banners: [...state.banners, p] }, data);
  const seq = state.seq + 1;
  const secs = modOf(g, 'ts').num;
  const ms = secs ? secs * 1000 : g.children.length ? 0 : 4000;
  return ok({ ...state, toast: p, seq }, data, ms ? [{ type: 'timer', ms, action: { t: 'closeNote', p, id: seq } }] : []);
}

function closeNote(app, { state, data }, a) {
  const toast = state.toast === a.p && (!a.id || a.id === state.seq) ? null : state.toast;
  return ok({ ...state, toast, banners: state.banners.filter(b => b !== a.p) }, data);
}

// A value write: into the line's own state, and into the data when it writes there.
function setVal(state, data, a, v) {
  const s = { ...state, vals: { ...state.vals, [a.k]: v } };
  if (a.close) s.open = { ...state.open, [a.close]: false };
  return ok(s, a.path ? setIn(data, a.path, v) : data);
}

function chip(app, { state, data }, a) {
  const cur = [].concat((a.path ? walk(data, a.path) : state.vals[a.k]) || []);
  const next = cur.includes(a.label) ? cur.filter(x => x !== a.label) : [...cur, a.label];
  return setVal(state, data, a, next);
}

const moved = (arr, a, b) => {
  const o = arr.slice();
  o.splice(b, 0, o.splice(a, 1)[0]);
  return o;
};

// Moves a row within its list (drag or Move up / Move down). Data lists move their items.
function move(app, store, a, env) {
  const { state, data } = store;
  const L = view(app, store, env).lists[a.k];
  if (!L || a.to < 0 || a.to >= L.n || a.pos === a.to) return ok(state, data);
  if (L.path) return ok(state, setIn(data, L.path, moved(walk(data, L.path), a.pos, a.to)));
  return ok({ ...state, order: { ...state.order, [a.k]: moved(L.order, a.pos, a.to) } }, data);
}

// "+ m1": lists with the same number trade rows. The row leaves one list and lands in the other at "at".
function moveAcross(app, store, a, env) {
  const lists = view(app, store, env).lists;
  const from = lists[a.k];
  const to = lists[a.to];
  if (!from || !to || !from.path || !to.path || from.group !== to.group) return ok(store.state, store.data);
  const src = walk(store.data, from.path).slice();
  const [item] = src.splice(a.pos, 1);
  const data = setIn(store.data, from.path, src);
  const dst = walk(data, to.path).slice();
  dst.splice(a.at, 0, item);
  return ok(store.state, setIn(data, to.path, dst));
}

function select(app, { state, data }, a) {
  const cur = state.sel[a.k] || [];
  const next = cur.includes(a.id) ? cur.filter(x => x !== a.id) : [...cur, a.id];
  return ok({ ...state, sel: { ...state.sel, [a.k]: next } }, data);
}

function selMode(app, { state, data }, a) {
  return ok({ ...state, selMode: { ...state.selMode, [a.k]: !state.selMode[a.k] }, sel: { ...state.sel, [a.k]: [] } }, data);
}

function tip(app, { state, data }, a) {
  const seq = state.seq + 1;
  const timer = a.ms ? [{ type: 'timer', ms: a.ms, action: { t: 'hideTip', id: seq } }] : [];
  return ok({ ...state, seq, tip: { k: a.k, rich: !!a.rich, act: a.act || null, id: seq } }, data, timer);
}

const hideTip = (app, { state, data }, a) => ok(!a.id || (state.tip && state.tip.id === a.id) ? { ...state, tip: null } : state, data);

function guideStep(app, { state, data }, a) {
  const i = state.guide.i + a.d;
  const done = i >= app.groups[state.guide.g].children.length || i < 0;
  return ok({ ...state, guide: done ? null : { ...state.guide, i } }, data);
}

// Keys: Esc ends a guide or closes the top pop-up; any other combo runs its U line.
function key(app, store, a, env) {
  const { state, data } = store;
  if (a.combo === 'escape' && state.guide) return ok({ ...state, guide: null }, data);
  if (a.combo === 'escape' && (state.pops.length || env.controlled)) return back(app, store, a, env);
  const hit = view(app, store, env).keys.find(k => k.combo === a.combo);
  return hit ? reduce(app, store, hit.act, env) : ok(state, data);
}

function scroll(app, { state, data }, a) {
  const f = state.follow[a.k] || { n: 0, unseen: 0 };
  return ok({ ...state, follow: { ...state.follow, [a.k]: { ...f, low: a.low, unseen: a.low ? 0 : f.unseen } } }, data);
}

// "Jump to latest": to the start of the first new row, else to the very end.
function jump(app, { state, data }, a) {
  const f = state.follow[a.k] || { n: 0, unseen: 0 };
  const to = f.unseen ? { type: 'scroll', k: a.k, row: f.n - f.unseen } : { type: 'scroll', k: a.k, to: 'end', smooth: true };
  return ok({ ...state, follow: { ...state.follow, [a.k]: { ...f, unseen: 0 } } }, data, [to]);
}

// The app says where it is (controlled mode): screen, stack, pop-ups, banners, toast.
function nav(app, { state, data }, a) {
  const has = p => !!app.groups[String(p).toLowerCase()];
  const low = list => (list || []).map(p => String(p).toLowerCase()).filter(has);
  const page = a.page && has(a.page) ? a.page.toLowerCase() : state.page;
  const toast = a.toast && has(a.toast) ? a.toast.toLowerCase() : null;
  return ok({ ...state, page, stack: a.stack ? low(a.stack) : state.stack, pops: low(a.pops),
    banners: a.banners ? low(a.banners) : state.banners, toast: 'toast' in a ? toast : state.toast }, data);
}

const HANDLERS = {
  nav,
  go, back, closeNote, chip, move, moveAcross, select, sel: select, selMode, tip, hideTip, guideStep, key, scroll, jump,
  run: (app, { state, data }, a) => ok(state, data, [{ type: 'run', fn: a.fn, label: a.label, ...(a.at ? { at: a.at } : {}) }, log(`ran ${a.fn}()`)]),
  press: (app, { state, data }, a) => ok(state, data, [log(`pressed "${a.label}"`)]),
  set: (app, { state, data }, a) => setVal(state, data, a, a.value),
  pick: (app, { state, data }, a) => setVal(state, data, a, a.value),
  open: (app, { state, data }, a) => ok({ ...state, open: { ...state.open, [a.k]: !a.was } }, data),
  // A text field opened full screen (its ⤢), and closed again.
  full: (app, { state, data }, a) => ok({ ...state, full: a.k || null }, data),
  copy: (app, { state, data }, a) => ok(state, data, [{ type: 'copy', text: String(a.text ?? '') }]),
  tipMode: (app, { state, data }, a) => ok({ ...state, tipMode: !!a.on, tip: null }, data),
  guide: (app, { state, data }, a) => ok({ ...state, pops: [], guide: { g: a.name.toLowerCase(), i: 0 } }, data),
  guideEnd: (app, { state, data }) => ok({ ...state, guide: null }, data),
  data: (app, { state }, a) => ok(state, a.data),
  init: (app, { state, data }) => ok(state, data),
};

function reduce(app, store, a, env) {
  const h = HANDLERS[a.t];
  return h ? h(app, store, a, env) : ok(store.state, store.data, [log(`unknown action "${a.t}"`)]);
}

export { reduce, HANDLERS, keysUnder };
