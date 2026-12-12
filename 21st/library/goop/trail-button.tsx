'use client';

// Button: the labelled button (its words, an optional leading icon and an optional trailing run such as an icon or a
// key hint) on three axes. `variant`: primary (the accent fill, the default), outline (the surface fill on a 0.5 px ring
// drawn by a pseudo-element's shadow), ghost (no fill until hover), subtle (a property's trigger), link (words alone, no wash),
// nav (a sidebar's button row: full width, words from the start) or text (a bare word with no box of its own). `shape`: pill or rounded (8 px corners). `size`: sm 24 / md 28 / lg 32 / xl 48 px.
// Each ghost size has its own text colour, wash and weight, so those are written per combination (`compoundVariants`).
// An icon strokes in the words' colour (`currentColor`). A quiet pill's wash follows its words, not its size; the
// accent's leading icon is spaced by what it is (a pack icon, or a mark: an integration's own logo, which the neutral
// ring stands in for).
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { Children, type ComponentProps, createContext, isValidElement, useContext } from 'react';
import { atRest, BUSY_MARKS, buttonHandlers, withWords } from '@/lib/goop/trail/button-kit';
import { ThemeGlyph as Glyph, type IconName } from '@/lib/goop/trail/glyph';
import { TOUCH_BOX, TOUCH_HIT } from '@/lib/goop/trail/touch-kit';
import { cn, partType } from '@/lib/goop/trail/utils';
import { Spinner } from '@/components/ui/goop/trail/spinner';

