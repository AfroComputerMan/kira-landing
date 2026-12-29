import { AF_EVERYDAY, afNum, afford, rm } from '../lib/afford.ts';

var NS = 'http://www.w3.org/2000/svg';
var RM = document.documentElement.classList.contains('rm');
var T = { fast: 120, std: 200, emph: 320 };
var EASE = {
  std: 'cubic-bezier(0.215,0.61,0.355,1)',
  emph: 'cubic-bezier(0.23,1,0.32,1)',
  sine: 'cubic-bezier(0.37,0,0.63,1)',
  fall: 'cubic-bezier(0.55,0.055,0.675,0.19)',
  travel: 'cubic-bezier(0.45,0.05,0.25,1)',
  linear: 'linear'
};
var DONE = { finished: Promise.resolve(), cancel: function () {}, finish: function () {}, commitStyles: function () {}, playState: 'finished' };

function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function animate(el, frames, opts) {
  if (RM || !el) return DONE;
  return el.animate(frames, Object.assign({ fill: 'none' }, opts));
}
function list(t) { return !t ? [] : t.nodeType ? [t] : Array.prototype.slice.call(t); }

function scope() {
  var dis = [];
  var api = {
    io: function (target, cb, opts) {
      opts = opts || {};
      var once = opts.once !== false;
      var o = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { cb(e.target, e); if (once) o.unobserve(e.target); }
          else if (opts.onLeave) opts.onLeave(e.target, e);
        });
      }, { threshold: opts.threshold == null ? 0.2 : opts.threshold, rootMargin: opts.rootMargin || '0px' });
      list(target).forEach(function (t) { o.observe(t); });
      dis.push(function () { o.disconnect(); });
      return o;
    },
    timeout: function (fn, ms) { var id = setTimeout(fn, ms); dis.push(function () { clearTimeout(id); }); return id; },
    interval: function (fn, ms) { var id = setInterval(fn, ms); dis.push(function () { clearInterval(id); }); return id; },
    raf: function (fn) { var id = requestAnimationFrame(fn); dis.push(function () { cancelAnimationFrame(id); }); return id; },
    on: function (t, ev, fn, o) { t.addEventListener(ev, fn, o); dis.push(function () { t.removeEventListener(ev, fn, o); }); },
    onScroll: function (fn) {
      var ticking = false;
      function run() { ticking = false; fn(window.scrollY || window.pageYOffset || 0); }
      function h() { if (!ticking) { ticking = true; requestAnimationFrame(run); } }
      window.addEventListener('scroll', h, { passive: true });
      window.addEventListener('resize', h, { passive: true });
      dis.push(function () { window.removeEventListener('scroll', h); window.removeEventListener('resize', h); });
      run();
    },
    anim: function (a) { dis.push(function () { try { a.cancel(); } catch (e) {} }); return a; },
    add: function (fn) { if (typeof fn === 'function') dis.push(fn); return fn; },
    pauseWhenOffscreen: function (el, minRatio) {
      var min = minRatio == null ? 0.1 : minRatio;
      var seen = new Map();
      function apply(t) { t.classList.toggle('is-offscreen', document.hidden || !seen.get(t)); }
      var o = new IntersectionObserver(function (es) {
        es.forEach(function (e) { seen.set(e.target, e.isIntersecting && e.intersectionRatio >= min * 0.999); apply(e.target); });
      }, { threshold: [0, min] });
      list(el).forEach(function (t) { seen.set(t, false); o.observe(t); });
      function vis() { list(el).forEach(apply); }
      document.addEventListener('visibilitychange', vis);
      dis.push(function () { o.disconnect(); document.removeEventListener('visibilitychange', vis); list(el).forEach(function (t) { t.classList.remove('is-offscreen'); }); });
    },
    dispose: function () { while (dis.length) { try { dis.pop()(); } catch (e) { console.error(e); } } }
  };
  return api;
}

