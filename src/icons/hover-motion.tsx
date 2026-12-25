'use client';

import { useEffect } from 'react';

import { playIcon, poseIcon } from './engine';

const HOSTS = [
  'a',
  'button',
  'label',
  'summary',
  '[role="button"]',
  '[role^="menuitem"]',
  '[role="option"]',
  '[role="tab"]',
  '[role="radio"]',
  '[role="checkbox"]',
  '[role="switch"]',
].join(',');

const hostOf = (target: EventTarget | null) => (target instanceof Element ? target.closest(HOSTS) : null);

const iconsOf = (host: Element) =>
  [...host.querySelectorAll<SVGSVGElement>('svg.zc-drawn-icon')].filter((svg) => hostOf(svg) === host);

const hold = (host: Element | null, isOn: boolean) =>
  host
    ?.querySelectorAll<SVGSVGElement>('svg.zc-drawn-icon[data-holds]')
    .forEach((svg) => poseIcon(svg, 'picked', { isOn }));

export const IconMotion = (): null => {
  useEffect(() => {
    const listening = new AbortController();
    const options = { passive: true, signal: listening.signal };

    const handleOver = (event: PointerEvent) => {
      const host = hostOf(event.target);
      const left = hostOf(event.relatedTarget);
      if (event.pointerType !== 'mouse' || host === left) return;

      hold(left, false);
      hold(host, true);
      if (host) iconsOf(host).forEach((svg) => playIcon(svg));
    };

    const handleDown = (event: PointerEvent) => {
      const host = hostOf(event.target);
      if (host) iconsOf(host).forEach((svg) => playIcon(svg));
    };

    const handleFocus = (event: FocusEvent) => {
      const host = hostOf(event.target);
      if (host?.matches(':focus-visible')) iconsOf(host).forEach((svg) => playIcon(svg));
    };

    document.addEventListener('pointerover', handleOver, options);
    document.addEventListener('pointerdown', handleDown, options);
    document.addEventListener('focusin', handleFocus, options);

    return () => listening.abort();
  }, []);

  return null;
};
