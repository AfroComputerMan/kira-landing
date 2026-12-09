import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const srcDir = new URL('../src/', import.meta.url);
const base = readFileSync(new URL('layouts/Base.astro', srcDir), 'utf8');
const globalCss = readFileSync(new URL('styles/global.css', srcDir), 'utf8');

test('Base layout forces light mode and opts out of browser and extension auto-darkening', () => {
  assert.ok(base.includes('<meta name="color-scheme" content="only light" />'));
  assert.ok(base.includes('<meta name="darkreader-lock" />'));
  assert.ok(base.includes('<meta name="theme-color" content="#F7F3EC" />'));
});

test('global stylesheet locks root color-scheme and root canvas to light', () => {
  const rootBlock = globalCss.match(/:root\s*\{([^}]*)\}/)?.[1] ?? '';
  const lightIndex = rootBlock.search(/color-scheme\s*:\s*light\s*;/);
  const onlyLightIndex = rootBlock.search(/color-scheme\s*:\s*only light\s*;/);
  assert.ok(lightIndex !== -1, 'missing color-scheme: light fallback on :root');
  assert.ok(onlyLightIndex > lightIndex, 'missing color-scheme: only light override on :root');

  const htmlBlock = globalCss.match(/(?:^|\n)html\s*\{([^}]*)\}/)?.[1] ?? '';
  assert.match(htmlBlock, /background\s*:\s*var\(--cream\)/);
  assert.match(htmlBlock, /color\s*:\s*var\(--ink\)/);
});

test('no page, component, or stylesheet switches styles for dark mode', () => {
  for (const rel of readdirSync(srcDir, { recursive: true }) as string[]) {
    if (!/\.(css|astro)$/.test(rel)) continue;
    assert.doesNotMatch(readFileSync(new URL(rel, srcDir), 'utf8'), /prefers-color-scheme\s*:\s*dark/i, rel);
  }
});
