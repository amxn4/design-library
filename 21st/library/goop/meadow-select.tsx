'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { defaultFilter, useCommandState } from 'cmdk';
import { Select as SelectPrimitive } from 'radix-ui';
import {
  Children,
  type ComponentProps,
  cloneElement,
  createContext,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
  use,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import '@/lib/goop/meadow/focus-modality';
import { useLatest } from '@/lib/goop/meadow/latest';
import { Glyph, ThemeGlyph } from '@/lib/goop/meadow/glyph';
import { useNameTip } from '@/lib/goop/meadow/name-tip';
import { TOUCH_BOX } from '@/lib/goop/meadow/touch-kit';
import { cn, partType } from '@/lib/goop/meadow/utils';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPopover,
  CommandPopoverAnchor,
  CommandPopoverContent,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/goop/meadow/command';
import { ShortcutKey } from '@/components/ui/goop/meadow/shortcut-key';
import { Spinner } from '@/components/ui/goop/meadow/spinner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/goop/meadow/tooltip';

type SelectShape = 'field' | 'pill' | 'chip';
/** The trigger's sizes. */
export type SelectSize = 'sm' | 'md' | 'lg';
/** The trigger's looks. */
export type SelectVariant = 'default' | 'ghost' | 'menu' | 'filled';

/** What the trigger hands the parts inside it: its shape, size and variant, written once. */
const TriggerLook = createContext<{ shape: SelectShape; size: SelectSize; variant: SelectVariant }>({
  shape: 'field',
  size: 'md',
  variant: 'default',
});

/** A row as the trigger shows it once chosen: its words (the key hint left in the list) and its mark. */
type SelectRow = { words: ReactNode; mark?: ReactNode };

/**
 * A row as the root keeps it: its latest words and mark (read when the trigger draws) and a signature of them, which
 * alone tells the root that they changed — a row's mark and hinted words are new elements on every render, so their
 * identity would re-collect the row each time and never settle.
 */
type CollectedRow = { latest: RefObject<SelectRow>; signature: string };

/** A node's signature for the trigger: its words, and each element's kind, classes and icon. */
function signatureOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(signatureOf).join('\u0001');
  if (isValidElement<{ children?: ReactNode; className?: unknown; icon?: unknown }>(node)) {
    const { type, props } = node;
    const kind = typeof type === 'string' ? type : ((type as { name?: string }).name ?? 'element');
    return `<${kind} ${String(props.className ?? '')} ${String(props.icon ?? '')}>${signatureOf(props.children)}</>`;
  }
  return '';
}

/** A refusal with no sentence of its own (no Error's message): the plain words. */
const REFUSED = 'It could not be created. Try again.';

/** Whether `onCreate` answered with a promise (a server's save). */
const isPending = (value: unknown): value is PromiseLike<unknown> =>
  typeof value === 'object' && value !== null && typeof (value as PromiseLike<unknown>).then === 'function';

/** A refusal's own sentence (an Error's message), or the plain one. */
const reasonOf = (reason: unknown) => (reason instanceof Error && reason.message ? reason.message : REFUSED);

/** Holds a list open past the close that comes in the same moment (a Create row's own), and no longer. */
const holdOnce = (hold: RefObject<boolean>) => {
  hold.current = true;
  // the row's close comes in the same moment, or not at all
  queueMicrotask(() => {
    hold.current = false;
  });
};

/** Hands the trigger to the root's ref and to a caller's own `ref`: a ref callback's write, made outside the render. */
const holdTrigger = (
  held: RefObject<HTMLButtonElement | null> | undefined,
  ref: Ref<HTMLButtonElement> | undefined,
  node: HTMLButtonElement | null,
) => {
  if (held) held.current = node;
  if (typeof ref === 'function') return ref(node);
  if (ref) ref.current = node;
  return undefined;
};

/** What the root hands its parts. */
interface SelectState {
  open: boolean;
  setOpen: (open: boolean) => void;
  value: string | undefined;
  pick: (value: string) => void;
  /** Each row's words and mark by its value, read from the list's rows while it is closed too. */
  rows: ReadonlyMap<string, CollectedRow>;
  collect: (value: string, row: CollectedRow) => () => void;
  trigger: RefObject<HTMLButtonElement | null>;
  /** The id the list's panel carries while a `SelectContent` is under the root; none without one. */
  panelId: string;
  hasList: boolean;
  showList: () => () => void;
  optional: boolean;
  create: ((words: string) => void) | undefined;
  creating: string | null;
  refusal: { words: string; reason: string } | null;
  forget: () => void;
}

const SelectContext = createContext<SelectState | null>(null);

/** Set round the list's rows where they are read and not drawn (the list is closed): a row passes its words up. */
const CollectContext = createContext(false);

/** A node's words as plain text, for the filter and a row's name. */
function textOf(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return '';
}

/**
 * Whether a child is a key hint (the theme's `ShortcutKey`, or the list's own `CommandShortcut`), drawn at the row's end
 * and never in the trigger.
 */
const isHint = (child: ReactNode): child is ReactElement<{ children?: ReactNode }> =>
  isValidElement(child) && [ShortcutKey, CommandShortcut].some((part) => partType(child) === part);

/** Whether a child is a row's caption (`SelectDescription`), drawn under its title and never in the trigger. */
const isDescription = (child: ReactNode): child is ReactElement<{ id?: string }> =>
  isValidElement(child) && partType(child) === SelectDescription;

/** A row's words, its title: its children without its caption and the key hint at its end. */
const rowWords = (children: ReactNode) =>
  Children.toArray(children).filter((child) => !isHint(child) && !isDescription(child));

/**
 * The trigger's classes by shape, size and variant, for a caller that draws its own trigger. The size applies to the
 * bordered field, the pill and the quiet field (`lg` its draft line; `sm` is its `md`), never the chip or the filled
 * field, which have one size each.
 */
