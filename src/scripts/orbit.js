import { Proto, Kira } from './core.js';
import { scenes } from './scenes/index.js';

const root = document.getElementById('orbit');
const $ = s => root.querySelector(s);
const $$ = s => Array.from(root.querySelectorAll(s));

scenes.build(document);
Kira.mountAll(document);

const hero = $('.hero');
const preview = $('#preview');
const dialog = $('dialog');
const menu = $('#menu');
const mascot = $('.hero-kira');
preview.addEventListener('click', () => {
  dialog.showModal();
  dialog.scrollTop = 0;
});
dialog.addEventListener('click', (e) => {
  if (e.target !== $('dialog img')) dialog.close();
});
dialog.addEventListener('close', () => Kira.nod(mascot));
preview.addEventListener('pointerenter', () => Kira.eyes(mascot, 'wink-right'));
preview.addEventListener('pointerleave', () => Kira.eyes(mascot, 'open'));
document.addEventListener('click', (event) => {
  const open = menu.contains(event.target) && menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  if (open) $('#links a').focus();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    menu.focus();
  }
});

const sound = $('#sound');
let audio;
function chime(frequency, delay = 0) {
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  const start = audio.currentTime + delay;
  tone.frequency.value = frequency;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(.065, start + .012);
  gain.gain.exponentialRampToValueAtTime(.0001, start + .32);
  tone.connect(gain).connect(audio.destination);
  tone.start(start);
  tone.stop(start + .34);
}
sound.hidden = !window.AudioContext;
root.addEventListener('click', (event) => {
  const control = event.target.closest('button, a');
  if (!control) return;
  if (control === sound) {
    audio ??= new AudioContext();
    const enabled = sound.getAttribute('aria-pressed') !== 'true';
    sound.setAttribute('aria-pressed', String(enabled));
    if (enabled) audio.resume();
  }
  if (sound.getAttribute('aria-pressed') !== 'true') return;
  if (control.matches('[data-demo], #prev, #next, #replay')) {
    chime([392, 440, 523, 587, 659, 784][choices.findIndex(b => b.dataset.demo === tour.dataset.show)]);
  } else if (control === preview || control === sound || control.matches('#scan, .sx-yes, .sx-add')) {
    chime(659);
    chime(988, .08);
  } else {
    chime(control.matches('[aria-expanded=true], [data-af-preset], .pv-i') ? 784 : 523);
  }
});

const scan = $('#scan');
scan.addEventListener('click', () => {
  const scanned = $('#phone').classList.toggle('scanned');
  scan.setAttribute('aria-pressed', String(scanned));
});

const scope = Proto.scope();
const tour = $('.tour');
const choices = $$('[data-demo]');
const timeline = $('#timeline');
let frame;
function play(id) {
  cancelAnimationFrame(frame);
  tour.dataset.show = id;
  choices.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.demo === id)));
  $$('[data-copy]').forEach(el => el.hidden = el.dataset.copy !== id);
  const name = id === 'save' ? 'spend' : id;
  $$('.sx').forEach(el => el.hidden = el.dataset.scene !== name);
  const scene = $('.sx:not([hidden])');
  scene.removeAttribute('data-ans');
  scenes.measure(scene);
  const from = id === 'save' ? .44 : 0;
  const to = id === 'spend' ? .44 : 1;
  timeline.hidden = id === 'subs' || id === 'save';
  timeline.oninput = () => {
    cancelAnimationFrame(frame);
    scenes.setP(scene, to * timeline.valueAsNumber / 100);
  };
  const start = performance.now();
  function advance(now) {
    const progress = Proto.rm ? 1 : Math.min(1, (now - start) / (id === 'subs' ? 1800 : 3200));
    timeline.value = Math.round(progress * 100);
    scenes.setP(scene, from + (to - from) * progress);
    if (progress < 1) frame = requestAnimationFrame(advance);
  }
  advance(start);
}
choices.forEach(b => b.addEventListener('click', () => {
  play(b.dataset.demo);
  if ($('.showroom').getBoundingClientRect().top > innerHeight * .6) tour.scrollIntoView();
}));
function step(offset) {
  const index = choices.findIndex(b => b.dataset.demo === tour.dataset.show);
  play(choices[(index + offset + choices.length) % choices.length].dataset.demo);
}
$('#pockets').onclick = () => {
  play('save');
  $('[data-demo=save]').focus({ preventScroll: true });
};
$$('.sx-so-cta button').forEach((button, i) => {
  button.tabIndex = 0;
  button.onclick = () => {
    play(i ? 'spend' : 'identify');
    $('#replay').focus({ preventScroll: true });
  };
});
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
$('#replay').onclick = () => step(0);
function deepLink() {
  const name = { '#intelligence': 'rule', '#today': 'spend' }[location.hash];
  if (!name) return;
  play(name);
  $('.choices').scrollIntoView();
}
window.addEventListener('hashchange', deepLink);
deepLink();
scope.io($('.showroom'), () => { if (!timeline.oninput) play('sort'); });
new ResizeObserver(() => scenes.measure($('.sx:not([hidden])'))).observe($('.showroom'));

