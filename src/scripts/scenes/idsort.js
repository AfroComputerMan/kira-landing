import { Kira } from '../core.js';
import { kit as K, defs as D } from './core.js';

var esc = K.esc, clamp = K.clamp, ic = K.ic, list = K.list;

var KDAI = 'VISA POS SQ *KDAI SDN BHD';
var ID = [
  { d: '2026-11-02', raw: 'SALARY CREDIT', cat: 'inc', amt: 3800, inc: true, plain: true },
  { d: '2026-11-03', raw: 'VISA POS ZUS COFFEE KLCC', nm: 'ZUS Coffee', logo: 'zus-coffee', cat: 'food', amt: 12.9, how: 'Card' },
  { d: '2026-11-04', raw: 'VISA POS 99 SPEEDMART 1177', nm: '99 Speedmart', logo: '99-speedmart', cat: 'groc', amt: 32.45, how: 'Card' },
  { d: '2026-11-05', raw: 'VISA POS SHPE MY 2938175 PJ', nm: 'Shopee', logo: 'shopee', cat: 'shop', amt: 64, how: 'Card' },
  { d: '2026-11-06', raw: 'VISA POS GRAB*A-8KQ2LM5WAGX', nm: 'Grab Rides', logo: 'grab-rides', cat: 'trans', amt: 14, how: 'Card' },
  { d: '2026-11-08', raw: 'NETFLIX.COM US358751USD 11.99', nm: 'Netflix', logo: 'netflix', cat: 'ent', amt: 54.9 },
  { d: '2026-11-09', raw: KDAI, cat: 'food', amt: 18.9, how: 'Card' },
  { d: '2026-11-17', raw: KDAI, cat: 'food', amt: 22.4, how: 'Card' },
  { d: '2026-11-24', raw: KDAI, cat: 'food', amt: 15.6, how: 'Card' }
];
var ID_AT = [-1, 0.05, 0.115, 0.18, 0.245, 0.31, 0.84, 0.875, 0.91];
var BANK = '<span class="sx-id-bank"><img src="' + K.IMG + 'hsbc-malaysia.webp" alt="" width="64" height="64"></span>';

function idRow(r, i) {
  var amt = K.rm(r.amt, r.inc ? '+' : '-');
  if (r.plain) return K.row({ tok: '<span class="ap-tok">' + K.catTok(r.cat) + BANK + '</span>', title: esc(r.raw), sub: '<span>' + K.CAT[r.cat].nm + '</span>', amt: amt, inc: true, date: r.d });
  var c = K.CAT[r.cat];
  var fin = r.logo ? K.logoTok(r.logo, 'sx-id-fin') : K.catTok(r.cat, 'sx-id-fin');
  var tk = '<span class="ap-tok">' + K.catTok('unc', 'sx-id-unc') + fin + BANK + '</span>';
  var title = '<span class="sx-id-raw">' + esc(r.raw) + '</span>' + (r.nm ? '<span class="sx-id-new">' + esc(r.nm) + '</span>' : '');
  var s0 = '<span class="sx-id-s0"><span>Uncategorized</span>' + K.badge('To sort', 'sand') + '</span>';
  var s1 = '<span class="sx-id-s1"><span>' + c.nm + '</span>' + (r.how ? K.badge(r.how, 'muted') : '') + '</span>';
  return K.row({ cls: 'sx-id-r', style: '--rs:' + ID_AT[i], tok: tk, tcls: r.nm ? '' : 'sx-id-same', title: title, sub: s0 + s1, amt: amt, date: r.d });
}

