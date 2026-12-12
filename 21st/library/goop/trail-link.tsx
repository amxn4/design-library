'use client';

// Link: every link of the theme, by `variant`.
//
// The pills: `default`, the white view pill on a hairline shadow ring with 12 px words, and `ghost`, no fill until the
// pointer comes, 13 px words (a back link, an upgrade link); `size` sm (24 px), md (28 px) or lg (32 px). The default
// pill's current page is a STATE on `aria-current="page"`: a grey fill, dark words and a plain hairline ring in place
// of the shadow.
//
// The links of copy: `inline`, the link inside a line of copy, its words on a grey 8 px-cornered wash under the pointer,
// pulled back 2 px so the wash sits round the words, with a trailing arrow; `plain`, the bare link in a line of copy (the
// copy's dark ink, no wash, padding, underline or arrow, the theme's ring 1 px outside under Tab); `primary`, the blue
// link in a line of copy; `muted`, the copy's grey link that darkens under the pointer. Each takes the copy's type at md
// and the theme's large type at lg.
//
// The standalone links: `accent`, the coloured link with a trailing glyph that brightens under the pointer; `nav`, the
// sidebar's destination row — a 28 px row, 8 px corners, the caller's icon in a 16 px slot 10 px in, the words 6 px
// after it in the grey ink, no fill until the pointer comes; its current page (`aria-current`) takes a neutral fill and
// the dark ink, under the pointer too; at `size="sm"` it is the main sidebar's row, 8 px in with a 14 px glyph slot (the
// row's size reaches its LinkIconSlot through the link, a context, no markup; a count or control after the words is the
// caller's); `outline`, the 20 px hairline chip with its leading glyph; `crumb`, the top bar's 24 px crumb, with an
// optional leading `mark`; `cell`, a table cell's count link; `meta`, a fact's value link — the caller's 12 px glyph and
// the dark words 4 px after it, greying under the pointer, its type its holder's. The crumb and the cell link set their
// words in a box of their own.
//
// Each look has its own wash and ink, written per combination in `compoundVariants`.
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  cloneElement,
  createContext,
  isValidElement,
  type ReactNode,
  useContext,
} from 'react';
import { titleWhenCut } from '@/lib/goop/trail/cut-title';
import { ThemeGlyph as Glyph, type IconName } from '@/lib/goop/trail/glyph';
import { TOUCH_BOX } from '@/lib/goop/trail/touch-kit';
import { cn } from '@/lib/goop/trail/utils';

/**
 * On a touch screen (lib/touch-kit.ts) a standalone link of words — the accent link, a crumb, a fact's value — keeps its
 * box under a tap area as wide as it is (44 px at least) and 44 px high, centred on it: the kit's square would leave a
 * long link's ends at the words' height. It paints nothing and moves nothing; the link is positioned for it.
 */
const TOUCH_BAND = [
  'touch:relative touch:before:absolute touch:before:inset-auto touch:before:top-1/2 touch:before:left-1/2',
  'touch:before:w-full touch:before:min-w-control-touch touch:before:h-control-touch touch:before:-translate-1/2',
].join(' ');

/**
 * On a touch screen a link that draws a hit area of its own (a cell's count link) reaches 12 px to each side and takes
 * 44 px of height, centred on the link.
 */
const TOUCH_REACH = 'touch:before:-inset-x-3 touch:before:inset-y-[calc((100%-var(--spacing-control-touch))/2)]';

