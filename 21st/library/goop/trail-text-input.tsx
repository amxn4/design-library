'use client';

// The text input: the single-line field for free words, 32 px tall with 8 px corners and 13 px words, on one `variant`
// axis:
//   default        the outlined field: a hairline border on the surface fill (a settings form's field);
//   ghost          a form's secondary field with no border and no fill, its words muted until it has focus;
//   filled         a popover's filter field: 28 px on the surface fill, no border;
//   title          a form's name field: no box, 24 px tall, 15 px medium words;
//   unstyled       a composer's bare editor line: no box at all, 15 px words on a 24 px line;
//   heading        a dialog's name line: no box, 24 px semibold words on a 32 px line;
//   heading-sm     a create dialog's title line: the heading line a step down, 18 px semibold words on a 24 px line;
//   search         a search bar's field: the field alone (its bar's 1 px frame and its leading 16 px icon belong to
//                  SearchInput, which composes it); it keeps the 40 px before its words where they sit;
//   search-outline a list page's 32 px filter field that draws its own frame;
//   search-raised  a settings sidebar's 28 px search field with a lighter border and a soft shadow;
//   time           a stacked form field's time box: as wide as its digits, 10 px corners, tabular digits in the muted
//                  colour. It renders the platform's time field (`type="time"`): hours and minutes as separate
//                  segments, the colon kept while a person types, the browser's validation, a phone's time keyboard,
//                  with the picker's clock button hidden.
// These are values of `variant`, not a `size`: each differs from the others by more than a size (its own frame or none,
// the shadow, the border, the fills and the placeholder colours). The two heading lines stand in for a rich-text
// editor's empty line; here each is the same native single-line field, its placeholder the field's own. The label
// belongs to the field's caller, never the input.
// A field clicked into shows its focus look: each focus look sits on `focus-visible:` and the clicked look on `focus:`
// (the browser matches `:focus-visible` on any focus into a text field).
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { FIELD_DARK_FILL } from '@/lib/goop/trail/field-fill';
import { TYPED_TEXT } from '@/lib/goop/trail/field-text';
import { TOUCH_BOX } from '@/lib/goop/trail/touch-kit';
import { cn } from '@/lib/goop/trail/utils';