/** The button's classes by variant, shape and size, for a caller that draws its own button. */
export const buttonVariants = cva(
  [
    // `group/button`: a named group for the button's own parts and for parts other components draw inside it (a
    // toolbar's, a table header's). Never a bare `group`: a bare `group-*` would also answer a card or row of yours
    // around the button.
    'group/button flex items-center justify-center shrink-0 relative border-half border-transparent select-none whitespace-nowrap text-center align-top transition-[border,background-color,color,opacity] motion-enter',
    // The button hugs its words wherever it is placed: a flex column, grid cell or card never stretches it (a
    // full-width button is the caller's `w-full`, which wins the merge), and it never grows past its box, where its
    // words cut with an ellipsis (below).
    'w-fit max-w-full',
    'hover:motion-press',
    'active:motion-press',
    // A menu's trigger keeps its pressed look while its menu shows (Radix marks it `aria-haspopup="menu"` and
    // `data-state="open"`): each look's pressed classes below have an open twin, so nothing moves and nothing new is
    // drawn, as on IconButton and MenuButton. A field that opens a calendar or a panel (a popover) keeps its rest look,
    // as the Select's field does.
    'aria-[haspopup=menu]:data-[state=open]:motion-press',
    'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-ring',
    // Disabled: the whole button fades. Every hover and press class below is `not-disabled:`, so no wash or text colour
    // shows through the fade.
    'disabled:opacity-disabled-soft',
  ].join(' '),
  {
    variants: {
      variant: {
        // The accent fill; under the pointer and pressed the theme's hover accent (`primary-hover`), one clear step
        // darker in light and dark; its ring sits 2 px off.
        primary: [
          'bg-primary text-primary-foreground shadow-xs',
          'hover:not-disabled:bg-primary-hover active:not-disabled:bg-primary-hover',
          'aria-[haspopup=menu]:data-[state=open]:bg-primary-hover',
          'focus-visible:outline-offset-2',
        ].join(' '),
        // The surface fill, and a ring drawn by a pseudo-element's shadow that darkens under the pointer.
        outline: [
          'bg-background bg-clip-padding text-secondary-foreground',
          'after:absolute after:pointer-events-none after:select-none after:inset-0',
          'after:ring-half after:ring-hairline after:shadow-xs',
          'hover:not-disabled:tinted-background' /* The hover token, #f5f5f5. */,
          'hover:not-disabled:after:ring-half hover:not-disabled:after:ring-hairline-strong hover:not-disabled:after:shadow-xs',
          'active:not-disabled:tinted-background' /* as its hover */,
          'active:not-disabled:after:ring-half active:not-disabled:after:ring-hairline-strong active:not-disabled:after:shadow-xs',
          'aria-[haspopup=menu]:data-[state=open]:tinted-background',
          'aria-[haspopup=menu]:data-[state=open]:after:ring-half',
          'aria-[haspopup=menu]:data-[state=open]:after:ring-hairline-strong',
          'aria-[haspopup=menu]:data-[state=open]:after:shadow-xs',
          'disabled:text-muted-foreground',
        ].join(' '),
        // No fill at rest; each size's text colour, wash and weight are its own (below).
        ghost: '',
        // A property's trigger (28 px): its words from the start, 13 px and grey in both modes (its label's and its
        // icon's, below), a grey wash on hover that leaves them grey, and a deeper one on press and on keyboard focus,
        // in dark as in light; open, the deeper one.
        subtle: [
          'justify-start text-start font-medium text-secondary-foreground',
          'hover:not-disabled:bg-tint',
          'active:not-disabled:bg-tint-strong',
          'aria-[haspopup=menu]:data-[state=open]:bg-tint-strong',
          'focus-visible:bg-tint-strong',
        ].join(' '),
        // Words alone (for example a section's add row): no fill and no wash; pale grey words that darken on hover (the
        // icon darker still, below), with their own type on their label (below). Use it for an action shown as words;
        // words that go to a page belong to Link.
        link: [
          'font-medium text-subtle-foreground',
          'hover:not-disabled:text-muted-foreground active:not-disabled:text-muted-foreground',
          'aria-[haspopup=menu]:data-[state=open]:text-muted-foreground',
        ].join(' '),
        // A sidebar's button row (for example "more" in the main sidebar): Link's small nav row as a button. Full
        // width, words from the start in grey, 1 px above and below, the neutral wash and the dark text colour on hover
        // and press, the focus ring inside its edge. Its corners, inset and type are set below, at every shape and
        // size. Use it for a row that acts in place (opens, shows more); a row that goes to a page is Link's nav row.
        // In dark the wash is the theme's hover layer (tint), as on Link's nav row: the accent sits too close to the
        // dark background to see.
        nav: [
          'w-full justify-start text-left my-px font-medium text-muted-foreground',
          'hover:not-disabled:bg-accent hover:not-disabled:text-accent-foreground dark:hover:not-disabled:bg-tint',
          'active:not-disabled:bg-accent active:not-disabled:text-accent-foreground dark:active:not-disabled:bg-tint',
          'aria-[haspopup=menu]:data-[state=open]:bg-accent aria-[haspopup=menu]:data-[state=open]:text-accent-foreground',
          'dark:aria-[haspopup=menu]:data-[state=open]:bg-tint',
          'focus-visible:-outline-offset-1',
        ].join(' '),
        // The bare word (for example a count in a count row): no fill and no wash at rest or on hover; grey words that
        // darken to the page's text colour on hover and press. Its box and type are set below, at every shape and size.
        // Use it for a bare word that acts (a count that opens its list); a bare word that goes to a page is Link's.
        text: [
          'text-muted-foreground hover:not-disabled:text-foreground active:not-disabled:text-foreground',
          'aria-[haspopup=menu]:data-[state=open]:text-foreground',
        ].join(' '),
      },
      shape: {
        pill: 'rounded-pill',
        rounded: 'rounded-lg',
      },
      // The height and the words' size (the padding goes with the corner, below); the 48 px button is at most 336 px
      // wide (as wide as its words, or its caller's `w-full` up to that).
      size: {
        sm: 'h-control-xs min-w-control-xs text-sm leading-auto',
        md: 'h-control-sm min-w-control-sm text-sm leading-auto',
        lg: 'h-control-md min-w-control-md text-base leading-auto',
        xl: 'h-12 min-w-8 max-w-84 text-base leading-auto',
      },
    },
    compoundVariants: [
      // On a touch screen (lib/touch-kit.ts): a button with a box of its own grows to the touch size, high and wide at
      // least (a short word, "Pay", is narrower), its words centred; words alone (a link, a bare word), which sit in a
      // line of text, keep their box and take the touch size's tap area.
      { variant: ['primary', 'outline', 'ghost', 'subtle', 'nav'], class: `${TOUCH_BOX} touch:min-w-control-touch` },
      { variant: ['link', 'text'], class: TOUCH_HIT },
      // The inline padding by corner and size, 2 px less on the side a leading glyph takes.
      { shape: 'pill', size: 'sm', class: 'px-2' },
      { shape: 'pill', size: 'md', class: 'px-2.5 has-[>[data-slot=button-icon]]:ps-2' },
      { shape: 'pill', size: ['lg', 'xl'], class: 'px-3 has-[>[data-slot=button-icon]]:ps-2.5' },
      { shape: 'rounded', class: 'px-3 has-[>[data-slot=button-icon]]:ps-2.5' },
      // The bare word is as wide as its words (no padding, no minimum width; a one-digit count is 8.4 px), 13 px at
      // weight 450 with tabular figures, at the size's height.
      {
        variant: 'text',
        class: 'min-w-0 px-0 has-[>[data-slot=button-icon]]:ps-0 text-base leading-auto font-book tabular-nums',
      },
      // The words' weight: 500, except where a ghost size uses 450.
      { variant: ['primary', 'outline'], class: 'font-medium' },
      // The property trigger's 13 px words at 28 px, 2 px nearer the edge before an icon than the quiet pill (its line
      // height restated after the size step, which sets one; no minimum width of its own).
      {
        variant: 'subtle',
        size: 'md',
        class: 'min-w-0 text-base leading-auto has-[>[data-slot=button-icon]]:ps-1.5',
      },
      // The accent's key hint stands 6 px off the words: the button's own gap.
      { variant: 'primary', size: 'md', class: 'has-[>[data-slot=button-end]]:gap-1.5' },
      // The 32 px accent's leading icon, by what it is. A pack icon leaves the inset whole (12 px; it stands 8 px off
      // the words, below). A mark (an integration's own, `data-mark`) sits 14 px in on both sides when alone, and 10 /
      // 12 px when a trailing run follows.
      {
        variant: 'primary',
        shape: 'pill',
        size: 'lg',
        class: [
          'has-[>[data-slot=button-icon]:not([data-mark])]:ps-3',
          'has-[>[data-slot=button-icon][data-mark]]:px-3.5',
          'has-[>[data-slot=button-icon][data-mark]]:has-[>[data-slot=button-end]]:ps-2.5',
          'has-[>[data-slot=button-icon][data-mark]]:has-[>[data-slot=button-end]]:pe-3',
        ].join(' '),
      },
      // The nav row at every shape and size: 8 px corners, 8 px in (an icon too) and 8 px from the end, 13 px words on
      // their normal line height. With a trailing run (a dismissible row) its words darken only to the secondary text
      // colour, and keyboard focus shows the wash and that colour too.
      {
        variant: 'nav',
        class: [
          'rounded-lg px-2 has-[>[data-slot=button-icon]]:ps-2 text-base leading-auto',
          'has-[>[data-slot=button-end]]:hover:not-disabled:text-secondary-foreground',
          'has-[>[data-slot=button-end]]:active:not-disabled:text-secondary-foreground',
          'has-[>[data-slot=button-end]]:aria-[haspopup=menu]:data-[state=open]:text-secondary-foreground',
          'has-[>[data-slot=button-end]]:focus-visible:bg-accent has-[>[data-slot=button-end]]:dark:focus-visible:bg-tint',
          'has-[>[data-slot=button-end]]:focus-visible:text-secondary-foreground',
        ].join(' '),
      },
      // The words-alone button at 28 px: 13 px words on their normal line height, 8 px in on both sides, the icon 4 px
      // off them by the button's gap, at least 24 px wide.
      { variant: 'link', size: 'md', class: 'min-w-6 min-h-control-sm px-2 gap-1 text-base leading-auto' },
      // The outline's ring follows the corner.
      { variant: 'outline', shape: 'pill', class: 'after:rounded-pill' },
      { variant: 'outline', shape: 'rounded', class: 'after:rounded-lg' },
      // Ghost, pill, 24 px: dark words, a grey wash on hover (the sort control's grey 450 words are its label's,
      // below); a trailing run takes 2 px of the padding on both sides. With a leading icon (an add button) 6 / 12 px
      // in and at least 28 px wide (its grey 500 words are its label's, below). The wash follows the words: with its
      // own dark words alone the 24 px pill washes as pale as the 32 px one, light and dark; grey words in a label keep
      // the grey wash.
      {
        variant: 'ghost',
        shape: 'pill',
        size: 'sm',
        class: [
          'font-medium text-secondary-foreground',
          'hover:not-disabled:tinted-background hover:not-disabled:text-foreground',
          'dark:hover:not-disabled:bg-tint-strong',
          'active:not-disabled:tinted-background active:not-disabled:text-foreground',
          'dark:active:not-disabled:bg-tint-strong',
          'aria-[haspopup=menu]:data-[state=open]:tinted-background aria-[haspopup=menu]:data-[state=open]:text-foreground',
          'dark:aria-[haspopup=menu]:data-[state=open]:bg-tint-strong',
          'has-[>[data-slot=button-label]]:hover:not-disabled:bg-muted',
          'has-[>[data-slot=button-label]]:active:not-disabled:bg-muted',
          'has-[>[data-slot=button-label]]:aria-[haspopup=menu]:data-[state=open]:bg-muted',
          'dark:has-[>[data-slot=button-label]]:hover:not-disabled:bg-background-hover',
          'dark:has-[>[data-slot=button-label]]:active:not-disabled:bg-background-hover',
          'dark:has-[>[data-slot=button-label]]:aria-[haspopup=menu]:data-[state=open]:bg-background-hover',
          'has-[>[data-slot=button-end]]:px-1.5',
          'has-[>[data-slot=button-icon]]:ps-1.5 has-[>[data-slot=button-icon]]:pe-3 has-[>[data-slot=button-icon]]:min-w-7',
        ].join(' '),
      },
      // Ghost, pill, 28 px: grey words that darken onto the same wash, in dark too onto the dark wash.
      {
        variant: 'ghost',
        shape: 'pill',
        size: 'md',
        class: [
          'font-medium text-muted-foreground',
          'hover:not-disabled:bg-tint hover:not-disabled:text-secondary-foreground',
          'active:not-disabled:bg-tint active:not-disabled:text-secondary-foreground',
          'aria-[haspopup=menu]:data-[state=open]:bg-tint',
          'aria-[haspopup=menu]:data-[state=open]:text-secondary-foreground',
        ].join(' '),
      },
      // Ghost, pill, 32 px and 48 px: dark words, a paler wash. In light, the faint tint over the page colour
      // (#f2f2f2); in dark, the strong tint (#2c2c2d over the page).
      {
        variant: 'ghost',
        shape: 'pill',
        size: ['lg', 'xl'],
        class: [
          'font-medium text-secondary-foreground',
          'hover:not-disabled:tinted-background hover:not-disabled:text-foreground',
          'dark:hover:not-disabled:bg-tint-strong',
          'active:not-disabled:tinted-background active:not-disabled:text-foreground',
          'dark:active:not-disabled:bg-tint-strong',
          'aria-[haspopup=menu]:data-[state=open]:tinted-background aria-[haspopup=menu]:data-[state=open]:text-foreground',
          'dark:aria-[haspopup=menu]:data-[state=open]:bg-tint-strong',
        ].join(' '),
      },
      // Ghost, rounded: the mid text colour, the accent wash (its 450 words are its label's, below).
      {
        variant: 'ghost',
        shape: 'rounded',
        class: [
          'font-medium text-muted-foreground',
          'hover:not-disabled:bg-accent hover:not-disabled:text-accent-foreground',
          'active:not-disabled:bg-accent active:not-disabled:text-accent-foreground',
          'aria-[haspopup=menu]:data-[state=open]:bg-accent',
          'aria-[haspopup=menu]:data-[state=open]:text-accent-foreground',
        ].join(' '),
      },
    ],
    defaultVariants: { variant: 'primary', shape: 'pill', size: 'md' },
  },
);

