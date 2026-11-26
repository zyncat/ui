/** Names of the UI-transition duration scale (`--duration-*`), the studio's motion:
 *  - `fast` 140ms - micro feedback: hover washes, presses, control tint/border/shadow, an exit.
 *  - `base` 240ms - standard element transitions: fades, toggles, a pill gliding between rows.
 *  - `moderate` 320ms - small layout movement: a fold opening, a reorder, a FLIP to a new place.
 *  - `slow` 420ms - layout-scale movement: Collapse, panel resizes, a larger block arriving.
 *  - `slower` 600ms - large-surface movement: dialogs, sheets, an element flying across the page.
 *  - `slowest` 800ms - hero-scale movement: container morphs, slow cross-fades of a whole view. The
 *    scale's ceiling: anything longer is choreography and belongs to Motion, not a transition token. */
export type DurationToken = 'fast' | 'base' | 'moderate' | 'slow' | 'slower' | 'slowest';

/** Names of the brand easing curves (`--ease-*`):
 *  - `standard` cubic-bezier(0.2, 0, 0, 1) - brisk start, soft landing; state changes and the press.
 *  - `entrance` cubic-bezier(0.22, 1, 0.36, 1) - hard deceleration; content arriving on screen.
 *  - `exit` cubic-bezier(0.3, 0, 0.3, 1) - soft at both ends; content leaving (pair with a faster duration).
 *  - `spring` cubic-bezier(0.3, 1.5, 0.5, 1) - overshoots then settles; pop-ins and confirmations.
 *  - `glide` cubic-bezier(0.22, 1, 0.36, 1) - fast out, soft landing; a persistent element moving to a
 *    new target, never enter/exit.
 *  - `move` cubic-bezier(0.55, 0, 0.15, 1) - gathers, then lands; travel across space: a fold, a FLIP,
 *    a flight. */
export type EaseToken = 'standard' | 'entrance' | 'exit' | 'spring' | 'glide' | 'move';

export type DistanceToken = 'sm' | 'md' | 'lg';

export type ScaleToken = 'panel' | 'floating' | 'chip';
