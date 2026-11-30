// The site's short tutorial: each step loads a small layout into the playground.
// NOT TESTED, up for refinement (Gtex 2026-11-29: Pages site with a tutorial and a vocab sheet).

import { loadLayout } from '../src/main.js';

const STEPS = [
  { title: 'A line is a thing on screen',
    text: '<code>#</code> starts a screen. Each <code>##</code> line under it is one thing on that screen. The letter after the title says what it is: <code>T</code> text, <code>b</code> button, <code>t</code> text field, <code>x</code> switch.',
    lay: '# Home\n## Hello! T\n## Your name t\n## Dark mode x\n## Save b' },
  { title: 'Arrows move between screens',
    text: '<code>&gt;</code> goes to the screen with that name, <code>&lt;</code> goes back, <code>&gt;&gt;</code> pops it up as a panel. An arrow makes the line a button, so it needs no <code>b</code>.',
    lay: '# Home\n## Settings >\n## About >>\n\n# Settings\n## Sounds x\n## Done <\n\n# About\n## Made with Iske. T' },
  { title: '@CAPS is data',
    text: '<code>@NAME</code> reads data (open the Data tab to see it). <code>:: @NAME</code> on a control writes back to it too, so the text above updates as you type.',
    lay: '# Home\n## @GREETING T\n## Name t :: @NAME\n## Hello, @NAME! T',
    dat: '{\n  "GREETING": "Type your name:",\n  "NAME": "Ada"\n}' },
  { title: 'L repeats a line per item',
    text: '<code>L</code> makes a list. With data (<code>@FRUITS L</code>) the line under it repeats once per item, and <code>@NAME</code> reads that item.',
    lay: '# Home\n## Menu L b\n### Open\n### Share\n## @FRUITS L\n### @NAME T',
    dat: '{\n  "FRUITS": [\n    { "NAME": "Apple" },\n    { "NAME": "Pear" },\n    { "NAME": "Plum" }\n  ]\n}' },
  { title: '-- adds modifiers',
    text: 'Words after <code>--</code> change how a line works. <code>c</code> pick one, <code>ct</code> as tabs, <code>hd@DATA</code> hide while DATA is set, <code>e</code> fold. A quoted text at the end is the tooltip (hold the line).',
    lay: '# Home\n## Theme L x :: @THEME -- c\n### Light\n### Dark\n## Only in dark mode T -- hd@THEME-Light\n## More -- ec\n### Folded away until you open it. T\n## Save b "Keeps your choice"',
    dat: '{ "THEME": "Light" }' },
  { title: '@function runs app code',
    text: '<code>@send</code> (lowercase) calls a function the app gives. Here the log under the phone shows the call. <code>|</code> puts parts side by side, and <code># Name -- d</code> is a drawer.',
    lay: '# Home | ☰ >> Menu\n## Draft t :: @DRAFT | Send @send\n\n# Menu -- ds\n## Chats >\n## Settings >\n\n# Chats\n## No chats yet. T\n\n# Settings\n## Sounds x',
    dat: '{ "DRAFT": "" }' },
];

let at = 0;
const $ = id => document.getElementById(id);

function show(i) {
  at = Math.max(0, Math.min(STEPS.length - 1, i));
  const s = STEPS[at];
  $('tuStep').textContent = `Step ${at + 1} of ${STEPS.length}`;
  $('tuTitle').textContent = s.title;
  $('tuText').innerHTML = s.text;
  $('tuBack').disabled = at === 0;
  $('tuNext').textContent = at === STEPS.length - 1 ? 'Try the examples' : 'Next';
  loadLayout(s.lay, s.dat || '{}');
}

function next() {
  if (at < STEPS.length - 1) return show(at + 1);
  $('tutorial').hidden = true;
  $('tuOpen').hidden = false;
  $('bEx').focus();
}

export function startTutorial() {
  $('tuBack').onclick = () => show(at - 1);
  $('tuNext').onclick = next;
  $('tuClose').onclick = () => { $('tutorial').hidden = true; $('tuOpen').hidden = false; };
  $('tuOpen').onclick = () => { $('tutorial').hidden = false; $('tuOpen').hidden = true; show(0); };
  $('vocabTog').onclick = () => document.body.classList.toggle('vocab-open');
  show(0);
}

startTutorial();
