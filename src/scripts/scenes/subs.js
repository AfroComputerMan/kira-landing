import { kit as K, defs as D } from './core.js';

var ic = K.ic, esc = K.esc, money = K.money, clamp = K.clamp, list = K.list, RM = K.RM;

function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function plural(n, noun) { return n + ' ' + noun + (n === 1 ? '' : 's'); }
function set(node, text) { if (node && node.textContent !== text) node.textContent = text; }
function attr(node, name, value) { if (node && node.getAttribute(name) !== value) node.setAttribute(name, value); }

var SU_NAME = 'PUREFIT GYM KLCC', SU_DESC = 'VISA POS PUREFIT GYM KLCC', SU_AMT = 138, SU_ACCOUNT = 'HSBC Malaysia \u00B7\u00B7\u00B74117';
var SU_CAD = [
  { id: 'weekly', label: 'Weekly', per: 'a week', kind: 'a weekly subscription', next: 'Thu, 19 Nov' },
  { id: 'monthly', label: 'Monthly', per: 'a month', kind: 'a monthly subscription', next: 'Sat, 12 Dec' },
  { id: 'every2Months', label: 'Every 2 months', per: 'every 2 months', kind: 'a subscription every 2 months', next: 'Tue, 12 Jan' },
  { id: 'every3Months', label: 'Every 3 months', per: 'every 3 months', kind: 'a subscription every 3 months', next: 'Fri, 12 Feb' },
  { id: 'every6Months', label: 'Every 6 months', per: 'every 6 months', kind: 'a subscription every 6 months', next: 'Wed, 12 May' },
  { id: 'yearly', label: 'Yearly', per: 'a year', kind: 'a yearly subscription', next: 'Fri, 12 Nov' }
];
function suCad(id) { return SU_CAD.filter(function (c) { return c.id === id; })[0] || SU_CAD[1]; }

D.BUILD.subs = function () {
  var head = '<header class="sx-su-hd"><span class="sx-su-rb" aria-hidden="true">' + ic('chevron-left') + '</span><div><h3>To sort</h3><p>62% sorted \u00B7 15 left</p></div></header>';
  var rowc = '<div class="sx-su-card sx-su-rowc"><div class="sx-su-r1"><span class="sx-su-tw"><span class="ap-tok sx-su-ftok">' + K.catTok('unc', 'sx-su-unc') + K.catTok('health', 'sx-su-fin') + '</span>' +
    '<span class="sx-su-bk"><img src="' + K.IMG + 'hsbc-malaysia.webp" alt="" width="64" height="64"></span></span>' +
    '<div class="sx-su-ri"><small>' + SU_ACCOUNT + '</small><b class="sx-su-fu">Filed under Health</b></div></div>' +
    '<p class="sx-su-desc">' + esc(SU_DESC) + '</p>' +
    '<div class="sx-su-r3"><span>Thu, 12 Nov 2026</span><b>-RM\u00a0' + money(SU_AMT) + '</b></div></div>';
  var chips = SU_CAD.map(function (c) {
    return '<button type="button" class="ap-chip sx-su-cd' + (c.id === 'monthly' ? ' ap-on' : '') + '" data-cad="' + c.id + '" aria-pressed="' + (c.id === 'monthly') + '">' + c.label + '</button>';
  }).join('');
  var ask = '<div class="sx-su-q sx-su-ask" data-q="ask"><div class="sx-su-qh"><span class="sx-su-qt">' + ic('repeat') + '</span><b>Is ' + SU_NAME + ' a subscription?</b></div>' +
    '<p class="sx-su-qb">Kira saw it every month: 12 Sep, 12 Oct and 12 Nov. One answer covers these 3 charges and the ones to come.</p>' +
    '<p class="sx-su-lbl">How often</p><div class="sx-su-cads">' + chips + '</div>' +
    K.btn('<span class="sx-su-yl">Yes, monthly</span>', { icon: 'check', wide: true, cls: 'sx-yes' }) +
    '<div class="sx-su-exits">' + K.btn('Not a subscription', { v: 'secondary', size: 'sm', wide: true, cls: 'sx-no' }) + K.btn('Skip', { v: 'quiet', size: 'sm', wide: true, cls: 'sx-skip' }) + '</div></div>';
  var saved = '<div class="sx-su-q sx-su-saved" data-q="yes" role="status"><span class="sx-su-sv">' + ic('circle-check') + '</span><div class="sx-su-sb"><b class="sx-su-st"></b><p class="sx-su-sp"></p>' +
    '<span class="sx-su-see">See it in Subscriptions' + ic('chevron-right') + '</span></div></div>';
  var declined = '<div class="sx-su-q sx-su-declined" data-q="no" role="status"><span class="sx-su-dv">' + ic('circle-slash') + '</span><div class="sx-su-sb"><b>Kira won\u2019t ask about ' + SU_NAME + ' again</b>' +
    '<p>Its charges stay plain transactions. Any of its rows can still become a subscription from the row itself.</p></div></div>';
  var again = '<button type="button" class="sx-su-again" hidden>' + ic('undo-2') + 'Try another answer</button>';
  return K.screen(head + rowc + '<div class="sx-su-slot">' + ask + saved + declined + '</div>') + again;
};
D.DUR.subs = 5200;

