'use client';

// Item: one row of a list of records. Its layouts include the destination row (a title over a grey line and a chevron;
// on a phone, a value before the chevron), the tile row (an icon tile before the words) and the session row (a device's
// picture on a tile, a status line, an action shown on hover).
// Frames, on `variant`: `outline`, the row standing alone in its own white card (10 px corners, its hairline ring and
// soft shadow, 16 px padding, 10.67 px at or below 640 px, at least 60 px tall); `default`, the FRAMELESS row, one of a
// card's rows: no frame of its own, the card's corner at its card's ends, an inset hairline under each but the last,
// its parts 12 px apart. A row that answers a press greys on hover (one of words alone stays still) and rings in the
// accent when the keyboard is on the row itself (the row as the caller's link, or `ItemOverlay`); a control inside the
// row holds the next tab stop and rings itself, never the row. The tile, the chevron and the action are the caller's:
// the theme's IconTile and Button, icons through the theme's table. The row's frame, its slots, their spacing and its
// text rows are its own. The list around the rows (the card holding several, the theme's Card `variant="outline"`,
// headers) is the caller's. `ghost`: the inbox row, the
// whole row a link on its list's page, with no frame, hairline or grey of its own, 8 px corners, a grey border on
// keyboard focus. `line`: a list's record row, one record on one 44 px line, the row a link with a selection box beside
// it (`ItemControl`), its marks (`ItemMedia variant="mark"`), the id, the title and the date.
// `size="sm"`, the compact rows: the count row as a ghost row (42 px, 10 px in, grey across its whole box) and the
// status row as a card row (48 px, 12 by 16 px in). `disabled`, a row that leads nowhere (a plan-locked destination
// row, status rows inside a disabled fieldset): its media and words at half opacity, its end paler, no grey on hover.
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  createContext,
  type PointerEvent,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
} from 'react';
import { titleWhenCut, withCutTitle } from '@/lib/goop/trail/cut-title';
import { glideRows, ROW_CONTROL } from '@/lib/goop/trail/row-glide';
import { TOUCH_BOX } from '@/lib/goop/trail/touch-kit';
import { setRef } from '@/lib/goop/trail/set-ref';
import { cn } from '@/lib/goop/trail/utils';

/*
 * A row lights under the pointer and the press only when it answers them, as a table's row does (lib/row-glide.ts,
 * `ROW_CONTROL`): it IS a link or a button (`asChild` on the caller's), or holds one, a field, a select or a text box
 * (a box, a switch and a select's trigger are buttons). A row of words, marks and pills alone (a status row, a history
 * row) is only read, so it stays still. Each hover and press wash below is written
 * `[&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:` (written out whole: Tailwind reads
 * this file for its class names, and the short list keeps each built rule small); the gliding list's own (`ITEM_UNLIT`)
 * reads the whole of `ROW_CONTROL`. A `line` row is its link by definition, so its wash is written plain.
 */

/**
 * Both frames: a flex row at least 60 px tall, 16 px in (10.67 px at or below 640 px), grey under the pointer and the
 * press when it answers them.
 */
const ROW = [
  'flex items-center justify-between min-h-15 p-4 dark:text-foreground',
  // The hover grey, opaque: it replaces the outlined row's white fill, where a transparent tint would let the
  // background behind the card show through (and make the tile inside the row look lighter). Its colour is
  // `--item-wash`: the grey only on a row that answers a press and stands in no gliding list whose one wash shows (a
  // card's rows: the list's wash stands in for it), else the row's own rest fill, so a row of words alone stays still;
  // the fill itself is a plain `hover:` word, so a caller's own `hover:bg-*` still replaces it
  'hover:bg-(--item-wash) active:bg-(--item-wash)',
  '[--item-wash:transparent] [&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:[--item-wash:var(--background-hover)]',
  // dark: the theme's hover layer (tint), lighter than the ground under it, as the navigation rows' wash
  'dark:[&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:[--item-wash:var(--tint)]',
  'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-ring',
  'not-has-[a,button]:focus-within:outline-solid not-has-[a,button]:focus-within:outline-1',
  'not-has-[a,button]:focus-within:outline-ring [&:focus:not(:focus-visible)]:outline-none',
  'max-narrow:px-2.5',
  // while a menu its own button opened is open (that button's `aria-haspopup=menu` and `aria-expanded=true`): lit as
  // the pointer lights it, so the row the menu belongs to stays marked while the open menu keeps the page from hovering
  'has-[[aria-haspopup=menu][aria-expanded=true]]:bg-background-hover',
  'dark:has-[[aria-haspopup=menu][aria-expanded=true]]:bg-tint',
].join(' ');

/**
 * A ghost or line row while a menu its own button opened is open: its wash 8 px in (its `::before`), the row itself
 * unfilled, as the pointer lights it; shown over a gliding list's rule that hides the rows' own wash, since that list's
 * one wash hides while a row's menu is open (`ITEM_GROUP`), so the two never double.
 */
const MENU_LIT_WASH = [
  'has-[[aria-haspopup=menu][aria-expanded=true]]:before:bg-muted!',
  'dark:has-[[aria-haspopup=menu][aria-expanded=true]]:before:bg-tint!',
].join(' ');

/*
 * A row in a list that glides (`ItemGroup`, a list group's rows, the notification list): while the list's one wash
 * shows (its `data-glide` fresh or on), or sleeps while the list scrolls (`asleep`), the row's own hover and keyboard
 * wash draws nothing under it: each of those washes below is written `not-in-[<that list>]:`, and its keyboard ring
 * stays. Only those washes: a fill the row wears for a state of its own (a create's just-made tint, a record list's
 * open row) stands whatever the list's wash does. Outside such a list the row washes itself, as before.
 */

/**
 * The root of each frame. `outline`: the card and its row (flex, 16 px, at least 60 px) on one box; `default`: the row
 * alone, the card the caller's. The row greys on hover (`background-hover`; dark the hover layer, `tint`); the outline of the
 * link stretched over it (1 px, the accent) rings it on keyboard focus and on focus-within for a row that IS its link;
 * a row holding a control of its own never rings for it (the control rings itself: `ItemOverlay`, the session's
 * action); pointer focus draws none. At or below 640 px (`narrow`): 10.67 px in. The frameless row's parts are 12 px
 * apart (8 px at or below 640 px), its corners the card's at its card's ends, its hairline 16 px in, as the theme's
 * Field draws it, and hidden on hover and press, and above a hovered or pressed next row that greys (a disabled row
 * hides none). While a menu the row's own button opened is open, the row stays lit as under the pointer (its grey or
 * wash, its hairlines hidden), so the row the menu belongs to stays marked; it clears as the menu closes.
 */