function chips() {
  return ['VISA', 'POS', 'SQ', 'KDAI', 'SDN', 'BHD'].map(function (t, i) {
    return '<span class="sx-id-cw"><span class="sx-id-w"' + (i < 3 ? ' style="--ds:' + (0.6 + i * 0.035) + '"' : '') + '>' + t + '</span></span>';
  }).join('');
}
function sheet() {
  var pv = [['24 Nov', '15.60'], ['17 Nov', '22.40'], ['9 Nov', '18.90']].map(function (x) {
    return '<span class="sx-id-pd">' + x[0] + '</span><span class="sx-id-px"><span class="sx-id-pxa"><b>' + KDAI + '</b></span><span class="sx-id-pxb">\u2026SQ *<b>KDAI SDN BHD</b></span></span><span class="sx-id-pa">-RM ' + x[1] + '</span>';
  }).join('');
  var off = { attr: 'tabindex="-1"' };
  return '<div class="sx-id-sheet" aria-hidden="true"><div class="sx-id-handle"></div>' +
    '<div class="sx-id-card">' +
    '<div class="sx-id-ask"><span class="sx-id-sp">' + ic('sparkles') + '</span><div><b>Sort similar transactions too?</b><span>Tap the words they share on your statement.</span></div></div>' +
    '<div class="sx-id-chips">' + chips() + '</div>' +
    K.btn('Use a pattern instead', { v: 'ghost', size: 'sm', icon: 'regex', attr: off.attr }) +
    '<div class="sx-id-lbl">Applies to</div>' +
    '<div class="sx-id-seg"><span>Money in</span><span class="sx-id-sel">Money out</span><span>Both</span></div>' +
    '<div class="sx-id-prev"><b class="sx-id-pt">Matches 3 transactions</b><div class="sx-id-pg">' + pv + '</div></div>' +
    '<div class="sx-id-act">' + K.btn('Not now', { v: 'secondary', wide: true, attr: off.attr }) + K.btn('Apply to 3', { icon: 'check', wide: true, cls: 'sx-id-apply', attr: off.attr }) + '</div>' +
    '</div></div>';
}
function snack() {
  return '<div class="sx-id-snack"><span class="sx-id-sk">' + ic('circle-check') + '</span><span class="sx-id-st">3 transactions filed under Food</span><b>Share with Kira</b></div>';
}
D.BUILD.identify = function () {
  var hd = '<div class="ap-hd sx-id-hd"><h3>Activity</h3><span class="sx-id-add">' + ic('plus') + '</span></div>';
  return '<div class="sx-id-in">' + K.screen(hd + '<ul class="ap-list sx-id-list">' + ID.map(idRow).join('') + '</ul><div class="sx-id-scrim"></div>' + sheet() + snack(), { tabs: 'activity' }) + '</div>';
};
D.DUR.identify = 10000;

var SO_FOUND = 47, SO_AUTO = 39;
var SO_SEQ = [];
(function () {
  var i, k = ['food', 'groc', 'trans'];
  for (i = 0; i < 36; i++) SO_SEQ.push(k[i % 3]);
  for (i = 0; i < 3; i++) SO_SEQ.push('food');
})();
var SO_FLY = [
  { logo: 'zus-coffee', c: 'food' }, { logo: '99-speedmart', c: 'groc' }, { logo: 'grab-rides', c: 'trans' },
  { logo: 'tealive', c: 'food' }, { logo: 'lotuss', c: 'groc' }, { logo: 'petronas', c: 'trans' },
  { logo: 'grabfood', c: 'food' }, { logo: '7-eleven', c: 'groc' }, { logo: 'setel', c: 'trans' }
];
var SPARK = '<path d="M8 0C8.6 5.4 10.6 7.4 16 8C10.6 8.6 8.6 10.6 8 16C7.4 10.6 5.4 8.6 0 8C5.4 7.4 7.4 5.4 8 0Z"/>';
function spark(cls) { return '<svg class="sx-so-sp ' + cls + '" viewBox="0 0 16 16" aria-hidden="true">' + SPARK + '</svg>'; }
function tile(key, nm, tkInner, cls) {
  return '<div class="sx-so-tile' + (cls ? ' ' + cls : '') + '" data-c="' + key + '"><span class="sx-so-tok">' + tkInner + '</span><span class="sx-so-tx"><span class="sx-so-tn">' + nm + '</span><b data-so="' + key + '">0</b></span></div>';
}
D.BUILD.sort = function () {
  var cat = function (k) { return '<span class="sx-so-tg" style="--fg:' + K.CAT[k].fg + ';--bg:' + K.CAT[k].bg + '">' + ic(K.CAT[k].ic) + '</span>'; };
  var flyers = SO_FLY.map(function (f, i) { return '<span class="sx-so-t" data-c="' + f.c + '" style="--ts:' + (0.07 + i * 0.075).toFixed(3) + '">' + K.logoTok(f.logo) + '</span>'; }).join('');
  var top = '<div class="sx-so-top"><div class="sx-so-km"><div class="sx-so-kira" data-kira data-eyes="open" aria-hidden="true"></div>' +
    spark('sx-so-sa sx-so-sg') + spark('sx-so-sb sx-so-sg') + spark('sx-so-sc sx-so-sn') + spark('sx-so-sd sx-so-sn') + spark('sx-so-se sx-so-sg') + '</div>' +
    '<div class="sx-so-bub"><h3>I filed <b data-so="auto">0</b> of them myself.</h3><p><span data-so="left">' + SO_FOUND + '</span> wait for you. Let\u2019s sort three together now.</p></div></div>';
  var file = '<div class="sx-so-file"><span class="sx-so-fico">' + ic('file-text') + '</span><span class="sx-so-fn"><b>HSBC Malaysia \u2022\u20220117</b><small>1 to 30 Nov 2026</small></span><span class="sx-so-org">' + flyers + '</span></div>';
  var sum = '<div class="sx-so-sum"><h4>Filed for you</h4><div class="sx-so-grid">' +
    tile('trans', 'Transport', cat('trans')) + tile('food', 'Food', cat('food')) + tile('groc', 'Groceries', cat('groc')) +
    tile('sort', 'To sort', '<span class="sx-so-tg sx-so-tgs">' + ic('inbox') + '</span>', 'sx-so-tls') + '</div>' +
    '<p class="sx-so-line"><span>' + SO_FOUND + ' transactions found</span> \u00b7 <span><b data-so="auto2">0</b> auto-categorised</span> \u00b7 <span><b data-so="left2">' + SO_FOUND + '</b> need a category</span></p></div>';
  var cta = '<div class="sx-so-cta">' + K.btn('Sort three now', { icon: 'arrow-right', wide: true, attr: 'tabindex="-1"' }) + K.btn('Sort them later', { v: 'ghost', wide: true, attr: 'tabindex="-1"' }) + '</div>';
  return '<div class="sx-so-in">' + K.screen(top + file + sum + cta) + '</div>';
};
D.DUR.sort = 8000;

