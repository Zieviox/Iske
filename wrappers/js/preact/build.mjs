// Builds one script for apps that load plain scripts (PromptPipe's plugins):
// dist/iske-preact.js sets globalThis.Iske = { createApp, initState, fitState, view, act,
// walk, mount, css }. Needs preact passed in to mount(). NOT TESTED, up for refinement.
//   node build.mjs   (esbuild from ../../../playground/node_modules)
import { build } from 'esbuild';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const css = readFileSync(new URL('../dom/iske.css', here), 'utf8');
const out = await build({ stdin: { contents: `
  import * as impl from '../../../impl/js/index.js';
  import { walk } from '../../../impl/js/src/data.js';
  import { mount } from './index.js';
  globalThis.Iske = { ...impl, walk, mount, css: ${JSON.stringify(css)} };`, resolveDir: here.pathname },
  bundle: true, format: 'iife', write: false, target: 'es2020', legalComments: 'none', minify: false });
mkdirSync(new URL('dist', here), { recursive: true });
const head = '// Iske (impl/js + wrappers/js/preact), built by wrappers/js/preact/build.mjs. MIT. NOT TESTED, up for refinement.\n';
writeFileSync(new URL('dist/iske-preact.js', here), head + out.outputFiles[0].text);
console.log('dist/iske-preact.js', Math.round(out.outputFiles[0].text.length / 1024), 'KB');
