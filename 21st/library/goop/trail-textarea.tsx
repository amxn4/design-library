'use client';

// The textarea: the multi-line field for free words, growing with its words, on one `variant` axis. `default` is the
// form field (the text input's outlined look, taller as its words wrap); the other looks are bare editor lines with no
// corner, border or fill of their own (their frame is their container's):
//   unstyled     a composer's empty prompt, 15 px words on a 24 px line;
//   dialog       a create dialog's description field, 15 px words on a 22.5 px line in the prompt's colours (the dialog
//                draws the box around it).
// Each is one native `<textarea>`, its type, line height and placeholder colour drawn on the field itself, and its
// growth with its words drawn by `field-sizing: content` from one row. The label belongs to the field's caller, never
// the textarea.
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { FIELD_DARK_FILL } from '@/lib/goop/trail/field-fill';
import { TYPED_TEXT } from '@/lib/goop/trail/field-text';
import { TOUCH_BOX } from '@/lib/goop/trail/touch-kit';
import { cn } from '@/lib/goop/trail/utils';

/** The field's classes by variant, for a caller that draws its own field. */
export const textareaVariants = cva(
  [
    // The box: its container's width, one row to start and as many as its words take, no resize grip, the platform's
    // focus ring off.
    'block w-full field-sizing-content resize-none outline-none cursor-text',
    // Empty, it keeps its one row: the editor's placeholder floats at no height, so an empty editor is one line high
    // however its placeholder wraps (the guidance field 46.8 px at 1280 and at 375 px, its words past the box's bottom
    // there). A native textarea sizes to its placeholder under content sizing; while the placeholder shows it takes its
    // fixed size, its `rows`, and its words grow it again once typed.
    'placeholder-shown:field-sizing-fixed',
    // Phone text: on a phone an empty field grows to its placeholder, so 16 px placeholder words that wrap are never
    // cut off by the one-row box; a wider window keeps the one-row box.
    'max-narrow:placeholder-shown:field-sizing-content',
  ].join(' '),
  {
    variants: {
      variant: {
        // The FORM field, the default, so a plain `<Textarea />` in a form looks like a form field: the text input's
        // outlined field (`TextInput variant="default"`, its own classes), taller as its words wrap: the hairline
        // border on the surface fill, 8 px corners, 12 px beside and 6 px above and below 13 px words in the text
        // colour, at least the text input's 32 px, the firmer border on hover and press, the ring a pixel inside the
        // border on any focus (`:focus-visible`, which a click into it matches), the muted words and the not-allowed cursor
        // when disabled, dimmed to the theme's disabled opacity as the text input's outlined field is, so an empty one
        // never reads as enabled. Its width is its container's up to the text input's cap (the 340 px pane step), so a
        // textarea and a text input in one form column end on one edge; in a settings row the Field's holder sets it.
        default: [
          'max-w-pane-md px-3 py-1.5 min-h-control-md rounded-lg bg-background text-accent-foreground',
          // In dark, the framed fields' one fill (lib/field-fill.ts), the text input's beside it.
          FIELD_DARK_FILL,
          'border-half border-input transition-[border]',
          'text-base leading-auto placeholder:text-subtle-foreground',
          'motion-enter hover:motion-press active:motion-press',
          'hover:not-disabled:border-input-hover active:not-disabled:border-input-hover',
          'disabled:text-muted-foreground disabled:opacity-disabled',
          // The ring on `:focus-visible` alone: the browser matches it on any focus into a field of words, a click too.
          'focus-visible:outline-solid focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-ring',
          // Marked invalid (`aria-invalid`): the border in the danger colour at its own width, on hover too, none when
          // disabled; when focused, the ring sits just outside it.
          'aria-invalid:not-disabled:border-destructive aria-invalid:focus-visible:outline-offset-0',
        ].join(' '),
        // A composer's bare prompt: 15 px words on a 24 px line, growing in its row (`unstyled`, the text input's name
        // for the same bare editor line).
        unstyled: ['grow text-xl leading-relaxed placeholder:text-subtle-foreground', 'tracking-tight'].join(' '),
        // A dialog's description under its name line: 15 px words on a 22.5 px line, in the prompt's inks. The box round
        // it (6 px above, 12 below, two lines' least height) is the dialog's, never the field's.
        dialog: ['text-xl leading-normal placeholder:text-subtle-foreground', 'tracking-tight'].join(' '),
      },
    },
    compoundVariants: [
      {
        // The editor lines, every look but the form field: the words in the secondary text colour in both modes, at
        // weight 450. Disabled: the theme's disabled opacity, as on the text input's bare looks.
        variant: ['unstyled', 'dialog'],
        class: 'text-secondary-foreground font-book disabled:opacity-disabled',
      },
      {
        // An editor line marked invalid: a 1 px underline in the danger colour along its bottom edge, drawn inside the
        // box so nothing moves; a disabled one shows none. It stays under focus, so the field reads both focused and
        // invalid.
        variant: ['unstyled', 'dialog'],
        class: 'aria-invalid:not-disabled:shadow-[inset_0_-1px_0_0_var(--destructive)]',
      },
      {
        // On a phone every look's typed words take the 16 px step (lib/field-text.ts), so the page never zooms into the
        // focused field.
        variant: ['default', 'unstyled', 'dialog'],
        class: TYPED_TEXT,
      },
      {
        // On a touch screen every look is at least the touch size (lib/touch-kit.ts) and still grows with its words.
        variant: ['default', 'unstyled', 'dialog'],
        class: TOUCH_BOX,
      },
      {
        // The form box keeps 12 px over and under its words there, so its one line sits in the middle of the 44 px box
        // as the text input's does (a textarea draws its words from its top).
        variant: 'default',
        class: 'touch:py-3',
      },
    ],
    defaultVariants: { variant: 'default' },
  },
);

/**
 * A multi-line field for free text, such as a description or a comment, that grows by rows as a person types.
 * A multi-line field that grows by rows; default is the outlined form box (a danger edge while aria-invalid), unstyled a
 * bare editor line (a danger underline while aria-invalid, as every editor line).
 * It wraps its words, as wide as its holder (the form field up to the text input's 340 px cap). `variant="default"` is the form field — the text input's outlined box, taller as its words wrap — for a form
 * or a settings row; the editor lines draw no frame: `variant="unstyled"` for a composer's bare prompt, and
 * `variant="dialog"` for a description typed under a name line, in a dialog (the dialog's box round it holds its inset
 * and least height) or under a page's name. It is
 * as wide as its caller; name it with a label pointing at it (a Field's) or an `aria-label`, and drive it like any
 * textarea (`value` / `defaultValue`, `onChange`, `placeholder`, `disabled`; disabled, every look dims to the theme's
 * disabled opacity and takes no words, and inside a disabled Field its label dims with it). It starts one line tall (`rows` 1) and
 * grows with its words; a caller's `rows` starts it taller. On a touch screen every look is at least 44 px high by itself
 * (no prop). On a phone its words are 16 px, so the page never zooms into it.
 */
export function Textarea({
  className,
  variant,
  rows = 1,
  ...props
}: ComponentProps<'textarea'> & VariantProps<typeof textareaVariants>) {
  const resolved = variant ?? 'default';
  return (
    <textarea
      rows={rows}
      data-slot="textarea"
      data-variant={resolved}
      className={cn(textareaVariants({ variant: resolved }), className)}
      {...props}
    />
  );
}

/** The props `Textarea` takes, by name. */
export type TextareaProps = ComponentProps<typeof Textarea>;
