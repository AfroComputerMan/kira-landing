import { Proto, Kira } from './core.js';
import { scenes, asks } from './scenes/index.js';

const root = document.getElementById('storybook');
const $ = (sel, r) => (r || root).querySelector(sel);
const $$ = (sel, r) => Array.from((r || root).querySelectorAll(sel));

scenes.build(document);
Kira.mountAll(document);

const EASE = Proto.EASE;
const stage = $('.stage');
const rig = $('#kira-rig');
const mobileQuery = matchMedia('(max-width: 899.98px)');

const POSE = {
  hero: { eyes: 'squint', look: [0, 0], carry: '', dwell: 2400, k: 520 },
  problem: { eyes: 'open', look: [5, 0], carry: 'q', dwell: 1800, k: 360 },
  after: { eyes: 'open', look: [0, 0], carry: '', dwell: 1600, k: 340 },
  who: { eyes: 'wink-left', look: [2, 5], carry: 'glasses', dwell: 1800, k: 320 },
  sort: { eyes: 'open', look: [-3, 5], carry: '', dwell: 1800, k: 320 },
  subs: { eyes: 'open', look: [5, 0], carry: '', dwell: 2000, k: 320 },
  intel: { eyes: 'open', look: [5, 0], carry: 'hat', dwell: 2000, k: 300 },
  afford: { eyes: 'open', look: [5, 0], carry: '', dwell: 1500, k: 380 },
  today: { eyes: 'open', look: [-5, 0], carry: '', dwell: 1800, k: 300 },
  priv0: { eyes: 'squint', look: [0, 0], carry: 'scarf', dwell: 600, k: 340 },
  priv1: { eyes: 'squint', look: [0, 0], carry: '', dwell: 300, k: 300 },
  priv2: { eyes: 'open', look: [5, 0], carry: '', dwell: 300, k: 300 },
  priv3: { eyes: 'open', look: [-5, 0], carry: '', dwell: 300, k: 300 },
  priv4: { eyes: 'open', look: [5, 0], carry: '', dwell: 300, k: 300 },
  priv5: { eyes: 'squint', look: [0, 0], carry: '', dwell: 300, k: 300 },
  faq: { eyes: 'squint', look: [0, 0], carry: '', dwell: 1000, k: 340 },
  join: { eyes: 'squint', look: [0, 0], carry: 'cap', dwell: 0, k: 480 }
};
const PROP_ORIGIN = { q: '81% 8%', glasses: '50% 33%', scarf: '50% 60%', hat: '54% 15%', cap: '55% 12%' };

const secs = $$('.sec[data-stop]');
const pages = $$('.sec');
const STOPS = secs.map((el) => Object.assign({ key: el.dataset.stop }, POSE[el.dataset.stop]));
const IDX = {};
STOPS.forEach((st, i) => { IDX[st.key] = i; });
const stills = secs.map((el) => $('.kira-still', el));
const kiras = [...stills, rig];

kiras.forEach((k) => {
  Kira.mount(k);
  $$(':scope > .prop', k).forEach((p) => k.__kira.breathe.appendChild(p));
});
rig.__kira.tilt.id = 'kira-tilt';
rig.__kira.hop.id = 'kira-hop';
rig.__kira.breathe.id = 'kira-breathe';

let s = null;
let live = false;
let at = 0;
let landedAt = 0;
let landTok = 0;
let flight = null;
let mobile = false;
let resizeTimer = 0;
let lastW = 0;
let ro = null;
const ratio = new Array(stills.length).fill(0);
const timers = new Set();
const rafs = new Set();
let stopBlink = null;
let afReacted = null;
let cueObs = null;
let askN = 0;

function later(fn, ms) {
  const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
  timers.add(id);
  return id;
}
function clearLater(id) { clearTimeout(id); timers.delete(id); }
function clearAllTimers() {
  timers.forEach((id) => clearTimeout(id));
  timers.clear();
  rafs.forEach((id) => cancelAnimationFrame(id));
  rafs.clear();
}
function play(el, frames, opts) {
  if (!el) return Proto.DONE;
  return el.animate(frames, Object.assign({ fill: 'none' }, opts));
}
function pop(el) {
  el.classList.remove('is-popping');
  void el.offsetWidth;
  el.classList.add('is-popping');
}
function readP(sc) { return parseFloat(sc.style.getPropertyValue('--p')) || 0; }

