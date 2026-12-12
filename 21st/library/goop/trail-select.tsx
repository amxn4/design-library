'use client';

// Select. The closed TRIGGER is the field a person clicks to choose one value: 32 px tall (a text field's height) with
// 8 px corners, a surface fill inside a text field's edge, 13 px words and a trailing chevron; its pill form carries its
// own weight. `shape`: field, pill, or chip. `size`: md (the default) is the 32 px field, sm the 24 px field with 12 px
// words used in settings rows, cards and code blocks, lg the 36 px field of a roomier form (the lg control step, as a
// text field's lg). In a display-options popover that field can be set 2 px and 6 px
// tighter at its sides (8 / 18 px) with a caller's class; it is not a size of its own. The `chip` shape is the 24 px
// round property chip of a create dialog, showing a property's chosen value (its state, priority or person) with its
// icon before the words and no chevron; the icon is the chosen option's own mark (or the caller's, a
// `SelectValueMedia`), and while empty it draws a dashed outline.
// Sides are written logical. On Radix's Select root: `open` / `onOpenChange` and `value` / `onValueChange` pass
// through.
// Its LIST (`SelectContent`, `SelectItem`, `SelectGroup`) is the filterable list's second look: the trigger opens a
// small dialog around a VISIBLE search field and a listbox of options, so the list is the `Command` component in its
// popover, anchored to the trigger (which names that panel in `aria-controls` while open, with
// `aria-haspopup="dialog"`). The chosen row is checked and active as it opens, typing filters, Enter or a click picks
// and closes, Escape closes, and focus returns to the trigger. Without a list the trigger closes what it opens itself
// (a second press, Escape) and keeps no focus from script after a mouse press.
// Motion: the list opens and leaves as the popover does (a close while it opens leaves from where it is); a click's
// pick keeps it open for the theme's slow step, the check on the row just chosen, before it leaves; Enter closes at
// once.
import { cva, type VariantProps } from 'class-variance-authority';
import { defaultFilter, useCommandState } from 'cmdk';
import { Select as SelectPrimitive } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import { titleWhenCut } from '@/lib/goop/trail/cut-title';
import '@/lib/goop/trail/focus-modality';
import { FIELD_DARK_FILL } from '@/lib/goop/trail/field-fill';
import { TYPED_TEXT } from '@/lib/goop/trail/field-text';
import { accessibleName } from '@/lib/goop/trail/accessible-name';
import { useFoldedChipTip } from '@/lib/goop/trail/folded-chip-tip';
import { ThemeGlyph as Glyph } from '@/lib/goop/trail/glyph';
import { useLatest } from '@/lib/goop/trail/latest';
import { durationMs } from '@/lib/goop/trail/milliseconds';
import { setRef } from '@/lib/goop/trail/set-ref';
import { TOUCH_BOX } from '@/lib/goop/trail/touch-kit';
import { cn, partType } from '@/lib/goop/trail/utils';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPopover,
  CommandShortcut,
  CommandPopoverAnchor,
  CommandPopoverContent,
} from '@/components/ui/goop/trail/command';
import { FieldError } from '@/components/ui/goop/trail/field-error';
import { Spinner } from '@/components/ui/goop/trail/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/goop/trail/tooltip';

type SelectShape = 'field' | 'pill' | 'chip';
/** The trigger's sizes. */
export type SelectSize = 'sm' | 'md' | 'lg';
/** The trigger's looks. */
export type SelectVariant = 'default' | 'ghost' | 'menu';

/** The trigger's shape, handed to the parts it holds so a caller writes it once. */
const SelectShapeContext = createContext<SelectShape>('field');

/** The trigger's variant, passed to the parts whose look it changes (the words, the icon slot). */
const SelectVariantContext = createContext<SelectVariant>('default');

/** The trigger's size, handed to the chevron so a caller writes it once (the pill has one size, 32 px; the chip one, 24 px). */
const SelectSizeContext = createContext<SelectSize>('md');

/**
 * Icon-only, on the chip alone (the create dialog's narrow row folds every chip to its icon): a 24 px
 * circle, the icon alone in its middle, the words drawn no more (the chip's name still says them). `always` at every
 * width; `narrow` while the chip row round it (`@container/chip-row`) is under the theme's narrow step (`@max-narrow/chip-row:`,
 * the container twin of `--breakpoint-narrow`, `--container-narrow`), never by the window. Word for word the
 * multi-select's, the combobox's and the date picker's chips'.
 */
const CHIP_ICON_ONLY = {
  always: {
    box: 'w-control-xs min-w-control-xs ps-0 pe-0 touch:w-control-touch touch:min-w-control-touch',
    icon: 'me-0',
    words: 'hidden',
  },
  narrow: {
    box: [
      '@max-narrow/chip-row:w-control-xs @max-narrow/chip-row:min-w-control-xs',
      '@max-narrow/chip-row:ps-0 @max-narrow/chip-row:pe-0',
      '@max-narrow/chip-row:touch:w-control-touch @max-narrow/chip-row:touch:min-w-control-touch',
    ].join(' '),
    icon: '@max-narrow/chip-row:me-0',
    words: '@max-narrow/chip-row:hidden',
  },
} as const;

/** The chip's icon-only classes, handed from the trigger to its icon and its words; none off a chip or with it off. */
const SelectIconOnlyContext = createContext<(typeof CHIP_ICON_ONLY)[keyof typeof CHIP_ICON_ONLY] | undefined>(
  undefined,
);

/** The root's open state, which the trigger closes itself while no list is drawn (a list closes on its own). */
const SelectOpenContext = createContext<{ open: boolean; setOpen: (open: boolean) => void } | null>(null);

/** A row as the trigger shows it once chosen: its words and its own `mark`. */
type SelectRow = { words: ReactNode; mark?: ReactNode };

/**
 * Set around the list's rows where they are read and not drawn (a document fragment, as Radix's own closed content is):
 * a `SelectItem` in it passes its words and its mark up and draws nothing.
 */
const SelectCollectContext = createContext<((value: string, row: SelectRow) => () => void) | null>(null);

/** The chosen value and its setter, and the trigger the list returns focus to, for the list's rows. */
const SelectListContext = createContext<{
  value: string | undefined;
  pick: (value: string) => void;
  /** Each row's words and mark by its value, read from the list's rows while it is closed too (the trigger shows them). */
  rows: ReadonlyMap<string, SelectRow>;
  /** Records a row's words and mark by its value; the returned call forgets them. */
  collect: (value: string, row: SelectRow) => () => void;
  trigger: RefObject<HTMLButtonElement | null>;
  /** Whether the keys (not a pointer) last worked the select: the focus it gets back shows the keyboard's ring. */
  keyboard: RefObject<boolean>;
  /** The id the root gives its list's panel. */
  panelId: string;
  /** The id the mounted list's panel carries (a caller's own wins), the one its trigger names; none without a list. */
  panel: string | undefined;
  /** The mounted list reports its panel's id; the returned call forgets it. */
  showPanel: (id: string) => () => void;
  /** The list opens with a row that sets the value back to none (`optional`). */
  optional: boolean;
  /** Makes an option from words the search matched nothing with (`onCreate`), chosen at once or later. */
  create: ((words: string) => void) | undefined;
  /** The words of the create on its way (`onCreate` answered with a promise); null while none is. */
  creating: string | null;
  /** The last create refused: its words (the search holds them again) and why; null while none is. */
  refusal: { words: string; reason: string } | null;
  /** The id of the line that says why (the search field is described by it). */
  refusalId: string;
  /** Takes the refusal away (the search's words changed). */
  forget: () => void;
} | null>(null);

/** A refusal with no sentence of its own (no Error's message): the create row's plain words. */
const REFUSED = 'It could not be created. Try again.';

/** Whether `onCreate` answered with a promise (a server's save). */
const isPending = (value: unknown): value is PromiseLike<unknown> =>
  typeof value === 'object' && value !== null && typeof (value as PromiseLike<unknown>).then === 'function';

/** A refusal's own sentence (an Error's message), or the plain one. */
const reasonOf = (reason: unknown) => (reason instanceof Error && reason.message ? reason.message : REFUSED);

/**
 * Notes in the root's ref whether the keys (not a pointer) last worked the select: a write a handler makes, holding the
 * ref alone (never the root's context: its setters hold the whole tree it renders in).
 */
const noteKeys = (keyboard: RefObject<boolean> | undefined, keys: boolean) => {
  if (keyboard) keyboard.current = keys;
};

/** No store to listen to: what the page holds is read again each render (`useSyncExternalStore`) and after it. */
const noSubscription = () => () => {};
/** True in the browser once the page is the client's (false on the server and while hydrating). */
const onClient = () => true;
const onServer = () => false;

