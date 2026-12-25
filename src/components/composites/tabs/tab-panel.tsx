'use client';

import { useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';

import type { DataAttributes } from '../../../dom-props';
import { Motion } from '../../../motion/element';
import { resolveMotionTiming } from '../../../motion/motion-timing';
import { type DisableableAnimation } from '../../../motion/timing';
import { cx } from '../../internal/utils/cx';

interface TabPanelOwnProps {
  /** The active tab's value - changing it cuts to the new content. */
  tab: string;
  /** Same `name` as the paired Tabs - wires role/id/aria-labelledby. */
  name?: string;
  /** @deprecated The content settles in place whichever way the tabs move, so this is ignored. */
  dir?: -1 | 0 | 1;
  /** Panel content - each direct child settles in as it mounts; the root chrome stays static. */
  children?: ReactNode;
  /** Timing of the panel growing to its new content - motion tokens only, or `null` to disable.
   *  @default duration 'base' + ease 'entrance' */
  animation?: DisableableAnimation;
  /** Extra class(es) merged onto the root. */
  className?: string;
  /** Inline styles merged onto the root. */
  style?: CSSProperties;
}

export interface TabPanelProps extends TabPanelOwnProps {
  /** Standard <div> attributes (data-*, aria-*, ...) forwarded to the root. */
  htmlProps?: Omit<HTMLAttributes<HTMLDivElement>, keyof TabPanelOwnProps> & DataAttributes;
}

const TABPANEL_TIMING = {
  open: { duration: 'base', ease: 'entrance' },
  close: { duration: 'base', ease: 'entrance' },
} as const;

export function TabPanel({ tab, name, className = '', style, children, animation, htmlProps }: TabPanelProps) {
  const panelRef = useRef<HTMLElement>(null);
  const enter = resolveMotionTiming(animation, TABPANEL_TIMING, panelRef.current).open;

  return (
    <Motion
      ref={panelRef}
      layout
      layoutTransition={{ size: 'morph', timing: enter }}
      role="tabpanel"
      tabIndex={0}
      id={name ? `${name}-panel-${tab}` : undefined}
      aria-labelledby={name ? `${name}-tab-${tab}` : undefined}
      className={cx('zc-tab-panel', className)}
      style={style}
      {...htmlProps}
    >
      {children}
    </Motion>
  );
}
