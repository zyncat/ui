import { loop, type LoopPlayback } from '../engine';
import { UIMotion } from '../tokens/motion-tokens';
import type { Departure, IconDrawing, IconPart, MoveName, PartMove, PoseName, StateDrawing } from './drawing';
import { attributesOf, CENTRE, restOf, RUN_GAP, type PartAttributes, type PartStance } from './parts';
import { advanceTravel, isAtRest, setSpring, startOwnMove, travelAt, type Travel } from './springs';

const TEMPO = 0.8;
const LONGEST_FRAME = 48;
const FIRST_LAP_MS = 420;
const ARRIVAL: Keyframe[] = [
  { scale: 0.4, opacity: 0 },
  { opacity: 1, offset: 0.4 },
  { scale: 1, opacity: 1 },
];

const ARRIVAL_TIMING = { duration: 380, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' };
export const CHANGE_MS = 450;
const CHANGE_DIP: Keyframe[] = [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }];
const LAP_SLACK = 0.02;
const AT_ONCE: Departure = [0, 'e'];

const ATTRIBUTE: Record<keyof PartAttributes, string> = {
  transform: 'transform',
  d: 'd',
  strokeWidth: 'stroke-width',
  strokeDasharray: 'stroke-dasharray',
  strokeDashoffset: 'stroke-dashoffset',
  opacity: 'opacity',
};

interface LivePart extends Required<Omit<PartStance, 'valueOf'>> {
  el: Element;
  part: IconPart;
  travels: Map<string, Travel>;
}

interface LiveIcon {
  svg: SVGSVGElement;
  drawing: IconDrawing | StateDrawing;
  parts: Map<string, LivePart>;
  clock: number;
  move: MoveName;
  poses: Set<PoseName>;
}

interface Registered {
  drawing: IconDrawing | StateDrawing;
  state?: string;
}

const registered = new WeakMap<SVGSVGElement, Registered>();
const live = new WeakMap<SVGSVGElement, LiveIcon>();
const moving = new Set<LiveIcon>();
const places = new WeakMap<Element, Set<SVGSVGElement>>();

let playback: LoopPlayback | undefined;
let before = 0;

const findPart = (parts: readonly IconPart[], key: string): IconPart | null => {
  for (const part of parts) {
    if (part.k === key) return part;

    const inside = findPart(part.g ?? [], key) ?? findPart(part.h ?? [], key);
    if (inside) return inside;
  }

  return null;
};

const partOf = ({ svg, drawing, parts }: LiveIcon, key: string) => {
  const el = svg.querySelector(`[data-k="${key}"]`);
  const part = findPart(drawing.p, key);

  if (!parts.has(key) && el && part) {
    parts.set(key, { el, part, at: CENTRE, gap: RUN_GAP, travels: new Map() });
  }

  return parts.get(key);
};

const learn = (one: LivePart | undefined, names: string[]) => {
  for (const name of names) {
    if (one && !one.travels.has(name)) one.travels.set(name, travelAt(restOf(name)));
  }
};

const movesOf = (moves: Record<string, PartMove> = {}) =>
  Object.entries(moves).flatMap(([keys, move]) => keys.split(' ').map((key) => [key, move] as const));

const learnMoves = (icon: LiveIcon, moves?: Record<string, PartMove>) => {
  for (const [key, move] of movesOf(moves)) {
    const one = partOf(icon, key);

    learn(one, Object.keys(move.to));
    if (one) Object.assign(one, { at: move.o ?? one.at, gap: move.gap ?? one.gap });
  }
};

const ownMoves = (icon: LiveIcon, moves: Record<string, PartMove>) => {
  for (const { travels } of icon.parts.values()) {
    for (const travel of travels.values()) travel.own = [];
  }

  for (const [key, move] of movesOf(moves)) {
    for (const [name, own] of Object.entries(move.to)) {
      const travel = icon.parts.get(key)?.travels.get(name);
      const turn = move.turn?.[name] ?? (name === 'run' ? 1 : 0);

      if (travel) Object.assign(travel, { own, turn });
    }
  }
};

