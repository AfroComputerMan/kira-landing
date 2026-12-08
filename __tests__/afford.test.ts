import assert from 'node:assert/strict';
import { test } from 'node:test';
import { afNum, afford } from '../src/lib/afford.ts';

const base = { income: '3800', loans: '900', other: '400' };

test('numbers are read from typed text and capped', () => {
  assert.equal(afNum('RM 1,234.50'), 1234.5);
  assert.equal(afNum(''), null);
  assert.equal(afNum('.'), null);
  assert.equal(afNum(null), null);
  assert.equal(afNum('999999999999'), 99999999);
});

test('without income and a price the answer stays idle', () => {
  assert.equal(afford({ ...base, price: '' }).state, 'idle');
  assert.equal(afford({ ...base, income: '', price: '650' }).state, 'idle');
});

test('free money is income minus commitments minus 30% kept for everyday costs', () => {
  const answer = afford({ ...base, price: '650' });
  assert.equal(answer.committed, 1300);
  assert.equal(answer.everyday, 1140);
  assert.equal(answer.spare, 1360);
});

test('a price within half the free money is a plain yes', () => {
  const answer = afford({ ...base, price: '650' });
  assert.equal(answer.state, 'yes');
  assert.match(answer.reason, /^It's about 48% of the RM 1,360 you have free each month/);
});

test('a price that fits but takes most of the free money says to think twice', () => {
  const answer = afford({ ...base, price: '1000' });
  assert.equal(answer.state, 'yes');
  assert.match(answer.reason, /Worth a second thought\.$/);
});

test('a price above the free money is a no with the months it would take', () => {
  const answer = afford({ ...base, price: '2400' });
  assert.equal(answer.state, 'no');
  assert.equal(answer.months, 2);
  assert.match(answer.reason, /about 2 months\.$/);
  assert.match(afford({ ...base, price: '99999' }).reason, /over two years\.$/);
});

test('commitments that eat the whole income leave nothing for the purchase', () => {
  const answer = afford({ income: '1000', loans: '800', other: '', price: '50' });
  assert.equal(answer.state, 'no');
  assert.match(answer.reason, /nothing is left over/);
});
