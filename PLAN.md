# Plan: from the prototype to impl and wrappers

**Done (2026-11-29):** steps 1 to 3 below. impl/js holds every rule and gives a
plain view tree; wrappers/js/dom only draws it; the playground is built from both
(`cd playground && npm run build`) and draws the same DOM as the v81 prototype.
Next: shared conformance cases in `test/`, then `wrappers/js/preact`.

The prototype mixed three things. They moved apart:

1. **impl/js** (no UI library, no DOM)
   - `parse.js`: layout lines to a node tree (headings, parts `|`, letters,
     modifiers after `+`, refs `@`, nav `>` `>>` `<`, `::` binding, tooltips).
   - `style.js`: the style sheet (main, scale, density, lists, motion, colours,
     `# style` blocks, `!anim` blocks).
   - `data.js`: refs, reads and writes (`@A.B`, list items, `$params`).
   - `conds.js`: `hd` / `ht` / `bd` conditions, tuck (`ec` on T), follow (`ab` on L).
   - `tree.js`: layout + data + state to a plain view tree (what to draw), with
     stable keys so a wrapper can diff it.
   - `motion.js`: M3 durations, easings, springs as numbers.
   - Every function 30 lines or fewer; flat data, pure functions.
2. **wrappers/js/dom**: draws the view tree with the DOM, patches by key so a
   redraw never resets scroll, focus or state (the prototype rebuilds with
   innerHTML and restores scroll by hand).
3. **playground/**: editor, examples, phone sizes, built on 1 and 2.

Then `wrappers/js/preact` for PromptPipe.

**Tests:** `test/cases/*.layout` with `*.tree.json` (expected view tree) run
against every implementation; wrapper checks run in a headless browser.

## Eval and potential revision

New names made during the chat work are provisional; see `spec/SPEC.md`,
"Eval and potential revision".