export const itemVariants = cva('group/item relative w-full min-w-0 text-accent-foreground', {
  variants: {
    variant: {
      default: [
        ROW,
        'gap-3 max-narrow:gap-2 first:rounded-t-card last:rounded-b-card',
        'not-last:after:absolute not-last:after:inset-x-4 not-last:after:bottom-0 not-last:after:z-raised',
        'not-last:after:h-hairline not-last:after:bg-hairline-subtle [&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:hover:after:hidden [&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:active:after:hidden',
        'data-[disabled]:not-last:hover:after:block data-[disabled]:not-last:active:after:block',
        // the line above a next row that greys: one that is a link or a button, or holds a control
        'has-[+[data-slot=item]:not([data-disabled]):is(a[href],button):hover]:after:hidden',
        'has-[+[data-slot=item]:not([data-disabled]):is(a[href],button):active]:after:hidden',
        'has-[+[data-slot=item]:not([data-disabled]):hover_:is(a[href],button,input,select,textarea,[role=button])]:after:hidden',
        'has-[+[data-slot=item]:not([data-disabled]):active_:is(a[href],button,input,select,textarea,[role=button])]:after:hidden',
        // lit by its open menu: its hairline and the one above it hidden, as under the pointer
        'has-[[aria-haspopup=menu][aria-expanded=true]]:after:hidden',
        'has-[+[data-slot=item]_[aria-haspopup=menu][aria-expanded=true]]:after:hidden',
      ].join(' '),
      // The ghost row: the root `a` (8 px corners, no fill) around a holder (8 px from its list, 8 px padding,
      // isolated) around a flex row (flex-start, 12 px apart, over the holder's ::before). The box 8 px in is that
      // ::before: grey on hover and press, a 1 px border on keyboard focus (the nearest grey, `track`), never the
      // outline (the root's outline-offset only).
      ghost: [
        'isolate flex items-start gap-3 rounded-lg px-4 focus-visible:outline-none',
        'before:absolute before:inset-y-0 before:inset-x-2 before:z-under before:rounded-lg',
        '[&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:hover:before:bg-muted [&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:active:before:bg-muted',
        'dark:[&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:hover:before:bg-tint dark:[&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:active:before:bg-tint',
        'focus-visible:before:border focus-visible:before:border-track',
        // In a list holding an unread row, every row of it keeps the unread dot's room before its words (30 px in, not
        // 16): the dot 8 px inside the wash and 8 px before the title, read and unread titles on one edge (not the
        // count row, whose dot is its own). A list that can hold unread rows says so on a box round its rows
        // (`data-unread-rows`, ListDetailList's `unreadRows`): there every row keeps the room whichever rows show, so a
        // search that hides the unread rows, or the last one read, moves no title.
        '[:has(>[data-unread])>&[data-size=md]]:ps-7.5 [[data-unread-rows]_&[data-size=md]]:ps-7.5',
        // On a touch screen the row, and the stretched control over it, is the touch size high at least
        // (lib/touch-kit.ts): the count row's 42 px and a one-line ghost row grow to 44 px. The card, line and status
        // rows are 44 px or more already.
        TOUCH_BOX,
        MENU_LIT_WASH,
      ].join(' '),
      // The line row: the root `a` (a 44 px grid, 8 px corners, isolated, its columns centred 8 px apart, 16 px in
      // before the selection column and an empty 18 px column at its end; on a phone 18 px in and a 13 px end). Its
      // wash (root::before, muted) shows on the row's own hover, but not while the pointer is on its checkbox or on a
      // mark (hovering a mark washes nothing), and never on press; on the keyboard the wash and an INSET 1 px ring
      // (`track`, as the ghost row), with the transparent 1 px outline that forced colours draw, on the row's own
      // focus, its stretched link's or a keyboard focus inside it, never a pointer's; 8 px in from either side
      // (`before:inset-x-2`, never edge to edge). Dark: the token's dark value.
      line: [
        'isolate flex min-h-11 py-1 items-center gap-2 rounded-lg ps-4 pe-6.5 max-narrow:ps-4.5 max-narrow:pe-5',
        'focus-visible:outline-none before:absolute before:inset-y-0 before:inset-x-2 before:z-under before:rounded-lg',
        'not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:hover:not-data-[disabled]:not-has-[[data-slot=item-control]:hover,[data-slot=item-media]:hover]:before:bg-muted',
        'dark:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:hover:not-data-[disabled]:not-has-[[data-slot=item-control]:hover,[data-slot=item-media]:hover]:before:bg-tint',
        'not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:focus-visible:before:bg-muted focus-visible:before:inset-ring-1 focus-visible:before:inset-ring-track',
        'dark:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:focus-visible:before:bg-tint',
        'focus-visible:before:outline-solid focus-visible:before:outline-1 focus-visible:before:-outline-offset-1',
        'focus-visible:before:outline-transparent',
        // a focus inside the row: the same, unless it is a pointer's (on the row or inside it)
        'not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:focus-within:not-[:focus:not(:focus-visible)]:not-has-[:focus:not(:focus-visible)]:before:bg-muted',
        'dark:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:focus-within:not-[:focus:not(:focus-visible)]:not-has-[:focus:not(:focus-visible)]:before:bg-tint',
        'focus-within:not-[:focus:not(:focus-visible)]:not-has-[:focus:not(:focus-visible)]:before:inset-ring-1',
        'focus-within:not-[:focus:not(:focus-visible)]:not-has-[:focus:not(:focus-visible)]:before:inset-ring-track',
        'focus-within:not-[:focus:not(:focus-visible)]:not-has-[:focus:not(:focus-visible)]:before:outline-solid',
        'focus-within:not-[:focus:not(:focus-visible)]:not-has-[:focus:not(:focus-visible)]:before:outline-1',
        'focus-within:not-[:focus:not(:focus-visible)]:not-has-[:focus:not(:focus-visible)]:before:-outline-offset-1',
        'focus-within:not-[:focus:not(:focus-visible)]:not-has-[:focus:not(:focus-visible)]:before:outline-transparent',
        'not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:[&:has(>[data-slot=item-overlay]:focus-visible)]:before:bg-muted',
        'dark:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:[&:has(>[data-slot=item-overlay]:focus-visible)]:before:bg-tint',
        '[&:has(>[data-slot=item-overlay]:focus-visible)]:before:inset-ring-1',
        '[&:has(>[data-slot=item-overlay]:focus-visible)]:before:inset-ring-track',
        '[&:has(>[data-slot=item-overlay]:focus-visible)]:before:outline-solid',
        '[&:has(>[data-slot=item-overlay]:focus-visible)]:before:outline-1',
        '[&:has(>[data-slot=item-overlay]:focus-visible)]:before:-outline-offset-1',
        '[&:has(>[data-slot=item-overlay]:focus-visible)]:before:outline-transparent',
        MENU_LIT_WASH,
      ].join(' '),
      // The Card's frame, its dark border too: 1 px in the resting border colour.
      outline: [
        ROW,
        'rounded-card bg-background ring-half ring-hairline-subtle shadow-xs dark:ring dark:ring-border',
        // the hover layer is see-through: in dark the card keeps its own fill and the layer is laid over it, so the
        // ground the card stands on never shows through
        '[--item-wash:var(--background)] dark:[&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:[--item-wash:var(--background)]',
        'dark:[&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:hover:bg-linear-to-b dark:hover:from-tint dark:hover:to-tint',
        'dark:[&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:active:bg-linear-to-b dark:active:from-tint dark:active:to-tint',
        // lit by its open menu in dark: its own fill tinted, the hover layer over the card's fill
        'dark:has-[[aria-haspopup=menu][aria-expanded=true]]:tinted-background',
      ].join(' '),
    },
    size: { md: '', sm: '' },
  },
  compoundVariants: [
    // The status row: 48 px (a 24 px minimum, 12 px above and below), 16 px in at every width, its mark and word 8 px
    // apart, 3 px corners on all four corners of every row, first, middle or last, its keyboard ring 1 px inside its
    // edge for its own focus and for a focus inside it alike; the minimum height and corners sit on the size's
    // attribute, so they outrank the frame's own (a token class the merge cannot pair), at its card's ends too, where
    // the frame rounds its first row's top and its last row's foot 10 px
    {
      variant: 'default',
      size: 'sm',
      class: [
        'data-[size=sm]:min-h-12 py-3 gap-2 focus-visible:-outline-offset-1 max-narrow:px-4',
        'not-has-[a,button]:focus-within:-outline-offset-1',
        'data-[size=sm]:rounded-t-xs data-[size=sm]:rounded-b-xs',
        'data-[size=sm]:first:rounded-t-xs data-[size=sm]:last:rounded-b-xs',
      ].join(' '),
    },
    // The count row: 42 px, 10 px in, centred, its parts 8 px apart, the mark 1 px outside its column on either side
    // (20 px, margin-inline -1px; the words at 36 px), the mark and the word in grey; on hover and press its whole box
    // greys in the rows' grey, with no box 8 px in. Its revealed action's words are the dark text colour, overriding
    // the composed Button's muted label; on the ROW's hover and press its Buttons' words darken too (the count and the
    // action's), the row's own word staying grey; never a disabled Button's (its own hover is not-disabled). Only the
    // row's OWN quiet end does: a Button in its end (`ItemActions`) whose words rest in the grey (the bare word, the
    // quiet pill: `text-muted-foreground`); a Button with an ink of its own (the accent fill, the outline), or one the
    // caller sets anywhere else in the row (a notification's Accept and Decline), keeps its ink.
    // On keyboard focus the row greys, rings inside in the accent and shows its action, whether focus is on its
    // stretched control (whose own outline is the 1 px outside) or on the row itself (its box's outline the outside 1
    // px).
    {
      variant: 'ghost',
      size: 'sm',
      class: [
        'min-h-10.5 px-2.5 items-center gap-2 text-muted-foreground before:inset-x-0 [&>[data-slot=item-media]]:-mx-px',
        '[&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:hover:before:bg-tint [&:is(a[href],button,:has(a[href],button,input,select,textarea,[role=button]))]:not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:active:before:bg-tint',
        'has-[[aria-haspopup=menu][aria-expanded=true]]:before:bg-tint!',
        '[&_[data-reveal]_[data-slot=button].text-muted-foreground_[data-slot=button-label]]:text-accent-foreground',
        'hover:[&>[data-slot=item-actions]_[data-slot=button].text-muted-foreground:not(:disabled)]:text-accent-foreground',
        'active:[&>[data-slot=item-actions]_[data-slot=button].text-muted-foreground:not(:disabled)]:text-accent-foreground',
        'not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:[&:has(>[data-slot=item-overlay]:focus-visible)]:before:bg-tint',
        '[&:has(>[data-slot=item-overlay]:focus-visible)]:before:inset-ring-1',
        '[&:has(>[data-slot=item-overlay]:focus-visible)]:before:inset-ring-ring',
        '[&:has(>[data-slot=item-overlay]:focus-visible)>[data-reveal]]:opacity-100',
        'not-in-[[data-item-glide]:is([data-glide=fresh],[data-glide=on],[data-glide=asleep])]:focus-visible:before:bg-tint',
        'focus-visible:before:border-0 focus-visible:before:outline-solid focus-visible:before:outline-1',
        'focus-visible:before:outline-ring focus-visible:before:inset-ring-1 focus-visible:before:inset-ring-ring',
        'focus-visible:[&>[data-reveal]]:opacity-100',
      ].join(' '),
    },
  ],
  defaultVariants: { variant: 'default', size: 'md' },
});

