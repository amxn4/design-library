'use client';

// IconButton: the icon-only button, 28 px with a 14 px icon centred in it, named by its `aria-label` alone. Three axes:
// `variant` outline (a surface fill on a hairline ring), ghost (no fill until hover), primary (the accent fill) or
// overlay (a media player's quiet button); `shape` pill, rounded (8 px corners), or pill-start / pill-end (the two
// halves of a split pill); `size` xs (20 px), sm (24 px), md (28 px) or lg (32 px). Each ghost size has its own hover
// wash and open look, so those are written per combination (`compoundVariants`). The pack draws outlines, so an icon's
// colour is its stroke. Every hover class is `not-disabled:`, so no wash, ring or colour shows through the dimming;
// where a combination draws an open, a dark or a focus look on the same property, its hover class names that state too,
// so that look keeps winning on hover.
// The 24 px filled pill (`variant` outline at `size` sm) has its own ring (a theme shadow), wash, dark fill and
// disabled fade (0.6), written on its own row so the 28 px button keeps every class it has. The accent-filled 24 px
// button (`variant` primary, a composer's send) uses the theme's primary fill and text colour, a soft shadow, and a 6
// px larger hit area drawn by a pseudo-element.
// The 32 px round ghost (`size` lg) is a row's trailing more-actions button in list groups and settings rows, shown
// when the row is hovered or focused: 13 px type in an inline box, a paler wash and a darker colour on hover and while
// open, its own grey icon colour; its icon is the pack's dots, at the 16 px box its size gives it.
// `size` xs (20 px) on the ghost pill is a list group's disclosure caret: no border, 2 px padding all round, the page's
// text colour and the 16 px regular type it inherits, an 8 px hit area, no wash; its caret is the pack's play drawn
// solid, pale at rest, darker on hover, and turned a quarter while its group is open. `size` xs on the rounded ghost is
// an editor block's drag handle: a 4 px corner, a grey wash and an accent press, 13 px type, its dots turned upright.
// `shape` pill-end on the outline value is the trailing half of a split pill: square at its start, round at its end,
// the surface fill and wash, the pair's hairline border on its outer sides only, its own colours and its fade (0.6);
// `shape` pill-start is the leading half, mirrored.
// `variant` overlay is a media player's quiet button: no fill, the translucent white text colour the player's dark
// surface carries (the surface is its container's), a faint white wash on hover, press and keyboard focus, its 15 px
// type, and its colour faded to a quarter when disabled; the same in dark, where the player keeps its surface. A few
// pack icons are drawn at a set stroke weight (`GLYPH_WEIGHT`).
// Its name shows in the theme's Tooltip (lib/name-tip.ts), above it unless there is no room: under a mouse after the
// tooltip's delay, at once on a keyboard focus; never on touch, while disabled, while the menu it opens is open, or
// when it shows words of its own. `tooltip` gives other words or turns it off, `tooltipKeys` adds a shortcut's keys
// (the theme's ShortcutKey caps, 4 px apart).
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react';
import { atRest, BUSY_MARKS, buttonHandlers, withWords } from '@/lib/goop/trail/button-kit';
import { ThemeGlyph as Glyph, type IconName } from '@/lib/goop/trail/glyph';
import { useNameTip } from '@/lib/goop/trail/name-tip';
import { TOUCH_HIT } from '@/lib/goop/trail/touch-kit';
import { cn } from '@/lib/goop/trail/utils';
import { ShortcutKey } from '@/components/ui/goop/trail/shortcut-key';
import { Spinner } from '@/components/ui/goop/trail/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/goop/trail/tooltip';