/**
 * The words of a single-line control — on one line, free to shrink below their length inside the button, cut with an
 * ellipsis where they would leave it. Bare words a caller writes straight in are held in a span of these classes
 * (`withWords`), a `ButtonLabel` carries them itself. They clip (no scroll box) half a pixel past their box: a hidden
 * overflow cut the anti-aliased edge of a word's last glyph, where the ellipsis cuts nothing at all.
 */
const WORDS =
  'min-w-0 overflow-clip [overflow-clip-margin:var(--border-width-half)] text-ellipsis whitespace-nowrap [&_br]:hidden';

/**
 * The words' own type where it differs from the button's: a 450 weight on the rounded ghost and the 24 px sort control,
 * whose grey words darken with it; the grey words of the 24 px add button and of the subtle trigger. The button says it
 * holds a leading icon by `data-leading`.
 */
const buttonLabelVariants = cva(WORDS, {
  variants: {
    variant: {
      primary: '',
      outline: '',
      ghost: '',
      subtle: 'text-muted-foreground',
      // The words-alone button's words at the heading step (15 px, weight 600).
      link: 'text-xl leading-normal font-semibold',
      nav: '',
      // The count row's revealed action's words: 12 px on their normal line height.
      text: 'text-sm leading-auto',
    },
    shape: { pill: '', rounded: '' },
    size: { sm: '', md: '', lg: '', xl: '' },
  },
  compoundVariants: [
    { variant: 'ghost', shape: 'rounded', class: 'font-book' },
    {
      variant: 'ghost',
      shape: 'pill',
      size: 'sm',
      class: [
        'font-book text-muted-foreground transition-[color] motion-enter',
        // The words darken in light only: dark keeps its own text colour on hover.
        'group-hover/button:group-not-disabled/button:not-dark:text-foreground group-hover/button:motion-press',
        'group-active/button:group-not-disabled/button:not-dark:text-foreground group-active/button:motion-press',
        'group-aria-[haspopup=menu]/button:group-data-[state=open]/button:not-dark:text-foreground',
        'group-aria-[haspopup=menu]/button:group-data-[state=open]/button:motion-press',
        // Beside a leading icon (an add button) the words take the button's 500 weight and darken in dark too.
        'in-data-[leading]:font-medium',
        'in-data-[leading]:group-hover/button:group-not-disabled/button:text-foreground',
        'in-data-[leading]:group-active/button:group-not-disabled/button:text-foreground',
        'in-data-[leading]:group-aria-[haspopup=menu]/button:group-data-[state=open]/button:text-foreground',
      ].join(' '),
    },
  ],
  defaultVariants: { variant: 'primary', shape: 'pill', size: 'md' },
});

