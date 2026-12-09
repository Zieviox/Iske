// Measuring and placing: things only the drawing side can know (sizes, positions, scroll).

const unit = el => +getComputedStyle(el.closest('.phone') || el).getPropertyValue('--u') || 1;
const phoneOf = el => el.closest('.phone') || el.parentElement;
const byKey = (root, k) => root.querySelector(`[data-k="${CSS.escape(k)}"]`);

// M3's centred title (Compose TopAppBarLayout): centred on the whole bar, pushed off the
// back button or the icons if it would cover them, cut with … if too long.
export function placeTitle(top) {
  const cell = top.querySelector('.splitcell.fill');
  if (!top.classList.contains('center') || !cell) return;
  const cells = [...top.querySelectorAll('.splitcell')];
  const i = cells.indexOf(cell);
  const sum = list => list.reduce((w, c) => w + c.offsetWidth, 0);
  const u = unit(top);
  const start = Math.max(16 * u, 4 * u + sum(cells.slice(0, i)));
  const end = 4 * u + sum(cells.slice(i + 1));
  const bw = top.clientWidth;
  const w = Math.min(cell.firstChild.scrollWidth, bw - start - end);
  let x = (bw - w) / 2;
  if (x < start) x = start;
  else if (x + w > bw - end) x = bw - end - w;
  Object.assign(cell.style, { left: x + 'px', width: w + 'px' });
}

// Above the line with a 4 dp gap, below it when there is no room; kept inside the screen.
export function placeTip(tip) {
  const ph = phoneOf(tip);
  const el = byKey(ph, tip.dataset.anchor);
  if (!el) return;
  const p = ph.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const gap = 4 * unit(ph);
  const above = r.top - p.top - tip.offsetHeight - gap;
  const top = above >= 0 ? above : r.bottom - p.top + gap;
  const mid = r.left - p.left + r.width / 2 - tip.offsetWidth / 2;
  Object.assign(tip.style, { top: top + 'px', left: Math.max(8, Math.min(mid, p.width - tip.offsetWidth - 8)) + 'px' });
}

// The spotlight sits on the lit line; the card moves to the top when the line is low.
// The line is scrolled into view once per step.
export function placeGuide(card) {
  const ph = phoneOf(card);
  const el = card.dataset.lit && byKey(ph, card.dataset.lit);
  const spot = ph.querySelector('.spot');
  if (!el || !spot) return;
  const place = () => {
    const p = ph.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    Object.assign(spot.style, { left: r.left - p.left + 'px', top: r.top - p.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    card.classList.toggle('top', r.top - p.top + r.height / 2 > p.height / 2);
  };
  if (!card._scrolled) el.scrollIntoView({ block: 'nearest' });
  card._scrolled = true;
  place();
  ph.querySelectorAll('.screen, .scroll').forEach(s => { if (!s._guide) s.addEventListener('scroll', () => s._guideFn && s._guideFn()); s._guide = 1; s._guideFn = place; });
}

const fromBottom = s => s.scrollHeight - s.scrollTop - s.clientHeight;

// The jump pill: shown when rows are unseen or when scrolled up past showOver; sits above
// the screen's bottom bar. Crossing seenUnder is reported back (the impl decides the rest).
export function placeJump(pill, f, D) {
  const ph = phoneOf(pill);
  const list = byKey(ph, f.k);
  const scr = list && (list.closest('.scroll') || list.closest('.screen'));
  if (!scr) return (pill.hidden = true);
  const show = () => {
    const fb = fromBottom(scr);
    const low = fb < f.seenUnder;
    if (scr._low !== low) { scr._low = low; D.send({ ...f.report, low }, f.k); }
    pill.hidden = !(f.unseen > 0 || fb > f.showOver);
    const bar = scr.parentElement && scr.parentElement.querySelector(':scope>.botbar');
    const edge = (bar || scr).getBoundingClientRect()[bar ? 'top' : 'bottom'];
    pill.style.bottom = (ph.getBoundingClientRect().bottom - edge + 12) + 'px';
  };
  scr._jumpFn = show;
  if (!scr._jump) scr.addEventListener('scroll', () => scr._jumpFn(), { passive: true });
  scr._jump = 1;
  scr._low = scr._low ?? true;
  show();
}

// A scroll effect from the impl: a list's screen to its end, or a row to the top.
export function scrollTo(root, e) {
  const list = byKey(root, e.k);
  const scr = list && (list.closest('.scroll') || list.closest('.screen'));
  if (!scr) return;
  const row = e.row != null ? list.querySelectorAll('.row')[e.row] : null;
  if (row) row.scrollIntoView({ behavior: 'smooth', block: 'start' });
  else if (e.smooth) scr.scrollTo({ top: scr.scrollHeight, behavior: 'smooth' });
  else scr.scrollTop = scr.scrollHeight;
}

// M3 scrollable tab row (Compose TabRowDefaults: 52 dp start edge, tabs at least 90 dp):
// used only when the tabs don't fit side by side. The picked tab is kept in view.
export function fitTabs(bar) {
  bar.classList.add('scroll');
  const tabs = [...bar.children];  // the tabs and anything at the row's end
  const need = tabs.reduce((w, x) => w + x.offsetWidth, 0) + 52 * unit(bar);
  const fits = need <= bar.clientWidth;
  bar.classList.toggle('scroll', !fits);
  const on = bar.querySelector('.on');
  if (!fits && on && !bar._seen) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  bar._seen = !fits;
}

// M3 menu (MenuTokens): under its opener, end-aligned with it when it sits past the middle,
// else start-aligned; kept 8 inside the screen, scrolls when taller than the room below.
export function placeMenu(menu, r) {
  const ph = phoneOf(menu);
  const p = ph.getBoundingClientRect();
  const edge = 8 * unit(ph);
  const w = menu.offsetWidth;
  const left = r.left + r.width / 2 > p.left + p.width / 2 ? r.right - p.left - w : r.left - p.left;
  const top = r.bottom - p.top;
  Object.assign(menu.style, { left: Math.max(edge, Math.min(left, p.width - w - edge)) + 'px', top: top + 'px',
    maxHeight: (p.height - top - edge) + 'px' });
}