/** The link's classes by look and size, for a caller that draws its own anchor. */
export const linkVariants = cva(
  [
    // `group/link`: a named group its own parts answer (and a sidebar row's glyph drawn in it); a bare `group-*` would
    // also answer a card or row the link sits in
    'group/link no-underline',
    'focus-visible:outline-solid focus-visible:outline-1',
    // `aria-disabled` takes the pointer away, so no wash comes under it (the Link's click is stopped too).
    'aria-disabled:pointer-events-none',
  ].join(' '),
  {
    variants: {
      variant: {
        // The white view pill: a surface fill, its ring and drop shadow drawn by a pseudo-element that darkens under the
        // pointer; its current page (aria-current) greys, darkens its words and keeps the plain ring alone. What the
        // 28 px pill and the 32 px one share; each size's sides, words (their type step, then the normal line, so the
        // merge keeps both), inks and washes are its own (below).
        default: [
          'bg-background bg-clip-padding',
          'after:absolute after:inset-0 after:rounded-pill after:pointer-events-none after:select-none',
          // At rest: the theme's shadow-sm, its half ring and drop, in light and in dark.
          'after:shadow-sm',
          // Under the pointer and on a press: the theme's half ring in hairline-strong over shadow-xs. The ring's width
          // in light alone: dark keeps its rest under the pointer, and the current page's own ring wins its colour
          // (stated after).
          'hover:not-dark:after:ring-half hover:after:ring-hairline-strong hover:after:shadow-xs',
          'active:not-dark:after:ring-half active:after:ring-hairline-strong active:after:shadow-xs',
          // dark's rest restated (shadow-sm's own dark value): it wins over the pointer's and the open drop, so in dark the
          // pill keeps its rest under the pointer and while open
          'dark:after:shadow-sm',
          // The current page: stated after the light and dark looks it replaces.
          'aria-[current=page]:tinted-strong-background aria-[current=page]:text-accent-foreground',
          'aria-[current=page]:after:shadow-none aria-[current=page]:after:ring-hairline',
          'aria-[current=page]:after:ring-half',
          // the current page's ink in dark too, over the 28 px pill's own dark ink (below, as specific and written after
          // the light ink), so a selected pill never goes grey in dark.
          'dark:aria-[current=page]:text-accent-foreground dark:aria-[current=page]:after:shadow-none',
        ].join(' '),
        // No fill at rest; 13 px words. Its wash and its ink are each size's own (below).
        ghost: ['flex', 'focus-visible:outline-offset-1 focus-visible:outline-ring'].join(' '),
        // the link in a line of copy — the copy's ink, an 8 px-cornered wash under the pointer, 1 px above and below the
        // words and 4 px beside them, pulled back 2 px, so the words stand 2 px past where the copy put them. Its type and
        // its wash are each size's own (below). It wraps with its sentence, so a long link never runs out of its paragraph; its
        // trailing arrow (LinkArrow) stays on the last word's line.
        inline: [
          'px-1 py-px -ms-0.5 rounded-lg text-accent-foreground text-start transition-[color] motion-enter',
          'hover:motion-press',
          'active:motion-press',
          'focus-visible:outline-offset-1',
        ].join(' '),
        // the accent link — the accent's ink and a trailing glyph 2 px after the words, brightening under the pointer.
        accent: [
          'flex items-center gap-0.5 cursor-pointer text-base font-medium wrap-anywhere text-link transition-[filter] ease-enter',
          'duration-slow' /* the theme's slow duration */,
          'hover:brightness-130' /* a literal: the theme has no brightness token */,
          'active:brightness-130' /* a literal: the theme has no brightness token */,
          'focus-visible:outline-offset-1 focus-visible:outline-primary',
        ].join(' '),
        // the sidebar's destination row — no fill at rest, the neutral wash under the pointer, the keyboard ring inside
        // its edge; its current page (aria-current) keeps a deeper neutral fill, under the pointer as well. Its words and
        // its icon slot carry their own inks (LinkLabel, LinkIconSlot); the row's own ink is the dark one. In dark the
        // wash is the theme's hover layer (tint, white at 3 %), since the accent fill would sit on the dark
        // #1a1a1b ground, nearly invisible (the owner's review of 18 Nov); it lightens the ground one step short of the
        // current page's accent-strong, so a hovered row never reads as the page you are on. The current page keeps its
        // own fill under the pointer.
        nav: [
          'flex items-center relative ps-2.5 my-px rounded-lg text-accent-foreground transition-[color] motion-enter',
          'hover:bg-accent hover:motion-press dark:hover:not-[[aria-current]]:bg-tint',
          'active:bg-accent active:motion-press dark:active:not-[[aria-current]]:bg-tint',
          'focus-visible:-outline-offset-1 focus-visible:outline-ring',
          // a table of contents marks the section being read `aria-current="location"`: the same current look
          'aria-[current=page]:bg-accent-strong aria-[current=location]:bg-accent-strong',
        ].join(' '),
        // the bare link in a line of copy — the copy's dark ink and nothing else of its own: its type is the copy's,
        // handed down; no wash, padding, underline or arrow; the theme's ring 1 px outside its words under a Tab.
        plain: [
          'text-accent-foreground transition-[color] motion-enter',
          'hover:motion-press',
          'active:motion-press',
          'focus-visible:outline-offset-1 focus-visible:outline-ring',
        ].join(' '),
        // the hairline chip: a 20 px box, 4 px corners and the grey hairline, its leading glyph 6 px before 12 px medium
        // words in the grey ink — both by the link's own gap, so a LinkIcon in it drops its margin —, a pale wash and the
        // dark ink under the pointer, the accent ring. Its wash is the view pill's grey, a dark grey in dark.
        outline: [
          'flex items-center justify-center shrink-0 relative h-5 min-w-8 px-3 gap-1.5 rounded-sm border-half border-hairline-subtle text-sm leading-auto font-medium whitespace-nowrap text-muted-foreground transition-[border,background-color,color,opacity] motion-enter',
          '*:data-[slot=link-icon]:me-0',
          'hover:bg-tint hover:text-accent-foreground hover:motion-press',
          'active:bg-tint active:text-accent-foreground active:motion-press',
          'focus-visible:outline-offset-1 focus-visible:outline-primary',
          'dark:text-muted-foreground',
        ].join(' '),
        // the top bar's crumb: a 24 px row, 8 px corners, 4 px in and pulled back by as much, the chip's wash under the
        // pointer and while the menu it opens is shown; its words' box is the link's own (below). Its keyboard ring is
        // the accent's, 1 px outside it.
        crumb: [
          'flex items-center h-6 min-w-0 ps-1 pe-1 -ms-1 -me-1 my-1 rounded-lg text-accent-foreground transition-[color] motion-enter',
          'hover:bg-tint-strong hover:motion-press',
          'active:bg-tint-strong active:motion-press',
          'data-[state=open]:bg-tint-strong data-[state=open]:motion-press',
          'focus-visible:outline-offset-1 focus-visible:outline-primary',
        ].join(' '),
        // the accent's blue link in a line of copy — the copy's type, no wash, box or arrow, the hand, the
        // accent ring 1 px outside its words; nothing moves under the pointer.
        primary: [
          'cursor-pointer text-link transition-[color] motion-enter',
          'hover:motion-press',
          'active:motion-press',
          'focus-visible:outline-offset-1 focus-visible:outline-primary',
        ].join(' '),
        // the copy's grey link (a name, a time in a line of activity) — the copy's type, darkening under the pointer and
        // while the card it opens is shown; the plain link's keyboard ring. A plain inline box, as the other links of
        // copy, so a long one wraps with its sentence rather than dropping whole to a line of its own.
        muted: [
          'text-muted-foreground transition-[color] motion-enter',
          'hover:text-secondary-foreground hover:motion-press',
          'active:text-secondary-foreground active:motion-press',
          'data-[state=open]:text-secondary-foreground data-[state=open]:motion-press',
          'focus-visible:outline-offset-1 focus-visible:outline-ring',
        ].join(' '),
        // a table cell's count link — a 24 px row, 5 px corners, 8 px sides pulled back by as much, a 4 px hit area
        // (so it never reaches over the next row's link; a touch screen's is below), the crumb's pale wash under the
        // pointer and while its card is open (and the crumb's grey one in dark), the accent ring; its figures' box is
        // the link's own (below).
        cell: [
          'flex items-center relative h-6 px-2 -ms-2 gap-2 rounded-sm text-accent-foreground transition-[color] motion-enter',
          'before:absolute before:-inset-1',
          'hover:bg-tint hover:motion-press',
          'active:bg-tint active:motion-press',
          'data-[state=open]:bg-tint data-[state=open]:motion-press',
          'focus-visible:outline-offset-1 focus-visible:outline-primary',
        ].join(' '),
        // a fact's value link — the caller's 12 px glyph, then the words 4 px after it by the link's own gap (the glyph's
        // margin cleared, as the chip clears it, and pulled 1 px in), the secondary dark ink and the hand; the GREY ink
        // under the pointer and while pressed (lighter than its rest), the accent ring 1 px outside. Its type is the
        // fact's value holder's, handed down.
        meta: [
          'flex items-center min-w-0 gap-1 cursor-pointer text-secondary-foreground transition-[color] motion-enter',
          '*:data-[slot=link-icon]:me-0 *:data-[slot=link-icon]:-me-px',
          'hover:text-muted-foreground hover:motion-press',
          'active:text-muted-foreground active:motion-press',
          'focus-visible:outline-offset-1 focus-visible:outline-primary',
        ].join(' '),
      },
      // The pills' heights, the copy's type sizes: each variant's own (below). sm is the pills' 24 px box (on Button's
      // steps), the inline link's 12 px copy and the nav row's main-sidebar size, 8 px in with a 14 px slot (its words'
      // box the same 28 px). The chip, the crumb, the cell link and the value link draw one look at every size. The
      // links of copy (inline, plain, primary, muted) take the large type at lg.
      size: { sm: '', md: '', lg: '' },
    },
    compoundVariants: [
      // On a touch screen (lib/touch-kit.ts): the pills, the sidebar's row and the hairline chip grow to the touch size
      // (a nav row's neighbours stand 1 px away, so a tap area there would cover the next row); the standalone links of
      // words take a tap area of it. The links of copy (inline, plain, primary, muted) keep their line: a link in running
      // text is never made taller than the text.
      { variant: ['default', 'ghost', 'nav', 'outline'], class: TOUCH_BOX },
      { variant: ['accent', 'crumb', 'meta'], class: TOUCH_BAND },
      { variant: ['cell'], class: TOUCH_REACH },
      // The standalone links take no selection (a drag across a row never greys its words); the links of copy (inline,
      // plain, primary, muted) are selected with their sentence, so a copied sentence keeps their words.
      {
        variant: ['default', 'ghost', 'accent', 'nav', 'outline', 'crumb', 'cell', 'meta'],
        class: 'select-none',
      },
      // The pills (default and ghost): a 28 or 32 px rounded box, its words centred and kept on one line, never wider than
      // its container (the 24 and 28 px view pills' own 200 px cap stands below), where its words end in an ellipsis
      // (`PILL_WORDS`).
      { variant: 'ghost', class: 'max-w-full' },
      { variant: 'default', size: 'lg', class: 'max-w-full' },
      {
        variant: ['default', 'ghost'],
        class: [
          'items-center justify-center shrink-0 relative rounded-pill border-half border-transparent font-medium whitespace-nowrap align-top transition-[border,background-color,color,opacity] motion-enter',
          'hover:motion-press',
          'active:motion-press',
        ].join(' '),
      },
      // Each pill's three boxes on Button's steps — sm 24, md 28 (the view pill and back link), lg 32 (the white pill
      // and upgrade link).
      { variant: ['default', 'ghost'], size: 'sm', class: 'h-control-xs min-w-control-xs' },
      { variant: ['default', 'ghost'], size: 'md', class: 'h-control-sm min-w-control-sm' },
      // The main sidebar's row, 8 px in where the settings row is 10 (its 14 px slot: LinkIconSlot).
      { variant: 'nav', size: 'sm', class: 'ps-2' },
      { variant: ['default', 'ghost'], size: 'lg', class: 'h-control-md min-w-control-md' },
      // The white view pill, 28 px: 10 px sides, 12 px words in the grey ink, capped at 200 px; a grey wash and the dark
      // words under the pointer and while its layer is open; the theme's ring inside its edge. The 24 px pill (sm)
      // wears the same on Button's sm step: 8 px sides, the same 12 px words.
      { variant: 'default', size: 'md', class: 'px-2.5' },
      { variant: 'default', size: 'sm', class: 'px-2' },
      {
        variant: 'default',
        size: ['sm', 'md'],
        class: [
          'inline-flex max-w-pane-xs text-sm leading-auto text-muted-foreground after:transition-[box-shadow] after:motion-enter',
          'hover:bg-muted hover:text-secondary-foreground hover:after:motion-press',
          'active:bg-muted active:text-secondary-foreground active:after:motion-press',
          'focus-visible:-outline-offset-1 focus-visible:outline-ring',
          'data-[state=open]:bg-muted data-[state=open]:text-secondary-foreground data-[state=open]:motion-press data-[state=open]:after:motion-press',
          // while its layer is open: the pointer's ring and drop (above), in light alone as under the pointer
          'data-[state=open]:not-dark:after:ring-half data-[state=open]:not-dark:after:ring-hairline-strong data-[state=open]:after:shadow-xs',
          // dark: the muted ink in every state (written for dark so it holds over the hover and open inks)
          'dark:text-muted-foreground',
        ].join(' '),
      },
      // The white view pill, 32 px: 14 px sides, 13 px words in the dark secondary ink, the pointer's hand, a pale wash under it (a grey one in dark, its ring a shade
      // brighter), the accent ring outside its edge.
      {
        variant: 'default',
        size: 'lg',
        class: [
          'flex px-3.5 cursor-pointer text-base leading-auto text-secondary-foreground',
          'hover:tinted-background active:tinted-background',
          'focus-visible:outline-offset-1 focus-visible:outline-primary',
          'dark:hover:after:ring-half dark:hover:after:ring-hairline-strong dark:hover:after:shadow-xs',
          'dark:active:after:ring-half dark:active:after:ring-hairline-strong dark:active:after:shadow-xs',
        ].join(' '),
      },
      // The ghost's 13 px words at md and lg; 12 px at sm, Button's sm type.
      { variant: 'ghost', size: ['md', 'lg'], class: 'text-base leading-auto' },
      { variant: 'ghost', size: 'sm', class: 'text-sm leading-auto' },
      // Ghost, 28 px — the back link: its glyph leads (6 px in), a hit area 4 px past its edge under a mouse (so it
      // never reaches over a neighbour; 8 px on a touch screen), a black wash under the pointer that greys in dark. The
      // 24 px ghost (sm) wears the same, 2 px less on each side, as Button's sm pill.
      { variant: 'ghost', size: 'md', class: 'ps-1.5 pe-3' },
      { variant: 'ghost', size: 'sm', class: 'ps-1 pe-2.5' },
      {
        variant: 'ghost',
        size: ['sm', 'md'],
        class: [
          'text-muted-foreground before:absolute before:-inset-1 touch:before:-inset-2',
          'hover:bg-tint hover:text-accent-foreground',
          'active:bg-tint active:text-accent-foreground',
          'data-[state=open]:bg-tint-strong data-[state=open]:text-accent-foreground data-[state=open]:motion-press',
        ].join(' '),
      },
      {
        variant: 'ghost',
        size: 'lg',
        class: [
          'px-3 text-secondary-foreground aria-disabled:opacity-disabled-soft',
          'hover:bg-background-hover hover:text-foreground',
          'active:bg-background-hover active:text-foreground',
        ].join(' '),
      },
      // inline, 13 px copy — the pointer's hand, a grey wash under it and the accent ring. No type of its own: the link
      // takes its copy's size, weight and line, so it never makes a narrow line taller (the size step's own 1.5 line
      // would).
      {
        variant: 'inline',
        size: ['md', 'lg'],
        class: ['cursor-pointer', 'hover:bg-accent', 'active:bg-accent', 'focus-visible:outline-primary'].join(' '),
      },
      // inline, 12 px copy — a paler wash under the pointer and the theme's ring.
      {
        variant: 'inline',
        size: 'sm',
        class: [
          'text-sm leading-auto font-book',
          'hover:bg-muted-strong',
          'active:bg-muted-strong',
          'focus-visible:outline-ring',
        ].join(' '),
      },
      // The links of copy at lg: the theme's large type step (14 px, `text-lg`), so the large link is visibly larger
      // than the medium one, which takes its copy's type; on the normal line, as the 12 px inline link's, so it never
      // makes its line taller.
      { variant: ['inline', 'plain', 'primary', 'muted'], size: 'lg', class: 'text-lg leading-auto' },
    ],
    defaultVariants: { variant: 'default', size: 'md' },
  },
);

