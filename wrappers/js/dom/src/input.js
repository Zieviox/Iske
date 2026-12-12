// Pointer gestures (press and hold, drag to move), keys, and playing motion specs.

// Press and hold runs the action after ms; the click that ends the hold (if the device
// sends one: a mouse does, a long touch may not) is swallowed, and only that one.
export function holdGesture(e, ms, fire) {
  const el = e.currentTarget;
  let done = false;
  const timer = setTimeout(() => { done = true; fire(); }, ms);
  const stop = ev => {
    clearTimeout(timer);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => el.removeEventListener(t, stop));
    if (done && ev.type === 'pointerup') swallowClick(el);
  };
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => el.addEventListener(t, stop));
}

// The list of the same group under the pointer. A folder's header counts as its list.
// Asked of the row's own root, so it also finds rows inside a shadow root.
function dropTarget(x, y, group, row) {
  const el = row.getRootNode().elementFromPoint(x, y);
  const exh = el && el.closest('.exh');
  const exp = exh && exh.parentElement;
  const host = exp ? (exp.matches('[data-mg]') ? exp : exp.querySelector('[data-mg]')) : el && el.closest('[data-mg]');
  if (!host || host.dataset.mg !== group || row.contains(host)) return null;
  return host;
}

// Where the dragged row lands: in its own list (move) or another of its group (moveAcross).
function dropAction(ev, row, listK, pos, mids) {
  const host = row.parentElement;
  const to = host.dataset.mg && dropTarget(ev.clientX, ev.clientY, host.dataset.mg, row);
  if (to && to !== host) {
    const rows = [...to.children].filter(r => r.classList.contains('row'));
    const at = rows.filter(r => { const b = r.getBoundingClientRect(); return b.top + b.height / 2 < ev.clientY; }).length;
    return { t: 'moveAcross', k: listK, pos, to: to.dataset.fk, at };
  }
  return { t: 'move', k: listK, pos, to: mids.filter((m, i) => i !== pos && m < ev.clientY).length };
}

// The row follows the pointer from y0; on release the impl gets one move action.
function startDrag(row, y0, listK, pos, send) {
  const rows = [...row.parentElement.children].filter(x => x.classList.contains('row'));
  const mids = rows.map(r => r.getBoundingClientRect()).map(b => b.top + b.height / 2);
  row.classList.add('dragging');
  row.style.pointerEvents = 'none';
  const onMove = ev => { row.style.transform = `translateY(${ev.clientY - y0}px)`; };
  const onUp = ev => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    row.classList.remove('dragging');
    row.style.transform = row.style.pointerEvents = '';
    send(dropAction(ev, row, listK, pos, mids));
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
}

// Drag by the handle (mouse and touch).
export function dragGesture(e, listK, pos, send) {
  e.preventDefault();
  e.stopPropagation();
  startDrag(e.currentTarget.closest('.row'), e.clientY, listK, pos, send);
}

// Press and hold a row of an "m" list (no handle needed): after ms it lifts (a haptic tick
// where the device has one); moving then drags it. Letting go without moving runs the row's
// own hold action. Moving more than 8 px before the lift is a scroll, not a drag.
const SLOP = 8;
const SKIP = '.iconbtn, input, textarea, .handle, .mv';

export function liftGesture(e, ms, listK, lift, send) {
  if (e.button > 0 || e.target.closest(SKIP)) return;
  const row = e.currentTarget, x0 = e.clientX, y0 = e.clientY;
  let armed = false;
  const off = () => ['pointermove', 'pointerup', 'pointercancel'].forEach(t => window.removeEventListener(t, on[t]));
  const quit = () => { clearTimeout(timer); off(); row.classList.remove('lifted'); window.removeEventListener('touchmove', hush); };
  const hush = ev => { if (armed) ev.preventDefault(); };
  const on = {
    pointermove: ev => {
      const far = Math.hypot(ev.clientX - x0, ev.clientY - y0) > SLOP;
      if (!far) return;
      if (!armed) return quit();
      quit();
      startDrag(row, y0, listK, lift.pos, send);
      row.style.transform = `translateY(${ev.clientY - y0}px)`;
    },
    pointerup: () => {
      const was = armed;
      quit();
      if (!was) return;
      swallowClick(row);
      if (lift.hold) send({ ...lift.hold, from: lift.from });
    },
    pointercancel: quit,
  };
  const timer = setTimeout(() => { armed = true; row.classList.add('lifted'); if (navigator.vibrate) navigator.vibrate(10); }, ms);
  off();
  ['pointermove', 'pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, on[t]));
  window.addEventListener('touchmove', hush, { passive: false });
}

// The click that ends a hold or a drag is not a tap. Only that click: the eater goes at the
// next press (a new tap) or after 400 ms, whichever comes first, since a long touch may
// send no click at all.
function swallowClick(el) {
  const eat = ev => { ev.stopImmediatePropagation(); ev.preventDefault(); done(); };
  const done = () => {
    clearTimeout(timer);
    el.removeEventListener('click', eat, { capture: true });
    window.removeEventListener('pointerdown', done, { capture: true });
  };
  const timer = setTimeout(done, 400);
  el.addEventListener('click', eat, { capture: true });
  window.addEventListener('pointerdown', done, { capture: true });
}

export function keyCombo(e) {
  const k = e.key.toLowerCase();
  return [e.ctrlKey && 'ctrl', e.altKey && 'alt', e.shiftKey && 'shift', k].filter(Boolean).join('+');
}

// A frame from the impl ({ x, y, scale, turn, fade, slide }) as CSS.
function cssFrame(f, side) {
  const px = x => (typeof x === 'string' ? x : x + 'px');
  const neg = d => (parseFloat(d) === 0 ? d : '-' + d);
  const sl = f.slide !== undefined ? { s: `translateX(${neg(px(f.slide))})`, e: `translateX(${px(f.slide)})`,
    u: `translateY(${neg(px(f.slide))})`, b: `translateY(${px(f.slide)})` }[side || 'b'] : '';
  const tr = [sl, f.x !== undefined && `translateX(${px(f.x)})`, f.y !== undefined && `translateY(${px(f.y)})`,
    f.scale !== undefined && `scale(${f.scale})`, f.turn !== undefined && `rotate(${f.turn}deg)`].filter(Boolean);
  const out = { transform: tr.join(' ') || 'none' };
  if (f.fade !== undefined) out.opacity = f.fade;
  return out;
}

const easing = ease => (ease.samples ? `linear(${ease.samples.join(',')})` : `cubic-bezier(${ease.cubic.join(',')})`);

// Plays a spec on an element; a scrim spec fades the backdrop and moves its box.
export function play(el, spec) {
  if (!el || !spec || !el.animate) return Promise.resolve();
  const opts = { duration: spec.time, easing: easing(spec.ease), fill: 'both' };
  const target = spec.scrim ? el.firstElementChild : el;
  const anims = [target.animate([cssFrame(spec.from, spec.side), cssFrame(spec.to, spec.side)], opts)];
  if (spec.scrim) {
    const shown = getComputedStyle(el).backgroundColor;
    const fr = [{ backgroundColor: 'rgba(0,0,0,0)' }, { backgroundColor: shown }];
    anims.push(el.animate(spec.closing ? fr.reverse() : fr, opts));
  }
  return Promise.all(anims.map(a => a.finished.then(() => a.cancel(), () => null)));
}
