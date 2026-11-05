import type { APIRoute } from 'astro';
import { RESEND_API_KEY, RESEND_FROM, TESTERS_GROUP } from 'astro:env/server';
import { saveContact, sendEmail } from '../../lib/resend';
import { parseSignup, testerStepsEmail } from '../../lib/waitlist';

export const prerender = false;

const log = (fields: object) => console.log(JSON.stringify({ event: 'waitlist.signup', ...fields }));

export const POST: APIRoute = async ({ request }) => {
  const requestId = request.headers.get('x-vercel-id') ?? crypto.randomUUID();
  const isJson = request.headers.get('content-type')?.includes('application/json');
  const body = await (isJson ? request.json() : request.formData().then(Object.fromEntries)).catch(() => null);
  const signup = parseSignup(body);

  if (signup.kind === 'bot') {
    log({ ok: true, outcome: 'honeypot', requestId });
    return Response.json({ ok: true });
  }
  if (signup.kind === 'invalid') {
    log({ ok: false, outcome: 'invalid', requestId });
    return Response.json({ error: 'Enter a valid email address.' }, { status: 400 });
  }

  // Resend arrives with Kira Kira's domain (Vercel Marketplace). Until then there's no key and signups are refused.
  if (RESEND_API_KEY === undefined) {
    log({ ok: false, outcome: 'not_configured', requestId });
    return Response.json({ error: "Signups aren't open yet. Check back soon." }, { status: 503 });
  }
  // With a key but no RESEND_FROM (domain not verified yet), signups are saved and the page shows the steps.
  const emailed = RESEND_FROM !== undefined;
  try {
    await saveContact(RESEND_API_KEY, signup.email);
    if (emailed) await sendEmail(RESEND_API_KEY, { from: RESEND_FROM, to: signup.email, ...testerStepsEmail(TESTERS_GROUP) });
  } catch (err) {
    log({ ok: false, outcome: 'resend_failed', error: String(err), requestId });
    return Response.json({ error: "We couldn't sign you up just now. Try again in a minute." }, { status: 502 });
  }
  log({ ok: true, outcome: emailed ? 'emailed' : 'saved', requestId });
  return Response.json({ ok: true, emailed });
};
