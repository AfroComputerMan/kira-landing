const NS = 'http://www.w3.org/2000/svg', PI = Math.PI, rad = d => d * PI / 180, deg = r => r * 180 / PI, f = n => +n.toFixed(2);
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); }, part = (k, a, b) => clamp((k - a) / (b - a));
const out = k => 1 - (1 - clamp(k)) ** 3, inOut = k => { k = clamp(k); return k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; }, over = (k, s = 1.4) => { k = clamp(k) - 1; return 1 + (s + 1) * k ** 3 + s * k * k; };
const ring = (t, hz, die) => t <= 0 ? 0 : Math.sin(2 * PI * hz * t) * Math.exp(-die * t);
const chance = seed => { let n = Math.floor(Math.abs(seed) * 7919) % 2147483646 + 1; for (let i = 0; i < 4; i++) n = (n * 16807) % 2147483647; return () => (n = (n * 16807) % 2147483647) / 2147483647; };
const drift = (t, seed = 0) => (Math.sin(t * 1.13 + seed * 5.1) + Math.sin(t * .71 + seed * 2.3 + 1) + .6 * Math.sin(t * 2.07 + seed * 3.7)) / 2.6;
const blink = (t, seed = 0, every = 3.4) => { const n = Math.floor(t / every), r = chance(n + seed * 31 + 1), at = r() * (every - .8), twice = r() < .3, one = x => clamp(1 - Math.abs(x - .07) / .075); return Math.max(one(t - n * every - at), twice ? one(t - n * every - at - .26) : 0); };

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], k)).toString(16).padStart(2, '0')).join(''); };
const el = (parent, tag, attrs = {}) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); parent?.append(n); return n; };
const put = (n, attrs) => { for (const k in attrs) n.setAttribute(k, attrs[k]); };
const turn = (a, x = 0, y = 0) => `rotate(${f(a)} ${f(x)} ${f(y)})`, move = (x, y) => `translate(${f(x)} ${f(y)})`;
const spin = ([x, y], a, [cx, cy] = [0, 0]) => { const c = Math.cos(rad(a)), s = Math.sin(rad(a)); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };

const through = pts => pts.slice(1).map((p, i) => { const q = pts[i], a = pts[i - 1] ?? q, b = pts[i + 2] ?? p; return `C${f(q[0] + (p[0] - a[0]) / 6)} ${f(q[1] + (p[1] - a[1]) / 6)} ${f(p[0] - (b[0] - q[0]) / 6)} ${f(p[1] - (b[1] - q[1]) / 6)} ${f(p[0])} ${f(p[1])}`; }).join('');
const loop = pts => { const n = pts.length, at = i => pts[(i + n) % n]; return `M${f(pts[0][0])} ${f(pts[0][1])}` + pts.map((q, i) => { const p = at(i + 1), a = at(i - 1), b = at(i + 2); return `C${f(q[0] + (p[0] - a[0]) / 6)} ${f(q[1] + (p[1] - a[1]) / 6)} ${f(p[0] - (b[0] - q[0]) / 6)} ${f(p[1] - (b[1] - q[1]) / 6)} ${f(p[0])} ${f(p[1])}`; }).join('') + 'Z'; };
const bezier = (p, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; let q = p; while (q.length > 1) q = q.slice(1).map((b, k) => [lerp(q[k][0], b[0], t), lerp(q[k][1], b[1], t)]); return q[0]; });
const normals = pts => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / h, -(b[0] - a[0]) / h]; });
const tube = (pts, wide, { from = 0, to = 1, shift = 0, round = true } = {}) => {
  const n = pts.length - 1, w = typeof wide === 'function' ? wide : t => lerp(wide[0], wide[1], t), N = normals(pts), L = [], R = [];
  const at = t => { const i = Math.min(n - 1, Math.floor(t * n)), k = t * n - i, p = [0, 1].map(j => lerp(pts[i][j], pts[i + 1][j], k)), m = [0, 1].map(j => lerp(N[i][j], N[i + 1][j], k)); return [p, m, w(t)]; };
  const steps = Math.max(2, Math.ceil((to - from) * n)); for (let i = 0; i <= steps; i++) { const [p, m, r] = at(lerp(from, to, i / steps)), s = shift * r; L.push([p[0] + m[0] * (r + Math.min(0, s)), p[1] + m[1] * (r + Math.min(0, s))]); R.unshift([p[0] - m[0] * (r - Math.max(0, s) - 0), p[1] - m[1] * (r - Math.max(0, s))]); }
  const cap = (a, b) => { const r = f(Math.hypot(a[0] - b[0], a[1] - b[1]) / 2); return round ? `A${r} ${r} 0 0 1 ${f(b[0])} ${f(b[1])}` : `L${f(b[0])} ${f(b[1])}`; };
  return `M${f(L[0][0])} ${f(L[0][1])}${through(L)}${cap(L.at(-1), R[0])}${through(R)}${cap(R.at(-1), L[0])}Z`;
};
const joint = (a, b, l1, l2, way = 1) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2), c = (l1 * l1 + d * d - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - c * c)) * way, D = Math.hypot(dx, dy) || 1; return [a[0] + dx / D * c - dy / D * h, a[1] + dy / D * c + dx / D * h]; };
const chain = ([x, y], angles, len) => { const p = [[x, y]]; angles.forEach((a, i) => { const l = Array.isArray(len) ? len[i] : len; x += Math.sin(rad(a)) * l; y += Math.cos(rad(a)) * l; p.push([x, y]); }); return p; };

const KINDS = {};
function make(kind, o = {}) {
  const node = el(null, 'g', { class: `f-${kind}`, 'aria-hidden': 'true', 'pointer-events': 'none' }), body = el(node, 'g', { transform: `scale(${f((o.flip ?? 1) * (o.scale ?? 1) * 1000) / 1000} ${o.scale ?? 1})` });
  const tone = c => o.tint ? mix(c, o.tint[0], o.tint[1]) : c, pose = KINDS[kind](body, o, tone); return { node, kind, pose(s = {}) { pose({ time: 0, ...s }); return this; } };
}

const LINE = '#1f5d44', FUR = '#df6a34', DEEP = '#c4562a', CREAM = '#fef0da', SKIN = '#f3925d', SHINE = '#f8b284';
const HEAD = 'M320 66C280 66 243 79 217 105C190 108 171 131 174 157C174 161 177 165 180 168C159 185 147 209 148 235C149 281 168 314 202 335C240 376 280 396 320 396C360 396 400 376 438 335C472 314 491 281 492 235C493 209 481 185 460 168C463 165 466 161 466 157C469 131 450 108 423 105C397 79 360 66 320 66Z';
const FACE = 'M320 187C304 187 293 160 261 160C238 160 223 174 219 194C190 195 173 222 173 253C173 288 192 313 216 318C218 336 226 352 240 362C264 380 290 390 320 390C350 390 376 380 400 362C414 352 422 336 424 318C448 313 467 288 467 253C467 222 450 195 421 194C417 174 402 160 379 160C347 160 336 187 320 187Z';
const NOSE = [[320, 202], [300, 202, 291, 217, 288, 238], [279, 292, 253, 342, 253, 405], [253, 459, 283, 498, 320, 498], [357, 498, 387, 459, 387, 405], [387, 342, 361, 292, 352, 238], [349, 217, 340, 202, 320, 202]], GLEAM = [[289, 231], [280, 291, 253, 342, 253, 405], [253, 457, 281, 495, 316, 498], [290, 472, 280, 436, 282, 398], [284, 340, 297, 292, 289, 231]];
const TORSO = 'M0-40C-50-40-92-28-116 4C-138 36-134 84-138 124C-146 160-160 196-158 240C-155 306-96 346 0 346C96 346 155 306 158 240C160 196 146 160 138 124C134 84 138 36 116 4C92-28 50-40 0-40Z';
const BIB = 'M0-14C-34-14-62-10-84 4C-106 34-116 62-116 94C-116 106-110 109-104 102C-101 99-99 96-97 92C-106 122-114 160-114 206C-114 276-70 324 0 324C70 324 114 276 114 206C114 160 106 122 97 92C99 96 101 99 104 102C110 109 116 106 116 94C116 62 106 34 84 4C62-10 34-14 0-14Z';
const OPEN = [[[0, -14], [0, 34], 33, 33], [[-20, 40], [-31, 84], 13, 12], [[0, 44], [-2, 98], 13.5, 12], [[19, 40], [27, 86], 13, 12], [[24, 10], [58, 34], 13, 11]];
const FOOT = [[[0, -10], [2, 46], 31, 33], [[-19, 52], [-25, 88], 14, 13], [[3, 58], [3, 98], 14, 13], [[24, 52], [30, 86], 13, 12], [[22, 8], [50, 28], 13, 12]];
const FIST = 'M-40 4C-46-26-20-40 4-39C32-38 48-20 46 8C45 38 26 50 0 49C-26 48-36 34-40 4Z', KNUCKLES = 'M-16 26V2M8 28V2';
const digits = list => list.map(([a, b, w0, w1]) => tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], [w0, w1])).join('');
const EYES = { open: [18.5, 21, 0], wide: [21.8, 24.8, -3], bright: [20.7, 23.5, -2], small: [17.4, 19.7, 4] };
const BROWS = { up: 'M238 172C246 162 264 160 274 167M366 167C376 160 394 162 402 172', worry: 'M233 184C246 180 262 172 272 162M368 162C378 172 394 180 407 184', one: 'M238 178C248 171 264 171 274 177M364 160C376 150 396 152 405 165' };
const MOUTHS = { smile: 'M232 262C246 300 280 318 320 318S394 300 408 262', soft: 'M245 280C256 301 286 312 320 312S384 301 395 280', worry: 'M244 308C250 288 280 278 320 278S390 288 396 308', sleep: 'M250 290C262 302 288 308 320 308S378 302 390 290' };
const SMILING = 'M237 219C242 196 277 196 282 219M358 219C363 196 398 196 403 219', SHUT = 'M237 208C243 227 276 227 282 208M358 208C364 227 397 227 403 208';
const MOODS = { happy: { eyes: 'smile', mouth: 'smile', blush: 1 }, calm: { eyes: 'open', mouth: 'soft' }, curious: { eyes: 'open', brows: 'one', mouth: 'soft', tilt: 6 }, excited: { eyes: 'bright', brows: 'up', mouth: 'laugh', blush: 1, lift: -8 }, surprised: { eyes: 'wide', brows: 'up', mouth: 'oh', lift: -5 }, proud: { eyes: 'smile', brows: 'up', mouth: 'smile', blush: 1, lift: -7, tilt: -3, more: 'star' }, worried: { eyes: 'small', brows: 'worry', mouth: 'worry', lift: 6, more: 'drop' }, sleepy: { mouth: 'sleep', lift: 9, tilt: 4, more: 'zed' } };
const ARM = 212, FORE = 244, THIGH = 128, SHIN = 132, SIDE = 106, HIP = 82, SITS = 330, HANG = 436;