function subsView(el) {
  var p = el.__p == null ? 1 : el.__p, ans = el.getAttribute('data-ans') || '', cad = suCad(el.getAttribute('data-cad') || 'monthly');
  var q = el.__q || (el.__q = {
    slot: el.querySelector('.sx-su-slot'), yl: el.querySelector('.sx-su-yl'), st: el.querySelector('.sx-su-st'), sp: el.querySelector('.sx-su-sp'),
    chips: list(el, '.sx-su-cd'), again: el.querySelector('.sx-su-again')
  });
  q.slot.inert = p < 0.3 && !ans;
  set(q.yl, 'Yes, ' + cad.label.toLowerCase());
  set(q.st, SU_NAME + ' is ' + cad.kind);
  set(q.sp, 'RM\u00a0' + money(SU_AMT) + ' ' + cad.per + ', next around ' + cad.next + '. It covers its 3 charges and the ones to come.');
  q.chips.forEach(function (c) {
    var on = c.getAttribute('data-cad') === cad.id;
    c.classList.toggle('ap-on', on);
    attr(c, 'aria-pressed', on ? 'true' : 'false');
  });
  q.again.hidden = !ans;
}

D.UPDATE.subs = function (el, p) { if (p < 0.05) el.removeAttribute('data-cad'); el.__p = p; subsView(el); };
D.WIRE.subs = function (el) {
  var yes = el.querySelector('.sx-yes'), no = el.querySelector('.sx-no'), skip = el.querySelector('.sx-skip'), again = el.querySelector('.sx-su-again');
  function answer(v, focus) {
    if (v) el.setAttribute('data-ans', v); else { el.removeAttribute('data-ans'); el.setAttribute('data-cad', 'monthly'); }
    subsView(el);
    if (focus) focus.focus({ preventScroll: true });
  }
  list(el, '.sx-su-cd').forEach(function (c) {
    c.addEventListener('click', function () { el.setAttribute('data-cad', c.getAttribute('data-cad')); subsView(el); });
  });
  yes.addEventListener('click', function () { answer('yes', again); });
  no.addEventListener('click', function () { answer('no', again); });
  skip.addEventListener('click', function () { answer('skip', again); });
  again.addEventListener('click', function () { answer('', yes); });
  new MutationObserver(function () { subsView(el); }).observe(el, { attributes: true, attributeFilter: ['data-ans'] });
};

var LIMIT = 600, DAYS = 9, PERIOD = '25 Nov to 24 Dec · 9 days to go', REFILL = 'Fri, 25 Dec';
var SPENDS = [
  { nm: 'GrabFood', logo: 'grabfood', amt: 64.5, date: '2026-12-12', pm: 'Card', s: 0.1 },
  { nm: 'Kopitiam Ah Seng', amt: 58.2, date: '2026-12-09', pm: 'DuitNow', s: 0.19 },
  { nm: 'Starbucks', logo: 'starbucks', amt: 42.8, date: '2026-12-14', pm: 'Card', s: 0.28 }
];
var REST = { n: 12, sum: 154.5, s: 0.37 };
var FOUND = [
  { nm: 'Raya fund', moves: 3, last: '4 Dec', s: 0.58 },
  { nm: 'Penang trip', moves: 2, last: '11 Dec', s: 0.64 }
];
var BANK = 'Maybank ····4821', PLACE = 'Maybank';
var GLASS = 'M22 14H50V22C60 26 62 32 62 40V58C62 64 58 68 52 68H20C14 68 10 64 10 58V40C10 32 12 26 22 22V14Z';

