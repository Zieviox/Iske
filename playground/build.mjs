// Builds the playground into one HTML file (playground/index.html) that works as an
// artifact and when downloaded: impl + DOM wrapper + playground code bundled inline.
//   cd playground && npm install && npm run build
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const read = p => readFileSync(new URL(p, here), 'utf8');

// "node build.mjs site": the GitHub Pages site (docs/index.html) with the tutorial
// and the vocabulary sheet around the same playground.
const site = process.argv[2] === 'site';
const entry = site ? 'site/tutorial.js' : 'src/main.js';
const out = await build({ entryPoints: [new URL(entry, here).pathname], bundle: true, format: 'iife',
  write: false, target: 'es2020', legalComments: 'none' });
const js = out.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = [read('src/chrome.css'), read('../wrappers/js/dom/iske.css'), read('src/editor.css'),
  site ? read('site/site.css') : ''].join('\n');
const plain = read('src/body.html');
const body = site
  ? read('site/top.html') + '<div class="site">\n' + plain.replace(/<h1>[\s\S]*?<p class="sub">[\s\S]*?<\/p>/, '')
    + read('site/vocab.html') + '</div>\n<footer>Iske · MIT licence</footer>'
  : plain;
const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${site ? 'Iske' : 'Iske Playground'}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=block">
<meta name="claude:viewport-fit-sides" content="cover">
<style>
${css}
</style>
</head><body>
${body}
${read('src/scripts.html')}
<script>
${js}
</script>
</body></html>
`;
const dest = site ? '../docs/index.html' : 'index.html';
writeFileSync(new URL(dest, here), page);
console.log(dest, Math.round(page.length / 1024), 'KB');