KINDS.kira = (g, o, tone) => {
  const [fur, deep, cream, line, paw] = [FUR, DEEP, CREAM, LINE, SKIN].map(tone), back = el(g, 'g', { fill: line, stroke: line, 'stroke-width': 26, 'stroke-linejoin': 'round' }), P = {};
  const at = Object.fromEntries(['far', 'body', 'low', 'near', 'bib', 'lap', 'front'].map(n => [n, el(g, 'g')]));
  const piece = (id, slot, colour, d) => { P[id] = [el(back, 'path'), el(slot, 'path', { fill: colour })]; if (d) set(id, { d }); }, set = (id, attrs) => P[id].forEach(n => put(n, attrs)), into = (n, slot) => n.parentNode === slot || slot.append(n);
  const stroke = (w = 11) => ({ fill: 'none', stroke: line, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), knuckles = {};
  piece('tail', at.far, deep); piece('torso', at.body, fur, TORSO); for (const s of 'LR') { piece('leg' + s, at.low, fur); piece('foot' + s, at.low, paw, digits(FOOT)); }
  for (const s of 'LR') { piece('arm' + s, at.far, fur); piece('hand' + s, at.far, paw); knuckles[s] = el(at.far, 'path', { ...stroke(7), d: KNUCKLES }); }
  piece('head', at.bib, fur, HEAD); const bib = el(at.bib, 'path', { fill: cream, d: BIB }), head = el(at.front, 'g'), face = el(head, 'g');
  el(face, 'path', { fill: cream, d: FACE }); const blush = el(face, 'g', { fill: tone('#f4a98f') }); for (const x of [210, 430]) el(blush, 'ellipse', { cx: x, cy: 256, rx: 21, ry: 11 });
  const brows = el(face, 'path', stroke(9)), eyes = el(face, 'g'), balls = [260, 380].map(x => ({ x, ball: el(eyes, 'ellipse', { fill: line }), spark: el(eyes, 'circle', { fill: cream }) })), lids = el(face, 'path', stroke(12)), mouth = el(face, 'path', stroke());
  const oh = el(face, 'ellipse', { cx: 320, cy: 306, rx: 71, ry: 27, fill: line }), laugh = el(face, 'g'); el(laugh, 'path', { fill: line, stroke: line, 'stroke-width': 8, 'stroke-linejoin': 'round', d: 'M236 268C262 280 290 284 320 284S378 280 404 268C405 318 372 352 320 352S235 318 236 268Z' }); el(laugh, 'path', { fill: tone('#e8795a'), d: 'M252 322C268 306 292 304 320 304S372 306 388 322C374 341 350 350 320 350S266 341 252 322Z' });
  const nose = [SKIN, SHINE].map(c => el(head, 'path', { fill: tone(c) })), more = { star: el(head, 'path', { fill: tone('#ffc64f'), stroke: tone('#ffc64f'), 'stroke-width': 8, 'stroke-linejoin': 'round', d: 'M542 78L553 104L581 107L560 126L566 154L542 139L518 154L524 126L503 107L531 104Z' }), drop: el(head, 'path', { fill: tone('#8cc9d6'), d: 'M486 128C502 150 510 162 510 174A24 24 0 0 1 462 174C462 162 470 150 486 128Z' }), zed: el(head, 'path', { ...stroke(), stroke: tone('#5aa885'), d: 'M508 122H540L508 158H540M562 66H584L562 92H584' }) };
  const spread = digits(OPEN);

  return s => {
    const J = s.neck ? s : s.sit ? sitting(s) : hanging(s), k = MOODS[s.mood ?? J.mood] ?? MOODS.calm, st = J.stretch ?? 1, { neck, lean } = J, trunk = p => { const q = spin([p[0] / Math.sqrt(st), p[1] * st], -lean); return [neck[0] + q[0], neck[1] + q[1]]; };
    const body = `${move(...neck)} ${turn(-lean)} scale(${f(1 / Math.sqrt(st))} ${f(st)})`; set('torso', { transform: body }); put(bib, { transform: body });

    for (const [id, sd] of [['L', -1], ['R', 1]]) {
      const { at: goal, shut = 0, bend, twist = 0 } = J['hand' + id], a = trunk([sd * SIDE, 30]), long = Math.max(1, Math.hypot(goal[0] - a[0], goal[1] - a[1]) / (ARM + FORE)), up = smooth(part(a[1] - goal[1], -60, 190)), out = Math.abs(deg(Math.atan2(goal[0] - a[0], goal[1] - a[1]))),
        away = bend ?? -sd * (1 - 2 * smooth(part(out, 32, 62)) + 2 * smooth(part(out, 100, 140))), e = [1, -1].map(v => joint(a, goal, ARM * long, FORE * long, v)).reduce((p, q) => [0, 1].map(i => lerp(q[i], p[i], (away + 1) / 2))), h = Math.hypot(goal[0] - e[0], goal[1] - e[1]) || 1, w = [goal[0] - (goal[0] - e[0]) / h * 34, goal[1] - (goal[1] - e[1]) / h * 34];
      const soft = (p, q) => [lerp(p[0], q[0], .8), lerp(p[1], q[1], .8)], slot = up > .35 ? at.far : at.near, fist = shut > .5, spot = `${move(...(fist ? goal : w))} ${turn(deg(Math.atan2(e[0] - w[0], w[1] - e[1])) + twist)} scale(${-sd} 1)`;
      set('arm' + id, { d: tube(bezier([a, soft(a, e), soft(w, e), w]), t => lerp(41, 31, smooth(t * 1.3))) }); put(P['arm' + id][1], { fill: mix(fur, deep, up) }); set('hand' + id, { d: fist ? FIST : spread, transform: spot }); put(knuckles[id], { transform: spot, opacity: fist ? 1 : 0 });
      for (const n of [P['arm' + id][1], P['hand' + id][1], knuckles[id]]) into(n, slot);

      const { hip, knee, toe = 0 } = J['leg' + id], [b, c, d] = chain(trunk([sd * HIP, 262]), [hip, knee], [THIGH * (J.short ?? 1), SHIN]);
      set('leg' + id, { d: tube(bezier([b, soft(b, c), soft(d, c), d]), t => lerp(60, 33, smooth(t * 1.15))) }); set('foot' + id, { transform: `${move(...d)} ${turn(-knee - toe)} scale(${sd} 1)` }); for (const n of [P['leg' + id][1], P['foot' + id][1]]) into(n, J.lap ? at.lap : at.low);
    }
    const n = J.tail.length - 1; set('tail', { d: tube(chain(trunk([0, 300]), Array.from({ length: 14 }, (_, i) => { const p = i / 13 * n, m = Math.min(n - 1, Math.floor(p)); return lerp(J.tail[m], J.tail[m + 1], p - m); }), 32), [24, 17]) });

    const top = trunk([0, 0]), look = clamp(s.look ?? J.look ?? 0, -1, 1), up = clamp(s.up ?? J.up ?? 0, -1, 1), place = `${move(top[0], top[1] + (k.lift ?? 0))} ${turn(J.head + (k.tilt ?? 0))} translate(-320 -350)`; set('head', { transform: place }); put(head, { transform: place }); put(face, { transform: move(look * 13, up * 7) });
    const lid = s.blink ?? blink(s.time, 1), eye = EYES[k.eyes], shut = !eye || lid >= .75; put(blush, { opacity: k.blush ?? 0 }); put(brows, { d: BROWS[k.brows] ?? '', transform: move(look * 5, up * 4) }); put(eyes, { opacity: shut ? 0 : 1 }); put(lids, { d: k.eyes === 'smile' ? SMILING : shut ? SHUT : '', transform: move(look * 9, up * 7) });
    if (eye) for (const { x, ball, spark } of balls) { const r = eye[0] / 18.5, X = x + look * 11, Y = 212 + eye[2] + up * 9; put(ball, { cx: f(X), cy: f(Y), rx: eye[0], ry: f(eye[1] * (1 - lid * .8)) }); put(spark, { cx: f(X - 6 + look * 3), cy: f(Y - 8 * r), r: f(6.2 * r * (1 - lid)) }); }
    put(mouth, { d: MOUTHS[k.mouth] ?? '' }); put(oh, { opacity: k.mouth === 'oh' ? 1 : 0 }); put(laugh, { opacity: k.mouth === 'laugh' ? 1 : 0 });
    const way = chain([320, 208], Array.from({ length: 12 }, (_, i) => lerp(J.nose[0] * .7, J.nose[1], i / 11)), 26), hang = (x, y) => { const d = clamp((y - 208) / 26, -1, 11.99), m = Math.max(0, Math.floor(d)), [p, q] = [way[m], way[m + 1]], [u, v] = [(q[0] - p[0]) / 26, (q[1] - p[1]) / 26]; return `${f(p[0] + (q[0] - p[0]) * (d - m) + v * (x - 320))} ${f(p[1] + (q[1] - p[1]) * (d - m) - u * (x - 320))}`; };
    [NOSE, GLEAM].forEach((d, i) => put(nose[i], { transform: move(look * 20, up * 9), d: 'M' + hang(...d[0]) + d.slice(1).map(c => `C${hang(c[0], c[1])} ${hang(c[2], c[3])} ${hang(c[4], c[5])}`).join('') + 'Z' }));
    for (const m in more) put(more[m], { opacity: k.more === m && s.more !== 0 ? 1 : 0 });
  };
};

const hanging = s => {
  const { time, arm = 0, load = -1, tuck = 0, ext = .86, hold = [0, 0], long = 1, stretch = 1 } = s, idle = drift(time * .8, 2), body = arm + (s.body ?? 1.6 * idle), lean = body + load * 15, legs = body + (s.legs ?? 2.5 * drift(time * .8 - .5, 2)), shin = legs + (s.shin ?? 0), one = Math.abs(load);
  const drop = spin([0, lerp(HANG - 20, HANG, one) * long], -arm), off = spin([load * SIDE, 30], -lean), neck = [hold[0] + drop[0] - off[0], hold[1] + drop[1] - off[1]], hands = {};
  for (const [id, sd] of [['L', -1], ['R', 1]]) {
    const holds = s['hold' + id] ?? (one < .5 || Math.sign(load) === sd ? 1 : 0), grip = s['grip' + id] ?? [hold[0] + (one < .5 ? sd * 34 : 0), hold[1]], sh = spin([sd * SIDE, 30], -lean), angle = s['reach' + id] ?? s.reach ?? body + sd * 25 + 3 * idle, l = (ARM + FORE) * (s['ext' + id] ?? ext), free = [neck[0] + sh[0] + Math.sin(rad(angle)) * l, neck[1] + sh[1] + Math.cos(rad(angle)) * l], k = smooth(holds);
    hands['hand' + id] = { at: [lerp(free[0], grip[0], k), lerp(free[1], grip[1], k)], shut: s['shut' + id] ?? k, bend: s['bend' + id], twist: s['twist' + id] };
  }
  const t = s.tail ?? legs, tail = Array.isArray(t) ? t : [t - 14, t - 22 + 3 * idle, t + 8 + 5 * drift(time * .8 - 1, 4), t + 46 + 8 * drift(time * .8 - 1.6, 4)];
  return { neck, lean, stretch, head: s.head ?? -lean * .3, ...hands, legL: { hip: legs - 9 - tuck * 52, knee: shin + 5 + tuck * 58, toe: -10 - tuck * 14 }, legR: { hip: legs + 9 + tuck * 52, knee: shin - 5 - tuck * 58, toe: 10 + tuck * 14 }, tail, nose: s.nose ?? [1.4 * idle, 2.6 * drift(time * .8 - .7, 2)] };
};
const sitting = s => {
  const { time, wave = 0, press = 0 } = s, breath = Math.sin(time * 1.9), lean = (s.lean ?? 0) + 1.1 * drift(time, 3) - wave * 4, neck = [-lean * 3, -SITS * (1 - press * .2) + 3 * breath], k = smooth(wave), beat = Math.sin(time * 10.5) * k, kick = (at, by) => (s.kick ?? 1) * by * Math.sin(time * 2.1 - at), sh = spin([SIDE, 30], -lean), k1 = lerp(19, 142 - 9 * beat, k), l = lerp(302, 330 + 12 * beat, k) + 146 * Math.sin(PI * k), up = [neck[0] + sh[0] + Math.sin(rad(k1)) * l, neck[1] + sh[1] + Math.cos(rad(k1)) * l];
  return { neck, lean, lap: 1, stretch: 1 - press * .2, short: .36, head: (s.head ?? 0) - lean * .4 + k * 5 + k * 1.6 * Math.sin(time * 10.5 - .9), handL: { at: [-204, -14], twist: 34 }, handR: { at: up, twist: lerp(-34, 14 * Math.sin(time * 10.5 - .8), k), bend: k ? lerp(-1, 1, smooth(part(k, .3, .7))) : undefined },
    legL: { hip: -20 + kick(0, 5) - press * 22, knee: -3 + kick(.5, 8), toe: -9 + kick(.9, 5) }, legR: { hip: 20 + kick(1.9, 5) + press * 22, knee: 3 + kick(2.4, 8), toe: 9 + kick(2.8, 5) },
    tail: s.tail ?? [50, 66 + 5 * drift(time * 1.4, 8), 18 + 9 * drift(time * 1.4 - .6, 8), -34 + 15 * drift(time * 1.4 - 1.2, 8)], nose: s.nose ?? [1.6 * Math.sin(time * 1.9 - .5) + 1.6 * k * Math.sin(time * 10.5 - 1.6), 3 * Math.sin(time * 1.9 - 1) + 3.4 * k * Math.sin(time * 10.5 - 2.4)] };
};

const blend = (a, b, k) => typeof a === 'number' ? lerp(a, b, k) : Array.isArray(a) ? a.map((v, i) => blend(v, b[i], k)) : a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map(n => [n, n in b ? blend(a[n], b[n], k) : a[n]])) : k < .5 ? a : b;
const swing = (list, { size = .42, gravity = 5800, tail = 3, step = 240 } = {}) => {
  const g = gravity * size, stops = list.map(o => ({ ...o })), last = stops.at(-1), polar = (o, a, l = o.long) => [o.x + Math.sin(a) * l, o.y + Math.cos(a) * l];
  stops.forEach((o, i) => {
    const next = stops[i + 1], prev = stops[i - 1]; o.dir = Math.sign(next ? next.x - o.x : o.x - prev?.x) || 1; o.lead = o.dir > 0 ? 'R' : 'L'; o.trail = o.dir > 0 ? 'L' : 'R'; if (o.seat) return;
    const from = o.from ?? (prev ? 0 : -50 * o.dir), p1 = rad(62) + 2 * PI * (o.turns ?? 0);
    if (o.off === undefined) { const w = Math.sqrt(g / (o.long + 560 * size)), push = rad(o.push ?? 34) * o.dir; o.angle = t => { const s = Math.max(0, t - o.at); return Math.exp(-s * (o.calm ?? .55)) * (rad(from) * Math.cos(w * s) + push * Math.sin(w * s)); }; return; }
    const wide = prev ? rad(o.to ?? 46 * o.dir) / Math.sin(p1) : rad(Math.abs(from)) * o.dir, p0 = prev ? Math.asin(clamp(rad(from) / wide, -1, 1)) : -PI / 2, w = (p1 - p0) / (o.off - o.at); o.angle = t => wide * Math.sin(p0 + w * (clamp(t, o.at, o.off) - o.at));
  });
  const start = stops[0].at, end = (last.off ?? last.at) + tail, above = o => [o.x, o.y - (SITS + HANG - 20) * size], held = (o, t) => o.seat ? above(o) : polar(o, o.angle(t)), pace = (o, t) => o.seat ? null : [1, 0].map((_, i) => (held(o, t + 1e-3)[i] - held(o, t - 1e-3)[i]) / 2e-3);
  const give = (o, t) => o.seat ? 0 : 34 * size * ring(t - o.at, 1.9, 4.5) * (o === stops[0] ? 0 : 1);
  const hand = t => {
    const i = Math.max(0, stops.findLastIndex(o => t >= o.at)), a = stops[i], b = stops[i + 1]; if (!b || t < a.off) { const p = held(a, t); return [p[0], p[1] + give(a, t)]; }
    const T = b.at - a.off, k = (t - a.off) / T, p = held(a, a.off - 1e-6), q = held(b, b.at), va = a.seat ? [(q[0] - p[0]) / T * .9, -g * T * .62 + (q[1] - p[1]) / T] : pace(a, a.off - 2e-3), vb = b.seat ? [(q[0] - p[0]) / T * .7, g * T * .5 + (q[1] - p[1]) / T * .8] : pace(b, b.at + 2e-3);
    return [0, 1].map(j => (2 * k ** 3 - 3 * k * k + 1) * p[j] + (k ** 3 - 2 * k * k + k) * T * va[j] + (3 * k * k - 2 * k ** 3) * q[j] + (k ** 3 - k * k) * T * vb[j]);
  };
  const grips = { L: [], R: [] }; stops.forEach((o, i) => { if (o.seat) return; const D = (o.off ?? o.at + 1.2) - o.at; if (!i) grips[o.trail].push([o.at - 9, o.off ?? 1e9, o]); else { grips[o.lead].push([o.at, o.off === undefined ? 1e9 : o.at + D * .6, o]); grips[o.trail].push([o.at + (o.off === undefined ? .42 : D * .3), o.off ?? 1e9, o]); } });
  const HZ = 120, n = Math.ceil((end - start) * HZ), rows = [], dt = 1 / step, spring = (q, to, hz, die) => { const w = 2 * PI * hz; q[1] += (w * w * (to - q[0]) - 2 * die * w * q[1]) * dt; q[0] += q[1] * dt; return q[0]; };
  const a0 = stops[0].seat ? 0 : deg(stops[0].angle(start)), q = {}; for (const id of ['arm', 'body', 'legs', 'shin', 't0', 't1', 't2', 't3', 'n0', 'n1']) q[id] = [a0, 0]; for (const [id, v] of [['head', 0], ['long', 1], ['stretch', 1], ['load', stops[0].seat ? 0 : -stops[0].dir], ['tuck', .1], ['L', -30], ['R', 30], ['extL', .8], ['extR', .8], ['look', 0]]) q[id] = [v, 0];
  const world = (sd, a) => sd < 0 ? a > 90 ? a - 360 : a : a < -90 ? a + 360 : a;
  for (let s = 0; s <= n * step / HZ; s++) {
    const t = start + s * dt, p = hand(t), h = 4e-3, a = hand(t - h), b = hand(t + h), acc = [(a[0] + b[0] - 2 * p[0]) / h / h, (a[1] + b[1] - 2 * p[1]) / h / h].map(v => clamp(v, -3 * g, 3 * g)), vx = (b[0] - a[0]) / 2 / h;
    const i = Math.max(0, stops.findLastIndex(o => t >= o.at)), o = stops[i], next = stops[i + 1], air = next && t >= o.off, k = air ? part(t, o.off, next.at) : o.off === undefined ? 0 : part(t, o.at, o.off), { dir } = o, sit = o.seat && !air;
    const fx = -acc[0], fy = g - acc[1], load = Math.min(2.4, Math.hypot(fx, Math.max(0, fy)) / g), down = clamp(deg(Math.atan2(fx, Math.max(fy, .12 * g))), -72, 72);
    const drive = sit ? 0 : air ? dir * lerp(16, -20, smooth(k)) : o.off === undefined ? 5 * dir * Math.exp(-(t - o.at) * 1.2) * Math.sin((t - o.at) * 5) : i ? dir * lerp(-10, 24, smooth(k * 1.25)) : dir * lerp(-13, 25, smooth(part(k, .34, .86))), tuck = air ? .15 + .75 * Math.sin(PI * clamp(k * 1.1)) : o.off === undefined ? .08 : .1 + .34 * smooth(part(k, .5, .9));
    spring(q.arm, air ? -34 * dir * Math.sin(PI * Math.min(1, k * .62 + .05)) : down, 2.5, .62); spring(q.body, q.arm[0] + drive * .5, 1.9, .5); spring(q.legs, q.body[0] + drive, 1.65, .42); spring(q.shin, q.legs[0] + drive * .5, 1.5, .38);
    const wind = clamp(-vx / size * .02, -46, 46); spring(q.t0, q.body[0] - 16 * dir + wind * .4, 1.5, .5); spring(q.t1, q.t0[0] + wind * .5, 1.3, .42); spring(q.t2, q.t1[0] + 14 * dir, 1.15, .38); spring(q.t3, q.t2[0] + 26 * dir, 1, .34);
    spring(q.head, clamp(-(q.body[0]) * .32, -17, 17), 2.1, .7); const pull = clamp(down * .7 * Math.min(1, load) + wind * .22, -36, 36); spring(q.n0, pull, 2.1, .3); spring(q.n1, q.n0[0] * 1.1, 1.6, .24);
    spring(q.long, air ? lerp(1, .9, Math.sin(PI * k)) : clamp(1 + .05 * (load - 1), .95, 1.07), 3, .5); spring(q.stretch, air ? 1.03 : clamp(1 + .055 * (load - 1), .95, 1.09), 2.8, .42); spring(q.tuck, tuck, 3, .8); spring(q.look, sit || o.off === undefined && !air ? 0 : dir * .85, 1.6, 1);
    const on = id => grips[id].find(([x, y]) => t >= x && t < y)?.[2], L = on('L'), R = on('R'); spring(q.load, air ? (next.seat ? 0 : next.dir) : L && R ? 0 : L ? -1 : R ? 1 : 0, 3.4, .9);
    const row = { p, arm: q.arm[0], load: clamp(q.load[0], -1, 1), long: q.long[0] }, J = hanging({ time: 0, arm: row.arm, body: q.body[0] - q.arm[0], load: row.load, long: row.long, stretch: q.stretch[0] });
    const aims = {}; for (const [id, sd] of [['L', -1], ['R', 1]]) {
      const sh = spin([sd * SIDE, 30], -J.lean), from = [J.neck[0] + sh[0], J.neck[1] + sh[1]], to = c => { const d = [(c[0] - p[0]) / size - from[0], (c[1] - p[1]) / size - from[1]]; return [world(sd, deg(Math.atan2(d[0], d[1]))), Math.hypot(...d) / (ARM + FORE)]; };
      const mine = on(id), soon = grips[id].find(([x]) => x > t), spot = (v, at) => { const [x, y] = held(v, at); const l = v.long, up = id === v.trail && stops.indexOf(v) ? 46 * size : 0; return [x - (x - v.x) / l * up, y - (y - v.y) / l * up + give(v, at)]; };
      if (mine) { const c = spot(mine, t), [angle, e] = to(c); q[id] = [angle, 0]; q['ext' + id] = [e, 0]; row['on' + id] = [(c[0] - p[0]) / size, (c[1] - p[1]) / size]; row['k' + id] = 1; }
      else {
        const near = soon ? part(soon[0] - t, .95, .3) : 0, c = soon && spot(soon[2], Math.max(t, soon[0])), [angle, e] = c ? to(c) : [0, 0], leading = air ? id === next.lead : sd === dir, rest = air && next.seat ? sd * 104 : q.body[0] + sd * 27 + (leading ? 0 : -dir * (air || i && k < .3 ? 74 : 16)), aim = smooth(near) * (soon && (leading || t >= soon[2].at) ? 1 : 0);
        spring(q[id], lerp(rest, angle, aim), lerp(2, 3.6, aim), .72); spring(q['ext' + id], lerp(air ? .92 : .8, Math.min(1.02, e), aim), 3.4, .85); row['k' + id] = soon ? smooth(part(soon[0] - t, .09, 0)) : 0; row['on' + id] = c && row['k' + id] ? [(c[0] - p[0]) / size, (c[1] - p[1]) / size] : [0, 0];
      }
      aims['reach' + id] = q[id][0]; aims['ext' + id] = q['ext' + id][0];
    }
    if (s % (step / HZ)) continue;
    Object.assign(row, aims, { body: q.body[0] - q.arm[0], legs: q.legs[0] - q.body[0], shin: q.shin[0] - q.legs[0], tail: [q.t0[0], q.t1[0], q.t2[0], q.t3[0]], head: q.head[0], nose: [q.n0[0], q.n1[0]].map(v => 58 * Math.tanh((v + q.head[0]) / 58)), tuck: clamp(q.tuck[0]), stretch: q.stretch[0], look: q.look[0] }); rows.push(row);
  }
  const ropes = stops.filter(o => !o.seat).map((o, r) => {
    const over = o.tail ?? .42, m = 9, len = o.long / m, count = Math.round(m * (1 + over)) + 1, P = Array.from({ length: count }, (_, i) => { const a = o === stops[0] ? o.angle(start) : 0, l = i * len; return i <= m ? polar(o, a, l) : [polar(o, a, o.long)[0], polar(o, a, o.long)[1] + (i - m) * len]; }), W = P.map(p => [...p]), out = [];
    for (let s = 0; s <= n * 4; s++) {
      const t = start + s / HZ / 4, d = 1 / HZ / 4, on = t >= o.at - 1e-9 && (o.off === undefined || t < o.off) || o === stops[0] && t < o.at, tie = give(o, t) * .5, wind = Math.sin(t * 1.7 + r * 2 + o.x) * 60 * size, hold = on && hand(t);
      for (let i = 1; i < count; i++) { const v = [0, 1].map(j => (P[i][j] - W[i][j]) * (1 - 1.5 * d)); W[i] = P[i]; P[i] = [P[i][0] + v[0] + wind * d * d * i / m, P[i][1] + v[1] + g * d * d]; }
      for (let e = 0; e < 26; e++) { P[0] = [o.x, o.y + tie]; if (hold) P[m] = hold; for (let i = 1; i < count; i++) { const a = P[i - 1], b = P[i], x = b[0] - a[0], y = b[1] - a[1], h = Math.hypot(x, y) || 1, c = (h - len * 1.004) / h / 2; if (i > 1 && !(hold && i - 1 === m)) P[i - 1] = [a[0] + x * c, a[1] + y * c]; if (!(hold && i === m)) P[i] = [b[0] - x * c, b[1] - y * c]; } }
      P[0] = [o.x, o.y + tie]; if (hold) P[m] = hold; if (s % 4 === 0) out.push(P.map(p => [...p]));
    }
    return out;
  });
  const at = t => {
    const u = clamp((t - start) * HZ, 0, rows.length - 1.001), m = Math.floor(u), r = blend(rows[m], rows[m + 1], u - m), i = Math.max(0, stops.findLastIndex(o => t >= o.at)), o = stops[i], next = stops[i + 1], air = next && t >= o.off, k = air ? part(t, o.off, next.at) : 0;
    const J = hanging({ time: t, arm: r.arm, body: r.body, load: r.load, long: r.long, legs: r.legs, shin: r.shin, tail: r.tail, head: r.head, nose: r.nose, tuck: r.tuck, stretch: r.stretch, holdL: r.kL, holdR: r.kR, gripL: r.onL, gripR: r.onR, reachL: r.reachL, reachR: r.reachR, extL: r.extL, extR: r.extR });
    const seat = o.seat ? o : air && next.seat ? next : null; let state = J, sit = 0;
    if (seat) {
      const s = t - seat.at, landing = s < 0 || !air && i, press = !air && i ? 1.7 * ring(s, 1.5, 4.8) : 0, crouch = o.seat && o.off !== undefined ? 1.5 * smooth(part(t, o.off - .5, o.off - .12)) * (1 - 1.5 * smooth(part(t, o.off - .1, o.off + .05))) : 0;
      sit = !air ? 1 : seat === o ? 1 - smooth(part(k, .02, .4)) : smooth(part(k, .5, 1)); const S = sitting({ time: t, press: press + crouch, lean: crouch * 5 * (next?.x < o.x ? 1 : -1), wave: seat.wave ? smooth(part(t, seat.wave[0], seat.wave[0] + .35)) * (1 - smooth(part(t, seat.wave[1], seat.wave[1] + .35))) : 0, kick: landing ? smooth(s / 1.2) : 1 });
      const shift = [(seat.x - r.p[0]) / size, (seat.y - r.p[1]) / size], put = v => [v[0] + shift[0], v[1] + shift[1]]; S.neck = put(S.neck); S.handL.at = put(S.handL.at); S.handR.at = put(S.handR.at); if (landing) { const slow = Math.exp(-Math.max(0, s) * 2.2), late = [0, 1].map(j => r.nose[j] * slow); S.nose = S.nose.map((v, j) => v + late[j]); const up = Math.sin(PI * part(s, -.3, .75)) ** 2; S.tail = S.tail.map((v, j) => lerp(r.tail[j], v, smooth(part(s, -.3 + j * .06, .1 + j * .16))) + up * [42, 34, 6, -40][j]); } S.short = lerp(1, S.short, sit); J.short = 1; J.lap = 0; for (const h of ['handL', 'handR']) J[h].twist ??= 0; state = blend(J, S, sit); state.lap = sit > .6 ? 1 : 0;
    }
    state.look = r.look * (1 - sit); state.mood = (air ? next.moodIn : t > o.at + .25 ? o.mood : o.moodIn) ?? (air ? 'excited' : sit ? 'happy' : i && t < o.at + .3 ? 'excited' : t > (o.off ?? 1e9) - .45 ? 'excited' : 'happy');
    return { x: r.p[0], y: r.p[1], state, vines: ropes.map(p => { const w = clamp((t - start) * HZ, 0, p.length - 1.001), a = Math.floor(w); return blend(p[a], p[a + 1], w - a); }), air: !!air, sit };
  };
  return { at, start, end, stops, size };
};

