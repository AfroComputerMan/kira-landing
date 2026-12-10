import { Proto, Kira } from './core.js';
import { scenes, asks } from './scenes/index.js';

const root = document.getElementById('orbit');
const $ = (s, r) => (r || root).querySelector(s);
const $$ = (s, r) => Array.from((r || root).querySelectorAll(s));

scenes.build(document);
Kira.mountAll(document);

const hero = $('.hero');
const main = $('.kira-main');
const supportsST = CSS.supports('animation-timeline: scroll()') && CSS.supports('animation-timeline: view()');
root.classList.toggle('no-st', !supportsST);

function watch(s, el, onChange) {
  let visible = true;
  const apply = () => {
    const off = !visible || document.hidden;
    el.classList.toggle('is-offscreen', off);
    if (onChange) onChange(off);
  };
  const io = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].intersectionRatio >= 0.1;
    apply();
  }, { threshold: [0, 0.1] });
  io.observe(el);
  s.on(document, 'visibilitychange', apply);
  s.add(() => { io.disconnect(); el.classList.remove('is-offscreen'); });
}

const lookAround = (s) => {
  Kira.look(main, -5, 0, 200);
  s.timeout(() => Kira.look(main, -2, 5, 200), 200);
  s.timeout(() => Kira.look(main, 0, 0, 200), 400);
};

function resetHero() {
  const k = main.__kira;
  Kira.breathe(main, false);
  Kira.eyes(main, 'open', 0);
  Kira.look(main, 0, 0, 0);
  Kira.tilt(main, 0, 0);
  k.hop.getAnimations().forEach((a) => a.cancel());
  if (k.burst) k.burst.replaceChildren();
  hero.classList.remove('live');
  hero.style.removeProperty('--hp');
}

function startHero(s) {
  const k = main.__kira;
  void hero.offsetWidth;
  hero.classList.add('live');
  s.add(() => hero.classList.remove('live'));

  s.timeout(() => Kira.breathe(main, true), 1100);
  const hopFrames = Kira.hopFrames(48, { total: 760 }).map((f) => (f.easing === Proto.EASE.fall ? { ...f, easing: 'cubic-bezier(0.32,0,0.67,0)' } : f));
  s.timeout(() => s.anim(Proto.animate(k.hop, hopFrames, { duration: 760 })), 1300);
  s.timeout(() => Kira.burst(main, { scale: 2, cy: 'calc(33.1% - 32px)' }), 1540);
  s.add(Kira.startBlink(main, { first: 2600 }));

  const sine = Proto.EASE.sine;
  const tilt = Proto.animate(k.tilt, [
    { transform: 'rotate(0deg)', easing: sine },
    { transform: 'rotate(-6deg)', offset: 0.25, easing: sine },
    { transform: 'rotate(0deg)', offset: 0.5, easing: sine },
    { transform: 'rotate(6deg)', offset: 0.75, easing: sine },
    { transform: 'rotate(0deg)' },
  ], { duration: 12000, delay: 2100, iterations: Infinity });
  s.anim(tilt);

  s.timeout(() => {
    lookAround(s);
    s.interval(() => { if (!hero.classList.contains('is-offscreen') && !hero.dataset.hover) lookAround(s); }, 10000);
  }, 5000);

  watch(s, hero, (off) => { if (off) tilt.pause(); else tilt.play(); });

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

const pvTrack = $('[data-pv-pin]');
const pvPin = $('.pv-pin', pvTrack);
const pv = $('.pv', pvTrack);
const pvStage = $('.pv-stage-col', pvTrack);
const pvRing = $('.pv-ring', pvTrack);
const pvItems = $$('.pv-i', pvTrack);
const pvDots = $$('.pv-dot-pip', pvTrack);
function resetPv() {
  pv.classList.remove('is-done');
  pvRing.classList.remove('is-pick');
  pvItems.forEach((el) => el.classList.remove('on'));
  pvStage.setAttribute('data-i', '0');
  pvRing.setAttribute('data-i', '0');
  pvRing.style.setProperty('--i', 0);
  pvTrack.style.removeProperty('--p');
}
function startPv(s) {
  let picked = -1;
  let done = false;
  const setActive = (idx, pick) => {
    pvStage.setAttribute('data-i', String(idx));
    pvRing.setAttribute('data-i', String(idx));
    pvRing.style.setProperty('--i', idx);
    pvRing.classList.toggle('is-pick', Boolean(pick));
    pvItems.forEach((el, i) => el.classList.toggle('on', i === idx));
  };
  const metrics = () => {
    const r = pvTrack.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(pvPin).top) || 0;
    return { r, top, run: r.height - pvPin.offsetHeight };
  };
  const scrollToIdx = (i) => {
    const { r, top, run } = metrics();
    if (run <= 0) return;
    const targetP = 0.06 + (i / 4) * 0.68;
    window.scrollTo({ top: window.scrollY + r.top - top + targetP * run, behavior: 'smooth' });
  };
  const update = () => {
    const { r, top, run } = metrics();
    const p = Math.min(1, Math.max(0, run > 0 ? (top - r.top) / run : 0));
    pvTrack.style.setProperty('--p', p.toFixed(4));
    done = p >= 0.84;
    pv.classList.toggle('is-done', done);
    if (!done) picked = -1;
    if (picked < 0) {
      const pr = Math.min(1, Math.max(0, (p - 0.06) / 0.68));
      setActive(Math.min(4, Math.round(pr * 4)), false);
    }
  };
  pvItems.forEach((el, i) => {
    s.on(el, 'pointerenter', (e) => { if (done && e.pointerType === 'mouse') { picked = i; setActive(i, true); } });
    s.on(el, 'pointerleave', (e) => { if (done && e.pointerType === 'mouse') { picked = -1; setActive(4, false); } });
    s.on(el, 'click', () => { if (done) { picked = i; setActive(i, true); } });
  });
  $$('.pv-node', pvRing).forEach((n, i) => {
    s.on(n, 'click', () => { if (done) { picked = i; setActive(i, true); } else scrollToIdx(i); });
  });
  pvDots.forEach((d, i) => {
    s.on(d, 'click', () => scrollToIdx(i));
  });
  s.onScroll(update);
  update();
}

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

