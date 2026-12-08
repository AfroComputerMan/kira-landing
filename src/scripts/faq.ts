import { EVENTS } from '../lib/analytics';
import { track } from './analytics';

document.querySelectorAll<HTMLButtonElement>('.q[data-faq]').forEach((button) => {
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    button.closest('.qa')!.classList.toggle('open', open);
    if (open) track(EVENTS.faqOpened, { question: button.dataset.faq! });
  });
});
