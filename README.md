# Iske

Iske is a UI description language. You write what a screen holds, in short
Markdown-like lines, and an implementation draws it. Material 3 is the default
look; a style sheet changes it.

```
# Chat -- hd | ☰ > Chats -- bd@UNREAD | @TITLE T >> Chat sheet | 🔍 b_find > Find
## @MESSAGES L -- pl ab
### @TEXT T -- bu ec
## Bar -- ab cp
### Message t :: @DRAFT -- ml6
```

**Try it:** https://zieviox.github.io/iske/ (playground, a six-step tutorial and the full vocabulary).

## Parts

| Folder | What it is |
| --- | --- |
| `spec/` | The language: `SPEC.md` (decisions, history, baseline), `REFERENCE.md` (quick reference), `m3-numbers.md` (Material 3 values the defaults come from). |
| `impl/<language>/` | One implementation per programming language. It reads layouts and style sheets, builds the screen tree and handles data, state, conditions and motion values. It knows no UI library. JavaScript first. |
| `wrappers/<language>/<ui-lib>/` | Thin wrappers that draw an implementation's tree with one UI library: `js/dom` (playground), `js/preact` (PromptPipe). |
| `playground/` | Try layouts in the browser. `node build.mjs site` also builds the Pages site into `docs/`. |
| `docs/` | The GitHub Pages site (built, do not edit by hand). |
| `examples/` | Real layouts: `pp/` is the PromptPipe app. |
| `test/` | Shared layouts with expected results that every implementation must pass. |

## Using Iske in an app

An app gives Iske a layout, a style sheet and its data, and runs the functions the layout names.

- **ES modules (bundler or browser):** import `impl/js/index.js` and a wrapper's `mount`:
  `wrappers/js/dom` (no UI library) or `wrappers/js/preact`. See each wrapper's README.
- **Plain scripts (no bundler):** `wrappers/js/preact/dist/iske-preact.js` sets
  `globalThis.Iske = { createApp, initState, mount, css, ... }`. Rebuild it with
  `cd wrappers/js/preact && node build.mjs` after changing `impl/` or the wrappers, and commit it.

```js
const app = Iske.createApp({ layout, style });
const ui = Iske.mount(el, { preact, app, store: { state: Iske.initState(app), data },
  onEffect: (e) => e.type === 'run' && myFunctions[e.fn]?.(Iske.walk(ui.store.data, e.at)),
  onStore: (store, action) => { /* a control wrote action.path = action.value */ } });
ui.dispatch({ t: 'data', data: newData });   // when the app's data changes
```

A tap on `@fn` gives the app a `run` effect (`fn`, and `at` = the list item's data path when the
line sits in a data list). Controls with `:` or `::` write into the data; `onStore` sees each
write. Pin a version in the app rather than following `main`: PromptPipe does it with
`scripts/iske_update.py` in promptpipe-plugins (copies `dist/iske-preact.js` at a pinned commit).

## Status

First release, rushed: `impl/js` holds every rule, `wrappers/js/dom` draws it, and the
playground is built from both. Everything from the chat-screen work on (SPEC A5w and later,
the Preact wrapper and the Pages site) is NOT TESTED and up for refinement. Only what is
marked CONFIRMED in `spec/SPEC.md` is official.

## Licence

MIT, see `LICENSE`.