function glassSvg() {
  var coins = '';
  for (var i = 0; i < 10; i++) coins += '<rect class="co" x="19" y="' + (60 - 3.9 * i).toFixed(1) + '" width="34" height="5" rx="2.5"/>';
  return '<svg class="sx-sp-glass" viewBox="0 0 72 72" aria-hidden="true" focusable="false"><path class="gl" d="' + GLASS + '"/><g class="cs">' + coins + '</g>' +
    '<rect x="18" y="3" width="36" height="10" rx="3" fill="#8A4B2A"/><rect x="29" y="6.5" width="14" height="3" rx="1.5" fill="#3B2414"/></svg>';
}
function pill() {
  return '<span class="sx-sp-pill is-full"><span class="i-full">' + ic('sunrise') + '</span><span class="i-ok">' + ic('leaf') + '</span><span class="i-tight">' + ic('hourglass') + '</span><em>Full</em></span>';
}
function spendRow(o) {
  var tok = '<span class="sx-sp-tw">' + K.tok({ logo: o.logo, cat: 'food' }) + '<img class="sx-sp-bk" src="' + K.IMG + 'maybank.webp" alt="" width="64" height="64"></span>';
  return '<div class="sx-sp-r" style="--s:' + o.s + '"><ul>' + K.row({ tok: tok, title: esc(o.nm), sub: '<span>Food</span>' + K.badge(o.pm, 'muted'), amt: '-RM\u00a0' + money(o.amt), date: o.date }) + '</ul></div>';
}
function foundRow(f, i) {
  return '<button type="button" class="sx-sp-fr is-tk" role="checkbox" aria-checked="true" data-i="' + i + '" style="--s:' + f.s + '"><span class="sx-sp-tb">' + ic('check') + '</span>' +
    '<span class="sx-sp-ft"><b>' + esc(f.nm) + '</b><small>' + plural(f.moves, 'move') + ' in · last ' + f.last + '</small></span></button>';
}
function linkedRow(f, i) {
  return '<div class="sx-sp-lr" data-i="' + i + '"><span class="sx-sp-ck">' + ic('circle-check') + '</span><span class="sx-sp-ft"><b>' + esc(f.nm) + '</b><small>Linked to your ' + esc(f.nm) + ' pocket</small></span></div>';
}

D.BUILD.spend = function () {
  var a = '<section class="sx-sp-pg sx-sp-a" aria-label="Food budget"><header class="sx-sp-hd"><span class="sx-sp-rb" aria-hidden="true">' + ic('chevron-left') + '</span><div><h3>Food</h3><p>' + PERIOD + '</p></div><span class="sx-sp-rb" aria-hidden="true">' + ic('pencil') + '</span></header>' +
    '<div class="ap-card sx-sp-hero"><div class="sx-sp-top">' + glassSvg() + '<div class="sx-sp-fig"><p class="sx-sp-amt"><span>RM</span><b class="sx-sp-left">' + money(LIMIT) + '</b></p><p class="sx-sp-of">left of RM ' + money(LIMIT) + '</p>' + pill() + '</div></div>' +
    '<div class="sx-sp-day">' + ic('calendar') + '<p>About RM <span class="sx-sp-pd">' + money(LIMIT / DAYS) + '</span> a day until ' + REFILL + '</p></div></div>' +
    '<div class="sx-sp-sec"><h4>What it went on</h4><span class="sx-sp-spent" hidden>RM 0.00 spent</span></div>' +
    '<div class="sx-sp-rows"><p class="sx-sp-none">Nothing spent in this period yet.</p>' + SPENDS.map(spendRow).join('') +
    '<div class="sx-sp-more" style="--s:' + REST.s + '"><span>' + REST.n + ' more · -RM ' + money(REST.sum) + '</span>' + K.btn('See all', { v: 'ghost', size: 'sm' }).replace('<button', '<button tabindex="-1" aria-hidden="true"') + '</div></div></section>';
  var b = '<section class="sx-sp-pg sx-sp-b" aria-label="Tabungs found"><header class="sx-sp-hd"><span class="sx-sp-rb" aria-hidden="true">' + ic('chevron-left') + '</span><div><h3>Tabungs found</h3><p>In ' + BANK + ', from your statements. Pick the ones to add as pockets.</p></div></header>' +
    '<div class="sx-sp-card sx-sp-new"><h4>New</h4>' + FOUND.map(foundRow).join('') + '</div>' +
    '<p class="sx-sp-cap" style="--s:.7">Each goes inside ' + PLACE + ' as a pocket you top up yourself.</p>' +
    '<div class="sx-sp-card sx-sp-lk" hidden><h4>Already pockets</h4>' + FOUND.map(linkedRow).join('') + '</div>' +
    '<div class="sx-sp-beta" style="--s:.74">' + ic('flask-conical') + '<p>Beta: Kira spots Maybank tabungs so far.</p></div>' +
    '<div class="sx-sp-go" style="--s:.78">' + K.btn('Add 2 pockets', { icon: 'plus', wide: true, cls: 'sx-add sx-sp-add' }) + '<span class="sx-sp-nn" aria-hidden="true">Not now</span></div></section>';
  return K.screen('<div class="sx-sp-stack">' + a + b + '</div>');
};
D.DUR.spend = 7600;

