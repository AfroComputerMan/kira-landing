import { afNum, afford, rm } from '../lib/afford';

const FULL = 56;
const MOUTH = -155;
const LIP = 15.2;
const BEND = -154.8;

const section = document.querySelector<HTMLElement>('#afford')!;
const calc = section.querySelector<HTMLElement>('#calc')!;
const water = section.querySelector<SVGPathElement>('.water')!;
const shine = section.querySelector<SVGPathElement>('.shine')!;
const raft = section.querySelector<SVGElement>('[data-animal=rafter]')!;
const falls = document.querySelector<HTMLElement>('[data-scene=falls]')!;
const inputs = [...calc.querySelectorAll<HTMLInputElement>('[data-af]')];
const presets = [...calc.querySelectorAll<HTMLButtonElement>('[data-af-preset]')];
const price = inputs.find((input) => input.dataset.af === 'price')!;
const out = (name: string) => calc.querySelector<HTMLElement>(`[data-out=${name}]`)!;
const still = document.documentElement.classList.contains('rm');

const TAKES = ['loans', 'other', 'everyday', 'price'] as const;
type Shares = number[];
let shown: Shares = [0, 0, 0, 0];
let goal: Shares = shown;
let frame = 0;

function read(): Shares {
  const values = Object.fromEntries(inputs.map((input) => [input.dataset.af, input.value]));
  const answer = afford(values, document.documentElement.lang as 'en' | 'ms');
  const idle = answer.state === 'idle';
  calc.dataset.state = answer.state;
  out('title').textContent = answer.title;
  out('reason').textContent = answer.reason;
  out('everyday').textContent = idle ? '–' : rm(answer.everyday);
  out('spare').textContent = idle ? '–' : rm(Math.max(0, answer.spare));
  presets.forEach((button) => button.setAttribute('aria-pressed', String(afNum(price.value) === afNum(button.dataset.afPreset))));
  if (!answer.income) return [0, 0, 0, 0];
  let left = answer.income;
  return [afNum(values.loans) ?? 0, afNum(values.other) ?? 0, answer.everyday, answer.price].map((wants) => {
    const takes = Math.min(left, wants);
    left -= takes;
    return takes / answer.income;
  });
}

function draw() {
  const land = section.getBoundingClientRect();
  const unit = parseFloat(getComputedStyle(falls).height) / Number(getComputedStyle(falls).getPropertyValue('--tall'));
  const full = FULL * unit;
  const left = land.width / 2 + MOUTH * unit - full / 2;
  const lip = land.width / 2 + (BEND - LIP / 2) * unit;
  const bend = (name: string) => {
    const box = calc.querySelector(`[data-bend=${name}]`)!.getBoundingClientRect();
    return { x: box.left - land.left + 20, y: box.top - land.top + Math.min(box.height / 2, 60) };
  };
  let edge = left + full;
  let trunk = `M${left} -2H${edge}`;
  let arms = '';
  TAKES.forEach((name, i) => {
    const wide = shown[i]! * full;
    if (wide < 0.5) return;
    const { x, y } = bend(name);
    const next = edge - wide;
    const drop = 46 + wide / 2;
    trunk += `V${y - drop}`;
    arms += `M${next} ${y - drop - 2}H${edge}C${edge} ${y - wide / 2} ${edge} ${y - wide / 2} ${edge + (x - edge) * 0.6} ${y - wide / 2}H${x}V${y + wide / 2}H${edge}C${next} ${y + wide / 2} ${next} ${y} ${next} ${y - drop - 2}Z`;
    trunk += `H${next}`;
    edge = next;
  });
  const end = land.height;
  const flows = edge - left > 1;
  if (flows) trunk += `V${end - 190}C${edge} ${end - 80} ${lip + LIP * unit} ${end - 110} ${lip + LIP * unit} ${end + 2}H${lip}C${lip} ${end - 110} ${left} ${end - 80} ${left} ${end - 190}Z`;
  else trunk += 'Z';
  water.setAttribute('d', trunk + arms);
  const middle = (left + edge) / 2;
  shine.setAttribute('d', flows ? `M${middle} 0V${end - 190}` : '');
  falls.classList.toggle('dry', !flows);
  raft.style.left = `${middle}px`;
  raft.style.top = `${bend('spare').y}px`;
  raft.toggleAttribute('hidden', !flows);
}

function flow() {
  goal = read();
  cancelAnimationFrame(frame);
  if (still) {
    shown = goal;
    draw();
    return;
  }
  const from = shown;
  const began = performance.now();
  const step = (now: number) => {
    const k = 1 - (1 - Math.min(1, (now - began) / 650)) ** 3;
    shown = goal.map((share, i) => from[i]! + (share - from[i]!) * k);
    draw();
    if (k < 1) frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);
}

inputs.forEach((input) => input.addEventListener('input', flow));
presets.forEach((button) => button.addEventListener('click', () => {
  price.value = button.dataset.afPreset!;
  flow();
}));
shown = goal = read();
new ResizeObserver(draw).observe(section);