/**
 * A row that leads nowhere: no grey on hover or press (a frameless row keeps its line), and its keyboard ring the
 * disabled form's grey (track-hover).
 */
const DISABLED = [
  'data-[disabled]:hover:bg-transparent data-[disabled]:active:bg-transparent',
  'data-[disabled]:focus-visible:outline-track-hover data-[disabled]:focus-within:outline-track-hover',
].join(' ');

type ItemVariant = NonNullable<VariantProps<typeof itemVariants>['variant']>;
type ItemSize = NonNullable<VariantProps<typeof itemVariants>['size']>;

/** An unread row's word for a reader, handed to its stretched control; undefined in a read row. */
const UnreadContext = createContext<string | undefined>(undefined);

export function Item({
  className,
  variant,
  size,
  disabled = false,
  unread = false,
  unreadLabel = 'Unread',
  asChild = false,
  ref,
  ...props
}: ComponentProps<'div'> &
  VariantProps<typeof itemVariants> & {
    /** Draw the row on the caller's own element (an `li`, or the link or button the whole row is). */
    asChild?: boolean;
    /** A row that leads nowhere: its media and words at half, no grey under the pointer (give it no link). */
    disabled?: boolean;
    /**
     * A record not yet seen: an accent dot in the row's leading gutter and the title in the strong weight, described as
     * `unreadLabel` to a reader. Read and unread rows lay out alike: the dot takes no room (in a ghost row's list
     * holding an unread row,
     * every row keeps the dot's room, so the titles start on one edge; in a ListDetailList given `unreadRows`, every
     * ghost row keeps it whichever rows a search leaves showing).
     */
    unread?: boolean;
    /** What an unread row says to a reader, as its description. */
    unreadLabel?: string;
  }) {
  const value: ItemVariant = variant ?? 'default';
  const measure: ItemSize = size ?? 'md';
  const Root = asChild ? Slot.Root : 'div';
  const said = unread ? unreadLabel : undefined;
  // a bare list of rows (no ItemGroup round them) glides too: its rows hold the glide on it
  const hold = useCallback(
    (row: HTMLDivElement | null) => {
      const release = row ? holdBareList(row) : undefined;
      const callerRelease = setRef(ref, row);
      return () => {
        release?.();
        if (typeof callerRelease === 'function') callerRelease();
        else setRef(ref, null);
      };
    },
    [ref],
  );
  return (
    <UnreadContext.Provider value={said}>
      <Root
        ref={hold}
        data-slot="item"
        data-variant={value}
        data-size={measure}
        data-disabled={disabled ? '' : undefined}
        data-unread={unread ? '' : undefined}
        {...(said ? { 'aria-description': said } : {})}
        className={cn(itemVariants({ variant: value, size: measure }), DISABLED, className)}
        {...props}
      />
    </UnreadContext.Provider>
  );
}

/** The props `Item` takes, by name. */
export type ItemProps = ComponentProps<typeof Item>;

/**
 * The list's one wash (its `::before`, placed by `useRowGlide`): the rows' own wash, travelling from row to row under
 * the pointer and the keyboard's visible focus on the fast step and the enter curve, instead of each row lighting on
 * its own; it fades in where it first stands (the enter timing) and out where it was (the exit timing), and under
 * reduced motion only fades. By the lit row's frame (`data-glide-look`, written as a row is lit): `inset`, a ghost or
 * line row's wash, 8 px in from either side, the muted grey (dark: the hover layer), 8 px corners; `edge`, the compact
 * ghost row's, edge to edge in the hover layer, 8 px corners; `card`, a card's row's, edge to edge in the row's own grey
 * (dark: the hover layer) and the row's own corners (the card's at its ends, square between, a status row's 3 px),
 * which travel with it. A line row's checkbox or mark under the pointer puts it out
 * (`data-glide-quiet`), as the row lights nothing there. While a row's own menu is open the wash goes at once and that
 * row shows its own, lit, so the two never double.
 */