/** The button's classes by variant, shape and size, for a caller that draws its own button. */
export const iconButtonVariants = cva(
  [
    // `group/icon-button`: a named group for its own icon and for icons other components draw inside it (a list group's
    // caret, a sidebar section's and a tab row's action). Never a bare `group`: a bare `group-*` would also answer a
    // card or row of yours around the button.
    'group/icon-button items-center justify-center shrink-0 relative px-0.5 border-half border-transparent select-none whitespace-nowrap text-center align-top transition-[border,background-color,color,opacity] motion-enter',
    // It hugs what it holds wherever it is placed: a flex column, grid cell or card never stretches it (a full-width
    // one is the caller's `w-full`, which wins the merge), and it never grows past its box.
    'w-fit max-w-full',
    // On a touch screen its box stays as drawn and a tap area of the touch size centres on it (lib/touch-kit.ts),
    // over any narrower hit area a cell draws below.
    TOUCH_HIT,
    // The type set on the button itself (it holds no words unless given some): its weight here, its size and line
    // height by the button's size (below: the line height comes after the size's type step, which would otherwise drop
    // it when the classes are merged).
    'font-medium',
    'hover:motion-press',
    'active:motion-press',
    'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-ring',
  ].join(' '),
  {
    variants: {
      variant: {
        // The surface fill and its wash on hover, and a ring drawn by a pseudo-element's shadow that darkens on hover
        // (each size's own ring below).
        outline: [
          'bg-background bg-clip-padding text-secondary-foreground',
          'after:absolute after:pointer-events-none after:select-none after:inset-0',
          'hover:not-disabled:tinted-background' /* The hover token, #f5f5f5. */,
          'active:not-disabled:tinted-background' /* as its hover */,
        ].join(' '),
        // No fill at rest; the darker text colour on hover and the wash are each size's own (below).
        ghost: 'text-secondary-foreground',
        // The theme's primary fill and ink, a soft drop under it, and a hit area 4 px past the button a pseudo-element
        // draws (at most half the gap to a neighbour, so the control under the pointer is the one that reacts; on a
        // touch screen the touch kit's square instead); under the pointer and pressed the theme's hover accent
        // (`primary-hover`, one step darker in both modes).
        primary: [
          'bg-primary text-primary-foreground shadow-xs',
          'before:absolute before:-inset-1',
          'hover:not-disabled:bg-primary-hover active:not-disabled:bg-primary-hover',
          'focus-visible:outline-offset-2',
        ].join(' '),
        // No fill; the translucent white text colour, blended over the dark surface under it; a faint white wash on
        // hover, press and keyboard focus (no theme colour matches it); disabled, the colour at a quarter.
        overlay: [
          'text-on-fill/75 mix-blend-plus-lighter',
          'hover:not-disabled:bg-tint-on-fill',
          'active:not-disabled:bg-tint-on-fill',
          'focus-visible:bg-tint-on-fill',
          'disabled:text-on-fill/24',
        ].join(' '),
      },
      shape: {
        pill: 'rounded-pill',
        rounded: 'rounded-lg',
        // a split pill's trailing half: its start meets the leading half square, its end is round
        'pill-end': 'rounded-e-pill',
        // Its leading half, the mirror: round at its start, square where it meets the trailing half.
        'pill-start': 'rounded-s-pill',
      },
      // Each size's box, its display and the type size set on it: 12 px on the 24 and 28 px buttons, 13 px on the 32 px
      // ghost, which is an inline box where they are block ones. The 20 px box's type comes from its look (below).
      size: {
        xs: 'flex size-5',
        sm: 'flex h-control-xs min-w-control-xs text-sm leading-auto',
        md: 'flex h-control-sm min-w-control-sm text-sm leading-auto',
        lg: 'inline-flex h-control-md min-w-control-md text-base leading-auto',
      },
    },
    compoundVariants: [
      // The 28 px filled pill's ring, at rest, on hover and on press (the 32 and 20 px filled buttons use it too). The
      // split pill's half has none of its own.
      {
        variant: 'outline',
        shape: ['pill', 'rounded'],
        size: ['md', 'lg', 'xs'],
        class: [
          'after:ring-half after:ring-hairline after:shadow-xs',
          // the darker ring in light alone: dark keeps its own ring under the pointer
          'hover:not-disabled:not-dark:after:ring-half hover:not-disabled:not-dark:after:ring-hairline-strong hover:not-disabled:not-dark:after:shadow-xs',
          'active:not-disabled:not-dark:after:ring-half active:not-disabled:not-dark:after:ring-hairline-strong active:not-disabled:not-dark:after:shadow-xs',
        ].join(' '),
      },
      // The 24 px filled pill's own: the theme's ring, a darker fill in dark with its own ring and wash, and its fade
      // when disabled (its text colour dims too). Its light wash is the theme's hover background (background-hover), as
      // on the 28 px pill above.
      {
        variant: 'outline',
        size: 'sm',
        class: [
          'after:ring-half after:ring-hairline after:shadow-xs',
          // the darker ring in light alone: dark draws its own under the pointer (below)
          'hover:not-disabled:not-dark:after:ring-half hover:not-disabled:not-dark:after:ring-hairline-strong hover:not-disabled:not-dark:after:shadow-xs',
          'active:not-disabled:not-dark:after:ring-half active:not-disabled:not-dark:after:ring-hairline-strong active:not-disabled:not-dark:after:shadow-xs',
          'disabled:opacity-disabled-soft disabled:text-muted-foreground',
          'dark:bg-accent-strong',
          'dark:hover:not-disabled:tinted-accent-strong',
          'dark:active:not-disabled:tinted-accent-strong',
        ].join(' '),
      },
      // Disabled: the theme's disabled opacity (the 20 px rounded ghost and the split pill's half use their own,
      // below).
      {
        variant: 'outline',
        shape: ['pill', 'rounded'],
        size: ['md', 'lg', 'xs'],
        class: 'disabled:opacity-disabled',
      },
      { variant: 'primary', class: 'disabled:opacity-disabled' },
      { variant: 'ghost', size: ['md', 'sm', 'lg'], class: 'disabled:opacity-disabled' },
      { variant: 'ghost', shape: ['pill', 'pill-end'], size: 'xs', class: 'disabled:opacity-disabled' },
      // The outline value's ring follows the corner.
      { variant: 'outline', shape: 'pill', class: 'after:rounded-pill' },
      { variant: 'outline', shape: 'rounded', class: 'after:rounded-lg' },
      { variant: 'outline', shape: 'pill-end', class: 'after:rounded-e-pill' },
      { variant: 'outline', shape: 'pill-start', class: 'after:rounded-s-pill' },
      // Ghost, pill, 28 px: a grey wash under the pointer; open, the menu it opened keeps it washed and darkened.
      {
        variant: 'ghost',
        shape: 'pill',
        size: 'md',
        class: [
          // The outline follows the ink under the pointer; in dark it is the ring's own colour (the base layer would
          // leave it a half-strength ring), and so it is under the keyboard's ring and in dark. The open look keeps its
          // wash and ink under the pointer.
          'hover:not-disabled:not-focus-visible:not-dark:outline-foreground',
          'active:not-disabled:not-focus-visible:not-dark:outline-foreground',
          'hover:not-disabled:not-data-[state=open]:bg-muted hover:not-disabled:not-data-[state=open]:text-accent-foreground',
          'active:not-disabled:not-data-[state=open]:bg-muted active:not-disabled:not-data-[state=open]:text-accent-foreground',
          'dark:outline-ring',
          'data-[state=open]:bg-tint data-[state=open]:text-foreground',
          'dark:hover:not-disabled:bg-accent-strong',
          'dark:active:not-disabled:bg-accent-strong',
        ].join(' '),
      },
      // Ghost, rounded: a translucent wash under the pointer (no theme colour is it yet); the 20 px one's is its own.
      {
        variant: 'ghost',
        shape: 'rounded',
        size: ['md', 'sm', 'lg'],
        class: [
          'hover:not-disabled:not-focus-visible:not-dark:outline-accent-foreground',
          'hover:not-disabled:bg-tint',
          'active:not-disabled:not-focus-visible:not-dark:outline-accent-foreground',
          'active:not-disabled:bg-tint',
          'hover:not-disabled:text-accent-foreground active:not-disabled:text-accent-foreground',
          'dark:outline-ring',
        ].join(' '),
      },
      // Ghost, pill, 24 px: a paler wash (the opaque background-hover, LIGHTER than the grey strip it usually sits on; in
      // dark the darker border grey); pressed, a step past it: that wash under the theme's strong tint, as the
      // destructive button and the reply row press; open (what it opened sits beside it), it fades and ignores the
      // pointer. The base's classes are kept for the wash's whole state set: the transparent tint would darken the grey
      // background the wash must stay lighter than.
      {
        variant: 'ghost',
        shape: 'pill',
        size: 'sm',
        class: [
          'hover:not-disabled:bg-background-hover hover:not-disabled:text-accent-foreground',
          'active:not-disabled:tinted-strong-background-hover active:not-disabled:text-accent-foreground',
          'dark:hover:not-disabled:bg-border dark:active:not-disabled:tinted-strong-border',
          'data-[state=open]:opacity-disabled-soft data-[state=open]:pointer-events-none',
        ].join(' '),
      },
      // Ghost, pill, 32 px: a paler wash (the opaque background-hover; in dark, the token's own) and a darker text colour on
      // hover and while open; the open look keeps winning on hover, as the 28 px ghost's does. The base's classes are
      // kept for the whole state set, as on the 24 px one.
      {
        variant: 'ghost',
        shape: 'pill',
        size: 'lg',
        class: [
          'hover:not-disabled:not-data-[state=open]:bg-background-hover hover:not-disabled:not-data-[state=open]:text-foreground',
          'active:not-disabled:not-data-[state=open]:bg-background-hover active:not-disabled:not-data-[state=open]:text-foreground',
          'data-[state=open]:bg-background-hover data-[state=open]:text-foreground',
        ].join(' '),
      },
      // Ghost, pill, 20 px, the disclosure caret: no border and 2 px padding all round, the page's text colour and the
      // type it inherits (16 px regular on a 24 px line), a hit area 4 px past the box (so it never reaches over the
      // row's words beside it); hover changes only its icon.
      {
        variant: 'ghost',
        shape: 'pill',
        size: 'xs',
        class: 'py-0.5 border-0 text-foreground text-2xl font-normal before:absolute before:-inset-1',
      },
      // Ghost, rounded, 20 px, the block handle: a 4 px corner, 13 px medium type, its hit area, a grey wash on hover
      // and the accent's on press, its own fade.
      {
        variant: 'ghost',
        shape: 'rounded',
        size: 'xs',
        class: [
          'rounded-sm min-w-5 text-base leading-auto before:absolute before:-start-1 before:-end-2 before:-inset-y-1',
          'hover:not-disabled:bg-border hover:not-disabled:text-foreground',
          'active:not-disabled:bg-accent active:not-disabled:text-accent-foreground',
          'disabled:opacity-disabled-soft',
        ].join(' '),
      },
      // Filled, pill-end, the split pill's trailing half, and pill-start, its leading half: 28 px square with a 24 px
      // minimum, no border of its own, its own grey text colour (darker on hover), a hit area past its round end, a
      // darker wash in dark, its own fade; the fill and the light wash are the outline value's. Each half's padding and
      // hit area sit at its own round end (below). The pair's half-pixel hairline border on the three outer sides is
      // drawn by each half's pseudo-element on those sides, none where the halves meet, so a half drawn alone or beside
      // its other half shows the pill's border without moving its box; in light it also wears the whole pill's soft
      // shadow (dark has none).
      {
        variant: 'outline',
        shape: 'pill-end',
        class: [
          'ps-0 pe-0.5 before:start-0 before:-end-1',
          'after:border-y-half after:border-e-half after:border-hairline not-dark:after:shadow-xs',
        ].join(' '),
      },
      {
        variant: 'outline',
        shape: 'pill-start',
        class: [
          'ps-0.5 pe-0 before:-start-1 before:end-0',
          'after:border-y-half after:border-s-half after:border-hairline not-dark:after:shadow-xs',
        ].join(' '),
      },
      {
        variant: 'outline',
        shape: ['pill-start', 'pill-end'],
        class: [
          'w-control-sm min-w-6 border-0 text-muted-foreground before:absolute before:-inset-y-1',
          'hover:not-disabled:text-secondary-foreground active:not-disabled:text-secondary-foreground',
          'disabled:opacity-disabled-soft',
          'dark:hover:not-disabled:bg-accent-strong dark:active:not-disabled:bg-accent-strong',
        ].join(' '),
      },
      // The media button: no padding and no border, and its own type (15 px at weight 450 on a 24 px line, its words
      // free to wrap), after the size's and the base's it replaces.
      {
        variant: 'overlay',
        class: 'px-0 border-0 text-xl leading-relaxed font-book whitespace-pre-wrap wrap-break-word',
      },
    ],
    defaultVariants: { variant: 'outline', shape: 'pill', size: 'md' },
  },
);

