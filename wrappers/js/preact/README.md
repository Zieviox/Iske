# wrappers/js/preact

Draws an Iske app with Preact. **NOT TESTED, up for refinement** (rushed for the first release, Gtex 2026-11-29).

It is as thin as it can be: `impl/js` makes the tree and handles every action, the DOM
wrapper's draw functions turn the tree into plain vnodes, and this wrapper hands those to
Preact (`to-preact.js`) instead of the DOM wrapper's own patcher. Same CSS (`../dom/iske.css`),
same `mount()` result: `{ dispatch, store, redraw, setOpts, update, unmount }`.

```js
import * as preact from 'preact';
import { createApp, initState } from '../../../impl/js/index.js';
import { mount } from './index.js';

const app = createApp({ layout, style });
const ui = mount(document.getElementById('phone'), {
  preact, app, store: { state: initState(app), data },
  onEffect: e => { if (e.type === 'run') myFunctions[e.fn]?.(e); },
});
```

Motion: enter plays on a node new under a parent that was already there; exit plays on a
copy left in place (same rule as the DOM wrapper).