export const selectTriggerVariants = cva(
  [
    'group/select relative flex items-center min-w-0 text-start select-none cursor-pointer',
    'transition-[color,background-color,border-color] motion-hover',
    'outline-none focus:outline-0 focus-keyboard:ring-2 focus-keyboard:ring-ring-quiet',
    // Disabled (Radix marks the trigger): the theme's half fade and the arrow, no wash under it.
    'data-[disabled]:cursor-default data-[disabled]:opacity-50',
  ].join(' '),
  {
    variants: {
      shape: {
        field: '',
        pill: [
          'w-fit max-w-full shrink-0 justify-center gap-1.5 rounded-lg text-base leading-4 font-medium text-muted-foreground',
          'not-data-[disabled]:not-data-[state=open]:hover:bg-accent not-data-[disabled]:hover:text-accent-foreground',
          'data-[state=open]:bg-accent-strong data-[state=open]:text-accent-foreground',
          TOUCH_BOX,
        ].join(' '),
        chip: 'w-fit max-w-full shrink-0 rounded-full',
      },
      size: { sm: '', md: '', lg: '' },
      variant: { default: '', ghost: '', menu: '', filled: '' },
    },
    compoundVariants: [
      {
        // The form's field: its edge (1 px in the strong grey, derived), the value in the ink, the placeholder muted, the
        // quiet fill under the pointer and while open, the danger edge while marked invalid; as wide as its caller.
        shape: 'field',
        variant: ['default', 'menu'],
        class: [
          'w-full gap-1 rounded-lg border border-accent-strong dark:border-accent bg-transparent text-foreground',
          'not-data-[disabled]:hover:bg-muted data-[state=open]:bg-muted',
          'data-[placeholder]:text-muted-foreground',
          'aria-invalid:border-destructive dark:aria-invalid:border-destructive',
          TOUCH_BOX,
        ].join(' '),
      },
      { shape: 'field', variant: ['default', 'menu'], size: 'md', class: 'h-control-sm px-2 text-base leading-4' },
      {
        shape: 'field',
        variant: ['default', 'menu'],
        size: 'sm',
        class: 'h-control-xs px-1.5 rounded-md text-sm leading-4',
      },
      { shape: 'field', variant: ['default', 'menu'], size: 'lg', class: 'h-control-lg px-2.5 text-base leading-4' },
      { shape: 'field', variant: 'default', class: 'font-book' },
      { shape: 'field', variant: 'menu', class: 'font-medium' },
      {
        shape: 'field',
        variant: 'ghost',
        class: 'w-fit gap-1 text-muted-foreground focus-keyboard:rounded-sm aria-invalid:text-destructive',
      },
      {
        // The value picker: 13/16 book words, the ink under the pointer and while open.
        shape: 'field',
        variant: 'ghost',
        size: ['sm', 'md'],
        class: [
          'text-base leading-4 font-book',
          'not-data-[disabled]:hover:text-foreground data-[state=open]:text-foreground',
        ].join(' '),
      },
      // A draft's sender line: 14/20 regular words, muted under the pointer and while open too.
      { shape: 'field', variant: 'ghost', size: 'lg', class: 'text-lg leading-5 font-normal' },
      {
        shape: 'field',
        variant: 'filled',
        class: [
          'w-full h-control-xl gap-2 px-3 rounded-lg bg-accent text-foreground text-lg leading-5 font-normal',
          'not-data-[disabled]:hover:bg-accent-strong focus:bg-accent-strong focus-keyboard:bg-accent-strong',
          'data-[state=open]:bg-accent-strong',
          // In dark, on a table's row each fill takes the next step up: the boxed row turns the accent grey (#2e2e2e)
          // under the pointer, where the field at rest would vanish (the owner, 2 Dec), so at rest it is the stronger
          // accent (#3a3a3a, the number input's) and under the pointer, focused or open the secondary grey (#454545).
          'dark:in-data-[slot=table-row]:bg-accent-strong',
          'dark:in-data-[slot=table-row]:not-data-[disabled]:hover:bg-secondary dark:in-data-[slot=table-row]:focus:bg-secondary',
          'dark:in-data-[slot=table-row]:focus-keyboard:bg-secondary dark:in-data-[slot=table-row]:data-[state=open]:bg-secondary',
          'data-[placeholder]:text-icon',
          'aria-invalid:inset-ring aria-invalid:inset-ring-destructive',
          TOUCH_BOX,
        ].join(' '),
      },
      { shape: 'pill', size: 'sm', class: 'h-control-xs min-w-control-xs px-1.5 gap-1 rounded-md text-sm' },
      { shape: 'pill', size: 'md', class: 'h-control-sm min-w-control-sm px-2' },
      { shape: 'pill', size: 'lg', class: 'h-control-lg min-w-control-lg px-2.5' },
      {
        // The property chip: 24 px, its mark 4 px before 12 px medium words, a hairline ring on the card; dashed while
        // empty (Radix marks the trigger), the words muted. In dark the dashed ring is the strong hairline: the stronger
        // accent is the dark card's own #3a3a3a there, and the empty chip vanished into it.
        shape: 'chip',
        variant: ['default', 'menu'],
        class: [
          'justify-center h-control-xs min-w-8 ps-1.5 pe-2 gap-1 bg-card ring-1 ring-border',
          'text-sm leading-4 font-medium text-foreground',
          'not-data-[disabled]:hover:bg-muted data-[state=open]:bg-muted',
          'data-[placeholder]:ring-0 data-[placeholder]:border data-[placeholder]:border-dashed data-[placeholder]:border-accent-strong',
          'dark:data-[placeholder]:border-hairline-strong',
          'data-[placeholder]:bg-transparent data-[placeholder]:min-w-control-xs data-[placeholder]:text-muted-foreground',
          'aria-invalid:ring-destructive',
          TOUCH_BOX,
        ].join(' '),
      },
      {
        // The quiet chip of a details panel: 28 px, no ring, its 16 px mark 6 px before 13 px words, the grey wash under
        // the pointer and while open; the empty property's words muted.
        shape: 'chip',
        variant: 'ghost',
        class: [
          'justify-start h-control-sm ps-1.5 pe-2.5 gap-1.5 rounded-lg bg-transparent',
          'text-base leading-4 font-medium text-foreground',
          'not-data-[disabled]:hover:bg-accent data-[state=open]:bg-accent',
          'data-[placeholder]:text-muted-foreground',
          TOUCH_BOX,
        ].join(' '),
      },
    ],
    defaultVariants: { shape: 'field', size: 'md', variant: 'default' },
  },
);