/**
 * The icon's colour by variant, shape and size. The pack draws outlines, so the colour is its stroke and also its fill,
 * which only a FILLED drawing paints (the fill pack's, a filled icon, a `filled` caret): an outline drawing keeps its
 * fill at none, so the fill class changes no outline icon, and a filled one takes the button's colour without its
 * caller's help.
 */
const iconButtonIconVariants = cva(
  [
    'shrink-0 overflow-hidden',
    'group-hover/icon-button:motion-press',
    'group-active/icon-button:motion-press',
    'group-focus-visible/icon-button:motion-press',
  ].join(' '),
  {
    variants: {
      variant: {
        outline: 'transition-[stroke] motion-enter',
        // The ghost's colour on hover is each size's own (below).
        ghost: '',
        // the primary fill's own ink, the same under the pointer and in dark
        primary: 'stroke-primary-foreground fill-primary-foreground',
        // the media button's white, the same under the pointer and in dark, faded as ONE drawing — three quarters at rest,
        // a quarter disabled — so its stroke and its fill never overlap into a brighter rim
        overlay: 'stroke-on-fill fill-on-fill opacity-75 group-disabled/icon-button:opacity-25',
      },
      shape: { pill: '', rounded: '', 'pill-end': '', 'pill-start': '' },
      // the glyph's box: 14 px, 16 px on the 32 and 20 px buttons
      size: { xs: 'size-4', sm: 'size-3.5', md: 'size-3.5', lg: 'size-4' },
    },
    compoundVariants: [
      // the surface and ghost ink by corner (the 32 and 20 px ghosts' and the split half's are their own, below)
      {
        variant: ['outline', 'ghost'],
        shape: 'pill',
        size: ['md', 'sm'],
        class: 'stroke-muted-foreground fill-muted-foreground',
      },
      { variant: 'outline', shape: 'pill', size: ['lg', 'xs'], class: 'stroke-muted-foreground fill-muted-foreground' },
      { variant: 'outline', shape: 'rounded', class: 'stroke-muted-foreground fill-muted-foreground' },
      {
        variant: 'ghost',
        shape: 'rounded',
        size: ['md', 'sm', 'lg'],
        class: 'stroke-muted-foreground fill-muted-foreground',
      },
      {
        variant: 'outline',
        shape: ['pill', 'rounded'],
        size: ['md', 'lg', 'xs'],
        class: [
          // darker in light alone: dark keeps its own ink under the pointer
          'group-hover/icon-button:group-not-disabled/icon-button:not-dark:stroke-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:not-dark:stroke-foreground',
          'group-hover/icon-button:group-not-disabled/icon-button:not-dark:fill-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:not-dark:fill-foreground',
          'dark:stroke-muted-foreground dark:fill-muted-foreground',
        ].join(' '),
      },
      {
        variant: 'outline',
        size: 'sm',
        class: [
          // The 24 px pill's icon darkens on hover in light and in dark alike (the token's own dark value); its pencil
          // is a filled drawing, so the fill paints its solid point as the stroke paints its body.
          'fill-muted-foreground',
          'group-hover/icon-button:group-not-disabled/icon-button:stroke-accent-foreground',
          'group-hover/icon-button:group-not-disabled/icon-button:fill-accent-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:stroke-accent-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:fill-accent-foreground',
        ].join(' '),
      },
      {
        variant: 'ghost',
        shape: 'pill',
        size: 'md',
        class: [
          // under the pointer, in light and closed alone: the open ink and the dark ink keep their own look under it
          'group-hover/icon-button:group-not-disabled/icon-button:group-not-data-[state=open]/icon-button:not-dark:stroke-accent-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:group-not-data-[state=open]/icon-button:not-dark:stroke-accent-foreground',
          'group-hover/icon-button:group-not-disabled/icon-button:group-not-data-[state=open]/icon-button:not-dark:fill-accent-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:group-not-data-[state=open]/icon-button:not-dark:fill-accent-foreground',
          'group-data-[state=open]/icon-button:stroke-foreground group-data-[state=open]/icon-button:fill-foreground',
          'dark:stroke-muted-foreground dark:fill-muted-foreground',
        ].join(' '),
      },
      {
        variant: 'ghost',
        shape: 'rounded',
        size: ['md', 'sm', 'lg'],
        class: [
          'group-hover/icon-button:group-not-disabled/icon-button:stroke-accent-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:stroke-accent-foreground',
          'group-hover/icon-button:group-not-disabled/icon-button:fill-accent-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:fill-accent-foreground',
        ].join(' '),
      },
      {
        variant: 'ghost',
        shape: 'pill',
        size: 'sm',
        class: [
          'transition-[stroke] motion-enter',
          'group-hover/icon-button:group-not-disabled/icon-button:stroke-accent-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:stroke-accent-foreground',
          'group-hover/icon-button:group-not-disabled/icon-button:fill-accent-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:fill-accent-foreground',
        ].join(' '),
      },
      {
        variant: 'ghost',
        shape: 'pill',
        size: 'lg',
        class: [
          // A grey icon at rest, darker on hover and while open; on hover the open and the dark colour keep their own
          // look.
          'stroke-icon-accent fill-icon-accent transition-[stroke] motion-enter',
          'group-hover/icon-button:group-not-disabled/icon-button:group-not-data-[state=open]/icon-button:not-dark:stroke-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:group-not-data-[state=open]/icon-button:not-dark:stroke-foreground',
          'group-hover/icon-button:group-not-disabled/icon-button:group-not-data-[state=open]/icon-button:not-dark:fill-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:group-not-data-[state=open]/icon-button:not-dark:fill-foreground',
          'group-data-[state=open]/icon-button:stroke-foreground group-data-[state=open]/icon-button:fill-foreground',
          // Dark: the theme’s icon grey (icon-accent), so icon greys reach at least 3:1 in dark; written for dark so it keeps the open
          // colour's place.
          'dark:stroke-icon-accent dark:fill-icon-accent',
        ].join(' '),
      },
      {
        variant: 'ghost',
        shape: 'pill',
        size: 'xs',
        class: [
          // The disclosure caret: a solid drawing (the caller's `filled`), pale at rest (the pale accent, a lavender grey,
          // a deep slate in dark), darker on hover whatever its group's state; turned a quarter while open, about its ink
          // (the caller's `turns`).
          'stroke-hue-blue-pale fill-hue-blue-pale',
          'transition-[rotate] motion-enter group-data-[state=open]/icon-button:rotate-90',
          'group-hover/icon-button:group-not-disabled/icon-button:stroke-secondary-foreground group-hover/icon-button:group-not-disabled/icon-button:fill-secondary-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:stroke-secondary-foreground group-active/icon-button:group-not-disabled/icon-button:fill-secondary-foreground',
        ].join(' '),
      },
      {
        variant: 'ghost',
        shape: 'rounded',
        size: 'xs',
        class: [
          // The block handle: its dots turned upright, darker on hover, the accent's on press.
          'rotate-90 stroke-muted-foreground fill-muted-foreground transition-[stroke] motion-enter',
          'group-hover/icon-button:group-not-disabled/icon-button:stroke-foreground group-hover/icon-button:group-not-disabled/icon-button:fill-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:stroke-accent-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:fill-accent-foreground',
        ].join(' '),
      },
      {
        variant: 'outline',
        shape: ['pill-start', 'pill-end'],
        class: [
          // The split halves: their grey icon, the secondary text colour on hover in light and dark alike.
          'stroke-muted-foreground fill-muted-foreground',
          'group-hover/icon-button:group-not-disabled/icon-button:stroke-secondary-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:stroke-secondary-foreground',
          'group-hover/icon-button:group-not-disabled/icon-button:fill-secondary-foreground',
          'group-active/icon-button:group-not-disabled/icon-button:fill-secondary-foreground',
        ].join(' '),
      },
    ],
    defaultVariants: { variant: 'outline', shape: 'pill', size: 'md' },
  },
);

