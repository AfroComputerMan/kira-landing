// Kira Kira hero: a messy statement is stitched into a sampler on graph paper while Kira watches.
// Everything lives on one canvas grid. Cells are drawn in device pixels so every stitch stays crisp.
(() => {
'use strict';
const root = document.documentElement;
const cv = document.getElementById('stage');
const ctx = cv.getContext('2d');
const motto = document.querySelector('.motto');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const C = { cream: '#f7f3ec', paper: '#fffdf8', g: '#1f5e45', o: '#e2703a', line: '31,94,69' };

// ---------- tiny helpers ----------
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const prog = (t, a, d) => clamp01((t - a) / d);
const lerp = (a, b, p) => a + (b - a) * p;
const eio = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const eo = (p) => 1 - Math.pow(1 - p, 3);
const eo4 = (p) => 1 - Math.pow(1 - p, 4);
const eback = (p) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); };
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

// ---------- 3x5 pixel type ----------
const FONT = {
  A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], C: ['011', '100', '100', '100', '011'],
  D: ['110', '101', '101', '101', '110'], E: ['111', '100', '110', '100', '111'], F: ['111', '100', '110', '100', '100'],
  G: ['011', '100', '101', '101', '011'], H: ['101', '101', '111', '101', '101'], I: ['1', '1', '1', '1', '1'],
  K: ['101', '101', '110', '101', '101'], L: ['100', '100', '100', '100', '111'], M: ['10001', '11011', '10101', '10001', '10001'],
  N: ['1001', '1101', '1011', '1001', '1001'], O: ['010', '101', '101', '101', '010'], P: ['110', '101', '110', '100', '100'],
  R: ['110', '101', '110', '101', '101'], S: ['011', '100', '010', '001', '110'], T: ['111', '010', '010', '010', '010'],
  U: ['101', '101', '101', '101', '111'], V: ['101', '101', '101', '101', '010'], Y: ['101', '101', '010', '010', '010'],
  Z: ['111', '001', '010', '100', '111'],
  0: ['111', '101', '101', '101', '111'], 1: ['01', '11', '01', '01', '01'], 2: ['110', '001', '010', '100', '111'],
  3: ['110', '001', '010', '001', '110'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '110', '001', '110'],
  6: ['011', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'],
  9: ['111', '101', '111', '001', '110'], '.': ['0', '0', '0', '0', '1'], ',': ['0', '0', '0', '1', '1'], ' ': ['00', '00', '00', '00', '00'],
};
function type(str) {
  const cells = []; let x = 0;
  for (const ch of str) {
    const g = FONT[ch] || FONT[' '];
    g.forEach((row, y) => { for (let i = 0; i < row.length; i++) if (row[i] === '1') cells.push([x + i, y]); });
    x += g[0].length + 1;
  }
  return { cells, w: x - 1 };
}
// bitmap rows -> cells; any of 'g','o','#' is a stitch, colour from the char (or fallback)
function bmp(rows, fallback = 'g') {
  const cells = [];
  rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const ch = row[x]; if (ch !== '.') cells.push([x, y, ch === '#' ? fallback : ch]); } });
  return { cells, w: rows[0].length, h: rows.length };
}

// ---------- motifs ----------
const CUP = bmp(['.#..#...', '..#..#..', '######..', '########', '######.#', '########', '.####...']);
const SCOOTER = bmp(['........##.', '.####....#.', '..###...##.', '.#########.', '###.....###', '#.#.....#.#', '###.....###']);
const BOLT = bmp(['...####', '..####.', '.####..', '#######', '..####.', '.###...', '##.....']);
const TICK = bmp(['........#', '.......##', '......##.', '#....##..', '##..##...', '.####....', '..##.....'], 'o');
const SIDE = bmp(['.o.o.', 'ooooo', '.ooo.', '..g..', 'g.g.g', '.ggg.', '..g..']);
const ROSETTE = bmp(['..g..o..g..', '.ggg.o.ggg.', 'g.g.ooo.g.g', '..ooooooo..', 'g.g.ooo.g.g', '.ggg.o.ggg.', '..g..o..g..']);
const SPARK = bmp(['...o...', '...o...', '..ooo..', 'ooooooo', '..ooo..', '...o...', '...o...'], 'o');
const TULIP = [
  '....o.....o.....o....',
  '...ooo...ooo...ooo...',
  '...ooo..ooooo..ooo...',
  '...oooo.ooooo.oooo...',
  '...ooooooooooooooo...',
  '...oooo.ooooo.oooo...',
  '....ooo.ooooo.ooo....',
  '.....oo.ooooo.oo.....',
  '......ooooooooo......',
  '........ooooo........',
  '.........ggg.........',
];

// rasterise a thick parametric curve onto cells: returns [x,y,s] with s the curve parameter (stitch order)
function stroke(fn, r0, r1 = r0, steps = 240) {
  const seen = new Map();
  for (let i = 0; i <= steps; i++) {
    const s = i / steps, [px, py] = fn(s), r = lerp(r0, r1, s);
    for (let y = Math.floor(py - r - 1); y <= Math.ceil(py + r + 1); y++)
      for (let x = Math.floor(px - r - 1); x <= Math.ceil(px + r + 1); x++) {
        const dx = x + 0.5 - px, dy = y + 0.5 - py;
        if (dx * dx + dy * dy <= r * r) { const k = x + ',' + y; if (!seen.has(k)) seen.set(k, [x, y, s]); }
      }
  }
  return [...seen.values()];
}
const qbez = (a, b, c) => (s) => [(1 - s) * (1 - s) * a[0] + 2 * (1 - s) * s * b[0] + s * s * c[0], (1 - s) * (1 - s) * a[1] + 2 * (1 - s) * s * b[1] + s * s * c[1]];

