import { Proto, Kira } from './core.js';
import { scenes, asks } from './scenes/index.js';

const root = document.getElementById('orbit');
const $ = (s, r) => (r || root).querySelector(s);
const $$ = (s, r) => Array.from((r || root).querySelectorAll(s));

scenes.build(document);
Kira.mountAll(document);

const hero = $('.hero');
const supportsST = CSS.supports('animation-timeline: scroll()') && CSS.supports('animation-timeline: view()');
root.classList.toggle('no-st', !supportsST);

const preview = $('#preview');
const menu = $('#menu');
preview.addEventListener('click', () => {
  preview.setAttribute('aria-pressed', String(preview.getAttribute('aria-pressed') !== 'true'));
});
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
  if (control === preview || control === sound) {
    chime(659);
    chime(988, .08);
  } else {
    chime(control.matches('[aria-expanded=true], [data-af-preset], .pv-i') ? 784 : 523);
  }
});

function startMotion(s) {
  $$('.step button').forEach(button => {
    s.on(button, 'click', () => {
      const track = button.closest('[data-pin]');
      const pin = track.firstElementChild;
      const top = track.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(pin).top);
      window.scrollTo({ top: top + (track.offsetHeight - pin.offsetHeight) * Number(button.dataset.progress) });
    });
  });
  s.onScroll((y) => {
    const span = Math.max(420, hero.offsetHeight * 0.85);
    hero.style.setProperty('--hp', Math.min(1, Math.max(0, y / span)).toFixed(4));
  });
}

function onAttr(s, els, attrs, fn) {
  const mo = new MutationObserver(fn);
  [].concat(els).forEach((el) => mo.observe(el, { attributes: true, attributeFilter: attrs }));
  s.add(() => mo.disconnect());
}
const sceneP = (el) => parseFloat(el.style.getPropertyValue('--p')) || 0;
function onceAt(s, el, at, fn) {
  let done = false;
  onAttr(s, el, ['style'], () => {
    const p = sceneP(el);
    if (!done && p >= at) { done = true; fn(); } else if (done && p < at - 0.2) done = false;
  });
}

const probSec = $('#problem');
const msgKira = $('.kira-sq');
const askRows = $$('.hs-row[data-q]');
function resetMsg() {
  Kira.tilt(msgKira, 0, 0);
  Kira.eyes(msgKira, Proto.rm ? 'squint' : 'open', 0);
  if (probSec) probSec.style.removeProperty('--pp');
}
function startMsg(s) {
  let seen = 0;
  onAttr(s, askRows, ['class'], () => {
    const n = askRows.filter((r) => r.classList.contains('is-asked')).length;
    if (n === seen) return;
    const grew = n > seen;
    seen = n;
    Kira.eyes(msgKira, n ? 'squint' : 'open', 120);
    Kira.tilt(msgKira, n ? (n % 2 ? -8 : 5) : 0, 320);
    if (grew) s.anim(Kira.nod(msgKira, { px: 6 }));
  });
  if (probSec) {
    s.onScroll(() => {
      const r = probSec.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (r.height + vh)));
      probSec.style.setProperty('--pp', p.toFixed(4));
    });
  }
}

const idSx = $('.sx[data-scene="identify"]');
const idKira = $('.kira-id');
const sortSx = $('.sx[data-scene="sort"]');
const sortKira = $('.kira-sort');
function startSort(s) {
  if (idSx && idKira) {
    onceAt(s, idSx, 0.72, () => {
      s.anim(Kira.hop(idKira, { height: 22 }));
      Kira.burst(idKira, { scale: 1.2, cy: 'calc(33.1% - 16px)' });
    });
  }
  if (sortSx && sortKira) {
    onceAt(s, sortSx, 0.82, () => {
      s.anim(Kira.hop(sortKira, { height: 22 }));
      Kira.burst(sortKira, { scale: 1.2, cy: 'calc(33.1% - 16px)' });
    });
  }
}