/**
 * Given words beside (or instead of) its icon, the button pads for words: the Button's inline padding at the same
 * height and corner (8 px nearer the edge before a leading icon, as the Button's), the icon 6 px off the words, never
 * the 2 px of the icon frame; as wide as what it holds (the 20 px box and the split halves' fixed 28 px too). The media
 * button keeps its own (its words wrap).
 */
const WORDED_PILL = {
  xs: 'w-fit px-2 gap-1.5',
  sm: 'w-fit px-2 gap-1.5',
  md: 'w-fit px-2.5 has-[>[data-slot=icon-button-icon]]:ps-2 gap-1.5',
  lg: 'w-fit px-3 has-[>[data-slot=icon-button-icon]]:ps-2.5 gap-1.5',
} as const;
const WORDED_ROUNDED = 'w-fit px-3 has-[>[data-slot=icon-button-icon]]:ps-2.5 gap-1.5';
const wordedClasses = (cell: IconButtonCell) =>
  cell.shape === 'rounded' ? WORDED_ROUNDED : cell.shape === 'pill' ? WORDED_PILL[cell.size] : WORDED_PILL.md;

/** The words of a single-line control: on one line, free to shrink inside the button, cut with an ellipsis. */
const WORDS = 'min-w-0 overflow-hidden text-ellipsis whitespace-nowrap [&_br]:hidden';