/** The field's classes by variant, for a caller that draws its own field. */
export const textInputVariants = cva(
  [
    // The box: its container's width, the platform's look off, its focus ring too (the outlined field draws its own
    // below).
    'w-full appearance-none outline-none cursor-text',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'min-w-45 max-w-pane-md px-3 py-1.5 bg-background text-accent-foreground',
          'border-half border-input transition-[border]',
          // The firmer edge under the pointer and the press (`input-hover`).
          'hover:not-disabled:border-input-hover active:not-disabled:border-input-hover',
          // Disabled: the words in the muted colour and the not-allowed cursor; the border and the fill keep their rest look
          // (the same token's dark value in dark). A disabled field also dims (the theme's disabled opacity, below), so
          // an empty disabled field never looks enabled.
          'disabled:text-muted-foreground',
          // The ring, a pixel inside the border, over the hairline, on any focus, a click too (the browser matches
          // `:focus-visible` on every focus into a text field).
          'focus-visible:outline-solid focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ring',
          'focus:outline-solid focus:outline-1 focus:-outline-offset-1 focus:outline-ring',
        ].join(' '),
        ghost: [
          'grow p-1.5 text-muted-foreground transition-[color]',
          // The words darken on any focus, a click too.
          'focus:text-foreground focus-visible:text-foreground',
        ].join(' '),
        // A popover's filter field: the surface fill and no border, 28 px, 8 px before the words and 28 px after them
        // (room for the popover's own clear control), its placeholder in a darker colour.
        filled: [
          'h-control-sm rounded-lg overflow-clip grow ps-2 pe-7 py-1.5 bg-background text-secondary-foreground',
          'text-base leading-auto placeholder:text-muted-foreground',
          // Only the border moves, on 150 ms.
          'transition-[border] motion-enter',
        ].join(' '),
        // A form's name field: no fill and no border, 24 px tall with 6 px around its 15 px medium words, in the text
        // colour, at least 60 px wide. Disabled: its words in the mid grey, its placeholder at its rest grey, the not-allowed
        // cursor, under the theme's disabled opacity all the same, so an empty one never reads as enabled.
        title: [
          'h-control-xs rounded-lg overflow-clip grow min-w-15 p-1.5 text-accent-foreground',
          'text-xl font-medium leading-auto placeholder:text-subtle-foreground',
          'disabled:text-muted-foreground',
          'transition-[border] motion-enter hover:motion-press active:motion-press',
        ].join(' '),
        // A composer's bare line: no box at all, its words 15 px on a 24 px line in the secondary text colour.
        unstyled: [
          'block grow text-secondary-foreground',
          'text-xl font-book leading-relaxed placeholder:text-subtle-foreground',
          'tracking-tight',
        ].join(' '),
        // A dialog's name line: no box, its words 24 px semibold on a 32 px line in the text colour.
        heading: [
          'block text-foreground',
          'text-4xl font-semibold leading-snug placeholder:text-subtle-foreground',
          'tracking-tight',
        ].join(' '),
        // A create dialog's title line, the heading line a step down: no box, its words 18 px semibold on a 24 px line
        // in the text colour (the type step's own -0.5 px tracking set back to -0.12 px).
        'heading-sm': [
          'block text-foreground',
          'text-3xl font-semibold placeholder:text-subtle-foreground',
          'tracking-tight',
        ].join(' '),
        // A search bar's field: no fill and no border of its own (the bar's frame and its leading icon belong to
        // SearchInput), 8 px corners, 12 px around its 15 px words and 40 px before them, the room the bar's icon sits
        // in. Use it through SearchInput, not on its own.
        search: [
          'rounded-lg overflow-clip ps-10 pe-3 py-3 text-accent-foreground',
          'text-xl leading-auto placeholder:text-muted-foreground',
          // One solid ring pixel in the ring colour at the field's own edge, so it lands on the bar's frame, on each of
          // the three focus hooks. The focus-within class names `primary`, the same colour as `ring` in both modes.
          'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-ring',
          'focus:outline-solid focus:outline-1 focus:outline-ring',
          'focus-within:outline-solid focus-within:outline-1 focus-within:outline-ring',
        ].join(' '),
        // A list page's filter field, framed by itself: 32 px with 8 px corners, its own hairline border in the border
        // colour (the same token's dark value) on the surface fill, 13 px medium words in the text colour, 32 px before
        // them (where the search bar's icon sits) and 25 px after; its placeholder in muted-foreground in both
        // modes; in dark the framed fields' one dark fill (below).
        'search-outline': [
          'h-control-md border-input bg-background',
          'placeholder:text-muted-foreground disabled:text-muted-foreground',
          // The firmer border on hover and press, in light; in dark the border keeps its rest look. An invalid field
          // keeps its danger border under the pointer.
          'hover:not-disabled:not-dark:not-aria-invalid:border-track-hover',
          'active:not-disabled:not-dark:not-aria-invalid:border-track-hover',
        ].join(' '),
        // A settings sidebar's search field, framed and raised: 28 px, a lighter border, the soft control shadow (its
        // own stack in dark) and, in dark, the framed fields' one dark fill (below); its placeholder in muted-foreground
        // in both modes. Hover and press change nothing.
        'search-raised': [
          'h-control-sm border-hairline-subtle bg-background shadow-xs',
          'placeholder:text-muted-foreground disabled:text-muted-foreground',
        ].join(' '),
        // A stacked form field's time box: as wide as its digits (no container width, no minimum), 10 px corners, the
        // hairline border in the border colour on the surface fill (accent-strong in dark), 6 px above and below and 10
        // px beside 13 px tabular digits. It is the platform's time field: its own width
        // (a 12-hour locale's AM/PM segment widens it), segments and colon.
        time: [
          // As wide as its digits in a caller's column too: a flex column's stretch is capped at its
          // content (`max-w-max`), or at the column's edge when the column is narrower. Its width stays `auto`, so in a
          // row (and on a phone, where its digits grow) it is sized exactly as before: a `fit-content` width cut the
          // phone's larger digits in a box narrower than them.
          'w-auto max-w-max rounded-card overflow-clip px-2.5 py-1.5',
          'border-half border-border bg-control',
          'text-base leading-auto tabular-nums',
          // Phone text: the 16 px digits on a phone with 4 px above and below them (6 px wider), so the box keeps its
          // 32 px height there; it grows only as wide as the larger digits need.
          'max-narrow:py-1',
          // Enabled, the box uses the outlined field's text colour; disabled, the muted colour, dimmed to the theme's
          // disabled opacity as every field is, so a disabled box never reads as enabled.
          'text-accent-foreground disabled:text-muted-foreground',
          // The picker's clock button is hidden: typing, the arrow keys and the segments stay. The base layer
          // (Tailwind's preflight) removes the platform's 1 px above and below the segments; they are given back, so
          // the box is 30.5 px tall with no fixed height.
          '[&::-webkit-calendar-picker-indicator]:hidden',
          '[&::-webkit-datetime-edit-fields-wrapper]:py-px [&::-webkit-datetime-edit-hour-field]:py-px',
          '[&::-webkit-datetime-edit-minute-field]:py-px [&::-webkit-datetime-edit-meridiem-field]:py-px',
          // Focus: the outlined field's ring, a pixel inside the border, on any focus (the browser matches
          // `:focus-visible` on a click into a text field).
          'focus-visible:outline-solid focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ring',
          'focus:outline-solid focus:outline-1 focus:-outline-offset-1 focus:outline-ring',
        ].join(' '),
      },
      size: {
        sm: '',
        md: '',
        lg: '',
      },
    },
    compoundVariants: [
      {
        // Every framed field — the outlined field, the two framed search fields and the time box — takes ONE dark fill,
        // the framed fields' (lib/field-fill.ts: the select field's `accent-strong`), so a text field, a search field,
        // a textarea and a select side by side in dark are filled alike and one token moves them all.
        variant: ['default', 'search-outline', 'search-raised', 'time'],
        class: FIELD_DARK_FILL,
      },
      {
        // Disabled: the theme's disabled opacity. The outline, the title and the time box take it too, over their own
        // disabled colours, so a field showing only its placeholder never reads as enabled.
        variant: ['default', 'ghost', 'filled', 'title', 'unstyled', 'heading', 'heading-sm', 'search', 'time'],
        class: 'disabled:opacity-disabled',
      },
      {
        // The two framed search fields: 8 px corners, the hairline border, 13 px medium words on the field's own line
        // height, 32 px before them and 25 px after (logical: the icon sits at the start), 6 px above and below; the
        // ring, a pixel inside the border, on each of the three focus hooks; disabled, the words in the placeholder's
        // colour and the not-allowed cursor, under the theme's disabled opacity all the same, so an empty one never reads as
        // enabled. The border's timing is the hover's.
        variant: ['search-outline', 'search-raised'],
        class: [
          'rounded-lg overflow-clip grow ps-8 pe-6 py-1.5 border-half',
          'text-accent-foreground text-base font-medium leading-auto',
          '-outline-offset-1 focus:outline-solid focus:outline-1 focus:outline-ring',
          'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-ring',
          'focus-within:outline-solid focus-within:outline-1 focus-within:outline-ring',
          'disabled:opacity-disabled',
          'transition-[border-color] motion-enter hover:motion-press active:motion-press',
        ].join(' '),
      },
      {
        // The outline and the ghost: 32 px with 8 px corners, clipped; their words on the field itself, 13 px on the
        // line height the field computes (the size step's own line height is not used), the placeholder in the muted
        // colour; the hover and press timing.
        variant: ['default', 'ghost'],
        class: [
          'h-control-md rounded-lg overflow-clip',
          'text-base leading-auto placeholder:text-subtle-foreground',
          'motion-enter hover:motion-press active:motion-press',
        ].join(' '),
      },
      {
        // The outlined field at sm: 28 px, 12 px words, 10 px beside them (after the 32 px row above, so it wins).
        variant: 'default',
        size: 'sm',
        class: 'h-control-sm px-2.5 text-sm',
      },
      {
        // The outlined field at lg: 36 px, its 13 px words 14 px in.
        variant: 'default',
        size: 'lg',
        class: 'h-control-lg px-3.5',
      },
      {
        // A form field marked invalid (`aria-invalid`, which a FieldInvalid with an error sets) draws its border in the
        // danger colour at its own width, on hover too; a disabled one shows none. When focused, the ring keeps its
        // colour and stands just outside the border, so the field reads both focused and invalid.
        variant: ['default', 'time', 'search-outline', 'search-raised'],
        class: [
          'aria-invalid:not-disabled:border-destructive',
          'aria-invalid:focus:outline-offset-0 aria-invalid:focus-visible:outline-offset-0',
        ].join(' '),
      },
      {
        // A field with no border of its own, marked invalid: a 1 px underline in the danger colour along its bottom
        // edge (under the words for the title and heading lines), drawn inside the box so nothing moves; a disabled one
        // shows none. It stays under focus, so the field reads both focused and invalid.
        variant: ['ghost', 'filled', 'title', 'unstyled', 'heading', 'heading-sm'],
        class: 'aria-invalid:not-disabled:shadow-[inset_0_-1px_0_0_var(--destructive)]',
      },
      {
        // The rounded looks square their bottom corners while invalid, so the underline runs straight to both ends (the
        // filled field keeps its rounded top, the quiet field and the title line draw no fill to show a corner).
        variant: ['ghost', 'filled', 'title'],
        class: 'aria-invalid:not-disabled:rounded-b-none',
      },
      {
        // The two framed search looks are the platform's search field (`type="search"`); its clear button and
        // decoration are hidden.
        variant: ['search-outline', 'search-raised'],
        class: '[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden',
      },
      {
        // On a phone the typed words take the 16 px step (lib/field-text.ts), so the page never zooms into the focused
        // field; the two heading lines' larger words keep theirs.
        variant: [
          'default',
          'ghost',
          'filled',
          'title',
          'unstyled',
          'search',
          'search-outline',
          'search-raised',
          'time',
        ],
        class: TYPED_TEXT,
      },
      {
        // On a touch screen every look is at least the touch size (lib/touch-kit.ts), the field itself the thing a
        // finger presses; its words stay centred as a single-line field centres them. The search bar's field (about 42
        // px of words and inset inside its bar's frame) takes it too, so the field itself is the 44 px a finger hits.
        variant: [
          'default',
          'ghost',
          'filled',
          'title',
          'unstyled',
          'heading',
          'heading-sm',
          'search',
          'search-outline',
          'search-raised',
          'time',
        ],
        class: TOUCH_BOX,
      },
    ],
    defaultVariants: { variant: 'default', size: 'md' },
  },
);

