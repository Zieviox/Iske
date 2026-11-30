// One colour mode built from the other, and a full M3 scheme from %primary.

import { ROLES } from './grammar.js';

// Material's tones (0 black .. 100 white) for each role, as [light, dark].
// X stands for primary, secondary, tertiary or error.
const TONES = {
  'X': [40, 80], 'on-X': [100, 20], 'X-container': [90, 30], 'on-X-container': [10, 90],
  'surface': [98, 6], 'on-surface': [10, 90], 'on-surface-variant': [30, 80],
  'outline': [50, 60], 'surface-container': [94, 12], 'surface-container-high': [92, 17],
  'surface-container-highest': [90, 22], 'outline-variant': [80, 30], 'surface-container-low': [96, 10],
};

// The tone a colour should have in the other mode.
function otherTone(name, tone, toDark) {
  const pair = TONES[name.replace(/primary|secondary|tertiary|error/, 'X')];
  if (pair) return pair[toDark ? 1 : 0];
  return toDark ? Math.max(6, Math.min(94, 100 - tone + 10)) : Math.max(6, Math.min(94, 110 - tone));
}

// Same hue and colourfulness, the other mode's tone. Needs Material's library.
function buildColour(mcu, hex, name, toDark) {
  if (!mcu || !/^#[0-9a-f]{6}$/i.test(hex || '')) return hex;
  const { Hct, argbFromHex, hexFromArgb } = mcu;
  const c = Hct.fromInt(argbFromHex(hex));
  return hexFromArgb(Hct.from(c.hue, c.chroma, otherTone(name, c.tone, toDark)).toInt());
}

// Material's names for the colours the playground draws with.
const SCHEME_KEYS = {
  'primary': 'primary', 'on-primary': 'onPrimary',
  'secondary-container': 'secondaryContainer', 'on-secondary-container': 'onSecondaryContainer',
  'surface': 'surface', 'on-surface': 'onSurface', 'on-surface-variant': 'onSurfaceVariant',
  'surface-container': 'surfaceContainer', 'surface-container-high': 'surfaceContainerHigh',
  'surface-container-highest': 'surfaceContainerHighest', 'outline-variant': 'outlineVariant',
  'surface-container-low': 'surfaceContainerLow',
  'outline': 'outline', 'error': 'error', 'on-error': 'onError', 'toggle-on': 'primary',
  'inverse-surface': 'inverseSurface', 'inverse-on-surface': 'inverseOnSurface', 'inverse-primary': 'inversePrimary',
};

// The colour you wrote for a name, in the main mode, if it's a #hex.
function seedOf(out, name) {
  const g = out.given[name];
  const v = g && (g[out.main] || g.main || g.light || g.dark);
  return /^#[0-9a-f]{6}$/i.test(v || '') ? v : null;
}

// Every colour, both modes, built from %primary (Material's "fidelity" scheme).
// %secondary, %tertiary, %neutral, %neutral-variant and %error, if written,
// steer their own families too, like Material Theme Builder's core colours.
export function seedRoles(out, mcu) {
  const seed = seedOf(out, 'primary');
  if (!mcu || !seed) return;
  const { DynamicScheme, Variant, TonalPalette, Hct, argbFromHex, hexFromArgb } = mcu;
  const pal = {};
  ['secondary', 'tertiary', 'neutral', 'neutral-variant', 'error'].forEach(n => {
    const v = seedOf(out, n);
    if (v) pal[n.replace(/-v/, 'V') + 'Palette'] = TonalPalette.fromInt(argbFromHex(v));
  });
  const base = { sourceColorHct: Hct.fromInt(argbFromHex(seed)), variant: Variant.FIDELITY, contrastLevel: 0 };
  const [lt, dk] = [false, true].map(isDark => new DynamicScheme({ ...base, isDark, ...pal }));
  Object.entries(SCHEME_KEYS).forEach(([name, key]) => {
    out.roles[name] = [hexFromArgb(lt[key]), hexFromArgb(dk[key])];
  });
}

// A colour you wrote: your value in the main mode, the other built (or yours too).
export function fillModes(name, out, mcu) {
  const g = out.given[name];
  const other = out.main === 'light' ? 'dark' : 'light';
  const main = g[out.main] || g.main;
  const given = g[other] || g.other;
  const mine = main || given;
  if (!mine) return;
  const own = (ROLES[name] || [])[out.main === 'light' ? 1 : 0];
  const built = given || (mcu ? buildColour(mcu, mine, name, out.main === 'light') : own || mine);
  out.roles[name] = out.main === 'light' ? [mine, built] : [built, mine];
}
