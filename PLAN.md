# Plan: from the prototype to impl + wrappers

The prototype (`playground/index.html`) mixes three things. They move apart:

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
