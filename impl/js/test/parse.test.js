import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { parseLayout, toHashes, toIndents } from '../index.js';

const EX = new URL('../../../examples/pp/', import.meta.url);
const read = f => readFileSync(new URL(f, EX), 'utf8');

test('every PP example parses without warnings', () => {
  for (const f of readdirSync(EX).filter(x => x.endsWith('.layout'))) {
    const w = [];
    parseLayout(read(f), m => w.push(m));
    assert.deepEqual(w, [], f);
  }
});

test('a line: title, letter, style id, nav, modifiers after the nav', () => {
  const [g] = parseLayout('# Chat\n## @SITE_PILL C_pill >> Site menu -- bd@SITE_STATE bd@SITE_UPDATE');
  const n = g.children[0];
  assert.equal(n.kind, 'C');
  assert.equal(n.kS, 'pill');
  assert.deepEqual(n.nav, { type: '>>', to: 'Site menu' });
  assert.deepEqual(n.mods.map(m => [m.id, m.src]), [['bd', '@SITE_STATE'], ['bd', '@SITE_UPDATE']]);
});

test('modifiers before the nav swallow it (and warn)', () => {
  const w = [];
  parseLayout('# A\n## X C -- bd@S >> Menu', m => w.push(m));
  assert.ok(w.some(m => m.includes('unknown modifier ">>"')));
});

test('quoted text is the tooltip', () => {
  const [g] = parseLayout('# A\n## Enter sends > Settings "Send with Enter."');
  assert.equal(g.children[0].help, 'Send with Enter.');
});

test('indents convert to # and back', () => {
  const src = '# Home\n## Rows L\n### One\n## Back <';
  assert.equal(toHashes(toIndents(src)), src);
});