var STAR = 'M8 0C8.6 5.4 10.6 7.4 16 8C10.6 8.6 8.6 10.6 8 16C7.4 10.6 5.4 8.6 0 8C5.4 7.4 7.4 5.4 8 0Z';

function div(c) { var d = document.createElement('div'); d.className = c; return d; }

function mount(el) {
  if (el.__kira) return el;
  var tpl = document.getElementById('kira-template');
  var svg = tpl.content.firstElementChild.cloneNode(true);
  var tilt = div('k-tilt'), hop = div('k-hop'), nod = div('k-nod'), br = div('k-breathe');
  el.classList.add('kira');
  if (!el.hasAttribute('aria-hidden') && !el.hasAttribute('role')) { el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Kira the proboscis monkey'); }
  br.appendChild(svg); nod.appendChild(br); hop.appendChild(nod); tilt.appendChild(hop); el.appendChild(tilt);
  el.__kira = {
    tilt: tilt, hop: hop, nod: nod, breathe: br, svg: svg, burst: null,
    eyeL: svg.querySelector('.k-eye-left'), eyeR: svg.querySelector('.k-eye-right'),
    openL: svg.querySelector('.k-eye-left .kira-eye-open'), openR: svg.querySelector('.k-eye-right .kira-eye-open'),
    closedL: svg.querySelector('.k-eye-left .kira-eye-closed'), closedR: svg.querySelector('.k-eye-right .kira-eye-closed')
  };
  if (el.hasAttribute('data-breathe')) el.classList.add('is-breathing');
  eyes(el, el.getAttribute('data-eyes') || 'squint', 0);
  return el;
}
function mountAll(r) { list((r || document).querySelectorAll('[data-kira]')).forEach(mount); }

function eyes(el, state, ms) {
  mount(el);
  var k = el.__kira;
  var L, R;
  if (typeof state === 'string') {
    L = state === 'open' || state === 'wink-right';
    R = state === 'open' || state === 'wink-left';
    el.setAttribute('data-eyes', state);
  } else { L = !!state.left; R = !!state.right; el.setAttribute('data-eyes', 'custom'); }
  var d = RM ? 0 : (ms == null ? T.fast : ms);
  [[k.openL, k.closedL, L], [k.openR, k.closedR, R]].forEach(function (p) {
    p[0].style.transitionDuration = d + 'ms'; p[1].style.transitionDuration = d + 'ms';
    p[0].style.opacity = p[2] ? 1 : 0; p[1].style.opacity = p[2] ? 0 : 1;
  });
}
function look(el, x, y, ms) {
  mount(el);
  var k = el.__kira, d = RM ? 0 : (ms == null ? T.std : ms);
  [k.eyeL, k.eyeR].forEach(function (g) { g.style.transitionDuration = d + 'ms'; g.style.transform = 'translate(' + (x || 0) + 'px,' + (y || 0) + 'px)'; });
}
function tilt(el, deg, ms) {
  mount(el);
  var t = el.__kira.tilt;
  t.style.transitionDuration = (RM ? 0 : (ms == null ? T.std : ms)) + 'ms';
  t.style.transform = deg ? 'rotate(' + deg + 'deg)' : '';
}
function breathe(el, on) { mount(el); el.classList.toggle('is-breathing', on !== false); }

function blink(el) {
  if (RM) return DONE;
  var k = el.__kira; if (!k) return DONE;
  var st = el.getAttribute('data-eyes');
  var targets = [];
  if (st === 'open' || st === 'wink-left') targets.push(k.openR);
  if (st === 'open' || st === 'wink-right') targets.push(k.openL);
  if (st === 'custom') { if (k.openL.style.opacity === '1') targets.push(k.openL); if (k.openR.style.opacity === '1') targets.push(k.openR); }
  var last = DONE;
  targets.forEach(function (t) {
    last = t.animate([
      { transform: 'scaleY(1)', easing: 'steps(1,end)' },
      { transform: 'scaleY(.1)', easing: 'steps(1,end)', offset: 60 / 140 },
      { transform: 'scaleY(1)' }
    ], { duration: 140, fill: 'none' });
  });
  return last;
}
function startBlink(el, o) {
  o = o || {};
  if (RM) return function () {};
  var min = o.min || 3000, max = o.max || 6000, id = null, dead = false;
  function next(first) {
    id = setTimeout(function () {
      if (dead || !el.isConnected) return;
      if (el.getClientRects().length && !el.closest('.is-offscreen')) blink(el);
      next();
    }, first != null ? first : min + Math.random() * (max - min));
  }
  next(o.first);
  return function () { dead = true; clearTimeout(id); };
}

function hopFrames(h, o) {
  o = o || {};
  var total = o.total || 780, sq = o.squash || 0.92, st = o.stretch || 1.06;
  var f = function (ms) { return ms / total; };
  return [
    { offset: 0, transform: 'translateY(0) scaleY(1)', easing: EASE.std },
    { offset: f(80), transform: 'translateY(0) scaleY(' + sq + ')', easing: EASE.std },
    { offset: f(240), transform: 'translateY(' + (-h) + 'px) scaleY(' + st + ')', easing: EASE.fall },
    { offset: f(580), transform: 'translateY(0) scaleY(1)', easing: EASE.std },
    { offset: f(660), transform: 'translateY(0) scaleY(' + sq + ')', easing: EASE.std },
    { offset: 1, transform: 'translateY(0) scaleY(1)' }
  ];
}
function hop(el, o) {
  o = o || {};
  mount(el);
  var h = o.height == null ? Math.round(el.offsetWidth * 0.13) : o.height;
  var total = o.total || 780;
  return animate(el.__kira.hop, hopFrames(h, { total: total }), { duration: total });
}
function landing(el) {
  mount(el);
  return animate(el.__kira.hop, [
    { transform: 'scaleY(1)', easing: EASE.std },
    { transform: 'scaleY(.92)', offset: 0.4, easing: EASE.std },
    { transform: 'scaleY(1)' }
  ], { duration: 200 });
}
function nod(el, o) {
  o = o || {};
  mount(el);
  var px = o.px == null ? 4 : o.px;
  return animate(el.__kira.nod, [
    { transform: 'translateY(0)', easing: EASE.emph },
    { transform: 'translateY(' + (-px) + 'px)', offset: 0.5, easing: EASE.emph },
    { transform: 'translateY(0)' }
  ], { duration: o.ms || T.emph, delay: o.delay || 0 });
}
function burst(el, o) {
  o = o || {};
  if (RM) return;
  mount(el);
  var k = el.__kira, sc = o.scale || 1;
  var angles = o.angles || [0, 60, 120, 180, 240, 300];
  var colors = o.colors || ['#E2703A', '#1F5E45'];
  var d0 = (o.dist ? o.dist[0] : 10) * sc, d1 = (o.dist ? o.dist[1] : 30) * sc, size = (o.star || 16) * sc;
  if (!k.burst) { k.burst = div('k-burst'); el.appendChild(k.burst); }
  if (o.cy != null) k.burst.style.top = o.cy; if (o.cx != null) k.burst.style.left = o.cx;
  angles.forEach(function (a, i) {
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('width', size); s.setAttribute('height', size);
    s.style.left = (-size / 2) + 'px'; s.style.top = (-size / 2) + 'px';
    var p = document.createElementNS(NS, 'path'); p.setAttribute('d', STAR); p.setAttribute('fill', colors[i % colors.length]);
    s.appendChild(p); k.burst.appendChild(s);
    var an = s.animate([
      { transform: 'rotate(' + a + 'deg) translateY(' + (-d0) + 'px) scale(.4)', opacity: 1, easing: EASE.emph },
      { transform: 'rotate(' + a + 'deg) translateY(' + (-d1) + 'px) scale(1)', opacity: 1, offset: 0.5 },
      { transform: 'rotate(' + a + 'deg) translateY(' + (-d1) + 'px) scale(1)', opacity: 0 }
    ], { duration: o.ms || 640, fill: 'both' });
    an.onfinish = function () { s.remove(); };
  });
}

function mountAfford(root) {
  if (!root || root.__af) return root && root.__af;
  var inputs = {};
  list(root.querySelectorAll('[data-af]')).forEach(function (el) { inputs[el.getAttribute('data-af')] = el; });
  var result = root.querySelector('[data-af-result]');
  var title = root.querySelector('[data-af-title]');
  var reason = root.querySelector('[data-af-reason]');
  var price = root.querySelector('[data-price-out]');
  var left = root.querySelector('[data-af-left]');
  var everyday = root.querySelector('[data-af-everyday]');
  var committed = root.querySelector('[data-af-committed]');
  var presets = list(root.querySelectorAll('[data-af-preset]'));
  if (result && !result.hasAttribute('aria-live')) result.setAttribute('aria-live', 'polite');
  function read() { var v = {}; Object.keys(inputs).forEach(function (k) { v[k] = inputs[k].value; }); return v; }
  function update() {
    var a = afford(read(), document.documentElement.lang);
    root.setAttribute('data-state', a.state);
    if (result) result.setAttribute('data-state', a.state);
    if (title) title.textContent = a.title;
    if (reason) reason.textContent = a.reason;
    if (price) price.textContent = a.state === 'idle' ? '' : rm(a.price);
    if (left) left.textContent = a.state === 'idle' ? '' : rm(Math.max(0, a.spare));
    if (everyday) everyday.textContent = a.state === 'idle' ? '' : rm(a.everyday);
    if (committed) committed.textContent = a.state === 'idle' ? '' : rm(a.committed);
    var inc = a.income || 1;
    var cp = Math.min(1, a.committed / inc), ep = Math.min(1 - cp, AF_EVERYDAY), sp = Math.max(0, 1 - cp - ep);
    root.style.setProperty('--af-committed', cp.toFixed(4));
    root.style.setProperty('--af-everyday', ep.toFixed(4));
    root.style.setProperty('--af-spare', sp.toFixed(4));
    root.style.setProperty('--af-share', (isFinite(a.share) ? Math.min(1, a.share) : 1).toFixed(4));
    presets.forEach(function (b) { b.setAttribute('aria-pressed', inputs.price && afNum(inputs.price.value) === afNum(b.getAttribute('data-af-preset')) ? 'true' : 'false'); });
    return a;
  }
  Object.keys(inputs).forEach(function (k) { inputs[k].addEventListener('input', update); inputs[k].addEventListener('change', update); });
  presets.forEach(function (b) { b.addEventListener('click', function () { if (inputs.price) { inputs.price.value = b.getAttribute('data-af-preset'); update(); } }); });
  root.__af = { update: update, read: read };
  update();
  return root.__af;
}

var fontsReady = Promise.all([
  document.fonts.load('800 1em "Bricolage Grotesque Variable"'), document.fonts.load('700 1em "Bricolage Grotesque Variable"'),
  document.fonts.load('400 1em "Atkinson Hyperlegible Next Variable"'), document.fonts.load('500 1em "Atkinson Hyperlegible Next Variable"'), document.fonts.load('600 1em "Atkinson Hyperlegible Next Variable"')
]).then(function () { return document.fonts.ready; }).catch(function () {});

export var Proto = {
  rm: RM, T: T, EASE: EASE, sleep: sleep, animate: animate, scope: scope, DONE: DONE,
  mountAfford: mountAfford,
  ready: Promise.race([fontsReady, sleep(2500)])
};
export var Kira = { mount: mount, mountAll: mountAll, eyes: eyes, look: look, tilt: tilt, breathe: breathe, blink: blink, startBlink: startBlink, hop: hop, hopFrames: hopFrames, landing: landing, nod: nod, burst: burst };
