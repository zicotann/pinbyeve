// Site-wide interaction check: mobile nav, every button/link is wired, filters, size picker, forms.
// Run from this folder: npm i -D playwright-core && CHROME_PATH="<path to Chrome/Chromium>" node site.test.mjs
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const BASE = process.env.BASE_URL || new URL('./', import.meta.url).href;
const PAGES = ['home', 'product', 'off-menu', 'about', 'faq'];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const errors = []; let pass = 0; const ok = m => { pass++; console.log('  ✓ ' + m); };
const WIRED = '[data-add],[data-open-cart],[data-close-cart],[data-nav-toggle],[data-next],[data-f],[data-inc],[data-dec],[data-remove],[data-size],.annot-btn,.remove,[disabled]';

// 1. Mobile nav
console.log('\n[mobile nav 390x844]');
for (const name of PAGES) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', e => errors.push(name + ': ' + e.message));
  await page.goto(BASE + name + '.html');
  const toggle = page.locator('[data-nav-toggle]'), panel = page.locator('#mobile-nav');
  assert.ok(await toggle.isVisible()); assert.equal(await panel.isVisible(), false);
  await toggle.click();
  assert.ok(await panel.isVisible()); assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(await panel.locator('a:not(.btn)').count(), 4);
  await toggle.click(); assert.equal(await panel.isVisible(), false);
  await toggle.click(); await page.keyboard.press('Escape'); assert.equal(await panel.isVisible(), false);
  await toggle.click(); await page.locator('main').click({ position: { x: 5, y: 400 } }); assert.equal(await panel.isVisible(), false);
  await toggle.click(); await page.locator('.site-header [data-open-cart]').click(); await page.waitForTimeout(300);
  assert.equal(await panel.isVisible(), false); assert.ok(await page.locator('#cart').isVisible());
  await page.keyboard.press('Escape');
  await toggle.click(); await panel.getByText('Off-Menu Studio').click(); await page.waitForURL(/off-menu\.html/);
  ok(`${name}: ☰ opens/closes (toggle, Esc, outside tap, cart), links navigate`);
  await page.close();
}
{ const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + 'home.html');
  assert.equal(await page.locator('[data-nav-toggle]').isVisible(), false); assert.equal(await page.locator('#mobile-nav').isVisible(), false);
  assert.ok(await page.locator('.site-header .nav').isVisible()); ok('desktop: inline nav shown, ☰ hidden'); await page.close(); }

// 2. No dead controls
for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  console.log(`\n[dead-control audit ${vp.width}x${vp.height}]`);
  for (const name of PAGES) {
    const page = await browser.newPage({ viewport: vp });
    await page.goto(BASE + name + '.html');
    const dead = await page.evaluate(W => {
      const out = [];
      document.querySelectorAll('button').forEach(b => { if (!b.matches(W) && !b.closest('form')) out.push('button: ' + b.textContent.trim()); });
      document.querySelectorAll('a').forEach(a => { const h = a.getAttribute('href'); if (!h || h === '#') { if (!a.matches('[data-wa],[data-wa-product],[data-enquiry-send]')) out.push('link: ' + a.textContent.trim()); } });
      document.querySelectorAll('.input').forEach(i => { if (!/^(INPUT|SELECT|TEXTAREA)$/.test(i.tagName)) out.push('fake input: ' + i.textContent.trim()); });
      return out;
    }, WIRED);
    assert.deepEqual(dead, [], name + ' has dead controls'); ok(`${name}: every button/link/field is wired`);
    await page.close();
  }
}

// 3. Behaviour of the remaining controls
console.log('\n[controls]');
{ const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + 'home.html');
  const visible = () => page.locator('#menu .p-card:visible').count();
  assert.equal(await visible(), 8);
  await page.locator('.chip[data-f="crunchy"]').click(); assert.equal(await visible(), 2); ok('chip "Crunchy" filters to 2');
  await page.locator('[data-serves]').selectOption('4-8'); assert.equal(await visible(), 2); ok('serves 4–8 combines with chip');
  await page.locator('.chip[data-f="all"]').click(); assert.equal(await visible(), 4); ok('All + 4–8 = 4');
  await page.locator('[data-serves]').selectOption('all'); assert.equal(await visible(), 8); ok('reset shows 8');
  await page.locator('#pick [data-next="s2"]').first().click(); assert.ok(await page.locator('#s2').isVisible());
  await page.locator('#pick [data-next="s3"]').first().click(); assert.ok(await page.locator('#s3').isVisible()); ok('Help me pick steps 1→2→3');
  const wa = await page.locator('.banner a.btn').getAttribute('href'); assert.match(wa, /^https:\/\/wa\.me\/.+free%20dessert/); ok('Free dessert CTA → WhatsApp with message');
  await page.close(); }
{ const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + 'product.html');
  await page.locator('[data-size="Half"]').click();
  assert.equal(await page.locator('.pdp .p-price').textContent(), 'RM 38');
  assert.match(decodeURIComponent(await page.locator('[data-wa-product]').getAttribute('href')), /Hojicha Crunch Roulade \(Half\) \(RM 38\)/); ok('size Half → price + WhatsApp link update');
  await page.locator('.pdp [data-add]').click(); await page.waitForTimeout(300);
  assert.match(await page.locator('.line-item .p-name').textContent(), /\(Half\)/); assert.equal(await page.locator('[data-subtotal]').textContent(), 'RM 38'); ok('Add uses chosen size');
  await page.close(); }
{ const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + 'off-menu.html');
  await page.locator('[name=occasion]').selectOption('Corporate'); await page.locator('[name=guests]').fill('40'); await page.locator('[name=idea]').fill('Brand colours roulade');
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.locator('[data-enquiry-send]').click()]);
  const u = decodeURIComponent(popup.url()).replace(/\+/g, " "); assert.match(u, /Occasion: Corporate/); assert.match(u, /Guests: 40/); ok('enquiry form fields → WhatsApp message');
  await page.close(); }
await browser.close();
assert.deepEqual(errors, []); console.log(`\nNo JS errors. ${pass} checks passed.`);