/**
 * The nav row's size, handed to its LinkIconSlot (the slot is the caller's element, inside the row); none outside a
 * row, where the slot keeps its 16 px default. Typed apart from the variant table so no class list is read through it.
 */
type LinkSize = 'sm' | 'md' | 'lg';
const LinkSizeContext = createContext<LinkSize | undefined>(undefined);

/** The links that sit inside a line of copy: their glyphs stay in the line, joined to the word beside them. */
const COPY_VARIANTS: ReadonlySet<unknown> = new Set(['inline', 'plain', 'primary', 'muted']);
const LinkInCopyContext = createContext(false);

/**
 * A glyph of a link of copy held to the word beside it, so a line never ends between them: the glyph and a word joiner
 * (no width, no break before or after it) in a run that does not wrap. A joiner alone does not hold a glyph (a box of
 * its own) to a word in every browser; inside a run that does not wrap it does. Never in a row's link: there the run
 * would be a flex item of its own. Hidden, as its glyph is: the joiner stays out of the link's name (a test's
 * `getByRole('link', { name })` reads the words alone).
 */
function JoinedGlyph({ edge, children }: { edge: 'start' | 'end'; children: ReactNode }) {
  return (
    <span aria-hidden="true" className="whitespace-nowrap">
      {edge === 'end' ? '\u2060' : null}
      {children}
      {edge === 'start' ? '\u2060' : null}
    </span>
  );
}

