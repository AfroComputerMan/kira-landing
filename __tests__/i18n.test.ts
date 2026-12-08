import assert from 'node:assert/strict';
import { test } from 'node:test';
import { prefersMalay } from '../src/lib/i18n.ts';

test('Malay is preferred when it is the first of Malay or English in the browser languages', () => {
  assert.equal(prefersMalay(['ms-MY']), true);
  assert.equal(prefersMalay(['ms']), true);
  assert.equal(prefersMalay(['MS-my']), true);
  assert.equal(prefersMalay(['zh-CN', 'ms-MY', 'en']), true);
});

test('English, other languages and no languages stay on the English page', () => {
  assert.equal(prefersMalay(['en-US', 'ms-MY']), false);
  assert.equal(prefersMalay(['zh-CN', 'en-GB', 'ms']), false);
  assert.equal(prefersMalay(['zh-CN']), false);
  assert.equal(prefersMalay([]), false);
  assert.equal(prefersMalay(['msa']), false);
});