function fit() {
  mobile = mobileQuery.matches;
  const w = root.clientWidth || innerWidth;
  root.style.setProperty('--s', mobile ? 1 : Math.min(1, w / 1440).toFixed(5));
  if (!mobile) {
    root.style.setProperty('--H', stage.offsetHeight + 'px');
    return;
  }
  $$('.sk').forEach((el) => {
    const cap = /\bsk-(hero|phone|join)\b/.test(el.className) ? 1 : /\bsk-(priv0|p\d)\b/.test(el.className) ? 0.6 : 0.8;
    const m = Math.min(cap, (w - 32) / parseFloat(el.style.getPropertyValue('--dw'))).toFixed(4);
    el.style.setProperty('--m', m);
  });
}
function stageScale() {
  return stage.offsetWidth ? stage.getBoundingClientRect().width / stage.offsetWidth : 1;
}
function centre(el) {
  const r = el.getBoundingClientRect(), b = stage.getBoundingClientRect(), sc = stageScale();
  return { x: (r.left + r.width / 2 - b.left) / sc, y: (r.top + r.height / 2 - b.top) / sc };
}
function segment(k) {
  const a = centre(stills[k - 1]), b = centre(stills[k]);
  const c1 = { x: a.x, y: a.y - 100 }, c2 = { x: b.x, y: b.y - 160 };
  const r = (v) => Math.round(v * 10) / 10;
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  return {
    d: 'M ' + r(a.x) + ' ' + r(a.y) + ' C ' + r(c1.x) + ' ' + r(c1.y) + ', ' + r(c2.x) + ' ' + r(c2.y) + ', ' + r(b.x) + ' ' + r(b.y),
    T: Math.min(1300, Math.max(760, Math.round(640 + dist * 0.5)))
  };
}

function syncRig(i) {
  const st = STOPS[i];
  rig.dataset.carry = st.carry;
  Kira.eyes(rig, st.eyes, 0);
  Kira.look(rig, st.look[0], st.look[1], 0);
  Kira.tilt(rig, 0, 0);
  rig.__kira.hop.getAnimations().forEach((a) => a.cancel());
  Kira.breathe(rig, false);
}
function stillOut(i) {
  const el = stills[i];
  el.classList.remove('is-here');
  Kira.breathe(el, false);
}
function dropCues() {
  if (cueObs) { cueObs.disconnect(); cueObs = null; }
}
function leave(i) {
  landTok++;
  if (stopBlink) { stopBlink(); stopBlink = null; }
  dropCues();
  stillOut(i);
}
function squashFrames(T, total) {
  const f = (ms) => ms / total;
  return [
    { offset: 0, transform: 'scaleY(1)', easing: EASE.std },
    { offset: f(80), transform: 'scaleY(.92)', easing: EASE.std },
    { offset: f(80 + 0.32 * T), transform: 'scaleY(1.06)', easing: EASE.fall },
    { offset: f(80 + T), transform: 'scaleY(1)', easing: EASE.std },
    { offset: f(160 + T), transform: 'scaleY(.92)', easing: EASE.std },
    { offset: 1, transform: 'scaleY(1)' }
  ];
}
function travelFrames(fwd, T, total) {
  const a = fwd ? '0%' : '100%', b = fwd ? '100%' : '0%';
  return [
    { offset: 0, offsetDistance: a },
    { offset: 80 / total, offsetDistance: a, easing: EASE.travel },
    { offset: (80 + T) / total, offsetDistance: b },
    { offset: 1, offsetDistance: b }
  ];
}
let held = [];
function dropHeld() {
  held.forEach((a) => a.cancel());
  held = [];
}
function endFlight() {
  dropHeld();
  if (!flight) return;
  flight.anims.forEach((a) => a.cancel());
  clearLater(flight.timer);
  flight = null;
  rig.style.willChange = '';
  rig.classList.remove('is-flying');
}

