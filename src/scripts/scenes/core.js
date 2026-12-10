import { Kira } from '../core.js';
import { icons } from './icons.js';

var RM = document.documentElement.classList.contains('rm');
var IMG = '/img/merchants/';

function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function money(n) { return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
function list(r, s) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function svg(d) { return '<svg class="sx-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + d + '</svg>'; }
var IC = { file: svg('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>') };

var HS = {
  bank: 'HSBC Bank Malaysia Berhad', reg: '198401015221 (127776-V)', date: '30 NOV 2026', acct: '025-538204-117', type: 'Everyday Global Account', ccy: 'MYR',
  name: 'AINA BINTI RAZAK', addr: ['12 JALAN CONTOH 3/7', 'TAMAN SAMPLE', '47400 PETALING JAYA', 'SELANGOR'],
  open: 2418.65, file: 'hsbc-november-2026.pdf'
};
var ROWS = [
  { d: '02Nov2026', dd: '02 Nov', sh: 'SALARY CREDIT REF NOV-0211', t: ['SALARY CREDIT', 'REF NOV-0211'], dep: 3800 },
  { d: '03Nov2026', dd: '03 Nov', sh: 'VISA POS ZUS COFFEE KLCC', t: ['03NOV26 08:41:12 MY041377MYR 12.90', 'VISA POS ZUS COFFEE KLCC', 'REF 4471-20813'], wd: 12.9 },
  { d: '03Nov2026', dd: '03 Nov', sh: 'HIB- 8Q2MTK41ZR7D3 MK ENT 2917', t: ['HIB- 8Q2MTK41ZR7D3', 'MK ENT 2917'], wd: 240, q: 'What is this?', at: 't' },
  { d: '04Nov2026', dd: '04 Nov', sh: 'VISA POS 99 SPEEDMART 1177', t: ['04NOV26 18:12:04 MY518802MYR 32.45', 'VISA POS 99 SPEEDMART 1177', 'REF 8820-55173'], wd: 32.45 },
  { d: '05Nov2026', dd: '05 Nov', sh: 'VISA POS SHPE MY 2938175 PJ', t: ['05NOV26 21:05:33 MY273940MYR 64.00', 'VISA POS SHPE MY 2938175 PJ', 'REF 7731-90412'], wd: 64, q: 'Why would I spend on this?', at: 'bal' },
  { d: '06Nov2026', dd: '06 Nov', sh: 'VISA POS GRAB*A-8KQ2LM5WAGX', t: ['06NOV26 09:30:47 MY806615MYR 14.00', 'VISA POS GRAB*A-8KQ2LM5WAGX', 'REF 5531-27704'], wd: 14 },
  { d: '07Nov2026', dd: '07 Nov', sh: 'VISA POS RANDOM KOPI ENTERPRISE', t: ['07NOV26 23:58:41 MY664210MYR 1,500.00', 'VISA POS RANDOM KOPI ENTERPRISE', 'REF 9034-61177'], wd: 1500, q: 'I spent how much????!', at: 'wd' },
  { d: '08Nov2026', dd: '08 Nov', sh: 'NETFLIX.COM US358751USD 11.99', t: ['NETFLIX.COM', 'US358751USD 11.99', 'REF A8231'], wd: 54.9 },
  { d: '09Nov2026', dd: '09 Nov', sh: 'VISA POS SQ *KDAI SDN BHD', t: ['09NOV26 13:22:51 MY390124MYR 18.90', 'VISA POS SQ *KDAI SDN BHD', 'KUALA LUMPUR'], wd: 18.9, q: 'Where is this place?', at: 't' },
  { d: '12Nov2026', dd: '12 Nov', sh: 'VISA POS PUREFIT GYM KLCC', t: ['12NOV26 07:55:19 MY152788MYR 138.00', 'VISA POS PUREFIT GYM KLCC', 'REF 6612-04418'], wd: 138 },
  { d: '15Nov2026', dd: '15 Nov', sh: 'SPOTIFY P3C0A1 STOCKHOLM SE', t: ['SPOTIFY P3C0A1', 'STOCKHOLM SE', 'REF A2201'], wd: 17.9 }
];

function hsbcHtml(o) {
  o = o || {};
  var mini = !!o.mini, rows = mini ? ROWS.slice(0, o.count || 6) : ROWS;
  var bal = HS.open, prev = '', body = '';
  if (!mini) body += '<div class="hs-row hs-sum" data-i="b"><span class="hs-d">01Nov2026</span><span class="hs-t"><i>BALANCE BROUGHT FORWARD</i></span><span class="hs-dep"></span><span class="hs-wd"></span><span class="hs-bal">' + money(bal) + '</span></div>';
  rows.forEach(function (r, i) {
    bal += (r.dep || 0) - (r.wd || 0);
    var ask = r.q && !mini;
    body += '<div class="hs-row" data-i="' + i + '"' + (ask ? ' data-q="' + r.at + '"' : '') + '>' +
      '<span class="hs-d">' + (r.d === prev ? '' : r.d) + '</span>' +
      '<span class="hs-t">' + r.t.map(function (l) { return '<i>' + esc(l) + '</i>'; }).join('') + '</span>' +
      '<span class="hs-dep">' + (r.dep ? money(r.dep) : '') + '</span>' +
      '<span class="hs-wd">' + (r.wd ? money(r.wd) : '') + '</span>' +
      '<span class="hs-bal">' + money(bal) + '</span>' +
      (ask ? '<span class="hs-q" role="note" data-at="' + r.at + '">' + esc(r.q) + '</span>' : '') + '</div>';
    prev = r.d;
  });
  if (!mini) body += '<div class="hs-row hs-sum" data-i="c"><span class="hs-d"></span><span class="hs-t"><i>CLOSING BALANCE</i></span><span class="hs-dep"></span><span class="hs-wd"></span><span class="hs-bal">' + money(bal) + '</span></div>';
  return '<div class="hs' + (mini ? ' hs-mini' : '') + '"><div class="hs-page">' +
    '<span class="hs-tag">' + IC.file + HS.file + '</span>' +
    '<div class="hs-top"><div class="hs-bank"><img src="' + IMG + 'hsbc-malaysia.webp" alt="" width="38" height="38"><div><b>' + HS.bank + '</b><small>' + HS.reg + '</small></div></div>' +
    '<dl class="hs-meta"><dt>Statement Date</dt><dd>' + HS.date + '</dd><dt>Account No.</dt><dd>' + HS.acct + '</dd><dt>Account Type</dt><dd>' + HS.type + '</dd><dt>Currency</dt><dd>' + HS.ccy + ' · Page 1 of 1</dd></dl></div>' +
    '<address class="hs-addr">' + HS.name + '<br>' + HS.addr.join('<br>') + '</address>' +
    '<p class="hs-title"><span>Statement of Account</span><small>Protected by PIDM up to RM250,000</small></p>' +
    '<div class="hs-cols" aria-hidden="true"><span>Date</span><span>Transaction Details</span><span>Deposits</span><span>Withdrawals</span><span>Balance (DR=Debit)</span></div>' +
    body + (mini ? '' : '<p class="hs-foot">Demo statement. Every name, number and balance on it is made up.</p>') +
    '</div></div>';
}

var CAT = {
  food: { nm: 'Food', ic: 'utensils', fg: '#A9481C', bg: '#FBE2D3' },
  groc: { nm: 'Groceries', ic: 'shopping-basket', fg: '#4A770E', bg: '#EBF3DC' },
  trans: { nm: 'Transport', ic: 'car', fg: '#1F5F63', bg: '#DDEDEC' },
  bills: { nm: 'Bills', ic: 'zap', fg: '#8A5E0A', bg: '#FAEDCC' },
  shop: { nm: 'Shopping', ic: 'shopping-bag', fg: '#8A4B2A', bg: '#F5E6DC' },
  ent: { nm: 'Entertainment', ic: 'music', fg: '#0F766E', bg: '#DCF0EE' },
  inc: { nm: 'Income', ic: 'trending-up', fg: '#1F5E45', bg: '#DCEBE1' },
  xfer: { nm: 'Transfers', ic: 'arrow-up-down', fg: '#474A45', bg: '#ECEBE6' },
  health: { nm: 'Health', ic: 'heart-pulse', fg: '#2C7343', bg: '#DFF0E2' },
  unc: { nm: 'Uncategorized', ic: 'circle-question-mark', fg: '#5B655F', bg: '#EFE8DC' }
};
function ic(name, cls) { return '<svg class="ap-ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (icons[name] || '') + '</svg>'; }
function catTok(cat, cls) { var c = CAT[cat || 'unc']; return '<span class="ap-tok ap-cat' + (cls ? ' ' + cls : '') + '" style="--fg:' + c.fg + ';--bg:' + c.bg + '">' + ic(c.ic) + '</span>'; }
function logoTok(file, cls) { return '<span class="ap-tok ap-logo' + (cls ? ' ' + cls : '') + '"><img src="' + IMG + file + '.webp" alt="" width="128" height="128"></span>'; }
function tok(o) { return o.logo ? logoTok(o.logo) : catTok(o.cat); }
function badge(label, tone, icon) { return '<span class="ap-badge ap-b-' + (tone || 'muted') + '">' + (icon ? ic(icon) : '') + esc(label) + '</span>'; }
function btn(label, o) {
  o = o || {};
  return '<button type="button" class="ap-btn ap-btn-' + (o.v || 'primary') + (o.size ? ' is-' + o.size : '') + (o.wide ? ' is-wide' : '') + (o.cls ? ' ' + o.cls : '') + '"' + (o.attr ? ' ' + o.attr : '') + '>' + (o.icon ? ic(o.icon) : '') + label + '</button>';
}
function chip(label, o) { o = o || {}; return '<span class="ap-chip' + (o.on ? ' ap-on' : '') + (o.solid ? ' is-solid' : '') + '">' + (o.icon ? ic(o.icon) : '') + esc(label) + '</span>'; }
function status() {
  return '<div class="ap-status"><span>9:41</span><i>' + ic('signal') + ic('wifi') + ic('battery-full') + '</i></div>';
}
function head(title, sub, o) {
  o = o || {};
  return '<div class="ap-hd">' + (o.back === false ? '' : '<span class="ap-back">' + ic('chevron-left') + '</span>') + '<div><h3>' + esc(title) + '</h3>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div></div>';
}
function tabbar(active) {
  var t = [['today', 'Today', 'sun'], ['activity', 'Activity', 'activity'], null, ['plan', 'Plan', 'calendar-check'], ['stats', 'Stats', 'chart-column']];
  return '<nav class="ap-tabs" aria-hidden="true">' + t.map(function (x) {
    if (!x) return '<span class="ap-plus">' + ic('plus') + '</span>';
    return '<a class="' + (x[0] === active ? 'ap-on' : '') + '">' + ic(x[2]) + x[1] + '</a>';
  }).join('') + '</nav>';
}
function row(o) {
  return '<li class="ap-row' + (o.cls ? ' ' + o.cls : '') + '"' + (o.style ? ' style="' + o.style + '"' : '') + '>' + o.tok +
    '<span class="ap-tx"><b class="ap-t' + (o.tcls ? ' ' + o.tcls : '') + '">' + o.title + '</b><span class="ap-s">' + o.sub + '</span></span>' +
    '<span class="ap-am"><b' + (o.inc ? ' class="is-in"' : '') + '>' + o.amt + '</b>' + (o.date ? '<small>' + o.date + '</small>' : '') + '</span></li>';
}
function rm(n, sign) { return (sign === '+' ? '+' : '-') + 'RM ' + money(n); }
function screen(inner, o) {
  o = o || {};
  return '<div class="sx-phone"><div class="sx-screen"><div class="ap">' + status() + inner + (o.tabs ? tabbar(o.tabs) : '') + '</div></div></div>';
}
function bump(b) { b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump'); }

var BUILD = {}, DUR = {}, MEASURE = {}, UPDATE = {}, WIRE = {};

function scaleOf(el) { var w = el.offsetWidth; return w ? el.getBoundingClientRect().width / w : 1; }
function withP1(el, fn) {
  var prev = el.style.getPropertyValue('--p');
  el.style.setProperty('--p', '1');
  try { return fn(); } finally { if (prev === '') el.style.removeProperty('--p'); else el.style.setProperty('--p', prev); }
}

function setP(el, p) {
  p = clamp(p, 0, 1);
  el.style.setProperty('--p', p.toFixed(4));
  var u = UPDATE[el.dataset.scene]; if (u) u(el, p);
}

function build(root) {
  list(root, '[data-hsbc]').forEach(function (n) {
    if (n.__built) return; n.__built = true;
    n.outerHTML = hsbcHtml({ mini: n.getAttribute('data-hsbc') === 'mini' });
  });
  list(root, '.sx[data-scene]').forEach(function (el) {
    if (el.__built) return; el.__built = true;
    var kind = el.dataset.scene, fn = BUILD[kind];
    if (!fn) return;
    el.classList.add('sx-' + kind);
    el.innerHTML = fn();
    Kira.mountAll(el);
    if (WIRE[kind]) WIRE[kind](el);
    if (RM) { var m = MEASURE[kind]; if (m) m(el); setP(el, 1); }
  });
}

function start(root, S) {
  list(root, '.sx[data-scene]').forEach(function (el) {
    var kind = el.dataset.scene, mode = el.dataset.drive || 'view';
    var m = MEASURE[kind];
    if (RM) { if (m) m(el); setP(el, 1); return; }
    var ro = new ResizeObserver(function () { if (m) m(el); });
    ro.observe(el); S.add(function () { ro.disconnect(); });
    if (m) m(el);
    setP(el, 0);
    S.add(function () { setP(el, 0); el.removeAttribute('data-ans'); });
    if (mode === 'manual') return;
    if (mode === 'pin') {
      var track = el.closest('[data-pin]');
      if (!track) return;
      S.onScroll(function () {
        var pin = track.firstElementChild, r = track.getBoundingClientRect();
        var run = r.height - pin.offsetHeight;
        var p = clamp(run > 0 ? ((parseFloat(getComputedStyle(pin).top) || 0) - r.top) / run : 0, 0, 1);
        track.style.setProperty('--p', p.toFixed(4));
        setP(el, p);
      });
      S.add(function () { track.style.removeProperty('--p'); });
      return;
    }
    var A = parseFloat(el.dataset.a || '0.85'), B = parseFloat(el.dataset.b || (mode === 'scrub' ? '0.5' : '0.35'));
    var scrubbing = function () { return mode === 'scrub' || el.offsetHeight > window.innerHeight * 0.95; };
    S.onScroll(function () {
      if (!scrubbing()) return;
      var r = el.getBoundingClientRect(), vh = window.innerHeight;
      setP(el, (vh * A - r.top) / (vh * (A - B) + r.height));
    });
    if (mode === 'view') {
      var dur = parseFloat(el.dataset.dur || DUR[kind] || 5600), delay = parseFloat(el.dataset.delay || 0), need = parseFloat(el.dataset.threshold || '0.45');
      var started = false, id = 0, steps = [];
      for (var i = 0; i <= 20; i++) steps.push(i / 20);
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (started || scrubbing()) return;
          if (e.isIntersecting && e.intersectionRect.height >= Math.min(need * e.boundingClientRect.height, window.innerHeight * 0.5) - 1) {
            started = true; io.disconnect();
            var t0 = null;
            var frame = function (t) {
              if (t0 === null) t0 = t;
              var p = (t - t0 - delay) / dur;
              if (p > 0) setP(el, p);
              if (p < 1) id = requestAnimationFrame(frame);
            };
            id = requestAnimationFrame(frame);
          }
        });
      }, { threshold: steps });
      io.observe(el);
      S.add(function () { io.disconnect(); cancelAnimationFrame(id); });
    }
  });
}