/**
 * A text link to another page or place, in running text or on its own; for an action that stays on the page use Button.
 * A link: `variant="default"` for the white view pill (mark the current one `aria-current="page"`), `variant="ghost"`
 * for a quiet one (a back link, with a leading `LinkIcon`); either pill at `size="sm"` (24 px), `"md"` (28 px, the
 * default) or `"lg"` (32 px); `variant="inline"` for a
 * link in a line of copy (`size="sm"` in 12 px copy), `variant="accent"` for the coloured link with a trailing
 * `LinkIcon edge="end"`; `variant="nav"` for a sidebar destination, holding a `LinkIconSlot` with the caller's icon and a
 * `LinkLabel` with the words (mark the current page `aria-current="page"`; `size="sm"` for the main sidebar's row,
 * its trailing count or control the caller's children after the label). A column of nav rows is never bare Links:
 * put it in `SidebarMenu` (each row a `SidebarMenuButton`) or `ContentsNav`, which glide one hover wash over the rows
 * and slide the current page's fill from row to row; a bare column of nav Links would light each row on its own and
 * make the current fill jump. `variant="plain"` for a bare link in a
 * line of copy (it takes the copy's type); `variant="outline"` for the hairline
 * chip (a leading `LinkIcon` sits at the link's own gap), `variant="crumb"` for a crumb of the top bar (it sets its own
 * words' box); `variant="primary"` and `"muted"` for the blue and the grey link in a line of copy (each takes the
 * copy's type), and
 * `variant="cell"` for a table cell's count link (it sets its figures' box); a crumb's leading `mark`. Its words are its
 * children. A link is never `disabled`; `aria-disabled` makes it inert (no pointer, no navigation, still a tab
 * stop), and the 32 px ghost (the plan-locked upgrade link) fades to 0.6 with it. `variant="meta"` for a fact's
 * value link, a leading `LinkIcon box={{ w: 12, h: 12 }}` at the link's own gap (it takes its holder's type). `size`
 * acts on the pills, the inline link, the nav row (`lg` draws its `md` row) and the links of copy: inline, plain,
 * primary and muted take their copy's type at `md`, and set the theme's large type (14 px) at `lg`; every other
 * look draws one look at every size.
 */
