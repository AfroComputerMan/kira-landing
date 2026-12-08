import assert from 'node:assert/strict';
import { test } from 'node:test';
import { afford } from '../src/lib/afford.ts';
import { FAQ, FAQ_MS } from '../src/lib/faq.ts';
import { HOME, SIGNUP } from '../src/lib/home-copy.ts';
import { testerSteps } from '../src/lib/waitlist.ts';

function leaves(value: unknown, path = ''): [string, unknown][] {
  if (typeof value !== 'object' || value === null) return [[path, value]];
  return Object.entries(value).flatMap(([key, child]) => leaves(child, path ? `${path}.${key}` : key));
}

function assertSameKeysAndFilled(en: unknown, ms: unknown) {
  const english = leaves(en);
  const malay = leaves(ms);
  assert.deepEqual(malay.map(([path]) => path), english.map(([path]) => path));
  for (const [path, text] of [...english, ...malay]) {
    assert.equal(typeof text, 'string', path);
    assert.notEqual((text as string).trim(), '', path);
  }
}

test('the home page copy has the same keys in both languages and no empty string', () => {
  assertSameKeysAndFilled(HOME.en, HOME.ms);
});

test('the form status messages cover the same cases in both languages', () => {
  assertSameKeysAndFilled(SIGNUP.en, SIGNUP.ms);
});

test('the FAQ has the same ids in the same order and the same policy links in both languages', () => {
  assert.deepEqual(FAQ_MS.map((item) => item.id), FAQ.map((item) => item.id));
  assert.deepEqual(FAQ_MS.map((item) => item.policyLink), FAQ.map((item) => item.policyLink));
  for (const item of [...FAQ, ...FAQ_MS]) {
    assert.notEqual(item.question.trim(), '', item.id);
    assert.notEqual(item.answer.trim(), '', item.id);
  }
});

test('the tester steps point at the same links in both languages', () => {
  const en = testerSteps('kira-testers@googlegroups.com', 'en');
  const ms = testerSteps('kira-testers@googlegroups.com', 'ms');
  assert.deepEqual(ms.map((step) => step.url), en.map((step) => step.url));
  for (const step of [...en, ...ms]) {
    assert.notEqual(step.label.trim(), '');
    assert.notEqual(step.note.trim(), '');
  }
});

test('the calculator gives the same answer in both languages and keeps every figure', () => {
  const base = { income: '3800', loans: '900', other: '400' };
  const inputs = [
    { ...base, price: '' },
    { ...base, price: '650' },
    { ...base, price: '1000' },
    { ...base, price: '2400' },
    { ...base, price: '99999' },
    { income: '1000', loans: '800', other: '', price: '50' },
  ];
  const figures = /\d[\d,]*%?/g;
  for (const input of inputs) {
    const en = afford(input, 'en');
    const ms = afford(input, 'ms');
    assert.deepEqual({ ...ms, title: '', reason: '' }, { ...en, title: '', reason: '' });
    assert.notEqual(ms.title.trim(), '');
    assert.notEqual(ms.reason.trim(), '');
    assert.deepEqual(ms.reason.match(figures), en.reason.match(figures));
  }
});
