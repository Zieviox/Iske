// Iske, JavaScript implementation. All the rules live here; a wrapper only draws.
//   const app = createApp({ layout, style, mcu })
//   let store = { state: initState(app), data }
//   const { root } = view(app, store, { dark })      -> the tree to draw
//   ({ store, effects } = act(app, store, action))   -> on every action the tree carries
export { createApp, firstGroup } from './src/app.js';
export { view } from './src/screen.js';
export { initState, fitState } from './src/state.js';
export { act } from './src/act.js';
export { playSpec, motionOf, BUILTIN_ANIMS, TIMES, EASES, SPRINGS } from './src/motion.js';
export { FOLLOW } from './src/view.js';
export { parseLayout, layoutStyle, toHashes, toIndents } from './src/parse.js';
export { parseStyle } from './src/style.js';
export { ROLES, LETTER, MODS, DRAWER, drawerOf, SIZES, LINES, GAPS, ICONS } from './src/grammar.js';
export { hasMod, walk, setIn, makeRef, refGet, holds, allHold, badges, STATUS, styleOf, tuckLines } from './src/data.js';
