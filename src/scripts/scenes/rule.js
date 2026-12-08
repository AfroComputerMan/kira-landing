import { kit as K, defs as D } from './core.js';

var esc = K.esc, ic = K.ic;

var DESC = 'VISA POS SQ *KDAI SDN BHD';
var WORDS = DESC.split(/[\s*]+/).filter(Boolean);
var HIT = 'KDAI';
var ACCOUNT = 'HSBC Malaysia \u00B7\u00B7\u00B7\u00B74117';
var CATS = [['Food', 'utensils'], ['Transport', 'car'], ['Groceries', 'shopping-basket'], ['Bills', 'zap'], ['Shopping', 'shopping-bag'], ['Transfers', 'arrow-up-down'], ['Income', 'trending-up'], ['Fees', 'credit-card'], ['Entertainment', 'music']];
var NEWEST = [{ d: '28 Oct', a: K.rm(11.5) }, { d: '21 Oct', a: K.rm(9.8) }, { d: '14 Oct', a: K.rm(12.4) }];
var COUNT = 5;

function sw(a, b) { return '<span class="sx-ru-sw"><span class="a">' + a + '</span><span class="b">' + b + '</span></span>'; }
function hit(text) { return esc(text).replace(HIT, '<b>' + HIT + '</b>'); }
function bank() { return '<span class="sx-ru-bk"><img src="' + K.IMG + 'hsbc-malaysia.webp" alt="" width="64" height="64"></span>'; }

function header() {
  return '<div class="sx-ru-hd"><span class="sx-ru-rb">' + ic('chevron-left') + '</span>' +
    '<div class="sx-ru-tt"><h3>To sort</h3><p>' + sw('60% sorted \u00B7 16 left', '62% sorted \u00B7 15 left') + '</p></div>' +
    K.btn('Sort mode', { v: 'quiet', size: 'sm', icon: 'layers' }) + '</div>';
}

function progress() {
  var ticks = [50, 75, 90];
  return '<div class="sx-ru-prog"><div class="sx-ru-line"><div class="sx-ru-bar"><i></i></div>' +
    ticks.map(function (t) { return '<b class="sx-ru-tk' + (t <= 60 ? ' is-pass' : '') + '" style="--x:' + t + '">' + (t <= 60 ? ic('check') : '') + '</b>'; }).join('') + '</div>' +
    '<div class="sx-ru-nums"><span class="sx-ru-nx">' + sw('Next: 75% in 6 more', 'Next: 75% in 5 more') + '</span>' +
    ticks.map(function (t) { return '<em' + (t <= 60 ? ' class="is-pass"' : '') + ' style="--x:' + t + '">' + t + '</em>'; }).join('') + '</div></div>';
}

function rowCard() {
  return '<div class="sx-ru-card sx-ru-rowc"><div class="sx-ru-r1">' +
    '<span class="sx-ru-tw"><span class="ap-tok sx-ru-ftok">' + K.catTok('unc', 'sx-ru-unc') + K.catTok('food', 'sx-ru-fin') + '</span>' + bank() + '</span>' +
    '<div class="sx-ru-ri"><small>' + ACCOUNT + '</small><b class="sx-ru-fu">Filed under Food</b></div></div>' +
    '<p class="sx-ru-desc">' + esc(DESC) + '</p>' +
    '<div class="sx-ru-r3"><span>Mon, 9 Nov 2026</span><b>' + K.rm(18.9) + '</b></div></div>';
}

function catChip(c) {
  var label = c[0];
  if (label !== 'Food') return '<span class="sx-ru-cw">' + K.chip(label, { icon: c[1] }) + '</span>';
  var off = K.chip(label, { icon: c[1] }).replace('class="ap-chip"', 'class="ap-chip u"');
  var on = K.chip(label, { solid: true, icon: 'check' }).replace('class="ap-chip is-solid"', 'class="ap-chip is-solid s"');
  return '<span class="sx-ru-cw sx-ru-food">' + off + on + '</span>';
}

function pick() {
  return '<h4 class="sx-ru-h">Pick a category</h4><div class="sx-ru-chips">' + CATS.map(catChip).join('') +
    '<span class="sx-ru-cw"><span class="ap-chip is-acc">' + ic('plus') + 'New category</span></span></div>' +
    '<div class="sx-ru-skip">' + K.btn('Skip', { v: 'secondary', icon: 'skip-forward' }) + '</div>';
}

function preview() {
  var rows = NEWEST.map(function (m, i) {
    return '<div class="sx-ru-mr" style="--s:' + (0.29 + i * 0.025).toFixed(3) + '"><span class="d">' + m.d + '</span><span class="t">' + hit(DESC) + '</span><span class="m">' + m.a + '</span></div>';
  }).join('');
  return '<div class="sx-ru-pv"><div class="sx-ru-pt">' + sw('Counting the matches\u2026', 'Matches ' + COUNT + ' transactions') + K.btn('See all', { v: 'ghost', size: 'sm', cls: 'sx-ru-all' }) + '</div>' +
    '<div class="sx-ru-pb"><div class="sx-ru-tbl">' + rows + '</div></div></div>';
}

