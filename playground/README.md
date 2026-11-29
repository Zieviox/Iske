# playground

The Iske playground: edit a layout, its data and a style sheet, and see the app
drawn live. It is an Iske app like any other: `impl/js` for the rules,
`wrappers/js/dom` to draw.

- `src/main.js`: editor, examples, phone sizes, colour picker.
- `src/examples.js`: PP screens written in Iske, with data; the default style sheet.
- `build.mjs`: bundles everything into one file, `index.html`, which works as an
  artifact and when downloaded. `npm install && npm run build`.