// tall flower sprig flanking the motto (a1/a2): cells [x,y,col,order]
function sprig(mini) {
  const out = new Map(); const put = (x, y, col, ord) => { const k = x + ',' + y; if (!out.has(k)) out.set(k, [x, y, col, ord]); };
  const stemEnd = mini ? 16 : 39;
  TULIP.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] !== '.') put(x, y, row[x], 0.62 + (10 - y) / 10 * 0.38); });
  for (let y = 11; y <= stemEnd; y++) put(10, y, 'g', 0.6 * (stemEnd - y) / (stemEnd - 10));
  if (!mini) {
    for (const [x, y, s] of stroke(qbez([9.5, 33], [2.2, 31], [2.6, 18.5]), 1.25, 0.5)) put(x, y, 'g', 0.25 + s * 0.35);
    for (const [x, y, s] of stroke(qbez([11.5, 27], [18.8, 25], [18.4, 13.5]), 1.25, 0.5)) put(x, y, 'g', 0.32 + s * 0.35);
    put(2, 16, 'o', 0.62); put(3, 16, 'o', 0.62); put(18, 11, 'o', 0.68); put(17, 11, 'o', 0.68);
    ['.......ooooooo.......', '......ooooooooo......', '.......ooooooo.......', '........ooooo........']
      .forEach((row, i) => { for (let x = 0; x < row.length; x++) if (row[x] === 'o') put(x, 40 + i, 'o', 0); });
  } else {
    put(9, 13, 'g', 0.3); put(8, 12, 'g', 0.35); put(11, 14, 'g', 0.25); put(12, 13, 'g', 0.3);
    ['.......ooooooo.......', '........ooooo........'].forEach((row, i) => { for (let x = 0; x < row.length; x++) if (row[x] === 'o') put(x, 17 + i, 'o', 0); });
  }
  return [...out.values()];
}

// ---------- the statement (PW x PH cells) ----------
const PW = 100, PH = 100;
const ROWS = [ // messy order, as printed
  { kind: 'head', l: 'STATEMENT', r: '' },
  { kind: 'open', l: 'OPENING', r: 'RM 2,480.00' },
  { l: 'MYDIN', r: 'RM 86.40', cat: 0 },
  { l: 'GRAB', r: 'RM 18.50', cat: 1 },
  { l: 'TNB', r: 'RM 142.30', cat: 2 },
  { l: 'ZUS COFFEE', r: 'RM 12.90', cat: 0 },
  { l: 'GRAB', r: 'RM 24.00', cat: 1 },
  { l: 'MYDIN', r: 'RM 53.10', cat: 0 },
  { l: 'TEALIVE', r: 'RM 9.50', cat: 0 },
  { l: 'UNIFI', r: 'RM 139.00', cat: 2 },
  { l: 'PETRONAS', r: 'RM 60.00', cat: 1 },
  { kind: 'close', l: 'CLOSING', r: 'RM 1,934.30' },
];
const BANDS = [ // sorted region (beat 2) and final block (beat 3); totals add up: 2,480.00 - 545.70 = 1,934.30
  { motif: CUP, total: 'RM 161.90', col: 'o', top: 19, h: 27, fy: 32 },
  { motif: SCOOTER, total: 'RM 102.50', col: 'g', top: 47, h: 21, fy: 45 },
  { motif: BOLT, total: 'RM 281.30', col: 'o', top: 69, h: 15, fy: 58 },
];
const BX = 11, BW = 78, BH = 11; // final band block x and size

// timeline (seconds)
const T = {
  land: 0.75, eyes: 0.8, flip0: 0.95, flipStep: 0.095, flipDur: 0.6, straighten: [1.0, 1.5], card: [2.35, 0.6],
  contract: 2.55, bandStep: 0.15, fill: 2.85, frame: 3.1, done: 4.05, whip: 3.98, rest: 5.5,
};

