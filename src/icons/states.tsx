'use client';

import { useEffect, useId, useRef, useState } from 'react';

import type { IconPart, StateDrawing } from './drawing';
import { useBrowserLayoutEffect, type IconProps } from './drawn-icon';
import { loopIcon, registerStates, turnIcon } from './engine';
import { attributesOf } from './parts';
import { IconShape } from './shape';

import './drawn-icon.css';

export interface StateIconProps<Name extends string> extends Omit<
  IconProps,
  'alt' | 'lifted' | 'mirrored' | 'ref' | 'weight'
> {
  state: Name;
  lasting?: boolean;
}

export const drawStates = <Name extends string>(name: string, drawing: StateDrawing<Name>) => {
  const StateIcon = ({
    state,
    lasting = false,
    size = '1em',
    color = 'currentColor',
    className,
    ...rest
  }: StateIconProps<Name>) => {
    const id = useId().replace(/[^\w-]/g, '');
    const svgRef = useRef<SVGSVGElement>(null);
    const [first] = useState(state);
    const wasState = useRef(state);

    useBrowserLayoutEffect(() => {
      if (svgRef.current) registerStates(svgRef.current, drawing, first);
    }, [first]);

    useEffect(() => {
      if (!svgRef.current || wasState.current === state) return;

      wasState.current = state;
      turnIcon(svgRef.current, state);
    }, [state]);

    useEffect(() => {
      if (!svgRef.current || !lasting || !drawing.states[state].loop) return;

      return loopIcon(svgRef.current);
    }, [state, lasting]);

    const stanceOf = (part: IconPart) =>
      attributesOf(part, { valueOf: (prop) => drawing.states[first].at[part.k]?.[prop] });

    return (
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={color}
        className={className ? `zc-drawn-icon ${className}` : 'zc-drawn-icon'}
        data-on={drawing.states[state].on ? '' : undefined}
        {...rest}
      >
        <IconShape id={id} parts={drawing.p} stanceOf={stanceOf} />
      </svg>
    );
  };

  StateIcon.displayName = name;

  return StateIcon;
};