const ITEM_GROUP = [
  'relative isolate [--glide-x:0px] [--glide-y:0px] [--glide-w:0px] [--glide-h:0px] [--glide-radius:0px]',
  'before:absolute before:z-under before:top-0 before:left-0 before:pointer-events-none before:rounded-lg',
  'before:w-(--glide-w) before:h-(--glide-h) before:translate-x-(--glide-x) before:translate-y-(--glide-y)',
  'before:bg-muted dark:before:bg-tint data-[glide-look=edge]:before:bg-tint',
  'data-[glide-look=card]:before:bg-background-hover dark:data-[glide-look=card]:before:bg-tint',
  'data-[glide-look=card]:before:rounded-(--glide-radius)',
  'data-[glide-look=inset]:before:translate-x-[calc(var(--glide-x)+--spacing(2))]',
  'data-[glide-look=inset]:before:w-[calc(var(--glide-w)-(--spacing(4)))]',
  'before:opacity-0 before:transition-[opacity] before:motion-exit',
  'data-[glide=fresh]:before:opacity-100 data-[glide=fresh]:before:motion-enter',
  'data-[glide=on]:before:opacity-100 data-[glide=on]:before:transition-[translate,width,height,border-radius,opacity]',
  'data-[glide=on]:before:duration-fast data-[glide=on]:before:ease-enter',
  'data-[glide-quiet]:before:opacity-0!',
  // a row's own menu open: the wash goes at once, the lit row showing its own (never two washes on one row)
  'has-[[aria-haspopup=menu][aria-expanded=true]]:before:opacity-0!',
  'has-[[aria-haspopup=menu][aria-expanded=true]]:before:transition-none',
].join(' ');

/** The rows a glide lights: every Item (its root wears the `group/item` class, whatever its slot is called). */
const ITEM_ROWS = '.group\\/item';
/** Where a line row lights nothing: its checkbox and its marks, each answering the pointer itself. */
const QUIET_PARTS = '[data-variant=line] [data-slot=item-control], [data-variant=line] [data-slot=item-media]';

/** A row or a list: the data hooks the glide reads and writes, by name. */
type Hooked = HTMLElement & {
  dataset: DOMStringMap & {
    slot?: string | undefined;
    variant?: string | undefined;
    size?: string | undefined;
    glideLook?: string | undefined;
    itemGlide?: string | undefined;
  };
};

/** The look of a lit row's wash: a card's row's runs edge to edge in its own corners, the compact ghost row's edge to edge, the others' 8 px in. */
const lookOf = (row: Hooked) =>
  row.dataset.variant === 'default'
    ? 'card'
    : row.dataset.variant === 'ghost' && row.dataset.size === 'sm'
      ? 'edge'
      : 'inset';

/**
 * The rows the glide never stands on: a row that answers no press (it is no link or button and holds no control: it is
 * only read), an outlined row (a card of its own), a disabled row and a row leaving the list.
 */
const ITEM_UNLIT = [
  `:not(:is(a[href], button, [role=button], [role=link], :has(${ROW_CONTROL})))`,
  '[data-variant=outline]',
  '[data-disabled]',
  '[data-leaving]',
  '[data-leaving] *',
].join(', ');

/** What a list of Item rows glides on: every Item, each lit on its own box, its look written on the list as it lights. */
const ITEM_GLIDE = {
  rows: ITEM_ROWS,
  wash: (row: HTMLElement) => {
    const host = row.parentElement?.closest<Hooked>('[data-item-glide]');
    if (host && !row.matches('[aria-current]')) host.dataset.glideLook = lookOf(row);
    return row;
  },
  unlit: ITEM_UNLIT,
};

/** The glide of a list of Item rows (lib/row-glide.ts) held on `host` until the returned call lets it go. */
function glideItems(host: Hooked): () => void {
  host.dataset.itemGlide = '';
  const quiet = (event: globalThis.PointerEvent) => {
    if (event.pointerType === 'touch') return;
    host.toggleAttribute('data-glide-quiet', event.target instanceof Element && !!event.target.closest(QUIET_PARTS));
  };
  const release = glideRows(host, () => ITEM_GLIDE);
  host.addEventListener('pointerover', quiet);
  return () => {
    release();
    host.removeEventListener('pointerover', quiet);
    host.removeAttribute('data-glide-quiet');
    delete host.dataset.glideLook;
    delete host.dataset.itemGlide;
  };
}

/**
 * The glide of a list of Item rows, for the list's callback ref. A row that answers no press, an outlined row, a
 * disabled row and a row leaving the list never take it.
 */
function useItemGlide(): (host: HTMLElement | null) => (() => void) | undefined {
  return useCallback((host: HTMLElement | null) => (host ? glideItems(host) : undefined), []);
}

/** A bare list its own rows glide (no ItemGroup round them): the rows on it, and the call that lets it go. */
const bareLists = new WeakMap<HTMLElement, { rows: Set<HTMLElement>; release: () => void }>();

/**
 * A bare list's glide, held by its rows: `ItemGroup`'s wash and classes put on the list by its first row that glides
 * (only the classes it lacks; `relative` only on a list that is not positioned already, and put back if the list's own
 * classes are rewritten) and let go with its last row. Read a moment after the rows are drawn (a list round them that
 * glides, ItemGroup or a record list, is held by then): a list inside one hosts nothing, nor does a list of outlined rows
 * alone, nor anything that is not a list (a `ul` or `ol` of rows, or of `li`s each holding a row; a `role="list"`).
 */
function holdBareList(row: HTMLElement): () => void {
  let held: HTMLElement | null = null;
  let live = true;
  queueMicrotask(() => {
    // the row's list: its parent, or the list round the caller's own `li` it stands in
    const parent = row.parentElement;
    const list = parent?.matches('li:not(.group\\/item)') ? parent.parentElement : parent;
    if (!live || !list || !row.isConnected || row.matches('[data-variant=outline]')) return;
    const entry = bareLists.get(list);
    if (entry) {
      entry.rows.add(row);
      held = list;
      return;
    }
    if (!list.matches('ul, ol, [role=list]') || list.closest('[data-glide], [data-item-glide]')) return;
    const words = ITEM_GROUP.split(' ').filter((word) => word !== 'relative');
    const added = new Set<string>();
    const dress = () => {
      for (const word of words)
        if (!list.classList.contains(word)) {
          list.classList.add(word);
          added.add(word);
        }
    };
    dress();
    if (getComputedStyle(list).position === 'static') {
      list.classList.add('relative');
      words.push('relative');
      added.add('relative');
    }
    // the list's own classes rewritten (its caller's className changed): its glide's put back
    const watch = new MutationObserver(dress);
    watch.observe(list, { attributes: true, attributeFilter: ['class'] });
    const release = glideItems(list);
    bareLists.set(list, {
      rows: new Set([row]),
      release: () => {
        watch.disconnect();
        release();
        list.classList.remove(...added);
        if (list.classList.length === 0) list.removeAttribute('class');
        for (const name of ['x', 'y', 'w', 'h', 'radius']) list.style.removeProperty(`--glide-${name}`);
        if (list.style.length === 0) list.removeAttribute('style');
      },
    });
    held = list;
  });
  return () => {
    live = false;
    const entry = held ? bareLists.get(held) : undefined;
    if (!held || !entry) return;
    entry.rows.delete(row);
    if (entry.rows.size > 0) return;
    entry.release();
    bareLists.delete(held);
  };
}

/**
 * A list of Item rows with ONE hover wash that glides from row to row under the pointer and the keyboard's focus.
 *
 * The list round a column of rows (`ghost`, `line`, a card's `default` rows): instead of each row lighting on its own,
 * one wash travels to the row under the pointer or the keyboard's visible focus, on the theme's fast step, fading in
 * where it first stands and out when the pointer leaves the list; the rows' own wash hides under it. While a row's own
 * menu is open, that row keeps its own wash lit and the list's one wash hides. A row that answers no press (no link,
 * button or control in it), an outlined row (`outline`, a card of its own) and a disabled row never take it. `asChild`
 * draws it on the caller's own list element (a `ul`, its rows the `li`s). It adds no box of its own: the rows lay out
 * as they would without it. A card's list (`CardList`) and a list group's rows (`ListGroupContent`) glide already, and
 * a bare `ul` of Items glides by itself: ItemGroup is for a list element of your own that is no `ul`, or to say so.
 */