function buildPanel() {
  const R = rng(20261105);
  const rows = ROWS.map((row, i) => {
    const lab = type(row.l), amt = type(row.r);
    const merch = row.cat !== undefined;
    let ys; // sorted y
    if (row.kind === 'head') ys = 5; else if (row.kind === 'open') ys = 13; else if (row.kind === 'close') ys = 87;
    else { const peers = ROWS.filter((r) => r.cat === row.cat); ys = BANDS[row.cat].top + 2 + peers.indexOf(row) * 6; }
    const ym = row.kind === 'head' ? 5 : row.kind === 'open' ? 13 : row.kind === 'close' ? 85.5 : 21 + (i - 2) * 6.6;
    const fin = row.kind === 'head' ? { lx: Math.round(50 - lab.w / 2), y: 17 } : row.kind === 'open' ? { lx: 13, y: 25 }
      : row.kind === 'close' ? { lx: 13, y: 72 } : null;
    return {
      ...row, lab, amt, merch, ym, ys, fin, i,
      jx: merch ? (R() - 0.5) * 3.2 : (R() - 0.5) * 1.6, jy: (R() - 0.5) * 0.7, jr: (R() - 0.5) * 0.05, ja: (R() - 0.5) * 3,
      flip: T.flip0 + i * T.flipStep,
    };
  });

  const pops = [];  // stitched cells that pop in: [x, y, col, t0]
  const bandCells = [];
  BANDS.forEach((b, bi) => {
    b.contract = T.contract + bi * T.bandStep;
    const peers = rows.filter((r) => r.cat === bi);
    b.line = Math.min(...peers.map((r) => r.flip + T.flipDur * 0.5));
    const holes = new Set();
    for (const [x, y] of b.motif.cells) holes.add((3 + x) + ',' + (2 + y));
    const t = type(b.total);
    for (const [x, y] of t.cells) holes.add((BW - 4 - t.w + x) + ',' + (3 + y));
    for (let r = 0; r < BH; r++) for (let c = 0; c < BW; c++) {
      bandCells.push({ b: bi, c, r, hole: holes.has(c + ',' + r), tf: T.fill + bi * T.bandStep + (c / BW) * 0.38 + R() * 0.12 });
    }
  });

  // merchant names fly into the motif cells of their band
  const fly = [];
  BANDS.forEach((b, bi) => {
    const src = [];
    rows.filter((r) => r.cat === bi).forEach((r) => r.lab.cells.forEach(([x, y]) => src.push([7 + x, r.ys + y])));
    const dst = b.motif.cells.map(([x, y]) => [BX + 3 + x, b.fy + 2 + y]);
    for (let k = dst.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [dst[k], dst[j]] = [dst[j], dst[k]]; }
    dst.forEach((d, k) => { const s = src[Math.floor((k / dst.length) * src.length)]; fly.push({ sx: s[0], sy: s[1], tx: d[0], ty: d[1], t0: b.contract + R() * 0.1, dur: 0.48 + R() * 0.1 }); });
  });

  // header, opening and closing rows become stitched thread
  rows.filter((r) => r.fin).forEach((r) => {
    const col = r.kind === 'head' ? 'o' : 'g';
    const base = r.kind === 'close' ? 3.38 : 2.95;
    r.stitch = base + 0.08;
    r.lab.cells.forEach(([x, y]) => pops.push([r.fin.lx + x, r.fin.y + y, col, base + (r.fin.lx + x) / 100 * 0.32]));
    r.amt.cells.forEach(([x, y]) => pops.push([85 - r.amt.w + x, r.fin.y + y, col, base + (85 - r.amt.w + x) / 100 * 0.32]));
    if (r.kind === 'close') TICK.cells.forEach(([x, y]) => pops.push([45 + x, 86 + y, 'o', 3.72 + (x / 9) * 0.2]));
  });

  // a5 frame: four strands from the middle band out to whiplash corners and along the top/bottom
  const strand = (s) => { // top-left quarter, s 0..1 from (1,50) to (50,1)
    const L1 = 37, L2 = Math.PI * 12 / 2, L3 = 37, L = L1 + L2 + L3, d = s * L;
    if (d < L1) { const y = 50 - d; return [1 + 0.55 * Math.sin((d / L1) * Math.PI), y]; }
    if (d < L1 + L2) { const a = Math.PI + ((d - L1) / L2) * (Math.PI / 2); return [13 + 12 * Math.cos(a), 13 + 12 * Math.sin(a)]; }
    const x = 13 + (d - L1 - L2); return [x, 1 + 0.55 * Math.sin(((d - L1 - L2) / L3) * Math.PI)];
  };
  const tl = stroke(strand, 0.95, 0.95, 600);
  const curlAt = (37 + Math.PI * 3) / (37 + Math.PI * 6 + 37);
  const curl = stroke((s) => { const a = -0.75 * Math.PI + s * Math.PI * 2.3, rr = lerp(4.25, 1.1, s); return [7.5 + rr * Math.cos(a), 7.5 + rr * Math.sin(a)]; }, 0.85, 0.6, 300);
  const inner = stroke((s) => [3.5, lerp(50, 13, s)], 0.5, 0.5, 80).concat(stroke((s) => [lerp(13, 50, s), 3.5], 0.5, 0.5, 80).map(([x, y, s]) => [x, y, 1 + s]));
  const mirror = (x, y, mx, my) => [mx ? PW - 1 - x : x, my ? PH - 1 - y : y];
  for (const mx of [0, 1]) for (const my of [0, 1]) {
    for (const [x, y, s] of tl) { const [a, b] = mirror(x, y, mx, my); pops.push([a, b, 'g', T.frame + eio(s) * 0.7]); }
    for (const [x, y, s] of curl) { const [a, b] = mirror(x, y, mx, my); pops.push([a, b, 'o', T.frame + eio(curlAt) * 0.7 + s * 0.3]); }
    for (const [x, y, s] of inner) { const [a, b] = mirror(x, y, mx, my); pops.push([a, b, 'o', T.frame + 0.08 + s * 0.3]); }
  }
  // the middle band reaches out to the frame
  for (let x = 2; x <= 10; x++) for (let y = 49; y <= 51; y++) {
    const t0 = 3.02 + (10 - x) * 0.012;
    pops.push([x, y, 'g', t0]); pops.push([PW - 1 - x, y, 'g', t0]);
  }
  // a4 motifs down both sides, rosettes top and bottom
  [41, 32, 23, 59, 68, 77].forEach((cy, k) => {
    const t0 = 3.3 + (k % 3) * 0.08;
    SIDE.cells.forEach(([x, y, col]) => { pops.push([5 + x, cy - 3 + y, col, t0 + R() * 0.06]); pops.push([PW - 10 + x, cy - 3 + y, col, t0 + R() * 0.06]); });
  });
  ROSETTE.cells.forEach(([x, y, col]) => pops.push([44 + x, 6 + y, col, 3.55 + R() * 0.2]));
  [[40, 88], [56, 88]].forEach(([x0, y0]) => [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]].forEach(([a, b]) => pops.push([x0 + a, y0 + b, 'g', 3.8])));

  return { rows, pops, bandCells, fly };
}

