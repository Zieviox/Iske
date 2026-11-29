// Builds the playground into one HTML file (playground/index.html) that works as an
// artifact and when downloaded: impl + DOM wrapper + playground code bundled inline.
//   cd playground && npm install && npm run build
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const read = p => readFileSync(new URL(p, here), 'utf8');

const out = await build({ entryPoints: [new URL('src/main.js', here).pathname], bundle: true, format: 'iife',
  write: false, target: 'es2020', legalComments: 'none' });
const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = [read('src/chrome.css'), read('../wrappers/js/dom/iske.css'), read('src/editor.css')].join('\n');
const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Iske Playground</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=block">
<meta name="claude:viewport-fit-sides" content="cover">
<style>
${css}
</style>
</head><body>
${read('src/body.html')}
${read('src/scripts.html')}
<script>
${js}
</script>
</body></html>
`;
writeFileSync(new URL('index.html', here), page);
console.log('playground/index.html', Math.round(page.length / 1024), 'KB');