/** The ring that darkens under the pointer and the press, and the dark ring, wash and press, of the pill and the chip. */
const POINTER_AND_DARK_RINGS = [
  'hover:not-data-[disabled]:after:ring-half hover:not-data-[disabled]:after:ring-hairline-strong hover:not-data-[disabled]:after:shadow-xs',
  'active:not-data-[disabled]:after:ring-half active:not-data-[disabled]:after:ring-hairline-strong active:not-data-[disabled]:after:shadow-xs',
  'dark:after:ring-half dark:after:ring-hairline dark:after:shadow-xs',
  'dark:hover:not-data-[disabled]:bg-tint-strong',
  'dark:active:not-data-[disabled]:bg-tint-strong',
].join(' ');

/**
 * The trigger's classes by shape, size and variant, for a caller that draws its own trigger. The size applies to the
 * field and the pill, never the chip, which has one size.
 */
export const selectTriggerVariants = cva(
  [
    'group/select flex items-center relative bg-background select-none text-center bg-clip-padding motion-enter',
    // A hairline border, its colour the shape's (the field's edge; transparent on the pill and the chip, since the base
    // layer would paint it its border colour), and the words' type, which the parts inside inherit.
    'border-half text-secondary-foreground',
    'after:absolute after:pointer-events-none after:select-none after:inset-0',
    'hover:motion-press',
    // The pressed and hovered wash: the hover token, #f5f5f5.
    'hover:not-data-[disabled]:tinted-background',
    'active:motion-press',
    'active:not-data-[disabled]:tinted-background',
    'focus-visible:outline-solid focus-visible:outline-1 focus-visible:outline-ring',
    // Disabled: the theme's 0.5, on the `data-disabled` Radix writes on the trigger beside the native `disabled`,
    // rather than the platform's `:disabled`; every hover class is `not-data-disabled:` on the same hook, so no wash or
    // ring shows through the dimming.
    'data-[disabled]:opacity-disabled',
    // With no value chosen (Radix marks the trigger), its placeholder words take the theme's placeholder colour, as the
    // text input's do.
    'data-[placeholder]:text-subtle-foreground',
    // Marked invalid (`aria-invalid`, a FieldInvalid's wiring), the trigger's edge takes the danger colour at its own
    // width, on hover and in dark too (the pill's and the chip's ring here, the field's border on its shape); a disabled
    // trigger shows none. The keyboard ring stands just outside the edge then (the field's own offset on its shape).
    'aria-invalid:not-data-[disabled]:after:ring-destructive dark:aria-invalid:not-data-[disabled]:after:ring-destructive',
  ].join(' '),
  {
    variants: {
      shape: {
        field: [
          // The button's own 1 px block padding, which the base layer would otherwise remove, and a 1 px block margin
          // (the 32 px field takes none: it stands level with a text field).
          'w-full ps-2.5 py-px my-px rounded-lg transition-[background-color,border,color]',
          // The edge is the text field's (text-input.tsx), at every size, in light and dark: the hairline border in the
          // input ink, firmer under the pointer and the press, in the danger colour at its own width while marked
          // invalid (none when disabled). No ring and no shadow of its own.
          'border-input hover:not-data-[disabled]:border-input-hover active:not-data-[disabled]:border-input-hover',
          'aria-invalid:not-data-[disabled]:border-destructive',
          // The focus ring (the base's) where the text field draws it: a pixel inside the border, over the edge, and
          // just outside it while invalid, so the field reads both focused and invalid.
          'focus-visible:-outline-offset-1 aria-invalid:focus-visible:outline-offset-0',
          // On a touch screen the field grows to the touch size (lib/touch-kit.ts), its words and chevron centred.
          TOUCH_BOX,
        ].join(' '),
        // The pill keeps its own width (its words' and sides') in a caller's column as in a row: a flex
        // column's stretch is capped at its content (`max-w-max`), so it ends at its words, or at the column's edge when
        // the column is narrower. No width of its own: in a row it is sized exactly as before.
        pill: [
          'justify-center shrink-0 max-w-max h-control-md min-w-control-md px-3 rounded-pill whitespace-nowrap align-top transition-[border,background-color,color,opacity]',
          'border-transparent',
          // The words' type, which the parts inside inherit (the size step first, its normal line after it).
          'text-base leading-auto font-medium',
          'after:rounded-pill',
          'after:ring-half after:ring-hairline-subtle after:shadow-xs',
          // On a touch screen the pill grows to the touch size (lib/touch-kit.ts), its words centred.
          TOUCH_BOX,
        ].join(' '),
        // The chip's shape, which its ghost shares; its own box, colour and ring are its default row below.
        chip: 'rounded-pill whitespace-nowrap align-top font-medium before:absolute border-transparent',
      },
      // The size applies to the field and the pill (their rows below); the chip keeps its one size whatever it
      // is asked.
      size: {
        md: '',
        sm: '',
        lg: '',
      },
      // What a shape draws apart from its box. `default` is the plain look; `ghost` applies to the chip alone and
      // `menu` to the field alone (their rows below): on another shape a variant changes nothing.
      variant: {
        default: '',
        ghost: '',
        menu: '',
      },
    },
    compoundVariants: [
      // The pill's dark ring, and the 32 px field's dark press and hover; the chip uses all three. The ring that
      // darkens on hover and press, on both.
      { shape: 'pill', class: POINTER_AND_DARK_RINGS },
      { shape: 'chip', variant: ['default', 'menu'], class: POINTER_AND_DARK_RINGS },
      {
        // The 24 px round property chip (a create dialog's): its box, its own width (never stretched by a caller's
        // column), a 32 px minimum and 100 % cap, its 12 px root type on a 12 px line (its words carry their own,
        // below), its mid text colour (a caller's icon takes it), the rest ring and the 4 px hit area around it. On
        // hover and press, the base's wash and the pill's darker ring.
        shape: 'chip',
        variant: ['default', 'menu'],
        class: [
          'justify-center shrink-0 w-fit h-control-xs min-w-8 max-w-full ps-1.5 pe-2 transition-[border,background-color,color,opacity]',
          'text-sm leading-3 text-muted-foreground',
          'after:rounded-pill after:ring-half after:ring-hairline-subtle after:shadow-xs',
          'before:-inset-1',
          // On a touch screen the chip grows to the touch size (lib/touch-kit.ts); icon-only, a circle of it (above).
          TOUCH_BOX,
          // Dimmed to 60 % when disabled.
          'data-[disabled]:opacity-disabled-soft',
          // While its list is open it keeps the ghost chip's quiet wash (the press's), so it shows that it is open.
          'data-[state=open]:bg-background-pressed',
          // Empty (Radix marks the trigger): a 1 px dashed border in the border grey, no fill and no ring, a 24 px
          // minimum, keeping the chip's own mid text colour.
          'data-[placeholder]:border data-[placeholder]:border-dashed data-[placeholder]:border-input-hover data-[placeholder]:min-w-control-xs',
          'data-[placeholder]:bg-transparent data-[placeholder]:after:hidden data-[placeholder]:text-muted-foreground',
        ].join(' '),
      },
      {
        // The 32 px field, the text field's height (`h-control-md`) with no block margin, so a select beside a text
        // input stands level with it; its 13 px words (the size step first, its normal line height after it), on a
        // phone the typed fields' 16 px (lib/field-text.ts), so the words beside a text field are one size; its dark
        // fill, and its dark press and hover wash.
        shape: 'field',
        size: 'md',
        class: [
          'h-control-md my-0 pe-7 text-base leading-auto',
          TYPED_TEXT,
          FIELD_DARK_FILL,
          'dark:hover:not-data-[disabled]:tinted-strong-background',
          'dark:active:not-data-[disabled]:tinted-strong-background',
        ].join(' '),
      },
      {
        // The 24 px field: its box and 12 px words (the size step first, its normal line height after it); its own dark
        // fill and dark hover fill.
        shape: 'field',
        size: 'sm',
        class: [
          // Its 100 % cap beside the caller's width.
          'h-control-xs max-w-full pe-6 text-sm leading-auto',
          FIELD_DARK_FILL,
          'dark:hover:not-data-[disabled]:bg-border',
          'dark:active:not-data-[disabled]:bg-border',
        ].join(' '),
      },
      {
        // The 36 px field (the lg control step, a text field's lg): the 32 px field's look a step taller, its words 12 px
        // in and the chevron's room 32 px, its dark fill and hover the 32 px field's.
        shape: 'field',
        size: 'lg',
        class: [
          'h-control-lg my-0 ps-3 pe-8 text-base leading-auto',
          TYPED_TEXT,
          FIELD_DARK_FILL,
          'dark:hover:not-data-[disabled]:tinted-strong-background',
          'dark:active:not-data-[disabled]:tinted-strong-background',
        ].join(' '),
      },
      {
        // The 36 px pill: its box and 14 px sides, its 13 px words the 32 px pill's.
        shape: 'pill',
        size: 'lg',
        class: 'h-control-lg min-w-control-lg px-3.5',
      },
      {
        // The 28 px pill (for example a chart's period select): its box, 10 px sides and 12 px words (the size step
        // first, its normal line height after it); its disabled look (60 %, the words in the mid text colour) and its
        // own dark wash and ring on hover and press.
        shape: 'pill',
        size: 'sm',
        class: [
          'h-control-sm min-w-control-sm px-2.5 text-sm leading-auto',
          'data-[disabled]:opacity-disabled-soft data-[disabled]:text-muted-foreground',
          'dark:hover:not-data-[disabled]:bg-accent-strong',
          'dark:hover:not-data-[disabled]:after:ring-half dark:hover:not-data-[disabled]:after:ring-hairline-strong dark:hover:not-data-[disabled]:after:shadow-xs',
          'dark:active:not-data-[disabled]:bg-accent-strong',
          'dark:active:not-data-[disabled]:after:ring-half dark:active:not-data-[disabled]:after:ring-hairline-strong dark:active:not-data-[disabled]:after:shadow-xs',
        ].join(' '),
      },
      // The field keeps filling its container at every width, as the menu field does, so a select in a narrow
      // column ends on the edge of the fields above and below it.
      {
        // The field a menu button draws: its root at weight 500 (its words take 450, on their frame); empty
        // (the chosen nothing, "none") its root keeps the dark text colour and its words take the mid colour; disabled,
        // 60 % with the mid colour; its box with no block padding (the combobox field keeps its 1 px) and a 32 px
        // minimum.
        shape: 'field',
        variant: 'menu',
        class: [
          'py-0 min-w-8 font-medium',
          'data-[placeholder]:text-secondary-foreground data-[disabled]:opacity-disabled-soft data-[disabled]:text-muted-foreground',
        ].join(' '),
      },
      {
        // A sidebar's property chip: the chip with no fill, ring or border: 28 px, 6 / 10 px sides, a 6 px gap after
        // its 16 px icon, 13 px words at weight 500 in the dark text colour (the empty property's name in the mid
        // colour), its wash on hover (#f0f0f1, #232424 in dark) and press (#ececed, #29292b), dimmed to 60 %, and its
        // hit area 8 px wider before it.
        shape: 'chip',
        variant: 'ghost',
        class: [
          // The base's edge, fill and centred words undone (twMerge keeps the last of each).
          // Its own width in a caller's column too, capped at the column.
          'w-fit max-w-full h-control-sm min-w-0 ps-1.5 pe-2.5 gap-x-1.5 justify-start text-start border-0 bg-transparent after:hidden',
          // On a touch screen it grows to the touch size (lib/touch-kit.ts), as every other shape does.
          TOUCH_BOX,
          'text-base leading-auto text-secondary-foreground',
          'before:-inset-y-1 before:-start-2 before:-end-1',
          'hover:not-data-[disabled]:bg-muted dark:hover:not-data-[disabled]:bg-accent-strong',
          'active:not-data-[disabled]:bg-background-pressed dark:active:not-data-[disabled]:bg-background-pressed',
          // While its list is open it keeps the pressed wash (dark uses the press's).
          'data-[state=open]:bg-background-pressed',
          'data-[disabled]:opacity-disabled-soft',
          // Empty, the root keeps its dark ink: its words alone take the mid ink (on SelectValue).
          'data-[placeholder]:text-secondary-foreground',
        ].join(' '),
      },
    ],
    defaultVariants: { shape: 'field', size: 'md', variant: 'default' },
  },
);

