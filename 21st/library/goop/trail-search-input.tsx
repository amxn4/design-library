'use client';

// The search bar: the bar a person reads as a search field, the 16 px search icon at the start of the theme's text
// input and a visually hidden label naming the field, at three sizes, each field the text input's own variant for it
// (composed, never drawn here):
//   sm  a settings sidebar's 28 px bar: the raised field (`variant="search-raised"`) draws its own frame and soft
//       shadow; the icon sits 10 px in, in muted-foreground;
//   md  a list page's 32 px filter bar, the default: the outlined field (`variant="search-outline"`) draws its own
//       frame; the icon 10 px in, in muted-foreground;
//   lg  a settings list's framed bar: the bar draws the 1 px frame with 8 px corners around the search field
//       (`variant="search"`, no frame of its own, 40 px before its words), the icon 16 px in.
// The bar draws no ring of its own: the field's ring sits at the field's edge (on the frame at lg, inside its own edge
// at sm and md). The bar is as wide as its container; spacing above it belongs to its list, never the bar's margin. The
// bar places the icon itself, with no box of its own.
import { cva } from 'class-variance-authority';
import { type ComponentProps, type ReactNode, useId } from 'react';
import { ThemeGlyph as Glyph } from '@/lib/goop/trail/glyph';
import { cn } from '@/lib/goop/trail/utils';
import { TextInput } from '@/components/ui/goop/trail/text-input';

/** The bar's sizes, smallest first: the field each takes from the text input. */
const FIELD = { sm: 'search-raised', md: 'search-outline', lg: 'search' } as const;
/** The search field's sizes. */
export type SearchInputSize = keyof typeof FIELD;

/**
 * The bar: its container's width (a flex container would shrink a block to its field), positioned for the icon. At lg
 * it is the frame: the border in the border colour with its own dark value, the 8 px corners, the arrow cursor (the
 * field keeps its own). At sm and md the field is the frame, and the bar lays the icon and the field in a row.
 */
const searchInputVariants = cva('relative w-full cursor-default', {
  variants: {
    size: {
      sm: 'flex items-center',
      md: 'flex items-center',
      lg: 'rounded-lg border border-input dark:border-background-pressed',
    },
  },
  defaultVariants: { size: 'md' },
});

/**
 * The icon, centred on the bar, in the muted colour, at a 1.5 px stroke at every size, so the outline icon has the
 * weight of a filled one. At sm and md it sits 10 px in and lets the pointer through to the field (`pointer-events:
 * none`); at lg 16 px in.
 */
const searchInputIconVariants = cva('shrink-0 absolute overflow-hidden top-1/2 transform-[translateY(-50%)]', {
  variants: {
    size: {
      sm: 'start-2.5 pointer-events-none stroke-muted-foreground',
      md: 'start-2.5 pointer-events-none stroke-muted-foreground',
      lg: 'start-4 stroke-muted-foreground',
    },
  },
  defaultVariants: { size: 'md' },
});

/** What a SearchInput takes beside a text input's own props. */
export type SearchInputProps = Omit<ComponentProps<typeof TextInput>, 'variant' | 'size'> & {
  /** The field's name, read by a screen reader and never shown (required). */
  label: ReactNode;
  /** The bar: `md` (the default) 32 px for a list, `sm` a 28 px raised bar for a sidebar, `lg` a 44 px framed bar. */
  size?: SearchInputSize;
};

/**
 * A search field with the search icon at its start, for narrowing a list or a page; for a palette of commands use
 * CommandPalette.
 * A search field with the search glyph at its start. Its label is read by a screen reader, never shown; `size="md"` (the
 * default) a 32 px bar for filtering a list, `size="sm"` a 28 px raised bar for a sidebar, `size="lg"` a 44 px framed
 * bar heading a settings list. Drive it like any input (`placeholder`, `value` / `defaultValue`, `onChange`,
 * `disabled`, `id`); `label` names the field, `className` reaches the bar. It is as wide as its caller.
 * On a touch screen the sm and md bars are 44 px tap targets by themselves (the lg bar is 44 px already). On a phone its
 * words are 16 px at every size.
 */
export function SearchInput({ className, label, id, size, ...props }: SearchInputProps) {
  const own = useId();
  const fieldId = id ?? own;
  const resolved = size ?? 'md';
  return (
    <div
      data-slot="search-input"
      data-size={resolved}
      className={cn(searchInputVariants({ size: resolved }), className)}
    >
      <Glyph
        data-slot="search-input-icon"
        icon="search"
        box={{ w: 16, h: 16 }}
        ink={{ x: 2, y: 2, w: 12.01, h: 12, strokeWidth: 1.5 }}
        className={searchInputIconVariants({ size: resolved })}
      />
      <span data-slot="search-input-label-box" className="sr-only">
        <label data-slot="search-input-label" htmlFor={fieldId}>
          {label}
        </label>
      </span>
      {/* The field's kind follows its look: a search field at sm and md, a text field at lg. */}
      <TextInput variant={FIELD[resolved]} id={fieldId} {...props} />
    </div>
  );
}
