import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  for (const [base, width, height, reducedMotion] of [['', 1440, 900, 'no-preference'], ['/ms', 375, 812, 'reduce']]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://kira.test/**', route => {
      const path = new URL(route.request().url()).pathname;
      return route.fulfill({ path: '.vercel/output/static' + (path.endsWith('/') ? path + 'index.html' : path) });
    });
    await page.goto('https://kira.test' + base + '/');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.equal(await page.locator('.hero .k-svg .k-nose').count(), 1);
    assert.match(await page.locator('h1').textContent(), base ? /privasi dahulu/i : /privacy first/i);
    assert.match(await page.locator('.hero .sub').textContent(), base ? /pembelajaran mesin/i : /machine learning/i);
    assert.equal(await page.locator('main > section').first().getAttribute('id'), 'privacy');
    for (const selector of ['#links a', '#dock a', '.explore']) {
      assert.equal(await page.locator(selector).first().getAttribute('href'), '#privacy');
    }
    assert.equal(await page.locator('#sound, #problem button').count(), 0);
    await page.click('#preview');
    await page.waitForSelector('dialog[open] img');
    await page.keyboard.press('Escape');
    const dock = page.locator('#dock');
    assert.equal(await dock.isVisible(), false);
    await page.click('.hero-cta a[href="#problem"]');
    await page.waitForURL('**/#problem');
    assert.equal(await page.getByRole('columnheader', { name: 'Balance' }).count(), 1);
    const matches = page.locator('#phone tr .transaction');
    if (reducedMotion === 'no-preference') {
      const scroll = block => page.locator('#problem').evaluate((el, block) => el.scrollIntoView({ block, behavior: 'instant' }), block);
      await scroll('center');
      await matches.first().waitFor();
      assert.match(await matches.first().innerText(), /Income/);
      assert.equal(await matches.nth(2).isVisible(), false);
      await scroll('start');
      await matches.first().waitFor({ state: 'hidden' });
      assert.ok(await page.getByRole('cell', { name: /VISA POS ZUS COFFEE/ }).isVisible());
      await scroll('end');
    }
    await matches.nth(5).waitFor();
    assert.equal(await page.getByRole('cell', { name: /VISA POS/ }).count(), 0);
    assert.equal(await page.locator('#phone .transaction img').count(), 5);
    assert.deepEqual(await page.locator('#phone tbody strong').allInnerTexts(),
      ['+RM 3,800.00', '−RM 12.90', '−RM 32.45', '−RM 64.00', '−RM 14.00', '−RM 54.90']);
    assert.match(await page.locator('#problem .summary').innerText(), /RM 178\.25/);
    assert.equal(await page.locator('#phone tfoot td:last-child').innerText(), '6,040.40');
    if (width < 800) {
      await dock.locator('a[href="#privacy"]').click();
      await page.waitForSelector('#dock a[href="#privacy"][aria-current]');
      await dock.locator('a[href="#top"]').click();
      await page.waitForURL('**/#top');
      await dock.waitFor({ state: 'hidden' });
    }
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
    await page.click(width < 800 ? '#dock a[href="#roadmap"]' : '#links a[href="#roadmap"]');
    assert.equal(await page.locator('#plan-now [data-status=available] .milestone svg:visible').count(), 3);
    assert.equal(await page.locator('#roadmap [data-stage]:not(#plan-now) [data-status=available]').count(), 0);
    await page.locator('#plan-now summary').nth(1).press('Enter');
    await page.waitForSelector('#plan-now a[href="#sorting"]:visible');
    assert.equal(await page.locator('#plan-now a[href="#problem"]').isVisible(), false);
    await page.click('[data-phase=next]');
    await page.waitForSelector('#plan-next [data-status=building]:visible');
    await page.waitForSelector('#plan-next [data-status=planned]:visible');
    await page.click('[data-phase=later]');
    await page.click('#plan-later [data-status=waiting] summary');
    await page.waitForSelector('[data-stage=later] a[href*="bnm.gov.my"]');
    await page.fill('#faq-search', 'MCP');
    await page.click('[data-faq=ai-export]');
    assert.equal(await page.locator('.qa.open:visible .policy-link').getAttribute('href'), base + '/privacy');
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