/**
 * The frame that clips the value to one line, as wide as its words. The chip draws none: its words sit in the trigger
 * beside the icon, cut on their own.
 */
const selectValueFrameVariants = cva('min-w-0', {
  variants: {
    shape: {
      field: 'truncate',
      pill: '',
    },
    variant: {
      default: '',
      ghost: '',
      menu: '',
    },
  },
  // The menu field's words at weight 450, on the frame that holds them, and its empty words in the mid text colour.
  compoundVariants: [
    {
      shape: 'field',
      variant: 'menu',
      class: 'font-book text-secondary-foreground group-data-[placeholder]/select:text-muted-foreground',
    },
  ],
  defaultVariants: { shape: 'field', variant: 'default' },
});

/** The row inside the frame that sets the value's icon before its words. */
const SELECT_VALUE_ROW = 'flex items-center';

/**
 * The block the value's words sit in (their type is the trigger's). Radix's own value span inside it lays out no box of
 * its own (`*:contents`): the words are the block's.
 */
const selectValueVariants = cva('*:contents', {
  variants: {
    shape: {
      field: 'block z-0 overflow-hidden text-ellipsis',
      pill: '',
      // The chip's words' frame: a row cut at 152 px with an ellipsis, with its gap, in the chip's colour; and the
      // words (Radix's own value span, a box here) on one line, 12 px on a normal line height (the size step first, the
      // line height after it) at weight 450, in the dark text colour. Positioned (no offset), so the pointer reaches it
      // over the chip's hit area (`before:`) and its cut words can name themselves.
      chip: [
        'relative flex items-center gap-1 max-w-pane-2xs overflow-hidden text-ellipsis',
        '*:block *:truncate *:text-sm *:leading-auto *:font-book *:text-secondary-foreground',
      ].join(' '),
      // The ghost chip's words: one cut line in the trigger's own type and colour (a chosen value's dark colour, the
      // empty property's mid colour); positioned over the hit area, as the chip's.
      ghost: 'relative block min-w-0 truncate group-data-[placeholder]/select:text-muted-foreground',
    },
  },
  defaultVariants: { shape: 'field' },
});

/**
 * The muted words after the value. Radix's value span around them turns pointer events off; these words take them back.
 */
const SELECT_VALUE_DESCRIPTION = 'pointer-events-auto text-muted-foreground';

/**
 * The box holding the chosen value's icon before its words. The icon is the caller's (a state, a priority, a person's
 * avatar: a different one a value).
 */
const selectValueIconVariants = cva('flex items-center justify-center', {
  variants: {
    variant: {
      // The chip's icon: 14 px, 4 px before the words, in the chip's colour.
      default:
        'size-3.5 me-1 transition-[fill,stroke] motion-enter group-hover/select:motion-press group-active/select:motion-press',
      // The ghost chip's icon: 16 px, the trigger's 6 px gap after it, in the mid colour whatever the words' colour.
      ghost: 'size-4 text-muted-foreground',
      // The field's icon: 16 px, 5 px before the words, in the mid colour.
      field: 'size-4 me-1 text-muted-foreground',
    },
  },
  defaultVariants: { variant: 'default' },
});

/** Which drawing of the value's words and icon a trigger's shape and variant take. */
const lookOf = (shape: SelectShape, variant: SelectVariant) =>
  shape === 'chip' ? (variant === 'ghost' ? 'ghost' : 'chip') : 'field';

/** The chevron's holder, pinned to the trailing edge (10 px in on the 32 px field, 6 px on the 24 px, 12 px on the 36 px). */
const selectIconVariants = cva('flex items-center', {
  variants: {
    shape: {
      field: 'absolute inset-y-0',
      pill: '',
    },
    size: {
      md: '',
      sm: '',
      lg: '',
    },
  },
  compoundVariants: [
    { shape: 'field', size: 'md', class: 'end-2.5' },
    { shape: 'field', size: 'sm', class: 'end-1.5' },
    { shape: 'field', size: 'lg', class: 'end-3' },
  ],
  defaultVariants: { shape: 'field', size: 'md' },
});

/** The chevron, the pack's own icon. */
const selectIconIndicatorVariants = cva('shrink-0 overflow-hidden', {
  variants: {
    shape: {
      // The pack's outline chevron is stroked in the current colour.
      field: 'w-2.5 align-middle',
      pill: [
        'w-2 ms-1 transition-[fill] duration-base ease-in-out',
        'group-hover/select:motion-press',
        'group-active/select:motion-press',
        'group-focus-visible/select:motion-press',
      ].join(' '),
    },
    size: {
      md: '',
      sm: '',
      lg: '',
    },
  },
  compoundVariants: [
    { shape: 'field', size: 'md', class: 'stroke-muted-foreground' },
    { shape: 'field', size: 'lg', class: 'stroke-muted-foreground' },
    // The 24 px field's chevron colour: the same grey in light, a touch lighter in dark.
    { shape: 'field', size: 'sm', class: 'stroke-muted-foreground' },
  ],
  defaultVariants: { shape: 'field', size: 'md' },
});

