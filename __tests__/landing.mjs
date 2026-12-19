import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  for (const [lang, width, height, reducedMotion] of [['en', 1440, 900, 'no-preference'], ['ms', 375, 812, 'reduce']]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => {
      window.notes = 0;
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...args) {
        window.notes++;
        return start.apply(this, args);
      };
    });
    await page.route('https://kira.test/**', route => {
      const path = new URL(route.request().url()).pathname;
      return route.fulfill({ path: '.vercel/output/static' + (path === '/' || path === '/ms/' ? path + 'index.html' : path) });
    });
    await page.goto('https://kira.test/' + (lang === 'en' ? '' : 'ms/'));
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    const sound = page.locator('#sound');
    assert.equal(await sound.getAttribute('aria-pressed'), 'false');
    await sound.click();
    await page.waitForSelector('#sound[aria-pressed=true]');
    const beforePreview = await page.evaluate(() => window.notes);
    await page.locator('#preview').click();
    assert.ok(await page.evaluate(() => window.notes) > beforePreview);
    await page.waitForSelector('#preview[aria-pressed=true]');
    assert.equal(await page.locator('.preview-phone img').evaluate(img => img.naturalWidth > 0), true);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#preview').getAttribute('aria-pressed'), 'false');
    await sound.click();
    assert.equal(await sound.getAttribute('aria-pressed'), 'false');
    const whenMuted = await page.evaluate(() => window.notes);
    await page.locator('.hero-cta a[href="#problem"]').click();
    await page.waitForURL('**/#problem');
    assert.equal(await page.evaluate(() => window.notes), whenMuted);
    if (width > 980) {
      await page.locator('.step button').last().click();
      await page.waitForSelector('[data-scene=scan][data-step="3"]');
    } else {
      await page.locator('#menu').click();
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#menu').getAttribute('aria-expanded'), 'false');
    }
    await page.locator('[data-af-preset="2400"]').click();
    assert.equal(await page.locator('#af-price').inputValue(), '2400');
    await page.locator('.pv-i').last().click();
    assert.equal(await page.locator('.pv-i').last().getAttribute('aria-pressed'), 'true');
    await page.locator('[data-faq]').nth(1).click();
    assert.equal(await page.locator('[data-faq]').nth(1).getAttribute('aria-expanded'), 'true');
    await page.locator(width > 585 ? '[data-cta=nav]' : '[data-cta=dock]').click();
    await page.waitForURL('**/#join');
    await page.route('**/api/waitlist', route => route.fulfill({ status: 503 }));
    await page.fill('#email', 'tester@example.org');
    await page.locator('#signup button').click();
    await page.waitForSelector('#status.error');
    await page.route('**/api/waitlist', route => route.fulfill({ json: { emailed: true } }));
    await page.locator('#signup button').click();
    await page.waitForSelector('#steps #emailed');
    assert.deepEqual(errors, []);
    console.log(lang, width, reducedMotion, 'passed');
    await page.close();
  }
} finally {
  await browser.close();
}