export function ItemGroup({
  asChild = false,
  className,
  ref,
  ...props
}: ComponentProps<'div'> & {
  /** Draw the list on the caller's own element (a `ul` of `li` rows). */
  asChild?: boolean;
}) {
  const glide = useItemGlide();
  const both = useCallback(
    (host: HTMLDivElement | null) => {
      const release = glide(host);
      const callerRelease = setRef(ref, host);
      return () => {
        release?.();
        if (typeof callerRelease === 'function') callerRelease();
        else setRef(ref, null);
      };
    },
    [glide, ref],
  );
  const Root = asChild ? Slot.Root : 'div';
  return <Root ref={both} data-slot="item-group" className={cn(ITEM_GROUP, className)} {...props} />;
}

/** The props `ItemGroup` takes, by name. */
export type ItemGroupProps = ComponentProps<typeof ItemGroup>;

/** What an ItemOverlay takes beside a button's own props: its name, unless `asChild` draws it on the caller's link. */
export type ItemOverlayProps = ComponentProps<'button'> &
  (
    | ({ asChild?: false } & (
        | {
            /** The row's name for assistive technology; this or `aria-labelledby` is required. */
            'aria-label': string;
          }
        | {
            /** The id of the row's title, which names the row; this or `aria-label` is required. */
            'aria-labelledby': string;
          }
      ))
    | { /** Drawn on your own link (which names itself), not a `button`. */ asChild: true }
  );

/**
 * An invisible control over the whole row that makes it clickable; name it with aria-label.
 *
 * The row's own control, stretched over it (absolute at inset 0, the row's corners declared `inherit`, nothing painted)
 * and under its parts, which sit above it: the row's first tab stop. Its keyboard ring (1 px, the accent) is the row's,
 * raised over its neighbours' hairlines; a control inside the row (the session's action) holds the next stop and rings
 * itself. It holds no words, so its name is required by type: `aria-label`, or `aria-labelledby` the row's title.
 * `asChild` draws it on the caller's link, which names itself.
 */
export function ItemOverlay({ className, asChild = false, onPointerEnter, ...props }: ItemOverlayProps) {
  const Root = asChild ? Slot.Root : 'button';
  // In an unread row the control a reader lands on says so too (its own description wins).
  const unread = useContext(UnreadContext);
  return (
    <Root
      data-slot="item-overlay"
      {...(asChild ? {} : { type: 'button' as const })}
      {...(unread ? { 'aria-description': unread } : {})}
      className={cn(
        'absolute inset-0 rounded-[inherit]',
        'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-ring focus-visible:z-3',
        // In a line row the ring is the row's inset one, and the link stays under the box beside it.
        'group-data-[variant=line]/item:focus-visible:outline-none group-data-[variant=line]/item:focus-visible:z-auto',
        className,
      )}
      // The overlay lies over the row's title (a press on the words opens the row), so the pointer never reaches the
      // title: the overlay names the title's whole words while they are cut.
      onPointerEnter={(event: PointerEvent<HTMLButtonElement>) => {
        titleWhenCut(event, event.currentTarget.parentElement?.querySelector('[data-slot="item-title"]'));
        onPointerEnter?.(event);
      }}
      {...props}
    />
  );
}

/**
 * The selection slot of a line row (18 by 22 px, its 14 px box 4 px in, at the slot's end): it holds the caller's
 * Checkbox, a sibling of the row's link, above it. Hidden at rest (opacity 0), shown on the row's hover and press,
 * while the keyboard is on the row or its link, while the box holds the focus and while it is checked (a selected row keeps its box). On the row's
 * hover and press an unchecked live box takes the accent border its own hover draws (hue-blue-edge, #0027de
 * in light and #2960ff in dark).
 */
const SELECT = [
  'relative flex h-5.5 w-4.5 shrink-0 items-center ps-1',
  // in a row whose labels fold under its title on a phone: at the row's top, 6 px down, within a pixel of centred on
  // the title's 36 px line
  'group-data-[variant=line]/item:group-has-[>[data-slot=item-content]>[data-slot=item-labels]]/item:max-narrow:self-start',
  'group-data-[variant=line]/item:group-has-[>[data-slot=item-content]>[data-slot=item-labels]]/item:max-narrow:mt-1.5',
  'group-hover/item:[&_[data-slot=checkbox]:not(:checked,[data-disabled])]:border-hue-blue-edge',
  'group-active/item:[&_[data-slot=checkbox]:not(:checked,[data-disabled])]:border-hue-blue-edge',
].join(' ');

/** The box hidden at rest and shown as above — the slot's default (`reveal`); shown at rest on a touch screen. */
const SELECT_REVEAL = [
  'opacity-0 group-hover/item:opacity-100 group-active/item:opacity-100 group-focus-visible/item:opacity-100',
  'group-has-[>[data-slot=item-overlay]:focus-visible]/item:opacity-100 focus-within:opacity-100 has-checked:opacity-100',
  // a touch screen brings no pointer to show it: shown there (lib/touch-kit.ts's `touch:`)
  'touch:opacity-100',
].join(' ');

/**
 * A line row's selection slot: put the caller's `Checkbox` (named, e.g. "Select OPS-7") in it. `reveal` (the default)
 * hides the box until the pointer, the keyboard or a check, as `ItemActions reveal` does its end; `reveal={false}` shows
 * it at rest, where the caller's list always shows its boxes (a settings table at 768 px).
 */
export function ItemControl({
  className,
  reveal = true,
  ...props
}: ComponentProps<'div'> & {
  /**
   * The box hidden until the pointer, the keyboard or a check (the default; shown at rest on a touch screen); `false`
   * shows it at rest.
   */
  reveal?: boolean;
}) {
  return <div data-slot="item-control" className={cn(SELECT, reveal && SELECT_REVEAL, className)} {...props} />;
}

/** The props `ItemControl` takes, by name. */
export type ItemControlProps = ComponentProps<typeof ItemControl>;

/**
 * The tile or picture at the row's start (a positioned holder), never shrinking: an icon tile's words start 12 px after
 * it (8 px at or below 640 px), a picture's 16 px after it at every width (`variant="image"`: the session's device). In
 * a frameless row the row's own gap sets the tile apart; in a ghost row too, the picture 12 px down its column (not in
 * the 42 px count row). A picture in a frameless row stands 16 px from its words too: the row's 12 px plus 4 px of its
 * own, or 8 px plus 8 px at or below 640 px. In a disabled row it is at half opacity and grey.
 * Its top padding and its start and end margins are each set by ONE plain class reading a variable of its own
 * (`--item-media-top`, `--item-media-start`, `--item-media-end`), the variable given per row, size and width; so a
 * caller's plain `pt-*`, `ms-*` or `me-*` replaces that class and wins in every row and at every width.
 */
