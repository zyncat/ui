'use client';

import { useEffect } from 'react';

import { useMediaQuery } from '../hooks/use-media-query';
import type { OverlayEntry } from './layer';

interface CloseWatcherLike {
  onclose: (() => void) | null;
  destroy: () => void;
}

type CloseWatcherWindow = Window & { CloseWatcher?: new () => CloseWatcherLike };

const TOUCH = '(pointer: coarse)';

export function useCloseRequest(entry: OverlayEntry) {
  const isTouch = useMediaQuery(TOUCH);

  useEffect(() => {
    const Watcher = (window as CloseWatcherWindow).CloseWatcher;
    if (!Watcher || !isTouch) return undefined;

    let watcher: CloseWatcherLike | null = null;
    const watch = () => {
      watcher = new Watcher();
      watcher.onclose = () => {
        if (entry.isDismissible()) entry.requestClose();
        watch();
      };
    };
    watch();

    return () => watcher?.destroy();
  }, [entry, isTouch]);
}
