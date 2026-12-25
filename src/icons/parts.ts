import { lineNamed, lineThrough, QUIET, rounded, type IconPart, type Point } from './drawing';

const REST: Record<string, number> = { s: 1, sx: 1, sy: 1, op: 1, len: 1 };
const LONGEST_CUT = 0.98;
const BARS = 6;

export const CENTRE: Point = [12, 12];
export const RUN_GAP = 0.5;

export type ValueOf = (name: string) => number | undefined;

export interface PartStance {
  valueOf: ValueOf;
  at?: Point;
  gap?: number;
}

export interface PartAttributes {
  transform?: string | null;
  d?: string;
  strokeWidth?: number;
  strokeDasharray?: string | null;
  strokeDashoffset?: number | null;
  opacity?: number | null;
}

export const restOf = (name: string) => REST[name] ?? 0;

const matrixOf = (valueOf: ValueOf, [ox, oy]: Point): string | null => {
  const get = (name: string) => valueOf(name) ?? restOf(name);
  const [x, y] = [get('x'), get('y')];
  const turn = (get('r') * Math.PI) / 180;
  const lean = Math.tan((get('kx') * Math.PI) / 180);
  const [wide, tall] = [get('s') * get('sx'), get('s') * get('sy')];

  if (!x && !y && !turn && !lean && wide === 1 && tall === 1) return null;

  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const a = cos * wide;
  const b = sin * wide;
  const c = (cos * lean - sin) * tall;
  const d = (sin * lean + cos) * tall;
  const fine = [a, b, c, d].map((value) => Math.round(value * 1e5) / 1e5).join(' ');

  return `matrix(${fine} ${rounded(ox + x - a * ox - c * oy)} ${rounded(oy + y - b * ox - d * oy)})`;
};

const dashOf = (valueOf: ValueOf, gap: number): PartAttributes => {
  const [run, open, len, cut] = ['run', 'open', 'len', 'cut'].map(valueOf);

  if (run == null && open == null && len == null && cut == null) return {};
  if (run) return dash(`1 ${gap}`, -run * (1 + gap));
  if (open && open > 0.0005) return dash(`${rounded(1 / BARS - open)} ${rounded(open)}`, -open / 2);
  if (len != null && len < 0.999) return dash(`${rounded(Math.max(0, len))} 2`);
  if (!cut) return dash(null);

  const drawn = Math.min(LONGEST_CUT, Math.max(0, cut));

  return dash(`${rounded(1 - drawn)} 2`, -drawn);
};

const dash = (array: string | null, offset?: number): PartAttributes => ({
  strokeDasharray: array,
  strokeDashoffset: offset == null ? null : rounded(offset),
});

export const attributesOf = (part: IconPart, { valueOf, at = CENTRE, gap = RUN_GAP }: PartStance): PartAttributes => {
  const shown: PartAttributes = { transform: matrixOf(valueOf, at), ...dashOf(valueOf, gap) };
  const [opacity, thicker] = [valueOf('op'), valueOf('w')];

  if (part.l) {
    const points = part.l.map(([x, y], index): Point => [
      x + (valueOf(`p${index}x`) ?? 0),
      y + (valueOf(`p${index}y`) ?? 0),
    ]);

    shown.d = lineThrough(points);
  }

  if (part.f) shown.d = lineNamed(part.f, valueOf('f'));
  if (thicker != null) shown.strokeWidth = rounded((part.w ?? 0) + thicker);

  if (opacity != null) {
    shown.opacity = opacity === 1 && !part.q ? null : rounded(opacity * (part.q ? QUIET : 1));
  }

  return shown;
};
