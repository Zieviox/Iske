# wrappers/js/dom

Draws the impl/js view tree with the plain DOM. It makes no choices: what to
show, what a tap does and when things move all come from the tree. It only
does what needs a real screen: measuring (centred title, tooltip place,
guide spotlight, jump pill), gestures (hold, drag), and playing motion.

```js
import { mount } from './src/mount.js';
const ui = mount(document.getElementById('phone'), {
  app, store, env: { dark },
  md: { marked, purify: DOMPurify },   // optional: Markdown in T lines
  msym: true,                          // Material Symbols font is loaded
  custom: { map: (node, D) => vnode }, // optional: draws custom elements (~map)
  onEffect: e => {},                   // run / log effects for the app
  onStore: store => {},                // after each action (save data here)
});
ui.dispatch(action); ui.update({ store }); ui.redraw();
```

| File | What |
| --- | --- |
| `src/vdom.js` | Tiny keyed patcher: elements kept by key, so scroll, focus and caret stay; plays enter on new nodes and exit on a copy of leaving ones. |
| `src/draw.js`, `src/draw-parts.js`, `src/draw-layers.js` | Tree nodes to DOM (the classes in `iske.css`). |
| `src/measure.js` | Centred title, tooltip, spotlight, jump pill, scroll. |
| `src/input.js` | Hold, drag, keys, motion specs to Web Animations. |
| `src/mount.js` | The loop: action, `act()`, effects, draw. |
| `iske.css` | The M3 look (numbers from Compose; see `spec/m3-numbers.md`). |

`demo.html` draws one example (`?ex=app`, `?dark=1`), served from the repo
root's parent so `../../../../libs/` holds marked and DOMPurify.