export const itemMediaVariants = cva(
  [
    'relative flex shrink-0 items-center justify-center',
    'pt-(--item-media-top) ms-(--item-media-start) me-(--item-media-end)',
    '[--item-media-top:0] [--item-media-start:0] [--item-media-end:0]',
    'group-data-[variant=ghost]/item:[--item-media-end:0]',
    'group-data-[variant=ghost]/item:group-data-[size=md]/item:[--item-media-top:--spacing(3)]',
    'group-data-[disabled]/item:opacity-disabled group-data-[disabled]/item:grayscale',
    // in a line row whose labels fold under its title on a phone: at the row's top, on the title's 36 px line
    'group-data-[variant=line]/item:group-has-[>[data-slot=item-content]>[data-slot=item-labels]]/item:max-narrow:self-start',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          '[--item-media-end:--spacing(3)] max-narrow:[--item-media-end:--spacing(2)]',
          'group-data-[variant=default]/item:[--item-media-end:0]',
        ].join(' '),
        image: [
          '[--item-media-end:--spacing(4)] group-data-[variant=default]/item:[--item-media-end:--spacing(1)]',
          'group-data-[variant=default]/item:max-narrow:[--item-media-end:--spacing(2)]',
        ].join(' '),
        // A line row's mark (16 px columns 36 px tall), its own pointer target (a mark can open the caller's menu):
        // each answers the pointer on ITSELF (a pointer on the row moves none): grey, the page's text colour on its own
        // hover and press; `dim` takes it to 0.7 brightness there in 150 ms (the status and the assignee, never the
        // priority). In the title's column it sits at the column's end, 4 px in. On a touch screen a mark that is no
        // control and holds none (an assignee's avatar that only shows who) lets a press through to the row's own
        // control under it (`ItemOverlay`), so a finger on the mark opens the row as one beside it does.
        mark: [
          'min-w-4 h-9 text-muted-foreground transition-[color,filter] duration-base ease-standard',
          'hover:text-accent-foreground active:text-accent-foreground',
          'data-[dim]:hover:brightness-70 data-[dim]:active:brightness-70',
          '[&:not(:is(a,button,[role=button],[aria-haspopup],[tabindex])):not(:has(a,button,input,select,textarea,[role=button],[role=checkbox],[role=switch],[role=combobox],[aria-haspopup],[tabindex]))]:touch:pointer-events-none',
          'in-data-[slot=item-content]:[--item-media-start:auto]',
          'in-data-[slot=item-content]:[--item-media-end:--spacing(1)]',
        ].join(' '),
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

/**
 * A tile or a picture at the row's start: `variant="image"` for a picture (a device, a person), else an icon tile;
 * `variant="mark"` a line row's 16 px mark (`dim`: it dims under its own pointer, as a status's mark does). A
 * `className` overrides its spacing: a plain `pt-0` or `me-2.5` takes the place of the row's own top padding or gap
 * after it, in every row and at every width.
 */
export function ItemMedia({
  className,
  variant,
  dim = false,
  ...props
}: ComponentProps<'div'> &
  VariantProps<typeof itemMediaVariants> & {
    /**
     * A pointer behaviour: a line row's mark that dims under its own pointer and press (a status's, an assignee's;
     * never a priority's).
     */
    dim?: boolean;
  }) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant ?? 'default'}
      data-dim={dim ? '' : undefined}
      className={cn(itemMediaVariants({ variant }), className)}
      {...props}
    />
  );
}

/** The props `ItemMedia` takes, by name. */
export type ItemMediaProps = ComponentProps<typeof ItemMedia>;

/**
 * The column of words after the media; put an ItemTitle in it, then an optional ItemDescription.
 *
 * The row's words: a wrapping column taking the room left, 2 px apart in a link row and in a card's row holding its
 * stretched link (the title over its grey line), 2 px in a row holding a button (the title over the status line); in a
 * ghost row 2 px apart, 10 px from its top and foot. At half opacity in a disabled row. Its words are never wider than
 * the room (`*:max-w-full`): the wrapping column sizes its line to its longest child, so without the cap a long title
 * would run past a narrow column and its ellipsis would never show. A `className` overrides its spacing: a plain `py-0`
 * or `me-0` takes the place of the row's own padding or end margin, in every row.
 */
export function ItemContent({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        'flex min-w-0 grow flex-col flex-wrap gap-0.5 *:max-w-full in-[a]:gap-0.5 group-has-[>a]/item:gap-0.5',
        // Its block padding and end margin: one plain class each, reading the column's own variable, given per row.
        'py-(--item-content-y) me-(--item-content-end) [--item-content-y:0] [--item-content-end:0]',
        'group-data-[variant=ghost]/item:gap-0.5 group-data-[variant=ghost]/item:[--item-content-y:--spacing(2.5)]',
        'group-data-[variant=ghost]/item:flex-nowrap',
        // A line row's title column (36 px, its title and the assignee's mark 8 px apart, 5 px past the next column's
        // gap).
        'group-data-[variant=line]/item:flex-row group-data-[variant=line]/item:flex-nowrap group-data-[variant=line]/item:items-center',
        'group-data-[variant=line]/item:gap-2 group-data-[variant=line]/item:min-h-9',
        'group-data-[variant=line]/item:[--item-content-end:--spacing(-1)]',
        // Holding the row's labels on a phone: at the row's top, the title's line, then the labels' own line under it.
        'group-data-[variant=line]/item:max-narrow:has-[>[data-slot=item-labels]]:flex-wrap',
        'group-data-[variant=line]/item:max-narrow:has-[>[data-slot=item-labels]]:content-start',
        'group-data-[variant=line]/item:max-narrow:has-[>[data-slot=item-labels]]:gap-y-0',
        'group-data-[variant=line]/item:max-narrow:has-[>[data-slot=item-labels]]:self-start',
        'group-data-[disabled]/item:opacity-disabled',
        className,
      )}
      {...props}
    />
  );
}

/** The props `ItemContent` takes, by name. */
export type ItemContentProps = ComponentProps<typeof ItemContent>;

/**
 * An unread row's title (the row's `data-unread`): the strong weight (600), and its dot, the title's own ::before taken
 * out of the flow (so read and unread rows lay out alike) — 6 px, round, in the accent, set in the row's leading gutter
 * and centred on the title's first line (half its line height less half the dot down from the line's top). Its
 * containing block is the row (the title and its column are never positioned), so the title's ellipsis never clips it.
 * In the gutter: 4 px in on a card's row and an outlined row (2 px at or below 640 px), where they are 16 and 10 px in;
 * 6 px in on a line row (its washed box starts 8 px in), ending 4 px before its first part (16 px in; 6 px before it on
 * a phone's line row, 18 px in), so the dot stands clear of the status mark; 2 px in on the 42 px count row (10 px in,
 * washed edge to edge). A ghost row's list holding an unread row keeps the dot its own room on every row: the dot 16 px
 * in (8 px inside the wash, as the words were), the words 30 px in (8 px after it).
 */
const UNREAD = [
  'group-data-[unread]/item:font-semibold',
  'group-data-[unread]/item:before:absolute group-data-[unread]/item:before:size-1.5 group-data-[unread]/item:before:rounded-full',
  'group-data-[unread]/item:before:bg-primary group-data-[unread]/item:before:mt-[calc((1lh-(--spacing(1.5)))/2)]',
  'group-data-[unread]/item:before:start-1 group-data-[unread]/item:max-narrow:before:start-0.5',
  'group-data-[variant=ghost]/item:group-data-[unread]/item:before:start-4',
  'group-data-[variant=ghost]/item:group-data-[size=sm]/item:group-data-[unread]/item:before:start-0.5',
  'group-data-[variant=line]/item:group-data-[unread]/item:before:start-1.5',
  'group-data-[variant=line]/item:group-data-[unread]/item:max-narrow:before:start-1.5',
].join(' ');

/**
 * The row's main words, first in ItemContent, on one line cut with an ellipsis.
 *
 * 13 px medium on its normal line height, cut with an ellipsis: in a link row and a card's row holding its stretched
 * link, the page's text colour; in a row holding a button or no control, the softer one, as in a ghost row; in the
 * count row, weight 450 in grey. `asChild` sets it on the caller's own element (a heading). In an `unread` row it takes
 * the strong weight and the row's accent dot in the leading gutter. A `className` overrides its spacing: a plain `me-*`
 * takes the place of a line row's own gap after it.
 */