/** Whether children hold words: a run of text, or a plain element (a `span`); an icon part is none. */
const holdsWords = (children: ReactNode): boolean =>
  Children.toArray(children).some((child) =>
    typeof child === 'string' || typeof child === 'number'
      ? String(child).trim() !== ''
      : isValidElement(child) && typeof child.type === 'string',
  );

/** One combination of the button's three axes, every axis resolved. */
type IconButtonCell = {
  variant: 'outline' | 'ghost' | 'primary' | 'overlay';
  shape: 'pill' | 'rounded' | 'pill-end' | 'pill-start';
  size: 'xs' | 'sm' | 'md' | 'lg';
};

/**
 * The stroke a few icons are drawn at, in CSS px: the 24 px quiet pill's plus (between the pack's light 1.04 px and a
 * heavier 1.25 px), the disclosure caret and the media button's play (a heavier stroke rounds a solid triangle's
 * corners). The icon keeps its ink box's larger side; a caller's own stroke wins. The accent button's up arrow uses the
 * pack's own stroke.
 */
const GLYPH_WEIGHT: Readonly<Record<string, number>> = {
  'ghost pill sm': 1.15,
  'ghost pill xs': 1.25,
  'overlay pill md': 2,
};

/** A shortcut's keys after the tooltip's words, 4 px apart. */
const TIP_KEYS = 'flex items-center gap-1';

