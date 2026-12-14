# impl/js

The JavaScript implementation of Iske. **Every rule lives here**: what a line
means, what a screen shows, what a tap does, when a toast closes, when a list
follows its end, what a guide lights. No DOM, no UI library. Wrappers in
`wrappers/js/` only draw the tree and send back the actions it carries.

```js
import { createApp, initState, view, act } from './index.js';

const app = createApp({ layout, style, mcu });      // mcu: Material colour lib, or null
let store = { state: initState(app), data };        // all plain JSON
const { root, warnings } = view(app, store, { dark: false });
// a tap on a node: send the action the node carries, with from = its key
const r = act(app, store, { ...node.on.tap, from: node.k });
store = r.store;   // new state and data (never changed in place)
r.effects;         // for the host: run (an app function), log, timer, scroll
```

## The tree

Every node has `t` (its type) and `k` (a stable key: screen, list row and line).
Any node may also carry: `lit` (highlighted), `badges`, `shape` (plain, bubble,
composer), `stick` (top, bottom), `align`, `follow` (lists that keep to their
end), `motion` (`enter` / `exit` animation names), `help` (its tooltip) and
`on` (`tap`, `hold`, `menu`, `hover`, `leave`: actions).

| `t` | What | Main fields |
| --- | --- | --- |
| `app` | the root | `top`, `banners`, `screen`, `pops`, `toast`, `tip`, `guide`, `tipMode` |
| `bar` | a top bar | `row` (a split), `center` |
| `screen` | the page | `kids`, `empty` |
| `drawer`, `panel` | pop-ups | `kids`, `bar` / `title`, `side`, `full`, `close` |
| `note` | toast or banner | `kind`, `msg`, `extra`, `acts` |
| `row` | button, toggle, radio, plain row | `role`, `label`, `icon`, `subs`, `mark`, `variant` (icon, button), `chev`, `toggle`, `radio`, `hover`, `look` |
| `text` | text or image | `text`, `format` (md-block, md-inline, plain, bold, image), `tuck` |
| `field` | text, date, slider, grow box, search | `input`, `variant`, `value`, `change`, `range`, `step`, `ticks`, `maxLines` |
| `group`, `expand` | a group; a folding group | `cap` / `label`, `kids`, `open`, `tools`, `toggle` |
| `split` | `A \| B` | `cells` (`fill`, `grow`, `node`) |
| `list` | rows | `rows` (`k`, `kids`, `card`, `check`, `move`), `select`, `drop`, `head` (folding) |
| `tabs` | tabs or pick-one chips | `variant`, `items`, `body` |
| `dropdown` | pick one from a menu | `value`, `open`, `choices`, `body` |
| `chips` | filter or assist chips | `items` |
| `tip`, `guide` | tooltip; guide card | `anchor` / `lit`, `text`, `buttons` |
| `custom` | a custom element (`## Map ~map`, SPEC 11.2): the app draws it | `name`, `label`, `kids` (the fallback when the wrapper doesn't know `name`) |
| `u`, `divider`, `gone` | input binding; line; hidden line | |

Lengths in looks are dp, text sizes sp; colours are already resolved for the mode.
Motion comes as numbers from `playSpec(app.motion, name, closing, side)`.

## Actions

Plain data, so they can be logged, replayed and tested: `go`, `back`, `run`,
`press`, `set`, `pick`, `chip`, `open`, `sel`, `selMode`, `move`, `moveAcross`,
`tip`, `hideTip`, `tipMode`, `doIt`, `guide`, `guideStep`, `guideEnd`, `key`,
`scroll`, `jump`, `closeNote`, `data` (the host changed the data), `init`.

| File | What |
| --- | --- |
| `src/grammar.js` | Letters, modifiers, drawer sides, default colours, type scale, icons. |
| `src/parse.js` | Layout text to node tree; indents to # and back. |
| `src/style.js`, `src/colours.js` | Style sheet; M3 scheme from `%primary`. |
| `src/data.js` | Refs as paths, `hd`/`ht` conditions, `bd` badges, `ec` tuck. |
| `src/motion.js` | M3 durations, easings, springs as numbers. |
| `src/ctx.js`, `src/rows.js`, `src/lists.js`, `src/view.js` | Lines to tree nodes. |
| `src/screen.js` | Screens, bars, pop-ups, notes, tooltip, guide: `view()`. |
| `src/state.js`, `src/act.js` | State and `act()`: tooltip mode, guides, follow. |

Tests: `npm test` (Node 20+, no dependencies). Rules: every function 30 lines
or fewer; flat data; pure functions; side effects only in wrappers.
