# Iske

Iske is a UI description language. You write what a screen holds, in short
Markdown-like lines, and an implementation draws it. Material 3 is the default
look; a style sheet changes it.

```
# Chat + hd | ☰ > Chats + bd@UNREAD | @TITLE T >> Chat sheet | 🔍 b_find > Find
## @MESSAGES L + pl ab
### @TEXT T + bu ec
## Bar + ab cp
### Message t :: @DRAFT + ml6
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

## Status

First release, rushed: `impl/js` holds every rule, `wrappers/js/dom` draws it, and the
playground is built from both. Everything from the chat-screen work on (SPEC A5w and later,
the Preact wrapper and the Pages site) is NOT TESTED and up for refinement. Only what is
marked CONFIRMED in `spec/SPEC.md` is official.

## Licence

MIT, see `LICENSE`.
