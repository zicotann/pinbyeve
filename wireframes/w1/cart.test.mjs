// Cart drawer check (48 assertions, desktop 1440 + mobile 390). Run from this folder: npm i -D playwright-core && CHROME_PATH="<path to Chrome/Chromium>" node cart.test.mjs
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const BASE = new URL('./', import.meta.url).href;
const OUT = process.env.OUT_DIR ? process.env.OUT_DIR + '/' : null;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const errors = [];
let pass = 0; const ok = (m) => { pass++; console.log('  ✓ ' + m); };
for (const vp of [{ width: 1440, height: 900, n: 'desktop' }, { width: 390, height: 844, n: 'mobile' }]) {
  console.log(`\n[${vp.n} ${vp.width}x${vp.height}]`);
  const page = await browser.newPage({ viewport: vp });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + 'home.html');
  const drawer = page.locator('#cart');
  // closed state
  assert.equal(await drawer.isVisible(), false); ok('drawer hidden on load');
  const pos = await drawer.evaluate(el => getComputedStyle(el).position); assert.equal(pos, 'fixed'); ok('drawer is position:fixed (not in page flow)');
  const docH1 = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const bottomDrawerBox = await drawer.boundingBox();
  assert.ok(!bottomDrawerBox || bottomDrawerBox.x >= vp.width - 1); ok('drawer not reachable by scrolling to page bottom');
  assert.equal(await page.locator('.site-header').evaluate(el => getComputedStyle(el).position), 'sticky'); ok('header is sticky');
  await page.evaluate(() => window.scrollTo(0, 0));
  // open empty cart from header
  await page.locator('.site-header [data-open-cart]').click();
  await page.waitForTimeout(350);
  assert.equal(await drawer.isVisible(), true); ok('header Cart opens drawer');
  const box = await drawer.boundingBox();
  assert.ok(Math.abs(box.x + box.width - vp.width) < 2 && box.y === 0 && Math.abs(box.height - vp.height) < 2); ok(`drawer docked right, full height (x=${box.x}, w=${box.width})`);
  assert.ok(await page.locator('[data-empty]').isVisible()); ok('empty state shown');
  assert.ok(await page.locator('[data-wa]').evaluate(el => el.classList.contains('is-disabled'))); ok('WhatsApp disabled when empty');
  // close by Esc
  await page.keyboard.press('Escape'); await page.waitForTimeout(350);
  assert.equal(await drawer.isVisible(), false); ok('Esc closes');
  // add items
  await page.locator('#menu [data-add="Hojicha Crunch Roulade"]').click(); await page.waitForTimeout(350);
  assert.equal(await drawer.isVisible(), true); ok('Add opens drawer');
  assert.equal(await page.locator('.line-item').count(), 1); ok('1 line item');
  await page.locator('.drawer-bg').click({ position: { x: 10, y: 10 } }); await page.waitForTimeout(350);
  assert.equal(await drawer.isVisible(), false); ok('overlay click closes');
  await page.locator('#menu [data-add="Hojicha Crunch Roulade"]').click(); await page.waitForTimeout(300);
  await page.locator('[data-close-cart][aria-label="Close cart"]').click(); await page.waitForTimeout(300);
  assert.equal(await drawer.isVisible(), false); ok('X button closes');
  await page.locator('#menu [data-add="Yuzu Choux Tower"]').click(); await page.waitForTimeout(300);
  assert.equal(await page.locator('.line-item').count(), 2); ok('second product = second line');
  assert.equal(await page.locator('.line-item').first().locator('[data-qty]').textContent(), '2'); ok('same product increments qty (2)');
  assert.equal((await page.locator('.site-header [data-count]').textContent()), '3'); ok('header count = 3');
  assert.equal(await page.locator('[data-subtotal]').textContent(), 'RM 221'); ok('subtotal RM 221 (68×2 + 85)');
  await page.locator('[data-inc="1"]').click();
  assert.equal(await page.locator('[data-subtotal]').textContent(), 'RM 306'); ok('+ updates subtotal (RM 306)');
  await page.locator('[data-dec="0"]').click();
  assert.equal(await page.locator('.line-item').first().locator('[data-qty]').textContent(), '1'); ok('− decrements');
  await page.locator('[data-dec="0"]').click();
  assert.equal(await page.locator('.line-item').count(), 1); ok('− at qty 1 removes line');
  const href = await page.locator('[data-wa]').getAttribute('href');
  assert.ok(href.startsWith('https://wa.me/') && decodeURIComponent(href).includes('2 x Yuzu Choux Tower') && /WEB-/.test(decodeURIComponent(href))); ok('WhatsApp link has items + WEB- ref');
  await page.locator('[data-remove="0"]').click();
  assert.ok(await page.locator('[data-empty]').isVisible()); ok('Remove → empty state');
  // sold-out has no add
  assert.equal(await page.locator('[data-add="Burnt Basque Cheesecake"]').count(), 0); ok('sold-out item cannot be added');
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  await page.locator('#menu [data-add="Tasting Box (6)"]').click(); await page.waitForTimeout(350);
  if (OUT) await page.screenshot({ path: OUT + `drawer-${vp.n}.png` });
  // product page
  await page.goto(BASE + 'product.html');
  await page.locator('.pdp [data-add]').click(); await page.waitForTimeout(350);
  assert.equal(await drawer.isVisible(), true); ok('product page Add to order opens drawer');
  await page.close();
}
await browser.close();
assert.deepEqual(errors, []); console.log(`\nNo JS errors. ${pass} checks passed.`);
