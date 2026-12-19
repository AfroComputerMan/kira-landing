import { EVENTS } from '../lib/analytics';
import { SIGNUP } from '../lib/home-copy';
import { track } from './analytics';

const text = SIGNUP[document.documentElement.lang === 'ms' ? 'ms' : 'en'];
const form = document.querySelector<HTMLFormElement>('#signup')!;
const status = document.querySelector<HTMLElement>('#status')!;
const steps = document.querySelector<HTMLElement>('#steps')!;
const button = form.querySelector('button')!;

class Refused extends Error {}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  form.setAttribute('aria-busy', 'true');
  button.disabled = true;
  status.classList.remove('error');
  status.textContent = text.sending;
  try {
    const res = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Refused(text.byStatus[res.status] ?? text.failed);
    form.hidden = true;
    steps.hidden = false;
    document.querySelector<HTMLElement>('#emailed')!.hidden = body.emailed !== true;
    steps.querySelector('h3')!.focus();
    track(EVENTS.waitlistSubmitted);
  } catch (err) {
    status.classList.add('error');
    status.textContent = err instanceof Refused ? err.message : text.failed;
    button.disabled = false;
  } finally {
    form.removeAttribute('aria-busy');
  }
});