// ---------- Kira, rasterised from the kit SVG onto the grid ----------
const SR = 96, KM = 4, KS = SR + KM * 2; // sprite resolution, compose margin
async function buildKira(text) {
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const svg = doc.documentElement;
  const variant = (id, keep) => {
    const s = svg.cloneNode(true);
    s.setAttribute('shape-rendering', 'crispEdges');
    s.setAttribute('width', SR * 3); s.setAttribute('height', SR * 3);
    for (const g of [...s.children]) if (g.getAttribute('id') !== id) g.remove();
    if (keep) { const g = s.querySelector('#' + id); for (const c of [...g.children]) { if (!c.classList.contains(keep)) c.remove(); else c.setAttribute('opacity', '1'); } }
    return new XMLSerializer().serializeToString(s);
  };
  const load = async (str) => {
    const url = URL.createObjectURL(new Blob([str], { type: 'image/svg+xml' }));
    const img = new Image(); img.src = url; await img.decode(); URL.revokeObjectURL(url); return img;
  };
  // 3x supersample, then one colour per sprite pixel. The outline green wins a pixel at `prioMin` hits so the line stays unbroken.
  const quant = (img, palette, thr, prioMin = 99) => {
    const K = 3, N = SR, hi = canvas(N * K, N * K), hx = hi.getContext('2d', { willReadFrequently: true });
    hx.drawImage(img, 0, 0, N * K, N * K);
    const d = hx.getImageData(0, 0, N * K, N * K).data;
    const pal = palette.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
    const P = pal.length, cnt = new Int32Array(P);
    const out = canvas(N, N), ox = out.getContext('2d'), od = ox.createImageData(N, N);
    const bb = { x0: N, y0: N, x1: -1, y1: -1 };
    for (let by = 0; by < N; by++) for (let bx = 0; bx < N; bx++) {
      cnt.fill(0); let tot = 0;
      for (let dy = 0; dy < K; dy++) for (let dx = 0; dx < K; dx++) {
        const i = ((by * K + dy) * N * K + bx * K + dx) * 4;
        if (d[i + 3] < 128) continue;
        let best = 0, bd = 1e9;
        for (let k = 0; k < P; k++) { const p = pal[k], e = (p[0] - d[i]) ** 2 + (p[1] - d[i + 1]) ** 2 + (p[2] - d[i + 2]) ** 2; if (e < bd) { bd = e; best = k; } }
        cnt[best]++; tot++;
      }
      let k = 0;
      if (cnt[0] >= prioMin) k = 0;
      else { if (tot < thr) continue; for (let j = 1; j < P; j++) if (cnt[j] > cnt[k]) k = j; }
      const o = (by * N + bx) * 4;
      od.data[o] = pal[k][0]; od.data[o + 1] = pal[k][1]; od.data[o + 2] = pal[k][2]; od.data[o + 3] = 255;
      if (bx < bb.x0) bb.x0 = bx; if (by < bb.y0) bb.y0 = by; if (bx > bb.x1) bb.x1 = bx; if (by > bb.y1) bb.y1 = by;
    }
    ox.putImageData(od, 0, 0);
    out.bb = bb; return out;
  };
  const G = '#1F5D44', CR = '#FEF0DA';
  const [body, eLc, eLo, eRc, eRo, mouth, nose] = await Promise.all([
    load(variant('kira-body')), load(variant('kira-eye-left', 'kira-eye-closed')), load(variant('kira-eye-left', 'kira-eye-open')),
    load(variant('kira-eye-right', 'kira-eye-closed')), load(variant('kira-eye-right', 'kira-eye-open')),
    load(variant('kira-mouth')), load(variant('kira-nose')),
  ]);
  const k = {
    body: quant(body, [G, '#DF6A34', CR], 5, 3),
    eLc: quant(eLc, [G], 2), eLo: quant(eLo, [G, CR], 4), eRc: quant(eRc, [G], 2), eRo: quant(eRo, [G, CR], 4),
    mouth: quant(mouth, [G], 2),
  };
  const n0 = quant(nose, ['#E07945', '#F3925D', '#F8B284'], 5);
  // nose sways a pixel: the lower half shifts, the top stays hung
  const mid = Math.round((n0.bb.y0 + n0.bb.y1) / 2) + 4;
  k.nose = [-1, 0, 1].map((d) => {
    if (!d) return n0;
    const c = canvas(SR, SR), x = c.getContext('2d');
    x.drawImage(n0, 0, 0, SR, mid, 0, 0, SR, mid);
    x.drawImage(n0, 0, mid, SR, SR - mid, d, mid, SR, SR - mid);
    return c;
  });
  k.head = Math.round((338 / 640) * SR);
  return k;
}

// ---------- state ----------
let P = null, K = null, L = null, start = 0, baked = false, ornBaked = false;
let bg, orn, thr, tx, kc, kx, kl, klx, stitchPat, rowImgs;