/** The button's axes, passed to its icon so a caller writes them once. */
const IconButtonContext = createContext<IconButtonCell>({ variant: 'outline', shape: 'pill', size: 'md' });

/**
 * A busy icon button's classes: its icon stays laid out but unseen (the button keeps its box), the spinner shows in
 * its place, and the busy cursor stands in for the hand. With `asChild` the child keeps its icon.
 */
const BUSY = 'cursor-progress [&>:not([data-slot=icon-button-spinner])]:opacity-0';
const BUSY_CHILD = 'cursor-progress';

/** The spinner's size by the button's: the icon's own box, 14 px, or 16 px on the 32 and 20 px buttons. */
const SPINNER_SIZE = { xs: 'md', sm: 'sm', md: 'sm', lg: 'md' } as const;

/**
 * A button whose only visible label is one icon, for toolbars, rows and headers; it still takes a spoken name, and with
 * words use Button.
 * A button whose only visible label is one icon: `variant="outline"` (the default: the surface fill on its ring) for a
 * toolbar's standing action, `variant="ghost"` for a quieter one, `variant="primary"` (the accent fill) for the one
 * action a form sends; `shape="rounded"` for the 8 px corner; `size="sm"` for the 24 px button, `size="lg"` for the 32
 * px quiet one a list row or a settings row ends with (its more-actions button). `size="xs"` is the 20 px quiet button:
 * round, a group's disclosure toggle (Radix's `data-state="open"` turns its icon a quarter), or with `shape="rounded"`
 * (a 4 px corner) a block's drag handle. `shape="pill-end"` on the outline value is the trailing half of a split pill,
 * square where it meets the leading half, `shape="pill-start"` its leading half; each draws the pill's hairline border
 * on its outer sides, so the two side by side read as one pill. `variant="overlay"` is a media player's quiet button,
 * on the player's dark surface (the caller's). On a touch screen it keeps its box and takes a 44 px tap area by itself
 * (no prop). Holds an `IconButtonIcon`. `aria-label` is required: the icon gives it
 * no name. `loading` while its action runs: the Spinner takes the icon's place in the same box, the button keeps its
 * fill and the keyboard focus, and takes no press until `loading` is false (`aria-busy`, `aria-disabled`; its name
 * gains `loadingLabel`, default "Loading").
 * That name shows as a tooltip under the mouse (after a short delay) and on a keyboard focus (at once), never on
 * touch, above the button unless there is no room: `tooltip="Other words"` shows other words,
 * `tooltipKeys={['⌘', 'K']}` adds a shortcut's keys after them, `tooltip={false}` shows none (for another side, wrap
 * it in your own Tooltip). A screen reader hears the name once.
 * @compose
 * The default look is `outline` (a ring); the filled accent one is `variant="primary"`, the quiet one most rows and
 * toolbars use `variant="ghost"`.
 */
