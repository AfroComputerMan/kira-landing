import { Kira } from '../core.js';
import { kit as K, defs as D } from './core.js';

var esc = K.esc, clamp = K.clamp, ic = K.ic, list = K.list;

var E1 = 0.26, E2 = 0.6;

var SCAN = [
  { raw: 'SALARY CREDIT', cat: 'inc', sign: '+', amt: 3800 },
  { raw: 'VISA POS ZUS COFFEE KLCC', nm: 'ZUS Coffee', logo: 'zus-coffee', cat: 'food', amt: 12.9, how: 'Card' },
  { raw: 'HIB- 8Q2MTK41ZR7D3 MK ENT 2917', cat: 'unc', amt: 240, to: true },
  { raw: 'VISA POS 99 SPEEDMART 1177', nm: '99 Speedmart', logo: '99-speedmart', cat: 'groc', amt: 32.45, how: 'Card' },
  { raw: 'VISA POS SHPE MY 2938175 PJ', nm: 'Shopee', logo: 'shopee', cat: 'shop', amt: 64, how: 'Card' },
  { raw: 'VISA POS GRAB*A-8KQ2LM5WAGX', nm: 'Grab Rides', logo: 'grab-rides', cat: 'trans', amt: 14, how: 'Card' }
];
var MON = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' };
function isoDate(s) { var m = /^(\d{2})([A-Za-z]{3})(\d{4})$/.exec(s); return m ? m[3] + '-' + MON[m[2]] + '-' + m[1] : s; }

var BOLT = '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>';
var SPARK = '<path d="M8 0C8.6 5.4 10.6 7.4 16 8C10.6 8.6 8.6 10.6 8 16C7.4 10.6 5.4 8.6 0 8C5.4 7.4 7.4 5.4 8 0Z"/>';
var ZAPS = [
  ['-9%', '10%', -22, 34, 0], ['97%', '4%', 18, 42, .12], ['-13%', '56%', -34, 28, .27], ['101%', '48%', 30, 34, .06],
  ['9%', '-5%', -8, 26, .33], ['86%', '98%', 14, 30, .19]
];
var SPARKS = [['-4%', '33%', 18, 0.05], ['100%', '27%', 24, .21], ['94%', '73%', 16, .14], ['-2%', '86%', 20, .31]];

function zaps() {
  return ZAPS.map(function (z) {
    return '<svg class="sx-bolt" viewBox="0 0 24 24" style="--x:' + z[0] + ';--y:' + z[1] + ';--r:' + z[2] + 'deg;--s:' + z[3] + 'px;--d:' + z[4] + 's">' + BOLT + '</svg>';
  }).join('') + SPARKS.map(function (z) {
    return '<svg class="sx-spk" viewBox="0 0 16 16" style="--x:' + z[0] + ';--y:' + z[1] + ';--s:' + z[2] + 'px;--d:' + z[3] + 's">' + SPARK + '</svg>';
  }).join('');
}

function skel() { return '<span class="sx-sk"><i class="sx-sk-t"></i><i class="sx-sk-a"></i><i class="sx-sk-b"></i><i class="sx-sk-m"></i></span>'; }
function scanRows() {
  return SCAN.map(function (r, i) {
    var same = !r.nm, c = K.CAT[r.cat];
    var fin = r.logo ? K.logoTok(r.logo, 'ap-fin') : K.catTok(r.cat, 'ap-fin');
    var tk = skel() + '<span class="ap-tok">' + K.catTok('unc', 'ap-unc') + fin + '<img class="ap-bank" src="' + K.IMG + 'hsbc-malaysia.webp" alt="" width="64" height="64"></span>';
    var title = '<span class="ap-raw">' + esc(r.raw) + '</span>' + (same ? '' : '<span class="ap-new">' + esc(r.nm) + '</span>');
    var s0 = '<span class="ap-s0"><span>Uncategorized</span>' + K.badge('To sort', 'sand') + '</span>';
    var s1 = '<span class="ap-s1"><span>' + (r.to ? 'Uncategorized' : c.nm) + '</span>' + (r.to ? K.badge('To sort', 'sand') : (r.how ? K.badge(r.how, 'muted') : '')) + '</span>';
    return K.row({ cls: 'sx-clean', style: '--i:' + i, tok: tk, tcls: same ? 'is-same' : '', title: title, sub: s0 + s1, amt: K.rm(r.amt, r.sign), inc: r.sign === '+', date: isoDate(K.ROWS[i].d) });
  }).join('');
}

