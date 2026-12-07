// Neutral colours without Material's colour library (the phone has none): each default
// surface, text and outline colour keeps its tone and takes the hue of a seed, with a little
// colour. Tone is CIELAB L*, which is exactly HCT's tone; hue and chroma here are CIELAB's,
// close enough at the low chroma neutrals have (M3 fidelity: neutral chroma = source / 8).

const NEUTRAL = ['surface', 'on-surface', 'surface-container', 'surface-container-high',
  'surface-container-highest', 'surface-container-low', 'inverse-surface', 'inverse-on-surface'];
const VARIANT = ['on-surface-variant', 'outline', 'outline-variant'];
const D65 = [0.95047, 1, 1.08883];
const M = [[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]];
const MI = [[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.204, 1.057]];

const lin = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const f = t => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
const fi = t => (t ** 3 > 216 / 24389 ? t ** 3 : (116 * t - 16) / (24389 / 27));
const mul = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);

// #hex to [L, chroma, hue in radians].
export function lch(hex) {
  const rgb = [1, 3, 5].map(i => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  const [x, y, z] = mul(M, rgb).map((v, i) => f(v / D65[i]));
  const a = 500 * (x - y);
  const b = 200 * (y - z);
  return [116 * y - 16, Math.hypot(a, b), Math.atan2(b, a)];
}

// [L, chroma, hue] to #hex, giving up chroma until it fits in sRGB.
export function hexOf(L, c, h) {
  for (let k = c; k >= 0; k -= 0.5) {
    const y = (L + 16) / 116;
    const xyz = [y + (k * Math.cos(h)) / 500, y, y - (k * Math.sin(h)) / 200].map((v, i) => fi(v) * D65[i]);
    const rgb = mul(MI, xyz).map(gam);
    if (rgb.every(v => v >= -0.001 && v <= 1.001) || k < 0.5) {
      return '#' + rgb.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
    }
  }
  return null;
}

// The seed for one mode (0 light, 1 dark): %neutral's for that mode, else %primary's at 1/8
// of its chroma. null when there is neither.
function seedFor(out, mode) {
  const g = out.given;
  const mine = mode === (out.main === 'light' ? 0 : 1) ? 'main' : 'other';
  const n = g.neutral && (g.neutral[mine] || g.neutral[mode ? 'dark' : 'light']);
  if (/^#[0-9a-f]{6}$/i.test(n || '')) return lch(n);
  const p = g.primary && (g.primary[mine] || g.primary.main);
  if (!/^#[0-9a-f]{6}$/i.test(p || '')) return null;
  const [, c, h] = lch(p);
  return [0, c / 8, h];
}

// The roles built from primary's hue, as [role, light tone, dark tone, chroma]: on-primary at
// primary's own chroma; the secondary family at chroma 16 (M3 tonal spot secondary).
const FROM_PRIMARY = [['on-primary', 100, 20, null], ['inverse-primary', 80, 40, null],
  ['secondary-container', 90, 30, 16], ['on-secondary-container', 10, 90, 16]];

// Tints the defaults of the neutral roles you didn't write, in both modes, and builds the
// roles that follow primary's hue (on-primary, secondary container) from the primary you wrote.
export function tintRoles(out) {
  [0, 1].forEach(mode => {
    const seed = seedFor(out, mode);
    if (!seed) return;
    const tint = (names, c) => names.filter(n => !out.given[n]).forEach(n => {
      out.roles[n][mode] = hexOf(lch(out.roles[n][mode])[0], c, seed[2]);
    });
    tint(NEUTRAL, Math.min(seed[1], 6));
    tint(VARIANT, Math.min(seed[1] * 2, 12));
  });
  if (out.given.primary) primaryRoles(out);
}

function primaryRoles(out) {
  FROM_PRIMARY.filter(([n]) => !out.given[n]).forEach(([n, light, dark, chroma]) => {
    [0, 1].forEach(mode => {
      const [, c, h] = lch(out.roles.primary[mode]);
      out.roles[n][mode] = hexOf(mode ? dark : light, chroma === null ? c : Math.min(c, chroma), h);
    });
  });
}