function similar() {
  var words = WORDS.map(function (w) { return '<span class="sx-ru-w"><span class="ap-chip' + (w === HIT ? ' sx-ru-sel' : '') + '">' + esc(w) + '</span></span>'; }).join('');
  var seg = ['Money in', 'Money out', 'Both'].map(function (l) { return '<span class="sx-ru-sg' + (l === 'Money out' ? ' sx-ru-sel' : '') + '"><i>' + l + '</i></span>'; }).join('');
  return '<div class="sx-ru-card sx-ru-sim">' +
    '<div class="sx-ru-sh"><span class="sx-ru-sp">' + ic('sparkles') + '</span><div><b>Sort similar transactions too?</b><small>Tap the words they share on your statement.</small></div></div>' +
    '<div class="sx-ru-words">' + words + '</div>' +
    '<div class="sx-ru-pat">' + K.btn('Use a pattern instead', { v: 'ghost', size: 'sm', icon: 'regex' }) + '</div>' +
    '<p class="sx-ru-lbl">Applies to</p><div class="sx-ru-seg">' + seg + '</div>' +
    preview() +
    '<div class="sx-ru-bt">' + K.btn('Not now', { v: 'secondary', cls: 'sx-ru-b2' }) + K.btn(sw('Apply', 'Apply to ' + COUNT), { v: 'primary', icon: 'check', cls: 'sx-ru-b3 sx-ru-apply' }) + '</div></div>';
}

function toSort() {
  return '<div class="sx-ru-pg sx-ru-pg1"><div class="sx-ru-sc">' + header() + progress() + rowCard() +
    '<div class="sx-ru-stack"><div class="sx-ru-a">' + pick() + '</div><div class="sx-ru-b">' + similar() + '</div></div>' +
    '</div></div>';
}

function tok(inner) { return '<span class="sx-ru-tw">' + inner + bank() + '</span>'; }
function group(day, total, row) {
  return '<section class="sx-ru-g"><div class="sx-ru-gh"><span>' + day + '</span><span>' + total + '</span></div><ul class="sx-ru-gc">' + row + '</ul></section>';
}
function filedRow(title, cat, token, amt) {
  return K.row({ tok: tok(token), title: esc(title), sub: '<span>' + cat + '</span>' + K.badge('Card', 'muted'), amt: amt });
}
function flipRow(amt, s, cls) {
  var token = '<span class="ap-tok sx-ru-ftok">' + K.catTok('unc', 'sx-ru-unc') + K.catTok('food', 'sx-ru-fin') + '</span>';
  var line = function (cat) { return '<span>' + cat + '</span>' + K.badge('Card', 'muted'); };
  return K.row({ cls: 'sx-ru-fl' + (cls ? ' ' + cls : ''), style: '--s:' + s, tok: tok(token), title: esc(DESC), sub: sw(line('Uncategorized'), line('Food')), amt: amt });
}

function activity() {
  var flt = '<div class="sx-ru-flt"><span class="sx-ru-pill">' + ic('layers') + 'All accounts' + ic('chevron-down') + '</span><span class="sx-ru-pill">' + ic('tags') + 'All categories' + ic('chevron-down') + '</span></div>';
  var days = [
    group('Mon, 9 Nov', K.rm(18.9), flipRow(K.rm(18.9), 0.12, 'sx-ru-f0')),
    group('Wed, 4 Nov', K.rm(32.45), filedRow('99 Speedmart', 'Groceries', K.logoTok('99-speedmart'), K.rm(32.45))),
    group('Wed, 28 Oct', K.rm(11.5), flipRow(K.rm(11.5), 0.5)),
    group('Wed, 21 Oct', K.rm(9.8), flipRow(K.rm(9.8), 0.56)),
    group('Wed, 14 Oct', K.rm(12.4), flipRow(K.rm(12.4), 0.62)),
    group('Wed, 7 Oct', K.rm(10.6), flipRow(K.rm(10.6), 0.68))
  ];
  return '<div class="sx-ru-pg sx-ru-pg2"><div class="sx-ru-sc">' + flt + '<div class="sx-ru-gs">' + days.join('') + '</div></div></div>' +
    '<div class="sx-ru-snack" role="status">' + ic('circle-check') + '<span>' + (COUNT + 1) + ' transactions filed under Food</span></div>';
}

D.BUILD.rule = function () {
  return '<div class="sx-ru-in" role="img" aria-label="The Kira app. A rule for rows with KDAI in the text, money out, filed under Food. Older rows with that text change from Uncategorized to Food.">' +
    '<div class="sx-ru-ph" inert>' + K.screen(toSort(), { tabs: 'none' }) + '</div>' +
    '<div class="sx-ru-ph" inert>' + K.screen(activity(), { tabs: 'activity' }).replace('class="ap-on"', 'class="ap-on sx-ru-act"') + '</div></div>';
};
D.DUR.rule = 12000;
