import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { EVENTS, SECTIONS, posthogOptions, trackingRefused } from '../src/lib/analytics.ts';
import { FAQ } from '../src/lib/faq.ts';

const orbit = new URL('../src/components/orbit/', import.meta.url);
const markup = readdirSync(orbit).map((file) => readFileSync(new URL(file, orbit), 'utf8')).join('\n');

test('PostHog only persists after consent and collects heatmaps without session replay', () => {
  const options = posthogOptions('https://eu.i.posthog.com');
  assert.equal(options.api_host, 'https://eu.i.posthog.com');
  assert.equal(options.persistence, 'cookie');
  assert.equal(options.capture_heatmaps, true);
  assert.equal(options.opt_out_capturing_by_default, true);
  assert.equal(options.opt_out_persistence_by_default, true);
  assert.equal(options.respect_dnt, true);
  assert.equal(options.person_profiles, 'never');
  assert.equal(options.autocapture, false);
  assert.equal(options.disable_session_recording, true);
  assert.equal(options.disable_surveys, true);
  assert.equal(options.advanced_disable_flags, true);
  assert.equal(options.disable_external_dependency_loading, true);
  assert.equal(options.mask_all_text, true);
  assert.equal(options.mask_all_element_attributes, true);
  assert.deepEqual(options.session_recording, { maskAllInputs: true });
  assert.equal(options.cookieless_mode, undefined);
});

test('event names are distinct snake_case and none uses a PostHog $ prefix', () => {
  const names = Object.values(EVENTS);
  assert.equal(new Set(names).size, names.length);
  for (const name of names) assert.match(name, /^[a-z]+(_[a-z]+)*$/);
});

test('every tracked story section exists on the landing page', () => {
  for (const id of SECTIONS) assert.match(markup, new RegExp(`<section[^>]* id="${id}"`), id);
});

test('the calculator and the CTAs the events listen for exist', () => {
  assert.ok(markup.includes('id="calc"'));
  assert.ok(markup.includes('data-cta="hero"') && markup.includes('data-cta="nav"') && markup.includes('data-cta="dock"'));
});

test('every sticky dock link points to a section on the landing page', () => {
  const dock = readFileSync(new URL('Dock.astro', orbit), 'utf8');
  const ids = [...dock.matchAll(/\['([a-z]+)',/g)].map((match) => match[1]);
  assert.ok(ids.length > 0);
  for (const id of ids) assert.match(markup, new RegExp(`<section[^>]* id="${id}"`), id);
});

test('FAQ ids are unique and the privacy-related answers link to the policy', () => {
  const ids = FAQ.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(FAQ.filter((item) => item.policyLink).map((item) => item.id), ['upload', 'ai-stance', 'ai-export', 'community-data', 'what-leaves']);
});

test('Do Not Track and Global Privacy Control both refuse tracking', () => {
  assert.equal(trackingRefused({ doNotTrack: '1' }), true);
  assert.equal(trackingRefused({ msDoNotTrack: '1' }), true);
  assert.equal(trackingRefused({ doNotTrack: 'yes' }), true);
  assert.equal(trackingRefused({ globalPrivacyControl: true }), true);
});

test('no signal, or an explicit 0, allows a consent choice', () => {
  assert.equal(trackingRefused({}), false);
  assert.equal(trackingRefused({ doNotTrack: null }), false);
  assert.equal(trackingRefused({ doNotTrack: '0', globalPrivacyControl: false }), false);
});