export function IconButton({
  className,
  variant,
  shape,
  size,
  asChild = false,
  onPointerEnter,
  tooltip,
  tooltipKeys,
  loading = false,
  loadingLabel = 'Loading',
  onClick,
  onKeyDown,
  ...props
}: ComponentProps<'button'> &
  VariantProps<typeof iconButtonVariants> & {
    /** The button's name: a glyph-only control has no words to be named by. */
    'aria-label': string;
    /** Render the button's look on the one child element instead of a `button` (a link, a menu's trigger). */
    asChild?: boolean;
    /**
     * The tooltip: the button's `aria-label` when left out; other words; `false` for none. A button that shows words of
     * its own shows none.
     */
    tooltip?: string | false;
    /** A shortcut's keys after the tooltip's words (`['⌘', 'K']`). */
    tooltipKeys?: readonly string[];
    /**
     * The button's action is running: the spinner in the icon's place, and no press reaches `onClick`; it keeps the
     * focus.
     */
    loading?: boolean;
    /** What a reader hears after the button's name while `loading`. */
    loadingLabel?: string;
  }) {
  const cell: IconButtonCell = { variant: variant ?? 'outline', shape: shape ?? 'pill', size: size ?? 'md' };
  // given words (with asChild, inside the one child), it pads for them and cuts them in its box
  const held =
    asChild && isValidElement(props.children)
      ? (props.children as ReactElement<{ children?: ReactNode }>).props.children
      : props.children;
  const worded = cell.variant !== 'overlay' && holdsWords(held);
  const drawn = cn(iconButtonVariants(cell), worded && wordedClasses(cell), className);
  const classes = loading ? atRest(cn(drawn, asChild ? BUSY_CHILD : BUSY)) : drawn;
  // Busy: a press (the pointer's, a key's) is stopped before the caller's handler (lib/button-kit.tsx).
  const on = buttonHandlers(loading, { onPointerEnter, onClick, onKeyDown });
  const busy = loading ? { ...BUSY_MARKS, 'aria-label': `${props['aria-label']}, ${loadingLabel}` } : {};
  const tip = useNameTip({
    name: props['aria-label'],
    words: tooltip === false ? undefined : tooltip,
    keys: tooltipKeys,
    off: tooltip === false || holdsWords(held),
  });
  const button = asChild ? (
    <Slot.Root data-slot="icon-button" className={classes} {...on} {...props} {...busy} />
  ) : (
    <button data-slot="icon-button" type="button" className={classes} {...on} {...props} {...busy}>
      {worded ? withWords(props.children, WORDS) : props.children}
      {loading ? (
        <span data-slot="icon-button-spinner" className="absolute inset-0 flex items-center justify-center">
          <Spinner size={SPINNER_SIZE[cell.size]} aria-hidden="true" className="me-0" />
        </span>
      ) : null}
    </button>
  );
  return (
    <IconButtonContext.Provider value={cell}>
      {tooltip === false || !tip.drawn ? (
        button
      ) : (
        <Tooltip>
          {/* the tooltip's state is not written on the button: a caller's (a menu's trigger) still is */}
          <TooltipTrigger {...{ asChild: true }} data-state={undefined} {...tip.trigger}>
            {button}
          </TooltipTrigger>
          <TooltipContent {...tip.content}>
            {tip.words}
            {tooltipKeys?.length ? (
              <span className={TIP_KEYS}>
                {tooltipKeys.map((key) => (
                  <ShortcutKey key={key}>{key}</ShortcutKey>
                ))}
              </span>
            ) : null}
          </TooltipContent>
        </Tooltip>
      )}
    </IconButtonContext.Provider>
  );
}

