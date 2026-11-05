'use strict';
// Kira Kira hero: a messy statement drops resolution, tilts to isometric and pours into a shophouse.
// Everything in the scene is drawn into a low-res Uint32 framebuffer and scaled up with nearest
// neighbour, so every edge stays a hard pixel edge.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s) => document.querySelector(s);

  // ---------- colour ----------
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const hex = (a) => '#' + a.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const U = (h) => { const [r, g, b] = rgb(h); return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0; };
  const lum = (h) => { const [r, g, b] = rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const K = { cream: '#f7f3ec', white: '#ffffff', border: '#e4dccd', green: '#1f5e45', greenD: '#16463a', orange: '#e2703a', ink: '#1b2420', ink2: '#5b655f' };
  const CREAM = U(K.cream), INK = U(K.ink);

  // ---------- pixel fonts (5x7 and 3x5) ----------
  const F5 = {}, F3 = {};
  const def = (F, src) => src.trim().split(/\n/).forEach((l) => { const [ch, ...rows] = l.trim().split(' '); F[ch === '_' ? ' ' : ch] = rows; });
  def(F5, `
A 01110 10001 10001 11111 10001 10001 10001
B 11110 10001 10001 11110 10001 10001 11110
C 01110 10001 10000 10000 10000 10001 01110
D 11110 10001 10001 10001 10001 10001 11110
E 11111 10000 10000 11110 10000 10000 11111
F 11111 10000 10000 11110 10000 10000 10000
G 01110 10001 10000 10111 10001 10001 01111
H 10001 10001 10001 11111 10001 10001 10001
I 01110 00100 00100 00100 00100 00100 01110
J 00111 00010 00010 00010 00010 10010 01100
K 10001 10010 10100 11000 10100 10010 10001
L 10000 10000 10000 10000 10000 10000 11111
M 10001 11011 10101 10101 10001 10001 10001
N 10001 10001 11001 10101 10011 10001 10001
O 01110 10001 10001 10001 10001 10001 01110
P 11110 10001 10001 11110 10000 10000 10000
Q 01110 10001 10001 10001 10101 10010 01101
R 11110 10001 10001 11110 10100 10010 10001
S 01111 10000 10000 01110 00001 00001 11110
T 11111 00100 00100 00100 00100 00100 00100
U 10001 10001 10001 10001 10001 10001 01110
V 10001 10001 10001 10001 10001 01010 00100
W 10001 10001 10001 10101 10101 10101 01010
X 10001 10001 01010 00100 01010 10001 10001
Y 10001 10001 01010 00100 00100 00100 00100
Z 11111 00001 00010 00100 01000 10000 11111
0 01110 10001 10011 10101 11001 10001 01110
1 00100 01100 00100 00100 00100 00100 01110
2 01110 10001 00001 00010 00100 01000 11111
3 11111 00010 00100 00010 00001 10001 01110
4 00010 00110 01010 10010 11111 00010 00010
5 11111 10000 11110 00001 00001 10001 01110
6 00110 01000 10000 11110 10001 10001 01110
7 11111 00001 00010 00100 01000 01000 01000
8 01110 10001 10001 01110 10001 10001 01110
9 01110 10001 10001 01111 00001 00010 01100
. 0 0 0 0 0 0 1
, 00 00 00 00 00 01 10
' 1 1 0 0 0 0 0
/ 00001 00010 00010 00100 01000 01000 10000
- 0000 0000 0000 1111 0000 0000 0000
_ 000 000 000 000 000 000 000`);
  def(F3, `
A 010 101 111 101 101
B 110 101 110 101 110
C 011 100 100 100 011
D 110 101 101 101 110
E 111 100 110 100 111
F 111 100 110 100 100
G 011 100 101 101 011
H 101 101 111 101 101
I 111 010 010 010 111
K 101 101 110 101 101
L 100 100 100 100 111
M 10001 11011 10101 10001 10001
N 1001 1101 1011 1001 1001
O 010 101 101 101 010
P 110 101 110 100 100
R 110 101 110 101 101
S 011 100 010 001 110
T 111 010 010 010 010
U 101 101 101 101 111
Y 101 101 010 010 010
0 111 101 101 101 111
1 01 11 01 01 01
2 111 001 111 100 111
3 111 001 011 001 111
4 101 101 111 001 001
5 111 100 111 001 111
6 111 100 111 101 111
7 111 001 010 010 010
8 111 101 111 101 111
9 111 101 111 001 111
. 0 0 0 0 1
, 0 0 0 1 1
_ 0 0 0 0 0`);
  const measure = (F, s) => [...s].reduce((w, ch) => w + (F[ch] || F[' '])[0].length + 1, 0) - 1;
  // Calls plot(x, y) for every lit pixel; ys(i) gives a per-glyph y offset (crooked rows).
  const text = (F, s, x, y, plot, ys = () => 0) => {
    [...s].forEach((ch, i) => {
      const g = F[ch] || F[' '], dy = ys(i);
      g.forEach((row, r) => { for (let c = 0; c < row.length; c++) if (row[c] === '1') plot(x + c, y + r + dy, x); });
      x += g[0].length + 1;
    });
  };

  // ---------- sprites ----------
  const spr = (w, h, ox = 0, oy = 0) => ({ w, h, ox, oy, d: new Uint32Array(w * h) });
  const put = (s, x, y, c) => { if (x >= 0 && y >= 0 && x < s.w && y < s.h) s.d[y * s.w + x] = c; };
  const get = (s, x, y) => (x >= 0 && y >= 0 && x < s.w && y < s.h ? s.d[y * s.w + x] : 0);
  const blit = (dst, src, x, y) => {
    x = Math.round(x); y = Math.round(y);
    const x0 = Math.max(0, -x), y0 = Math.max(0, -y), x1 = Math.min(src.w, dst.w - x), y1 = Math.min(src.h, dst.h - y);
    for (let j = y0; j < y1; j++) {
      let si = j * src.w + x0, di = (j + y) * dst.w + x0 + x;
      for (let i = x0; i < x1; i++, si++, di++) { const c = src.d[si]; if (c) dst.d[di] = c; }
    }
  };
  const blitAt = (dst, src, ax, ay) => blit(dst, src, Math.round(ax) - src.ox, Math.round(ay) - src.oy);
  const crop = (s) => {
    let x0 = s.w, y0 = s.h, x1 = -1, y1 = -1;
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.d[y * s.w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return spr(1, 1);
    const o = spr(x1 - x0 + 1, y1 - y0 + 1, s.ox - x0, s.oy - y0);
    for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.d[y * o.w + x] = s.d[(y + y0) * s.w + x + x0];
    return o;
  };
  // Block mosaic: average opaque pixels per b*b block; blocks that are mostly empty drop out.
  const pixelate = (src, b, gap = 0) => {
    const o = spr(src.w, src.h, src.ox, src.oy);
    for (let by = 0; by < src.h; by += b) for (let bx = 0; bx < src.w; bx += b) {
      let r = 0, g = 0, bl = 0, n = 0, tot = 0;
      for (let y = by; y < Math.min(by + b, src.h); y++) for (let x = bx; x < Math.min(bx + b, src.w); x++) {
        tot++; const c = src.d[y * src.w + x];
        if (c) { r += c & 255; g += (c >> 8) & 255; bl += (c >>> 16) & 255; n++; }
      }
      if (n * 2 < tot) continue;
      const col = ((255 << 24) | (Math.round(bl / n) << 16) | (Math.round(g / n) << 8) | Math.round(r / n)) >>> 0;
      for (let y = by; y < Math.min(by + b - gap, src.h); y++) for (let x = bx; x < Math.min(bx + b - gap, src.w); x++) o.d[y * src.w + x] = col;
    }
    return o;
  };

  // ---------- isometric boxes, 2:1, drawn column by column ----------
  // World x runs down-right, y down-left, z up: screen = (x - y, (x + y) / 2 - z). X+Y, w and d stay even.
  const P = (x, y, z) => [x - y, (x + y) / 2 - z];
  const fc = (f, u, v) => (typeof f === 'function' ? f(u, v) : f);
  function box(s, X, Y, Z, w, d, h, st) {
    const Ax = s.ox + X - Y, Ay = s.oy + (X + Y) / 2 - Z - h;
    const Dx = Ax - d, Dy = Ay + d / 2, Cx = Dx + w, Bx = Ax + w, By = Ay + w / 2;
    for (let i = Dx; i < Bx; i++) {
      const top = i < Ax ? Dy - 1 - ((i - Dx) >> 1) : By - 1 - ((Bx - 1 - i) >> 1);
      const bot = i < Cx ? Dy + ((i - Dx) >> 1) : By + ((Bx - 1 - i) >> 1);
      const L = i < Cx;
      for (let y = top; y <= bot + h; y++) {
        let c;
        if (st.ol && (i === Dx || i === Bx - 1 || y === top || y === bot + h)) c = st.ol;
        else if (y <= bot) {
          if (h > 0 && y === bot && st.hl) c = st.hl;
          else { const dx = i + 0.5 - Ax, dy = y + 0.5 - Ay; c = fc(st.top, dy + dx / 2, dy - dx / 2); }
        } else c = fc(L ? st.left : st.right, L ? i - Dx : i - Cx, y - bot - 1);
        if (c) put(s, i, y, c);
      }
    }
  }
  const pal = (base, ol = mix(base, K.ink, 0.72)) => ({
    base, top: U(mix(base, K.white, 0.3)), left: U(base), right: U(mix(base, K.ink, 0.3)), ol: U(ol), hl: U(mix(base, K.white, 0.62)),
  });
  const cube = (c, p) => { const s = spr(2 * c, 2 * c, c, c); box(s, 0, 0, 0, c, c, c, p); return s; };
  // Card-flip frames: the cube squeezed to width w around its centre, outline restored on the new edges.
  const squeeze = (src, w, ol) => {
    const s = spr(w, src.h, w / 2, src.oy);
    for (let j = 0; j < w; j++) {
      const sc = Math.min(src.w - 1, Math.floor(((j + 0.5) * src.w) / w));
      let first = -1, last = -1;
      for (let y = 0; y < src.h; y++) { const c = src.d[y * src.w + sc]; if (c) { s.d[y * w + j] = c; if (first < 0) first = y; last = y; } }
      if (first >= 0) { s.d[first * w + j] = ol; s.d[last * w + j] = ol; if (j === 0 || j === w - 1) for (let y = first; y <= last; y++) s.d[y * w + j] = ol; }
    }
    return s;
  };

  // ---------- data: the statement (amounts from kit/brand.md merchants) ----------
  const CATS = [
    { label: 'BILLS', base: K.orange },
    { label: 'TRANSIT', base: K.green },
    { label: 'GROCERY', base: '#7fae45' },
    { label: 'FOOD', base: '#ebb840' },
  ];
  const ROWS = [
    ['GRAB', 12.5, 1], ['TNB', 132.15, 0], ['MYDIN', 86.4, 2], ['ZUS COFFEE', 13.9, 3], ['PETRONAS', 60, 1],
    ['UNIFI', 129, 0], ['99 SPEEDMART', 23.75, 2], ["TOUCH 'N GO", 50, 1], ['TEALIVE', 9.5, 3],
  ];
  const OPENING = 2742.55;
  const fmt = (n) => 'RM ' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  CATS.forEach((c, i) => { c.total = ROWS.filter((r) => r[2] === i).reduce((s, r) => s + r[1], 0); c.pal = pal(c.base); });
  const CLOSING = Math.round((OPENING - CATS.reduce((s, c) => s + c.total, 0)) * 100) / 100;
  const closePal = { top: U('#ffffff'), left: U('#efe8da'), right: U('#d6cbb6'), ol: INK, hl: U('#ffffff') };

  let seed = 7;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  // ---------- paper sprites ----------
  const PW = 168, PH = 166, PCX = 82, PCY = 80, TS = 6;
  const Z1 = 8 / (TS * Math.SQRT2); // tilt zoom so a 6px block lands as an 8px iso diamond
  const lines = [];
  {
    const crook = () => ({ dx: Math.round(rnd() * 5) - 2, dy: Math.round(rnd() * 2) - 1, kink: 2 + Math.floor(rnd() * 6), kd: rnd() < 0.5 ? -1 : 1, dx2: Math.round(rnd() * 4) - 2 });
    lines.push({ name: 'BAL B/F', amt: OPENING, cat: -1, y: 31, ...crook() });
    ROWS.forEach(([name, amt, cat], k) => lines.push({ name, amt, cat, y: 41 + 10 * k, ...crook() }));
    lines.push({ name: 'CLOSING BAL', amt: CLOSING, cat: -2, y: 136, ...crook(), dy: 0 });
  }
  const paperMask = (x, y) => {
    if (x < 0 || x > 163 || y < 0) return false;
    const tooth = x % 8, yb = 158 + (tooth < 4 ? tooth : 8 - tooth) - 2;
    if (y > yb) return false;
    if (x > 151 && y < x - 151) return false; // dog-ear cut
    return true;
  };
  function paperSource(tint, rowsToo = true) {
    const s = spr(PW, PH);
    const W = U('#fffdf8');
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      if (paperMask(x - 4, y - 4) && !paperMask(x, y)) s.d[y * PW + x] = U('#e2d8c5');
      if (paperMask(x, y)) s.d[y * PW + x] = W;
    }
    // crease and coffee ring
    for (let x = 1; x < 163; x++) { if (paperMask(x, 88)) put(s, x, 88, U('#efe7d9')); }
    const rc = [122, 62], R = 15;
    for (let y = rc[1] - 19; y <= rc[1] + 19; y++) for (let x = rc[0] - 19; x <= rc[0] + 19; x++) {
      if (!paperMask(x, y)) continue;
      const d = Math.hypot(x - rc[0] + 0.5, y - rc[1] + 0.5), a = Math.atan2(y - rc[1], x - rc[0]);
      if (Math.abs(d - R) < 1.1 && !(a > 2.2 && a < 2.7)) put(s, x, y, U(a > -1.2 && a < 0.9 ? '#c99b66' : '#d9b78c'));
      else if (d < R - 1 && hash(x, y) < 0.05) put(s, x, y, U('#f1e3cc'));
    }
    for (const [x, y] of [[140, 78], [141, 78], [140, 79], [141, 79], [142, 79], [141, 80], [104, 47], [105, 47]]) put(s, x, y, U('#d1a873'));
    // header
    const ink = (c) => (x, y) => put(s, x, y, U(c));
    text(F5, 'STATEMENT', 8, 8, ink(K.green));
    text(F3, 'PAGE 1', 156 - measure(F3, 'PAGE 1') - 6, 10, ink('#9aa098'));
    for (let x = 6; x < 158; x += 2) put(s, x, 18, U('#c9bfae'));
    text(F3, 'DESCRIPTION', 8, 22, ink('#8f948c'));
    text(F3, 'AMOUNT', 156 - measure(F3, 'AMOUNT'), 22, ink('#8f948c'));
    for (const L of lines) {
      const isRow = L.cat >= 0 || L.cat === -2;
      if (isRow && !rowsToo) continue;
      const c = L.cat >= 0 ? mix(K.ink, CATS[L.cat].base, tint) : K.ink;
      if (L.cat >= 0 && tint > 0) {
        const band = U(mix('#fffdf8', CATS[L.cat].base, 0.55 * tint));
        for (let y = L.y + L.dy - 1; y < L.y + L.dy + 8; y++) for (let x = 4; x < 160; x++) if (paperMask(x, y) && s.d[y * PW + x] === W) s.d[y * PW + x] = band;
      }
      const ys = (i) => (i >= L.kink ? L.kd : 0);
      text(F5, L.name, 8 + L.dx, L.y + L.dy, ink(c), ys);
      const a = fmt(L.amt);
      text(F5, a, 156 + L.dx2 - measure(F5, a), L.y + L.dy, ink(c), (i) => (i > 6 ? L.kd : 0));
      if (L.cat === -2) for (let x = 156 + L.dx2 - measure(F5, a); x <= 156 + L.dx2; x++) { put(s, x, L.y + 9, INK); put(s, x, L.y + 11, INK); }
    }
    for (let x = 6; x < 158; x += 2) put(s, x, 131, U('#c9bfae'));
    // outline the sheet and the folded corner
    const o = new Uint32Array(s.d);
    for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
      if (!paperMask(x, y)) continue;
      if (!paperMask(x - 1, y) || !paperMask(x + 1, y) || !paperMask(x, y - 1) || !paperMask(x, y + 1)) o[y * PW + x] = INK;
    }
    s.d.set(o);
    for (let y = 0; y <= 12; y++) for (let x = 151; x <= 151 + y; x++) put(s, x, y, x === 151 || y === 12 || x === 151 + y ? INK : U('#ece3d2'));
    return s;
  }

  // Bars: each category row collapses into a run of blocks, one block per RM 10.
  const COLS = Math.ceil(PW / TS), BROWS = Math.ceil(PH / TS);
  const tiles = [], tileMap = new Int16Array(COLS * BROWS).fill(-1);
  for (const L of lines) {
    if (L.cat === -1) continue;
    const by = Math.floor((L.y + L.dy + 3) / TS), bx0 = Math.floor((8 + L.dx) / TS);
    const n = L.cat === -2 ? 6 : Math.ceil(L.amt / 10);
    for (let k = 0; k < n; k++) {
      const t = { bx: bx0 + k, by, cat: L.cat, pal: L.cat >= 0 ? CATS[L.cat].pal : closePal };
      tileMap[by * COLS + t.bx] = tiles.length; tiles.push(t);
    }
  }

  // ---------- timeline (seconds) ----------
  const T = {
    head: [22, 16, 12, 9, 6, 4, 3, 2], headStep: 0.13,
    copy: [0.3, 0.5, 0.7], copyDur: 0.36,
    paper: [[1.45, 2, 0.35], [1.57, 3, 0.7], [1.69, 4, 1], [1.81, 6, 1]], bars: 1.93,
    dis0: 1.97, disSpan: 0.3,
    tilt0: 2.3, tiltDur: 0.9,
    lift0: 2.42, liftDur: 0.62, LIFT: 92,
    dots0: 2.62, dotsSpan: 0.36,
    ramp0: 2.78, rampStep: 0.05, rampB: [16, 12, 8, 6, 4, 3, 2],
    pour0: 3.05, stagger: 0.035, catGap: 0.1, A: 0.16, FL: 0.58, DR: 0.2,
    close0: 4.2, wave0: 6.2, wavePeriod: 4, waveSpan: 1.15, flipDur: 0.46,
  };
  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const expoOut = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
  const cubicOut = (x) => 1 - Math.pow(1 - x, 3);
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---------- building ----------
  const OX = 80, OY = 110, BW = 270, BH = 240;
  const lotX = (i) => 4 + 36 * i;
  const OL = INK;
  const PL = { top: U('#e2703a'), hl: U('#f3a57c'), ol: OL }; // cut walls are capped in brick orange
  const wall = (left, right) => ({ ...PL, left, right });
  const plasterL = U('#f4e9d4'), plasterR = U('#dccbad');
  const extL = (u, v, h) => (v >= h - 2 ? U(v === h - 2 ? '#cdbf9f' : '#b3a283') : plasterL);
  const extR = (u, v, h) => (v >= h - 2 ? U('#958569') : plasterR);

  function backInner(u, v) {
    const z = 55 - v, lot = Math.floor((u - 4) / 36), lu = u - 4 - lot * 36;
    if (z < 7) return ((u >> 1) + (z >> 1)) & 1 ? U('#bfd5c4') : U('#f1e8d6');
    if (z === 7) return U('#9bb8a4');
    if (lot >= 0 && lot < 4 && lu < 32) {
      if (lot === 0 && lu >= 5 && lu < 13 && z >= 14 && z < 24) { // the TNB meter box
        if (lu === 5 || lu === 12 || z === 14 || z === 23) return U('#4b5650');
        if (z >= 18 && z < 21 && lu >= 7 && lu < 11) return U(lu === 8 && z === 19 ? '#1b2420' : '#e9edd8');
        return U('#a9b3ad');
      }
      if (lot > 0) for (const sz of [15, 25]) {
        if (z === sz) return U('#8a5a3a');
        if (z === sz - 1) return U('#6b4429');
        if (z > sz && z <= sz + 4 && lu > 1 && lu < 30) {
          const slot = lu >> 1, hgt = 1 + Math.floor(hash(slot + lot * 31, sz) * 4);
          if (z - sz <= hgt && (lu & 1) === 0) return U(['#e2703a', '#1f5e45', '#ebb840', '#7fae45', '#ffffff', '#c4602f'][Math.floor(hash(slot, lot + sz) * 6)]);
        }
      }
    }
    return z > 52 ? U('#e9dcc3') : plasterL;
  }
  function leftInner(u, v) {
    const z = 55 - v;
    if (z < 7) return ((u >> 1) + (z >> 1)) & 1 ? U('#a9c2b0') : U('#ddd2bd');
    if (u >= 6 && u < 14 && z >= 22 && z < 36) {
      if (u === 6 || u === 13 || z === 22 || z === 35) return U('#4b5650');
      return U((u + z) % 7 === 0 ? '#d9ecee' : '#8fb7bd');
    }
    if ((u === 4 || u === 5 || u === 14 || u === 15) && z >= 22 && z < 36) return U(z % 3 === 0 ? '#16463a' : '#1f5e45');
    return plasterR;
  }
  function lawnTop(u, v) {
    const h = hash(Math.floor(u), Math.floor(v));
    const front = v > 44 || u < 4 || u > 160 || v < 4;
    if (front && h > 0.975) return U(['#ffffff', '#e2703a', '#ebb840'][Math.floor(h * 1000) % 3]);
    if (h < 0.09) return U('#6f9b3c');
    if (h > 0.95) return U('#9cc561');
    return U('#86b34a');
  }
  function floorTop(i) {
    const acc = ['#e8a37c', '#7fa891', '#b9cf8e', '#f0d28a'][i];
    return (u, v) => {
      const tu = Math.floor(u / 4), tv = Math.floor(v / 4), fu = u - tu * 4, fv = v - tv * 4;
      if (fu > 1.4 && fu < 2.6 && fv > 1.4 && fv < 2.6) return U(acc);
      return (tu + tv) & 1 ? U('#efe4cf') : U('#e2d3b6');
    };
  }
  const terrazzo = (u, v) => (hash(Math.floor(u), Math.floor(v)) < 0.12 ? U('#bdb4a5') : U('#d9d1c2'));

  // Sign faces painted onto the +y face of a thin board; text shears with the iso face.
  function face(w, h, paint) { const f = new Uint32Array(w * h); paint((x, y, c) => { if (x >= 0 && y >= 0 && x < w && y < h) f[y * w + x] = c; }); return (u, v) => f[v * w + u] || 0; }
  // The face shears 1px per 2 columns; undo that inside each glyph so letters stand upright on a stepped baseline.
  const up = (p, col) => (x, y, x0) => p(x, y - ((x >> 1) - (x0 >> 1)), col);
  function lotFace(i, lit, phase) {
    const c = CATS[i], w = 34, h = 18;
    const board = lit ? c.base : '#34413b', ink = lit ? (lum(c.base) > 0.55 ? K.ink : '#fffaf0') : '#5a6862';
    return face(w, h, (p) => {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p(x, y, U(board));
      for (let x = 2; x < w - 2; x++) for (const y of [1, 16]) if ((x & 1) === 0) p(x, y, lit ? U((x >> 1) % 2 === phase ? '#fff3b0' : mix(c.base, K.ink, 0.25)) : U('#46534d'));
      const lw = measure(F3, c.label); text(F3, c.label, Math.floor((w - lw) / 2), 4, up(p, U(ink)));
      if (lit) { const a = fmt(c.total), aw = measure(F3, a); text(F3, a, Math.floor((w - aw) / 2), 11, up(p, U(ink))); }
      else text(F3, 'RM', Math.floor((w - 9) / 2), 11, up(p, U('#46534d')));
    });
  }
  const TICK = ['0000001', '0000011', '1000110', '1101100', '0111000', '0010000'];
  function roofFace(lit, phase, tick) {
    const w = 76, h = 22;
    return face(w, h, (p) => {
      const board = lit ? K.green : '#34413b';
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p(x, y, U(board));
      for (let x = 2; x < w - 2; x++) for (const y of [1, 20]) if ((x & 1) === 0) p(x, y, lit ? U((x >> 1) % 2 === phase ? '#fff3b0' : '#2c6a50') : U('#46534d'));
      text(F3, 'CLOSING BAL', 5, 4, up(p, U(lit ? '#cfe3d6' : '#5a6862')));
      if (lit) text(F5, fmt(CLOSING), 5, 12, up(p, U('#fffaf0')));
      if (tick) {
        for (let y = 6; y < 18; y++) for (let x = 61; x < 73; x++) p(x, y, U(x === 61 || x === 72 || y === 6 || y === 17 ? K.ink : K.orange));
        TICK.forEach((row, r) => { for (let c = 0; c < 7; c++) if (row[c] === '1') up(p, U('#ffffff'))(63 + c, 9 + r, 63); });
      }
    });
  }
  const boardSt = (left) => ({ top: U('#5b655f'), right: U('#26302b'), left, ol: OL });

  function blob(s, cx, cy, r, light, mid, dark) { // pixel round canopy / foliage
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x + 0.5, (y + 0.5) * 1.15); if (d > r) continue;
      const edge = Math.hypot(x + 0.5 + (x > 0 ? 1 : -1), (y + 0.5) * 1.15) > r || Math.hypot(x + 0.5, (y + 0.5 + (y > 0 ? 1 : -1)) * 1.15) > r;
      const shade = x + y * 1.3 < -r * 0.5 ? light : x + y > r * 0.6 ? dark : mid;
      put(s, cx + x, cy + y, edge ? OL : shade);
    }
  }
  const PERSON = [['.H.', '.S.', 'TTT', 'STS', '.T.', '.P.', 'P.P'], ['.HS', '.ST', 'TT.', 'ST.', '.T.', '.P.', 'P.P']];
  function person(s, x, y, shirt, frame = 0) {
    const C = { H: U('#2b211b'), S: U('#c98b5e'), T: U(shirt), P: U('#3b4a6b') };
    PERSON[frame].forEach((row, j) => [...row].forEach((ch, i) => { if (C[ch]) put(s, x + i, y + j, C[ch]); }));
  }
  const at = (s, x, y, z) => { const [sx, sy] = P(x, y, z); return [s.ox + sx, s.oy + sy]; };

  function buildLayers() {
    const mk = () => spr(BW, BH, OX, OY);
    const back = mk();
    box(back, -8, -8, -6, 164, 52, 6, { top: lawnTop, left: (u, v) => (v === 0 ? U('#6f9b3c') : hash(u, v) < 0.1 ? U('#8f5d38') : U('#b0784a')), right: (u, v) => (v === 0 ? U('#5d8732') : U('#8a5a37')), ol: OL });
    { const [tx, ty] = at(back, 151, -5, 0); box(back, 150, -6, 0, 2, 2, 12, { top: U('#8a5a3a'), left: U('#7a4c2f'), right: U('#5e3a24'), ol: OL }); blob(back, tx, ty - 20, 10, U('#9cc561'), U('#6f9b3c'), U('#4f7a2c')); }
    box(back, 0, 0, 0, 148, 4, 56, wall(backInner, plasterR));
    box(back, 0, 4, 0, 4, 20, 56, wall((u, v) => extL(u, v, 56), leftInner));
    box(back, 6, 0, 56, 8, 4, 7, { top: U('#cfd6d2'), left: U('#b5bfba'), right: U('#8e9a94'), ol: OL, hl: U('#e8ecea') }); // water tank
    box(back, 124, 0, 56, 6, 4, 4, { top: U('#e8e2d6'), left: (u, v) => (v > 0 && v < 3 && u > 0 && u < 5 ? U('#7b847f') : U('#d5cdbd')), right: U('#b0a794'), ol: OL });
    for (let i = 0; i < 4; i++) box(back, lotX(i), 4, 0, 32, 16, 1, { top: floorTop(i), left: U('#cdbf9f'), right: U('#b9a985'), ol: null });
    box(back, 0, 24, 0, 148, 8, 2, { top: terrazzo, left: U('#c9c0b0'), right: U('#a99f8e'), ol: OL });
    for (let i = 0; i < 4; i++) box(back, lotX(i), 4, 36, 34, 2, 18, boardSt(lotFace(i, false, 0)));
    box(back, 44, 2, 56, 2, 2, 6, { top: U('#5b655f'), left: U('#46504b'), right: U('#2f3833'), ol: OL });
    box(back, 100, 2, 56, 2, 2, 6, { top: U('#5b655f'), left: U('#46504b'), right: U('#2f3833'), ol: OL });
    box(back, 36, 2, 62, 76, 2, 22, boardSt(roofFace(false, 0, false)));

    const fronts = [0, 1, 2, 3].map((i) => {
      const f = mk(), x = lotX(i);
      if (i === 0) box(f, 0, 28, 2, 4, 4, 10, wall((u, v) => extL(u, v, 10), (u, v) => extR(u, v, 10)));
      box(f, x, 20, 0, 12, 4, 10, wall((u, v) => extL(u, v, 10), (u, v) => extR(u, v, 10)));
      box(f, x + 12, 20, 0, 8, 4, 1, { top: U('#b9b0a0'), left: U('#9d9383'), right: U('#857b6c'), ol: OL });
      box(f, x + 20, 20, 0, 12, 4, 10, wall((u, v) => extL(u, v, 10), (u, v) => extR(u, v, 10)));
      box(f, x + 32, 4, 0, 4, 20, 10, wall((u, v) => extL(u, v, 10), (u, v) => extR(u, v, 10)));
      const px = x + (i % 2 ? 4 : 24);
      box(f, px, 26, 2, 4, 4, 4, { top: U('#d8794a'), left: U('#c4602f'), right: U('#9c4a24'), ol: OL, hl: U('#e89a72') });
      const [lx, ly] = at(f, px + 2, 28, 6); blob(f, lx, ly - 3, 4, U('#9cc561'), U('#6f9b3c'), U('#4f7a2c'));
      if (i === 1 || i === 3) { const [qx, qy] = at(f, x + (i === 1 ? 20 : 10), 30, 2); person(f, qx - 1, qy - 7, i === 1 ? K.orange : '#ebb840'); }
      box(f, x + 32, 28, 2, 4, 4, 10, wall((u, v) => extL(u, v, 10), (u, v) => extR(u, v, 10)));
      return f;
    });
    const top = mk();
    box(top, -4, 34, 0, 2, 2, 24, { top: U('#46504b'), left: U('#3b4a44'), right: U('#26302b'), ol: OL });
    box(top, -6, 32, 24, 6, 6, 3, { top: U('#f2d27a'), left: U('#e2b54f'), right: U('#b98a2f'), ol: OL, hl: U('#fff1b8') });
    { const [bx, by] = at(top, 10, 40, 0); blob(top, bx, by - 3, 5, U('#9cc561'), U('#6f9b3c'), U('#4f7a2c')); }
    { const [bx, by] = at(top, 138, 40, 0); blob(top, bx, by - 3, 4, U('#9cc561'), U('#6f9b3c'), U('#4f7a2c')); }

    const lit = [0, 1, 2, 3].map((i) => [0, 1].map((ph) => { const s = mk(); box(s, lotX(i), 4, 36, 34, 2, 18, boardSt(lotFace(i, true, ph))); return crop(s); }));
    const roof = [false, true].map((tk) => [0, 1].map((ph) => { const s = mk(); box(s, 36, 2, 62, 76, 2, 22, boardSt(roofFace(true, ph, tk))); return crop(s); }));
    const waver = (fr) => { const s = mk(); const [qx, qy] = at(s, lotX(3) + 10, 30, 2); person(s, qx - 1, qy - 7, '#ebb840', fr); return crop(s); };
    const all = mk(); [back, ...fronts, top].forEach((l) => blit(all, l, 0, 0));
    const ramp = T.rampB.map((b) => crop(pixelate(all, b)));
    return { back: crop(back), fronts: fronts.map(crop), top: crop(top), lit, roof, ramp, wave: [waver(0), waver(1)], all: crop(all) };
  }

  function cloud(w) {
    const h = Math.round(w * 0.42), s = spr(w + 2, h + 2, 0, 0), m = (x, y) => {
      if (y > h - 2 || y < 0 || x < 0 || x > w) return false;
      for (const [cx, cy, r] of [[w * 0.22, h * 0.66, h * 0.36], [w * 0.45, h * 0.45, h * 0.46], [w * 0.7, h * 0.58, h * 0.38], [w * 0.86, h * 0.75, h * 0.22]]) if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < r) return true;
      return y > h * 0.62 && x > w * 0.1 && x < w * 0.92;
    };
    for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
      if (!m(x, y)) continue;
      const edge = !m(x - 1, y) || !m(x + 1, y) || !m(x, y - 1) || !m(x, y + 1);
      put(s, x + 1, y + 1, edge ? U('#d6ccba') : y > h * 0.7 ? U('#efe9de') : U('#ffffff'));
    }
    return s;
  }

  // ---------- pour: cubes, slots, paths ----------
  const FILL = [[0, 0], [1, 0], [0, 1], [2, 0], [1, 1], [3, 0], [2, 1], [3, 1]];
  const cubes = [], closing = [];
  const lots = [[], [], [], []];
  {
    const perCat = [[], [], [], []];
    tiles.forEach((t) => (t.cat >= 0 ? perCat[t.cat] : closing).push(t));
    perCat.forEach((list, ci) => list.forEach((t, k) => {
      const [gx, gy] = FILL[k % 8], gz = Math.floor(k / 8);
      const X = lotX(ci) + 8 * gx, Y = 4 + 8 * gy, Z = 1 + 8 * gz;
      const c = { t, cat: ci, dep: T.pour0 + ci * T.catGap + k * T.stagger, land: [X - Y, (X + Y) / 2 - Z] };
      t.cube = c; cubes.push(c); lots[ci].push(c);
    }));
    closing.forEach((t, k) => {
      const X = 46 + 12 * k, Y = 2;
      const c = { t, cat: -1, dep: T.close0 + k * 0.045, land: [X - Y, (X + Y) / 2 - 84] };
      t.cube = c;
    });
    for (const c of [...cubes, ...closing.map((t) => t.cube)]) c.arrive = c.dep + T.A + T.FL + T.DR;
  }
  const PC = P(74, 20, 0); // plot centre
  const PF = [PC[0], 4]; // flat statement centre
  const tileCentre = (t) => [t.bx * TS + 2.5, t.by * TS + 2.5];
  const mat = (e) => {
    const th = (e * Math.PI) / 4, s = 1 - 0.5 * e, z = 1 + (Z1 - 1) * e;
    const a = z * Math.cos(th), b = -z * Math.sin(th), c = z * s * Math.sin(th), d = z * s * Math.cos(th), det = a * d - b * c;
    return { a, b, c, d, ia: d / det, ib: -b / det, ic: -c / det, id: a / det };
  };
  const M1 = mat(1);
  const sheetCentreEnd = [PC[0], PC[1] - T.LIFT];
  // One chain per category (m2): cubes peel off the sheet to a shared start, ride the same curve in single file,
  // and pour down the column over their room. The closing balance rides its own chain to the roof sign.
  const chainOf = (i) => {
    if (i < 0) return [[54, -80], [22, -120], [72, -112], [72, -74]];
    const [tx, ty] = P(lotX(i) + 16, 12, 58), s = i - 1.5;
    return [[54 + s * 22, -80], [54 + s * 46, -120], [tx, ty - 58], [tx, ty]];
  };
  const chains = [0, 1, 2, 3, -1].map(chainOf);
  const bez = (p, u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]); };
  for (const c of [...cubes, ...closing.map((t) => t.cube)]) {
    const [px, py] = tileCentre(c.t), qx = px - PCX, qy = py - PCY;
    c.p0 = [sheetCentreEnd[0] + M1.a * qx + M1.b * qy, sheetCentreEnd[1] + M1.c * qx + M1.d * qy];
    c.q = chains[c.cat < 0 ? 4 : c.cat];
  }
  // Where a cube is at time t: phase 1 peel off, 2 ride the chain, 3 drop into its slot, 4 landed.
  function cubeAt(c, t) {
    const a = (t - c.dep) / T.A, u = (t - c.dep - T.A) / T.FL, v = (t - c.dep - T.A - T.FL) / T.DR;
    if (a < 0) return null;
    if (a < 1) { const k = cubicOut(a); return { ph: 1, x: lerp(c.p0[0], c.q[0][0], k), y: lerp(c.p0[1], c.q[0][1], k), size: a < 0.5 ? 0 : 1 }; }
    if (u < 1) { const [x, y] = bez(c.q, u); return { ph: 2, x, y, size: u < 0.12 ? 1 : 2 }; }
    if (v < 1) { const T3 = c.q[3]; return { ph: 3, x: lerp(T3[0], c.land[0], cubicOut(v)), y: lerp(T3[1], c.land[1], v * v), size: 2 }; }
    return { ph: 4, x: c.land[0], y: c.land[1], size: 2 };
  }
  const litAt = CATS.map((_, i) => Math.max(...lots[i].map((c) => c.arrive)));
  const roofAt = Math.max(...closing.map((t) => t.cube.arrive));
  const tickAt = roofAt + 0.16;

  // Flip-wave delay: a diagonal sweep, top-left to bottom-right of the stacks.
  {
    const xs = cubes.map((c) => c.land[0] + c.land[1] * 1.4), lo = Math.min(...xs), hi = Math.max(...xs);
    cubes.forEach((c, i) => (c.wave = ((xs[i] - lo) / (hi - lo)) * T.waveSpan));
  }

  // ---------- sprites built once ----------
  const paperStages = [paperSource(0), ...T.paper.map(([, b, tint]) => pixelate(paperSource(tint), b, b >= 4 ? 1 : 0))];
  const groundCol = new Uint32Array(COLS * BROWS);
  {
    const p = pixelate(paperSource(1, false), TS);
    for (let by = 0; by < BROWS; by++) for (let bx = 0; bx < COLS; bx++) groundCol[by * COLS + bx] = get(p, bx * TS, by * TS);
  }
  const SIZES = [4, 6, 8];
  const cubeSpr = new Map();
  const palsAll = [...CATS.map((c) => c.pal), closePal];
  palsAll.forEach((p) => cubeSpr.set(p, SIZES.map((c) => cube(c, p))));
  const FLIPW = [14, 12, 10, 8, 6, 4, 2, 4, 6, 8, 10, 12, 14];
  const flipSpr = new Map();
  CATS.forEach((c) => { const full = cubeSpr.get(c.pal)[2]; flipSpr.set(c.pal, FLIPW.map((w) => squeeze(full, w, c.pal.ol))); });
  const SPARK = [['..w..', '.....', 'w.y.w', '.....', '..w..'], ['w...w', '..y..', '.yYy.', '..y..', 'w...w'], ['.....', '.y.y.', '..w..', '.y.y.', '.....']].map((rows) => {
    const s = spr(5, 5, 2, 2), C = { w: U('#ffffff'), y: U('#ffd75e'), Y: U('#fff3b0') };
    rows.forEach((r, j) => [...r].forEach((ch, i) => C[ch] && put(s, i, j, C[ch]))); return s;
  });
  const L = buildLayers();
  const clouds = [[-56, -92, 44, 1.5], [128, -112, 30, 2.4], [168, -38, 36, 1.1], [-30, -18, 26, 1.9]].map(([x, y, w, sp]) => {
    const s = cloud(w); return { x, y, sp, s, ramp: T.rampB.map((b) => pixelate(s, Math.max(2, b >> 1))) };
  });

  // Scene bounds (relative to the world origin) used to fit the canvas scale.
  const BB = (() => {
    const r = { x0: -L.all.ox, y0: -L.all.oy, x1: L.all.w - L.all.ox, y1: L.all.h - L.all.oy };
    const add = (x, y) => { r.x0 = Math.min(r.x0, x); r.x1 = Math.max(r.x1, x); r.y0 = Math.min(r.y0, y); r.y1 = Math.max(r.y1, y); };
    add(PF[0] - PCX - 2, PF[1] - PCY - 2); add(PF[0] - PCX + PW, PF[1] - PCY + PH);
    for (const c of [...cubes, ...closing.map((t) => t.cube)]) for (let t = c.dep; t <= c.arrive; t += 0.04) { const p = cubeAt(c, t); if (p) { add(p.x - 8, p.y - 8); add(p.x + 8, p.y + 8); } }
    return r;
  })();

  // ---------- canvas + layout ----------
  const cv = $('#scene'), cx = cv.getContext('2d');
  let buf, img, O = [0, 0], S = 1;
  function layout() {
    const vw = innerWidth, vh = innerHeight, dpr = Math.min(3, Math.max(1, devicePixelRatio || 1));
    const copy = $('.copy').getBoundingClientRect(), wide = vw >= 860;
    const a = wide ? [copy.right + 24, 0, vw, vh] : [0, copy.bottom + 10, vw, vh];
    const bw = BB.x1 - BB.x0 + 12, bh = BB.y1 - BB.y0 + 12;
    const Sd = Math.max(Math.round(dpr), Math.min(6, Math.floor(Math.min(((a[2] - a[0]) * dpr) / bw, ((a[3] - a[1]) * dpr) / bh))));
    S = Sd / dpr;
    const W = Math.ceil(vw / S), H = Math.ceil(vh / S);
    cv.width = W; cv.height = H; cv.style.width = W * S + 'px'; cv.style.height = H * S + 'px';
    buf = spr(W, H); img = new ImageData(new Uint8ClampedArray(buf.d.buffer), W, H);
    const acx = (a[0] + a[2]) / 2 / S, acy = (a[1] + a[3]) / 2 / S;
    O = [Math.round(acx - (BB.x0 + BB.x1) / 2), Math.round(acy - (BB.y0 + BB.y1) / 2) + (wide ? 6 : 0)];
  }

  // Inverse-mapped draw of the statement plane during the tilt: nearest sampling, no smoothing.
  function plane(centre, m, rect, shade) {
    const cs = [[rect[0], rect[1]], [rect[2], rect[1]], [rect[0], rect[3]], [rect[2], rect[3]]].map(([x, y]) => [centre[0] + m.a * (x - PCX) + m.b * (y - PCY), centre[1] + m.c * (x - PCX) + m.d * (y - PCY)]);
    const x0 = Math.max(0, Math.floor(Math.min(...cs.map((c) => c[0])))), x1 = Math.min(buf.w - 1, Math.ceil(Math.max(...cs.map((c) => c[0]))));
    const y0 = Math.max(0, Math.floor(Math.min(...cs.map((c) => c[1])))), y1 = Math.min(buf.h - 1, Math.ceil(Math.max(...cs.map((c) => c[1]))));
    for (let sy = y0; sy <= y1; sy++) {
      const qy = sy + 0.5 - centre[1];
      for (let sx = x0; sx <= x1; sx++) {
        const qx = sx + 0.5 - centre[0], px = PCX + m.ia * qx + m.ib * qy, py = PCY + m.ic * qx + m.id * qy;
        if (px < rect[0] || py < rect[1] || px >= rect[2] || py >= rect[3]) continue;
        const bx = Math.floor(px / TS), by = Math.floor(py / TS), c = shade(by * COLS + bx, px - bx * TS, py - by * TS);
        if (c) buf.d[sy * buf.w + sx] = c;
      }
    }
  }
  const DOT = U('#e6dccb'), MID = U('#f0e9dc');
  const blockDelay = Float32Array.from({ length: COLS * BROWS }, (_, i) => hash(i, 3));
  const dotDelay = Float32Array.from({ length: COLS * BROWS }, (_, i) => hash(i, 9));

  function flipFrame(c, t) {
    if (t < T.wave0) return -1;
    const lt = t - T.wave0 - c.wave; if (lt < 0) return -1;
    const p = (lt % T.wavePeriod) / T.flipDur;
    return p < 1 ? Math.floor(p * FLIPW.length) : -1;
  }
  function drawCube(c, x, y, t, size = 2) {
    const f = size === 2 ? flipFrame(c, t) : -1;
    blitAt(buf, f >= 0 ? flipSpr.get(c.t.pal)[f] : cubeSpr.get(c.t.pal)[size], O[0] + x, O[1] + y);
  }

  function render(t) {
    buf.d.fill(CREAM);
    const ox = O[0], oy = O[1];
    const ramp = t < T.ramp0 ? -1 : Math.floor((t - T.ramp0) / T.rampStep);
    const built = ramp >= T.rampB.length;
    // clouds drift in the resting loop
    if (ramp >= 0) for (const c of clouds) {
      const span = BB.x1 - BB.x0 + 80, x = BB.x0 - 40 + ((((c.x - BB.x0 + 40 + Math.floor(t * c.sp)) % span) + span) % span);
      blit(buf, built ? c.s : c.ramp[ramp], ox + x, oy + c.y);
    }
    const e = expoOut(clamp01((t - T.tilt0) / T.tiltDur));
    const centre = [ox + lerp(PF[0], PC[0], e), oy + lerp(PF[1], PC[1], e)];
    const m = mat(e);
    // beat 1-2: the flat statement, then its block grid dissolving to dots
    if (t < T.bars) {
      let st = 0; T.paper.forEach(([ts], i) => { if (t >= ts) st = i + 1; });
      const drop = Math.round(-9 * (1 - cubicOut(clamp01(t / 0.38))));
      blit(buf, paperStages[st], centre[0] - PCX, centre[1] - PCY + drop);
    } else if (t < T.dots0 + T.dotsSpan + 0.05) {
      plane(centre, m, [0, 0, PW, PH], (i, fx, fy) => {
        const col = groundCol[i]; if (!col) return 0;
        const d = T.dis0 + blockDelay[i] * T.disSpan;
        if (t < d) return fx < 5 && fy < 5 ? col : 0;
        if (t < d + 0.07) return fx >= 1 && fx < 5 && fy >= 1 && fy < 5 ? MID : 0;
        if (t > T.dots0 + dotDelay[i] * T.dotsSpan) return 0;
        return fx >= 2 && fx < 4 && fy >= 2 && fy < 4 ? DOT : 0;
      });
    }
    // beat 3: the shophouse sharpens out of blocks, then fills
    if (ramp >= 0 && !built) blitAt(buf, L.ramp[ramp], ox, oy);
    if (built) {
      blitAt(buf, L.back, ox, oy);
      const ph = Math.floor(t * 4) & 1;
      const on = (at) => t >= at && !(t >= at + 0.05 && t < at + 0.1);
      CATS.forEach((_, i) => on(litAt[i]) && blitAt(buf, L.lit[i][ph], ox, oy));
      if (on(roofAt)) blitAt(buf, L.roof[t >= tickAt ? 1 : 0][ph], ox, oy);
      for (let i = 0; i < 4; i++) {
        for (const c of lots[i]) {
          const p = cubeAt(c, t);
          if (p && p.ph >= 3) drawCube(c, p.x, p.y, t);
        }
        blitAt(buf, L.fronts[i], ox, oy);
        if (i === 3 && t > 5.6) blitAt(buf, L.wave[Math.floor(t * 2) % 4 === 0 ? 1 : 0], ox, oy);
      }
      blitAt(buf, L.top, ox, oy);
    }
    // the hovering sheet of category blocks
    if (t >= T.bars) {
      const lift = cubicOut(clamp01((t - T.lift0) / T.liftDur)) * T.LIFT * e;
      const sc = [centre[0], centre[1] - lift];
      plane(sc, m, [0, 0, PW, PH], (i, fx, fy) => {
        const k = tileMap[i]; if (k < 0) return 0;
        const tl = tiles[k]; if (t >= tl.cube.dep) return 0;
        if (fx < 1 || fy < 1 || fx >= 5 || fy >= 5) return tl.pal.ol;
        return fy < 2 ? tl.pal.top : tl.pal.left;
      });
    }
    // cubes peeling off and riding their chains, drawn above the building
    for (const c of cubes) {
      const p = cubeAt(c, t);
      if (p && p.ph < 3) drawCube(c, p.x, p.y, t, p.size);
    }
    for (const tl of closing) {
      const c = tl.cube, p = cubeAt(c, t);
      if (p && p.ph < 4) drawCube(c, p.x, p.y, t, p.size);
      else if (p && t < c.arrive + 0.15) blitAt(buf, SPARK[Math.min(2, Math.floor((t - c.arrive) / 0.05))], ox + c.land[0], oy + c.land[1] + 4);
    }
    if (t >= tickAt && t < tickAt + 0.15) blitAt(buf, SPARK[Math.floor((t - tickAt) / 0.05)], ox + 64, oy - 56);
    cx.putImageData(img, 0, 0);
  }

  // ---------- headline: sharpens out of blocks in hard steps ----------
  const h1 = $('#headline'), hc = $('#hcanvas'), hx = hc.getContext('2d');
  let headStages = [], headShown = -2;
  function buildHead() {
    const r = h1.getBoundingClientRect(), dpr = devicePixelRatio || 1;
    const W = Math.ceil(r.width * dpr), H = Math.ceil(r.height * dpr) + Math.ceil(8 * dpr);
    hc.width = W; hc.height = H; hc.style.width = W / dpr + 'px'; hc.style.height = H / dpr + 'px';
    hc.style.left = h1.offsetLeft + 'px'; hc.style.top = h1.offsetTop + 'px';
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const x = off.getContext('2d'); x.scale(dpr, dpr);
    const range = document.createRange(), walk = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode()); ) {
      const cs = getComputedStyle(n.parentElement);
      x.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; x.fillStyle = cs.color;
      if ('letterSpacing' in x) x.letterSpacing = cs.letterSpacing;
      for (const m of n.data.matchAll(/\S+/g)) {
        range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
        const rr = range.getClientRects()[0]; if (!rr) continue;
        x.fillText(m[0], rr.left - r.left, rr.top - r.top + x.measureText(m[0]).fontBoundingBoxAscent);
      }
    }
    const src = x.getImageData(0, 0, W, H).data;
    headStages = T.head.map((b) => {
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d'), bd = Math.max(1, Math.round(b * dpr)), gap = b >= 6 ? Math.max(1, Math.round(dpr)) : 0;
      for (let by = 0; by < H; by += bd) for (let bx = 0; bx < W; bx += bd) {
        let r = 0, gg = 0, bl = 0, a = 0, n = 0;
        for (let y = by; y < Math.min(by + bd, H); y++) for (let xx = bx; xx < Math.min(bx + bd, W); xx++) {
          const i = (y * W + xx) * 4, al = src[i + 3]; n++; a += al; r += src[i] * al; gg += src[i + 1] * al; bl += src[i + 2] * al;
        }
        const cov = a / (255 * n); if (cov < 0.1) continue;
        const q = cov > 0.55 ? 1 : cov > 0.3 ? 0.72 : 0.42;
        g.fillStyle = `rgba(${Math.round(r / a)},${Math.round(gg / a)},${Math.round(bl / a)},${q})`;
        g.fillRect(bx, by, bd - gap, bd - gap);
      }
      return c;
    });
    headShown = -2;
  }
  function headAt(t) {
    const k = Math.floor(t / T.headStep), idx = k < T.head.length ? k : -1;
    if (idx === headShown) return;
    headShown = idx;
    if (idx < 0) { h1.style.opacity = 1; hc.style.display = 'none'; return; }
    h1.style.opacity = 0; hc.style.display = 'block';
    hx.clearRect(0, 0, hc.width, hc.height); hx.drawImage(headStages[idx], 0, 0);
  }
  const reveal = [$('.nav'), $('.copy p'), $('.cta')];
  function copyAt(t) {
    reveal.forEach((el, i) => {
      const q = Math.floor(clamp01((t - T.copy[i]) / T.copyDur) * 4) / 4;
      el.style.opacity = q; el.style.transform = q < 1 ? `translateY(${(1 - q) * 10}px)` : '';
    });
  }

  // ---------- run ----------
  const STILL = 5.9; // reduced motion: the settled frame, every room filled and the roof sign ticked
  let t0 = 0;
  const start = () => {
    layout();
    if (reduce) { render(STILL); return; }
    buildHead(); headAt(0); copyAt(0);
    t0 = performance.now();
    const loop = (now) => { const t = (now - t0) / 1000; render(t); headAt(t); copyAt(t); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  };
  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { layout(); if (reduce) render(STILL); else if (headShown >= 0) buildHead(); }, 120);
  });
  if (!reduce) { h1.style.opacity = 0; reveal.forEach((el) => (el.style.opacity = 0)); }
  const fontsReady = Promise.all([document.fonts.load('800 40px Bricolage'), document.fonts.load('400 16px Inter')]).catch(() => {});
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1500))]).then(start);
})();
