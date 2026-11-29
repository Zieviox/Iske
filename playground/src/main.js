// The Iske playground: edit a layout, data and style sheet, and see the app drawn live.
// It uses Iske like any app does: impl/js for every rule, wrappers/js/dom to draw.

import { createApp, initState, fitState, LETTER, layoutStyle, toHashes, toIndents } from '../../impl/js/index.js';
import { tokenize } from '../../impl/js/src/parse.js';
import { mount } from '../../wrappers/js/dom/src/mount.js';
import { DEF_STY, EXAMPLES } from './examples.js';

const $ = id => document.getElementById(id);

function h(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt !== undefined) e.textContent = txt;
  return e;
}

let app = null;
let view = null;
let mode = 'auto';
let tipMode = false;
let logLines = [];
let dataMsg = null;
let roles = {};

function logIt(s) {
  logLines = [s, ...logLines].slice(0, 5);
  $('log').textContent = logLines.join('\n');
}

const dark = () => mode === 'dark' || (mode === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);

function showMsgs(list) {
  const m = $('msgs');
  m.innerHTML = '';
  m.className = list.length ? '' : 'ok';
  if (!list.length) m.textContent = 'No problems found.';
  list.forEach(x => m.appendChild(h('div', '', '• ' + x)));
}

function readData() {
  try {
    dataMsg = null;
    return JSON.parse($('dat').value || '{}');
  } catch (e) {
    dataMsg = 'Data tab: ' + e.message;
    return view ? view.store.data : {};
  }
}

// What the drawn app writes into its data shows in the Data tab.
function onStore(store, a) {
  if (dataMsg || !a || a.t === 'data' || a.t === 'init') return;
  const text = JSON.stringify(store.data, null, 2) + '\n';
  if ($('dat').value !== text) $('dat').value = text;
}

const mountOpts = () => ({
  env: { dark: dark() }, msym: !!window.MSYM,
  md: window.marked && window.DOMPurify ? { marked: window.marked, purify: window.DOMPurify } : null,
  onEffect: e => { if (e.type === 'log') logIt(e.text); },
  onDraw: last => showMsgs([...(dataMsg ? [dataMsg] : []), ...app.warnings, ...last.warnings]),
  onStore,
});

// Every edit: parse again, keep where the app is (page, open pop-ups, values).
// fresh: start over (a new example or Reset).
function build(fresh = false) {
  const data = readData();
  app = createApp({ layout: $('lay').value, style: $('sty').value, mcu: window.MCU || null });
  roles = app.roles;
  drawSwatches(app.sheet);
  const state = fresh || !view ? initState(app) : fitState(app, view.store.state);
  if (!view) view = mount($('phone'), { app, store: { state, data }, ...mountOpts() });
  else view.update({ app, store: { state, data }, env: { dark: dark() } });
}

const iske = {
  guide: name => view.dispatch({ t: 'guide', name }),
  tooltips: on => view.dispatch({ t: 'tipMode', on: !!on }),
};
window.iske = iske;

/* ================= COLOUR PICKER (testing only) ================= */