function stitchTile(s) {
  const t = canvas(s, s), c = t.getContext('2d');
  c.lineWidth = Math.max(1, s * 0.13);
  c.strokeStyle = 'rgba(0,0,0,0.17)';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(s, s); c.moveTo(s, 0); c.lineTo(0, s); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.14)';
  c.beginPath(); c.moveTo(s * 0.18, 0); c.lineTo(s, s * 0.82); c.stroke();
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(s - 1, 0, 1, s); c.fillRect(0, s - 1, s, 1);
  return t;
}
function overlay(c2, w, h) {
  c2.save(); c2.globalCompositeOperation = 'source-atop'; c2.fillStyle = stitchPat; c2.fillRect(0, 0, w, h); c2.restore();
}
function paper(c2, w, h, s, fill, a = 1) {
  c2.fillStyle = fill; c2.fillRect(0, 0, w, h);
  for (let x = 0, i = 0; x <= w; x += s, i++) { c2.fillStyle = `rgba(${C.line},${(i % 10 ? 0.075 : 0.15) * a})`; c2.fillRect(x, 0, 1, h); }
  for (let y = 0, i = 0; y <= h; y += s, i++) { c2.fillStyle = `rgba(${C.line},${(i % 10 ? 0.075 : 0.15) * a})`; c2.fillRect(0, y, w, 1); }
}
// a3: hand-inked cells, slightly uneven
function inkRow(cells, w, col, s, R, messy) {
  const pad = s, c = canvas(w * s + pad * 2, 5 * s + pad * 2), x = c.getContext('2d');
  x.fillStyle = col;
  for (const [cx, cy] of cells) {
    const sz = s * (messy ? 0.8 + R() * 0.18 : 0.88 + R() * 0.08);
    const ox = pad + cx * s + (s - sz) / 2 + (R() - 0.5) * s * (messy ? 0.16 : 0.06);
    const oy = pad + cy * s + (s - sz) / 2 + (R() - 0.5) * s * (messy ? 0.16 : 0.06);
    x.globalAlpha = messy ? 0.68 + R() * 0.28 : 0.86 + R() * 0.1;
    x.fillRect(ox, oy, sz, sz);
    x.globalAlpha = 0.22; x.fillRect(ox, oy + sz - Math.max(1, s * 0.16), sz, Math.max(1, s * 0.16));
  }
  if (messy && R() < 0.45) { x.globalAlpha = 0.35; x.fillRect(pad + Math.floor(R() * w) * s, pad + 5 * s - s * 0.4, s * 1.6, s * 0.7); }
  x.globalAlpha = 1; c.pad = pad; return c;
}

// layout boxes of the copy, minus any entrance transform still running (a resize can land mid-animation)
const box = (el, r = el.getBoundingClientRect()) => {
  const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
  return { left: r.left - m.m41, right: r.right - m.m41, top: r.top - m.m42, bottom: r.bottom - m.m42 };
};
const textBox = (el) => { const rg = document.createRange(); rg.selectNodeContents(el); return box(el, rg.getBoundingClientRect()); };

function layout() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const W = cv.clientWidth, H = cv.clientHeight;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const m = motto.getBoundingClientRect();
  const mottoBottom = m.bottom;
  const stacked = W < 760 || W / H < 0.9;
  const kw = K.body.bb.x1 - K.body.bb.x0 + 1, kh = K.body.bb.y1 - K.body.bb.y0 + 1;
  let sc;
  if (stacked) sc = Math.min((H - mottoBottom - 22) / (PH + 6 + kh), (W - 16) / PW);
  else sc = Math.min((H - mottoBottom - 34) / PH, (W - 60) / (PW + 7 + kw), 7);
  const s = Math.max(2, Math.floor(sc * dpr));
  const cols = Math.ceil(cv.width / s), rowsN = Math.ceil(cv.height / s);
  let PX, PY, KX, KY, TV;
  if (stacked) {
    PX = Math.floor((cols - PW) / 2); PY = Math.ceil(((mottoBottom + 12) * dpr) / s);
    KX = Math.round(cols / 2 - (K.body.bb.x0 + K.body.bb.x1 + 1) / 2);
    KY = PY + PH + 5 - K.body.bb.y0;
    TV = [0, -2];
  } else {
    const gw = PW + 7 + kw;
    PX = Math.floor((cols - gw) / 2); PY = Math.ceil(((mottoBottom + 18) * dpr) / s);
    KX = PX + PW + 7 - K.body.bb.x0; KY = PY + PH - 2 - K.body.bb.y1;
    TV = [-3, 0];
  }
  L = { dpr, W, H, s, cols, rows: rowsN, PX, PY, KX, KY, TV, stacked };

  stitchPat = ctx.createPattern(stitchTile(s), 'repeat');
  bg = canvas(cv.width, cv.height); paper(bg.getContext('2d'), cv.width, cv.height, s, C.cream);
  orn = canvas(cv.width, cv.height); ornBaked = false;
  thr = canvas(PW * s, PH * s); tx = thr.getContext('2d'); baked = false;
  kc = canvas(KS, KS); kx = kc.getContext('2d'); kx.imageSmoothingEnabled = false;
  kl = canvas(KS * s, KS * s); klx = kl.getContext('2d'); klx.imageSmoothingEnabled = false;

  // statement card and ink rows
  const R = rng(4242);
  const card = canvas((PW + 12) * s, (PH + 12) * s), cx2 = card.getContext('2d');
  cx2.save(); cx2.shadowColor = 'rgba(27,36,32,0.16)'; cx2.shadowBlur = 5 * s; cx2.shadowOffsetY = 1.6 * s;
  cx2.fillStyle = C.paper; cx2.fillRect(6 * s, 6 * s, PW * s, PH * s); cx2.restore();
  cx2.save(); cx2.translate(6 * s, 6 * s); const gr = canvas(PW * s, PH * s); paper(gr.getContext('2d'), PW * s, PH * s, s, C.paper); cx2.drawImage(gr, 0, 0); cx2.restore();
  L.card = card;
  rowImgs = P.rows.map((r) => {
    const col = r.kind === 'head' ? C.o : C.g;
    return {
      lm: inkRow(r.lab.cells, r.lab.w, col, s, R, true), am: r.amt.w > 0 ? inkRow(r.amt.cells, r.amt.w, col, s, R, true) : null,
      lc: inkRow(r.lab.cells, r.lab.w, col, s, R, false), ac: r.amt.w > 0 ? inkRow(r.amt.cells, r.amt.w, col, s, R, false) : null,
    };
  });

  // ornaments: sprigs either side of the motto, a stitched diamond rule under the brand
  const ornCells = [];
  const brand = box(motto.querySelector('.brand'));
  if (!stacked) {
    const a = textBox(motto.querySelector('h1')), b = textBox(motto.querySelector('p'));
    const tr = { left: Math.min(a.left, b.left), right: Math.max(a.right, b.right) };
    const midY = ((brand.top + m.bottom) / 2) * dpr / s;
    const cells = sprig(false), h = 44;
    const lx = Math.floor(((tr.left - 30) * dpr) / s) - 21, rx = Math.ceil(((tr.right + 30) * dpr) / s);
    const oy = Math.round(midY - h / 2);
    if (lx > 1) cells.forEach(([x, y, col, o]) => { ornCells.push([lx + x, oy + y, col, o]); ornCells.push([rx + 20 - x, oy + y, col, o]); });
  } else {
    const cells = sprig(true), midY = ((brand.top + brand.bottom) / 2) * dpr / s;
    const lx = Math.floor(((brand.left - 14) * dpr) / s) - 21, rx = Math.ceil(((brand.right + 14) * dpr) / s);
    const oy = Math.round(midY - 9.5);
    if (lx > 0) cells.forEach(([x, y, col, o]) => { ornCells.push([lx + x, oy + y, col, o]); ornCells.push([rx + 20 - x, oy + y, col, o]); });
  }
  const n = stacked ? 5 : 7, dy = Math.round(((brand.bottom + (stacked ? 8 : 11)) * dpr) / s), dcx = Math.round(((brand.left + brand.right) / 2) * dpr / s);
  for (let i = 0; i < n; i++) {
    const x0 = dcx + (i - (n - 1) / 2) * 6 - 1, col = i % 2 ? 'g' : 'o', ord = 1 - Math.abs(i - (n - 1) / 2) / n;
    [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]].forEach(([a, b]) => ornCells.push([x0 + a, dy + b - 1, col, ord]));
  }
  L.orn = ornCells;
  baked = false;
}