function fly(from, to) {
  const fwd = to > from;
  const k = fwd ? to : from;
  const { d, T } = segment(k);
  const total = T + 280;
  dropHeld();
  syncRig(from);
  rig.style.offsetPath = 'path("' + d + '")';
  leave(from);
  rig.style.willChange = 'transform';
  rig.classList.add('is-flying');
  const travel = rig.animate(travelFrames(fwd, T, total), { duration: total, easing: 'linear', fill: 'forwards' });
  const squash = rig.__kira.hop.animate(squashFrames(T, total), { duration: total });
  flight = { from, to, anims: [travel, squash], timer: later(() => land(to), 80 + T) };
}
function interrupt(target, dir) {
  const prev = target - dir;
  const k = dir > 0 ? target : target + 1;
  const wasFlying = !!flight;
  const resting = at;
  endFlight();
  if (!wasFlying) leave(resting);
  stills.forEach((el, i) => { if (i !== target) stillOut(i); });
  syncRig(prev);
  rig.style.offsetPath = 'path("' + segment(k).d + '")';
  const dur = 520;
  const total = dur + 200;
  const a = dir > 0 ? '60%' : '40%', b = dir > 0 ? '100%' : '0%';
  rig.style.willChange = 'transform';
  rig.classList.add('is-flying');
  const travel = rig.animate([
    { offset: 0, offsetDistance: a, easing: EASE.travel },
    { offset: dur / total, offsetDistance: b },
    { offset: 1, offsetDistance: b }
  ], { duration: total, easing: 'linear', fill: 'forwards' });
  const squash = rig.__kira.hop.animate([
    { offset: 0, transform: 'scaleY(1.04)', easing: EASE.fall },
    { offset: dur / total, transform: 'scaleY(1)', easing: EASE.std },
    { offset: (dur + 80) / total, transform: 'scaleY(.92)', easing: EASE.std },
    { offset: 1, transform: 'scaleY(1)' }
  ], { duration: total });
  flight = { from: prev, to: target, anims: [travel, squash], timer: later(() => land(target), dur) };
}
function land(to) {
  const anims = flight ? flight.anims : [];
  clearLater(flight && flight.timer);
  flight = null;
  held = anims;
  rig.style.willChange = '';
  rig.classList.remove('is-flying');
  later(dropHeld, 360);
  at = to;
  landedAt = performance.now();
  stills[to].classList.add('is-here');
  secs[to].classList.add('seen', 'landed');
  arrive(to);
  pumpSoon();
}

function stillGap(i) {
  const r = stills[i].getBoundingClientRect();
  return Math.abs(r.top + r.height / 2 - innerHeight * 0.5);
}
function wantStop() {
  let best = -1, bd = Infinity;
  ratio.forEach((v, i) => {
    if (v < 0.5) return;
    const d = stillGap(i);
    if (d < bd) { bd = d; best = i; }
  });
  const cur = flight ? flight.to : at;
  if (best >= 0 && best !== cur && ratio[cur] >= 0.5 && stillGap(cur) - bd < 70) return cur;
  return best;
}
let pumpQueued = false;
function pumpSoon() {
  if (pumpQueued) return;
  pumpQueued = true;
  const id = requestAnimationFrame(() => { rafs.delete(id); pumpQueued = false; pump(); });
  rafs.add(id);
}
function pump() {
  if (!live) return;
  const want = wantStop();
  if (want < 0) return;
  const cur = flight ? flight.to : at;
  if (want === cur) return;
  const dir = want > cur ? 1 : -1;
  if (Math.abs(want - cur) >= 2) { interrupt(want, dir); return; }
  if (flight) return;
  const hold = Math.min(STOPS[cur].dwell, 900);
  const wait = landedAt + hold - performance.now();
  if (wait > 0) { later(pumpSoon, wait + 16); return; }
  fly(cur, want);
}

function resetStill(i) {
  const el = stills[i], st = STOPS[i], k = el.__kira;
  [k.hop, k.nod, k.tilt].forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
  Kira.tilt(el, 0, 0);
  const arrivalEyes = st.eyes === 'wink-left' ? 'open' : st.eyes;
  Kira.eyes(el, arrivalEyes, 0);
  Kira.look(el, st.look[0], st.look[1], 0);
}
function popProp(i, sel, delay, frames) {
  const p = $(sel, stills[i]);
  if (!p) return;
  p.style.transformOrigin = PROP_ORIGIN[sel.replace('.prop-', '')];
  p.style.willChange = 'transform, opacity';
  play(p, frames, { duration: 320, delay, easing: EASE.emph, fill: 'backwards' }).finished.then(() => { p.style.willChange = ''; }, () => {});
}
const scaleIn = [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }];
const slideIn = (x, y) => [{ opacity: 0, transform: 'translate(' + x + 'px,' + y + 'px)' }, { opacity: 1, transform: 'none' }];

function runCues(sc, tok, list) {
  dropCues();
  const run = () => {
    if (tok !== landTok || !live) return;
    const p = readP(sc);
    list.forEach((c) => { if (!c.done && p >= c.p) { c.done = true; c.fn(); } });
  };
  cueObs = new MutationObserver(run);
  cueObs.observe(sc, { attributes: true, attributeFilter: ['style'] });
  run();
}