/**
 * A chip as its icon alone: a 24 px circle, the words drawn no more (its name still says them). `always` at every
 * width; `narrow` while the chip row round it (`@container/chip-row`) is under 672 px (Tailwind's 2xl container step).
 */
const CHIP_ICON_ONLY = {
  always: { box: 'w-control-xs min-w-control-xs px-0', words: 'hidden' },
  narrow: {
    box: '@max-2xl/chip-row:w-control-xs @max-2xl/chip-row:min-w-control-xs @max-2xl/chip-row:px-0',
    words: '@max-2xl/chip-row:hidden',
  },
} as const;

/** The chip's icon-only classes, handed from the trigger to its words; none off a chip or with it off. */
const IconOnlyContext = createContext<(typeof CHIP_ICON_ONLY)[keyof typeof CHIP_ICON_ONLY] | undefined>(undefined);

/** No store to subscribe to: the trigger's name is read off the page as it renders and again after. */
const noSubscription = () => () => {};

/** An element's name as a reader says it: its `aria-label`, the words it is labelled by, or its label's words. */
function nameOf(element: HTMLButtonElement | null | undefined): string | undefined {
  if (!element) return undefined;
  const label = element.getAttribute('aria-label')?.trim();
  if (label) return label;
  const by = element.getAttribute('aria-labelledby');
  if (by) {
    const words = by
      .split(/\s+/)
      .map((id) => element.ownerDocument.getElementById(id)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
    if (words) return words;
  }
  return element.labels?.[0]?.textContent?.trim() || undefined;
}

/**
 * A preview attribute JSX accepts but no exported type names, read here and kept off the page: `data-tooltip-still`,
 * a folded chip's tooltip held shown and still (the gallery's cell), portalled into `data-tooltip-container` when one
 * is given.
 */
type Preview = { 'data-tooltip-still'?: boolean; 'data-tooltip-container'?: HTMLElement | null };

/**
 * A chip folded to its mark says its name — its accessible name, "Status" — in the theme's Tooltip, by the rules every
 * icon-alone control of the theme keeps (lib/name-tip.ts), as the multi-select's folded chip does: under a mouse after
 * the tooltip's delay, at once on a keyboard focus, never on touch, while disabled or while its list is open; Escape
 * closes it. A `'narrow'` chip shows it only while it is folded (its words unseen).
 */
function FoldedChipTip({
  iconOnly,
  name,
  open,
  still,
  container,
  children,
}: {
  iconOnly: boolean | 'narrow';
  name: string | undefined;
  open: boolean;
  /** A static preview: the tooltip open and still. */
  still: boolean;
  /** Where the tooltip is portalled; the end of `<body>` when left out. */
  container: HTMLElement | null | undefined;
  children: ReactElement;
}) {
  const tip = useNameTip({ name, off: iconOnly === false });
  // Held here, so the tooltip stays one controlled tooltip: shown as Radix asks, never while the list is open.
  const [shown, setShown] = useState(false);
  if (!tip.drawn) return children;
  /** A worded chip (`'narrow'` in a wide row) shows its words: no tooltip. */
  const worded = (chip: HTMLElement) => {
    const words = chip.querySelector<HTMLElement>('[data-slot=select-value]');
    return words !== null && words.offsetParent !== null && getComputedStyle(words).display !== 'none';
  };
  return (
    <Tooltip open={still || (shown && !open)} onOpenChange={setShown}>
      <TooltipTrigger
        {...{ asChild: true }}
        data-state={undefined}
        {...tip.trigger}
        onPointerMove={(event) => {
          if (iconOnly === 'narrow' && worded(event.currentTarget)) event.preventDefault();
          else tip.trigger.onPointerMove(event);
        }}
        onFocus={(event) => {
          if (iconOnly === 'narrow' && worded(event.currentTarget)) event.preventDefault();
          else tip.trigger.onFocus(event);
        }}
      >
        {children}
      </TooltipTrigger>
      {/* Above the chip, 8 px off (the tooltip's own side); held still, it stays there. */}
      <TooltipContent
        side="top"
        {...tip.content}
        {...(container !== undefined ? { container } : {})}
        {...(still ? { avoidCollisions: false } : {})}
      >
        {tip.words}
      </TooltipContent>
    </Tooltip>
  );
}

const VALUE = 'block min-w-0 overflow-hidden text-ellipsis whitespace-nowrap *:contents';

/** The value's mark and the words beside it, in a row. */
const VALUE_ROW = 'flex items-center min-w-0 gap-[inherit]';

const valueMediaVariants = cva('text-icon', {
  variants: { size: { sm: 'block size-icon-sm *:block', md: 'flex items-center justify-center size-icon-md' } },
  defaultVariants: { size: 'md' },
});

/** Which mark box a trigger's look takes. */
const mediaSize = ({ shape, variant }: { shape: SelectShape; variant: SelectVariant }) =>
  (shape === 'field' && variant === 'ghost') || (shape === 'chip' && variant !== 'ghost') ? 'sm' : 'md';

/** The muted words after the value. Radix's value span around them turns pointer events off; these take them back. */
const VALUE_DESCRIPTION = 'pointer-events-auto text-muted-foreground';

const selectIconVariants = cva('block', {
  variants: { side: { end: 'ms-auto', inline: '' }, size: { md: 'size-icon-xs text-icon', lg: 'size-2' } },
  defaultVariants: { side: 'inline', size: 'md' },
});

const CHEVRON = { box: { w: 12, h: 12 }, ink: { x: 2.25, y: 3.85, w: 7.5, h: 4.16, strokeWidth: 1.5 } } as const;

const LINE_CHEVRON = { box: { w: 8, h: 8 }, ink: { x: 0.2, y: 2.35, w: 7.19, h: 4.29, strokeWidth: 1.25 } } as const;

const PANEL_FIT = [
  'w-auto min-w-[max(--spacing(35),var(--radix-popover-trigger-width))]',
  'max-w-(--radix-popover-content-available-width) max-h-(--radix-popover-content-available-height)',
].join(' ');

/** A field's key hint at its end, 12 px in from the panel's edge. */
const SEARCH_HINT = 'flex shrink-0 items-baseline gap-1 pe-3 whitespace-nowrap';

/** The row of a create on its way (`onCreate`'s promise): a row's box and insets, the small spinner, muted words. */
const CREATING = 'flex items-center gap-2 mx-0.75 p-1.75 text-muted-foreground whitespace-nowrap';

/** Why a create was refused: under the search row, 12 px words in the red, a hairline under it, never widening it. */
const REFUSAL = 'w-0 min-w-full px-3 py-1.75 text-sm leading-4 text-destructive border-b border-input';

const ROW_HINT = 'font-sans text-sm leading-4 font-medium text-muted-foreground';

const ROW_CHECK = 'items-center justify-center size-icon-sm ms-1.5 -me-px text-muted-foreground';
const CHECK_GLYPH = { box: { w: 14, h: 14 }, ink: { x: 2.51, y: 3.68, w: 8.98, h: 7.23, strokeWidth: 1.98 } } as const;

const CAPTIONED_ICON = '*:data-[slot=command-item-icon]:self-start *:data-[slot=command-item-icon]:mt-0.5';

/** A captioned row's key hint, level with the title (its check stays centred on the row). */
const CAPTIONED_HINT = '*:data-[slot=command-item-end]:self-start';

/** A captioned row's title: its own line over the caption, cut with an ellipsis. */
const TITLE = 'block overflow-hidden text-ellipsis';

const DESCRIPTION = 'block overflow-hidden text-ellipsis pt-px text-xs leading-3 text-muted-foreground';

/**
 * One option from a short closed list; to type and search a long list, use Combobox.
 * The select's root, which holds the chosen value and the open state and draws nothing of its own. Controlled
 * (`value`, `onValueChange`, `open`, `onOpenChange`) or not (`defaultValue`, `defaultOpen`); modal by default,
 * `modal={false}` for a picture held open. `name` and `required` put the value in a form. `optional` opens the list
 * with a row that sets the value back to none (`''`, the empty look); `onCreate` offers "Create …" when the search
 * matches no row.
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
  ...rootProps
}: ComponentProps<typeof SelectPrimitive.Root> & {
  /** Whether the open list holds the focus and hides the page from assistive technology (the default). */
  modal?: boolean | undefined;
  /**
   * The value may be none: the list opens with a row at its top ("No priority", `SelectContent`'s `noneRowLabel`) that
   * sets it back to `''`, the trigger's empty look (a chip's dashed outline). Off by default.
   */
  optional?: boolean | undefined;
  /**
   * Makes an option from the words a person searched for when no row matches them: the list offers them as its one row
   * ("Create “…”", `SelectContent`'s `createLabel`), and Enter or a click calls this with the words, trimmed. Add the
   * new `SelectItem` to your list and return its value: it is chosen and the list closes (return `undefined` to choose
   * nothing). It may return a promise (your server saves the option): the list stays open on a loading row ("Creating
   * “…”") until it answers; rejected, nothing is chosen and the error's message stands under the search.
   */
  onCreate?: ((words: string) => string | undefined | PromiseLike<string | undefined>) | undefined;
}) {
  const [own, setOwn] = useState(defaultOpen);
  const open = openProp ?? own;
  const [refusal, setRefusal] = useState<{ words: string; reason: string } | null>(null);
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
  // Counts the person's choices: an answer that comes after a later choice leaves that choice standing.
  const choices = useRef(0);
  const pick = useCallback(
    (next: string) => {
      choices.current += 1;
      setRefusal(null);
      if (valueProp === undefined) setOwnValue(next);
      onValueChange?.(next);
    },
    [valueProp, onValueChange],
  );
  const [creating, setCreating] = useState<string | null>(null);
  const creatingNow = useRef<string | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  // What an answer that comes later calls: the handlers as the last render left them.
  const later = useLatest({ pick, setOpen });
  // Set as the Create row hands its words to a create that waits or is refused: the row's own close is let go, and the
  // list stays open.
  const holdOpen = useRef(false);
  // A new create only with a new `onCreate` (or a new pick or close), so the root's state holds while it is the same.
  const create = useMemo(
    () =>
      onCreate === undefined
        ? undefined
        : (asked: string) => {
            if (creatingNow.current !== null) {
              holdOnce(holdOpen);
              return;
            }
            setRefusal(null);
            let made: ReturnType<typeof onCreate>;
            try {
              made = onCreate(asked);
            } catch (reason) {
              holdOnce(holdOpen);
              setRefusal({ words: asked, reason: reasonOf(reason) });
              return;
            }
            if (!isPending(made)) {
              if (made !== undefined) pick(made);
              setOpen(false);
              return;
            }
            holdOnce(holdOpen);
            choices.current += 1;
            const mine = choices.current;
            creatingNow.current = asked;
            setCreating(asked);
            made.then(
              (answer) => {
                if (!mounted.current) return;
                creatingNow.current = null;
                setCreating(null);
                if (choices.current !== mine) return;
                if (answer !== undefined) later.current.pick(answer);
                later.current.setOpen(false);
              },
              (reason: unknown) => {
                if (!mounted.current) return;
                creatingNow.current = null;
                setCreating(null);
                if (choices.current !== mine) return;
                setRefusal({ words: asked, reason: reasonOf(reason) });
              },
            );
          },
    [onCreate, pick, setOpen, later],
  );
  const trigger = useRef<HTMLButtonElement | null>(null);
  const panelId = useId();
  const [lists, setLists] = useState(0);
  const showList = useCallback(() => {
    setLists((count) => count + 1);
    return () => setLists((count) => count - 1);
  }, []);
  // The rows' words and marks by value, read while the list is closed too, so the trigger shows the chosen row's.
  const [rows, setRows] = useState<ReadonlyMap<string, CollectedRow>>(() => new Map());
  const collect = useCallback((row: string, read: CollectedRow) => {
    const same = (known: CollectedRow | undefined) =>
      known?.latest === read.latest && known.signature === read.signature;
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
    if (first.current !== value) onValueChange?.(first.current ?? '');
  });
  useEffect(() => {
    const button = trigger.current;
    const owner = form ? button?.ownerDocument.getElementById(form) : button?.form;
    if (!(owner instanceof HTMLFormElement)) return;
    const onReset = () => reset.current();
    owner.addEventListener('reset', onReset);
    return () => owner.removeEventListener('reset', onReset);
  }, [form, reset]);
  const state = useMemo<SelectState>(
    () => ({
      open,
      setOpen,
      value,
      pick,
      rows,
      collect,
      trigger,
      panelId,
      hasList: lists > 0,
      showList,
      optional,
      create,
      creating,
      refusal,
      forget: () => setRefusal(null),
    }),
    [open, setOpen, value, pick, rows, collect, panelId, lists, showList, optional, create, creating, refusal],
  );
  return (
    <SelectContext value={state}>
      <SelectPrimitive.Root
        open={open}
        onOpenChange={setOpen}
        // Always a value for Radix's root, an empty one while none is chosen (Radix reads both as the placeholder).
        value={value ?? ''}
        // No change from Radix itself reaches the value: its hidden form field holds options for Radix's own items
        // alone (none is drawn here) and would send back an empty one. The form's field is the select's own, below.
        onValueChange={undefined as never}
        {...rootProps}
        name={undefined as never}
        required={undefined as never}
      >
        <CommandPopover
          open={open}
          onOpenChange={(next) => {
            // A create that waits (or was refused) keeps the list open past the Create row's own close.
            if (!next && holdOpen.current) {
              holdOpen.current = false;
              return;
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
    </SelectContext>
  );
}

/** The props `Select` takes, by name. */
export type SelectProps = ComponentProps<typeof Select>;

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
  ...rest
}: ComponentProps<typeof SelectPrimitive.Trigger> &
  VariantProps<typeof selectTriggerVariants> & {
    /**
     * A chip as its icon alone: `true` always; `'narrow'` while its row, which must carry the class
     * `@container/chip-row`, is under 672 px.
     */
    iconOnly?: boolean | 'narrow';
  }) {
  const {
    'data-tooltip-still': tipStill = false,
    'data-tooltip-container': tipContainer,
    ...props
  } = rest as typeof rest & Preview;
  const look = { shape: shape ?? 'field', size: size ?? 'md', variant: variant ?? 'default' } as const;
  const only =
    look.shape !== 'chip' || look.variant === 'ghost'
      ? undefined
      : iconOnly === true
        ? CHIP_ICON_ONLY.always
        : iconOnly === 'narrow'
          ? CHIP_ICON_ONLY.narrow
          : undefined;
  const root = use(SelectContext);
  const pointer = useRef('');
  // One ref callback across renders, so the trigger is not detached and attached again on every commit.
  const held = root?.trigger;
  const keep = useCallback((node: HTMLButtonElement | null) => holdTrigger(held, ref, node), [held, ref]);
  // The folded chip's tooltip says the trigger's name: its `aria-label`, else the name read off the page (the words its
  // `aria-labelledby` names, or its label's) as it renders and again after.
  const readName = useSyncExternalStore(
    noSubscription,
    () => (only ? nameOf(held?.current) : undefined),
    () => undefined,
  );
  return (
    <TriggerLook value={look}>
      <IconOnlyContext value={only}>
        <FoldedChipTip
          iconOnly={only ? iconOnly : false}
          name={props['aria-label'] ?? readName}
          open={root?.open ?? false}
          still={tipStill}
          container={tipContainer}
        >
          {/* The list is placed against the trigger; the anchor adds no element and no attribute. */}
          <CommandPopoverAnchor {...{ asChild: true }}>
            <SelectPrimitive.Trigger
              ref={keep}
              data-slot="select-trigger"
              data-shape={look.shape}
              data-size={look.size}
              data-variant={look.variant}
              className={cn(selectTriggerVariants(look), only?.box, className)}
              onPointerDown={(event) => {
                onPointerDown?.(event);
                pointer.current = event.pointerType;
                // A second press on the trigger closes what the first opened (the list lets that press through).
                if (!event.defaultPrevented && root?.open && event.button === 0 && event.pointerType === 'mouse') {
                  root.setOpen(false);
                  event.preventDefault();
                }
              }}
              onClick={(event) => {
                onClick?.(event);
                // Radix focuses the trigger from script after a mouse press; the list takes the focus as it opens, and
                // with no list that focus would draw the keyboard's ring on a click.
                if (pointer.current === 'mouse') event.preventDefault();
              }}
              onKeyDown={(event) => {
                onKeyDown?.(event);
                if (!event.defaultPrevented && root?.open && event.key === 'Escape') {
                  root.setOpen(false);
                  event.preventDefault();
                }
              }}
              // The panel the list opens in, named while open; never the primitive's own content id (not mounted).
              aria-controls={root?.open && root.hasList ? root.panelId : undefined}
              aria-haspopup={root?.hasList ? 'dialog' : undefined}
              data-state={root?.open ? 'open' : 'closed'}
              {...props}
              aria-busy={props['aria-busy'] ?? (root?.creating == null ? undefined : true)}
              aria-invalid={root?.refusal ? true : props['aria-invalid']}
            />
          </CommandPopoverAnchor>
        </FoldedChipTip>
      </IconOnlyContext>
    </TriggerLook>
  );
}

/** The props `SelectTrigger` takes, by name. */
export type SelectTriggerProps = ComponentProps<typeof SelectTrigger>;

/**
 * The chosen value's words inside the trigger, cut with an ellipsis when it is narrower: the chosen row's words (read
 * from the list's `SelectItem`, its key hint left in the list), or the children when a caller gives its own; else
 * `placeholder`. A `SelectValueDescription` may follow the words. Before them, the value's mark: the chosen
 * `SelectItem`'s own `mark` (or its `icon`), so it changes with the value; `placeholderMark` while nothing is chosen. A
 * `mark` given here is drawn whatever the value (a property's own icon); children of your own draw no row's mark.
 */
export function SelectValue({
  className,
  mark,
  placeholderMark,
  children,
  ...given
}: ComponentProps<typeof SelectPrimitive.Value> & {
  /**
   * An icon drawn before the value's words whatever the value is (a property's own icon); left out, the chosen
   * option's own `mark` is drawn there, so the mark always matches the value.
   */
  mark?: ReactNode;
  /** The icon beside the `placeholder` while nothing is chosen (a priority's dashed line); none by default. */
  placeholderMark?: ReactNode;
}) {
  const root = use(SelectContext);
  const look = use(TriggerLook);
  const only = use(IconOnlyContext);
  const chosen = root?.value ? root.rows.get(root.value)?.latest.current : undefined;
  const derived = children !== undefined ? undefined : root?.value ? chosen?.mark : placeholderMark;
  const drawn = mark !== undefined ? mark : derived;
  const words = children !== undefined ? children : chosen === undefined ? undefined : rowWords(chosen.words);
  return (
    <span data-slot="select-value-row" className={VALUE_ROW}>
      {drawn === undefined || drawn === null ? null : (
        <span data-slot="select-value-media" aria-hidden className={valueMediaVariants({ size: mediaSize(look) })}>
          {drawn}
        </span>
      )}
      <span data-slot="select-value" className={cn(VALUE, only?.words, className)}>
        <SelectPrimitive.Value {...given}>{words}</SelectPrimitive.Value>
      </span>
    </span>
  );
}

/** The props `SelectValue` takes, by name. */
export type SelectValueProps = ComponentProps<typeof SelectValue>;

/**
 * The chosen value's mark before its words, the caller's own (an avatar drawn its own way), in the box the trigger's
 * look takes (14 or 16 px, the icon grey). `SelectValue` places the chosen option's own `mark` by itself; set one here
 * only for a mark you draw your own way, and give the `SelectValue` beside it children of your own.
 */
export function SelectValueMedia({ className, ...props }: ComponentProps<'span'>) {
  const look = use(TriggerLook);
  return (
    <span
      data-slot="select-value-media"
      className={cn(valueMediaVariants({ size: mediaSize(look) }), className)}
      {...props}
    />
  );
}

/** The props `SelectValueMedia` takes, by name. */
export type SelectValueMediaProps = ComponentProps<typeof SelectValueMedia>;

/** Muted words after the value, such as a note that the chosen option is the default one. */
export function SelectValueDescription({ className, ...props }: ComponentProps<'span'>) {
  return <span data-slot="select-value-description" className={cn(VALUE_DESCRIPTION, className)} {...props} />;
}

/** The props `SelectValueDescription` takes, by name. */
export type SelectValueDescriptionProps = ComponentProps<typeof SelectValueDescription>;

export function SelectIcon({ className, children, ...props }: ComponentProps<typeof SelectPrimitive.Icon>) {
  const look = use(TriggerLook);
  const quiet = look.shape === 'field' && look.variant === 'ghost';
  const side = look.shape === 'field' && !quiet ? 'end' : 'inline';
  // The quiet field's `lg` alone has a chevron of its own; every other look's `lg` keeps the 12 px one.
  const size = quiet && look.size === 'lg' ? 'lg' : 'md';
  const chevron = size === 'lg' ? LINE_CHEVRON : CHEVRON;
  return (
    <SelectPrimitive.Icon
      data-slot="select-icon"
      className={cn(selectIconVariants({ side, size }), className)}
      {...props}
    >
      {children ?? (
        <ThemeGlyph data-slot="select-icon-indicator" icon="chevron-down" box={chevron.box} ink={chevron.ink} />
      )}
    </SelectPrimitive.Icon>
  );
}

/** The props `SelectIcon` takes, by name. */
export type SelectIconProps = ComponentProps<typeof SelectIcon>;

/**
 * The list's filter, cmdk's own, but for its two rows of the list's own: the none row only while nothing is searched
 * for, and the create row never scored (it stands in the list by itself while the words match no row).
 */
const listFilter = (noneValue: string, createValue: string) => (value: string, search: string, keywords?: string[]) =>
  value === createValue
    ? 0
    : value === noneValue
      ? search.trim() === ''
        ? 1
        : 0
      : defaultFilter(value, search, keywords);

export function SelectContent({
  children,
  className,
  search = true,
  searchPlaceholder,
  searchLabel,
  hint,
  empty,
  noneRowLabel = searchLabel ? `No ${searchLabel.toLocaleLowerCase()}` : 'Clear',
  createLabel = (words) => `Create “${words}”`,
  creatingLabel = (words) => `Creating “${words}”`,
  collisionPadding = 8,
  id,
  onCloseAutoFocus,
  onInteractOutside,
  ...props
}: Omit<ComponentProps<typeof CommandPopoverContent>, 'closeOnSelect'> & {
  /** The words of the row that sets an `optional` select back to none; "No <searchLabel>", else "Clear", by default. */
  noneRowLabel?: string | undefined;
  /** The words of the row offering to create the words searched for (the root's `onCreate`); `Create “<words>”`. */
  createLabel?: ((words: string) => string) | undefined;
  /** The words of the loading row while a create waits; `Creating “<words>”` by default. */
  creatingLabel?: ((words: string) => string) | undefined;
  /** The search field's placeholder words, none by default; they name the field when nothing else does. */
  searchPlaceholder?: string | undefined;
  /** The key hint at the search field's end (the theme's `ShortcutKey`s). */
  hint?: ReactNode | undefined;
  /** The search field shown over the rows (the default) or, `false`, clipped to nothing: typing still filters. */
  search?: boolean | undefined;
  /** The search field's name for assistive technology; left out, the trigger's own name. */
  searchLabel?: string | undefined;
  /** The words the list shows while no row matches, under the field; none by default. */
  empty?: ReactNode | undefined;
}) {
  const root = use(SelectContext);
  if (!root) throw new Error('SelectContent must be used within <Select>');
  const { showList, open } = root;
  useLayoutEffect(() => showList(), [showList]);
  // The none row and the create row, each by a value of this list's own (no caller's value is it).
  const own = useId();
  const noneValue = `${own}none`;
  const createValue = `${own}create`;
  // The words searched for, held here so a refused create's words are in the search again as the list reopens.
  const kept = () => root.refusal?.words ?? root.creating ?? '';
  const [words, setWords] = useState(() => (open ? kept() : ''));
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    setWords(open ? kept() : '');
  }
  // The Create row, alone in the list while it stands, is its active row, so Enter picks it.
  const [offered, setOffered] = useState(false);
  // A held picture's active row (`data-active-row`, an attribute no exported type names): `''` for none.
  const { 'data-active-row': heldRow, ...rest } = props as typeof props & { 'data-active-row'?: string };
  // Closed, the rows are read and not drawn: each passes its words and mark up for the trigger.
  if (!open) return <CollectContext value={true}>{children}</CollectContext>;
  const triggerName =
    root.trigger.current?.getAttribute('aria-label') ??
    (root.trigger.current?.labels?.[0]?.textContent || undefined) ??
    undefined;
  const name = searchLabel ?? triggerName ?? searchPlaceholder;
  const refusal = root.refusal;
  const refusalId = `${root.panelId}-refusal`;
  const field = (
    <CommandInput
      visible={search}
      placeholder={searchPlaceholder}
      aria-label={name}
      value={words}
      onValueChange={(next) => {
        setWords(next);
        root.forget();
      }}
      {...(refusal ? { 'aria-describedby': refusalId, 'aria-invalid': true } : {})}
    />
  );
  const active =
    heldRow !== undefined
      ? { value: heldRow === '' ? NO_ROW : heldRow, onValueChange: () => {} }
      : offered
        ? { value: createValue }
        : root.value
          ? { defaultValue: root.value }
          : {};
  return (
    <CommandPopoverContent
      id={id ?? root.panelId}
      collisionPadding={collisionPadding}
      className={cn(PANEL_FIT, className)}
      onInteractOutside={(event) => {
        onInteractOutside?.(event);
        // A press on the trigger is no press outside: the trigger closes the list itself.
        if (root.trigger.current?.contains(event.target as Node)) event.preventDefault();
      }}
      onCloseAutoFocus={(event) => {
        onCloseAutoFocus?.(event);
        if (event.defaultPrevented) return;
        // The popover has no trigger of its own: the select's trigger takes the focus back, whatever closed the list.
        event.preventDefault();
        const button = root.trigger.current;
        if (button?.isConnected) button.focus();
      }}
      {...rest}
    >
      <Command label={name as string} filter={listFilter(noneValue, createValue)} {...active}>
        {search && hint !== undefined ? (
          <div
            data-slot="select-input-row"
            className="flex items-center border-b border-input *:data-[slot=command-input-row]:grow *:data-[slot=command-input-row]:border-0"
          >
            {field}
            <span data-slot="select-input-shortcut" className={SEARCH_HINT}>
              {hint}
            </span>
          </div>
        ) : (
          field
        )}
        {refusal === null ? null : (
          <div id={refusalId} role="alert" data-slot="select-error" className={REFUSAL}>
            {refusal.reason}
          </div>
        )}
        <span data-slot="select-status" role="status" className="sr-only">
          {root.creating == null ? null : creatingLabel(root.creating)}
        </span>
        <CommandList>
          {empty === undefined ? null : (
            <SelectEmpty creates={root.create !== undefined}>
              <CommandEmpty>{empty}</CommandEmpty>
            </SelectEmpty>
          )}
          {/* The none row, a hairline under it (cmdk's separator hides while words are searched for). */}
          {root.optional ? (
            <>
              <CommandItem value={noneValue} aria-checked={!root.value} onSelect={() => root.pick('')}>
                {noneRowLabel}
                {rowCheck(!root.value)}
              </CommandItem>
              <CommandSeparator />
            </>
          ) : null}
          {children}
          {root.create === undefined ? null : root.creating !== null ? (
            <div data-slot="select-message" role="presentation" className={CREATING}>
              <Spinner size="sm" aria-hidden="true" />
              <span>{creatingLabel(root.creating)}</span>
            </div>
          ) : (
            <OfferCreate value={createValue} label={createLabel} onCreate={root.create} onShown={setOffered} />
          )}
        </CommandList>
      </Command>
    </CommandPopoverContent>
  );
}