function asks(root, S, line) {
  var rows = list(root, '.hs-row[data-q]');
  if (RM) { rows.forEach(function (r) { r.classList.add('is-asked'); }); return; }
  var at = line == null ? 0.78 : line;
  S.add(function () { rows.forEach(function (r) { r.classList.remove('is-asked'); }); });
  S.onScroll(function () {
    var vh = window.innerHeight;
    rows.forEach(function (r) { r.classList.toggle('is-asked', r.getBoundingClientRect().top < vh * at); });
  });
}

export const kit = { esc: esc, money: money, clamp: clamp, list: list, ic: ic, CAT: CAT, catTok: catTok, logoTok: logoTok, tok: tok, badge: badge, btn: btn, chip: chip, status: status, head: head, tabbar: tabbar, row: row, rm: rm, screen: screen, bump: bump, scaleOf: scaleOf, withP1: withP1, IMG: IMG, RM: RM, ROWS: ROWS, HS: HS, hsbcHtml: hsbcHtml };
export const defs = { BUILD: BUILD, DUR: DUR, MEASURE: MEASURE, UPDATE: UPDATE, WIRE: WIRE };
export const scenes = { build: build, start: start, setP: setP, measure: function (el) { var m = MEASURE[el.dataset.scene]; if (m) m(el); } };
export { asks };