D.MEASURE.sort = function (el) {
  K.withP1(el, function () {
    var sc = K.scaleOf(el), org = el.querySelector('.sx-so-org');
    if (!org) return;
    var fr = org.getBoundingClientRect(), ox = fr.left + fr.width / 2, oy = fr.top + fr.height / 2;
    list(el, '.sx-so-t').forEach(function (t) {
      var tg = el.querySelector('.sx-so-tile[data-c="' + t.dataset.c + '"] .sx-so-tok');
      if (!tg) return;
      var r = tg.getBoundingClientRect();
      t.style.setProperty('--fx', (((r.left + r.width / 2) - ox) / sc).toFixed(1) + 'px');
      t.style.setProperty('--fy', (((r.top + r.height / 2) - oy) / sc).toFixed(1) + 'px');
    });
  });
};

function put(el, key, v) {
  var o = el.__so || (el.__so = {});
  var n = o[key] || (o[key] = list(el, '[data-so="' + key + '"]'));
  var s = String(v), prev = n[0] && n[0].textContent;
  if (prev === s) return;
  n.forEach(function (b) {
    b.textContent = s;
    if (el.__soHot && !K.RM) K.bump(b);
  });
}
D.UPDATE.sort = function (el, p) {
  var f = clamp((p - 0.12) / 0.72, 0, 1), e = 1 - Math.pow(1 - f, 1.6);
  var auto = Math.round(SO_AUTO * (f * 0.55 + e * 0.45)), c = { food: 0, groc: 0, trans: 0 }, i;
  for (i = 0; i < auto; i++) c[SO_SEQ[i]]++;
  el.__soHot = p > 0 && p < 1;
  put(el, 'auto', auto); put(el, 'auto2', auto); put(el, 'left', SO_FOUND - auto); put(el, 'left2', SO_FOUND - auto); put(el, 'sort', SO_FOUND - auto);
  put(el, 'food', c.food); put(el, 'groc', c.groc); put(el, 'trans', c.trans);
  var k = el.__kira || (el.__kira = el.querySelector('[data-kira]'));
  if (k && Kira) {
    if (p >= 0.88 && !el.__cheer && !K.RM) { el.__cheer = 1; Kira.hop(k, { height: 10 }); }
    else if (p < 0.1) el.__cheer = 0;
  }
};
