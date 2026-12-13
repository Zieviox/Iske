import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp, view, initState, act } from '../index.js';

const make = (layout, data = {}) => {
  const app = createApp({ layout });
  return { app, store: { state: initState(app), data } };
};
const send = (s, a) => ({ ...s, store: act(s.app, s.store, a).store });
const root = s => view(s.app, s.store).root;

test('a button with > opens its screen, back returns', () => {
  let s = make('# Home\n## Settings >\n\n# Settings\n## Dark x');
  const btn = root(s).screen.kids[0];
  assert.equal(btn.t, 'row');
  assert.deepEqual(btn.on.tap, { t: 'go', nav: { type: '>', to: '' }, label: 'Settings' });
  s = send(s, btn.on.tap);
  assert.equal(s.store.state.page, 'settings');
  assert.equal(root(s).top.row.cells.length, 2);
  s = send(s, { t: 'back' });
  assert.equal(s.store.state.page, 'home');
});

test('x :: @ON shows the data and writes into it', () => {
  let s = make('# Home\n## Dark x :: @DARK', { DARK: false });
  const sw = root(s).screen.kids[0];
  assert.equal(sw.toggle.on, false);
  s = send(s, { ...sw.toggle.change, value: true });
  assert.equal(s.store.data.DARK, true);
  assert.equal(root(s).screen.kids[0].toggle.on, true);
});

test('hd hides, ht lights, data lists repeat per item', () => {
  const s = make('# Home\n## Gone -- hd@A\n## @ITEMS L\n### @NAME T -- ht@ON', { A: 1, ITEMS: [{ NAME: 'a', ON: true }, { NAME: 'b' }] });
  const kids = root(s).screen.kids.filter(k => k.t !== 'gone');
  assert.equal(kids.length, 1);
  assert.deepEqual(kids[0].rows.map(r => [r.kids[0].text, !!r.kids[0].lit]), [['a', true], ['b', false]]);
});

test('expandable rows fold, and play expand when shown', () => {
  let s = make('# Home\n## Folder -- e\n### Inside');
  const ex = root(s).screen.kids[0];
  assert.equal(ex.open, true);
  assert.equal(ex.kids[0].motion.enter, 'expand');
  s = send(s, ex.toggle);
  assert.equal(root(s).screen.kids[0].kids.length, 0);
});

test('a toast closes on its timer, a drawer on back', () => {
  let s = make('# Home\n## Saved >\n## Menu >>\n\n# Saved -- ts\n\n# Menu -- d\n## One');
  const r = act(s.app, s.store, root(s).screen.kids[0].on.tap);
  assert.equal(r.store.state.toast, 'saved');
  assert.equal(r.effects[0].type, 'timer');
  s = { ...s, store: act(s.app, r.store, r.effects[0].action).store };
  assert.equal(s.store.state.toast, null);
  s = send(s, root(s).screen.kids[1].on.tap);
  assert.equal(root(s).pops[0].t, 'drawer');
  s = send(s, { t: 'key', combo: 'escape' });
  assert.equal(root(s).pops.length, 0);
});

test('tooltip mode explains a tap, Do it then runs it', () => {
  let s = make('# Home\n## Run @go "Starts it"');
  s = send(s, { t: 'tipMode', on: true });
  const tap = { ...root(s).screen.kids[0].on.tap, from: root(s).screen.kids[0].k };
  s = send(s, tap);
  assert.equal(root(s).tip.text, 'Starts it');
  const r = act(s.app, s.store, { t: 'doIt' });
  assert.deepEqual(r.effects[0], { type: 'run', fn: 'go', label: 'Run' });
  assert.equal(r.store.state.tip, null);
});

test('L -- ab follows new rows only from the bottom, else counts them', () => {
  let s = make('# Home\n## @MSG L -- ab', { MSG: ['a'] });
  let r = act(s.app, s.store, { t: 'init' });
  assert.deepEqual(r.effects, [{ type: 'scroll', k: 'home|2', to: 'end' }]);
  s = { ...s, store: act(s.app, r.store, { t: 'scroll', k: 'home|2', low: false }).store };
  s = send(s, { t: 'data', data: { MSG: ['a', 'b', 'c'] } });
  assert.equal(root(s).screen.kids[0].follow.unseen, 2);
  r = act(s.app, s.store, { t: 'jump', k: 'home|2' });
  assert.deepEqual(r.effects, [{ type: 'scroll', k: 'home|2', row: 1 }]);
});

