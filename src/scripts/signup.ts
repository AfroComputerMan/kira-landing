import { EVENTS } from '../lib/analytics';
import { track } from './analytics';

const form = document.querySelector<HTMLFormElement>('#signup')!;
const status = document.querySelector<HTMLElement>('#status')!;
const steps = document.querySelector<HTMLElement>('#steps')!;
const button = form.querySelector('button')!;

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  button.disabled = true;
  status.classList.remove('error');
  status.textContent = 'Sending…';
  try {
    const res = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error ?? 'Something went wrong. Try again.');
    form.hidden = true;
    steps.hidden = false;
    document.querySelector<HTMLElement>('#emailed')!.hidden = body.emailed !== true;
    steps.querySelector('h3')!.focus();
    track(EVENTS.waitlistSubmitted);
  } catch (err) {
    status.classList.add('error');
    status.textContent = err instanceof Error ? err.message : 'Something went wrong. Try again.';
    button.disabled = false;
  }
});