// One button per colour the sheet writes. Picking changes the main mode's value.
function drawSwatches(st) {
  const box = $('swatches');
  const names = Object.keys(st.given);
  const idx = st.main === 'light' ? 0 : 1;
  if (box.dataset.names !== names.join() + st.main) {
    box.dataset.names = names.join() + st.main;
    box.innerHTML = '';
    box.appendChild(h('div', 'cphead', `Colours (picking sets ${st.main})`));
    names.forEach(n => box.appendChild(swatch(n)));
  }
  box.querySelectorAll('input').forEach(inp => {
    const v = (roles[inp.name] || [])[idx];
    if (document.activeElement !== inp && /^#[0-9a-f]{6}$/i.test(v || '')) inp.value = v.toLowerCase();
  });
}

function swatch(name) {
  const lab = h('label', 'cpick');
  const inp = h('input');
  inp.type = 'color';
  inp.name = name;
  inp.oninput = () => setColour(name, inp.value);
  lab.append(inp, h('span', '', name));
  return lab;
}

// Writes a picked colour back into the style text.
function setColour(name, hex) {
  const lines = $('sty').value.split('\n');
  const main = (lines.find(l => /^main\s+(light|dark)\s*$/.test(l.trim())) || 'main light').trim().split(/\s+/)[1];
  const at = lines.findIndex(l => new RegExp(`^%${name}(\\s|$)`).test(l.trim()));
  if (at < 0) lines.push(`%${name} ${hex}`);
  else if (/#[0-9a-f]{3,8}/i.test(lines[at])) lines[at] = lines[at].replace(/#[0-9a-f]{3,8}/i, hex);
  else setInBlock(lines, at, main, hex);
  $('sty').value = lines.join('\n');
  build();
}

// In a "%name" block: change the "light" or "dark" line, or add one.
function setInBlock(lines, at, main, hex) {
  let i = at + 1;
  for (; i < lines.length && lines[i].trim(); i++) {
    if (lines[i].trim().split(/\s+/)[0] === main) {
      lines[i] = `${main} ${hex}`;
      return;
    }
  }
  lines.splice(at + 1, 0, `${main} ${hex}`);
}

/* ================= CONTROLS ================= */

let curTab = 0;
let mdOn = false;

function showTab(i) {
  curTab = i;
  ['lay', 'dat', 'sty'].forEach((id, j) => {
    $(id).hidden = j !== i;
    $('t' + (j + 1)).className = j === i ? 'on' : '';
  });
  $('swatches').hidden = i !== 2;
  applyMdView();
}

// Optional Markdown view of the layout code: "#" lines become headings
// that fold, and markers are tinted by role. Read only; turn it off to edit.
function applyMdView() {
  const on = mdOn && curTab === 0;
  const live = on && !!window.CodeMirror;
  $('bMd').textContent = 'Markdown view: ' + (mdOn ? 'on' : 'off');
  if (curTab === 0) $('lay').hidden = on;
  $('cmhost').hidden = !live;
  $('ref').hidden = !on || live;
  if (live) showEditor();
  else if (on) renderMd();
}

// Live editor (Obsidian style): headings styled as you type, "#" shown
// only on the line you are editing, fold arrows, Iske markers tinted.
// Falls back to the read-only outline if the editor can't load.
let cm = null;

function showEditor() {
  if (!cm) cm = makeEditor();
  if (cm.getValue() !== $('lay').value) cm.setValue($('lay').value);
  cm.refresh();
}

function makeEditor() {
  const ed = window.CodeMirror($('cmhost'), {
    value: $('lay').value,
    mode: { name: 'markdown', highlightFormatting: true },
    lineWrapping: true,
    foldGutter: true,
    foldOptions: { minFoldSize: 1 },
    gutters: ['CodeMirror-foldgutter'],
    styleActiveLine: true,
    viewportMargin: Infinity,
  });
  ed.addOverlay(iskeOverlay());
  ed.on('change', () => {
    if ($('lay').value === ed.getValue()) return;
    $('lay').value = ed.getValue();
    build();
  });
  return ed;
}

// Stateless (CodeMirror overlays can't keep state): "after the slash"
// is read from the line text before the current position.
function afterSlash(stream) {
  return /(^|\s)\+(?=\s|\$)/.test(stream.string.slice(0, stream.pos));
}

function iskeToken(stream) {
  if (stream.sol() && stream.match(/^\s*\/\/.*/)) return 'iske-cm';
  if (stream.eatSpace()) return null;
  if (stream.match(/^"[^"]*"/) || stream.match(/^'[^']*'/)) return 'iske-help';
  if (stream.match(/^\+(?=\s|\$|$)/)) return 'iske-mod';
  if (afterSlash(stream) && stream.match(/^\S+/)) return 'iske-mod';
  if (stream.match(/^(>>|>|<|::|:)(?=\s|$)/)) return 'iske-nav';
  if (stream.match(/^@[\w./]+/)) return 'iske-ref';
  if (stream.match(/^\$\w+/)) return 'iske-val';
  if (stream.match(/^([LTICU]|dt|[btxs])(\d+|_[\w-]+)?(?=\s|$)/)) return 'iske-let';
  stream.match(/^\S+/);
  return null;
}

function iskeOverlay() {
  return { token: iskeToken };
}

function markerClass(t, afterSlash) {
  if (afterSlash || t === '+') return 'mod';
  if (['>', '>>', '<', ':', '::'].includes(t)) return 'nav';
  if (t[0] === '@') return 'ref';
  if (t[0] === '$') return 'val';
  if (LETTER.test(t)) return 'let';
  return null;
}

function mdLine(body, depth) {
  const el = h('span', 'd' + Math.min(depth, 6));
  el.appendChild(h('span', 'hash', '#'.repeat(depth)));
  let afterSlash = false;
  tokenize(body).forEach(x => {
    if (x.q !== undefined) return el.appendChild(h('span', 'k help', '"' + x.q + '"'));
    const cls = markerClass(x.t, afterSlash);
    if (x.t === '+') afterSlash = true;
    el.appendChild(cls ? h('span', 'k ' + cls, x.t) : document.createTextNode(' ' + x.t));
  });
  return el;
}

function mdTree(src) {
  if (layoutStyle(src) === 'indent') src = toHashes(src);
  const root = { children: [], depth: 0 };
  const stack = [root];
  src.split('\n').forEach(raw => {
    const t = raw.trim();
    const m = t.match(/^(#+)\s*(.*)$/);
    if (!m) {
      if (t) stack[stack.length - 1].children.push({ comment: t });
      return;
    }
    const n = { depth: m[1].length, body: m[2], children: [] };
    while (stack.length > 1 && stack[stack.length - 1].depth >= n.depth) stack.pop();
    stack[stack.length - 1].children.push(n);
    stack.push(n);
  });
  return root.children;
}

function mdNode(n) {
  if (n.comment) return h('div', 'cm', n.comment);
  if (!n.children.length) {
    const row = h('div', 'ln');
    row.appendChild(mdLine(n.body, n.depth));
    return row;
  }
  const d = h('details');
  d.open = true;
  const sum = h('summary');
  sum.appendChild(mdLine(n.body, n.depth));
  d.appendChild(sum);
  n.children.forEach(c => d.appendChild(mdNode(c)));
  return d;
}

function renderMd() {
  const box = $('ref');
  box.innerHTML = '';
  mdTree($('lay').value).forEach(n => box.appendChild(mdNode(n)));
}

// The examples the Example button steps through: name, layout, data.

let exNo = 0;

// The example picker: one entry per interface.
function fillExamples() {
  const sel = $('bEx');
  EXAMPLES.forEach(([name], i) => sel.appendChild(new Option('Example: ' + name, i)));
  sel.onchange = () => {
    exNo = +sel.value;
    reset();
  };
}

// Loads an example from the start. Some open on a screen reached from the first one.
function reset() {
  const [, lay, dat, start] = EXAMPLES[exNo];
  $('lay').value = lay;
  $('bConv').textContent = 'Use indents';
  if (cm) cm.setValue(lay);
  $('dat').value = dat;
  $('sty').value = DEF_STY;
  logLines = [];
  $('log').textContent = '';
  build(true);
  if (start) view.dispatch({ t: 'go', nav: { type: '>', to: start }, label: start });
  applyMdView();
}

// Loads a layout and data from outside (the site's tutorial steps).
export function loadLayout(lay, dat = '{}') {
  $('lay').value = lay;
  if (cm) cm.setValue(lay);
  $('dat').value = dat;
  $('sty').value = DEF_STY;
  showTab(0);
  build(true);
}

// Phone sizes in dp (= CSS px), from Playwright's device list (the browser's page area).
const DEVICES = [
  ['Fit my screen', 0, 0], ['Galaxy S24 · 360×780', 360, 780], ['Pixel 7 · 412×839', 412, 839],
  ['Pixel 5 · 393×727', 393, 727], ['iPhone 15 · 393×659', 393, 659], ['iPhone SE · 320×568', 320, 568],
  ['Old frame · 360×600', 360, 600],
];

function setDevice(i) {
  const [, w, hgt] = DEVICES[i];
  const ph = $('phone');
  ph.style.width = w ? `min(100%, ${w + 4}px)` : '100%';
  ph.style.height = (hgt ? hgt + 4 : Math.max(480, window.innerHeight - 24)) + 'px';
  try { localStorage.setItem('iske-dev', i); } catch (e) { /* no storage: fine */ }
  if (view) view.redraw();
}

function wireDevices() {
  const sel = $('bDev');
  DEVICES.forEach(([name], i) => sel.appendChild(new Option(name, i)));
  let saved = null;
  try { saved = localStorage.getItem('iske-dev'); } catch (e) { /* no storage: fine */ }
  sel.value = saved !== null && DEVICES[saved] ? saved : window.innerWidth < 600 ? 0 : 1;
  sel.onchange = () => setDevice(+sel.value);
  requestAnimationFrame(() => setDevice(+sel.value));
}

// Converts the layout between # lines and indents, both ways.
function wireConvert() {
  const label = () => { $('bConv').textContent = layoutStyle($('lay').value) === 'indent' ? 'Use #' : 'Use indents'; };
  $('lay').addEventListener('input', label);
  $('bConv').onclick = () => {
    const src = $('lay').value;
    $('lay').value = layoutStyle(src) === 'indent' ? toHashes(src) : toIndents(src);
    $('lay').dispatchEvent(new Event('input'));
  };
}

function wireButtons() {
  $('bMd').onclick = () => {
    mdOn = !mdOn;
    applyMdView();
  };
  $('bHelp').onclick = () => {
    tipMode = !tipMode;
    iske.tooltips(tipMode);
    $('bHelp').textContent = 'Tooltip mode: ' + (tipMode ? 'on' : 'off');
  };
  $('bScheme').onclick = () => {
    mode = { auto: 'light', light: 'dark', dark: 'auto' }[mode];
    $('bScheme').textContent = 'Scheme: ' + mode;
    view.update({ env: { dark: dark() } });
  };
  $('bReset').onclick = reset;
}

function setup() {
  ['lay', 'dat', 'sty'].forEach(id => $(id).addEventListener('input', () => build()));
  [0, 1, 2].forEach(i => { $('t' + (i + 1)).onclick = () => showTab(i); });
  wireButtons();
  wireConvert();
  wireDevices();
  fillExamples();
  reset();
}

setup();
import('https://cdn.jsdelivr.net/npm/@material/material-color-utilities@0.4.0/+esm')
  .then(m => {
    window.MCU = m;
    build();
  })
  .catch(() => {});
document.fonts.load('24px "Material Symbols Outlined"', 'help').then(f => {
  window.MSYM = f.length > 0;
  if (window.MSYM) view.setOpts({ msym: true });
});