export function Link({
  className,
  variant,
  size,
  asChild = false,
  mark,
  arrow = 'up-right',
  ...given
}: ComponentProps<'a'> &
  VariantProps<typeof linkVariants> & {
    /** Render the link's look on your one child element (a router's anchor). */
    asChild?: boolean;
    /** The crumb's leading icon, yours, in a 16 px box before the words. */
    mark?: ReactNode;
    /**
     * The inline link's arrow: `up-right`, or `right` for a single 12 px link to a page of the app.
     */
    arrow?: 'up-right' | 'right';
  }) {
  const classes = cn(linkVariants({ variant, size }), className);
  const props = anchorProps(given);
  if (variant === 'nav')
    return (
      <LinkSizeContext.Provider value={size ?? undefined}>
        {asChild ? (
          <Slot.Root data-slot="link" className={classes} {...props} />
        ) : (
          <a data-slot="link" className={classes} {...props} />
        )}
      </LinkSizeContext.Provider>
    );
  if (variant === 'crumb' || variant === 'cell') {
    const { children, ...rest } = props;
    const inside = (words: ReactNode) => (
      <>
        {variant === 'crumb' && mark ? (
          <span data-slot="link-icon" className="flex items-center justify-center shrink-0 size-4 me-1.5">
            {mark}
          </span>
        ) : null}
        <span
          data-slot="link-label"
          className={linkLabelVariants({ variant })}
          // The crumb's words end in an ellipsis where cut: their whole words in a title meanwhile.
          onPointerEnter={variant === 'crumb' ? titleWhenCut : undefined}
        >
          {words}
        </span>
      </>
    );
    // A router's own anchor: the look goes on the caller's element and the label round that element's own words, as
    // round the words of the link's own anchor.
    if (asChild && isValidElement<{ children?: ReactNode }>(children))
      return (
        <Slot.Root data-slot="link" className={classes} {...rest}>
          {cloneElement(children, undefined, inside(children.props.children))}
        </Slot.Root>
      );
    if (asChild) return <Slot.Root data-slot="link" className={classes} {...props} />;
    return (
      <a data-slot="link" className={classes} {...rest}>
        {inside(children)}
      </a>
    );
  }
  // The links of copy: a LinkIcon inside one keeps to the line and to its word (LinkInCopyContext).
  const inCopy = (link: ReactNode) => <LinkInCopyContext.Provider value>{link}</LinkInCopyContext.Provider>;
  if (variant === 'inline') {
    const { children, ...rest } = props;
    // A router's own anchor: the look goes on the caller's element and the arrow after that element's own words, as
    // after the words of the link's own anchor. The arrow is held to the last word, so it never starts a line alone.
    if (asChild && isValidElement<{ children?: ReactNode }>(children))
      return inCopy(
        <Slot.Root data-slot="link" className={classes} {...rest}>
          {cloneElement(
            children,
            undefined,
            children.props.children,
            <JoinedGlyph edge="end">
              <LinkArrow size={size} arrow={arrow} />
            </JoinedGlyph>,
          )}
        </Slot.Root>,
      );
    if (asChild) return inCopy(<Slot.Root data-slot="link" className={classes} {...props} />);
    return inCopy(
      <a data-slot="link" className={classes} {...rest}>
        {children}
        <JoinedGlyph edge="end">
          <LinkArrow size={size} arrow={arrow} />
        </JoinedGlyph>
      </a>,
    );
  }
  // The pills: their bare words in a box that cuts them (a flex box draws no ellipsis of its own).
  const pill = variant === 'default' || variant === 'ghost' || variant == null;
  const link = asChild ? (
    <Slot.Root data-slot="link" className={classes} {...props} />
  ) : (
    <a data-slot="link" className={classes} {...props}>
      {pill ? cutWords(props.children, PILL_WORDS) : props.children}
    </a>
  );
  return COPY_VARIANTS.has(variant) ? inCopy(link) : link;
}