// ---------- drawing ----------
function cellPop(c2, x, y, s, col, p) {
  const k = p >= 1 ? 1 : Math.max(0, eback(p)), sz = s * k;
  c2.fillStyle = col === 'o' ? C.o : C.g;
  c2.globalAlpha = Math.min(1, p * 3);
  c2.fillRect(x * s + (s - sz) / 2, y * s + (s - sz) / 2, sz, sz);
}

function drawOrn(t) {
  if (ornBaked) return;
  const s = L.s, o = orn.getContext('2d');
  o.clearRect(0, 0, orn.width, orn.height);
  for (const [x, y, col, ord] of L.orn) {
    const t0 = 0.12 + ord * 0.85;
    if (t < t0) continue;
    cellPop(o, x, y, s, col, prog(t, t0, 0.18));
  }
  o.globalAlpha = 1; overlay(o, orn.width, orn.height);
  if (t > 1.3) ornBaked = true;
}

function drawThreads(t) {
  const s = L.s;
  tx.clearRect(0, 0, thr.width, thr.height);
  for (const bc of P.bandCells) {
    const b = BANDS[bc.b];
    const la = prog(t, b.line + bc.c * 0.004, 0.2);
    if (la <= 0) continue;
    const k = eio(prog(t, b.contract, 0.55));
    const x = lerp(7 + bc.c * (86 / BW), BX + bc.c, k);
    const y = lerp(b.top + bc.r * ((b.h - 1) / (BH - 1)), b.fy + bc.r, k);
    const w = lerp(86 / BW, 1, k);
    const f = eo(prog(t, bc.tf, 0.22));
    let a, h;
    if (bc.hole) { a = la * lerp(0.42, 0.9, k) * (1 - f); h = 0.17; } else { a = la * lerp(lerp(0.42, 0.9, k), 1, f); h = lerp(0.17, 1, f); }
    if (a <= 0.01) continue;
    tx.globalAlpha = a; tx.fillStyle = b.col === 'o' ? C.o : C.g;
    tx.fillRect(x * s, (y + 0.5 - h / 2) * s, w * s + (f > 0.95 ? 0 : 0.5), h * s);
  }
  for (const [x, y, col, t0] of P.pops) { if (t >= t0) cellPop(tx, x, y, s, col, prog(t, t0, 0.16)); }
  tx.globalAlpha = 1;
  overlay(tx, thr.width, thr.height);
}

function panelPose(t) {
  const s = L.s, p = eo(prog(t, 0, T.land)), q = eio(prog(t, T.straighten[0], T.straighten[1]));
  const deg = Math.PI / 180;
  const rot = lerp(lerp(-24 * deg, -5.5 * deg, p), 0, q);
  const sc = lerp(1.5, 1, p) * (1 - 0.02 * Math.sin(prog(t, T.land - 0.12, 0.3) * Math.PI)); // lands, gives a little
  const ox = lerp(lerp(-10 * s, -1.4 * s, p), 0, q), oy = lerp(lerp(-34 * s, 0.6 * s, p), 0, q);
  return { rot, sc, ox, oy, a: prog(t, 0, 0.2) };
}

function drawPanel(t) {
  const s = L.s, pose = panelPose(t);
  ctx.save();
  ctx.translate((L.PX + PW / 2) * s + pose.ox, (L.PY + PH / 2) * s + pose.oy);
  ctx.rotate(pose.rot); ctx.scale(pose.sc, pose.sc); ctx.translate(-PW / 2 * s, -PH / 2 * s);
  ctx.globalAlpha = pose.a * (1 - eo(prog(t, T.card[0], T.card[1])));
  if (ctx.globalAlpha > 0) ctx.drawImage(L.card, -6 * s, -6 * s);
  ctx.globalAlpha = 1;
  if (t > 1.2) {
    if (!baked) { drawThreads(t); if (t > T.done) baked = true; }
    ctx.drawImage(thr, 0, 0);
  }
  if (t < 3.6) drawRows(t, pose.a);
  if (t > 2.5 && t < 3.6) drawFly(t);
  ctx.restore();
}

