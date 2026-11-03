// Resend over plain fetch: keep the tester as a contact for later broadcasts, and send them the steps.
// Errors carry the endpoint, status and Resend's error name only, never the address.

const API = 'https://api.resend.com';

async function resend(key: string, method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    const { name, message } = (await res.json().catch(() => ({}))) as { name?: string; message?: string };
    const detail = message?.replace(/\S+@\S+/g, '<email>') ?? '';
    throw new Error(`resend ${method} ${path.split('/')[1]} ${res.status} ${name ?? ''} ${detail}`.trim());
  }
  return res.json();
}

// Resend doesn't document what creating an existing contact returns, so a failed create
// counts as success when the contact is already there.
export async function saveContact(key: string, email: string) {
  try {
    await resend(key, 'POST', '/contacts', { email, unsubscribed: false });
  } catch (err) {
    const found = await resend(key, 'GET', `/contacts/${encodeURIComponent(email)}`).catch(() => null);
    if (!found) throw err;
  }
}

// One steps email per address per 24 hours (Resend's idempotency window), however often the form is sent.
export async function sendEmail(key: string, mail: { from: string; to: string; subject: string; text: string; html: string }) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(mail.to));
  const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  await resend(key, 'POST', '/emails', mail, { 'Idempotency-Key': `tester-steps-${hash}` });
}