KINDS.vine = (g, o, tone) => {
  const { color = '#2a765d', lit = '#4a9474', leaf = '#337f58', wide = 9, leaves = 9, seed = 3 } = o, stem = el(g, 'path', { fill: tone(color) }), light = el(g, 'path', { fill: tone(lit) }), r = chance(seed), list = Array.from({ length: leaves }, (_, i) => ({ at: (i + .3 + r() * .6) / leaves, side: i % 2 ? 1 : -1, a: 42 + r() * 34, l: wide * (3.4 + r() * 2.2), late: r(), lit: r() < .45 })), nodes = list.map(v => el(g, 'path', { fill: tone(v.lit ? lit : leaf) }));
  return s => {
    const { time, long = 600, hand } = s; let pts = s.points;
    if (!pts) { const h = hand ?? [Math.sin(time * 1.1 + seed) * long * .012, long], n = Math.hypot(...h) || 1, bow = (s.bow ?? 0) * n, m = [h[0] / 2 + h[1] / n * bow, h[1] / 2 - h[0] / n * bow], hangs = chain(h, Array.from({ length: 4 }, (_, i) => (s.lag ?? 0) * (1 - i * .16) + 4 * drift(time - i * .3, seed)), long * .1); pts = [...bezier([[0, 0], m, h], 8), ...hangs.slice(1)]; }
    const line = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] ?? pts[i], b = pts[i], c = pts[i + 1], d = pts[i + 2] ?? c; for (let j = 0; j < 3; j++) { const t = j / 3; line.push([0, 1].map(x => .5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t ** 3))); } } line.push(pts.at(-1));
    const w = t => wide * (1 - .55 * t) * (1 + .1 * Math.sin(t * 40)); put(stem, { d: tube(line, w) }); put(light, { d: tube(line, w, { shift: 1.35 }) });
    nodes.forEach((n, i) => { const v = list[i], u = v.at * (line.length - 1), m = Math.floor(u), p = line[m], q = line[Math.min(line.length - 1, m + 1)], along = deg(Math.atan2(q[0] - p[0], q[1] - p[1])), k = u - m, l = v.l, y = l * .27, sway = 5 * drift(time * 1.3 + v.late * 9, seed + i); put(n, { transform: `${move(lerp(p[0], q[0], k), lerp(p[1], q[1], k))} ${turn(90 - along * .6 - v.side * v.a + sway)}`, d: `M0 0Q${f(l * .42)} ${f(-y)} ${f(l)} 0Q${f(l * .42)} ${f(y)} 0 0Z` }); });
  };
};