/**
 * The trailing run's classes: its distance from the words, by size. In the 24 px quiet pill (a column's sort control)
 * the arrow belongs to the pointer: it shows at rest and on hover, and fades out on keyboard focus and in dark, where
 * only the words show.
 */
const buttonEndVariants = cva('flex items-center', {
  variants: {
    variant: { primary: '', outline: '', ghost: '', subtle: '', link: '', nav: '', text: '' },
    shape: { pill: '', rounded: '' },
    size: { sm: 'ms-0.5', md: 'ms-1.5', lg: 'ms-1', xl: 'ms-1' },
  },
  compoundVariants: [
    {
      variant: 'ghost',
      shape: 'pill',
      size: 'sm',
      class: 'transition-[opacity] motion-enter group-focus-visible/button:opacity-0 dark:opacity-0',
    },
    // The 32 px quiet pill's outward arrow keeps its 4 px spacing itself (its svg's own margin); the run adds none.
    { variant: 'ghost', shape: 'pill', size: ['lg', 'xl'], class: 'ms-0' },
    { variant: 'primary', size: 'md', class: 'ms-0' },
    // The dismissible nav row's run: over the row, 8 px from its end and centred, hidden until hover or press (keyboard
    // focus on the row leaves it hidden). A touch screen brings no pointer to show it: shown at rest there
    // (lib/touch-kit.ts's `touch:`).
    {
      variant: 'nav',
      class: [
        'absolute end-2 top-1/2 -translate-y-1/2 ms-0 opacity-0 transition-[opacity] ease-standard',
        'group-hover/button:group-not-disabled/button:opacity-100 group-active/button:group-not-disabled/button:opacity-100',
        'group-aria-[haspopup=menu]/button:group-data-[state=open]/button:opacity-100',
        'touch:opacity-100',
      ].join(' '),
    },
    {
      variant: 'primary',
      class: [
        'gap-1 items-baseline',
        '*:border-primary-foreground/40 *:text-primary-foreground *:font-medium',
        '[&>span]:text-xs [&>span]:leading-3 [&>span]:font-book',
      ].join(' '),
    },
  ],
  defaultVariants: { variant: 'primary', shape: 'pill', size: 'md' },
});

