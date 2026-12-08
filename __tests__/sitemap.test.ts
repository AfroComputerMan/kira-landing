import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sitemapPaths } from '../src/lib/sitemap.ts';

test('pages map to the paths the site links to, and noindex pages are left out', () => {
  assert.deepEqual(
    sitemapPaths({
      './index.astro': '<Base title="Home">',
      './privacy.astro': '<Base alternate="/ms/privacy" title="Privacy">',
      './ms/index.astro': '<Home lang="ms" />',
      './attic/storybook.astro': '<Base\n  title="Storybook"\n  noindex\n>',
    }),
    ['/', '/ms/', '/privacy'],
  );
});