const BIRDS = { sun: { back: '#f6b648', wing: '#c9802b', belly: '#ffe9ae', cap: '#1f5a45', beak: '#de6340' }, river: { back: '#3f937f', wing: '#1f625f', belly: '#fff3df', cap: '#3f937f', beak: '#ffa553' }, dusk: { back: '#de6340', wing: '#1f5a45', belly: '#ffc99a', cap: '#1f5a45', beak: '#ffda7a' } };
KINDS.bird = (g, o, tone) => {
  const c = Object.fromEntries(Object.entries({ ...BIRDS[o.colour ?? 'sun'], ...o.tones }).map(([k, v]) => [k, tone(v)])), dark = tone('#153d32'), leg = tone('#8a4b2a');
  const legs = [0, 1].map(() => el(g, 'path', { fill: 'none', stroke: leg, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })), all = el(g, 'g'), far = el(all, 'path', { fill: mix(c.wing, dark, .3) }), tail = el(all, 'path', { fill: c.wing, d: 'M-18-8C-34-8-52-6-69-2C-73-1-73 3-69 4L-64 4.500C-67 6-66 9-62 9C-46 9-32 8-18 6Z' });
  el(all, 'path', { fill: c.back, d: loop([[30, -24], [44, -8], [34, 12], [10, 21], [-16, 14], [-32, 2], [-30, -9], [-10, -17], [12, -24]]) }); el(all, 'path', { fill: c.belly, d: loop([[44.6, -8], [35, 12.7], [10, 21.8], [-16, 14.8], [-25, 7], [-6, 4], [16, -1], [30, -10]]) });
  const head = el(all, 'g'), near = el(all, 'path', { fill: c.wing }); el(head, 'circle', { cx: 6, cy: -8, r: 18.5, fill: c.back }); el(head, 'path', { fill: c.belly, d: 'M23-6C23 5 14 11 4 10C1 5 5-1 12-3C16-4 20-6 23-6Z' }); el(head, 'path', { fill: c.cap, d: 'M-12-12C-10-24 2-28 11-26C19-24 24-17 24-10C18-14 11-15 5-13C-1-11-7-9-12-12Z' });
  el(head, 'path', { fill: c.beak, d: 'M21-13C28-12 35-9 39-6C40-5 39-4 38-4C32-3 26-2 22-3C20-6 20-10 21-13Z' }); const eye = el(head, 'circle', { cx: 13, cy: -9, r: 3.7, fill: dark }), spark = el(head, 'circle', { cx: 11.8, cy: -10.4, r: 1.3, fill: tone('#fffaef') }), lid = el(head, 'path', { fill: 'none', stroke: dark, 'stroke-width': 2.4, 'stroke-linecap': 'round', d: 'M9-9C11-6.5 15-6.5 17-9' });
  const NEAR = [[[17, -12], [18, -32], [13, -53], [3, -75], [-9, -91], [-16, -68], [-19, -36], [-17, -2]], [[17, -12], [25, -25], [24, -38], [10, -50], [-14, -60], [-23, -43], [-21, -22], [-17, -3]], [[18, -12], [23, 0], [20, 14], [8, 25], [-11, 27], [-20, 15], [-20, 4], [-17, -2]], [[18, -11], [19, 9], [14, 28], [4, 48], [-7, 60], [-14, 43], [-19, 20], [-17, 0]], [[18, -12], [18, -2], [11, 8], [-3, 18], [-21, 26], [-24, 15], [-21, 4], [-17, -3]], [[18, -13], [19, -28], [11, -41], [-4, -44], [-25, -32], [-28, -23], [-23, -12], [-17, -4]]];
  const FAR = [[[22, -14], [25, -34], [22, -55], [13, -76], [2, -90], [-6, -68], [-10, -38], [-9, -6]], [[22, -14], [32, -30], [32, -44], [19, -56], [-4, -64], [-14, -46], [-13, -26], [-9, -7]], [[22, -14], [31, -18], [30, -28], [17, -34], [-4, -35], [-13, -26], [-12, -16], [-9, -8]], [[22, -10], [24, 6], [20, 24], [11, 42], [1, 52], [-5, 36], [-9, 16], [-9, 0]], [[22, -12], [22, -4], [16, 4], [4, 13], [-12, 20], [-15, 10], [-12, 1], [-9, -4]], [[22, -14], [25, -32], [17, -46], [3, -50], [-16, -40], [-19, -30], [-15, -18], [-9, -8]]];
  const beaten = (keys, cycle) => { const n = keys.length, p = ((cycle % 1) + 1) % 1 * n, i = Math.floor(p), k = p - i, at = m => keys[(i + m + n) % n]; return loop(at(0).map((_, j) => [0, 1].map(x => { const [a, b, c, d] = [-1, 0, 1, 2].map(m => at(m)[j][x]); return .5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k ** 3); }))); };
  const SHUT_WING = 'M21-8C16-16 2-16-10-9C-23-2-36 5-46 11C-34 14-16 13-2 10C11 7 20 1 21-8Z';
  return s => {
    const { time, fly = 0, squash = 0, sleep = 0 } = s, seed = o.seed ?? 1, fold = Math.max(1 - fly, s.fold ?? 0), beat = (s.wing ?? 0) * 2 * PI, breath = Math.sin(time * (sleep ? 1.7 : 3)) * (sleep ? 1.6 : .7);
    const step = time * 1.15 + seed * 7, n = Math.floor(step), r = i => { const q = chance(i + seed * 13); return [q() * 26 - 12, q() < .3 ? -1 : 1]; }, k = smooth((step - n) * 9), [p0, d0] = r(n - 1), [p1, d1] = r(n), idle = (1 - fly) * (1 - sleep), nod = lerp(p0, p1, k) * idle + (s.nod ?? 0), look = sleep > .5 ? 1 : s.look ?? (fly > .5 ? 1 : lerp(d0, d1, k));
    const pitch = s.pitch ?? lerp(27 - sleep * 5, 4, fly), high = lerp(29 - sleep * 5, 30, fly) * (1 - squash * .3), lift = fly * (1 - fold) * 6 * Math.cos(beat - .5), puff = 1 + sleep * .12;
    put(all, { transform: `translate(0 ${f(-high + lift)}) ${turn(-pitch)} scale(${f((1 + squash * .12) * puff)} ${f((1 - squash * .16) * puff + breath * .008)})` }); put(head, { transform: `${move(27 - sleep * 9, -13 + sleep * 5 + breath * .2)} ${turn(pitch * .75 - nod + sleep * 20)} scale(${f(Math.abs(look) < .18 ? .18 * (Math.sign(look) || 1) : look)} 1)` });
    const shut = sleep > .5 || (s.blink ?? blink(time, seed, 2.6)) > .5; put(eye, { opacity: shut ? 0 : 1 }); put(spark, { opacity: shut ? 0 : 1 }); put(lid, { opacity: shut ? 1 : 0 });
    put(near, { d: fold > .5 ? SHUT_WING : beaten(NEAR, s.wing ?? 0) }); put(far, { d: beaten(FAR, (s.wing ?? 0) - .02), opacity: fold > .5 ? 0 : 1 }); put(tail, { transform: turn((s.flick ?? 0) + (1 - fly) * 4 * Math.max(0, Math.sin(time * 2.3 + seed)) ** 6 - fly * 6 * Math.cos(beat - 1.1) * (1 - fold), -20, 0) });
    const down = s.legs ?? 1 - fly; legs.forEach((n, i) => { const x = i * 9 - 3, top = -high + lift + 12; put(n, { opacity: down > .02 ? 1 : 0, d: down < 1 ? `M${x} ${f(top)}L${f(x + 5 - 12 * (1 - down))} ${f(top + 13 * down + 4)}L${f(x + 12 - 14 * (1 - down))} ${f(top + 16 * down + 4)}` : `M${x} ${f(top)}L${x + 1} -1.500M${x - 4}-1.500H${x + 9}` }); });
  };
};
const flight = (keys, { seed = 1, hz = 7.5, dip = 1 } = {}) => {
  const n = keys.length, first = keys[0], last = keys.at(-1), at = (t, id, d = 0) => { let i = 0; while (i < n - 2 && t > keys[i + 1].t) i++; const [a, b] = [keys[i], keys[i + 1]], T = b.t - a.t, k = clamp((t - a.t) / T), v = p => p[id] ?? d, m = j => { const p = keys[j - 1] ?? keys[j], q = keys[j + 1] ?? keys[j]; return j === n - 1 && last.sit ? id === 'y' ? (v(b) - v(a)) / T * .1 : 0 : j === 0 && first.sit ? (v(keys[1]) - v(first)) / (keys[1].t - first.t) * .3 : (v(q) - v(p)) / (q.t - p.t); }, m0 = m(i) * T, m1 = m(i + 1) * T; return (2 * k ** 3 - 3 * k * k + 1) * v(a) + (k ** 3 - 2 * k * k + k) * m0 + (3 * k * k - 2 * k ** 3) * v(b) + (k ** 3 - k * k) * m1; };
  return t => {
    const go = part(t, first.t - .02, first.t + .16), stop = last.sit ? part(t, last.t - .3, last.t) : 0, sat = last.sit && t >= last.t, s = Math.max(.05, at(t, 's', 1)), flying = t > first.t && !sat, since = t - last.t;
    const burst = .66, u = ((t + seed * .37) % burst) / burst, glide = flying && t > first.t + .5 && (!last.sit || t < last.t - .55) ? smooth(part(u, .56, .66)) * (1 - smooth(part(u, .92, 1))) : 0, hang = Math.sin(PI * part(u, .5, 1.02)) * (t > first.t + .5 ? 1 : 0) * (1 - stop) * dip;
    const vx = at(t + .02, 'x') - at(t - .02, 'x'), vy = at(t + .02, 'y') - at(t - .02, 'y'), flip = Math.abs(vx) < 1e-4 ? sat ? Math.sign(last.x - keys[n - 2].x) || 1 : Math.sign(keys[1].x - first.x) || 1 : Math.sign(vx), climb = clamp(-deg(Math.atan2(vy, Math.abs(vx) + 1e-6)), -38, 48);
    const crouch = first.sit ? smooth(part(t, first.t - .22, first.t - .06)) * (1 - part(t, first.t - .06, first.t)) : 0, squash = sat ? 1.1 * ring(since + .06, 2.6, 8) : crouch, fly = sat ? 1 - smooth(part(since, .02, .2)) : first.sit && t < first.t ? 0 : 1;
    return { x: at(t, 'x'), y: at(t, 'y') + (flying ? hang * 9 * s : 0), scale: s, flip, flying, state: { time: t, fly, wing: t * hz + seed + (stop ? stop * .4 : 0), fold: glide, legs: sat ? 1 : first.sit && t < first.t ? 1 : Math.max(stop, 1 - go), pitch: fly ? lerp(climb * .7 + 6 - glide * 10, 50, smooth(stop) * (sat ? 1 - smooth(part(since, 0, .22)) : 1)) * fly + 27 * (1 - fly) : undefined, squash, flick: sat ? 26 * ring(since - .05, 3.2, 6) : 0, ...(fly > .5 ? { look: 1 } : {}) } };
  };
};