/**
 * An icon's classes: it strokes in the words' colour, except where the 24 px quiet button colours its icon on its own
 * (the sort control's dark arrow and the add button's grey plus, each darkening with the button).
 */
const buttonIconVariants = cva(
  [
    'shrink-0 overflow-hidden transition-[stroke] motion-enter',
    // Its margins: one plain class each, reading the icon's own variable, given per button and in the trailing run
    // (where its end margin is 0), so a caller's plain `me-*` or `ms-*` replaces it.
    'ms-(--button-icon-start) me-(--button-icon-end) [--button-icon-start:0] [--button-icon-end:0]',
    'in-data-[slot=button-end]:[--button-icon-end:0]',
    'group-hover/button:motion-press group-active/button:motion-press group-focus-visible/button:motion-press',
    'group-aria-[haspopup=menu]/button:group-data-[state=open]/button:motion-press',
  ].join(' '),
  {
    variants: {
      variant: { primary: '', outline: '', ghost: '', subtle: '', link: '', nav: '', text: '' },
      shape: { pill: '', rounded: '' },
      size: { sm: '', md: '', lg: '', xl: '' },
    },
    compoundVariants: [
      {
        variant: 'ghost',
        shape: 'pill',
        size: 'sm',
        class: [
          'stroke-muted-foreground',
          // The arrow darkens in light only: dark keeps its own colour on hover.
          'group-hover/button:group-not-disabled/button:not-dark:stroke-foreground',
          'group-active/button:group-not-disabled/button:not-dark:stroke-foreground',
          'group-aria-[haspopup=menu]/button:group-data-[state=open]/button:not-dark:stroke-foreground',
          // The sort arrow in the trailing run paints in the button's dark text colour, not the grey its fill names; in
          // dark its run is hidden.
          'in-data-[slot=button-end]:stroke-secondary-foreground',
          // The add button's leading plus darkens in dark too.
          'in-data-[leading]:group-hover/button:group-not-disabled/button:stroke-foreground',
          'in-data-[leading]:group-active/button:group-not-disabled/button:stroke-foreground',
          'in-data-[leading]:group-aria-[haspopup=menu]/button:group-data-[state=open]/button:stroke-foreground',
        ].join(' '),
      },
      { variant: 'ghost', shape: 'pill', size: 'sm', class: '[--button-icon-end:--spacing(1)]' },
      // The subtle trigger's icon: grey, as its words.
      { variant: 'subtle', class: 'stroke-muted-foreground' },
      // The 32 px quiet pill's outward arrow stands 4 px off the words itself.
      {
        variant: 'ghost',
        shape: 'pill',
        size: ['lg', 'xl'],
        class: 'in-data-[slot=button-end]:[--button-icon-start:--spacing(1)]',
      },
      // The bordered pill's leading icon is grey beside its dark words.
      { variant: 'outline', class: 'stroke-muted-foreground' },
      // The words-alone button's icon strokes in its words' colour at rest and darkens past them on hover; the button's
      // gap spaces it.
      {
        variant: 'link',
        class: [
          'group-hover/button:group-not-disabled/button:stroke-foreground',
          'group-active/button:group-not-disabled/button:stroke-foreground',
          'group-aria-[haspopup=menu]/button:group-data-[state=open]/button:stroke-foreground',
        ].join(' '),
      },
      // Every other leading icon stands 6 px off the words (listed by variant: the theme's 3 px step and Tailwind's 6
      // px are not a pair tailwind-merge can resolve).
      { variant: ['primary', 'outline', 'subtle', 'nav'], class: '[--button-icon-end:--spacing(1.5)]' },
      // The dismissible nav row's 10 px icon in its run, in grey.
      { variant: 'nav', class: 'in-data-[slot=button-end]:stroke-subtle-foreground' },
      { variant: 'ghost', shape: 'rounded', class: '[--button-icon-end:--spacing(1.5)]' },
      { variant: 'ghost', shape: 'pill', size: ['md', 'lg', 'xl'], class: '[--button-icon-end:--spacing(1.5)]' },
      // Except the 32 px accent's pack icon, at 8 px; a mark keeps the 6 px. The trailing run's reset still wins inside
      // it (`in-data-[slot=…]` comes after `in-data-[leading=…]`).
      {
        variant: 'primary',
        shape: 'pill',
        size: 'lg',
        class: 'in-data-[leading=glyph]:[--button-icon-end:--spacing(2)]',
      },
    ],
    defaultVariants: { variant: 'primary', shape: 'pill', size: 'md' },
  },
);

