import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  for (const [base, width, height, reducedMotion] of [['', 1440, 900, 'no-preference'], ['/ms', 375, 812, 'reduce']]) {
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
      return route.fulfill({ path: '.vercel/output/static' + (path.endsWith('/') ? path + 'index.html' : path) });
    });
    await page.goto('https://kira.test' + base + '/');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.equal(await page.locator('.hero .k-svg .k-nose').count(), 1);
    const sound = page.locator('#sound');
    assert.equal(await sound.getAttribute('aria-pressed'), 'false');
    await sound.click();
    const beforePreview = await page.evaluate(() => window.notes);
    await page.click('#preview');
    await page.waitForSelector('dialog[open] img');
    assert.ok(await page.evaluate(() => window.notes) > beforePreview);
    await page.keyboard.press('Escape');
    await sound.click();
    const whenMuted = await page.evaluate(() => window.notes);
    if (width < 800) {
      await page.click('#menu');
      await page.waitForSelector('#links a');
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#menu').getAttribute('aria-expanded'), 'false');
    }
    await page.click('.hero-cta a[href="#problem"]');
    await page.waitForURL('**/#problem');
    await page.click('#scan');
    await page.waitForSelector('#phone .transaction img');
    assert.equal(await page.evaluate(() => window.notes), whenMuted);
    for (const demo of ['identify', 'subs', 'rule', 'spend', 'sort']) {
      await page.click('[data-demo=' + demo + ']');
      await page.waitForSelector('[data-scene=' + demo + '] .sx-phone');
      if (demo === 'subs') {
        await page.click('.sx-yes');
        await page.waitForSelector('.sx-su-saved');
      }
    }
    await page.locator('#timeline').press('End');
    assert.equal(await page.locator('[data-so=auto]').textContent(), '39');
    await page.locator('#timeline').press('Home');
    assert.equal(await page.locator('[data-so=auto]').textContent(), '0');
    await page.click('[data-demo=save]');
    await page.click('.sx-add');
    await page.waitForSelector('.sx-sp-lk');
    await page.click('[data-af-preset="2400"]');
    await page.waitForSelector('#calc[data-state=no] .kira-ask[data-eyes=open]');
    await page.fill('#af-price', '');
    await page.waitForSelector('#calc[data-state=idle]');
    await page.click('[data-af-preset="45"]');
    await page.waitForSelector('#calc[data-state=yes] .kira-ask[data-eyes=squint]');
    await page.locator('.pv-i').last().click();
    await page.waitForSelector('.pv-i[aria-expanded=true] + p');
    await page.fill('#faq-search', 'xyzxyz');
    await page.waitForSelector('#empty');
    await page.fill('#faq-search', '');
    await page.locator('[data-faq]').nth(1).click();
    assert.equal(await page.locator('[data-faq]').nth(1).getAttribute('aria-expanded'), 'true');
    await page.click('[data-cta=hero]');
    await page.waitForURL('**/#join');
    await page.route('**/api/waitlist', route => route.fulfill({ status: 503 }));
    await page.fill('#email', 'tester@example.org');
    await page.click('#signup button');
    await page.waitForSelector('#status.error');
    await page.route('**/api/waitlist', route => route.fulfill({ json: { emailed: true } }));
    await page.click('#signup button');
    await page.waitForSelector('#steps #emailed');
    for (const path of base ? ['/ms/privacy'] : ['/privacy', '/notices']) {
      await page.goto('https://kira.test' + path + '/');
      await page.locator('.contents a').first().click();
      assert.ok(await page.evaluate(() => document.querySelector(':target')?.matches('h2')));
    }
    assert.deepEqual(errors, []);
    console.log(width, reducedMotion, 'passed');
    await page.close();
  }
} finally {
  await browser.close();
}
