import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  for (const [base, width, height, reducedMotion] of [['', 1440, 900, 'no-preference'], ['/ms', 375, 812, 'reduce']]) {
    const page = await browser.newPage({ userAgent: 'Mozilla/5.0 Chrome/140.0.0.0 Safari/537.36', viewport: { width, height }, reducedMotion });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://kira.test/**', route => {
      const path = new URL(route.request().url()).pathname;
      return route.fulfill({ path: '.vercel/output/static' + (path.endsWith('/') ? path + 'index.html' : path) });
    });
    await page.addInitScript(() => Object.defineProperties(navigator, {
      webdriver: { value: false }, userAgentData: { value: undefined },
    }));
    const analytics = [];
    await page.route('https://*.posthog.com/**', route => {
      const data = route.request().postDataBuffer();
      analytics.push(data?.[0] === 31 ? gunzipSync(data).toString() : data?.toString() ?? '');
      return route.fulfill({ json: { status: 1 } });
    });
    await page.goto('https://kira.test' + base + '/');
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    const backgrounds = await page.locator('main > section').evaluateAll(els => els.map(el => getComputedStyle(el).backgroundColor));
    assert.equal(backgrounds[0], 'rgb(33, 75, 64)');
    assert.deepEqual(await page.locator('main > .valley').evaluateAll(els => els.map(el => getComputedStyle(el).backgroundColor)), backgrounds.slice(0, -1));
    const notice = page.locator('#cookies');
    assert.equal(await notice.isVisible(), Boolean(process.env.PUBLIC_POSTHOG_KEY));
    assert.deepEqual(analytics, []);
    if (process.env.PUBLIC_POSTHOG_KEY) {
      if (!base) {
        await page.setViewportSize({ width: 1280, height: 720 });
        await page.locator('.hero-cta').evaluate(el => el.getAnimations().forEach(a => a.finish()));
        const cta = await page.locator('[data-cta=hero]').boundingBox();
        assert.ok(cta.y + cta.height <= (await notice.boundingBox()).y, 'Cookie notice covers beta link');
        await page.setViewportSize({ width, height });
      }
      const settings = page.locator('[popovertarget=cookies]');
      const decline = notice.locator('button[value="0"]');
      await decline.click();
      await page.reload();
      assert.equal(await notice.isVisible(), false);
      assert.deepEqual(analytics, []);
      await settings.click();
      const pageview = page.waitForResponse('https://*.posthog.com/**', { timeout: 8000 });
      await notice.locator('button[value="1"]').click();
      await pageview;
      assert.match(analytics.join(''), /\$pageview/);
      await page.fill('#email', 'private@example.org');
      await page.click('#email');
      const heatmap = page.waitForResponse('https://*.posthog.com/**', { timeout: 8000 });
      await page.evaluate(() => window.dispatchEvent(new Event('beforeunload')));
      await heatmap;
      assert.match(analytics.join(''), /\$heatmap_data/);
      assert.doesNotMatch(analytics.join(''), /private@example/);
      await settings.click();
      await decline.click();
      assert.deepEqual((await page.context().cookies()).map(c => c.name), ['kira_analytics']);
      analytics.length = 0;
      await page.goto('https://kira.test' + base + '/');
      assert.equal(await notice.isVisible(), false);
      assert.deepEqual(analytics, []);
    }
    await page.waitForSelector('.hero [data-animal=arrive] .f-kira', { state: 'attached' });
    assert.match(await page.locator('h1').textContent(), base ? /privasi dahulu/i : /privacy first/i);
    assert.match(await page.locator('.hero .sub').textContent(), base ? /pembelajaran mesin/i : /machine learning/i);
    assert.match(await page.locator('.hero .sub').textContent(), base ? /pembelajaran mesin/i : /machine learning/i);
    assert.equal(await page.locator('main > section').first().getAttribute('id'), 'privacy');
    const dock = page.locator('#dock');
    assert.equal(await dock.isVisible(), false);
    assert.equal(await page.locator('#dock a').first().getAttribute('href'), '#privacy');
    await page.click('[data-month=jul]');
    assert.equal(await page.locator('[data-month-sum]').textContent(), 'RM 120.45');
    assert.match(await page.locator('[data-month-words]').textContent(), base ? /terkurang/ : /short/);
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
      await page.setViewportSize({ width: 320, height: 640 });
      await page.locator('#problem').evaluate(el => el.scrollIntoView({ behavior: 'instant' }));
      const balance = await page.locator('#phone tfoot').boundingBox();
      assert.ok(balance.y + balance.height < (await dock.boundingBox()).y, 'Dock covers closing balance');
      await page.setViewportSize({ width, height });
      await dock.locator('a[href="#privacy"]').click();
      await page.waitForSelector('#dock a[href="#privacy"][aria-current]');
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await dock.waitFor({ state: 'hidden' });
    }
    for (const left of [2, 1, 0]) {
      await page.locator('[data-card]:not([inert]) [data-pot]').first().click();
      assert.equal(await page.locator('[data-card]:not([inert])').count(), left ? 1 : 0);
    }
    assert.equal(await page.evaluate(() => document.activeElement.closest('[data-sorted]') !== null), true);
    await page.click('[data-again]');
    assert.equal(await page.locator('[data-card]:not([inert])').count(), 1);
    await page.click('[data-af-preset="2400"]');
    await page.waitForSelector('#calc[data-state=no]');
    await page.waitForSelector('[data-scene=falls].dry');
    await page.fill('#af-price', '');
    await page.waitForSelector('#calc[data-state=idle]');
    await page.click('[data-af-preset="45"]');
    await page.waitForSelector('#calc[data-state=yes]');
    await page.waitForSelector('[data-scene=falls]:not(.dry)');
    assert.equal(await page.locator('[data-out=spare]').textContent(), 'RM 1,360');
    await page.click('#dock a[href="#roadmap"]');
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
    if (process.env.PUBLIC_POSTHOG_KEY) {
      await page.context().addCookies([{ name: 'kira_analytics', value: '1', url: 'https://kira.test' }]);
      await page.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }));
      await page.reload();
      assert.equal(await page.locator('#cookie-settings').isVisible(), false);
      assert.deepEqual(analytics, []);
    }
    assert.deepEqual(errors, []);
    console.log(width, reducedMotion, 'passed');
    await page.close();
  }
} finally {
  await browser.close();
}