function pack() {
  return '<div class="sx-pack" aria-hidden="true"><span class="sx-pk-glow"></span><svg class="sx-pk" viewBox="0 0 140 140" focusable="false">' +
    '<g class="sx-pk-box"><rect x="24" y="62" width="92" height="64" rx="10" fill="#E2703A"/><rect x="24" y="62" width="92" height="12" fill="#C95D2C"/><rect x="62" y="62" width="16" height="64" fill="#FBE2D3"/>' +
    '<path d="M70 114c-9-6-13-11-13-15.5a7.5 7.5 0 0 1 13-5 7.5 7.5 0 0 1 13 5c0 4.5-4 9.5-13 15.5z" fill="#fff" opacity=".92"/></g>' +
    '<g class="sx-pk-lid"><rect x="18" y="42" width="104" height="24" rx="8" fill="#F08A57"/><rect x="62" y="42" width="16" height="24" fill="#FBE2D3"/>' +
    '<path d="M70 42c-12-18-30-16-26-6 2 5 14 6 26 6zM70 42c12-18 30-16 26-6-2 5-14 6-26 6z" fill="#1E5D45"/><circle cx="70" cy="42" r="6" fill="#16463A"/></g></svg></div>';
}
function cloud() {
  return '<span class="sx-cloud" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m2 2 20 20"/><path d="M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.307-.193"/><path d="M21.532 16.5A4.5 4.5 0 0 0 17.5 10h-1.79A7.008 7.008 0 0 0 10 5.07"/></svg></span>';
}

D.BUILD.scan = function () {
  var doc = K.hsbcHtml({ mini: true, count: SCAN.length });
  var file = '<div class="ap-file ap-card"><span class="ap-ico">' + ic('file-text') + '</span><span class="ap-fn"><b>' + K.HS.file + '</b><small>HSBC \u00b7 read on this phone</small></span><span class="ap-bar"><i></i></span><span class="ap-cap">Reading page 1 of 1</span></div>';
  var screen = '<div class="sx-off"></div><div class="sx-boot"><img src="/kira-logo.png" alt="" width="72" height="72"></div><span class="sx-ripple"></span>' + file + '<ul class="ap-list">' + scanRows() + '</ul>';
  return '<div class="sx-in" aria-hidden="true">' +
    '<div class="sx-doc"><div class="sx-kira" data-kira data-eyes="open" data-breathe></div>' + doc +
    '<div class="sx-lens"><span class="sx-handle"></span><div class="sx-glass"><div class="sx-mag">' + doc + '</div></div><span class="sx-ring"></span></div></div>' +
    '<div class="sx-dev"><span class="sx-halo"></span><div class="sx-zap">' + zaps() + '</div>' + K.screen(screen) + pack() + cloud() + '</div>' +
    '</div>';
};

D.MEASURE.scan = function (el) {
  K.withP1(el, function () {
    var sc = K.scaleOf(el), doc = el.querySelector('.sx-doc');
    var rows = list(el, '.sx-doc > .hs-mini .hs-row[data-i]'), mags = list(el, '.sx-mag .hs-row[data-i]');
    if (!doc || !rows.length) return;
    var dr = doc.getBoundingClientRect(), first = rows[0].getBoundingClientRect(), last = rows[rows.length - 1].getBoundingClientRect();
    var total = Math.max(1, last.bottom - first.top);
    doc.style.setProperty('--dw', doc.offsetWidth + 'px');
    doc.style.setProperty('--sx-top', ((first.top - dr.top) / sc - 3) + 'px');
    doc.style.setProperty('--sx-span', ((last.bottom - first.top) / sc) + 'px');
    rows.forEach(function (r, i) {
      var s = ((r.getBoundingClientRect().top - first.top) / total).toFixed(4);
      r.style.setProperty('--s', s);
      if (mags[i]) mags[i].style.setProperty('--s', s);
    });
  });
};

D.UPDATE.scan = function (el, p) {
  var step = p < E1 ? 1 : (p < E2 ? 2 : 3);
  if (el.dataset.step !== String(step)) { el.dataset.step = step; el.dispatchEvent(new CustomEvent('sx:step', { detail: step, bubbles: true })); }
  el.classList.toggle('is-buzz', p > 0.03 && p < 0.19);
  var k = el.__kira || (el.__kira = el.querySelector('[data-kira]'));
  if (!k || !Kira) return;
  var b2 = clamp((p - E1) / (E2 - E1), 0, 1), b3 = clamp((p - E2) / (1 - E2), 0, 1);
  var kl = clamp((b2 - 0.1) / 0.8, 0, 1), fx = 0.35 - 0.19 * Math.cos(kl * 6 * Math.PI);
  var w = clamp(b2 / 0.1, 0, 1) * (1 - clamp((b2 - 0.9) / 0.1, 0, 1));
  Kira.look(k, w * clamp((fx - 0.85) * 34, -14, 2) + 5 * clamp(b3 * 6, 0, 1), w * (4 + 10 * kl) + 3 * clamp(b3 * 6, 0, 1), 0);
  Kira.tilt(k, w * (fx - 0.5) * 7, 0);
  if (p >= E2 + 0.4 * 0.26 && !el.__land) { el.__land = 1; Kira.nod(k, { px: 5 }); }
  else if (p < E2) el.__land = 0;
  if (p >= 0.94 && !el.__cheer) { el.__cheer = 1; Kira.hop(k, { height: 14 }); Kira.burst(k, { scale: 0.8 }); }
  else if (p < 0.8) el.__cheer = 0;
};
D.DUR.scan = 14000;
