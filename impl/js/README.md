# impl/js

The JavaScript implementation of Iske. Layout and style sheet in, plain data
out. No DOM, no UI library: wrappers in `wrappers/js/` draw it.

```js
import { parseLayout, parseStyle, allHold, badges } from './index.js';
const groups = parseLayout(layoutText, warn);   // # groups with their lines
const style = parseStyle(styleText, warn, mcu); // mcu: Material colour lib or null
```

| File | What |
| --- | --- |
| `src/grammar.js` | Letters, modifiers, drawer sides, default colours, type scale. |
| `src/parse.js` | Layout text to node tree; indents to # and back. |
| `src/style.js` | Style sheet: settings, `# style` blocks, `%colours`, `!anims`. |
| `src/colours.js` | M3 scheme from `%primary`; one mode built from the other. |
| `src/data.js` | `@DATA` refs, `hd`/`ht` conditions, `bd` badges, `ec` tuck. |

Not split out yet: the view tree (what to draw for a screen), motion values,
tooltips and guides. They are still inside `playground/index.html`.

Tests: `npm test` (Node 20+, no dependencies). Rules: every function 30 lines
or fewer; flat data; pure functions; side effects only in wrappers.