KINDS.deer = (g, o, tone) => {
  const [base, dark, lit, cream, hoof, horn, ink] = ['#b9733f', '#8f512b', '#d9995f', '#fff3df', '#4a3426', '#e6c79a', '#153d32'].map(tone), path = (parent, fill, d) => el(parent, 'path', { fill, ...(d ? { d } : {}) });
  const limb = colour => ({ leg: path(g, colour), hoof: path(g, hoof) }), farB = limb(dark), farF = limb(dark), tail = el(g, 'g'), trunk = el(g, 'g'), nearB = limb(base), nearF = limb(base), coat = el(g, 'g'), neck = path(g, base), head = el(g, 'g');
  path(tail, base, 'M4-3C-6-8-16-3-19 8C-20 14-15 17-11 13C-6 9 1 8 5 5Z'); path(tail, cream, 'M-1 3C-8 5-13 9-15 15C-12 17-9 14-7 12C-3 9 1 8 4 6Z');
  const BODY = [[44, -72], [40, -54], [22, -47], [0, -44], [-22, -47], [-44, -52], [-51, -68], [-42, -83], [-20, -84], [4, -82], [28, -87], [40, -83]]; path(trunk, base, loop(BODY)); path(trunk, cream, loop([[36, -53], [20, -46], [0, -43], [-22, -46], [-32, -50], [-14, -54], [8, -52], [26, -55]]));
  path(coat, lit, loop([[-43, -84], [-20, -85], [4, -83], [27, -88], [20, -80], [0, -76], [-22, -77], [-42, -76]])); for (const [x, y, r] of [[-36, -70, 2.6], [-25, -64, 2.9], [-27, -73, 2.2], [-14, -69, 2.6], [-3, -63, 2.4], [-2, -71, 2], [-38, -61, 2.1]]) el(coat, 'circle', { cx: x, cy: y, r, fill: cream });
  const ears = [dark, base].map((c, i) => { const e = el(head, 'g'); path(e, c, 'M0 2C-8-3-15-12-15-24C-5-22 3-13 4-1Z'); if (i) path(e, tone('#f4a98f'), 'M-2-3C-7-7-11-13-12-19C-6-16-1-10 0-4Z'); return e; }), antlers = el(head, 'g');
  if (o.antlers !== 0) { const rod = (pts, a, b) => tube(bezier(pts, 8), [a, b]); path(antlers, horn, rod([[0, 0], [-7, -13], [-4, -27], [3, -37]], 2.6, 1.3) + rod([[-3.5, -13], [5, -15], [10, -20], [11, -26]], 1.9, 1.1)); path(head, horn, rod([[2, -7], [-9, -19], [-9, -34], [-3, -45]], 2.8, 1.4) + rod([[-5, -20], [4, -22], [9, -28], [10, -35]], 2, 1.2)); }
  head.append(ears[1]); path(head, base, loop([[-7, -6], [3, -10], [14, -7], [27, 0], [32, 6], [28, 11], [16, 12], [4, 12], [-6, 6]])); path(head, lit, loop([[2, -10], [14, -7.5], [26, -.5], [18, 0], [8, -2], [0, -5]])); path(head, cream, loop([[32.6, 6], [28, 11.6], [16, 12.5], [5, 12.5], [14, 8], [23, 5]])); path(head, ink, loop([[28, 0], [33, 3], [33, 7], [28.5, 5]]));
  const eye = el(head, 'ellipse', { cx: 10, cy: -.5, rx: 2.7, ry: 3.3, fill: ink }), spark = el(head, 'circle', { cx: 9.2, cy: -1.8, r: 1, fill: cream }), lid = el(head, 'path', { fill: 'none', stroke: ink, 'stroke-width': 1.7, 'stroke-linecap': 'round', d: 'M7 .5C8.500 2.4 11.5 2.4 13 .5' });
  head.prepend(antlers, ears[0]);
  const STEP = 46, foot = (d, D, at) => { if (!D) return [0, 0]; const n = Math.max(1, Math.round(Math.abs(D) / STEP)), S = Math.abs(D) / n, set = [0]; for (let j = 0; j < n; j++) { const p = (j + at) * S; if (p > .28 * S && p < Math.abs(D) - .28 * S) set.push(p); } set.push(Math.abs(D)); let i = 0; while (i < set.length - 2 && d > set[i + 1]) i++; const a = set[i], b = set[i + 1], k = part(d, a + (b - a) * .33, b - (b - a) * .33); return [lerp(a, b, inOut(k) * .5 + k * .5), Math.sin(PI * k) * (b - a) * .2]; };
  return s => {
    const { time, down = 0, of = 0 } = s, seed = o.seed ?? 2, d = Math.max(0, Math.min(Math.abs(of), s.walk ?? 0)), stepping = of ? Math.min(1, 6 * Math.min(d, of - d) / STEP) : 0, beat = d / STEP * 2 * PI, k = clamp(down), breath = Math.sin(time * 1.6 + seed) * .5, bob = stepping * Math.cos(beat * 2 + .7) * 1.1;
    const pitch = k * 8, seat = [-30, -64], at = p => { const q = spin(p, pitch, seat); return [q[0], q[1] - bob - breath * .4 + k * 1]; }, frame = `${move(0, f(k - bob - breath * .4))} ${turn(pitch, ...seat)}`; for (const n of [trunk, coat]) put(n, { transform: frame });
    const [tx, ty] = at([-46, -78]); put(tail, { transform: `${move(tx, ty)} ${turn(-6 + 34 * (s.tail ?? Math.max(0, Math.sin(time * 1.1 + seed)) ** 12 * Math.sin(time * 17)))}` });
    const leg = (part2, root, l1, l2, way, wide, phase, rest) => {
      const [fx, up] = foot(d, of, phase), hip = at(root), toe = [rest + fx - d, -2 - up], j = joint(hip, [toe[0] - up * .3, toe[1] - 7], l1, l2, way), ank = [toe[0] - 1 - up * .45, toe[1] - 7];
      const line = [...bezier([hip, [lerp(hip[0], j[0], .7), lerp(hip[1], j[1], .7)], j], 6), ...bezier([j, [lerp(j[0], ank[0], .5), lerp(j[1], ank[1], .5)], ank], 6).slice(1), toe]; put(part2.leg, { d: tube(line, wide) }); put(part2.hoof, { transform: `${move(...toe)} ${turn(up * 1.6)}`, d: 'M-4.2-3.500H3L5 2H-4.200Z' });
    };
    const hind = t => t < .5 ? lerp(12.5, 4.6, smooth(t * 2)) : lerp(4.6, 3.3, (t - .5) * 2), fore = t => t < .45 ? lerp(8.5, 4.2, smooth(t / .45)) : lerp(4.2, 3.2, (t - .45) / .55), splay = k * 5;
    leg(farB, [-27, -64], 29, 31, -1, hind, .5, -27); leg(farF, [31, -64], 27, 28.5, 1, fore, .75, 34 + splay); leg(nearB, [-35, -64], 29, 31, -1, hind, 0, -39); leg(nearF, [25, -64], 27, 28.5, 1, fore, .25, 23 - splay * .6);
    const nod = stepping * 3.5 * Math.sin(beat * 2 - .4), a1 = lerp(150, 62, smooth(k)) + nod, a2 = lerp(163, 24, smooth(k * 1.1 - .02)) + nod * 1.3, root = at([33, -74]), line = chain(root, Array.from({ length: 8 }, (_, i) => lerp(a1, a2, i / 7)), 6.9 + k * 1.1), top = line.at(-1), under = s.headTurn ?? lerp(6, 64, smooth(k * 1.15 - .1)); put(neck, { d: tube(line, t => lerp(14, 8, smooth(t * 1.2))) }); 
    const look = (s.look ?? (1 - k) * 4 * drift(time * .7, seed)) - nod * .8, sip = k > .9 ? Math.sin(time * 9) * .8 : 0; put(head, { transform: `${move(top[0] + 1, top[1] - 1 + sip)} ${turn(under - look)}` });
    const flick = n => { const r = (time * .43 + n * .37 + seed * .3) % 1; return r < .09 ? 26 * Math.sin(r / .09 * PI * 3) * (1 - r / .09) : 0; }; put(ears[0], { transform: `translate(1 -7) ${turn((s.ear2 ?? 0) + flick(1) + 22 - k * 10)}` }); put(ears[1], { transform: `translate(-3 -6) ${turn((s.ear ?? 0) + flick(0) - 4 - k * 14)}` });
    const shut = (s.blink ?? Math.max(blink(time, seed, 3.8), k > .97 ? .8 : 0)) > .5; put(eye, { opacity: shut ? 0 : 1 }); put(spark, { opacity: shut ? 0 : 1 }); put(lid, { opacity: shut ? 1 : 0 });
  };
};

