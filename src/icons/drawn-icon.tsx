'use client';

import {
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ComponentType,
} from 'react';

import type { IconDrawing, IconPart } from './drawing';
import { playIcon, poseIcon, registerIcon, settleIn } from './engine';
import { IconShape } from './shape';

import './drawn-icon.css';

export type IconWeight = 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone';

type IconRef = { current: SVGSVGElement | null } | ((svg: SVGSVGElement | null) => void) | null;

export interface IconProps extends ComponentPropsWithoutRef<'svg'> {
  ref?: IconRef;
  alt?: string;
  size?: string | number;
  weight?: IconWeight;
  mirrored?: boolean;
  lifted?: boolean;
}

export type Icon = ComponentType<IconProps>;

export const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface DrawnIconProps extends IconProps {
  drawing: IconDrawing;
  parts?: readonly IconPart[];
}

export const DrawnIcon = ({
  drawing,
  parts = drawing.p,
  ref,
  alt,
  size = '1em',
  color = 'currentColor',
  weight,
  mirrored,
  lifted = false,
  className,
  children,
  ...rest
}: DrawnIconProps) => {
  const id = useId().replace(/[^\w-]/g, '');
  const svgRef = useRef<SVGSVGElement>(null);
  const wasLifted = useRef(lifted);
  const isFull = weight !== 'regular';
  const wasFull = useRef(isFull);

  useImperativeHandle(ref, () => svgRef.current as SVGSVGElement, []);

  useBrowserLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    registerIcon(svg, drawing);
    poseIcon(svg, 'full', { isOn: wasFull.current, isInstant: true });
    poseIcon(svg, 'picked', { isOn: wasLifted.current, isInstant: true });
    settleIn(svg);
  }, [drawing]);

  useEffect(() => {
    if (svgRef.current) poseIcon(svgRef.current, 'full', { isOn: isFull });
  }, [isFull]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || wasLifted.current === lifted) return;

    wasLifted.current = lifted;
    poseIcon(svg, 'picked', { isOn: lifted });
    if (lifted) playIcon(svg);
  }, [lifted]);

  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      className={className ? `zc-drawn-icon ${className}` : 'zc-drawn-icon'}
      transform={mirrored ? 'scale(-1, 1)' : undefined}
      data-lifted={lifted || undefined}
      {...rest}
    >
      {alt && <title>{alt}</title>}
      {children}
      <IconShape id={id} parts={parts} />
    </svg>
  );
};

export const drawIcon = (name: string, drawing: IconDrawing): Icon => {
  const NamedIcon = (props: IconProps) => <DrawnIcon {...props} drawing={drawing} />;

  NamedIcon.displayName = `${name}Icon`;

  return NamedIcon;
};