/** The looks that render the platform's search field. */
const SEARCH_FIELDS: ReadonlySet<string> = new Set(['search-outline', 'search-raised']);

/** The outlined field's sizes, smallest first: 28, 32 and 36 px. */
export type TextInputSize = 'sm' | 'md' | 'lg';

/** The kinds of words the field takes: a single line of text, never a choice or a number spinner. */
export type TextInputType = 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';

/**
 * A single-line field for free words, such as a name, a title or an email; for long text use Textarea, for a search
 * SearchInput.
 * A single-line field for free words, its edge in the danger colour while marked invalid (aria-invalid, as FieldInvalid
 * marks it; a look with no edge of its own shows a danger underline instead): `variant="default"` (the outlined field)
 * for a form or settings field with its hairline edge, `variant="ghost"` for a quiet field inside a surface that
 * already frames it (a form's description line), `variant="filled"` for a filter field at the top of a popover or menu, `variant="title"` for a form's name
 * field above its ghost description, `variant="unstyled"` for a bare line of words in a composer, `variant="heading"`
 * for a name typed as a dialog's heading (`variant="heading-sm"` for the create dialog's smaller title line), and
 * `variant="search"` for the field of a search bar, inside the bar's own frame with its search glyph placed in the 40
 * px before the words (internal: the field of SearchInput; not a standalone look — reach for `SearchInput size="lg"`);
 * `variant="search-outline"` and `variant="search-raised"` for a search bar's field that draws its own frame (32 px,
 * and 28 px raised with a soft shadow), the bar's glyph in the 32 px before the words; `variant="time"` for a time of
 * day in a small box as wide as its digits — the platform's time field: it forces `type="time"`, whatever `type` is
 * given (`value` is `HH:MM`, empty while incomplete; `min`, `max`, `step` reach it). It is as wide as its caller (the
 * default between 180 and 340 px, the title never under 60; the time box its words'); name it with a label pointing at
 * it or an `aria-label`, and drive it like any input (`value` / `defaultValue`, `onChange`, `placeholder`, `disabled`).
 * Disabled, every look dims to the theme's disabled opacity (the default, the title, the framed search fields and the
 * time box over their muted words, with the not-allowed cursor) and takes no focus or words; inside a disabled Field its label dims with it. On a touch screen every look is at least 44 px high by itself (no prop). On a phone its words are never under 16 px,
 * so the page never zooms into it.
 * For a time a person types loosely or picks from a list of times (a booking, a meeting, opening hours), use
 * `TimePicker` (`TimeRangePicker` for a start and an end); `variant="time"` is the platform's compact time box.
 */