function arrive(i) {
  const tok = ++landTok;
  const el = stills[i];
  const st = STOPS[i];
  const k = st.k;
  const h10 = Math.round(10 * k / 180);
  const cheer = Math.round(0.13 * k);
  const at_ = (ms, fn) => later(() => { if (tok === landTok && live) fn(); }, ms);
  const react = (h, ms) => at_(ms, () => Kira.hop(el, { height: h }));
  const nod = (ms) => at_(ms, () => Kira.nod(el));
  const tilt = (deg, ms) => at_(ms, () => Kira.tilt(el, deg, 200));
  const look = (x, y, ms) => at_(ms, () => Kira.look(el, x, y, 200));
  const eyes = (state, ms) => at_(ms, () => Kira.eyes(el, state, 120));
  const startBlink = (ms) => at_(ms, () => { stopBlink = Kira.startBlink(el, { first: 600 + Math.random() * 2000 }); });
  const sc = $('.sx', secs[i]);
  const cues = (list) => runCues(sc, tok, list);
  resetStill(i);
  Kira.breathe(el, true);

  switch (st.key) {
    case 'hero':
      heroRevisit(el, at_);
      break;
    case 'problem':
      react(h10, 200);
      popProp(i, '.prop-q', 320, scaleIn);
      nod(480);
      startBlink(1900);
      break;
    case 'after':
      react(h10, 200);
      tilt(-4, 400);
      nod(480);
      tilt(0, 1400);
      eyes('squint', 1400);
      break;
    case 'who':
      react(h10, 200);
      popProp(i, '.prop-glasses', 320, scaleIn);
      look(2, 5, 200);
      tilt(6, 300);
      nod(480);
      cues([
        { p: 0.18, fn: () => { Kira.eyes(el, 'wink-left', 100); Kira.nod(el); } },
        { p: 0.84, fn: () => { Kira.eyes(el, 'open', 120); Kira.tilt(el, -6, 200); Kira.nod(el); } }
      ]);
      break;
    case 'sort':
      react(h10, 200);
      tilt(-6, 300);
      nod(480);
      cues([
        { p: 0.88, fn: () => { Kira.tilt(el, 0, 200); Kira.eyes(el, 'squint', 120); Kira.hop(el, { height: h10 }); } }
      ]);
      break;
    case 'subs':
      react(h10, 200);
      tilt(6, 300);
      nod(480);
      cues([
        { p: 0.72, fn: () => { Kira.tilt(el, -6, 200); Kira.nod(el); } }
      ]);
      break;
    case 'intel':
      react(h10, 200);
      popProp(i, '.prop-hat', 200, [{ opacity: 0, transform: 'translateY(-70px) rotate(-20deg)' }, { opacity: 1, transform: 'none' }]);
      tilt(5, 300);
      nod(480);
      cues([
        { p: 0.93, fn: () => {
          Kira.tilt(el, 0, 200);
          Kira.eyes(el, 'squint', 120);
          Kira.look(el, 0, 0, 200);
          Kira.hop(el, { height: cheer });
          later(() => { if (tok === landTok && live) Kira.burst(el, { scale: k / 180 }); }, 240);
        } }
      ]);
      break;
    case 'afford':
      react(h10, 200);
      nod(480);
      at_(900, () => afReact(true));
      startBlink(2200);
      break;
    case 'today':
      react(h10, 200);
      tilt(-6, 300);
      nod(480);
      cues([
        { p: 0.64, fn: () => Kira.nod(el) },
        { p: 0.8, fn: () => { Kira.hop(el, { height: h10 }); Kira.nod(el); } }
      ]);
      break;
    case 'priv0':
      popProp(i, '.prop-scarf', 200, slideIn(-30, 0));
      nod(480);
      break;
    case 'priv2':
      look(-5, 0, 200);
      look(5, 0, 1400);
      nod(480);
      break;
    case 'priv3':
      look(2, 5, 200);
      look(-5, 0, 1400);
      nod(480);
      break;
    case 'join':
      popProp(i, '.prop-cap', 200, slideIn(0, -50));
      nod(480);
      break;
    default:
      nod(480);
  }
}