/** The props `SelectContent` takes, by name. */
export type SelectContentProps = ComponentProps<typeof SelectContent>;

/** A value no row holds: cmdk lights no row while its value is one no row has. */
const NO_ROW = '\u0000';

/**
 * The row offering to create the words searched for, shown while they match no row of the list (cmdk makes it the
 * active one, so Enter picks it). Word for word Trail's.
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
    <CommandItem value={value} forceMount icon="plus" onSelect={() => onCreate(words)}>
      {label(words)}
    </CommandItem>
  );
}

/** The list's no-match words, left out while a create row stands in their place. */
function SelectEmpty({ creates, children }: { creates: boolean; children: ReactElement }) {
  const searching = useCommandState((state) => state.search.trim() !== '');
  return creates && searching ? null : children;
}

/** A key hint as the list's rows draw it: quiet words, no cap (a `ShortcutKey`'s key becomes a plain `kbd`). */
function rowHint(hints: ReactElement<{ children?: ReactNode }>[]): ReactNode {
  if (hints.length === 0) return null;
  return (
    <CommandShortcut data-slot="select-item-shortcut" className={ROW_HINT}>
      {hints.map((hint) =>
        partType(hint) === CommandShortcut ? hint.props.children : <kbd key={hint.key}>{hint.props.children}</kbd>,
      )}
    </CommandShortcut>
  );
}

