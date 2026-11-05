import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PLAY_OPT_IN_URL, groupJoinUrl, parseSignup, testerStepsEmail } from '../src/lib/waitlist.ts';

test('a valid email is trimmed and lowercased', () => {
  assert.deepEqual(parseSignup({ email: '  Ali.Tan@Gmail.com ' }), { kind: 'ok', email: 'ali.tan@gmail.com' });
});

test('missing, empty, wrong-typed and malformed input is invalid', () => {
  for (const body of [null, 'a@b.co', {}, { email: '' }, { email: 42 }, { email: 'no-at.com' }, { email: 'a b@c.com' }, { email: 'a@nodot' }]) {
    assert.deepEqual(parseSignup(body), { kind: 'invalid' }, JSON.stringify(body));
  }
});

test('254 characters is the longest email accepted', () => {
  const at = (n: number) => `${'a'.repeat(n - '@gmail.com'.length)}@gmail.com`;
  assert.equal(parseSignup({ email: at(254) }).kind, 'ok');
  assert.equal(parseSignup({ email: at(255) }).kind, 'invalid');
});

test('a filled honeypot is a bot even with a valid email', () => {
  assert.deepEqual(parseSignup({ email: 'ali@gmail.com', company: 'x' }), { kind: 'bot' });
});

test('a googlegroups.com address maps to its join page; anything else is refused', () => {
  assert.equal(groupJoinUrl('kira-testers@googlegroups.com'), 'https://groups.google.com/g/kira-testers');
  assert.throws(() => groupJoinUrl('testers@example.com'));
});

test('the steps email carries the group join link and the Play opt-in link in both parts', () => {
  const mail = testerStepsEmail('kira-testers@googlegroups.com');
  for (const part of [mail.text, mail.html]) {
    assert.ok(part.includes('https://groups.google.com/g/kira-testers'));
    assert.ok(part.includes('https://play.google.com/apps/testing/com.afrocomputerman.kira_app'));
  }
  assert.equal(PLAY_OPT_IN_URL, 'https://play.google.com/apps/testing/com.afrocomputerman.kira_app');
});