function heroRevisit(el, at_) {
  const k = STOPS[0].k;
  at_(200, () => Kira.hop(el, { height: Math.round(0.13 * k) }));
  at_(440, () => Kira.burst(el, { scale: k / 180 }));
}
function heroLoad() {
  const tok = ++landTok;
  const el = stills[0];
  const k = STOPS[0].k;
  const at_ = (ms, fn) => later(() => { if (tok === landTok && live) fn(); }, ms);
  const hop = el.__kira.hop;
  resetStill(0);
  el.classList.add('is-here');
  secs[0].classList.add('seen');
  Kira.breathe(el, true);
  play(hop, [{ transform: 'translateY(140px)' }, { transform: 'translateY(0)' }], { duration: 320, easing: EASE.emph, fill: 'backwards' });
  play(hop, [{ opacity: 0 }, { opacity: 1 }], { duration: 120, fill: 'backwards' });
  at_(320, () => { Kira.landing(el); secs[0].classList.add('landed'); });
  at_(640, () => { Kira.nod(el); Kira.look(el, -2, 5, 200); Kira.tilt(el, -6, 200); });
  at_(1140, () => {
    Kira.look(el, 0, 0, 200);
    Kira.tilt(el, 0, 200);
    Kira.hop(el, { height: Math.round(0.13 * k) });
  });
  at_(1380, () => Kira.burst(el, { scale: k / 180 }));
  landedAt = performance.now();
  at = 0;
}

function resetAll() {
  clearAllTimers();
  endFlight();
  dropCues();
  if (stopBlink) { stopBlink(); stopBlink = null; }
  landTok++;
  askN = 0;
  root.classList.remove('live', 'e-boot');
  pages.forEach((n) => n.classList.remove('seen', 'landed'));
  $$('.is-popping').forEach((n) => n.classList.remove('is-popping'));
  root.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  stills.forEach((el, i) => {
    el.classList.remove('is-here');
    Kira.breathe(el, false);
    resetStill(i);
    $$(':scope .prop', el).forEach((p) => { p.style.transformOrigin = ''; });
  });
  rig.classList.remove('is-flying');
  rig.style.offsetPath = '';
  rig.style.willChange = '';
  ratio.fill(0);
  at = 0;
}

function settle() {
  endFlight();
  const to = at;
  stills.forEach((el, i) => { if (i !== to) stillOut(i); });
  stills[to].classList.add('is-here');
  Kira.breathe(stills[to], true);
}
function onResize() {
  fit();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (!live || root.clientWidth === lastW) return;
    lastW = root.clientWidth;
    settle();
    pumpSoon();
  }, 150);
}

function observe() {
  const thresholds = Array.from({ length: 21 }, (_, i) => i / 20);
  const idx = new Map(stills.map((el, i) => [el, i]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { ratio[idx.get(e.target)] = e.isIntersecting ? e.intersectionRatio : 0; });
    pumpSoon();
  }, { threshold: thresholds });
  stills.forEach((el) => io.observe(el));
  s.add(() => io.disconnect());
  s.on(window, 'scroll', pumpSoon, { passive: true });

  const seenIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('seen');
      seenIO.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
  pages.forEach((el) => seenIO.observe(el));
  s.add(() => seenIO.disconnect());
}

function restPose() {
  stills.forEach((el, i) => {
    const st = STOPS[i];
    Kira.eyes(el, st.eyes, 0);
    Kira.look(el, st.look[0], st.look[1], 0);
  });
  afPaint();
}

function afState() {
  const r = $('[data-af-result]');
  return r ? r.getAttribute('data-state') : 'idle';
}
const AF_STOP = IDX.afford;
function afPaint() {
  const st = afState();
  $$('.ask-line').forEach((p) => { p.hidden = p.dataset.for !== st; });
  if (!live) {
    const el = stills[AF_STOP];
    Kira.eyes(el, st === 'yes' ? 'squint' : 'open', 0);
    Kira.look(el, st === 'no' ? -4 : 5, 0, 0);
    Kira.tilt(el, st === 'no' ? -4 : 0, 0);
  }
}
function afReact(force) {
  const st = afState();
  afPaint();
  if (!live) return;
  const el = stills[AF_STOP];
  const here = at === AF_STOP && !flight;
  if (!here) { afReacted = null; return; }
  if (!force && st === afReacted) return;
  afReacted = st;
  const k = STOPS[AF_STOP].k;
  if (st === 'yes') {
    Kira.eyes(el, 'squint', 120);
    Kira.look(el, 0, 0, 200);
    Kira.tilt(el, 0, 200);
    Kira.hop(el, { height: Math.round(0.13 * k) });
    later(() => { if (afState() === 'yes' && at === AF_STOP) Kira.burst(el, { scale: k / 180 }); }, 240);
  } else if (st === 'no') {
    Kira.eyes(el, 'open', 120);
    Kira.look(el, -4, 0, 200);
    Kira.tilt(el, -5, 200);
  } else {
    Kira.eyes(el, 'open', 120);
    Kira.look(el, 5, 0, 200);
    Kira.tilt(el, 0, 200);
  }
}

