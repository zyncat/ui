'use client';

import './overlay.css';
import './dock.css';

import { useRef, useState, type ReactNode, type RefObject } from 'react';

import { animate as play, type Layer } from '../../../engine';
import { resolveMotionTiming, type MotionTimingDefaults } from '../../../motion/motion-timing';
import type { MotionSpecs } from '../../../motion/use-motion';
import { useSheetDrag } from '../../composites/sheet/use-sheet-drag';
import { useMediaQuery } from '../hooks/use-media-query';

const PHONE = '(max-width: 40rem)';
const OWN_LOOK = '[data-look="classic"]';

const DOCK_TIMING: MotionTimingDefaults = {
  open: { duration: 'slow', ease: 'entrance' },
  close: { duration: 'base', ease: 'exit' },
};

interface UseDockProps {
  panelRef: RefObject<HTMLElement | null>;
  scope: Element | null | undefined;
  hasScrim?: boolean;
  requestClose: () => void;
  motion: MotionSpecs;
}

interface Dock {
  isDocked: boolean;
  motion: MotionSpecs;
  panelProps: Record<string, unknown>;
  scrim: ReactNode;
}

export function useDock({ panelRef, scope, hasScrim = true, requestClose, motion }: UseDockProps): Dock {
  const isPhone = useMediaQuery(PHONE);
  const [isDocked] = useState(() => isPhone && scope?.closest(OWN_LOOK) == null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const drag = useSheetDrag({
    side: 'bottom',
    panelRef: panelRef as RefObject<HTMLElement>,
    enabled: isDocked,
    requestClose,
  });

  if (!isDocked) return { isDocked, motion, panelProps: {}, scrim: null };

  const timings = resolveMotionTiming(undefined, DOCK_TIMING, scope ?? null);
  const slide = (panel: Layer, fade: Layer) => (el: HTMLElement) => [
    play(el, panel),
    ...(scrimRef.current ? [play(scrimRef.current, fade)] : []),
  ];

  return {
    isDocked,
    motion: {
      animate: slide(
        { y: ['100%', 0], timing: { ...timings.open, release: true } },
        { opacity: [0, 1], timing: timings.open },
      ),
      exit: slide({ y: ['100%'], timing: timings.close }, { opacity: [0], timing: timings.close }),
    },
    panelProps: { ...drag, 'data-dock': '' },
    scrim: hasScrim ? <div ref={scrimRef} className="zc-overlay-scrim" data-dock="" aria-hidden="true"></div> : null,
  };
}
