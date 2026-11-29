// Turns the DOM wrapper's plain vnodes into Preact vnodes. Draws nothing on its own:
// every look and rule comes from impl's tree and the DOM wrapper's draw functions.
// NOT TESTED, up for refinement (Gtex 2026-11-29).

// Preact sets style keys as properties, so "border-radius" and "--u" go in as one CSS text.
const styleText = s => Object.entries(s).map(([k, x]) => `${k}:${x}`).join(';');

function propsOf(vn, ctx) {
  const p = { key: vn.key, class: vn.cls || undefined, ...(vn.attrs || {}), ...(vn.props || {}) };
  if (vn.style) p.style = styleText(vn.style);
  Object.entries(vn.on || {}).forEach(([type, f]) => { p['on' + type] = f; });
  if (vn.html != null) p.dangerouslySetInnerHTML = { __html: vn.html };
  // A new function each draw, so Preact calls it with the element every draw.
  p.ref = el => { if (el) ctx.seen(el, vn); };
  return p;
}

export function toPreact(h, vn, ctx) {
  if (vn == null) return null;
  const kids = vn.html != null ? null : vn.text != null ? vn.text : (vn.kids || []).map(k => toPreact(h, k, ctx));
  return h(vn.tag, propsOf(vn, ctx), kids);
}
