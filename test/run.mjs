// Shared conformance cases: every Iske implementation must turn each case into the
// same tree. A case is <name>.layout + .data.json + .actions.json (sent in order);
// the expected result is <name>.tree.json: { root, warnings, effects }.
// Check: node test/run.mjs     Write the expected files again: node test/run.mjs --update
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { createApp, initState, view, act } from '../impl/js/index.js';

const dir = new URL('cases/', import.meta.url);
const read = (name, ext) => readFileSync(new URL(name + ext, dir), 'utf8');
const style = readFileSync(new URL('../spec/default.style', import.meta.url), 'utf8');

function runCase(name) {
  const app = createApp({ layout: read(name, '.layout'), style });
  let store = { state: initState(app), data: JSON.parse(read(name, '.data.json')) };
  const effects = [];
  JSON.parse(read(name, '.actions.json')).forEach(a => {
    const r = act(app, store, a);
    store = r.store;
    effects.push(...r.effects);
  });
  const v = view(app, store);
  return { root: v.root, warnings: [...app.warnings, ...v.warnings], effects };
}

const names = readdirSync(dir).filter(f => f.endsWith('.layout')).map(f => f.slice(0, -7));
const update = process.argv.includes('--update');
let bad = 0;
names.forEach(name => {
  const got = JSON.stringify(runCase(name), null, 1) + '\n';
  const file = new URL(name + '.tree.json', dir);
  if (update || !existsSync(file)) return writeFileSync(file, got);
  const ok = readFileSync(file, 'utf8') === got;
  if (!ok) bad++;
  console.log((ok ? 'ok   ' : 'DIFF ') + name);
});
if (update) console.log('wrote', names.length, 'cases');
process.exit(bad ? 1 : 0);