test('a guide lights its line and blocks taps elsewhere', () => {
  let s = make('# Home\n## Save @save\n## Other @other\n## Tour >\n\n# Tour -- gd\n## Save > Home "Saves it"');
  s = send(s, { t: 'guide', name: 'Tour' });
  const g = root(s).guide;
  assert.equal(g.text, 'Saves it');
  assert.equal(g.lit, 'home|2');
  const other = root(s).screen.kids[1];
  const r = act(s.app, s.store, { ...other.on.tap, from: other.k });
  assert.match(r.effects[0].text, /blocked/);
});

test('@DATA words inside a title read their data', () => {
  const s = make('# Home\n## AI page · @SITE T', { SITE: 'DeepSeek' });
  assert.equal(root(s).screen.kids[0].text, 'AI page · DeepSeek');
});

test('controlled: taps that go somewhere only tell the app; nav sets where it is; titles read data', () => {
  const s = make('# Home\n## Settings >\n\n# Sheet -- d\n## Hi T\n\n# Profile -- hd | @P.NAME T\n## Body T', { P: { NAME: 'Story' } });
  const env = { controlled: true };
  const btn = view(s.app, s.store, env).root.screen.kids[0];
  const r = act(s.app, s.store, { ...btn.on.tap, from: btn.k }, env);
  assert.equal(r.store.state.page, 'home');
  assert.equal(r.effects[0].type, 'nav');
  assert.equal(r.effects[0].nav.type, '>');
  const esc = act(s.app, s.store, { t: 'key', combo: 'escape' }, env);
  assert.equal(esc.effects[0].nav.type, '<');
  const n = act(s.app, s.store, { t: 'nav', page: 'Profile', pops: ['Sheet', 'Nowhere'] }, env).store;
  assert.equal(n.state.page, 'profile');
  assert.deepEqual(n.state.pops, ['sheet']);
  assert.ok(JSON.stringify(view(s.app, n, env).root.top).includes('Story'));
});

test('a move carries its start in pos; from stays the source row key', () => {
  let s = make('# Home\n## @ITEMS L -- m\n### @NAME T', { ITEMS: ['a', 'b', 'c', 'd'].map(NAME => ({ NAME })) });
  const k = root(s).screen.kids[0].k;
  s = send(s, { t: 'move', k, pos: 3, to: 0, from: 'row:3' });
  assert.deepEqual(s.store.data.ITEMS.map(x => x.NAME), ['d', 'a', 'b', 'c']);
  s = send(s, { t: 'move', k, pos: 1, to: 3, from: 'row:1' });
  assert.deepEqual(s.store.data.ITEMS.map(x => x.NAME), ['d', 'b', 'c', 'a']);
});

test('a later group with the same name replaces it, -- ad adds its lines', () => {
  const both = '# Home\n## One T\n\n# Home -- ad\n## Two T\n\n# Menu\n## A T\n\n# Menu\n## B T\n';
  const app = createApp({ layout: both });
  assert.deepEqual(app.groups.home.children.map(c => c.title), ['One', 'Two']);
  assert.deepEqual(app.groups.menu.children.map(c => c.title), ['B']);
});

test('a style ID alone styles a tap row (_error)', () => {
  const app = createApp({ layout: '# Home\n## Delete _error @del\n', style: '# error\ncolor %error\n' });
  const row = view(app, { state: initState(app), data: {} }).root.screen.kids[0];
  assert.equal(row.look.fg, app.roles.error[0]);
  assert.deepEqual(app.warnings, []);
});

test('without the colour library the switch follows primary and neutrals take its hue', () => {
  const app = createApp({ layout: '# Home\n', style: 'main dark\n%primary #f0a068 #8d4e1e\n' });
  assert.deepEqual(app.roles['toggle-on'], app.roles.primary);
  const [r, , b] = [1, 3, 5].map(i => parseInt(app.roles.surface[0].slice(i, i + 2), 16));
  assert.ok(r > b, `light surface is warm: ${app.roles.surface[0]}`);
});