/** The props `Link` takes, by name. */
export type LinkProps = ComponentProps<typeof Link>;

/**
 * What reaches the anchor. A link is never `disabled` — an `<a>` ignores the attribute, so it is dropped (the type
 * refuses it; an untyped caller's is stripped here) — and `aria-disabled` makes it inert: its pointer is taken by the
 * class list, and a click (a key's Enter fires one) is stopped before it navigates. It stays a tab stop, so a keyboard
 * user still reaches it and hears why it is locked.
 */
function anchorProps(given: ComponentProps<'a'>): ComponentProps<'a'> {
  const { disabled: _never, ...props } = given as ComponentProps<'a'> & { disabled?: unknown };
  const inert = props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  return inert ? { ...props, onClick: (event) => event.preventDefault() } : props;
}

function LinkArrow({ size, arrow }: { size: VariantProps<typeof linkVariants>['size']; arrow: 'up-right' | 'right' }) {
  if (size === 'sm' && arrow === 'up-right')
    return (
      <Glyph
        icon="arrow-up-right"
        data-slot="link-icon"
        aria-hidden="true"
        box={{ w: 9.5, h: 6.5 }}
        ink={{ x: 1.5, y: 0.25, w: 6.5, h: 6 }}
        className="inline-block ms-1 overflow-hidden align-baseline"
      />
    );
  return arrow === 'right' ? (
    <Glyph
      icon="arrow-right"
      data-slot="link-icon"
      aria-hidden="true"
      box={{ w: 11.5, h: 8 }}
      ink={{ x: 1.5, y: 0, w: 9, h: 8, strokeWidth: 1 }}
      className="inline-block ms-1 overflow-hidden align-baseline"
    />
  ) : (
    <Glyph
      icon="arrow-up-right"
      data-slot="link-icon"
      aria-hidden="true"
      box={{ w: 10, h: 7.5 }}
      ink={{ x: 1.5, y: 0, w: 7, h: 7.5 }}
      className="inline-block ms-1 overflow-hidden align-baseline"
    />
  );
}

