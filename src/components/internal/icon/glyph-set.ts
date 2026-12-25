'use client';

import { createContext } from 'react';

import type { Icon } from '../../../icons/drawn-icon';
import {
  ArrowUpIcon,
  CalendarBlankIcon,
  CalendarDotIcon,
  CaretDownIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CaretUpIcon,
  ChatCircleIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  InfoIcon,
  MagnifyingGlassIcon,
  MinusIcon,
  PlusIcon,
  WarningCircleIcon,
  WarningIcon,
  XIcon,
} from '../../../icons/glyphs';

const OWN_GLYPHS = {
  x: XIcon,
  close: XIcon,
  check: CheckIcon,
  chat: ChatCircleIcon,
  'arrow-up': ArrowUpIcon,
  'caret-up': CaretUpIcon,
  'caret-down': CaretDownIcon,
  'caret-left': CaretLeftIcon,
  'caret-right': CaretRightIcon,
  'magnifying-glass': MagnifyingGlassIcon,
  minus: MinusIcon,
  plus: PlusIcon,
  calendar: CalendarBlankIcon,
  'calendar-dot': CalendarDotIcon,
  clock: ClockIcon,
  info: InfoIcon,
  warning: WarningIcon,
  'warning-circle': WarningCircleIcon,
  'check-circle': CheckCircleIcon,
};

export type IconName = keyof typeof OWN_GLYPHS;
export type IconGlyphSet = Record<IconName, Icon>;

export const IconGlyphs = createContext<IconGlyphSet>(OWN_GLYPHS);