/** The chevron's box in each shape, and its ink inside it on the field (both sizes). */
const CHEVRON = {
  field: { box: { w: 10, h: 5 }, ink: { x: 1.29, y: 0.37, w: 7.42, h: 4.27 } },
  // The field's newer chevron: a 10 × 29 px box filling the field's height, a larger ink (8.25 × 4.74 px at
  // 0.88, 12.14) and a heavier 1.55 px stroke.
  newer: { box: { w: 10, h: 29 }, ink: { x: 0.88, y: 12.14, w: 8.25, h: 4.74, strokeWidth: 1.55 } },
  pill: { box: { w: 8, h: 9 }, ink: undefined },
} as const;

/**
 * Whether a field trigger draws the newer chevron: the 32 and 36 px fields (the dimmed ones too), the menu field, and the
 * field with an icon before its words (a `SelectValue` holding a `mark`, at either size); the 24 px field keeps the
 * older one. The `SelectValue` reports it itself (`markValueIcon` while it holds a `mark`; the returned call unmarks
 * it), wherever a caller's own wrapper puts it, so the trigger never reads its children.
 */
const SelectChevronContext = createContext<{ drawn: 'older' | 'newer'; markValueIcon: (() => () => void) | null }>({
  drawn: 'older',
  markValueIcon: null,
});

/**
 * Whether the caller set a `SelectValueMedia` of its own in the trigger (a person's avatar drawn its own way): the
 * `SelectValue` then draws no chosen row's mark beside it. The icon reports it itself (`holdIcon`; the returned call
 * lets it go), wherever a caller's wrapper puts it, so the trigger never reads its children.
 */
const SelectOwnIconContext = createContext<{ held: boolean; holdIcon: (() => () => void) | null }>({
  held: false,
  holdIcon: null,
});

/**
 * A create still on its way, its words on the list's loading row, or one refused, its words back in the search and its
 * sentence shown, for a static preview (attributes no type names).
 */
type Held = { 'data-still-creating'?: string; 'data-still-refused'?: { words: string; reason: string } };

/**
 * One option from a short closed list; to type and search use Combobox.
 * The select's root, which holds the chosen value, the open state and the popover its list opens in, and draws nothing
 * of its own. Controlled (`value`, `onValueChange`, `open`, `onOpenChange`) or not (`defaultValue`, `defaultOpen`);
 * modal by default, `modal={false}` for a picture held open. For a long list a person types into the field itself to
 * find a value, or results your code fetches as they type, use Combobox. `optional` opens the list with a row that sets
 * the value back to none (`''`, the empty look); `onCreate` offers "Create …" when the search matches no row.
 */
export function Select({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  value: valueProp,
  defaultValue,
  onValueChange,
  modal = true,
  optional = false,
  onCreate,
  children,
  ...props
}: Omit<ComponentProps<typeof SelectPrimitive.Root>, 'value'> & {
  /** The chosen value, when the caller holds it; left out (or `undefined`), the select holds its own. */
  value?: string | undefined;
  /** Whether the open list holds the focus and hides the page from assistive technology. */
  modal?: boolean;
  /**
   * The value may be none: the list opens with a row at its top ("No priority", `SelectContent`'s `noneRowLabel`) that
   * sets it back to `''`, the trigger's empty look (a chip's dashed outline). Off by default.
   */
  optional?: boolean | undefined;
  /**
   * Makes an option from the words a person searched for when no row matches them: the list offers them as its one row
   * ("Create “…”", `SelectContent`'s `createLabel`), and Enter or a click calls this with the words, trimmed. Add the
   * new `SelectItem` to your list and return its value: it is chosen and the list closes (return `undefined` to choose
   * nothing). Left out, no row is offered.
   *
   * It may return a promise instead (your server saves the new option): the list stays open, a loading row saying
   * "Creating “…”" (`SelectContent`'s `creatingLabel`) in place of the Create row, the trigger busy and the search still
   * typed in; one create at a time. Resolved to the new value: it is chosen and the list closes, as above (unless an
   * option was picked meanwhile: that pick stands). Rejected, or thrown at once: nothing is chosen, the words stay in
   * the search, the trigger shows its danger edge and the error's message stands under the search, read out ("It could
   * not be created. Try again." when the error has no message of its own); typing again clears it.
   */
  onCreate?: ((words: string) => string | undefined | PromiseLike<string | undefined>) | undefined;
}) {
  const {
    'data-still-creating': stillCreating,
    'data-still-refused': stillRefused,
    ...rootProps
  } = props as typeof props & Held;
  const [own, setOwn] = useState(defaultOpen);
  const open = openProp ?? own;
  // The last create refused: its words and why, until the search's words change, an option is picked or the list closes.
  const [refusal, setRefusal] = useState<{ words: string; reason: string } | null>(stillRefused ?? null);
  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOwn(next);
      if (!next) setRefusal(null);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );
  const [ownValue, setOwnValue] = useState(defaultValue);
  const value = valueProp ?? ownValue;
  // Counts the person's choices (a pick, a create): an answer that comes after a later choice leaves that choice standing.
  const choices = useRef(0);
  // A pick made with the pointer, in the moment its row's own close follows (the list's close holds for it, below).
  const pickedByPointer = useRef(false);
  const pick = useCallback(
    (next: string) => {
      choices.current += 1;
      pickedByPointer.current = !keyboard.current;
      queueMicrotask(() => {
        pickedByPointer.current = false;
      });
      setRefusal(null);
      if (valueProp === undefined) setOwnValue(next);
      onValueChange?.(next);
    },
    [valueProp, onValueChange],
  );
  // The create on its way (`onCreate` answered with a promise), by its words; read through a ref too, so a second create
  // in the same moment makes nothing.
  const [creating, setCreatingState] = useState<string | null>(stillCreating ?? null);
  const creatingNow = useRef<string | null>(creating);
  const setCreating = (next: string | null) => {
    creatingNow.current = next;
    setCreatingState(next);
  };
  // Set as the Create row hands its words to a create that waits: the pick's own close is let go, the list stays open.
  const holdOpen = useRef(false);
  const keepOpen = () => {
    holdOpen.current = true;
    // the row's close comes in the same moment, or not at all
    queueMicrotask(() => {
      holdOpen.current = false;
    });
  };
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  // What an answer that comes later calls: the handlers as the last render left them.
  const later = useLatest({
    pick,
    close: () => {
      if (open) setOpen(false);
    },
  });
  /** `onCreate` asked for the words searched for: chosen at once, or once its promise answers. */
  const create =
    onCreate === undefined
      ? undefined
      : (asked: string) => {
          // one create at a time: the list stays as it is
          if (creatingNow.current !== null) {
            keepOpen();
            return;
          }
          setRefusal(null);
          let made: ReturnType<typeof onCreate>;
          try {
            made = onCreate(asked);
          } catch (reason) {
            keepOpen();
            setRefusal({ words: asked, reason: reasonOf(reason) });
            return;
          }
          if (!isPending(made)) {
            if (made !== undefined) pick(made);
            return;
          }
          // the list stays open on its loading row while the create waits
          keepOpen();
          choices.current += 1;
          const mine = choices.current;
          setCreating(asked);
          made.then(
            (made) => {
              if (!mounted.current) return;
              setCreating(null);
              if (choices.current !== mine) return;
              if (made !== undefined) later.current.pick(made);
              later.current.close();
            },
            (reason: unknown) => {
              if (!mounted.current) return;
              setCreating(null);
              if (choices.current !== mine) return;
              setRefusal({ words: asked, reason: reasonOf(reason) });
            },
          );
        };
  const trigger = useRef<HTMLButtonElement | null>(null);
  const keyboard = useRef(false);
  // The pick's hold: closed by a click's pick, the list stays open for the theme's slow step, so the check is seen on
  // the row just chosen before the list leaves; a pick by the keys (Enter) closes at once, and any other close (Escape,
  // a press outside, the trigger) cuts the hold short. The step is read from the page (`--duration-slow`), so a retuned
  // token times it too; under reduced motion it is next to nothing and the list closes at once.
  const held = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeLater = useLatest(setOpen);
  useEffect(
    () => () => {
      if (held.current) clearTimeout(held.current);
    },
    [],
  );
  // The list's panel is the popover's dialog, never the primitive's own content (not mounted here): the root ids it and
  // the list, mounted closed too, says which id its panel carries, so the trigger names an element that is in the page.
  const panelId = useId();
  const [panel, setPanel] = useState<string | undefined>(undefined);
  const showPanel = useCallback((id: string) => {
    setPanel(id);
    return () => setPanel((prev) => (prev === id ? undefined : prev));
  }, []);
  // The rows' words and marks by value. Radix's own value span shows the words of Radix's own chosen item, and none is
  // drawn here (the list is the filterable list's rows): the rows pass their words and marks up instead, read while the
  // list is closed too, so `SelectValue` with no children of its own shows the chosen row's words, and with no `mark`
  // of its own the chosen row's mark, picked or controlled.
  const [rows, setRows] = useState<ReadonlyMap<string, SelectRow>>(() => new Map());
  const collect = useCallback((row: string, read: SelectRow) => {
    const same = (known: SelectRow | undefined) => known?.words === read.words && known?.mark === read.mark;
    setRows((prev) => (same(prev.get(row)) ? prev : new Map(prev).set(row, read)));
    return () =>
      setRows((prev) => {
        if (!same(prev.get(row))) return prev;
        const next = new Map(prev);
        next.delete(row);
        return next;
      });
  }, []);
  const { name, required, form, autoComplete, disabled } = rootProps;
  // A form's reset puts back the first value, an empty one included, as a native select's does.
  const first = useRef(value);
  const reset = useLatest(() => {
    if (valueProp === undefined) setOwnValue(first.current);
    if (first.current !== value) onValueChange?.(first.current as string);
  });
  useEffect(() => {
    const button = trigger.current;
    const owner = form ? button?.ownerDocument.getElementById(form) : button?.form;
    if (!(owner instanceof HTMLFormElement)) return;
    const onReset = () => reset.current();
    owner.addEventListener('reset', onReset);
    return () => owner.removeEventListener('reset', onReset);
  }, [form, reset]);
  return (
    <SelectOpenContext.Provider value={{ open, setOpen }}>
      <SelectListContext.Provider
        value={{
          value,
          pick,
          rows,
          collect,
          trigger,
          keyboard,
          panelId,
          panel,
          showPanel,
          optional,
          create,
          creating,
          refusal,
          refusalId: `${panelId}-refusal`,
          forget: () => setRefusal(null),
        }}
      >
        <SelectPrimitive.Root
          open={open}
          onOpenChange={setOpen}
          // Always a value for Radix's root, an empty one while none is chosen (Radix reads both as the placeholder),
          // so a first pick never switches it from uncontrolled to controlled.
          value={value ?? ''}
          // No change from Radix itself reaches the value. In a form Radix keeps a hidden field, which holds an option
          // for Radix's own items alone (none is drawn here): set to any value, it reads empty and sends that back as a
          // change, which would undo every pick. A form's reset, Radix's other change, is the root's own (below).
          onValueChange={undefined as never}
          {...rootProps}
          // Radix's hidden form field holds an option for Radix's own items alone, none of which is drawn, so it would
          // give the form nothing: the form's field is the select's own, below.
          name={undefined as never}
          required={undefined as never}
        >
          <CommandPopover
            open={open}
            onOpenChange={(next) => {
              // A create that waits keeps the list open past the Create row's own close.
              if (!next && holdOpen.current) {
                holdOpen.current = false;
                return;
              }
              if (held.current) {
                clearTimeout(held.current);
                held.current = null;
              }
              if (!next && pickedByPointer.current) {
                pickedByPointer.current = false;
                const at = trigger.current ?? document.documentElement;
                const hold = durationMs(getComputedStyle(at).getPropertyValue('--duration-slow'), 0);
                if (hold > 0) {
                  held.current = setTimeout(() => {
                    held.current = null;
                    closeLater.current(false);
                  }, hold);
                  return;
                }
              }
              setOpen(next);
            }}
            modal={modal}
          >
            {children}
          </CommandPopover>
          {name === undefined && !required ? null : (
            <select
              aria-hidden="true"
              tabIndex={-1}
              name={name}
              required={required}
              disabled={disabled}
              form={form}
              autoComplete={autoComplete}
              value={value ?? ''}
              onChange={(event) => pick(event.target.value)}
              className="sr-only"
            >
              {value ? null : <option value="" />}
              {[...new Set([...rows.keys(), ...(value ? [value] : [])])].map((row) => (
                <option key={row} value={row} />
              ))}
            </select>
          )}
        </SelectPrimitive.Root>
      </SelectListContext.Provider>
    </SelectOpenContext.Provider>
  );
}