function spendView(el, p) {
  var q = el.__q || (el.__q = {
    left: el.querySelector('.sx-sp-left'), pd: el.querySelector('.sx-sp-pd'), spent: el.querySelector('.sx-sp-spent'), pill: el.querySelector('.sx-sp-pill'),
    glass: el.querySelector('.sx-sp-glass'), coins: list(el, '.sx-sp-glass .co'), none: el.querySelector('.sx-sp-none'), pillWord: el.querySelector('.sx-sp-pill em')
  });
  var spent = 0;
  SPENDS.forEach(function (r) { spent += r.amt * ease((p - r.s) / 0.07); });
  spent += REST.sum * ease((p - REST.s) / 0.07);
  spent = Math.round(spent * 100) / 100;
  var left = Math.round((LIMIT - spent) * 100) / 100;
  set(q.left, money(left));
  set(q.pd, money(Math.round(left / DAYS * 100) / 100));
  q.spent.hidden = spent === 0;
  set(q.spent, 'RM ' + money(spent) + ' spent');
  q.none.style.opacity = String(1 - ease((p - 0.08) / 0.03));
  var coins = spent === 0 ? 10 : clamp(Math.round(left * 10 / LIMIT), 1, 10);
  q.coins.forEach(function (c, i) { c.style.display = i < coins ? '' : 'none'; });
  var state = spent === 0 ? 'full' : left * 60 < LIMIT * 27 ? 'tight' : 'ok';
  var cls = 'sx-sp-pill is-' + state;
  if (q.pill.className !== cls) q.pill.className = cls;
  q.glass.setAttribute('class', 'sx-sp-glass is-' + state);
  set(q.pillWord, state === 'full' ? 'Full' : state === 'tight' ? 'Tight' : 'On track');
  attr(el, 'data-pg', p >= 0.55 ? 'b' : p < 0.45 ? 'a' : 'x');
  if (p < 0.45 && el.__reset && el.hasAttribute('data-added')) el.__reset();
}
D.UPDATE.spend = function (el, p) { spendView(el, p); };

D.WIRE.spend = function (el) {
  var rows = list(el, '.sx-sp-fr'), add = el.querySelector('.sx-add'), linked = list(el, '.sx-sp-lr'), lk = el.querySelector('.sx-sp-lk');
  function count() { return rows.filter(function (r) { return r.classList.contains('is-tk'); }).length; }
  function label() {
    var n = el.hasAttribute('data-added') ? 0 : count();
    var node = add.lastChild;
    var text = 'Add ' + plural(n, 'pocket');
    if (node && node.nodeType === 3) { if (node.nodeValue !== text) node.nodeValue = text; } else add.appendChild(document.createTextNode(text));
    add.classList.toggle('is-none', n === 0);
    add.setAttribute('aria-disabled', n === 0 && !add.classList.contains('is-added') ? 'true' : 'false');
  }
  function undo() {
    add.classList.remove('is-added');
    el.removeAttribute('data-added');
    lk.hidden = true;
    label();
  }
  el.__reset = function () {
    undo();
    rows.forEach(function (r) { r.classList.add('is-tk'); r.setAttribute('aria-checked', 'true'); });
    label();
  };
  rows.forEach(function (r) {
    r.addEventListener('click', function () {
      if (el.hasAttribute('data-added')) return;
      var on = !r.classList.contains('is-tk');
      r.classList.toggle('is-tk', on);
      r.setAttribute('aria-checked', on ? 'true' : 'false');
      label();
    });
  });
  add.addEventListener('click', function () {
    if (add.classList.contains('is-added')) { undo(); return; }
    if (count() === 0) return;
    linked.forEach(function (l, i) { l.hidden = !rows[i].classList.contains('is-tk'); });
    add.classList.add('is-added');
    el.setAttribute('data-added', '');
    lk.hidden = false;
    label();
  });
  label();
};
