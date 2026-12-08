import { Proto, Kira } from './core.js';
import { scenes, asks } from './scenes/index.js';

const root = document.getElementById('orbit');
const $ = (s, r) => (r || root).querySelector(s);
const $$ = (s, r) => Array.from((r || root).querySelectorAll(s));

scenes.build(document);
Kira.mountAll(document);

const hero = $('.hero');
const main = $('.kira-main');
const HERO_C = [720, 895];
const supportsST = CSS.supports('animation-timeline: scroll()') && CSS.supports('animation-timeline: view()');

const f1 = (n) => n.toFixed(1);
function ellipsePoint(c, rx, ry, phi) {
  const a = (phi * Math.PI) / 180;
  return [c[0] + rx * Math.cos(a), c[1] - ry * Math.sin(a)];
}
function orbitPath(c, rx, ry, phi, delta, dir) {
  const a = ellipsePoint(c, rx, ry, phi - delta);
  const b = ellipsePoint(c, rx, ry, phi + delta);
  return dir === 'cw'
    ? `M ${f1(b[0])} ${f1(b[1])} A ${rx} ${ry} 0 0 1 ${f1(a[0])} ${f1(a[1])}`
    : `M ${f1(a[0])} ${f1(a[1])} A ${rx} ${ry} 0 0 0 ${f1(b[0])} ${f1(b[1])}`;
}
function flightPath(rx, ry, phi, side) {
  const rest = ellipsePoint(HERO_C, rx, ry, phi);
  const from = ellipsePoint(HERO_C, rx, ry, phi + (side === 'r' ? 16 : -16));
  return `M ${f1(from[0] - rest[0])} ${f1(from[1] - rest[1])} A ${rx} ${ry} 0 0 ${side === 'r' ? 1 : 0} 0 0`;
}
$$('.chip').forEach((el, i) => {
  const d = el.dataset;
  const rx = +d.rx, ry = +d.ry, phi = +d.phi;
  el.style.setProperty('--orbit', `path("${orbitPath(HERO_C, rx, ry, phi, +d.d, d.dir)}")`);
  el.style.setProperty('--T', `${d.t}s`);
  el.style.setProperty('--i', i);
  const fly = $('.chip-fly', el);
  fly.style.setProperty('--fly', `path("${flightPath(rx, ry, phi, d.side)}")`);
  fly.style.setProperty('--fd', `${d.fly}ms`);
});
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
  hero.style.removeProperty('--p');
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
    s.interval(() => { if (!hero.classList.contains('is-offscreen')) lookAround(s); }, 10000);
  }, 5000);

  watch(s, hero, (off) => { if (off) tilt.pause(); else tilt.play(); });

  if (!supportsST) {
    s.onScroll((y) => hero.style.setProperty('--p', Math.min(1, Math.max(0, y / 900))));
  }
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

const msgKira = $('.kira-sq');
const askRows = $$('.hs-row[data-q]');
function resetMsg() {
  Kira.tilt(msgKira, 0, 0);
  Kira.eyes(msgKira, Proto.rm ? 'squint' : 'open', 0);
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

const pv = $('.pv');
const pvItems = $$('.pv-i');
const pvRing = $('.pv-ring');
function resetPv() {
  pv.classList.remove('live');
  pvItems.forEach((el) => el.classList.remove('on'));
  pvRing.removeAttribute('data-i');
  pvRing.style.setProperty('--i', 0);
}
function startPv(s) {
  pv.classList.add('live');
  const update = () => {
    const mid = window.innerHeight * 0.5;
    let best = 0, bd = Infinity;
    pvItems.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bd) { bd = d; best = i; }
    });
    pvItems.forEach((el, i) => el.classList.toggle('on', i === best));
    pvRing.setAttribute('data-i', String(best));
    pvRing.style.setProperty('--i', best);
  };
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
  if (Proto.rm) return;
  startHero(s);
  startMsg(s);
  startRule(s);
  startSubs(s);
  startPv(s);
  startJoin(s);
  s.pauseWhenOffscreen($$('.nf, .hl, [data-breathe]'));
  if (!supportsST) startFallbackReveals(s);
});