const ruleSx = $('.sx[data-scene="rule"]');
const ruleKira = $('.kira-rule');
function startRule(s) {
  onceAt(s, ruleSx, 0.93, () => {
    s.anim(Kira.hop(ruleKira, { height: 26 }));
    Kira.burst(ruleKira, { scale: 1.3, cy: 'calc(33.1% - 18px)' });
  });
}

const subsSx = $('.sx[data-scene="subs"]');
const subsKira = $('.kira-subs');
function resetSubs() { Kira.tilt(subsKira, 0, 0); Kira.look(subsKira, 0, 0, 0); }
function startSubs(s) {
  onceAt(s, subsSx, 0.34, () => {
    Kira.look(subsKira, 5, 0, 200);
    s.anim(Kira.nod(subsKira, { px: 6 }));
  });
  let ans = '';
  onAttr(s, subsSx, ['data-ans'], () => {
    const now = subsSx.dataset.ans || '';
    if (now === ans) return;
    ans = now;
    if (now === 'yes') {
      Kira.tilt(subsKira, 0, 200);
      s.anim(Kira.hop(subsKira, { height: 30 }));
      Kira.burst(subsKira, { scale: 1.6, cy: 'calc(33.1% - 24px)' });
    } else if (now === 'no') {
      Kira.tilt(subsKira, -6, 320);
    } else {
      Kira.tilt(subsKira, 0, 200);
    }
  });
}

const pvRing = $('.pv-ring');
const pvItems = $$('.pv-i');
function selectPrivacy(index) {
  pvRing.dataset.i = index;
  pvRing.style.setProperty('--i', index);
  pvItems.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
}
pvItems.forEach((item, i) => item.addEventListener('click', () => selectPrivacy(i)));
$$('.pv-node').forEach((node, i) => node.addEventListener('click', () => pvItems[i].click()));

const calc = $('#calc');
const askKira = $('.kira-ask');
Proto.mountAfford(calc);
let calcState = calc.getAttribute('data-state');
const priceIn = $('[data-af="price"]', calc);
const priceOut = $('[data-price-out]', calc);
function showPrice() {
  const n = parseFloat(priceIn.value.replace(/[^\d.]/g, ''));
  priceOut.textContent = calc.getAttribute('data-state') === 'idle' || !isFinite(n) ? '' : 'RM ' + Math.round(n).toLocaleString('en-US');
}
showPrice();
function reactCalc() {
  showPrice();
  const st = calc.getAttribute('data-state');
  if (st === calcState) return;
  calcState = st;
  if (st === 'yes') {
    Kira.tilt(askKira, 0, 200);
    Kira.hop(askKira, { height: 26 });
    Kira.burst(askKira, { scale: 1.3, cy: 'calc(33.1% - 18px)' });
  } else if (st === 'no') {
    Kira.tilt(askKira, -6, 320);
  } else {
    Kira.tilt(askKira, 0, 200);
  }
}
calc.addEventListener('input', reactCalc);
calc.addEventListener('change', reactCalc);
calc.addEventListener('click', (e) => { if (e.target.closest('[data-af-preset]')) reactCalc(); });

const reveals = $$('.fl, .sr');
function resetReveals() {
  reveals.forEach((e) => e.classList.remove('pre', 'in'));
}
function startFallbackReveals(s) {
  reveals.forEach((e, i) => e.style.setProperty('--sd', `${(i % 3) * 50}ms`));
  reveals.forEach((e) => e.classList.add('pre'));
  s.io(reveals, (e) => { e.classList.remove('pre'); e.classList.add('in'); }, { threshold: 0.3 });
}