test('a second line with ae is trailing text; m@DATA moves only while it holds; list-item expandables are tree items', () => {
  const layout = '# Home\n## @CHATS L -- m1 m@SEL\n### @NAME @open\n#### @WHEN T -- ae\n## @FOLDERS L\n### @NAME -- e\n#### Inside T\n';
  const app = createApp({ layout });
  const data = { CHATS: [{ NAME: 'A', WHEN: 'Nov 21' }], FOLDERS: [{ NAME: 'F' }], SEL: false };
  const kids = s => view(app, { state: initState(app), data: { ...data, ...s } }).root.screen.kids;
  const [chats, folders] = kids({});
  assert.equal(chats.rows[0].kids[0].trail, 'Nov 21');
  assert.equal(chats.rows[0].kids[0].subs.length, 0);
  assert.equal(chats.rows[0].move, null);
  assert.ok(kids({ SEL: true })[0].rows[0].move);
  assert.equal(folders.rows[0].kids[0].tree, true);
  assert.deepEqual(app.warnings, []);
});

test('any m list lifts on hold (m@DATA aside); the row takes its first line\'s hold action', () => {
  const layout = '# Home\n## @CHATS L -- m@SEL\n### @NAME @open "Opens it"\n## @PLAIN L\n### @NAME\n';
  const app = createApp({ layout });
  const data = { CHATS: [{ NAME: 'A' }], PLAIN: [{ NAME: 'B' }], SEL: false };
  const [chats, plain] = view(app, { state: initState(app), data }).root.screen.kids;
  const row = chats.rows[0];
  assert.equal(row.move, null);
  assert.equal(row.lift.pos, 0);
  assert.equal(row.lift.hold.t, 'tip');
  assert.equal(row.lift.from, row.kids[0].k);
  assert.equal(row.kids[0].on.hold, undefined);
  assert.equal(plain.rows[0].lift, undefined);
});

test('e@DATA starts open while DATA holds; a style ID on an expandable header makes it compact', () => {
  const app = createApp({ layout: '# Home\n## @ROWS L\n### More _hint -- e@NEW\n#### Inside T\n', style: '# hint\ncolor %on-surface-variant\n' });
  const rows = view(app, { state: initState(app), data: { ROWS: [{ NEW: true }, { NEW: false }] } }).root.screen.kids[0].rows;
  const [a, b] = rows.map(r => r.kids[0]);
  assert.equal(a.open, true);
  assert.equal(b.open, false);
  assert.equal(a.compact, true);
  assert.deepEqual(app.warnings, []);
});

test('a captioned list keeps its | parts in the caption row', () => {
  const app = createApp({ layout: '# Home\n## Blocks @ROWS L | Reorder @r\n### @NAME T\n' });
  const list = view(app, { state: initState(app), data: { ROWS: [{ NAME: 'a' }] } }).root.screen.kids[0];
  assert.equal(list.t, 'list');
  assert.equal(list.cap, 'Blocks');
  assert.equal(list.capTools[0].label, 'Reorder');
});

test('ml with no number fills; ml6 grows to 6 lines', () => {
  const app = createApp({ layout: '# Home\n## A t -- ml\n## B t -- ml6\n' });
  const [a, b] = view(app, { state: initState(app), data: {} }).root.screen.kids;
  assert.equal(a.fill, true);
  assert.equal(b.maxLines, 6);
  assert.equal(b.fill, undefined);
});