/**
 * An icon inside a Link, before its words, or after them with edge set to end.
 *
 * The link's glyph. `edge="start"` (the default): the leading glyph, the pack's icon by its own name in a 14 px box,
 * 6 px before the words, in the words' ink in every state. `edge="end"`: the accent link's trailing glyph in a 16 px
 * box, 2 px after the words (the link's own gap), inked by the link at a 1.4 px stroke, a little heavier than the
 * pack's own 1.25 px so the small arrow holds its weight beside the words. Decorative: the words name the link.
 */
export function LinkIcon({
  className,
  icon,
  edge = 'start',
  box = edge === 'end' ? { w: 16, h: 16 } : { w: 14, h: 14 },
  ink = edge === 'end' ? { x: 4.23, y: 4.25, w: 7.52, h: 7.52, strokeWidth: 1.4 } : undefined,
  ...props
}: Omit<ComponentProps<typeof Glyph>, 'icon' | 'box' | 'ink' | 'filled' | 'turns' | 'paints' | 'neutral'> & {
  /** A pack icon name. */
  icon: IconName;
  /** Before the words (a back chevron) or after them (an arrow). */
  edge?: 'start' | 'end';
  /** The glyph's box in CSS px, `{ w, h }`: 14 by 14 (16 by 16 at the end) unless given. */
  box?: { w: number; h: number };
  /** The glyph's ink box inside its box, for fine placement. A tuning knob, @internal. */
  ink?: ComponentProps<typeof Glyph>['ink'];
}) {
  const inCopy = useContext(LinkInCopyContext);
  const glyph = (
    <Glyph
      data-slot="link-icon"
      aria-hidden="true"
      // a name left out in plain JS (the types refuse it) still draws the ring
      icon={icon ?? 'circle'}
      box={box}
      {...(ink ? { ink } : {})}
      className={cn(
        // An inline box in the middle of the line (the base stylesheet makes an svg a block, which in a link of copy
        // would take a line of its own); a row's link (a flex box) lays it out as a flex item.
        'inline-block align-middle',
        edge === 'end'
          ? 'shrink-0 overflow-hidden size-4'
          : [
              'shrink-0 overflow-hidden size-3.5 me-1.5 transition-[stroke] motion-enter',
              'group-hover/link:motion-press group-active/link:motion-press group-focus-visible/link:motion-press group-data-[state=open]/link:motion-press',
            ].join(' '),
        className,
      )}
      {...props}
    />
  );
  // In a link of copy the glyph is held to the word beside it; a row's link (a flex box) takes it bare.
  return inCopy ? <JoinedGlyph edge={edge}>{glyph}</JoinedGlyph> : glyph;
}

/** The props `LinkIcon` takes, by name. */
export type LinkIconProps = ComponentProps<typeof LinkIcon>;

/**
 * The words' box of the links that set their own: the nav row's 13 px medium words in the grey ink, 6 px after the
 * icon, cut with an ellipsis 8 px before the row's end, dark under the pointer and on the current page; the crumb's
 * and the cell link's (below).
 */