/**
 * The icon's box by the button's size, in CSS px: a leading icon is 14 px up to 28 px and 16 px from 32 px, a trailing
 * one 12 px at 24 px (the sort arrow); the subtle and link variants use 16.
 */
const GLYPH_BOX = { sm: 14, md: 14, lg: 16, xl: 16 } as const;
const END_GLYPH_BOX = { ...GLYPH_BOX, sm: 12 } as const;
const glyphSide = (cell: ButtonCell, inEnd: boolean) => {
  if (cell.variant === 'subtle' || cell.variant === 'link') return 16;
  // The dismissible nav row's trailing icon: 10 px.
  if (cell.variant === 'nav' && inEnd) return 10;
  return (inEnd ? END_GLYPH_BOX : GLYPH_BOX)[cell.size];
};

/** One combination of the button's three axes, every axis resolved. */
type ButtonCell = {
  variant: 'primary' | 'outline' | 'ghost' | 'subtle' | 'link' | 'nav' | 'text';
  shape: 'pill' | 'rounded';
  size: keyof typeof GLYPH_BOX;
};

/** The button's axes, handed to its label, its icons and its trailing run so a caller writes them once. */
const ButtonContext = createContext<ButtonCell>({ variant: 'primary', shape: 'pill', size: 'md' });

