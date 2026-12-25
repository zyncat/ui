import type { MoveStep, SpringName } from './drawing';
import { restOf } from './parts';

const SPRING: Record<SpringName, [speed: number, damping: number]> = {
  a: [36, 0.74],
  b: [26, 0.47],
  c: [18, 0.62],
  d: [24, 0.2],
  e: [15, 1],
  f: [13.5, 0.72],
  g: [10, 0.9],
  h: [5, 1],
};

const FINE: Record<string, number> = {
  r: 0.04,
  kx: 0.04,
  s: 0.0006,
  sx: 0.0006,
  sy: 0.0006,
  op: 0.002,
  run: 0.0008,
  cut: 0.002,
  len: 0.002,
  open: 0.0008,
  f: 0.0008,
};

const STEP = 1 / 240;

export interface Travel {
  x: number;
  v: number;
  to: number;
  base: number;
  home: number;
  speed: number;
  damping: number;
  own: MoveStep[];
  steps: MoveStep[];
  next: number;
  turn: number;
}

export interface Moment {
  clock: number;
  seconds: number;
}

export const travelAt = (value: number): Travel => ({
  x: value,
  v: 0,
  to: value,
  base: value,
  home: value,
  speed: 30,
  damping: 0.8,
  own: [],
  steps: [],
  next: 0,
  turn: 0,
});

export const isAtRest = ({ steps, next, v, x, to }: Travel) => next >= steps.length && v === 0 && x === to;

export const setSpring = (travel: Travel, name: SpringName) => {
  [travel.speed, travel.damping] = SPRING[name];
};

const push = (travel: Travel, seconds: number) => {
  for (let left = seconds; left > 0; left -= STEP) {
    const slice = Math.min(left, STEP);
    const pull = travel.speed * travel.speed * (travel.to - travel.x);
    const drag = 2 * travel.damping * travel.speed * travel.v;

    travel.v += (pull - drag) * slice;
    travel.x += travel.v * slice;
  }
};

const settle = (travel: Travel) => {
  const { turn, to, home } = travel;

  travel.v = 0;
  travel.to = turn ? to - Math.round((to - home) / turn) * turn : to;
  travel.x = travel.to;
  travel.base = turn ? home : travel.base;
};

export const advanceTravel = (name: string, travel: Travel, { clock, seconds }: Moment): boolean => {
  while (travel.next < travel.steps.length && travel.steps[travel.next][0] <= clock) {
    const [, to, spring, kick = 0] = travel.steps[travel.next];

    travel.next += 1;
    travel.to = travel.base + to - restOf(name);
    travel.v += kick;
    if (spring) setSpring(travel, spring);
  }

  push(travel, seconds);

  const fine = FINE[name] ?? 0.005;
  const isHome = Math.abs(travel.to - travel.x) < fine && Math.abs(travel.v) < fine * 25;
  if (!isHome || travel.next < travel.steps.length) return true;

  settle(travel);

  return false;
};

export const startOwnMove = (travel: Travel) => {
  if (travel.own.length === 0) return;

  travel.steps = travel.own;
  travel.next = 0;
  if (!travel.turn) return;

  const turns = (travel.x - travel.home) / travel.turn;
  const isBackwards = (travel.own.at(-1)?.[1] ?? 0) < 0;
  const done = isBackwards ? Math.floor(turns + 0.02) : Math.ceil(turns - 0.02);

  travel.base = travel.home + done * travel.turn;
};
