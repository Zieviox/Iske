// A tiny keyed DOM patcher. A vnode is plain data:
//   { tag, cls, key, attrs, props, style, text, html, kids, on, motion, after }
// Elements are kept by key across draws, so scroll, focus and caret stay put.
// motion: { enter, exit } specs (already resolved); enter plays when a node appears
// under a parent that was already there, exit plays on a copy left in place.

export const v = (tag, cls, kids, more = {}) => ({ tag, cls, kids: [].concat(kids ?? []).filter(x => x != null && x !== false), ...more });
export const t = (tag, cls, text, more = {}) => ({ tag, cls, text: text == null ? '' : String(text), ...more });

function setAttrs(el, now, was = {}) {
  Object.keys(was).forEach(k => { if (!(k in now)) el.removeAttribute(k); });
  Object.entries(now).forEach(([k, x]) => {
    if (x == null || x === false) el.removeAttribute(k);
    else if (el.getAttribute(k) !== String(x)) el.setAttribute(k, x === true ? '' : x);
  });
}

function setStyle(el, now, was = {}) {
  Object.keys(was).forEach(k => { if (!(k in now)) el.style.removeProperty(k); });
  Object.entries(now).forEach(([k, x]) => { if (el.style.getPropertyValue(k) !== String(x)) el.style.setProperty(k, x); });
}

// Events go through one listener per type that reads the newest handler.
function setOn(el, on = {}) {
  el._on = on;
  Object.keys(on).forEach(type => {
    if (el._bound && el._bound.has(type)) return;
    (el._bound = el._bound || new Set()).add(type);
    el.addEventListener(type, e => el._on[type] && el._on[type](e));
  });
}

function update(el, vn, ctx) {
  const was = el._v || {};
  if (was.cls !== vn.cls) el.className = vn.cls || '';
  setAttrs(el, vn.attrs || {}, was.attrs);
  setStyle(el, vn.style || {}, was.style);
  Object.entries(vn.props || {}).forEach(([k, x]) => { if (el[k] !== x) el[k] = x; });
  setOn(el, vn.on);
  if (vn.html != null) { if (was.html !== vn.html) el.innerHTML = vn.html; }
  else if (vn.text != null) { if (el.textContent !== vn.text || was.kids) el.textContent = vn.text; }
  else patchKids(el, vn.kids || [], ctx);
  el._v = vn;
  if (vn.after) ctx.after.push(() => vn.after(el));
}

function create(vn, ctx) {
  const el = document.createElement(vn.tag);
  update(el, vn, { ...ctx, fresh: true });
  return el;
}

const keyOf = (vn, i) => (vn.key != null ? 'k' + vn.key : 'i' + i + vn.tag);

// Copies a leaving element in place and plays its exit motion on the copy.
function ghost(el, ctx) {
  const spec = el._v && el._v.motion && el._v.motion.exit;
  if (!spec || ctx.fresh || !ctx.root.contains(el)) return el.remove();
  const r = el.getBoundingClientRect();
  const base = ctx.root.getBoundingClientRect();
  const c = el.cloneNode(true);
  Object.assign(c.style, { position: 'absolute', left: r.left - base.left + 'px', top: r.top - base.top + 'px',
    width: r.width + 'px', height: r.height + 'px', margin: 0, pointerEvents: 'none', zIndex: 3 });
  el.remove();
  ctx.root.appendChild(c);
  ctx.play(c, spec).then(() => c.remove());
}

export function patchKids(parent, kids, ctx) {
  const old = new Map();
  [...parent.children].forEach((el, i) => { if (el._v) old.set(keyOf(el._v, el._i ?? i), el); });
  const els = kids.map((vn, i) => {
    const k = keyOf(vn, i);
    let el = old.get(k);
    if (el && el.tagName.toLowerCase() === vn.tag) { old.delete(k); update(el, vn, { ...ctx, fresh: false }); }
    else { el = create(vn, ctx); el._new = true; }
    el._i = i;
    return el;
  });
  old.forEach(el => ghost(el, ctx));
  els.forEach((el, i) => {
    if (parent.children[i] !== el) parent.insertBefore(el, parent.children[i] || null);
    const enter = el._new && !ctx.fresh && el._v.motion && el._v.motion.enter;
    if (enter) ctx.after.push(() => ctx.play(el, enter));
    el._new = false;
  });
}

// Draws vnodes into a host element. play(el, spec) runs a motion and returns a promise.
export function patch(host, kids, play) {
  const ctx = { root: host, play, after: [], fresh: false };
  patchKids(host, kids, ctx);
  ctx.after.forEach(f => f());
}