/** Whether an icon sits in the button's trailing run (then its box is the run's). */
const ButtonEndContext = createContext(false);

/**
 * A busy button's classes: its own words, icon and trailing run stay laid out but unseen (so the button keeps its
 * width), the spinner shows over them, and the busy cursor stands in for the hand. With `asChild` the child keeps its
 * words (the button draws no spinner in a child it does not own).
 */
const BUSY = 'cursor-progress [&>:not([data-slot=button-spinner])]:opacity-0';
const BUSY_CHILD = 'cursor-progress';

/** The spinner's size by the button's: 14 px up to 28 px, 16 px from 32 px (the button's own glyph box). */
const SPINNER_SIZE = { sm: 'sm', md: 'sm', lg: 'md', xl: 'md' } as const;

/**
 * A button with words that runs an action, in several looks and sizes; for an icon alone use IconButton, to delete
 * DestructiveButton.
 * A button with words: `variant="primary"` (the accent fill, the default) for the main action, `variant="outline"` (the
 * surface on its ring) for a standing one, `variant="ghost"` for a quiet one, `variant="subtle"` for a property's trigger (grey
 * words from the start, a wash that keeps them grey), `variant="link"` for words alone (no wash; in a `ButtonLabel` at the
 * heading step), `variant="nav"` for a sidebar's button row (full width, words from the start, 8 px corners at either
 * `shape`; a trailing `ButtonEnd` in it is a control revealed over the row's end, as on a dismissible row),
 * `variant="text"` for a bare word (a count: no padding, no wash, 13 px grey words that darken; in a `ButtonLabel` 12
 * px); a leading `ButtonIcon` that stands in for a mark (an integration's own logo) is spaced as one; `shape="rounded"`
 * for the 8 px corner; `size` sm, md (default), lg or xl (24, 28, 32, 48 px); on a touch screen it is at least 44 px
 * high by itself, no prop (`link` and `text` keep their box and take a 44 px tap area). Holds its words (in a
 * `ButtonLabel` where they carry their own type), an optional leading `ButtonIcon` and an optional trailing
 * `ButtonEnd`. `loading` while its action runs: the spinner turns over its words, which stay laid out unseen so the
 * button keeps its width; it keeps its fill (not the disabled fade) and the keyboard focus, and takes no press until
 * `loading` is false again (`aria-busy`, `aria-disabled`); `loadingLabel` is what a reader hears beside its words
 * (default "Loading"). With `asChild` it marks the child busy and stops its presses; the child draws its own spinner.
 * As a menu's trigger (in a `DropdownMenuTrigger` with `asChild`) it keeps its pressed look while the menu shows, and
 * rests again once it closes.
 * @compose
 * The button is as wide as its words wherever it stands; no parent or prop stretches it. One that fills its row takes
 * `className="w-full"`; one that fills it on a phone only, `className="max-narrow:w-full"`.
 */
export function Button({
  className,
  variant,
  shape,
  size,
  asChild = false,
  loading = false,
  loadingLabel = 'Loading',
  onPointerEnter,
  onClick,
  onKeyDown,
  ...props
}: ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Render the button's look on the one child element instead of a `button` (a link, a menu's trigger). */
    asChild?: boolean;
    /**
     * The button's action is running: a spinner over its words (the width kept), and no press reaches `onClick` or
     * submits; it keeps the focus.
     */
    loading?: boolean;
    /** What a reader hears beside the button's words while `loading`. */
    loadingLabel?: string;
  }) {
  const cell: ButtonCell = { variant: variant ?? 'primary', shape: shape ?? 'pill', size: size ?? 'md' };
  const classes = loading
    ? atRest(cn(buttonVariants(cell), className, asChild ? BUSY_CHILD : BUSY))
    : cn(buttonVariants(cell), className);
  // Busy: a press (the pointer's, a key's, a form's Enter) is stopped before the caller's handler (lib/button-kit.tsx).
  const on = buttonHandlers(loading, { onPointerEnter, onClick, onKeyDown });
  const busy = loading ? BUSY_MARKS : {};
  // The look is said on the button (`data-variant`), so a holder that joins buttons (ButtonGroup) draws the seam each
  // look needs. A leading icon (a `ButtonIcon` child) sets the 24 px quiet button's words and icon apart (`data-leading`); its
  // value says what the icon is: `mark` (the stand-in for an integration's own logo) or `glyph` (a pack icon).
  const lead = Children.toArray(props.children).find(
    (child) => isValidElement<Specimen>(child) && partType(child) === ButtonIcon,
  );
  const marks = isValidElement<Specimen>(lead)
    ? { 'data-leading': lead.props['data-neutral'] === true ? 'mark' : 'glyph' }
    : {};
  return (
    <ButtonContext.Provider value={cell}>
      {asChild ? (
        <Slot.Root
          data-slot="button"
          data-variant={cell.variant}
          {...marks}
          className={classes}
          {...on}
          {...props}
          {...busy}
        />
      ) : (
        <button
          data-slot="button"
          data-variant={cell.variant}
          type="button"
          {...marks}
          className={classes}
          {...on}
          {...props}
          {...busy}
        >
          {withWords(props.children, WORDS)}
          {loading ? (
            <span data-slot="button-spinner" className="absolute inset-0 flex items-center justify-center">
              <Spinner size={SPINNER_SIZE[cell.size]} label={loadingLabel} className="me-0" />
            </span>
          ) : null}
        </button>
      )}
    </ButtonContext.Provider>
  );
}