const dock = $('#dock');
const dockGate = $('.hero-cta') || $('#nav');
function startDock(s) {
  if (!dock || !dockGate) return;
  const links = $$('[data-dock-link]', dock);
  const map = { problem: 'problem', phone: 'phone', sorting: 'sorting', intelligence: 'sorting', afford: 'afford', today: 'afford', privacy: 'privacy', faq: 'faq', join: '' };
  const secs = Object.keys(map).map((id) => [document.getElementById(id), map[id]]).filter((p) => p[0]);
  let active = '', shown = false;
  dock.inert = true;

  const setShow = (on) => {
    if (on === shown) return;
    shown = on;
    dock.classList.toggle('is-on', on);
    dock.setAttribute('aria-hidden', on ? 'false' : 'true');
    dock.inert = !on;
    sound.classList.toggle('floating', on);
  };
  s.onScroll(() => {
    setShow(dockGate.getBoundingClientRect().bottom < 0);
    const mark = window.innerHeight * 0.42;
    let next = '';
    for (let i = 0; i < secs.length; i++) {
      if (secs[i][0].getBoundingClientRect().top <= mark) next = secs[i][1];
    }
    if (next === active) return;
    active = next;
    links.forEach((a) => {
      const on = a.dataset.dockLink === active;
      a.classList.toggle('is-active', on);
      if (on) {
        a.setAttribute('aria-current', 'location');
        const rail = a.closest('.dock-links');
        if (rail && rail.scrollWidth > rail.clientWidth) {
          rail.scrollTo({ left: Math.max(0, a.offsetLeft - (rail.clientWidth - a.offsetWidth) / 2), behavior: Proto.rm ? 'auto' : 'smooth' });
        }
      } else {
        a.removeAttribute('aria-current');
      }
    });
  });
  s.add(() => { setShow(false); });
}

function startDepth(s) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const items = [
    [hero, null],
    [$('.msg'), msgKira],
    [$('.p3-scene'), null],
    [$('.intel-stage'), ruleKira],
    [$('.calc-stage'), askKira],
    [pvRing, null],
    [$('.join-wrap'), null],
  ]
    .concat($$('.orb').map((el) => [el, $('.kira-subs, .kira-id, .kira-sort', el)]))
    .filter((p) => p[0])
    .map(([el, kira]) => ({ el, kira, tx: 0, ty: 0, x: 0, y: 0 }));

  const apply = (it, x, y, ms) => {
    it.el.style.setProperty('--mx', x.toFixed(4));
    it.el.style.setProperty('--my', y.toFixed(4));
    it.el.style.setProperty('--mag', Math.min(1, Math.hypot(x, y)).toFixed(4));
    if (it.kira) Kira.look(it.kira, x * 10, y * 7, ms);
  };
  let rafId = 0;
  const step = () => {
    rafId = 0;
    let more = false;
    items.forEach((it) => {
      const dx = it.tx - it.x, dy = it.ty - it.y;
      if (Math.abs(dx) < 0.002 && Math.abs(dy) < 0.002) {
        if (it.x !== it.tx || it.y !== it.ty) {
          it.x = it.tx; it.y = it.ty;
          apply(it, it.x, it.y, it.tx === 0 && it.ty === 0 ? 180 : 0);
        }
        return;
      }
      it.x += dx * 0.14;
      it.y += dy * 0.14;
      apply(it, it.x, it.y, 0);
      more = true;
    });
    if (more) rafId = requestAnimationFrame(step);
  };
  const wake = () => { if (!rafId) rafId = requestAnimationFrame(step); };

  items.forEach((it) => {
    s.on(it.el, 'pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = it.el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      it.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      it.ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      wake();
    }, { passive: true });
    s.on(it.el, 'pointerleave', () => {
      it.tx = 0; it.ty = 0;
      wake();
    });
  });

  s.add(() => {
    if (rafId) cancelAnimationFrame(rafId);
    items.forEach((it) => {
      it.el.style.removeProperty('--mx');
      it.el.style.removeProperty('--my');
      it.el.style.removeProperty('--mag');
    });
  });
}

resetMsg();
resetSubs();
Kira.tilt(askKira, 0, 0);
resetReveals();

Proto.ready.then(() => {
  const s = Proto.scope();
  scenes.start(root, s);
  asks(root, s);
  startDock(s);
  if (Proto.rm) return;
  startMotion(s);
  startMsg(s);
  startSort(s);
  startRule(s);
  startSubs(s);
  startDepth(s);
  s.pauseWhenOffscreen($$('.hero, .pv-ring, .nf, .hl, [data-breathe]'));
  if (!supportsST) startFallbackReveals(s);
});