const joinKira = $('.join-kira');
function resetJoin() {
  Kira.eyes(joinKira, Proto.rm ? 'wink-left' : 'open', 0);
}
function startJoin(s) {
  s.io($('.join-card'), () => {
    s.timeout(() => {
      s.anim(Kira.hop(joinKira, { height: 36 }));
      Kira.burst(joinKira, { scale: 1.6, cy: 'calc(33.1% - 24px)' });
    }, 300);
    s.timeout(() => Kira.eyes(joinKira, 'wink-left', 120), 1100);
    s.timeout(() => Kira.eyes(joinKira, 'open', 120), 1100 + 1800);
  }, { threshold: 0.3 });
  s.add(Kira.startBlink(joinKira, { first: 3500 }));
  watch(s, $('.join-kira-w'));
}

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
  const map = { privacy: 'privacy', problem: 'problem', phone: 'phone', sorting: 'sorting', intelligence: 'sorting', afford: 'afford', today: 'afford', faq: 'faq' };
  const secs = Object.keys(map).map((id) => [document.getElementById(id), map[id]]).filter((p) => p[0]);
  let active = '', shown = false;
  dock.inert = true;

  const setShow = (on) => {
    if (on === shown) return;
    shown = on;
    dock.classList.toggle('is-on', on);
    dock.setAttribute('aria-hidden', on ? 'false' : 'true');
    dock.inert = !on;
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
    [hero, main],
    [$('.msg'), msgKira],
    [$('.p3-scene'), null],
    [$('.intel-stage'), ruleKira],
    [$('.calc-stage'), askKira],
    [pvRing, null],
    [$('.join-wrap'), joinKira],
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
      if (it.el === hero) hero.dataset.hover = '1';
      wake();
    }, { passive: true });
    s.on(it.el, 'pointerleave', () => {
      it.tx = 0; it.ty = 0;
      if (it.el === hero) delete hero.dataset.hover;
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
    delete hero.dataset.hover;
  });
}

resetHero();
resetMsg();
resetSubs();
resetPv();
Kira.tilt(askKira, 0, 0);
resetReveals();
resetJoin();

Proto.ready.then(() => {
  const s = Proto.scope();
  scenes.start(root, s);
  asks(root, s);
  startDock(s);
  if (Proto.rm) return;
  startHero(s);
  startMsg(s);
  startSort(s);
  startRule(s);
  startSubs(s);
  startPv(s);
  startJoin(s);
  startDepth(s);
  s.pauseWhenOffscreen($$('.nf, .hl, [data-breathe]'));
  if (!supportsST) startFallbackReveals(s);
});