/** The props `Button` takes, by name. */
export type ButtonProps = ComponentProps<typeof Button>;

/**
 * Two optional icon attributes JSX accepts but no exported type names, so your editor never offers them; read here and
 * kept off the page. `data-filled`: paint an outline icon's shapes solid. `data-neutral`: the slot of a mark the theme
 * never draws (an integration's own logo): the named icon drawn as the theme's neutral stand-in (`data-mark`), and the
 * button spaces it as a mark.
 */
type Specimen = { 'data-filled'?: boolean; 'data-neutral'?: boolean };

/**
 * A glyph in the button: before the words it stands 6 px off them; inside a `ButtonEnd` the run spaces it. The pack's
 * icon by its own name at the button's glyph box. Decorative: the words name the button. A `className` overrides its
 * spacing: a plain `me-*` or `ms-*` takes the place of the button's own gap beside the icon, in every button.
 */
export function ButtonIcon({
  className,
  icon,
  box,
  ...rest
}: Omit<ComponentProps<typeof Glyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** A pack icon name. */
  icon: IconName;
  /**
   * The glyph's box in CSS px, `{ w, h }`; the button size's own box unless a theme part sizes it. A sizing detail,
   * @internal.
   */
  box?: { w: number; h: number };
  /**
   * The icon's ink box inside its glyph box, which the theme's own parts pass on (a table cell's sort arrow, a
   * toolbar's button). A sizing detail, @internal.
   */
  ink?: ComponentProps<typeof Glyph>['ink'];
}) {
  const { 'data-filled': filled, 'data-neutral': neutral = false, ...props } = rest as typeof rest & Specimen;
  const cell = useContext(ButtonContext);
  const side = glyphSide(cell, useContext(ButtonEndContext));
  return (
    <Glyph
      data-slot="button-icon"
      {...(neutral ? { 'data-mark': '' } : {})}
      aria-hidden="true"
      // a name left out in plain JS (the types refuse it) still draws the ring
      icon={icon ?? 'circle'}
      neutral={neutral}
      {...(filled === undefined ? {} : { filled })}
      box={box ?? { w: side, h: side }}
      className={cn(buttonIconVariants(cell), className)}
      {...props}
    />
  );
}

/** The props `ButtonIcon` takes, by name. */
export type ButtonIconProps = ComponentProps<typeof ButtonIcon>;

/**
 * The button's words, where they carry a type of their own (the quiet rounded button's 450 weight, a sort control's
 * grey words); words without it sit in the button directly.
 */
export function ButtonLabel({ className, ...props }: ComponentProps<'span'>) {
  const cell = useContext(ButtonContext);
  return <span data-slot="button-label" className={cn(buttonLabelVariants(cell), className)} {...props} />;
}

/** The props `ButtonLabel` takes, by name. */
export type ButtonLabelProps = ComponentProps<typeof ButtonLabel>;

/**
 * The button's trailing run — a glyph after the words (a sort arrow, an outward arrow) or a key hint: on the accent,
 * the `ShortcutKey`s it holds take the accent's words' ink.
 */
export function ButtonEnd({ className, ...props }: ComponentProps<'span'>) {
  const cell = useContext(ButtonContext);
  return (
    <ButtonEndContext.Provider value={true}>
      <span data-slot="button-end" className={cn(buttonEndVariants(cell), className)} {...props} />
    </ButtonEndContext.Provider>
  );
}

/** The props `ButtonEnd` takes, by name. */
export type ButtonEndProps = ComponentProps<typeof ButtonEnd>;
