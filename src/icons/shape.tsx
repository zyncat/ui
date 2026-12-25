import { Fragment, type ReactNode } from 'react';

import { lineNamed, lineThrough, QUIET, type IconPart } from './drawing';
import type { PartAttributes } from './parts';

export type StanceOf = (part: IconPart) => PartAttributes;

export interface IconShapeProps {
  id: string;
  parts: readonly IconPart[];
  stanceOf?: StanceOf;
}

type PartShapeProps = Omit<IconShapeProps, 'parts'> & { part: IconPart };

const PartShape = ({ part, id, stanceOf }: PartShapeProps): ReactNode => {
  const shared = {
    'data-k': part.k || undefined,
    className: part.a ? 'zc-drawn-icon__loose' : undefined,
    opacity: part.q ? QUIET : undefined,
    mask: part.h ? `url(#${id})` : undefined,
  };

  const line = {
    ...shared,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: part.w,
    strokeLinecap: part.b ? 'butt' : 'round',
    strokeLinejoin: 'round',
  } as const;

  const { transform, strokeDasharray, strokeDashoffset, opacity, ...rest } = stanceOf?.(part) ?? {};

  const stance = {
    ...rest,
    ...(transform != null && { transform }),
    ...(strokeDasharray != null && { strokeDasharray }),
    ...(strokeDashoffset != null && { strokeDashoffset }),
    ...(opacity != null && { opacity }),
  };

  if (part.g) {
    return (
      <g {...shared} {...stance}>
        <IconShape id={id} parts={part.g} stanceOf={stanceOf} />
      </g>
    );
  }

  if (part.c4) {
    return <circle {...shared} {...stance} cx={part.c4[0]} cy={part.c4[1]} r={part.c4[2]} />;
  }

  if (part.l) return <path {...line} d={lineThrough(part.l)} {...stance} />;
  if (part.f) return <path {...line} d={lineNamed(part.f)} {...stance} />;
  if (part.c != null) return <path {...line} {...stance} pathLength={1} d={part.c} />;

  return <path {...shared} {...stance} d={part.d} />;
};

export const IconShape = ({ id, parts, stanceOf }: IconShapeProps): ReactNode =>
  parts.map((part, index) => {
    const partId = `${id}-${index}`;

    return (
      <Fragment key={partId}>
        {part.h && (
          <mask id={partId} maskUnits="userSpaceOnUse" x={-12} y={-12} width={48} height={48}>
            <path fill="#fff" d="M-12-12h48v48h-48z" />
            <g fill="#000" color="#000">
              <IconShape id={`${partId}h`} parts={part.h} />
            </g>
          </mask>
        )}
        <PartShape part={part} id={partId} stanceOf={stanceOf} />
      </Fragment>
    );
  });
