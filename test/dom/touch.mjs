// Touch checks for the DOM wrapper in real Chromium (Playwright): node test/dom/touch.mjs
// A long touch on a folder header (U hold) runs the hold; the next tap on its ✎ works at once.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
const LAYOUT = '# Home\n## @FOLDERS L -- m2\n### Folder @NAME\n# Folder $name\n## $name -- e | ✎ @edit\n### Pick U hold @pick\n### Inside T\n';
const PAGE = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/wrappers/js/dom/iske.css"><div id="p" class="phone"></div><script type="module">
import { createApp, initState } from '/impl/js/index.js';
import { mount } from '/wrappers/js/dom/src/mount.js';
const app = createApp({ layout: ${JSON.stringify(LAYOUT)} });
window.ran = [];
mount(document.getElementById('p'), { app, store: { state: initState(app), data: { FOLDERS: [{ NAME: 'Drafts' }, { NAME: 'Worlds' }] } }, env: {}, onEffect: e => e.fn && window.ran.push(e.fn) });
</script>`;

function serve() {
  const s = http.createServer((q, r) => {
    if (q.url === "/") { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(PAGE); }
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(root) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', TYPES[path.extname(f)] || 'text/plain');
    r.end(fs.readFileSync(f));
  });
  return new Promise(ok => s.listen(0, () => ok(s)));
}

async function longTouch(page, cdp, x, y, ms) {
  const pt = [{ x, y }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt });
  await page.waitForTimeout(ms);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

const { chromium } = createRequire(import.meta.url)('playwright');
const server = await serve();
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 412, height: 700 } });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${server.address().port}/`);
  await page.waitForSelector('.exh');
  if (process.env.DUMP) console.log(await page.innerHTML('#p'));
  const cdp = await ctx.newCDPSession(page);
  const head = await page.locator('.exh').first().boundingBox();
  await longTouch(page, cdp, head.x + 40, head.y + head.height / 2, 700);
  await page.waitForTimeout(100);
  const pen = await page.locator('.exhtools .iconbtn').first().boundingBox();
  await page.touchscreen.tap(pen.x + pen.width / 2, pen.y + pen.height / 2);
  await page.waitForTimeout(100);
  assert.deepEqual(await page.evaluate(() => window.ran), ['pick', 'edit']);
  console.log('ok   touch: hold then one tap on a header tool');
  await page.evaluate(() => { window.ran = []; });
  await page.mouse.move(head.x + 40, head.y + head.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(700);
  await page.mouse.up();
  await page.waitForTimeout(100);
  const open = await page.locator('.exh').first().getAttribute('aria-expanded');
  await page.mouse.click(pen.x + pen.width / 2, pen.y + pen.height / 2);
  await page.waitForTimeout(100);
  assert.deepEqual(await page.evaluate(() => window.ran), ['pick', 'edit']);
  assert.equal(open, 'true', 'the click that ends a mouse hold does not fold the folder');
  console.log('ok   mouse: hold (its click swallowed) then one click on a header tool');
} finally {
  await browser.close();
  server.close();
}
