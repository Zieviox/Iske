// An app: the parsed layout and style sheet, ready for view() and act().

import { parseLayout } from './parse.js';
import { parseStyle } from './style.js';
import { motionOf } from './motion.js';

// Warns (never stops) when two conditions can't both hold: same data, different values.
function lintConds(n, warn) {
  ['hd', 'ht', 'of'].forEach(id => {
    const ms = n.mods.filter(x => x.id === id && x.src && x.val !== undefined);
    const norm = v => (v === '' ? '0' : v);
    const clash = ms.some(a => ms.some(b => a.src === b.src && norm(a.val) !== norm(b.val)));
    if (clash) warn(`line ${n.line}: the "${id}" conditions can never all hold`);
  });
}

function lintNode(n, groups, warn) {
  lintConds(n, warn);
  if (n.nav && n.nav.type !== '<' && !n.titleRef) {
    const to = (n.nav.to || n.title).toLowerCase();
    if (!groups[to]) warn(`line ${n.line}: no group named "${n.nav.to || n.title}"`);
  }
  const lower = n.refs.filter(r => /^@[a-z_]\w*$/.test(r));
  // A toggle can also run a function when its row is tapped.
  if (lower.length && n.input && !['b', 'x'].includes(n.input)) {
    warn(`line ${n.line}: ${lower[0]} is lowercase, so it is a function. Data is CAPS, like ${lower[0].toUpperCase()}`);
  }
  if (lower.length > 1) warn(`line ${n.line}: more than one function (${lower.join(' ')})`);
  [...(n.parts || []), ...(n.barParts || []), ...n.children].forEach(c => lintNode(c, groups, warn));
}

// A later group with the same name replaces the earlier one; with "-- ad" it adds its lines
// instead, at the end; "-- ad<n>" puts them before the group's line n (ad1: at the start).
function groupAdd(map, g) {
  const key = g.title.toLowerCase();
  const old = map[key];
  const m = g.mods.find(x => x.id === 'ad');
  if (!m || !old) return void (map[key] = g);
  const at = m.num ? Math.min(Math.max(m.num - 1, 0), old.children.length) : old.children.length;
  map[key] = { ...old, children: [...old.children.slice(0, at), ...g.children, ...old.children.slice(at)] };
}

// mcu: Material's colour library, or null to keep the default colours.
export function createApp({ layout, style = '', mcu = null }) {
  const warnings = [];
  const warn = m => { if (!warnings.includes(m)) warnings.push(m); };
  const st = parseStyle(style, warn, mcu);
  const tree = parseLayout(layout, warn);
  const groups = {};
  const defs = {};
  tree.forEach(g => groupAdd(g.isDef ? defs : groups, g));
  tree.forEach(n => lintNode(n, groups, warn));
  const sizing = { u: st.scale / 100, t: (st.scale / 100) * (st['text-scale'] / 100),
    grouped: st.lists === 'grouped', density: -(st.density || 0) * 4 };
  return { groups, defs, styles: st.styles, roles: st.roles, main: st.main, motion: motionOf(st),
    sizing, gestures: { hold: 500 }, warnings, sheet: st };
}

export const firstGroup = app => Object.keys(app.groups)[0] || null;