/** The props `Select` takes, by name. */
export type SelectProps = ComponentProps<typeof Select>;

/**
 * A chip folded to its icon says its name — its property and value, "Priority: High" — in the theme's Tooltip, by the rules
 * the four chips share (lib/folded-chip-tip.ts): this chip draws the Tooltip parts with the props they return.
 */
function FoldedChipTip({
  iconOnly,
  listOpen,
  children,
}: {
  iconOnly: boolean | 'narrow';
  listOpen: boolean;
  children: ReactElement;
}) {
  const tip = useFoldedChipTip({
    iconOnly,
    listOpen,
    wordsSelector: '[data-slot="select-value"]',
  });
  if (!tip.drawn) return children;
  return (
    <Tooltip {...tip.root}>
      <TooltipTrigger {...{ asChild: true }} {...tip.trigger}>
        {children}
      </TooltipTrigger>
      {tip.words === undefined ? null : <TooltipContent>{tip.words}</TooltipContent>}
    </Tooltip>
  );
}

/**
 * The closed select a person clicks to choose a value, edged in the danger colour while marked aria-invalid (as
 * FieldInvalid marks it): `shape="field"` (the default) for a form or settings field, `shape="pill"` for a compact
 * period or filter choice, `shape="chip"` for a property chip showing its chosen value (its icon before its words, no
 * chevron; dashed while empty); `size="sm"` for the 24 px field of a settings row or a card, or the 28 px pill
 * (`md`, the default: the 32 px field, a text field's height, its words 16 px on a phone as a text field's are; the
 * 32 px pill); `size="lg"` for the 36 px field or pill of a roomier form, level with a text field's lg. `variant="ghost"` on a chip draws the 28 px property chip of a details sidebar (no fill, no ring; muted
 * words while empty); `variant="menu"` on the field draws a menu button's field (its words at 450). Holds a
 * `SelectValue` (its `mark` before the words) and the chevron, a `SelectIcon` the caller composes (the trigger draws
 * none of its own); needs an `aria-label` or a label pointing at it, since a combobox takes no name from its words (the
 * list's search field takes that name too). With a `SelectContent` under the root it says `aria-haspopup="dialog"`, and
 * while open `aria-controls` names the list's panel. On a touch screen every shape is at least 44 px high by itself (no
 * prop). `iconOnly` folds a chip to its icon (`'narrow'`: while its chip row, `@container/chip-row`, is narrow). The
 * field fills its caller's width whatever the window's: a narrow column in a wide window and a wide column in a
 * narrow window alike (cap it with a class of yours, `max-w-…`).
 */