const promises = $$('.pv-i');
const guard = $('.safe .kira');
promises.forEach((button, i) => button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') === 'false';
  promises.forEach((item, j) => {
    item.setAttribute('aria-expanded', String(open && j === i));
    item.nextElementSibling.hidden = !open || i !== j;
  });
  $$('.dial .ic').forEach((icon, j) => icon.toggleAttribute('hidden', j !== i));
  $('.door').style.setProperty('--turn', i + 1);
  Kira.eyes(guard, open ? 'squint' : 'open');
  Kira.nod(guard);
}));

const calc = $('#calc');
const ask = $('.kira-ask');
Proto.mountAfford(calc);
function reactCalc() {
  const state = calc.dataset.state;
  if (ask.dataset.answer === state) return;
  Kira.eyes(ask, state === 'yes' ? 'squint' : 'open');
  Kira.tilt(ask, state === 'no' ? -9 : 0);
  if (state === 'yes') Kira.hop(ask, { height: 12 });
  ask.dataset.answer = state;
}
reactCalc();
new MutationObserver(reactCalc).observe(calc, { attributes: true, attributeFilter: ['data-state'] });

const post = $('.post .kira');
new MutationObserver(() => {
  const sent = $('#signup').hidden;
  Kira.eyes(post, sent ? 'squint' : 'open');
  Kira.tilt(post, $('#status').classList.contains('error') ? 9 : 0);
  if (sent) {
    Kira.hop(post, { height: 24 });
    Kira.burst(post);
    if (sound.getAttribute('aria-pressed') === 'true') [523, 659, 784].forEach((n, i) => chime(n, i * .09));
  }
}).observe($('#signup'), { attributes: true, attributeFilter: ['aria-busy'] });

const nav = $('#nav');
const links = $$('#links a').map(link => [link, $(link.hash)]);
scope.onScroll(y => {
  nav.style.setProperty('--progress', y / Math.max(1, document.documentElement.scrollHeight - innerHeight));
  const current = links.findLast(([, section]) => section.getBoundingClientRect().top < innerHeight * .4);
  for (const [link] of links) {
    if (current?.[0] === link) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  if (!Proto.rm) hero.style.setProperty('--hp', Math.min(1, y / hero.offsetHeight));
});

if (!Proto.rm) {
  scope.pauseWhenOffscreen($$('.hero, [data-breathe]'));
  $$('[data-breathe]').forEach(el => Kira.startBlink(el));
  scope.io($$('.chapter, .receipt, .calc, .safe, .post'), el => el.classList.add('arrive'));
  $$('[data-depth]').forEach(el => {
    const kira = el.querySelector('.kira');
    function point(x, y) {
      el.style.setProperty('--mx', x);
      el.style.setProperty('--my', y);
      if (kira) Kira.look(kira, x * 11, y * 7);
    }
    el.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      point(2 * (e.clientX - r.left) / r.width - 1, 2 * (e.clientY - r.top) / r.height - 1);
    });
    el.addEventListener('pointerleave', () => point(0, 0));
  });
}