function hereAt(key) { return live && !flight && at === IDX[key]; }

function watchAsks() {
  const rows = $$('.hs-row[data-q]');
  const mo = new MutationObserver((recs) => {
    recs.forEach((r) => {
      const was = (r.oldValue || '').split(' ').includes('is-asked');
      if (was || !r.target.classList.contains('is-asked') || !hereAt('problem')) return;
      const el = stills[IDX.problem];
      const q = $('.prop-q', el);
      askN++;
      Kira.tilt(el, askN % 2 ? 6 : -6, 200);
      Kira.nod(el);
      if (q) play(q, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)', offset: 0.5 }, { transform: 'scale(1)' }], { duration: 120, easing: EASE.std });
    });
  });
  rows.forEach((r) => mo.observe(r, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }));
  s.add(() => mo.disconnect());
}

function watchSubs() {
  const sc = $('.sx[data-scene="subs"]');
  const mo = new MutationObserver(() => {
    if (!hereAt('subs')) return;
    const el = stills[IDX.subs];
    const k = STOPS[IDX.subs].k;
    const ans = sc.getAttribute('data-ans');
    if (ans === 'yes') {
      Kira.eyes(el, 'squint', 120);
      Kira.look(el, 0, 0, 200);
      Kira.tilt(el, 0, 200);
      Kira.hop(el, { height: Math.round(0.13 * k) });
      later(() => { if (sc.getAttribute('data-ans') === 'yes' && hereAt('subs')) Kira.burst(el, { scale: k / 180 }); }, 240);
    } else if (ans === 'no') {
      Kira.eyes(el, 'open', 120);
      Kira.look(el, 5, 0, 200);
      Kira.tilt(el, -4, 200);
    } else {
      Kira.eyes(el, 'open', 120);
      Kira.look(el, 5, 0, 200);
      Kira.tilt(el, -6, 200);
    }
  });
  mo.observe(sc, { attributes: true, attributeFilter: ['data-ans'] });
  s.add(() => mo.disconnect());
}

function activate() {
  if (s) s.dispose();
  s = Proto.scope();
  resetAll();
  fit();
  lastW = root.clientWidth;
  live = !Proto.rm;
  if (Proto.rm) {
    rig.remove();
    restPose();
  } else {
    if (!rig.isConnected) stage.appendChild(rig);
    root.classList.add('live', 'e-boot');
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('e-boot')));
    s.pauseWhenOffscreen($$('.sec'), 0.05);
    observe();
    heroLoad();
    afPaint();
  }
  scenes.start(root, s);
  asks(root, s);
  if (live) { watchAsks(); watchSubs(); }
  if (typeof ResizeObserver === 'function') {
    ro = new ResizeObserver(onResize);
    ro.observe(root);
    s.add(() => ro.disconnect());
  } else {
    s.on(window, 'resize', onResize);
  }
  s.add(() => { live = false; clearTimeout(resizeTimer); clearAllTimers(); dropCues(); });
}

const calc = $('[data-af-root]');
Proto.mountAfford(calc);
new MutationObserver(() => {
  const r = $('[data-af-result]');
  pop(r);
  afReact(false);
}).observe($('[data-af-result]'), { attributes: true, attributeFilter: ['data-state'] });

$$('.qa button').forEach((b) => {
  b.addEventListener('click', () => {
    const item = b.closest('.qa');
    const opening = !item.classList.contains('open');
    $$('.qa.open').forEach((q) => { q.classList.remove('open'); $('button', q).setAttribute('aria-expanded', 'false'); });
    if (opening) { item.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
  });
});

root.addEventListener('click', (ev) => {
  const b = ev.target.closest('.sx-add');
  if (!b || !hereAt('today')) return;
  const el = stills[IDX.today];
  Kira.nod(el);
  if (b.classList.contains('is-added')) Kira.hop(el, { height: Math.round(10 * STOPS[IDX.today].k / 180) });
});

Proto.ready.then(activate);