/**
 * A row's check at its end, where its key hint would stand (the list draws a `CommandShortcut` there); kept and not
 * seen on a row that holds its place.
 */
function rowCheck(chosen: boolean): ReactNode {
  return (
    <CommandShortcut
      key="check"
      data-slot="select-item-indicator"
      data-state={chosen ? 'checked' : 'unchecked'}
      aria-hidden="true"
      className={cn(ROW_CHECK, !chosen && 'invisible')}
    >
      <ThemeGlyph icon="check" box={CHECK_GLYPH.box} ink={CHECK_GLYPH.ink} />
    </CommandShortcut>
  );
}

/**
 * A row's caption, a second line under its words: put it inside a `SelectItem`, after the words. The row stays one
 * option: its words name it (and are all the trigger shows and typing matches), the caption describes it.
 */
export function SelectDescription({ className, ...props }: ComponentProps<'span'>) {
  // Hidden from the row's name (which is read from the row's content); the row's `aria-describedby` still reads it.
  return <span data-slot="select-description" aria-hidden className={cn(DESCRIPTION, className)} {...props} />;
}

/** The props `SelectDescription` takes, by name. */
export type SelectDescriptionProps = ComponentProps<typeof SelectDescription>;

/**
 * One option of the list: its words are its children, after the pack icon `icon` names or the caller's own `mark` (a
 * colour's dot, a person's avatar), which the trigger shows beside the words once it is chosen. A `ShortcutKey` (or a
 * `CommandShortcut`) among its children is its key hint, drawn at the row's end in quiet words; the chosen row shows
 * its check there instead, and the hint never goes to the trigger. A `SelectDescription` among its children makes it a
 * two-line option. `keywords` are more words it is found by (its own words and value always are, its caption never).
 * Picking it sets the select's value and closes the list; `disabled` keeps it in the list, unpickable.
 */
