# test

Shared conformance cases. **Not reviewed, up for refinement (rushed for the release, 2026-11-29).**

Each case in `cases/` is a layout, its data and a list of actions; `<name>.tree.json`
is the tree the JS implementation gives (`root`, `warnings`, `effects`). Every other
implementation (Compose, Odin ...) must give the same JSON.

- Check: `node test/run.mjs` (also part of `npm test` in `impl/js`).
- DOM wrapper touch checks (Playwright, real Chromium): `node test/dom/touch.mjs`.
- After a deliberate change: `node test/run.mjs --update`, then read the diff.