function drawRows(t, alpha) {
  const s = L.s;
  P.rows.forEach((r, i) => {
    const img = rowImgs[i];
    const fp = prog(t, r.flip, T.flipDur), th = Math.PI * eio(fp);
    const sy = Math.abs(Math.cos(th)), back = th > Math.PI / 2;
    const mv = eio(prog(fp, 0.22, 0.56)); // rows trade places while they are edge-on
    let y = lerp(r.ym + r.jy, r.ys, mv), lx = lerp(8 + r.jx, 7, mv), ax = lerp(92 + r.jx + r.ja, 93, mv), rot = lerp(r.jr, 0, mv);
    let a = alpha;
    // beat 3: merchants melt into their band; header/open/close move to their sampler spot and turn to thread
    if (r.merch) {
      const b = BANDS[r.cat], k = eio(prog(t, b.contract, 0.5));
      y = lerp(y, b.fy + 3, k); ax = lerp(ax, 85, k);
      a *= 1 - eo(prog(t, b.contract, 0.32));
    } else if (r.fin) {
      const k = eio(prog(t, r.kind === 'close' ? 2.9 : 2.5, 0.5));
      y = lerp(y, r.fin.y, k); lx = lerp(lx, r.fin.lx, k); ax = lerp(ax, 85, k);
      a *= 1 - prog(t, r.stitch, 0.3);
    }
    if (a <= 0.01) return;
    const labA = r.merch ? a * (1 - prog(t, BANDS[r.cat].contract, 0.06)) : a;
    ctx.save();
    ctx.translate(50 * s, (y + 2.5) * s); ctx.rotate(rot); ctx.scale(1, Math.max(sy, 0.001));
    const L1 = back ? img.lc : img.lm, A1 = back ? img.ac : img.am;
    ctx.globalAlpha = labA; ctx.drawImage(L1, (lx - 50) * s - L1.pad, -2.5 * s - L1.pad);
    if (A1) { ctx.globalAlpha = a; ctx.drawImage(A1, (ax - r.amt.w - 50) * s - A1.pad, -2.5 * s - A1.pad); }
    ctx.restore();
    if (sy < 0.22 && fp > 0 && fp < 1) { // the edge of the row as it turns
      ctx.save(); ctx.globalAlpha = a * (1 - sy / 0.22) * 0.9; ctx.fillStyle = r.kind === 'head' ? C.o : C.g;
      ctx.translate(50 * s, (y + 2.5) * s); ctx.rotate(rot); ctx.fillRect((lx - 50) * s, -Math.max(1, s * 0.18) / 2, (ax - lx) * s, Math.max(1, s * 0.18)); ctx.restore();
    }
  });
  ctx.globalAlpha = 1;
}

function drawFly(t) {
  const s = L.s;
  ctx.fillStyle = C.g;
  for (const f of P.fly) {
    if (t < f.t0) continue;
    const p = eio(prog(t, f.t0, f.dur));
    const a = 1 - prog(t, f.t0 + f.dur + 0.05, 0.3);
    if (a <= 0) continue;
    const x = lerp(f.sx, f.tx, p), y = lerp(f.sy, f.ty, p) - Math.sin(p * Math.PI) * 2.5;
    ctx.globalAlpha = a * 0.92;
    ctx.fillRect(x * s + s * 0.08, y * s + s * 0.08, s * 0.84, s * 0.84);
  }
  ctx.globalAlpha = 1;
}

// Kira's pose: turn factor, eyes, squash
function kiraPose(t) {
  const still = REDUCED;
  let f = 1;
  if (still) f = 0;
  else if (t > T.whip - 0.16 && t <= T.whip) f = lerp(1, 1.35, eo(prog(t, T.whip - 0.16, 0.16)));
  else if (t > T.whip && t <= T.whip + 0.14) f = lerp(1.35, -0.45, eio(prog(t, T.whip, 0.14)));
  else if (t > T.whip + 0.14) f = lerp(-0.45, 0, eo(prog(t, T.whip + 0.14, 0.26)));
  const [tvx, tvy] = L.TV;
  let fx = Math.round(tvx * f), fy = Math.round(tvy * f);
  if (!still && t < 2.55 && !L.stacked) fy += Math.round(lerp(-1, 1, eio(prog(t, 1.0, 1.4)))); // eyes follow the flip wave down
  const hs = L.stacked ? 0 : Math.sign(tvx) * (f > 0.5 ? 1 : f < -0.25 ? -1 : 0);

  let eL = 0, eR = 0, mouthDy = 0;
  if (still) { eL = eR = 0; }
  else if (t < T.rest) {
    const open = eo(prog(t, T.eyes, 0.1));
    const blink = 1 - Math.sin(prog(t, 2.2, 0.18) * Math.PI);
    eL = eR = open * blink;
    if (t > 4.5) { eL = 1 - prog(t, 4.5, 0.07); mouthDy = -1; }
    if (t > 5.05) { eR = 1 - prog(t, 5.05, 0.09); }
    if (t > 5.3) mouthDy = 0;
  } else {
    const u = (t - T.rest) % 5.6;
    const open = prog(u, 2.4, 0.09) * (1 - prog(u, 4.3, 0.09));
    eL = eR = open * (1 - Math.sin(prog(u, 3.25, 0.17) * Math.PI));
  }
  // squash and stretch, entrance and hop
  const s = L.s;
  const ent = prog(t, 0.08, 0.62);
  let dy = still ? 0 : lerp(26 * s, 0, eback(ent)) - Math.sin(prog(t, 0.78, 0.36) * Math.PI) * 1.4 * s;
  let sx = 1, sy = still ? 1 : lerp(1.08, 1, eo(ent));
  if (!still) {
    if (t > T.whip - 0.16 && t <= T.whip) { const p = eo(prog(t, T.whip - 0.16, 0.16)); sx = lerp(1, 1.025, p); sy = lerp(1, 0.97, p); }
    else if (t > T.whip && t <= T.whip + 0.14) { sx = 1.06; sy = 0.985; }
    else if (t > T.whip + 0.14 && t < T.whip + 0.6) { const p = eo(prog(t, T.whip + 0.14, 0.46)); sx = lerp(0.975, 1, p); sy = lerp(1.035, 1, p); }
    if (t > 5.05 && t < 5.6) { const p = Math.sin(prog(t, 5.05, 0.5) * Math.PI); sy -= p * 0.02; sx += p * 0.015; }
    if (t >= T.rest) dy += -Math.sin(((t - T.rest) / 3.2) * Math.PI * 2) * 0.45 * s;
  }
  const smear = !still && t > T.whip + 0.03 && t < T.whip + 0.11;
  const nd = still || t < T.rest ? 0 : [0, 1, 0, -1][Math.floor((t - T.rest) / 0.75) % 4];
  return { fx, fy, hs, eL, eR, mouthDy, dy, sx, sy, smear, nd, a: still ? 1 : prog(t, 0.08, 0.16) };
}