KINDS.chinchilla = (g, o, tone) => {
  const night = c => o.night ? mix(c, '#0d352b', .84) : c, [base, dark, lit, cream, pink, ink] = ['#a4bcc4', '#7b98a6', '#cadbdf', '#f6f0e2', '#f4a98f', '#153d32'].map(c => tone(night(c))), path = (parent, fill, d) => el(parent, 'path', { fill, ...(d ? { d } : {}) });
  const all = el(g, 'g'), tail = path(all, dark), ears = [-1, 1].map(sd => { const e = el(all, 'g'); path(e, sd < 0 ? base : dark, 'M-9 6C-21-8-22-30-7-39C6-45 19-32 18-14C17-4 13 4 8 8Z'); path(e, pink, 'M-5 3C-13-8-14-25-5-31C4-35 12-26 11-13C10-5 7 1 4 4Z'); return e; });
  const body = path(all, base, loop([[0, -99], [27, -90], [40, -66], [47, -36], [38, -8], [0, 1], [-38, -8], [-47, -36], [-40, -66], [-27, -90]])); path(all, dark, loop([[29, -88], [40.5, -66], [47.5, -36], [38.5, -8], [8, 1.2], [27, -14], [34, -38], [28, -64]])); path(all, lit, loop([[-26, -90], [-40, -66], [-46, -38], [-38, -44], [-32, -62], [-16, -84], [-4, -96]]));
  path(all, cream, loop([[0, -46], [20, -38], [26, -20], [18, -4], [0, 0], [-18, -4], [-26, -20], [-20, -38]])); for (const x of [-17, 17]) path(all, pink, `M${x - 11} 1C${x - 12}-7 ${x + 12}-7 ${x + 11} 1C${x + 8} 4 ${x - 8} 4 ${x - 11} 1Z`);
  const head = el(all, 'g'), cheeks = path(head, cream), eyes = [-19, 19].map(x => ({ x, glow: el(head, 'ellipse', { cx: x, cy: -66, fill: tone('#ffe9ae'), opacity: o.night ? 1 : 0 }), ball: el(head, 'ellipse', { cx: x, cy: -66, fill: o.night ? '#0d352b' : ink }), spark: el(head, 'circle', { fill: tone('#fffaef') }) })), lids = el(head, 'path', { fill: 'none', stroke: o.night ? tone('#4d8a6b') : ink, 'stroke-width': 3, 'stroke-linecap': 'round' });
  const whiskers = el(head, 'path', { fill: 'none', stroke: o.night ? tone('#2f6b53') : tone('#fffaef'), 'stroke-width': 1.5, 'stroke-linecap': 'round' }), nose = path(head, tone(night('#e8795a')), 'M-4.5-57C-3-59 3-59 4.5-57C4-53.5 1.5-52 0-52C-1.5-52-4-53.5-4.5-57Z'), mouth = el(head, 'path', { fill: 'none', stroke: ink, 'stroke-width': 1.8, 'stroke-linecap': 'round' });
  const snack = el(all, 'g'), nut = path(snack, tone(night('#c9802b')), 'M0-9C7-9 10-3 8 3C6 9 2 11 0 12C-2 11-6 9-8 3C-10-3-7-9 0-9Z'), cap = path(snack, tone(night('#8a4b2a')), 'M-9-3C-9-10-4-12 0-12C4-12 9-10 9-3C5-5-5-5-9-3Z'), arms = [-1, 1].map(sd => el(all, 'path', { fill: sd < 0 ? base : dark })), hands = [-1, 1].map(() => path(all, pink));
  return s => {
    const { time, out: come = 1, eat = 0, left = 1, stretch = 0 } = s, seed = o.seed ?? 4, wide = s.wide ?? 1, ear = s.ears ?? 1, breath = Math.sin(time * 5) * .6, chew = eat * (Math.sin(time * 26) * .5 + Math.sin(time * 26 * .5) * .3) * (left > .05 ? 1 : .6), look = clamp(s.look ?? 0, -1, 1), up = s.up ?? 0;
    put(all, { transform: `translate(0 ${f((1 - come) * 138)}) scale(${f(1 - stretch * .1 + breath * .004)} ${f(1 + stretch * .16 - breath * .004)})` }); put(tail, { d: tube(chain([20, -13], [90, 104, 146, 180, 206, 228].map((a, i) => a + 6 * drift(time * 1.2 - i * .3, seed)), 14), t => 7 + 9 * Math.sin(PI * clamp(t * .8 + .15))) });
    const turnBy = (s.tilt ?? 0) + look * 4; put(head, { transform: `${move(look * 7, up * -4 + eat * 3 + chew * .8)} ${turn(turnBy, 0, -50)}` });
    ears.forEach((e, i) => { const sd = i ? 1 : -1, r = (time * .37 + i * .41 + seed * .21) % 1, flick = r < .07 ? 14 * Math.sin(r / .07 * PI * 2) : 0; put(e, { transform: `${move(sd * 25 + look * 4, -88 + up * -2 + (1 - Math.min(1, ear)) * 6)} ${turn(turnBy + sd * lerp(58, 12, ear) + flick + (s.earLag ?? 0) * sd)} scale(${f(sd * (1 - Math.abs(look) * .1 * (look * sd > 0 ? 1 : -.4)))} ${f(lerp(.3, 1.02, clamp(ear)))})` }); });
    const lid = s.blink ?? blink(time, seed, 2.9), open = wide * (1 - lid); for (const { x, glow, ball, spark } of eyes) { const X = x + look * 5, r = 8.6 * Math.min(1.2, .8 + wide * .2); put(glow, { cx: f(X), rx: f(r + 2.6), ry: f((r + 2.6) * Math.min(1, open)) }); put(ball, { cx: f(X + (o.night ? look * 3.5 : 0)), cy: f(-66 - up * 2), rx: f(r * (o.night ? .72 : 1)), ry: f(r * 1.08 * Math.min(1.1, open) * (o.night ? .82 : 1)) }); put(spark, { cx: f(X - 2.6 + look * 2), cy: f(-69.6 - up * 2), r: f(2.7 * clamp(open * 1.5 - .5)) }); }
    put(lids, { d: open < .12 && wide > 0 ? [-19, 19].map(x => `M${f(x + look * 5 - 7)}-66C${f(x + look * 5 - 4)}-62 ${f(x + look * 5 + 4)}-62 ${f(x + look * 5 + 7)}-66`).join('') : '' });
    const puff = 2.5 * eat + chew * 2.5; put(cheeks, { d: loop([[look * 4, -62], [13 + look * 4 + puff * .5, -58], [16 + look * 4 + puff, -48], [8 + look * 4, -40], [look * 4, -39], [-8 + look * 4, -40], [-16 + look * 4 - puff, -48], [-13 + look * 4 - puff * .5, -58]]) }); for (const n of [nose, mouth]) put(n, { transform: move(look * 7, up * -1) });
    put(mouth, { d: `M0-52V-48M-6-47C-4-${f(45 - chew)} -1-${f(45 - chew)} 0-48C1-${f(45 - chew)} 4-${f(45 - chew)} 6-47` });
    const shake = (s.whisk ?? 1) * Math.sin(time * 14) * 1.3; put(whiskers, { transform: move(look * 6, 0), d: [-1, 1].map(sd => [-7, -1, 5].map((y, i) => `M${sd * 11} ${-51 + i * 1.5}Q${sd * 26} ${f(-54 + y + shake * .4)} ${sd * 41} ${f(-52 + y * 2.1 + shake)}`).join('')).join('') });
    const hy = lerp(-24, -37, eat) + chew * 1.6, hx = lerp(11, 9, eat); arms.forEach((a, i) => { const sd = i ? 1 : -1; put(a, { d: tube(bezier([[sd * 31, -38], [sd * 32, -22], [sd * (hx + 6), hy + 3]], 8), [7.5, 5]) }); put(hands[i], { d: `M${f(sd * (hx + 6))} ${f(hy - 4)}C${f(sd * (hx - 1))} ${f(hy - 6)} ${f(sd * (hx - 4))} ${f(hy - 1)} ${f(sd * (hx - 3))} ${f(hy + 3)}C${f(sd * hx)} ${f(hy + 8)} ${f(sd * (hx + 6))} ${f(hy + 7)} ${f(sd * (hx + 7))} ${f(hy + 2)}Z` }); });
    put(snack, { transform: `${move(0, hy - 2)} ${turn(chew * 5)} scale(${f(clamp(.35 + left * .65))})`, opacity: s.snack === 0 || left <= .02 ? 0 : 1 }); put(cap, { opacity: left > .55 ? 1 : 0 }); put(nut, { d: left > .8 ? 'M0-9C7-9 10-3 8 3C6 9 2 11 0 12C-2 11-6 9-8 3C-10-3-7-9 0-9Z' : 'M-7-4C-4-2-2-6 1-4C4-2 6-5 8-3C9 3 5 10 0 12C-5 10-9 3-7-4Z' });
  };
};