export function SelectItem({
  value,
  keywords,
  icon,
  mark,
  onSelect,
  children,
  className,
  'aria-describedby': describedBy,
  ...props
}: Omit<ComponentProps<typeof CommandItem>, 'value' | 'checked'> & {
  /** The value it picks. */
  value: string;
}) {
  const root = use(SelectContext);
  const collecting = use(CollectContext);
  const ownId = useId();
  const all = Children.toArray(children);
  const hints = all.filter(isHint);
  const words = rowWords(children);
  const caption = all.find(isDescription);
  const captionId = caption?.props.id ?? ownId;
  const shown = mark ?? (icon === undefined ? undefined : <Glyph icon={icon} />);
  const collect = root?.collect;
  // The row hands its words and mark up (the trigger shows the chosen one's), drawn or not, by their signature.
  const latest = useLatest<SelectRow>({ words: children, mark: shown });
  const signature = `${signatureOf(children)}\u0002${signatureOf(shown)}`;
  useLayoutEffect(() => collect?.(value, { latest, signature }), [collect, value, signature, latest]);
  if (collecting) return null;
  const chosen = root?.value === value;
  return (
    <CommandItem
      value={value}
      keywords={[textOf(words), ...(keywords ?? [])]}
      icon={icon}
      mark={mark}
      aria-checked={chosen}
      aria-describedby={caption ? [describedBy, captionId].filter(Boolean).join(' ') : describedBy}
      className={cn(caption && CAPTIONED_ICON, caption && !chosen && CAPTIONED_HINT, className)}
      onSelect={(picked) => {
        onSelect?.(picked);
        root?.pick(value);
      }}
      {...props}
    >
      {caption ? (
        <>
          <span className={TITLE}>{words}</span>
          {cloneElement(caption, { id: captionId })}
        </>
      ) : (
        words
      )}
      {chosen ? rowCheck(true) : rowHint(hints)}
    </CommandItem>
  );
}

/** The props `SelectItem` takes, by name. */
export type SelectItemProps = ComponentProps<typeof SelectItem>;

/**
 * A group of the select's options under its `heading` (the list's group heading). While the words typed match none of
 * its rows, the group and its heading are hidden.
 */
export function SelectGroup({ children, ...props }: ComponentProps<typeof CommandGroup>) {
  const collecting = use(CollectContext);
  if (collecting) return <>{children}</>;
  return <CommandGroup {...props}>{children}</CommandGroup>;
}

/** The props `SelectGroup` takes, by name. */
export type SelectGroupProps = ComponentProps<typeof SelectGroup>;

/** A hairline between options, the list's full width, 3 px from the rows on either side; hidden while searching. */
export function SelectSeparator(props: ComponentProps<typeof CommandSeparator>) {
  // Closed, the rows are only read: there is no list for the hairline to stand in.
  const collecting = use(CollectContext);
  return collecting ? null : <CommandSeparator {...props} />;
}

/** The props `SelectSeparator` takes, by name. */
export type SelectSeparatorProps = ComponentProps<typeof SelectSeparator>;
