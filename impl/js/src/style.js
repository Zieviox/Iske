// Style sheet text to { styles, roles, anims, main, scale, density, ... }.
// Colours need Material's colour library: pass it as mcu (or null to keep the defaults).

import { ROLES } from './grammar.js';
import { seedRoles, fillModes } from './colours.js';
import { tintRoles } from './tint.js';
// A style on one line: "id prop:value ...", or a colour "%name #main #other".
function parseStyleLine(t, i, out, warn) {
  const [id, ...rest] = t.split(/\s+/);
  if (id[0] === '@') warn(`style line ${i + 1}: colours are marked with %, like %${id.slice(1)}`);
  if (id[0] === '%') {
    out.given[id.slice(1)] = { main: rest[0], other: rest[1] };
    return;
  }
  const o = {};
  rest.forEach(p => {
    const k = p.indexOf(':');
    if (k < 1) warn(`style line ${i + 1}: "${p}" needs prop:value`);
    else o[prop(p.slice(0, k))] = p.slice(k + 1);
  });
  out.styles[id] = o;
}

// Full-word props, and the short names they stand for.
const WORDS = {
  background: 'bg', color: 'fg', radius: 'round', 'text-size': 'size', 'text-weight': 'tw',
  grow: 'weight', width: 'w', margin: 'm',
};
const prop = k => WORDS[k] || k;

// "# id" or "%name" opens a block; its lines follow until a blank line.
function openBlock(id, out) {
  if (id[0] === '!') return { anim: (out.anims[id.slice(1)] = {}) };
  if (id[0] !== '%') return { style: (out.styles[id] = {}) };
  return { role: (out.given[id.slice(1)] = {}) };
}

// One line inside a block: "prop value", or "light #.." / "dark #.." for a colour.
function blockLine(cur, t, i, warn) {
  const [k, ...rest] = t.split(/\s+/);
  const v = rest.join(' ');
  if (!v) return warn(`style line ${i + 1}: "${k}" needs a value`);
  if (cur.anim) cur.anim[k] = v;
  else if (cur.style) cur.style[prop(k)] = v;
  else if (k === 'light' || k === 'dark') cur.role[k] = v;
  else warn(`style line ${i + 1}: a colour takes "light" or "dark", not "${k}"`);
}

export function parseStyle(src, warn = () => {}, mcu = null) {
  const out = { styles: {}, roles: JSON.parse(JSON.stringify(ROLES)), given: {}, main: 'light', scale: 100, 'text-scale': 100, lists: 'grouped', motion: 'standard', 'motion-speed': 100, anims: {} };
  let cur = null;
  src.split('\n').forEach((raw, i) => {
    const t = raw.trim();
    if (!t) cur = null;
    if (!t || t.startsWith('//')) return;
    const head = t.match(/^#\s+(\S+)$/) || t.match(/^([%!]\S+)$/);
    if (head) cur = openBlock(head[1], out);
    else if (/^main\s+(light|dark)$/.test(t)) out.main = t.split(/\s+/)[1];
    else if (/^lists\s+(grouped|flat)$/.test(t)) out.lists = t.split(/\s+/)[1];
    else if (/^motion\s+(standard|expressive)$/.test(t)) out.motion = t.split(/\s+/)[1];
    else if (/^density\s+-?[0-4]$/.test(t)) out.density = Math.min(0, +t.split(/\s+/)[1]);
    else if (/^motion-speed\s+\d+$/.test(t)) out['motion-speed'] = +t.split(/\s+/)[1];
    else if (/^(scale|text-scale)\s+\d+$/.test(t)) out[t.split(/\s+/)[0]] = +t.split(/\s+/)[1];
    else if (cur) blockLine(cur, t, i, warn);
    else parseStyleLine(t, i, out, warn);
  });
  if (mcu) seedRoles(out, mcu);
  Object.keys(out.given).forEach(name => fillModes(name, out, mcu));
  if (!mcu) tintRoles(out);
  // M3 switch: the selected track is the primary colour (SwitchTokens SelectedTrackColor).
  if (!out.given['toggle-on']) out.roles['toggle-on'] = [...out.roles.primary];
  return out;
}
