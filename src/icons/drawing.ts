export type SpringName = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h';

export type Point = [x: number, y: number];

export type MoveStep = [at: number, to: number, spring?: SpringName, kick?: number];

export type LineName = 'globe';

export interface IconPart {
  k: string;
  d?: string;
  c4?: [x: number, y: number, radius: number];
  l?: Point[];
  c?: string;
  f?: LineName;
  g?: IconPart[];
  h?: IconPart[];
  w?: number;
  q?: 1;
  a?: 1;
  b?: 1;
}

export interface PartMove {
  o?: Point;
  gap?: number;
  turn?: Record<string, number>;
  to: Record<string, MoveStep[]>;
}

export interface PartPose {
  o?: Point;
  at: Record<string, number>;
}

export type PoseName = 'picked' | 'full';

export type MoveName = 'm' | 'change';

export interface IconDrawing {
  p: IconPart[];
  m: Record<string, PartMove>;
  change?: Record<string, PartMove>;
  z?: Partial<Record<PoseName, Record<string, PartPose>>>;
}

export type Departure = [wait: number, spring: SpringName];

export interface IconState {
  at: Record<string, Record<string, number>>;
  m: Record<string, PartMove>;
  on?: 1;
  loop?: 1;
}

export interface StateDrawing<Name extends string = string> {
  p: IconPart[];
  states: Record<Name, IconState>;
  turn: Record<string, Record<string, Departure | { grow: Departure; go: Departure }>>;
  laps: Record<string, number>;
  loop?: { every: number; m: Record<string, PartMove> };
}

export const QUIET = 0.4;

const LONGITUDE = 54.8;
const GLOBE_RADIUS = 9.6;

const LINES: Record<LineName, (turn: number) => string> = {
  globe: (turn) =>
    [-2, -1, 0, 1, 2]
      .map((step) => (step + 0.5 + turn - Math.floor(turn)) * LONGITUDE)
      .filter((degrees) => Math.abs(degrees) <= 89)
      .map((degrees) => {
        const reach = Math.sin((degrees * Math.PI) / 180);

        return `M12 1.6A${rounded(Math.abs(reach) * GLOBE_RADIUS)} 10.4 0 0 ${reach > 0 ? 1 : 0} 12 22.4`;
      })
      .join(''),
};

export const rounded = (value: number) => Math.round(value * 1000) / 1000;

export const lineThrough = (points: readonly Point[]) =>
  `M${points.map(([x, y]) => `${rounded(x)} ${rounded(y)}`).join('L')}`;

export const lineNamed = (name: LineName, turn = 0) => LINES[name](turn);