/** The props `IconButton` takes, by name. */
export type IconButtonProps = ComponentProps<typeof IconButton>;

/**
 * A preview attribute JSX accepts but no exported type names, so your editor never offers it; read here and kept off
 * the page. `data-neutral`: the slot of a mark the theme never draws (an integration's own logo): the named icon drawn
 * as the theme's neutral stand-in.
 */
type Specimen = { 'data-neutral'?: boolean };

/**
 * The single icon inside an IconButton; name the button with aria-label, not the icon.
 *
 * The pack's icon by its own name in a 14 px box. Decorative: the button carries the name.
 */
export function IconButtonIcon({
  className,
  icon,
  box,
  ink,
  ...rest
}: Omit<ComponentProps<typeof Glyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** A pack icon name. */
  icon: IconName;
  /**
   * The glyph's box in CSS px, `{ w, h }`: 14 by 14 (16 by 16 on the 32 and 20 px buttons) unless given.
   */
  box?: { w: number; h: number };
  /** The icon's ink box inside its glyph box. A sizing detail, @internal. */
  ink?: ComponentProps<typeof Glyph>['ink'];
  /** Paint an outline icon's shapes solid (the disclosure caret's play). A sizing detail, @internal. */
  filled?: boolean;
  /** Turn the icon about its own ink with its disclosure (the caret). A sizing detail, @internal. */
  turns?: boolean;
}) {
  const { 'data-neutral': neutral = false, ...props } = rest as typeof rest & Specimen;
  const cell = useContext(IconButtonContext);
  const side = cell.size === 'lg' || cell.size === 'xs' || cell.variant === 'overlay' ? 16 : 14;
  const weight = GLYPH_WEIGHT[`${cell.variant} ${cell.shape} ${cell.size}`];
  const drawn = weight !== undefined && typeof ink === 'object' && ink.strokeWidth === undefined;
  return (
    <Glyph
      data-slot="icon-button-icon"
      aria-hidden="true"
      // a name left out in plain JS (the types refuse it) still draws the ring
      icon={icon ?? 'circle'}
      neutral={neutral}
      box={box ?? { w: side, h: side }}
      {...(drawn ? { ink: { ...ink, strokeWidth: weight } } : ink !== undefined ? { ink } : {})}
      className={cn(iconButtonIconVariants(cell), className)}
      {...props}
    />
  );
}

/** The props `IconButtonIcon` takes, by name. */
export type IconButtonIconProps = ComponentProps<typeof IconButtonIcon>;