test('e headers take U hold and ht; an ae icon button is a row\'s trailing control; hd hides plain second lines', () => {
  const layout = '# Home\n## @CHATS L -- m1\n### @NAME @open\n#### @WHEN T -- ae hd@PICKED\n#### ✎ @chat_edit -- ae hd@PICKED-\n## @FOLDERS L -- m2\n### Drafts -- e ht@PICKED | ✎ @folder_edit\n#### Pick U hold @folder_pick\n#### Inside T\n';
  const app = createApp({ layout });
  const data = { CHATS: [{ NAME: 'A', WHEN: 'Nov 21', PICKED: true }, { NAME: 'B', WHEN: 'Nov 22' }], FOLDERS: [{ PICKED: true }] };
  const [chats, folders] = view(app, { state: initState(app), data }).root.screen.kids;
  const [a, b] = chats.rows.map(r => r.kids[0]);
  assert.equal(a.trail, undefined);
  assert.equal(a.tool.on.tap.fn, 'chat_edit');
  assert.equal(b.trail, 'Nov 22');
  assert.equal(b.tool, undefined);
  assert.deepEqual([a.subs.length, b.subs.length], [0, 0]);
  const f = folders.rows[0];
  assert.equal(f.kids[0].lit, true);
  assert.equal(f.lift.hold.fn, 'folder_pick');
  assert.deepEqual(f.kids[0].kids.map(k => k.t), ['text']);
  assert.deepEqual(app.warnings, []);
});

test('a passed-in value works as a modifier source inside a reusable piece (ht$picked, hd$picked-)', () => {
  const layout = '# Home\n## @FOLDERS L\n### Folder @NAME @PICKED\n# Folder $name $picked\n## $name -- e ht$picked | ✎ @edit -- hd$picked-\n### Inside T\n';
  const app = createApp({ layout });
  const data = { FOLDERS: [{ NAME: 'A', PICKED: true }, { NAME: 'B', PICKED: false }], PICKED: false };
  const rows = view(app, { state: initState(app), data }).root.screen.kids[0].rows;
  const heads = rows.map(r => JSON.stringify(r.kids)).map(s => [s.includes('"lit":true'), s.includes('"fn":"edit"')]);
  assert.deepEqual(heads, [[true, true], [false, false]]);
  assert.deepEqual(app.warnings, []);
});

test('-- ad<n> adds a group\'s lines before line n (ad1 = at the start); bare ad at the end', () => {
  const layout = '# Home\n## A T\n## B T\n# Home -- ad1\n## First T\n# Home -- ad\n## Last T\n# Home -- ad3\n## Third T\n';
  const app = createApp({ layout });
  const kids = view(app, { state: initState(app), data: {} }).root.screen.kids;
  assert.deepEqual(kids.map(k => k.text), ['First', 'A', 'Third', 'B', 'Last']);
});

test('pictures: i@DATA with a picture address gives img (letter kept), on rows, captions and icon buttons; I with one gives src', () => {
  const layout = '# Home\n## @NAME @open -- i@PIC\n## @NAME @open -- i@NOPIC\n## Site -- i@PIC\n### Hello T\n## ⊕ @quick -- i@PIC\n## @PIC I\n';
  const app = createApp({ layout });
  const PIC = 'data:image/png;base64,AAAA';
  const [a, b, cap, btn, big] = view(app, { state: initState(app), data: { NAME: 'Ilse', PIC, NOPIC: '' } }).root.screen.kids;
  assert.deepEqual([a.icon.img, a.icon.letter], [PIC, 'I']);
  assert.equal(b.icon, null);
  assert.equal(cap.icon.img, PIC);
  assert.equal(btn.icon.img, PIC);
  assert.equal(big.src, PIC);
  const bad = createApp({ layout: '# Home\n## X @go -- i@U\n' });
  assert.equal(view(bad, { state: initState(bad), data: { U: 'javascript:alert(1)' } }).root.screen.kids[0].icon.img, undefined);
});

test('env.busy runs the busy bar on the top-most page: the last pop-up, else the screen', () => {
  const app = createApp({ layout: '# Home\n## Open >> Ask\n# Ask\n## OK @ok\n' });
  const st = initState(app);
  assert.equal(view(app, { state: st, data: {} }, { busy: true }).root.screen.busy, true);
  const r = view(app, { state: { ...st, pops: ['ask'] }, data: {} }, { busy: true }).root;
  assert.deepEqual([r.screen.busy, r.pops[0].busy], [false, true]);
  assert.equal(view(app, { state: st, data: {} }).root.screen.busy, false);
});