export function ItemTitle({
  className,
  asChild = false,
  onPointerEnter,
  ...props
}: ComponentProps<'span'> & {
  /** Draw the title on the caller's own element (a heading), merging the title's props onto it. */
  asChild?: boolean;
}) {
  const Root = asChild ? Slot.Root : 'span';
  return (
    <Root
      data-slot="item-title"
      className={cn(
        'block min-w-0 truncate text-base leading-auto font-medium text-secondary-foreground',
        'in-[a]:text-accent-foreground',
        'group-has-[>a]/item:text-accent-foreground',
        'group-data-[variant=ghost]/item:text-secondary-foreground',
        'group-data-[variant=ghost]/item:group-data-[size=sm]/item:font-book',
        'group-data-[variant=ghost]/item:group-data-[size=sm]/item:text-muted-foreground',
        // A line row's title (cut in its column) stands 16 px from the assignee's mark (the spacer's two gaps): its end
        // margin one plain class reading the title's own variable, given in the line row.
        'me-(--item-title-end) [--item-title-end:0] group-data-[variant=line]/item:[--item-title-end:--spacing(2)]',
        // Before a line row's labels: the title takes the room left (from none, so on a phone the assignee's mark keeps
        // its line beside it), the labels standing at the column's end; on a phone, where they fold under it, the
        // title keeps the row's 36 px line.
        'group-data-[variant=line]/item:has-[~[data-slot=item-labels]]:grow',
        'group-data-[variant=line]/item:has-[~[data-slot=item-labels]]:basis-0',
        'group-data-[variant=line]/item:has-[~[data-slot=item-labels]]:max-narrow:leading-9',
        UNREAD,
        className,
      )}
      onPointerEnter={withCutTitle(onPointerEnter)}
      {...props}
    />
  );
}

/** The props `ItemTitle` takes, by name. */
export type ItemTitleProps = ComponentProps<typeof ItemTitle>;

/** The id column's width, written on the list that holds the line rows (`--item-id-width`), read by each row's id. */
const ID_WIDTH = '--item-id-width';
const idsDue = new WeakSet<HTMLElement>();
/** The lists that measure again once the page's fonts have loaded (a font that loads late widens the ids). */
const idsOnFonts = new WeakSet<HTMLElement>();

/**
 * The list whose line rows share one id column: the holder of a list's groups (`ListGroup`), so every group's ids
 * line up, else the rows' own parent (the `ul` round them, past an `li` holding a row).
 */
function idListOf(row: HTMLElement): HTMLElement | null {
  const groups = row.closest('[data-slot="list-group"]')?.parentElement;
  if (groups) return groups;
  const parent = row.parentElement;
  return parent?.tagName === 'LI' ? parent.parentElement : parent;
}

/**
 * The list's id column as wide as its widest id, rounded up to the whole pixel, so every title down the list starts
 * at one edge: the column's width cleared, each line row's id read at its own width, the widest written back.
 */
function measureIds(list: HTMLElement) {
  list.style.removeProperty(ID_WIDTH);
  let widest = 0;
  for (const id of list.querySelectorAll<HTMLElement>(
    '[data-slot="item"][data-variant="line"] > [data-slot="item-description"]',
  ))
    widest = Math.max(widest, id.getBoundingClientRect().width);
  if (widest <= 0) return;
  // written as a style's own declaration, the variable the ids' class reads (`min-w-(--item-id-width)`)
  const column = { '--item-id-width': `${Math.ceil(widest)}px` };
  for (const [name, value] of Object.entries(column)) list.style.setProperty(name, value);
}

/** Measures the list's id column once the render that added, changed or removed an id is done, before it is painted. */
function holdIds(list: HTMLElement) {
  if (!idsDue.has(list)) {
    idsDue.add(list);
    queueMicrotask(() => {
      idsDue.delete(list);
      if (list.isConnected) measureIds(list);
    });
  }
  if (idsOnFonts.has(list)) return;
  idsOnFonts.add(list);
  list.ownerDocument.fonts?.ready.then(() => {
    if (list.isConnected) measureIds(list);
  });
}

export function ItemDescription({ className, ref, ...props }: ComponentProps<'span'>) {
  const own = useRef<HTMLSpanElement | null>(null);
  const held = useCallback(
    (node: HTMLSpanElement | null) => {
      own.current = node;
      setRef(ref, node);
    },
    [ref],
  );
  useLayoutEffect(() => {
    const row = own.current?.parentElement as Hooked | null | undefined;
    if (row?.dataset.slot !== 'item' || row.dataset.variant !== 'line') return;
    const list = idListOf(row);
    if (!list) return;
    holdIds(list);
    return () => holdIds(list);
  });
  return (
    <span
      ref={held}
      data-slot="item-description"
      className={cn(
        'block min-w-0 text-sm leading-auto font-book text-muted-foreground wrap-break-word',
        'group-data-[variant=line]/item:text-base group-data-[variant=line]/item:whitespace-nowrap group-data-[variant=line]/item:shrink-0',
        'group-data-[variant=line]/item:tracking-tight group-data-[variant=line]/item:min-w-(--item-id-width)',
        // in a line row whose labels fold under its title on a phone: at the row's top, on the title's 36 px line
        'group-data-[variant=line]/item:group-has-[>[data-slot=item-content]>[data-slot=item-labels]]/item:max-narrow:self-start',
        'group-data-[variant=line]/item:group-has-[>[data-slot=item-content]>[data-slot=item-labels]]/item:max-narrow:leading-9',
        className,
      )}
      {...props}
    />
  );
}

/** The props `ItemDescription` takes, by name. */
export type ItemDescriptionProps = ComponentProps<typeof ItemDescription>;

/**
 * The row's labels (a label's Badge, a tag's chip, each the caller's), as one run of chips 6 px apart, each kept whole.
 * In a line row they stand at the end of the title's column, after the title, which is cut first; on a phone they fold
 * under the title onto a line of their own, wrapping when they need more than one, and the row grows to hold them
 * (10 px under them). In any other row they stand in the words' column, under the words, wrapping.
 */
const LABELS = [
  'flex min-w-0 flex-wrap items-center gap-1.5 *:shrink-0',
  // in a line row 8 px before what follows: the assignee's mark in the column (its gap), or, last in the column, the
  // row's end (the column runs 4 px into the row's gap, so 4 px of its own)
  'group-data-[variant=line]/item:shrink-0 group-data-[variant=line]/item:flex-nowrap',
  'group-data-[variant=line]/item:last:me-1',
  'group-data-[variant=line]/item:max-narrow:me-0',
  'group-data-[variant=line]/item:max-narrow:basis-full group-data-[variant=line]/item:max-narrow:order-last',
  'group-data-[variant=line]/item:max-narrow:flex-wrap group-data-[variant=line]/item:max-narrow:pb-2.5',
].join(' ');

/**
 * A row's labels, in its `ItemContent` after the title (and before a line row's assignee mark): `<ItemLabels><Badge
 * variant="outline"><BadgeLabel>Bug</BadgeLabel></Badge></ItemLabels>`. On a desktop window a line row's labels stand
 * at the title's end on its line; on a phone they fold under the title, so the title keeps its room; never squeezed.
 */