const show = ({ el, part, at, gap, travels }: LivePart) => {
  const shown = attributesOf(part, { valueOf: (name) => travels.get(name)?.x, at, gap });

  for (const [name, value] of Object.entries(shown)) {
    const attribute = ATTRIBUTE[name as keyof PartAttributes];

    if (value == null) el.removeAttribute(attribute);
    else el.setAttribute(attribute, String(value));
  }
};

const learnPoses = (icon: LiveIcon, { z = {} }: IconDrawing) => {
  for (const pose of Object.values(z)) {
    for (const [key, { o, at }] of Object.entries(pose)) {
      const one = partOf(icon, key);

      learn(one, Object.keys(at));
      if (one) one.at = o ?? one.at;
    }
  }
};

const learnStates = (icon: LiveIcon, { states, loop }: StateDrawing, first: string) => {
  for (const { at, m } of Object.values(states)) {
    learnMoves(icon, m);
    for (const [key, values] of Object.entries(at)) learn(partOf(icon, key), Object.keys(values));
  }

  learnMoves(icon, loop?.m);

  for (const [key, { travels }] of icon.parts) {
    for (const name of travels.keys()) {
      travels.set(name, travelAt(states[first].at[key]?.[name] ?? restOf(name)));
    }
  }
};

const bringToLife = (svg: SVGSVGElement): LiveIcon | null => {
  const known = live.get(svg);
  const { drawing, state } = registered.get(svg) ?? {};
  if (known || !drawing) return known ?? null;

  const icon: LiveIcon = { svg, drawing, parts: new Map(), clock: 0, move: 'm', poses: new Set() };

  if ('states' in drawing) {
    const first = state ?? Object.keys(drawing.states)[0];

    learnStates(icon, drawing, first);
    ownMoves(icon, drawing.states[first].m);
  } else {
    learnMoves(icon, drawing.m);
    learnMoves(icon, drawing.change);
    learnPoses(icon, drawing);
    ownMoves(icon, drawing.m);
  }

  live.set(svg, icon);

  return icon;
};

const advance = (icon: LiveIcon, elapsed: number): boolean => {
  const ms = elapsed * TEMPO;
  let isBusy = false;

  icon.clock += ms;
  const moment = { clock: icon.clock, seconds: ms / 1000 };

  for (const one of icon.parts.values()) {
    const awake = [...one.travels].filter(([, travel]) => !isAtRest(travel));

    for (const [name, travel] of awake) {
      isBusy = advanceTravel(name, travel, moment) || isBusy;
    }

    if (awake.length > 0) show(one);
  }

  return isBusy;
};

const run = (now: number) => {
  const elapsed = Math.min(LONGEST_FRAME, before ? now - before : 16);
  before = now;

  for (const icon of moving) {
    if (!icon.svg.isConnected || !advance(icon, elapsed)) moving.delete(icon);
  }

  if (moving.size === 0) before = 0;

  return moving.size > 0;
};

const wake = (icon: LiveIcon) => {
  moving.add(icon);
  playback ??= loop((_steps, _elapsed, now) => run(now));
  playback.wake();
};

const placeAt = (travel: Travel, value: number) =>
  Object.assign(travel, { x: value, to: value, base: value, home: value, v: 0, steps: [] });

const headHome = (travel: Travel, name: string, [wait, spring]: Departure) =>
  Object.assign(travel, { next: 0, steps: [[wait, restOf(name), spring]] });

export const registerIcon = (svg: SVGSVGElement, drawing: IconDrawing) => registered.set(svg, { drawing });

export const registerStates = (svg: SVGSVGElement, drawing: StateDrawing, state: string) => {
  if (!registered.has(svg)) registered.set(svg, { drawing, state });
};

const pickMove = (icon: LiveIcon, move: MoveName) => {
  if (icon.move === move || 'states' in icon.drawing) return;

  icon.move = move;
  ownMoves(icon, icon.drawing[move] ?? {});
};

