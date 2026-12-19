import { EVENTS } from '../lib/analytics';
import { track } from './analytics';

document.querySelectorAll<HTMLButtonElement>('.q[data-faq]').forEach((button) => {
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    const item = button.closest('.qa')!;
    item.classList.toggle('open', open);
    item.querySelector<HTMLElement>('.qa-a')!.inert = !open;
    if (open) track(EVENTS.faqOpened, { question: button.dataset.faq! });
  });
});

const search = document.querySelector<HTMLInputElement>('#faq-search')!;
const questions = document.querySelectorAll<HTMLElement>('.qa');
search.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase();
  let matches = 0;
  for (const question of questions) {
    question.hidden = !question.textContent?.toLowerCase().includes(query);
    if (!question.hidden) matches++;
  }
  document.getElementById('empty')!.hidden = matches > 0;
});
