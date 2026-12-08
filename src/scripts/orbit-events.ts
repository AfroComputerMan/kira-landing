import { EVENTS, SECTIONS } from '../lib/analytics';
import { track } from './analytics';

const reached = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reached.unobserve(entry.target);
      track(EVENTS.sectionReached, { section: entry.target.id });
    }
  },
  { rootMargin: '0px 0px -50% 0px' },
);
for (const id of SECTIONS) {
  const section = document.getElementById(id);
  if (section) reached.observe(section);
}

const calculator = document.getElementById('calc');
let calculatorUsed = false;
const markCalculatorUsed = () => {
  if (calculatorUsed) return;
  calculatorUsed = true;
  track(EVENTS.calculatorUsed);
};
calculator?.addEventListener('input', markCalculatorUsed);
calculator?.addEventListener('click', (event) => {
  if ((event.target as Element).closest('[data-af-preset]')) markCalculatorUsed();
});
