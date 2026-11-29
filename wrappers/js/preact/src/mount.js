// mount() with Preact: the same loop as the DOM wrapper (impl's act, effects, view), with
// Preact doing the keyed patching. Motion: enter plays on a node that is new under a parent
// that was already there; exit plays on a copy left where the node was.
// NOT TESTED, up for refinement (Gtex 2026-11-29).
//   import * as preact from 'preact';  mount(el, { preact, app, store, env, ... })

import { createMount } from '../../dom/src/mount.js';
import { toPreact } from './to-preact.js';

const bornNow = (el, n, host) => !!el && el !== host && el._born === n;

function makeCtx(n, host, play) {
  const ctx = { n, after: [], fresh: n === 1, live: new Map() };
  ctx.seen = (el, vn) => {
    if (el._born == null) el._born = n;
    const m = vn.motion || {};
    if (m.exit && vn.key != null) ctx.live.set(vn.key, { el, spec: m.exit });
    if (m.enter && el._born === n && !ctx.fresh) {
      ctx.after.push(() => { if (!bornNow(el.parentElement, n, host)) play(el, m.enter); });
    }
    if (vn.after) ctx.after.push(() => vn.after(el));
  };
  return ctx;
}

// Where each node with an exit motion sits now, before Preact removes any.
function snapshot(live, host) {
  const base = host.getBoundingClientRect();
  const out = new Map();
  live.forEach((x, k) => {
    if (!x.el.isConnected) return;
    const r = x.el.getBoundingClientRect();
    out.set(k, { ...x, box: { left: r.left - base.left, top: r.top - base.top, width: r.width, height: r.height } });
  });
  return out;
}

function ghost(x, host, play) {
  const c = x.el.cloneNode(true);
  const b = x.box;
  Object.assign(c.style, { position: 'absolute', left: b.left + 'px', top: b.top + 'px', width: b.width + 'px',
    height: b.height + 'px', margin: 0, pointerEvents: 'none', zIndex: 3 });
  host.appendChild(c);
  play(c, x.spec).then(() => c.remove());
}

function preactInto(P) {
  let n = 0;
  let live = new Map();
  return (host, kids, play) => {
    const before = snapshot(live, host);
    const ctx = makeCtx(++n, host, play);
    P.render(P.h(P.Fragment, null, kids.map(k => toPreact(P.h, k, ctx))), host);
    before.forEach((x, k) => { if (!ctx.live.has(k) || !x.el.isConnected) ghost(x, host, play); });
    live = ctx.live;
    ctx.after.forEach(f => f());
  };
}

// opts as the DOM wrapper's mount, plus preact: { h, render, Fragment }.
export function mount(host, opts) {
  const P = opts.preact;
  return createMount(host, opts, preactInto(P), () => P.render(null, host));
}
