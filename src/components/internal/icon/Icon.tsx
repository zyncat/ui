'use client';

import './icon.css';

import { use } from 'react';

import type { IconWeight } from '../../../icons/drawn-icon';
import { cx } from '../utils/cx';
import { IconGlyphs, type IconName } from './glyph-set';

export type { IconName };
export type IconSize = 'sm' | 'md' | 'lg';

export interface IconProps {
  name: IconName;
  size?: IconSize;
  weight?: IconWeight;
  label?: string;
  className?: string;
}

const SIZE_PX: Record<IconSize, number> = { sm: 16, md: 20, lg: 24 };

export function Icon({ name, size = 'md', weight = 'regular', label, className = '' }: IconProps) {
  const Glyph = use(IconGlyphs)[name];
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true };
  return <Glyph size={SIZE_PX[size]} weight={weight} className={cx('zc-icon', className)} {...a11y} />;
}
