# Drawn icons - @zyncat/ui/icon

Group: primitives

The library's own icon set: solid 24-grid drawings whose parts move on springs.

Mount `<IconMotion />` once near the root. It plays an icon when its button, link, tab, option or menu item is hovered, pressed or focused.

```tsx
import { ClockIcon, IconMotion, PlusIcon } from '@zyncat/ui/icon';

<IconMotion />
<button>
  <PlusIcon size={16} /> New post
</button>
<ClockIcon weight="regular" alt="Scheduled" />
```

Color is `currentColor` and size is `1em` unless set. `lifted` holds the picked pose.

`drawIcon(name, drawing)` makes an icon from your own parts. `drawStates(name, drawing)` makes one that turns between named states.

`IconGlyphs` is a context provider that replaces the icons drawn inside library components. Its value is a full `IconGlyphSet`, one icon per name.