export function TextInput({
  className,
  variant,
  size,
  type,
  ...props
}: Omit<ComponentProps<'input'>, 'type' | 'size'> & {
  /** The input's own `type`; left out, `text` (`search` on the search looks); `variant="time"` forces `time`. */
  type?: TextInputType;
  /**
   * The outlined field's size, a step taller than a Button of the same name: `sm` (28 px, level with a Button at `md`),
   * `md` (32 px, the default, level with a Button at `lg`) or `lg` (36 px); the other looks keep their own height. A
   * number is the platform's own `size` (a width in characters), kept so an input's props spread onto the field still
   * reach it.
   */
  size?: TextInputSize | number | undefined;
} & Omit<VariantProps<typeof textInputVariants>, 'size'>) {
  const resolved = variant ?? 'default';
  const step = typeof size === 'number' ? undefined : (size ?? undefined);
  return (
    <input
      // Each look is a kind of field: the time box the platform's time field (its segments, its colon, its validation,
      // a phone's keyboard), the two framed search looks the platform's search field (a searchbox, a phone's search
      // key); every other look, the search bar's bare field too, a text field.
      type={resolved === 'time' ? 'time' : (type ?? (SEARCH_FIELDS.has(resolved) ? 'search' : 'text'))}
      data-slot="text-input"
      data-variant={resolved}
      data-size={resolved === 'default' ? (step ?? 'md') : undefined}
      size={typeof size === 'number' ? size : undefined}
      className={cn(textInputVariants({ variant: resolved, size: step }), className)}
      {...props}
    />
  );
}

/** The props `TextInput` takes, by name. */
export type TextInputProps = ComponentProps<typeof TextInput>;