KINDS.snake = (g, o, tone) => {
  const [base, band, lit, pale, ink, pink] = [o.base ?? '#f0b03b', o.band ?? '#1f5a45', o.lit ?? '#ffd678', '#fff3df', '#153d32', '#de6340'].map(tone), behind = el(g, 'g'), bough = el(g, 'g'), front = el(g, 'g');
  const strip = parent => [base, lit, band].map(fill => el(parent, 'path', { fill })), backs = strip(behind), fronts = strip(front), necks = strip(front), head = el(front, 'g');
  if (o.branch !== false) { const { from = -150, to = 110, color = '#1b5847', light = '#2a765d', sag = 10 } = o.branch ?? {}, line = bezier([[from, sag * .6], [from * .4, -4], [to * .4, 5], [to, -sag]], 14), w = t => lerp(10, 5, t); el(bough, 'path', { fill: tone(color), d: tube(line, w) }); el(bough, 'path', { fill: tone(light), d: tube(line, w, { shift: 1.3 }) }); for (const [t, a, l] of [[.93, -28, 34], [.99, 14, 38], [.82, 38, 30]]) { const p = line[Math.round(t * 14)]; el(bough, 'path', { fill: tone(a > 0 ? color : light), transform: `${move(...p)} ${turn(a)}`, d: `M0 0Q${l * .42}${-l * .27} ${l} 0Q${l * .42} ${l * .27} 0 0Z` }); } }
  const fork = el(head, 'path', { fill: 'none', stroke: pink, 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  el(head, 'path', { fill: base, d: loop([[-14, -7.5], [0, -11], [13, -10], [23, -4], [24, 3], [15, 8], [0, 8.5], [-14, 7]]) }); el(head, 'path', { fill: lit, d: loop([[-13, -7], [0, -11], [13, -10], [22, -4.5], [12, -5], [0, -5.5]]) }); el(head, 'path', { fill: pale, d: loop([[24, 3], [15, 8.4], [1, 8.8], [-6, 7], [6, 4.5], [16, 3]]) });
  const eye = el(head, 'circle', { cx: 8, cy: -3.5, r: 4.4, fill: ink }), spark = el(head, 'circle', { cx: 6.6, cy: -5.2, r: 1.6, fill: tone('#fffaef') }), lid = el(head, 'path', { fill: 'none', stroke: ink, 'stroke-width': 2.2, 'stroke-linecap': 'round', d: 'M3.500-3.500C5.500-.5 10.5-.5 12.5-3.5' }); el(head, 'path', { fill: 'none', stroke: ink, 'stroke-width': 1.8, 'stroke-linecap': 'round', d: 'M23 1.500C17 5 8 5.5 1 2' });
  const R = 15, PITCH = 15.5, WRAPS = 3, NECK = 18, SEG = 7.6, wound = [], wide = q => q < .34 ? lerp(1.6, 8.6, smooth(q / .34)) : lerp(8.6, 6.8, smooth((q - .55) / .45));
  for (const [x, y] of bezier([[-78, 30], [-74, 44], [-56, 40], [-52, 18], [-50, 2]], 10)) wound.push([x, y, 1]); for (let i = 1; i <= WRAPS * 16; i++) { const a = i / 16 * 2 * PI; wound.push([-50 + PITCH * i / 16 + 3, 2 - Math.sin(a) * R * Math.min(1, i / 6), Math.cos(a) < .12 && i > 3 ? -1 : 1]); }
  const total = wound.length + NECK - 1;
  const lay = (nodes, runs) => { const d = ['', '', '']; for (const run of runs) { const pts = run.map(p => p.slice(0, 2)), q0 = run[0][3], q1 = run.at(-1)[3], w = t => wide(lerp(q0, q1, t)); d[0] += tube(pts, w); d[1] += tube(pts.map((p, i) => { const r = w(i / (pts.length - 1)); return [p[0] - r * .3, p[1] - r * .34]; }), t => w(t) * .52); for (let i = 0; i < run.length - 1; i++) { const n = run[i][2]; if (n % 6 === 0 && n > 5 && i > 0 && i < run.length - 2) d[2] += tube(pts.slice(Math.max(0, i - 1), i + 2), t => w((i - .5) / pts.length) + .15, { round: false }); } } nodes.forEach((n, i) => put(n, { d: d[i] })); };
  const numbered = wound.map(([x, y, z], i) => [x, y, i, i / total, z]), runs = z => { const list = []; let run = null; numbered.forEach((p, i) => { if (p[4] === z) { if (!run) { run = i ? [numbered[i - 1]] : []; list.push(run); } run.push(p); } else if (run) { run.push(p); run = null; } }); return list; };
  lay(backs, runs(-1)); lay(fronts, runs(1));
  const [X, Y] = wound.at(-1);
  return s => {
    const { time, out: open = 0, look = 1 } = s, seed = o.seed ?? 6, lift = s.lift ?? 0, sway = (s.swing ?? 0) + 5 * open * drift(time * .9, seed);
    const angles = Array.from({ length: NECK }, (_, i) => { const t = i / (NECK - 1), rest = 96 + 376 * t ** .86, k = inOut(open * 1.7 - t * .7), turned = smooth(part(t, .62, 1)) * (100 + lift) * look, hangs = 74 * (1 - smooth(part(t, 0, .3))) - 15 * Math.sin(t * PI * 1.5) * look + turned + sway * (.4 + t) + 3 * Math.sin(time * 1.7 - t * 4) * open; return lerp(rest, hangs, k); });
    const pts = chain([X, Y], angles, SEG); lay(necks, [pts.map((p, i) => [...p, wound.length - 1 + i, (wound.length - 1 + i) / total])]);
    const end = angles.at(-1), tip = pts.at(-1), face = Math.sin(rad(end)), k = clamp(face * 3, -1, 1) || .1; put(head, { transform: `${move(...tip)} ${turn(90 - end)} scale(1 ${f(Math.abs(k) < .25 ? .25 * (Math.sign(k) || 1) : k)})` });
    const u = time * .36 + seed * .17, flick = s.tongue ?? (u % 1 < .2 ? Math.abs(Math.sin(u % 1 / .2 * PI * 2)) : 0), l = 15 * flick, wag = 3 * Math.sin(time * 38) * flick; put(fork, { d: l > .6 ? `M21 2L${f(23 + l * .6)} ${f(2.5 + wag * .4)}M${f(23 + l * .6)} ${f(2.5 + wag * .4)}L${f(23 + l)} ${f(-1 + wag)}M${f(23 + l * .6)} ${f(2.5 + wag * .4)}L${f(23 + l)} ${f(6 + wag)}` : '' });
    const shut = (s.blink ?? blink(time, seed, 3.6)) > .5; put(eye, { opacity: shut ? 0 : 1 }); put(spark, { opacity: shut ? 0 : 1 }); put(lid, { opacity: shut ? 1 : 0 });
  };
};

const keyed = (t, list, ease = inOut) => { let i = 0; while (i < list.length - 1 && t >= list[i + 1][0]) i++; const [a, b] = [list[i], list[i + 1]]; return !b || t <= a[0] ? a[1] : lerp(a[1], b[1], ease(part(t, a[0], b[0]))); };
const act = {
  chinchilla(t, { gone = 1e9, low = .6, shy = 1, snack = 5 } = {}) {
    const eats = 4.3 * shy, s = { time: t, out: keyed(t, [[0, low], [2.5 * shy, low], [3 * shy, .84], [3.6 * shy, .84], [4.1 * shy, 1]]), wide: smooth(part(t, 0, .13)) * keyed(t, [[2.4, 1], [2.6, 1.15], [3.6, 1.15], [3.9, 1]]), ears: t < 1.7 * shy ? 0 : over(part(t, 1.7 * shy, 2 * shy), 2.2), look: keyed(t, [[.7, 0], [.78, -1], [1.25, -1], [1.35, 1], [1.8, 1], [1.9, 0], [3 * shy, 0], [3.1 * shy, -.8], [3.5 * shy, -.8], [3.62 * shy, .2]]), tilt: keyed(t, [[2.9 * shy, 0], [3.2 * shy, 7], [4 * shy, 0]]), eat: smooth(part(t, eats, eats + .3)) * (1 - smooth(part(t, eats + snack, eats + snack + .4))), left: 1 - Math.floor(part(t, eats + .5, eats + snack) * 6) / 6 };
    if (t < gone) return s; const g = t - gone;
    if (g < 2.1) return { ...s, eat: s.eat * (1 - smooth(g / .06)), left: s.left, stretch: out(g / .06), wide: 1.35, ears: 1.25, look: 0, tilt: 0, blink: 0, whisk: 0, out: keyed(g, [[0, s.out], [.06, s.out + .05], [.2, s.out + .05], [.36, -.1]], k => k * k) };
    return { ...s, time: t, eat: 0, snack: 0, ears: 0, stretch: 0, tilt: 0, out: low, wide: smooth(part(g, 2.1, 2.3)) * .85, look: keyed(g, [[2.7, 0], [2.8, 1], [3.4, 1], [3.5, -.6]]) };
  },
  deer(t, { stay = 3.4 } = {}) { const up = keyed(t, [[.16, 0], [.95, 1.04], [1.2, 1], [stay, 1], [stay + 1.3, 0]]); return { time: t, down: 1 - up, ear: keyed(t, [[0, 0], [.1, -26], [.7, -26], [1, 0], [1.7, 0], [1.8, 24], [2.5, 24], [2.7, 0]]), ear2: keyed(t, [[1.2, 0], [1.3, 26], [2.1, 26], [2.3, 0]]), look: up * keyed(t, [[1.2, 0], [1.5, 9], [2.6, 9], [3, 0]]), tail: ring(t - 1.6, 5, 5) * .9 }; },
  snake(t, { stay = 6.5 } = {}) { const open = keyed(t, [[0, 0], [1.7, 1], [stay, 1], [stay + 1.5, 0]], k => k), flick = (...at) => Math.max(0, ...at.map(a => t > a && t < a + .5 ? Math.abs(Math.sin((t - a) / .5 * PI * 2)) : 0)); return { time: t, out: open, look: keyed(t, [[2.7, 1], [3.5, -1], [4.9, -1], [5.6, 1]]), lift: keyed(t, [[1.5, 0], [2, 16], [2.7, 0], [3.7, 0], [4.1, 20], [4.8, 0]]), swing: 26 * ring(t - 1.4, .62, 1.1) * open, tongue: flick(.15, 2, 4.1) }; },
};

KINDS.passage = (g, o) => {
  const way = o.way ?? swing(o.stops, { size: o.size }), n = way.stops.filter(v => !v.seat).length, vines = Array.from({ length: n }, (_, i) => make('vine', { wide: 20 * way.size, leaves: 12, seed: i + 3, tint: o.tint, ...(Array.isArray(o.vine) ? o.vine[i] : o.vine) })), kira = make('kira', { scale: way.size, tint: o.tint }), holder = el(null, 'g'); g.append(...vines.map(v => v.node), holder); holder.append(kira.node);
  return s => { const at = way.at(s.time); vines.forEach((v, i) => v.pose({ time: s.time, points: at.vines[i] })); put(holder, { transform: move(at.x, at.y) }); kira.pose({ ...at.state, time: s.time, ...Object.fromEntries(['mood', 'look', 'up', 'blink', 'more'].filter(k => s[k] !== undefined).map(k => [k, s[k]])) }); };
};
export { make, flight, act };
