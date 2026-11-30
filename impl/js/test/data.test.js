import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLayout, parseStyle, allHold, badges, tuckLines, styleOf } from '../index.js';

const line = src => parseLayout('# A\n' + src)[0].children[0];
const ctx = data => ({ data, warn: () => {} });

test('hd conditions: set, equal, empty', () => {
  const d = ctx({ Q: 'x', E: '' });
  assert.equal(allHold(line('## X -- hd@Q'), 'hd', {}, d), true);
  assert.equal(allHold(line('## X -- hd@Q-y'), 'hd', {}, d), false);
  assert.equal(allHold(line('## X -- hd@E-'), 'hd', {}, d), true);
  assert.equal(allHold(line('## X -- hd@Q hd@E-'), 'hd', {}, d), true);
});

test('badges: dot, count, status, nothing', () => {
  const n = line('## X -- bd@A bd@B bd@C bd@D');
  const got = badges(n, {}, ctx({ A: true, B: 3, C: 'busy', D: false }));
  assert.deepEqual(got, [{ kind: 'dot' }, { kind: 'count', count: 3 }, { kind: 'status', state: 'busy' }]);
});

test('list item fields win over top-level data', () => {
  const n = line('## X -- bd@STATE');
  const d = ctx({ STATE: 'ready', PAGES: [{ STATE: 'idle' }] });
  assert.deepEqual(badges(n, { itemPath: ['PAGES', 0] }, d), [{ kind: 'status', state: 'idle' }]);
});

test('tuck: over 8 lines or 600 characters, ecN changes it', () => {
  assert.equal(tuckLines(line('## @T T -- ec'), 'a\n'.repeat(9)), 6);
  assert.equal(tuckLines(line('## @T T -- ec'), 'short'), 0);
  assert.equal(tuckLines(line('## @T T -- ec3'), 'a\n'.repeat(5)), 3);
});

test('style sheet: settings, styles, letter styles add up', () => {
  const s = parseStyle('main dark\ndensity -2\n# b\nradius 8\n# find\nring %primary');
  assert.equal(s.main, 'dark');
  assert.equal(s.density, -2);
  assert.deepEqual(styleOf(s.styles, 'find', 1, 'b', () => {}), { round: '8', ring: '%primary' });
});

test('the default style sheet parses without warnings', async () => {
  const { readFileSync } = await import('node:fs');
  const w = [];
  const s = parseStyle(readFileSync(new URL('../../../spec/default.style', import.meta.url), 'utf8'), m => w.push(m));
  assert.deepEqual(w, []);
  assert.ok(s.styles.find && s.styles.pill && s.anims.rise);
});
