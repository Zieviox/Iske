// Motion (M3 MotionTokens) as numbers. A wrapper gets frames and timing as plain data
// and only plays them: { from, to, time, ease: { cubic: [4] } | { samples: [...] } }.

export const TIMES = { short1: 50, short2: 100, short3: 150, short4: 200, medium1: 250, medium2: 300,
  medium3: 350, medium4: 400, long1: 450, long2: 500, long3: 550, long4: 600,
  'extra-long1': 700, 'extra-long2': 800, 'extra-long3': 900, 'extra-long4': 1000 };
export const EASES = { linear: [0, 0, 1, 1], standard: [0.2, 0, 0, 1], 'standard-accelerate': [0.3, 0, 1, 1],
  'standard-decelerate': [0, 0, 0, 1], emphasized: [0.2, 0, 0, 1], 'emphasized-accelerate': [0.3, 0, 0.8, 0.15],
  'emphasized-decelerate': [0.05, 0.7, 0.1, 1] };
// [damping ratio, stiffness] per scheme (StandardMotionTokens / ExpressiveMotionTokens, spatial).
export const SPRINGS = { standard: { fast: [0.9, 1400], default: [0.9, 700], slow: [0.9, 300] },
  expressive: { fast: [0.6, 800], default: [0.8, 380], slow: [0.8, 200] } };
export const BUILTIN_ANIMS = {
  drawer: { from: 'slide 100%', to: 'slide 0', time: 'medium4', ease: 'emphasized-decelerate' },
  panel: { from: 'scale 0.9 fade 0', to: 'scale 1 fade 1', time: 'medium2', ease: 'emphasized-decelerate' },
  expand: { from: 'y -8 fade 0', to: 'y 0 fade 1', time: 'medium1', ease: 'standard-decelerate' },
  // Snackbar: scale 0.8 to 1 on the fast spatial spring, with a fade (SnackbarHost).
  toast: { from: 'scale 0.8 fade 0', to: 'scale 1 fade 1', ease: 'spring fast' },
  // Tooltip (Tooltip.kt): scale 0.8 to 1 on the fast spatial spring. Guide cards use it too.
  tooltip: { from: 'scale 0.8 fade 0', to: 'scale 1 fade 1', ease: 'spring fast' },
  spot: { from: 'fade 0', to: 'fade 1', ease: 'spring fast' },
  banner: { from: 'y -16 fade 0', to: 'y 0 fade 1', time: 'medium2', ease: 'emphasized-decelerate' },
  // The scrim behind a drawer or panel fades with it; the wrapper borrows its owner's timing.
  scrim: { from: 'fade 0', to: 'fade 1', time: 'medium2', ease: 'emphasized-decelerate' },
};

// From the parsed style sheet: scheme, speed (0 = no motion) and named animations.
export function motionOf(st) {
  return { scheme: st.motion, speed: st['motion-speed'] / 100, anims: { ...BUILTIN_ANIMS, ...st.anims } };
}

// "x 10 fade 0" -> { x: 10, fade: 0 }. Lengths stay numbers (dp) or "N%" strings.
export function frame(spec) {
  const w = String(spec || '').split(/\s+/);
  const v = {};
  for (let i = 0; i + 1 < w.length; i += 2) v[w[i]] = /%$/.test(w[i + 1]) ? w[i + 1] : +w[i + 1];
  return v;
}

// A damped spring from 0 to 1, sampled (at most ~60 points) with its settle time.
export function springSamples(scheme, name) {
  const [z, k] = (SPRINGS[scheme] || SPRINGS.standard)[name] || SPRINGS.standard.default;
  const w = Math.sqrt(k), dt = 1 / 120;
  let x = 0, v = 0, t = 0;
  const pts = [0];
  while (t < 3 && !(t > 0.05 && Math.abs(1 - x) < 0.002 && Math.abs(v) < 0.01)) {
    v += (w * w * (1 - x) - 2 * z * w * v) * dt;
    x += v * dt;
    t += dt;
    pts.push(+x.toFixed(4));
  }
  const step = Math.max(1, Math.floor(pts.length / 60));
  return { samples: pts.filter((_, i) => i % step === 0).concat(1), time: t * 1000 };
}

// Timing for one animation; closing swaps a decelerate curve for its accelerate twin and is at
// most short4 (200 ms): M3 easing and duration, emphasized accelerate for exits at 200 ms, so a
// leaving drawer is gone before what opened over it is read.
function timing(motion, a, closing) {
  const e = String(a.ease || 'standard');
  const sp = e.match(/^spring\s+(\w+)$/);
  if (sp) {
    const s = springSamples(motion.scheme, sp[1]);
    return { time: s.time, ease: { samples: s.samples } };
  }
  const four = e.split(/[\s,]+/).map(Number);
  let cubic = EASES[e] || (four.length === 4 && four.every(x => !isNaN(x)) ? four : EASES.standard);
  const twin = EASES[e.replace('decelerate', 'accelerate')];
  const time = TIMES[a.time] || +a.time || 300;
  if (closing && twin) return { time: Math.min(time, TIMES.short4), ease: { cubic: twin } };
  return { time, ease: { cubic } };
}

// Everything a wrapper needs to play a named animation, or null for none.
// Closing plays it backwards (from and to swapped). side: s e u b, where slide comes from.
export function playSpec(motion, name, closing, side = 'b') {
  const a = motion.anims[name];
  if (!a || !motion.speed) return null;
  const tm = timing(motion, a, closing);
  const ends = [frame(a.from), frame(a.to)];
  const [from, to] = closing ? ends.reverse() : ends;
  return { from, to, side, closing: !!closing, time: tm.time / motion.speed, ease: tm.ease };
}