export function SelectTrigger({
  className,
  shape,
  size,
  variant,
  iconOnly = false,
  onPointerDown,
  onClick,
  onKeyDown,
  ref,
  ...props
}: ComponentProps<typeof SelectPrimitive.Trigger> &
  VariantProps<typeof selectTriggerVariants> & {
    /**
     * A chip as its icon alone: `true` always; `'narrow'` while its row, which must carry the class
     * `@container/chip-row` (a create dialog's does), is under 641 px.
     */
    iconOnly?: boolean | 'narrow';
  }) {
  const resolved: SelectShape = shape ?? 'field';
  const resolvedSize: SelectSize = size ?? 'md';
  const resolvedVariant: SelectVariant = variant ?? 'default';
  const only =
    resolved !== 'chip' || resolvedVariant === 'ghost'
      ? undefined
      : iconOnly === true
        ? CHIP_ICON_ONLY.always
        : iconOnly === 'narrow'
          ? CHIP_ICON_ONLY.narrow
          : undefined;
  const [valueIcon, setValueIcon] = useState(false);
  const markValueIcon = useCallback(() => {
    setValueIcon(true);
    return () => setValueIcon(false);
  }, []);
  const [ownIcons, setOwnIcons] = useState(0);
  const holdIcon = useCallback(() => {
    setOwnIcons((count) => count + 1);
    return () => setOwnIcons((count) => count - 1);
  }, []);
  const chevron =
    resolved === 'field' && (resolvedSize !== 'sm' || resolvedVariant === 'menu' || valueIcon) ? 'newer' : 'older';
  const root = useContext(SelectOpenContext);
  const list = useContext(SelectListContext);
  const pointer = useRef('');
  return (
    <SelectShapeContext.Provider value={resolved}>
      <SelectSizeContext.Provider value={resolvedSize}>
        <SelectVariantContext.Provider value={resolvedVariant}>
          <SelectChevronContext.Provider value={{ drawn: chevron, markValueIcon }}>
            <SelectOwnIconContext.Provider value={{ held: ownIcons > 0, holdIcon }}>
              <SelectIconOnlyContext.Provider value={only}>
                <FoldedChipTip iconOnly={only ? iconOnly : false} listOpen={root?.open ?? false}>
                  {/* The list's popover is placed against the trigger; the anchor adds no element and no attribute. */}
                  <CommandPopoverAnchor {...{ asChild: true }}>
                    <SelectPrimitive.Trigger
                      ref={(node) => {
                        setRef(list?.trigger, node);
                        return setRef(ref, node);
                      }}
                      data-slot="select-trigger"
                      data-shape={resolved}
                      data-size={resolvedSize}
                      data-variant={resolvedVariant}
                      className={cn(
                        selectTriggerVariants({ shape: resolved, size: resolvedSize, variant: resolvedVariant }),
                        only?.box,
                        className,
                      )}
                      onPointerDown={(event) => {
                        onPointerDown?.(event);
                        pointer.current = event.pointerType;
                        noteKeys(list?.keyboard, false);
                        // No list is drawn, so nothing outside closes what the press opened: a second press on the trigger does.
                        if (
                          !event.defaultPrevented &&
                          root?.open &&
                          event.button === 0 &&
                          event.pointerType === 'mouse'
                        ) {
                          root.setOpen(false);
                          event.preventDefault();
                        }
                      }}
                      onClick={(event) => {
                        onClick?.(event);
                        // Radix focuses the trigger from script after a mouse press, for the list to take the focus from; with no
                        // list, that focus would stay and draw the keyboard's ring on a click.
                        if (pointer.current === 'mouse') event.preventDefault();
                      }}
                      onKeyDown={(event) => {
                        onKeyDown?.(event);
                        noteKeys(list?.keyboard, true);
                        if (!event.defaultPrevented && root?.open && event.key === 'Escape') {
                          root.setOpen(false);
                          event.preventDefault();
                        }
                      }}
                      // The panel the list opens in, named while open; never the primitive's own content id (not mounted).
                      aria-controls={root?.open && list?.panel ? list.panel : undefined}
                      aria-haspopup={list?.panel ? 'dialog' : undefined}
                      // The trigger's own open state and description, whatever a folded chip's tooltip
                      // round it would write on it.
                      data-state={root?.open ? 'open' : 'closed'}
                      aria-describedby={props['aria-describedby']}
                      {...props}
                      // A create on its way (`onCreate`'s promise) says the trigger is busy; a refused one marks it invalid
                      // (its danger edge) until the list closes; the caller's own marks otherwise.
                      aria-busy={props['aria-busy'] ?? (list?.creating == null ? undefined : true)}
                      aria-invalid={list?.refusal ? true : props['aria-invalid']}
                    />
                  </CommandPopoverAnchor>
                </FoldedChipTip>
              </SelectIconOnlyContext.Provider>
            </SelectOwnIconContext.Provider>
          </SelectChevronContext.Provider>
        </SelectVariantContext.Provider>
      </SelectSizeContext.Provider>
    </SelectShapeContext.Provider>
  );
}

/** The props `SelectTrigger` takes, by name. */
export type SelectTriggerProps = ComponentProps<typeof SelectTrigger>;

/** A row's words as the trigger shows them: its children without the key hint at the row's end. */
const rowWords = (children: ReactNode): ReactNode =>
  Children.toArray(children).filter((child) => !(isValidElement(child) && partType(child) === CommandShortcut));

/**
 * The chosen value's words inside the trigger, cut with an ellipsis when the field is narrower: while a value is
 * chosen, the chosen row's words (read from the list's `SelectItem`, its key hint left in the list), or the children
 * when a caller gives its own; else `placeholder`. A `SelectValueDescription` may follow the words. Before them, in the
 * field's frame or beside a chip's words, the value's mark (its state, its priority, the person): the chosen
 * `SelectItem`'s own `mark`, so it changes with the value; `placeholderMark` while nothing is chosen. A `mark` given
 * here is drawn whatever the value (a property's own icon); children of your own, or a `SelectValueMedia` of your own in
 * the trigger, draw no chosen row's mark.
 */
export function SelectValue({
  className,
  mark,
  placeholderMark,
  children,
  ...given
}: ComponentProps<typeof SelectPrimitive.Value> & {
  /**
   * An icon before the value's words whatever the value (a property's own icon); left out, the chosen option's `mark`.
   */
  mark?: ReactNode;
  /** The icon beside the `placeholder` while nothing is chosen. */
  placeholderMark?: ReactNode;
}) {
  const list = useContext(SelectListContext);
  const { markValueIcon } = useContext(SelectChevronContext);
  const { held } = useContext(SelectOwnIconContext);
  const chosen = list?.value ? list.rows.get(list.value) : undefined;
  // The chosen row's own mark, or the empty one while nothing is chosen; never beside words or an icon of the caller's.
  const derived = children !== undefined || held ? undefined : list?.value ? chosen?.mark : placeholderMark;
  const drawn = mark !== undefined ? mark : (derived ?? undefined);
  const holdsIcon = drawn !== undefined;
  useLayoutEffect(() => (holdsIcon && markValueIcon ? markValueIcon() : undefined), [holdsIcon, markValueIcon]);
  const props = {
    ...given,
    children: children !== undefined ? children : chosen === undefined ? undefined : rowWords(chosen.words),
  };
  const shape = useContext(SelectShapeContext);
  const variant = useContext(SelectVariantContext);
  const look = lookOf(shape, variant);
  const only = useContext(SelectIconOnlyContext);
  const iconBox = drawn === undefined ? null : <ValueIconBox>{drawn}</ValueIconBox>;
  // Radix's own value span takes no class (it is not meant to be styled): the words' look sits on the span round it.
  if (look !== 'field')
    return (
      <>
        {iconBox}
        <span
          data-slot="select-value"
          className={cn(selectValueVariants({ shape: look }), look === 'chip' && only?.words, className)}
          // The chip's words are cut by Radix's own span inside, which takes no pointer: read the cut there.
          onPointerEnter={(event) =>
            titleWhenCut(event, look === 'chip' ? event.currentTarget.firstElementChild : undefined)
          }
        >
          <SelectPrimitive.Value {...props} />
        </span>
      </>
    );
  const value = (
    <span
      data-slot="select-value"
      className={cn(selectValueVariants({ shape }), className)}
      onPointerEnter={titleWhenCut}
    >
      <SelectPrimitive.Value {...props} />
    </span>
  );
  return (
    <span
      data-slot="select-value-frame"
      className={selectValueFrameVariants({ shape: shape === 'pill' ? 'pill' : 'field', variant })}
    >
      {iconBox ? (
        <span data-slot="select-value-row" className={SELECT_VALUE_ROW}>
          {iconBox}
          {value}
        </span>
      ) : (
        value
      )}
    </span>
  );
}

/** The props `SelectValue` takes, by name. */
export type SelectValueProps = ComponentProps<typeof SelectValue>;

/**
 * The chosen value's icon before its words (its state, its priority, the person), the caller's own, in a 14 px box in a
 * chip and a 16 px one in the ghost chip and the field. `SelectValue` places the chosen option's own `mark` in it by
 * itself; set one of your own here only for an icon you draw your own way, and change it with the value: the
 * `SelectValue` beside it then draws no mark.
 */
export function SelectValueMedia(props: ComponentProps<'span'>) {
  const { holdIcon } = useContext(SelectOwnIconContext);
  useLayoutEffect(() => holdIcon?.(), [holdIcon]);
  return <ValueIconBox {...props} />;
}

/** The props `SelectValueMedia` takes, by name. */
export type SelectValueMediaProps = ComponentProps<typeof SelectValueMedia>;

/** The value icon's box, the slot `SelectValueMedia` and `SelectValue`'s own mark are drawn in. */
function ValueIconBox({ className, ...props }: ComponentProps<'span'>) {
  const look = lookOf(useContext(SelectShapeContext), useContext(SelectVariantContext));
  const variant = look === 'chip' ? 'default' : look;
  const only = useContext(SelectIconOnlyContext);
  return (
    <span
      data-slot="select-value-media"
      className={cn(selectValueIconVariants({ variant }), look === 'chip' && only?.icon, className)}
      {...props}
    />
  );
}