const linkLabelVariants = cva('', {
  variants: {
    // The nav, crumb and cell values' alone, on the link's own axis: no other value composes the label.
    variant: {
      default: '',
      nav: [
        'flex items-center grow truncate h-7 ps-1.5 pe-2 rounded-lg text-base leading-auto font-medium text-start text-muted-foreground',
        'group-hover/link:text-accent-foreground group-active/link:text-accent-foreground group-aria-[current=page]/link:text-accent-foreground',
        'group-aria-[current=location]/link:text-accent-foreground',
      ].join(' '),
      // the crumb's words, darkening under the pointer and while its menu is shown.
      crumb: [
        'truncate min-w-0 text-base leading-auto font-medium text-start text-secondary-foreground',
        'group-hover/link:text-accent-foreground group-active/link:text-accent-foreground group-data-[state=open]/link:text-accent-foreground',
      ].join(' '),
      // the count link's figures: 12 px medium, one width a figure, in the grey ink.
      cell: 'text-sm leading-auto font-medium tabular-nums text-start text-muted-foreground',
    },
  },
  defaultVariants: { variant: 'default' },
});

/**
 * The nav row's words, as the row's own box holds them (`variant="nav"`). The row's box centres them and lays out what
 * else the caller puts in it (a count's box); its bare words (a run of strings and numbers) sit in their own box inside
 * it, which ends them in an ellipsis where the row is too narrow (a flex box draws none of its own) and names the whole
 * words in a title while they are cut. Never inside a link of copy (inline, plain, primary, muted): it is a box
 * of its own and would leave the sentence's line; those links take their words as their children.
 */
export function LinkLabel({ className, children, ...props }: ComponentProps<'span'>) {
  return (
    <span data-slot="link-label" className={cn(linkLabelVariants({ variant: 'nav' }), className)} {...props}>
      {cutWords(children)}
    </span>
  );
}

/** The props `LinkLabel` takes, by name. */
export type LinkLabelProps = ComponentProps<typeof LinkLabel>;

/**
 * A pill's words, as the Button's: free to shrink below their length, cut with an ellipsis where they would leave the
 * pill; clipped (no scroll box) half a pixel past their box, so a word that fits keeps the anti-aliased edge of its last
 * glyph.
 */
const PILL_WORDS =
  'min-w-0 overflow-clip [overflow-clip-margin:var(--border-width-half)] text-ellipsis whitespace-nowrap';

/**
 * The bare words of a nav row or a pill, each run in one box of `words` that cuts it with an ellipsis, named in a title
 * while cut; every other child as given.
 */
function cutWords(children: ReactNode, words = 'min-w-0 truncate'): ReactNode {
  const out: ReactNode[] = [];
  let run: ReactNode[] = [];
  const close = () => {
    if (run.some((word) => String(word).trim() !== ''))
      out.push(
        <span key={`words-${out.length}`} className={words} onPointerEnter={titleWhenCut}>
          {run}
        </span>,
      );
    else out.push(...run);
    run = [];
  };
  for (const child of Children.toArray(children)) {
    if (typeof child === 'string' || typeof child === 'number') run.push(child);
    else {
      close();
      out.push(child);
    }
  }
  close();
  return out;
}

/**
 * The nav row's icon slot: the caller's one icon element (an svg, a theme glyph) takes the slot, the 16 px box and the
 * row's grey fill, which darkens under the pointer and on the current page. Every row has its own icon, so the slot
 * draws nothing of its own.
 */
const linkIconSlotVariants = cva('', {
  variants: {
    // The nav value's alone, on the link's own axis: no other value composes the slot.
    variant: {
      default: '',
      nav: [
        'size-4 shrink-0 overflow-hidden fill-muted-foreground',
        'group-hover/link:fill-accent-foreground group-active/link:fill-accent-foreground group-aria-[current=page]/link:fill-accent-foreground',
        'group-aria-[current=location]/link:fill-accent-foreground',
      ].join(' '),
    },
    // the main sidebar's row holds its icon in a 14 px slot, whose own colour is the words' grey (the row's box around
    // both sets it), dark under the pointer and on the current page.
    size: {
      sm: [
        'size-3.5 text-muted-foreground',
        'group-hover/link:text-accent-foreground group-active/link:text-accent-foreground group-aria-[current=page]/link:text-accent-foreground',
        'group-aria-[current=location]/link:text-accent-foreground',
      ].join(' '),
      md: '',
      lg: '',
    },
  },
  defaultVariants: { variant: 'default', size: 'md' },
});

/**
 * The nav row's icon slot: hands the box and fill to the caller's one icon element. Its box is the row's
 * size's (16 px, 14 px in the small row), read off the row it sits in.
 */
export function LinkIconSlot({ className, ...props }: ComponentProps<typeof Slot.Root>) {
  const rowSize = useContext(LinkSizeContext);
  return (
    <Slot.Root
      data-slot="link-icon"
      className={cn(linkIconSlotVariants({ variant: 'nav', size: rowSize }), className)}
      {...props}
    />
  );
}

/** The props `LinkIconSlot` takes, by name. */
export type LinkIconSlotProps = ComponentProps<typeof LinkIconSlot>;
