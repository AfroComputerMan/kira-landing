const root = document.getElementById('orbit');
const $ = s => root.querySelector(s);
const $$ = s => Array.from(root.querySelectorAll(s));
const still = document.documentElement.classList.contains('rm');

const trees = $$('[data-month]');
trees.forEach(tree => tree.addEventListener('click', () => {
  trees.forEach(other => other.setAttribute('aria-pressed', String(other === tree)));
  $('[data-month-sum]').textContent = tree.dataset.sum;
  $('[data-month-words]').textContent = tree.dataset.words;
  $('[data-month-verdict]').textContent = tree.dataset.verdict;
}));

const cards = [...$$('[data-card]'), $('[data-sorted]')];
function deal(at) {
  cards.forEach((card, i) => {
    card.inert = i !== at;
    card.classList.toggle('filed', i < at);
    card.style.setProperty('--i', Math.max(0, i - at));
  });
}
$$('[data-pot]').forEach(button => button.addEventListener('click', () => {
  const card = button.closest('[data-card]');
  const next = cards.indexOf(card) + 1;
  card.style.setProperty('--side', button.previousElementSibling ? 1 : -1);
  button.setAttribute('aria-pressed', 'true');
  deal(next);
  cards[next].querySelector('button, [tabindex]').focus({ preventScroll: true });
}));
$('[data-again]').addEventListener('click', () => {
  $$('[data-pot]').forEach(button => button.removeAttribute('aria-pressed'));
  deal(0);
  cards[0].querySelector('button').focus({ preventScroll: true });
});

const phases = $$('[data-phase]');
phases.forEach(button => button.addEventListener('click', () => {
  phases.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  $$('[data-stage]').forEach(el => { el.hidden = el.dataset.stage !== button.dataset.phase; });
}));

const hanging = $('[data-animal=hang]');
new MutationObserver(() => {
  hanging.dataset.mood = $('#signup').hidden ? 'excited' : 'happy';
}).observe($('#signup'), { attributes: true, attributeFilter: ['hidden'] });

const dock = $('#dock');
const gate = $('.hero-cta');
const tabs = $$('#dock .tab');
const sections = [...tabs.map(link => $(link.hash)), $('#join')];
let active;
function follow() {
  const hidden = gate.getBoundingClientRect().bottom > 0;
  if (dock.inert !== hidden) dock.inert = hidden;
  const current = sections.findLast(section => section.getBoundingClientRect().top < innerHeight * .4);
  if (current === active) return;
  active = current;
  for (const tab of tabs) {
    if (current && '#' + current.id === tab.hash) tab.setAttribute('aria-current', 'location');
    else tab.removeAttribute('aria-current');
  }
}
addEventListener('scroll', follow, { passive: true });
addEventListener('resize', follow);
follow();

const reader = $('[data-animal=reader]');
if (still) reader.dataset.mood = 'happy';
else {
  const problem = $('#problem');
  const panel = $('#problem .split');
  const paper = $('.paper');
  const beam = $('.scan-line');
  const entries = $$('.entry');
  problem.classList.add('scanning');
  const scan = () => {
    const start = -problem.getBoundingClientRect().top;
    const progress = Math.min(1, Math.max(0, start / (problem.offsetHeight - innerHeight)));
    const y = progress * paper.offsetHeight;
    const line = paper.getBoundingClientRect().top + y;
    const last = entries.findLastIndex(row => row.getBoundingClientRect().top + row.offsetHeight / 2 <= line);
    panel.style.top = -progress * Math.max(0, panel.offsetHeight - innerHeight) + 'px';
    beam.hidden = progress === 0 || progress === 1;
    beam.style.transform = `translateY(${y}px)`;
    entries.forEach((row, i) => row.classList.toggle('unread', i > last));
    reader.dataset.read = progress.toFixed(2);
    reader.dataset.mood = last === entries.length - 1 ? 'happy' : 'curious';
  };
  addEventListener('scroll', scan, { passive: true });
  addEventListener('resize', scan);
  scan();
}