export function ItemLabels({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="item-labels" className={cn(LABELS, className)} {...props} />;
}

/** The props `ItemLabels` takes, by name. */
export type ItemLabelsProps = ComponentProps<typeof ItemLabels>;

/**
 * Plain words at the end (a value): 12 px at weight 450 in grey, on one line, cut with an ellipsis when the row is
 * narrower than they are (with their whole words on hover while cut); in a disabled row the paler grey, in dark too
 * (the row's dark text colour never overrides it).
 */
const TEXT = [
  'min-w-0 truncate text-sm leading-auto font-book text-muted-foreground',
  'group-data-[disabled]/item:text-subtle-foreground',
].join(' ');

/**
 * Plain words at the row's end (a role, a count): `ItemActions` sets a bare string or number child in one.
 * `variant="destructive"` draws a value that warns (failed, overdue, blocked) in the red the theme gives a word on the page
 * (`hue-red`, the destructive ink) in place of the grey.
 */
export function ItemText({
  className,
  variant = 'default',
  onPointerEnter,
  ...props
}: ComponentProps<'span'> & {
  /** The value's ink, in the theme's status words: `default` the row's grey, `destructive` the red of a value that warns. */
  variant?: 'default' | 'destructive';
}) {
  return (
    <span
      data-slot="item-text"
      className={cn(TEXT, variant === 'destructive' && 'text-hue-red', className)}
      onPointerEnter={withCutTitle(onPointerEnter)}
      {...props}
    />
  );
}

/** The props `ItemText` takes, by name. */
export type ItemTextProps = ComponentProps<typeof ItemText>;

/**
 * The trailing meta: 12 px at weight 450 in grey, on one line that never wraps and never shrinks, its parts 8 px apart
 * and centred; in a disabled row the paler grey. 12 px from the words in an outlined row (8 px at or below 640 px), by
 * the row's own gap in the others; in a ghost row level with the title's line (10 px down, as the words' column is).
 */
const META = [
  'flex shrink-0 items-center gap-2 whitespace-nowrap text-sm leading-auto font-book text-muted-foreground',
  'group-data-[disabled]/item:text-subtle-foreground',
  // Its start margin and top padding: one plain class each, reading the meta's own variable, given per row.
  'ms-(--item-meta-start) pt-(--item-meta-top) [--item-meta-start:0] [--item-meta-top:0]',
  'group-data-[variant=outline]/item:[--item-meta-start:--spacing(3)]',
  'group-data-[variant=outline]/item:max-narrow:[--item-meta-start:--spacing(2)]',
  'group-data-[variant=ghost]/item:group-data-[size=md]/item:self-start',
  'group-data-[variant=ghost]/item:group-data-[size=md]/item:[--item-meta-top:--spacing(2.5)]',
  // in a line row whose labels fold under its title on a phone: at the row's top, centred on the title's 36 px line
  'group-data-[variant=line]/item:group-has-[>[data-slot=item-content]>[data-slot=item-labels]]/item:max-narrow:self-start',
  'group-data-[variant=line]/item:group-has-[>[data-slot=item-content]>[data-slot=item-labels]]/item:max-narrow:min-h-9',
].join(' ');

/**
 * The row's trailing meta at its end edge, after `ItemContent` (and before `ItemActions`, if the row has one): a date,
 * a count or an assignee's avatar, in the muted 12 px ink, on one line. It never wraps or shrinks: on a phone the title
 * beside it is cut with an ellipsis instead. A `className` overrides its spacing: a plain `ms-*` or `pt-*` takes the
 * place of the row's own gap before it or top padding, in every row and at every width.
 */
export function ItemEnd({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="item-end" className={cn(META, className)} {...props} />;
}

/** The props `ItemEnd` takes, by name. */
export type ItemEndProps = ComponentProps<typeof ItemEnd>;

/**
 * Shown on hover and press, and while focus is inside it, but never by focus on the row's own control, which rings the
 * card and leaves the action hidden; and while a menu it opened is open. On a touch screen, where no finger hovers, it
 * stands at rest (lib/touch-kit.ts's `touch:`).
 */
const REVEAL =
  'opacity-0 group-hover/item:opacity-100 group-active/item:opacity-100 focus-within:opacity-100 has-data-[state=open]:opacity-100 touch:opacity-100';

/**
 * The row's end, never shrinking: a 16 px chevron in grey, a value 8 px before it, or the row's action; 8 px from the
 * words at or below 640 px. Plain words are set as the row's value: a string or number child is wrapped in `ItemText`
 * (write `ItemText` yourself to give the value props of its own). `reveal` shows the end only on hover, press or a
 * focus inside it (the session's action), and while a menu it opened is open. In a frameless row the row's own gap sets
 * the end apart, and its value from its chevron (12 px, 8 px at or below 640 px); in a ghost row it stands level with the
 * words, 10 px down, as the trailing meta does; never wider than the row. A disabled
 * row's chevron is the paler grey, and a link at its end (a plan-locked row's upgrade link, live) sits at 0.6. A
 * `className` overrides its spacing: a plain `ms-*` takes the place of the row's own gap before it, a plain `pt-*` its
 * top padding, in every row and at every width.
 * @compose
 * Two or more buttons go straight in one ItemActions, side by side, never in a `div` of yours inside it or a second
 * ItemActions.
 */
export function ItemActions({
  className,
  reveal = false,
  children,
  ...props
}: ComponentProps<'div'> & {
  /**
   * A pointer behaviour: hidden at rest, shown under the row's pointer and press, while the focus is inside it, and
   * while a menu it opened is open; shown at rest on a touch screen.
   */
  reveal?: boolean;
}) {
  return (
    <div
      data-slot="item-actions"
      data-reveal={reveal ? '' : undefined}
      className={cn(
        'relative flex shrink-0 min-w-0 max-w-full items-center gap-2 [&>svg]:shrink-0 [&>svg]:stroke-muted-foreground',
        // Its start margin: one plain class reading the end's own variable, 8 px on a phone, 0 in a frameless or line row.
        'ms-(--item-actions-start) [--item-actions-start:0] max-narrow:[--item-actions-start:--spacing(2)]',
        // In a ghost row (whose parts stand at its top) level with the words, 10 px down, as the trailing meta: never on
        // the row's top edge, where it would touch the row's rounded wash. Its top padding one plain class reading the
        // end's own variable.
        'pt-(--item-actions-top) [--item-actions-top:0]',
        'group-data-[variant=ghost]/item:group-data-[size=md]/item:self-start',
        'group-data-[variant=ghost]/item:group-data-[size=md]/item:[--item-actions-top:--spacing(2.5)]',
        'group-data-[disabled]/item:[&>svg]:stroke-subtle-foreground',
        // A link at a locked row's end (its way out: the upgrade link, live, a tab stop) is dimmed by its row to 0.6,
        // its box at full opacity.
        'group-data-[disabled]/item:*:data-[slot=link]:opacity-disabled-soft',
        'group-data-[variant=default]/item:[--item-actions-start:0] group-data-[variant=default]/item:gap-[inherit]',
        // A line row's date: its words at its column's end, the row's link under it.
        'group-data-[variant=line]/item:[--item-actions-start:0] group-data-[variant=line]/item:justify-end',
        'group-data-[variant=line]/item:static',
        // in a line row whose labels fold under its title on a phone: at the row's top, centred on the title's line
        'group-data-[variant=line]/item:group-has-[>[data-slot=item-content]>[data-slot=item-labels]]/item:max-narrow:self-start',
        'group-data-[variant=line]/item:group-has-[>[data-slot=item-content]>[data-slot=item-labels]]/item:max-narrow:min-h-9',
        reveal && REVEAL,
        className,
      )}
      {...props}
    >
      {Children.map(children, (child) =>
        typeof child === 'string' || typeof child === 'number' ? <ItemText>{child}</ItemText> : child,
      )}
    </div>
  );
}

/** The props `ItemActions` takes, by name. */
export type ItemActionsProps = ComponentProps<typeof ItemActions>;