function eye(closed, open, amt, ox, oy) {
  const b = open.bb, h = b.y1 - b.y0 + 1, rows = Math.round(h * amt);
  if (rows < 1) { kx.drawImage(closed, ox, oy); return; }
  const y0 = b.y0 + Math.floor((h - rows) / 2);
  kx.drawImage(open, 0, y0, SR, rows, ox, oy + y0, SR, rows);
}

function drawKira(t) {
  const s = L.s, p = kiraPose(t);
  kx.clearRect(0, 0, KS, KS);
  const o = KM, hd = K.head;
  if (p.hs) { kx.drawImage(K.body, 0, 0, SR, hd, o + p.hs, o, SR, hd); kx.drawImage(K.body, 0, hd, SR, SR - hd, o, o + hd, SR, SR - hd); }
  else kx.drawImage(K.body, o, o);
  const fx = o + p.fx, fy = o + p.fy;
  kx.drawImage(K.mouth, fx, fy + p.mouthDy);
  eye(K.eLc, K.eLo, p.eL, fx, fy);
  eye(K.eRc, K.eRo, p.eR, fx, fy);
  kx.drawImage(K.nose[p.nd + 1], fx, fy);
  klx.clearRect(0, 0, kl.width, kl.height);
  klx.drawImage(kc, 0, 0, kl.width, kl.height);
  overlay(klx, kl.width, kl.height);

  const bb = K.body.bb, cx = KM + (bb.x0 + bb.x1 + 1) / 2, cy = KM + bb.y1 + 1;
  const px = (L.KX - KM + cx) * s, py = (L.KY - KM + cy) * s + p.dy;
  const draw = (dx, a, sx) => {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(px + dx, py); ctx.scale(sx, p.sy); ctx.drawImage(kl, -cx * s, -cy * s); ctx.restore();
  };
  ctx.imageSmoothingEnabled = false;
  if (p.smear) {
    const dir = L.stacked ? 0 : 1;
    draw(-dir * 2.2 * s, 0.22, p.sx * 1.08); draw(dir * 2.2 * s, 0.22, p.sx * 1.08); draw(0, p.a, p.sx * 1.12);
  } else draw(0, p.a, p.sx);
}

function drawSparks(t) {
  if (t < T.rest || REDUCED) return;
  const s = L.s, bb = K.body.bb;
  const spots = [
    [L.KX + bb.x1 - 4, L.KY + bb.y0 + 2, 0], [L.KX + bb.x0 - 3, L.KY + bb.y0 + 14, 1.9], [L.PX + PW - 6, L.PY - 4, 3.6],
  ];
  for (const [x, y, ph] of spots) {
    const u = ((t - T.rest + 1.2 - ph) % 5.6 + 5.6) % 5.6;
    if (u > 1.1) continue;
    const k = Math.sin((u / 1.1) * Math.PI);
    ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = C.o;
    for (const [cx, cy] of SPARK.cells) {
      const d = Math.max(Math.abs(cx - 3), Math.abs(cy - 3));
      if (d > Math.round(k * 3.4)) continue;
      ctx.fillRect((x + cx) * s, (y + cy) * s, s, s);
    }
    ctx.restore();
  }
}

function frame(t) {
  ctx.globalAlpha = 1;
  ctx.drawImage(bg, 0, 0);
  drawOrn(t);
  ctx.drawImage(orn, 0, 0);
  drawPanel(t);
  drawKira(t);
  drawSparks(t);
}

let raf = 0;
function loop(now) {
  frame((now - start) / 1000);
  raf = requestAnimationFrame(loop);
}

async function init() {
  const svgP = fetch('../kit/kira-mascot-eyes.svg').then((r) => r.text());
  const fontsP = Promise.all([document.fonts.load('800 40px Bricolage'), document.fonts.load('400 16px Inter'), document.fonts.load('600 16px Inter')]);
  P = buildPanel();
  K = await buildKira(await svgP);
  await fontsP;
  layout();
  root.classList.add('go');
  if (REDUCED) { frame(60); return; }
  start = performance.now();
  raf = requestAnimationFrame(loop);
}

let rt = 0;
addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(() => { if (!K) return; layout(); if (REDUCED) frame(60); }, 120);
});
init().catch((e) => { root.classList.add('go'); throw e; });
})();