/** Muted words after the value, such as a note that the chosen option is the default one. */
export function SelectValueDescription({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="select-value-description" className={cn(SELECT_VALUE_DESCRIPTION, className)} {...props} />;
}

/** The props `SelectValueDescription` takes, by name. */
export type SelectValueDescriptionProps = ComponentProps<typeof SelectValueDescription>;

/**
 * The trailing chevron that says the field opens a choice; its children replace the chevron. A chip draws none; one a
 * caller adds takes the pill's.
 */
export function SelectIcon({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Icon>) {
  const own = useContext(SelectShapeContext);
  const shape = own === 'chip' ? 'pill' : own;
  const size = useContext(SelectSizeContext);
  const { drawn } = useContext(SelectChevronContext);
  const chevron = CHEVRON[shape === 'field' && drawn === 'newer' ? 'newer' : shape];
  return (
    <SelectPrimitive.Icon
      data-slot="select-icon"
      className={cn(selectIconVariants({ shape, size }), className)}
      {...props}
    >
      {children ?? (
        <Glyph
          data-slot="select-icon-indicator"
          icon="chevron-down"
          box={chevron.box}
          ink={chevron.ink}
          className={selectIconIndicatorVariants({ shape, size })}
        />
      )}
    </SelectPrimitive.Icon>
  );
}

/** The props `SelectIcon` takes, by name. */
export type SelectIconProps = ComponentProps<typeof SelectIcon>;

/** The select list's visible search field: its words' block padding, its grey placeholder. */
const SELECT_SEARCH_FIELD = [
  'w-full h-full overflow-clip py-2.5 bg-transparent outline-none cursor-text leading-auto',
  // The platform's search decorations off (the field has its appearance off and draws neither).
  '[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden',
  // Keyboard focus: the field draws no ring of its own (the caret is its only sign), so it takes the theme's 1 px
  // accent keyboard ring a pixel inside its box (as the tabs draw it), on the attribute the focus runtime sets when the
  // keys moved focus (in an editable region browsers match :focus-visible on a click too), as the composer's editor
  // does.
  'data-[focus-visible]:outline-solid data-[focus-visible]:outline-1 data-[focus-visible]:-outline-offset-1 data-[focus-visible]:outline-ring',
  'text-secondary-foreground placeholder:text-muted-foreground transition-[color] duration-fast ease-in-out',
].join(' ');

/**
 * The panel never taller than the room the positioning primitive leaves it on its side (the window's
 * edge less the gutter); the list inside scrolls, the search field above it stays.
 */
const SELECT_PANEL_FIT = 'max-h-(--radix-popover-content-available-height)';

/**
 * The row of a create on its way (`onCreate`'s promise): the combobox's loading row, class for class — the no-match
 * row's box (its height, its padding, its 1 px past the list) and its grey words, centred, the small spinner before
 * them; alone in the list it takes the list's padding off, as the no-match row does.
 */
const SELECT_CREATING =
  'flex items-center justify-center gap-2 h-10.5 -mb-px px-3.5 pt-0.5 pb-1 text-base leading-auto font-book text-subtle-foreground';

/** The list: alone, the creating row stands in it as the no-match row does (no padding over or under it). */
const SELECT_LIST = '[&>[cmdk-list-sizer]:has(>[data-slot=select-message]:only-child)]:py-0';

/**
 * Why a create was refused, under the search row: the field's error line (the theme's FieldError) at the search
 * field's insets, a hairline under it as under the search row. It takes the panel's width and never gives it one
 * (`w-0 min-w-full`): the sentence wraps inside the width the search row and the rows set, where it once widened the
 * panel to its own one line (610 px).
 */
const SELECT_REFUSAL = 'w-0 min-w-full ps-3.5 pe-3 py-2 border-b-half border-b-border';

/**
 * The select's open LIST: the filterable list in the popover its root holds, placed below the trigger at its start, 4
 * px off. The panel is Command's; above the list sits the VISIBLE search field (14 px in, 12 px out, a hairline under
 * it; a 36 px grid row, the field and its `hint` 14 px apart; 10 px above and below its words, its `placeholder`
 * showing in grey), which the panel's width follows (the field's own width, its gap and its hint: 228 px with a two-key
 * hint, 174 px at the least); `search={false}` clips it to nothing, as the menu's is. The chosen row is the active one
 * as it opens. Name it with `aria-label`; its search field is named `searchLabel`, else the trigger's own name, else
 * its `searchPlaceholder`. `container` places it, as Command's does. A pick closes it: the panel's `closeOnSelect` is
 * ignored. A long list stays inside the window: with no room below it flips above the trigger, it shifts sideways to
 * stay `collisionPadding` (8 px) inside the window's edges, and it is never taller than the room left on its side, its
 * list scrolling under the search field.
 */
export function SelectContent({
  children,
  searchPlaceholder,
  hint,
  search = true,
  searchLabel,
  empty,
  noneRowLabel = searchLabel ? `No ${searchLabel.toLocaleLowerCase()}` : 'Clear',
  createLabel = (words) => `Create “${words}”`,
  creatingLabel = (words) => `Creating “${words}”`,
  collisionPadding = 8,
  className,
  onCloseAutoFocus,
  onKeyDownCapture,
  onPointerDownCapture,
  onPointerDownOutside,
  ...props
}: Omit<ComponentProps<typeof CommandPopoverContent>, 'closeOnSelect'> & {
  /**
   * The row that sets an `optional` select back to none; "No <searchLabel>", else "Clear", by default.
   */
  noneRowLabel?: string | undefined;
  /** The row offering to create the words searched for (`onCreate`); `Create “<words>”` by default. */
  createLabel?: ((words: string) => string) | undefined;
  /**
   * The loading row while a create's promise waits; `Creating “<words>”` by default.
   */
  creatingLabel?: ((words: string) => string) | undefined;
  /**
   * The search field's placeholder words; they name the field when nothing else does. The empty trigger's own words are
   * `SelectValue`'s `placeholder`.
   */
  searchPlaceholder?: string | undefined;
  /** The key hint at the field's end (the theme's `ShortcutKey`s). */
  hint?: ReactNode;
  /** The search field shown, or (`false`) none. */
  search?: boolean | undefined;
  /**
   * The search field's name for assistive technology. Left out, the field takes the trigger's own name
   * (its `aria-label`, its `aria-labelledby`, or the label pointing at it), else its `searchPlaceholder` words.
   */
  searchLabel?: string | undefined;
  /** The words shown while no row matches. */
  empty?: ReactNode;
}) {
  const list = useContext(SelectListContext);
  // The panel's id (a caller's own wins), told to the root while the list is mounted, closed too: the trigger names it.
  const panelId = props.id ?? list?.panelId;
  const showPanel = list?.showPanel;
  useLayoutEffect(() => (panelId && showPanel ? showPanel(panelId) : undefined), [panelId, showPanel]);
  // The rows are read where nothing draws them, open or closed (never on the server or while the page hydrates, as
  // Radix's own closed content), so the trigger shows the chosen row's words before the list ever opens.
  const [fragment] = useState(() => (typeof DocumentFragment === 'undefined' ? null : new DocumentFragment()));
  const client = useSyncExternalStore(noSubscription, onClient, onServer);
  const collector =
    client && fragment && list
      ? createPortal(
          <SelectCollectContext.Provider value={list.collect}>
            <Command>{children}</Command>
          </SelectCollectContext.Provider>,
          fragment,
        )
      : null;
  // The layer's handlers hold the root's two refs alone, never its setters (a setter holds the whole tree it renders in).
  const keyboard = list?.keyboard;
  const trigger = list?.trigger;
  // The trigger's own name, read from the trigger the root holds each time the list renders and after it (a caller may
  // rename it).
  const triggerName = useSyncExternalStore(
    noSubscription,
    () => accessibleName(trigger?.current),
    () => undefined,
  );
  const name = searchLabel ?? triggerName ?? searchPlaceholder;
  // A frozen preview (`data-still`, an attribute no exported type names; Command reads it too), for static
  // documentation pictures: read here as well, since this panel's own outside-press handler replaces Command's hold.
  const still = (props as typeof props & { 'data-still'?: boolean })['data-still'] ?? false;
  // A static preview is placed with no collision handling and keeps its whole height (its picture never depends on the
  // window it is drawn in), unless it asks for collisions back (`avoidCollisions`).
  const fits = !still || props.avoidCollisions === true;
  // The none row and the create row, each by a value of this list's own (no caller's value is it).
  const own = useId();
  const noneValue = `${own}none`;
  const createValue = `${own}create`;
  const create = list?.create;
  // The Create row, alone in the list while it stands, is its active row, as the combobox's is: a list opened on words
  // already typed (a refused create's, kept) left the row it opened on active, one the words hide, so Enter picked nothing.
  const [offered, setOffered] = useState(false);
  // The words searched for, held here so a refused create's words are in the search again when the list reopens; a
  // list that closes forgets them, as it always has.
  const isOpen = useContext(SelectOpenContext)?.open ?? false;
  // (reopened while a create waits, the words being created)
  const kept = () => list?.refusal?.words ?? list?.creating ?? '';
  const [words, setWords] = useState(() => (isOpen ? kept() : ''));
  const [wasOpen, setWasOpen] = useState(isOpen);
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    setWords(isOpen ? kept() : '');
  }
  const refusal = list?.refusal ?? null;
  const field = (
    <CommandInput
      visible={search}
      placeholder={searchPlaceholder}
      aria-label={name}
      value={words}
      onValueChange={(next) => {
        setWords(next);
        list?.forget();
      }}
      {...(refusal && list ? { 'aria-describedby': list.refusalId, 'aria-invalid': true } : {})}
      className={cn(search && SELECT_SEARCH_FIELD)}
    />
  );
  return (
    <>
      {collector}
      {/* A refusal that came while the list was closed is read out here; open, the line under the search says it. */}
      {refusal === null || isOpen || !list ? null : (
        <span id={list.refusalId} role="alert" className="sr-only">
          {refusal.reason}
        </span>
      )}
      <CommandPopoverContent
        id={panelId}
        collisionPadding={collisionPadding}
        className={cn(fits && SELECT_PANEL_FIT, className)}
        {...props}
        onKeyDownCapture={(event) => {
          onKeyDownCapture?.(event);
          noteKeys(keyboard, true);
        }}
        onPointerDownCapture={(event) => {
          onPointerDownCapture?.(event);
          noteKeys(keyboard, false);
        }}
        onPointerDownOutside={(event) => {
          onPointerDownOutside?.(event);
          noteKeys(keyboard, false);
          // A held picture closes by its trigger alone (the block's own `data-still` hold, which this handler replaces).
          if (still) event.preventDefault();
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          // The popover has no trigger of its own: the select's trigger takes the focus back, showing the keyboard's ring
          // only when the keys closed the list, never after a click.
          event.preventDefault();
          const button = trigger?.current;
          if (button?.isConnected)
            button.focus(keyboard?.current ? undefined : ({ focusVisible: false } as FocusOptions));
        }}
      >
        <Command
          label={name as string}
          {...(list?.value ? { defaultValue: list.value } : {})}
          {...(offered ? { value: createValue } : {})}
          filter={listFilter(noneValue, createValue)}
        >
          {search ? (
            <div data-slot="select-input-group" className="ps-3.5 pe-3 border-b-half border-b-border">
              {/* One track, the row's own 36 px: an auto track grew to the field's own height (39 px with a phone's
                  16 px words), past the row's clip, cutting the foot of the field and of its keyboard ring. On a touch
                  screen the row, and the field filling it, is the touch size (lib/touch-kit.ts). */}
              <div
                data-slot="select-input-row"
                className="grid grid-flow-col grid-rows-1 auto-cols-[1fr_auto] items-center relative h-9 touch:h-control-touch gap-3.5 overflow-hidden text-base"
              >
                {field}
                {hint === undefined ? null : (
                  <span data-slot="select-input-shortcut" className="flex items-baseline gap-1 whitespace-nowrap">
                    {hint}
                  </span>
                )}
              </div>
            </div>
          ) : (
            field
          )}
          {refusal === null || !list ? null : (
            <div data-slot="select-error" role="alert" className={SELECT_REFUSAL}>
              <FieldError id={list.refusalId}>{refusal.reason}</FieldError>
            </div>
          )}
          <span data-slot="select-status" role="status" className="sr-only">
            {list?.creating == null ? null : creatingLabel(list.creating)}
          </span>
          <CommandList className={SELECT_LIST}>
            {empty === undefined ? null : (
              <SelectEmpty creates={create !== undefined}>
                <CommandEmpty className="*:w-auto shrink-0">{empty}</CommandEmpty>
              </SelectEmpty>
            )}
            {list?.optional ? (
              <CommandItem value={noneValue} checked={!list.value} onSelect={() => list.pick('')}>
                {noneRowLabel}
              </CommandItem>
            ) : null}
            {children}
            {create === undefined || !list ? null : list.creating !== null ? (
              // A create on its way: the loading row in the Create row's place (the combobox's loading row, word for
              // word), no row to pick, so a second Enter makes nothing.
              <div data-slot="select-message" role="presentation" className={SELECT_CREATING}>
                <Spinner size="sm" aria-hidden="true" />
                <span>{creatingLabel(list.creating)}</span>
              </div>
            ) : (
              <OfferCreate value={createValue} label={createLabel} onCreate={create} onShown={setOffered} />
            )}
          </CommandList>
        </Command>
      </CommandPopoverContent>
    </>
  );
}

/** The props `SelectContent` takes, by name. */
export type SelectContentProps = ComponentProps<typeof SelectContent>;

/**
 * The list's filter, cmdk's own, but for its two rows of the list's own: the none row only while
 * nothing is searched for, and the create row never scored — it stands in the list by itself (`OfferCreate`), and no
 * search it matches counts as a row the search found. Word for word the multi-select's.
 */
const listFilter = (noneValue: string, createValue: string) => (value: string, search: string, keywords?: string[]) =>
  value === noneValue || value === createValue ? 0 : defaultFilter(value, search, keywords);

/**
 * The row offering to create the words searched for, shown while they match no row of the list
 * (the menu's own row; cmdk makes it the active one, so Enter picks it). Word for word the multi-select's.
 */
function OfferCreate({
  value,
  label,
  onCreate,
  onShown,
}: {
  value: string;
  label: (words: string) => string;
  onCreate: (words: string) => void;
  /** Told while the row stands, so the list makes it its active row. */
  onShown: (shown: boolean) => void;
}) {
  const words = useCommandState((state) => state.search).trim();
  const found = useCommandState((state) => state.filtered.count > 0);
  const shown = words !== '' && !found;
  useLayoutEffect(() => {
    if (!shown) return;
    onShown(true);
    return () => onShown(false);
  }, [shown, onShown]);
  if (!shown) return null;
  return (
    <CommandItem value={value} forceMount onSelect={() => onCreate(words)}>
      {label(words)}
    </CommandItem>
  );
}

/** The list's no-match words, left out while a create row stands in their place. */
function SelectEmpty({ creates, children }: { creates: boolean; children: ReactElement }) {
  const searching = useCommandState((state) => state.search.trim() !== '');
  return creates && searching ? null : children;
}

/**
 * One option of the select's list: its words are its children, `mark` the value's own icon before them, a
 * `CommandShortcut` among them its key hint at the row's end; the chosen value's row carries the check mark. Picking it
 * sets the select's value and closes the list.
 */
export function SelectItem({
  value,
  onSelect,
  ...props
}: Omit<ComponentProps<typeof CommandItem>, 'value' | 'checked'> & { /** The value it picks. */ value: string }) {
  const list = useContext(SelectListContext);
  const collect = useContext(SelectCollectContext);
  const { children, mark } = props;
  // Where nothing draws it, the row passes its words and mark up (the trigger shows the chosen one's) and draws nothing.
  useLayoutEffect(() => collect?.(value, { words: children, mark }), [collect, value, children, mark]);
  if (collect) return null;
  return (
    <CommandItem
      value={value}
      checked={list?.value === value}
      onSelect={(picked) => {
        onSelect?.(picked);
        list?.pick(value);
      }}
      {...props}
    />
  );
}

/** The props `SelectItem` takes, by name. */
export type SelectItemProps = ComponentProps<typeof SelectItem>;

/**
 * A group of the select's options under its heading (12 px words at weight 500 in grey, 30 px). The heading is cut at
 * the panel's width and never widens it: no width of its own, the panel's at least.
 */
export function SelectGroup({ className, ...props }: ComponentProps<typeof CommandGroup>) {
  return (
    <CommandGroup
      className={cn('[&_[cmdk-group-heading]]:w-0 [&_[cmdk-group-heading]]:min-w-full', className)}
      {...props}
    />
  );
}

/** The props `SelectGroup` takes, by name. */
export type SelectGroupProps = ComponentProps<typeof SelectGroup>;
