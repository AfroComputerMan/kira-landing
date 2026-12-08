// Pure rules for the tester waitlist: what counts as a signup, and the steps a tester follows.
// Play only lets a closed test take testers from a Google Group, and a googlegroups.com group has no
// member API, so testers join the group themselves with the Google account they use on Play.

import type { Lang } from './i18n';

// The Play Console app's package, not the sideload APKs' com.originalbyteme.kira_app.
export const PLAY_PACKAGE = 'com.afrocomputerman.kira_app';
export const PLAY_OPT_IN_URL = `https://play.google.com/apps/testing/${PLAY_PACKAGE}`;
export const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${PLAY_PACKAGE}`;

export type Signup = { kind: 'ok'; email: string } | { kind: 'bot' } | { kind: 'invalid' };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseSignup(body: unknown): Signup {
  if (typeof body !== 'object' || body === null) return { kind: 'invalid' };
  const { email, company } = body as Record<string, unknown>;
  if (typeof company === 'string' && company !== '') return { kind: 'bot' };
  if (typeof email !== 'string') return { kind: 'invalid' };
  const clean = email.trim().toLowerCase();
  return clean.length <= 254 && EMAIL.test(clean) ? { kind: 'ok', email: clean } : { kind: 'invalid' };
}

export function groupJoinUrl(groupEmail: string): string {
  const match = /^([a-z0-9._-]+)@googlegroups\.com$/i.exec(groupEmail);
  if (!match) throw new Error(`TESTERS_GROUP must be a @googlegroups.com address, got "${groupEmail}"`);
  return `https://groups.google.com/g/${match[1]}`;
}

const STEP_TEXT: Record<Lang, { label: string; note: string }[]> = {
  en: [
    { label: 'Join the Kira Kira testers group', note: 'Use the Google account you sign in to Google Play with.' },
    { label: 'Opt in to the test', note: 'Same account. Play shows the tester terms and an opt-in button.' },
    { label: 'Install Kira Kira from Google Play', note: 'Stay opted in for at least 14 days so your install counts.' },
  ],
  ms: [
    { label: 'Sertai kumpulan penguji Kira Kira', note: 'Gunakan akaun Google yang anda gunakan untuk log masuk ke Google Play.' },
    { label: 'Pilih untuk menyertai ujian', note: 'Akaun yang sama. Play memaparkan terma penguji dan butang untuk menyertai.' },
    { label: 'Pasang Kira Kira daripada Google Play', note: 'Kekal dalam ujian sekurang-kurangnya 14 hari supaya pemasangan anda dikira.' },
  ],
};

export function testerSteps(groupEmail: string, lang: Lang = 'en') {
  const urls = [groupJoinUrl(groupEmail), PLAY_OPT_IN_URL, PLAY_STORE_URL];
  return STEP_TEXT[lang].map((text, i) => ({ ...text, url: urls[i] }));
}

export function testerStepsEmail(groupEmail: string) {
  const steps = testerSteps(groupEmail);
  const intro = 'Thanks for helping test Kira Kira. Three steps get it onto your phone:';
  return {
    subject: "You're in: how to install the Kira Kira Android test",
    text: [intro, '', ...steps.map((s, i) => `${i + 1}. ${s.label}: ${s.url}\n   ${s.note}`), '', 'Kira Kira'].join('\n'),
    html: `<p>${intro}</p><ol>${steps
      .map((s) => `<li><a href="${s.url}">${s.label}</a><br>${s.note}</li>`)
      .join('')}</ol><p>Kira Kira</p>`,
  };
}