export const playIcon = (svg: SVGSVGElement, move: MoveName = 'm') => {
  if (UIMotion.reduced) {
    if (move === 'change') svg.animate(CHANGE_DIP, { duration: 2 * CHANGE_MS });

    return;
  }

  const icon = bringToLife(svg);
  if (!icon) return;

  pickMove(icon, move);
  icon.clock = 0;

  for (const { travels } of icon.parts.values()) {
    for (const travel of travels.values()) startOwnMove(travel);
  }

  wake(icon);
};

export const settleIn = (svg: SVGSVGElement) => {
  const place = svg.parentElement;
  if (!place) return;

  const icons = places.get(place) ?? new Set();
  const gone = [...icons].filter((icon) => !icon.isConnected);

  for (const icon of gone) icons.delete(icon);
  places.set(place, icons.add(svg));
  if (gone.length === 0 || UIMotion.reduced) return;

  svg.animate(ARRIVAL, ARRIVAL_TIMING);
  playIcon(svg);
};

export interface PoseChange {
  isOn: boolean;
  isInstant?: boolean;
}

export const poseIcon = (svg: SVGSVGElement, name: PoseName, { isOn, isInstant = false }: PoseChange) => {
  if (!isOn && !live.has(svg)) return;

  const icon = bringToLife(svg);
  const pose = icon && 'z' in icon.drawing ? icon.drawing.z?.[name] : null;
  if (!icon || !pose || icon.poses.has(name) === isOn) return;

  if (isOn) icon.poses.add(name);
  else icon.poses.delete(name);

  const isAtOnce = isInstant || UIMotion.reduced;

  for (const [key, { at }] of Object.entries(pose)) {
    const one = icon.parts.get(key);
    if (!one) continue;

    for (const [prop, value] of Object.entries(at)) {
      const travel = one.travels.get(prop);
      const target = isOn ? value : restOf(prop);
      if (!travel) continue;

      if (isAtOnce) placeAt(travel, target);
      else Object.assign(travel, { base: target, home: target, to: target });
      setSpring(travel, 'b');
    }

    show(one);
  }

  if (!isAtOnce) wake(icon);
};

const departureOf = (turns: StateDrawing['turn'][string] = {}, name: string, isGrowing: boolean): Departure => {
  const leave = turns[name] ?? turns['*'] ?? AT_ONCE;

  if (Array.isArray(leave)) return leave;

  return isGrowing ? leave.grow : leave.go;
};

export const turnIcon = (svg: SVGSVGElement, state: string) => {
  const icon = bringToLife(svg);
  if (!icon || !('states' in icon.drawing)) return;

  const { drawing } = icon;
  const { at, m } = drawing.states[state];
  const isAtOnce = UIMotion.reduced;

  icon.clock = 0;
  ownMoves(icon, m);

  for (const [key, one] of icon.parts) {
    for (const [name, travel] of one.travels) {
      const target = at[key]?.[name] ?? restOf(name);
      const lap = name === 'r' ? (drawing.laps[key] ?? 0) : 0;
      const laps = lap ? Math.ceil((travel.x - travel.home) / lap - LAP_SLACK) : 0;

      if (isAtOnce) {
        placeAt(travel, target);
        continue;
      }

      headHome(travel, name, departureOf(drawing.turn[key], name, target > travel.x));
      Object.assign(travel, { home: target, base: target + laps * lap, turn: lap || travel.turn });
    }

    show(one);
  }

  if (!isAtOnce) wake(icon);
};

export const loopIcon = (svg: SVGSVGElement) => {
  const icon = UIMotion.reduced ? null : bringToLife(svg);
  const loop = icon && 'states' in icon.drawing ? icon.drawing.loop : null;
  if (!icon || !loop) return () => {};

  let timer: ReturnType<typeof setTimeout>;

  const lap = () => {
    ownMoves(icon, loop.m);
    playIcon(svg);
    timer = setTimeout(lap, loop.every);
  };

  timer = setTimeout(lap, FIRST_LAP_MS);

  return () => clearTimeout(timer);
};
