import { act, flight, make } from './fauna.js';

const NIGHT = ['#113f34', 0.12];
const SVG = 'http://www.w3.org/2000/svg';
const still = document.documentElement.classList.contains('rm');
const pointer = { x: 0, y: 0 };

const settle = (kind, options, state) => {
  const animal = make(kind, options);
  return { node: animal.node, pose: (t) => animal.pose({ time: t, ...state(t) }) };
};

function flock(colours, height) {
  const node = document.createElementNS(SVG, 'g');
  const birds = colours.map((colour, i) => {
    const bird = make('bird', { colour, seed: i + 3 });
    const side = i % 2 ? 1 : -1;
    const row = Math.ceil(i / 2);
    const way = [0, 1.6, 3.4, 5.2, 7].map((at, n) => ({
      t: at + row * 0.22,
      x: -400 + n * 760 - row * 130,
      y: height[n] + side * row * 64,
      s: 0.62 + n * 0.09,
    }));
    node.append(bird.node);
    return { bird, path: flight(way, { seed: i + 3 }) };
  });
  return {
    node,
    pose(t) {
      const at = t % 16;
      birds.forEach(({ bird, path }) => {
        const p = path(at);
        bird.node.style.display = at > 7.4 ? 'none' : '';
        bird.node.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.turn ?? 0}) scale(${p.scale * (p.flip ?? 1)} ${p.scale})`);
        bird.pose({ time: t, ...p.state });
      });
    },
  };
}

const CAST = {
  arrive() {
    const size = 0.42;
    const stops = [
      { x: 580, y: -1000, long: 620, at: 0, off: 1.05 },
      { seat: 1, x: 0, y: 0, at: 1.62, wave: [2.6, 4.6] },
    ];
    const kira = make('passage', { stops, size });
    return {
      node: kira.node,
      rest: 9,
      pose: (t) => kira.pose({ time: t, mood: t < 5.2 ? 'excited' : 'happy', look: pointer.x, up: pointer.y }),
    };
  },
  reader() {
    const kira = make('kira', { scale: 0.42 });
    return { node: kira.node, pose: (t, el) => kira.pose({ time: t, sit: 1, look: 0, up: -Number(el.dataset.read ?? 0), mood: el.dataset.mood ?? 'curious' }) };
  },
  hang() {
    const stops = [{ x: 0, y: -900, long: 900, at: 0, from: 3 }];
    const kira = make('passage', { size: 0.5, stops });
    return { node: kira.node, rest: 6, pose: (t, el) => kira.pose({ time: t, mood: el.dataset.mood ?? 'happy', look: pointer.x, up: pointer.y }) };
  },
  deer: () => settle('deer', {}, (t) => act.deer((t % 9) - 1, { stay: 3.6 })),
  peeper: () => settle('chinchilla', { flip: -1 }, (t) => act.chinchilla(t % 22, { shy: 0.7, low: 0.5, gone: 14 })),
  watcher: () => settle('chinchilla', { night: 1 }, (t) => act.chinchilla(t % 24, { low: 0.86, gone: 16 })),
  snake: () => settle('snake', { flip: -1, tint: NIGHT, branch: { from: -520, to: 70, color: '#1b5847', light: '#24685a' } }, (t) => act.snake(t % 12)),
  percher: () => settle('bird', { colour: 'sun', seed: 4 }, () => ({})),
  rafter() {
    const node = document.createElementNS(SVG, 'g');
    const who = make('chinchilla', { seed: 5 });
    node.innerHTML = '<path fill="#e3f4ec" d="M-96 14C-40 30 40 32 104 8C60 12-40 14-96 14Z"/><path fill="#195a43" d="M-78-2C-52 26 44 30 92-14C60-10 10-16-20-14C-50-12-66-8-78-2Z"/><path fill="#337f58" d="M-78-2C-52 26 44 30 92-14C60 8-30 12-78-2Z"/>';
    node.lastChild.before(who.node);
    return {
      node,
      pose(t) {
        node.setAttribute('transform', `translate(0 ${8 * Math.sin(t * 1.4)}) rotate(${3 * Math.sin(t * 1.1)})`);
        who.pose({ time: t, ears: 1, eat: 1, left: 1 });
      },
    };
  },
  flock: () => flock(['sun', 'river', 'dusk', 'sun', 'river'], [260, 60, 170, -40, -180]),
  leaving: () => flock(['sun', 'river', 'dusk'], [0, -260, -420, -560, -700]),
  pair: () => flock(['dusk', 'river', 'sun'], [120, 220, 40, 90, -80]),
};

const REST = 4.6;
const actors = new Map();
const lands = [...document.querySelectorAll('[data-valley]')];
const seen = new Set();

function raise(el) {
  const actor = CAST[el.dataset.animal]();
  el.append(actor.node);
  actors.set(el, { ...actor, since: performance.now() });
}

function stand(el) {
  const actor = actors.get(el);
  actor.pose(actor.rest ?? REST, el);
}

function along(land) {
  const { top, height } = land.getBoundingClientRect();
  if (land.dataset.valley === 'first') return Math.min(1, Math.max(0, (innerHeight - Math.max(innerHeight - scrollY, top + height)) / innerHeight)) / 2;
  return Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight + height))) - 0.5;
}

let frame;
function tick(now) {
  for (const el of seen) {
    if (el.dataset.valley !== undefined) el.style.setProperty('--k', along(el).toFixed(4));
    else {
      const actor = actors.get(el);
      actor.pose((now - actor.since) / 1000, el);
    }
  }
  frame = seen.size ? requestAnimationFrame(tick) : 0;
}

const watch = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) {
      seen.delete(target);
      continue;
    }
    if (target.dataset.animal && !actors.has(target)) raise(target);
    if (still) {
      if (target.dataset.animal) stand(target);
      continue;
    }
    seen.add(target);
  }
  if (!still && seen.size && !frame) frame = requestAnimationFrame(tick);
}, { rootMargin: '80px' });

for (const el of [...lands, ...document.querySelectorAll('[data-animal]')]) watch.observe(el);

if (still) {
  const mood = new MutationObserver((changes) => changes.forEach(({ target }) => actors.has(target) && stand(target)));
  document.querySelectorAll('[data-animal]').forEach((el) => mood.observe(el, { attributeFilter: ['data-mood', 'data-read'] }));
} else {
  addEventListener('pointermove', (event) => {
    pointer.x = (2 * event.clientX) / innerWidth - 1;
    pointer.y = 1 - (2 * event.clientY) / innerHeight;
  }, { passive: true });
}
