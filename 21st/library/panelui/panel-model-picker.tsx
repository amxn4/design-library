'use client';

import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import { createContext, useContext, type ComponentProps, type ReactNode, useMemo, useEffect, useState, type CSSProperties, useCallback, useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { tv } from 'tailwind-variants';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import type { ElementType as RenderElementType } from 'react';
import { Popover } from '@base-ui/react/popover';
import { Autocomplete } from '@base-ui/react/autocomplete';
import { Menu } from '@base-ui/react/menu';

// ---- inlined from PanelUI registry: tooltip/tooltip.tsx ----
/**
 * Tooltip — a short hint about a control, shown while it is hovered or focused.
 *
 * ```tsx
 * <Tooltip.Provider>
 *   <Tooltip>
 *     <Tooltip.Trigger render={<Button variant="ghost" size="icon" aria-label="Bold" />}>
 *       <BoldIcon />
 *     </Tooltip.Trigger>
 *     <Tooltip.Content variant="shortcut">
 *       Bold <Tooltip.Shortcut keys={['⌘', 'B']} />
 *     </Tooltip.Content>
 *   </Tooltip>
 * </Tooltip.Provider>
 * ```
 *
 * ## Five looks
 *
 * `solid` is a small pill in the inverse of the page, for one or two words.
 * `outline` is the popover surface with a hairline edge, for a hint that
 * should sit quietly beside the content. `shortcut` sets the name and its
 * keys side by side on a frosted chip. `rich` is a small card with a title
 * and a line or two under it, for explaining what a control does. `tone`
 * tints it in a status colour with a dot, for a hint that is a warning or a
 * confirmation.
 *
 * ## Timing
 *
 * The first tooltip waits half a second, so passing over a toolbar does not
 * flash one at every button. Once one is open, moving to the next opens it at
 * once and without animating, so reading along a row of icons is quick. That
 * hand-off is the provider's job: put one `Tooltip.Provider` round a group of
 * tooltips, or round the app.
 *
 * ## Motion
 *
 * It grows out of its trigger, from 97% and transparent, in 125ms. Growing
 * from the trigger's side rather than its own centre keeps it attached to the
 * thing it is about.
 *
 * ## Not for anything that matters
 *
 * A tooltip cannot be reached on a touch screen and is easy to miss. Put
 * nothing in it that a person needs in order to use the page, and nothing
 * that can be pressed: for that, use a popover.
 */

export type TooltipVariant = 'solid' | 'outline' | 'shortcut' | 'rich' | 'tone';
export type TooltipTone = 'info' | 'success' | 'warning' | 'destructive';

const tooltipVariants = tv({
  slots: {
    positioner: 'z-50',
    popup: [
      'relative origin-(--transform-origin) outline-none',
      'transition-[opacity,scale] duration-[125ms] ease-[cubic-bezier(0.23,1,0.32,1)]',
      'data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:scale-[0.97] data-ending-style:opacity-0',
      // A second tooltip opened while one is showing appears in place.
      'data-instant:transition-none motion-reduce:transition-none',
    ],
    // A square turned 45° and half hidden, so it can carry the popup's border.
    arrow: [
      'relative block h-1.5 w-3 overflow-clip',
      'data-[side=top]:-bottom-1.5 data-[side=top]:rotate-180',
      'data-[side=bottom]:-top-1.5',
      'data-[side=left]:-right-[9px] data-[side=left]:rotate-90',
      'data-[side=right]:-left-[9px] data-[side=right]:-rotate-90',
      "before:absolute before:bottom-0 before:left-1/2 before:size-[calc(6px*sqrt(2))] before:content-['']",
      'before:[transform:translate(-50%,50%)_rotate(45deg)]',
    ],
    title: 'font-medium',
    description: '',
    shortcut: 'ms-auto flex items-center gap-0.5 ps-2',
    key: 'inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] px-1 font-sans text-[0.6875rem] leading-none font-medium',
    dot: 'size-1.5 shrink-0 rounded-full bg-(--tooltip-tone)',
  },
  variants: {
    variant: {
      solid: {
        popup: 'max-w-64 rounded-md bg-foreground px-2 py-1 text-xs leading-4 font-medium text-background',
        arrow: 'before:bg-foreground',
        description: 'opacity-70',
        key: 'bg-background/15 text-background',
      },
      outline: {
        popup:
          'max-w-64 rounded-lg border bg-popover px-2.5 py-1.5 text-xs leading-4 text-popover-foreground shadow-md shadow-black/5',
        arrow: 'before:border before:bg-popover',
        description: 'text-muted-foreground',
        key: 'border bg-muted text-muted-foreground',
      },
      shortcut: {
        popup: [
          'flex max-w-72 items-center gap-1 rounded-lg border bg-popover/85 py-1 ps-2.5 pe-1 text-xs leading-5 text-popover-foreground',
          'shadow-lg shadow-black/10 backdrop-blur-md backdrop-saturate-150',
        ],
        arrow: 'hidden',
        description: 'text-muted-foreground',
        key: 'border border-b-2 bg-background text-foreground',
      },
      rich: {
        popup:
          'flex w-64 flex-col gap-1 rounded-xl border bg-popover p-3 text-[0.8125rem] leading-5 text-popover-foreground shadow-lg shadow-black/10',
        arrow: 'before:border before:bg-popover',
        title: 'text-sm text-foreground',
        description: 'text-muted-foreground',
        key: 'border bg-muted text-muted-foreground',
      },
      tone: {
        popup: [
          'flex max-w-72 items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs leading-4 font-medium',
          'border-[color-mix(in_oklab,var(--tooltip-tone)_28%,var(--background))]',
          'bg-[color-mix(in_oklab,var(--tooltip-tone)_10%,var(--background))] dark:bg-[color-mix(in_oklab,var(--tooltip-tone)_18%,var(--background))]',
          'text-[color-mix(in_oklab,var(--tooltip-tone),var(--foreground)_35%)] shadow-md shadow-black/5',
        ],
        arrow: [
          'before:border before:border-[color-mix(in_oklab,var(--tooltip-tone)_28%,var(--background))]',
          'before:bg-[color-mix(in_oklab,var(--tooltip-tone)_10%,var(--background))] dark:before:bg-[color-mix(in_oklab,var(--tooltip-tone)_18%,var(--background))]',
        ],
        description: 'font-normal opacity-80',
        key: 'bg-background/60',
      },
    },
    tone: {
      info: { popup: '[--tooltip-tone:var(--info)]' },
      success: { popup: '[--tooltip-tone:var(--success)]' },
      warning: { popup: '[--tooltip-tone:var(--warning)]' },
      destructive: { popup: '[--tooltip-tone:var(--destructive)]' },
    },
  },
  defaultVariants: { variant: 'solid', tone: 'info' },
});

const TooltipLook = createContext<TooltipVariant>('solid');

export interface TooltipProviderProps extends BaseTooltip.Provider.Props {}

/**
 * Shares the timing between the tooltips inside it, so that once one is open
 * the next opens at once. Default `delay` 500ms, `closeDelay` 0.
 */
function TooltipProvider({ delay = 500, closeDelay = 0, ...props }: TooltipProviderProps) {
  return <BaseTooltip.Provider delay={delay} closeDelay={closeDelay} {...props} />;
}
TooltipProvider.displayName = 'Tooltip.Provider';

export type TooltipProps = BaseTooltip.Root.Props;

/** One tooltip: its trigger and its content. Takes `open`/`onOpenChange`, `defaultOpen` and `trackCursorAxis`. */
function TooltipRoot(props: TooltipProps) {
  return <BaseTooltip.Root {...props} />;
}
TooltipRoot.displayName = 'Tooltip';

export interface TooltipTriggerProps extends BaseTooltip.Trigger.Props {
  className?: string;
}

/** What the tooltip is about. A button unless `render` draws it as something else. */
function TooltipTrigger(props: TooltipTriggerProps) {
  return <BaseTooltip.Trigger data-slot="tooltip-trigger" {...props} />;
}
TooltipTrigger.displayName = 'Tooltip.Trigger';

export interface TooltipContentProps extends Omit<BaseTooltip.Popup.Props, 'children'> {
  /** Its look: `solid`, `outline`, `shortcut`, `rich` or `tone`. Default `solid`. */
  variant?: TooltipVariant;
  /** The status colour of a `tone` tooltip. Default `info`. */
  tone?: TooltipTone;
  /** Which side of the trigger it opens on. It moves to the other side where there is no room. Default `top`. */
  side?: BaseTooltip.Positioner.Props['side'];
  /** How it lines up with the trigger along that side. Default `center`. */
  align?: BaseTooltip.Positioner.Props['align'];
  /** The gap between the trigger and the tooltip, in pixels. Default `8`, or `6` without an arrow. */
  sideOffset?: number;
  /** Whether a small arrow points at the trigger. The `shortcut` look never has one. Default `true`. */
  arrow?: boolean;
  /** Where in the document it is put. Default `document.body`. */
  container?: BaseTooltip.Portal.Props['container'];
  className?: string;
  children?: ReactNode;
}

/** The hint itself, in a layer over the page. */
function TooltipContent({
  variant = 'solid',
  tone,
  side = 'top',
  align = 'center',
  sideOffset,
  arrow = true,
  container,
  className,
  children,
  ...props
}: TooltipContentProps) {
  const slots = tooltipVariants({ variant, tone });
  const pointed = arrow && variant !== 'shortcut';
  return (
    <BaseTooltip.Portal container={container}>
      <BaseTooltip.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset ?? (pointed ? 8 : 6)}
        collisionPadding={8}
        className={slots.positioner()}
      >
        <BaseTooltip.Popup
          data-slot="tooltip-content"
          data-variant={variant}
          className={slots.popup({ className })}
          {...props}
        >
          {pointed ? <BaseTooltip.Arrow data-slot="tooltip-arrow" className={slots.arrow()} /> : null}
          {variant === 'tone' ? <span aria-hidden="true" data-slot="tooltip-dot" className={slots.dot()} /> : null}
          <TooltipLook.Provider value={variant}>{children}</TooltipLook.Provider>
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}
TooltipContent.displayName = 'Tooltip.Content';

export interface TooltipTitleProps extends ComponentProps<'p'> {}

/** The first line of a `rich` tooltip, in a heavier weight. */
function TooltipTitle({ className, ...props }: TooltipTitleProps) {
  const variant = useContext(TooltipLook);
  return <p data-slot="tooltip-title" className={tooltipVariants({ variant }).title({ className })} {...props} />;
}
TooltipTitle.displayName = 'Tooltip.Title';

export interface TooltipDescriptionProps extends ComponentProps<'p'> {}

/** Quieter words under the title, or after the label. */
function TooltipDescription({ className, ...props }: TooltipDescriptionProps) {
  const variant = useContext(TooltipLook);
  return (
    <p data-slot="tooltip-description" className={tooltipVariants({ variant }).description({ className })} {...props} />
  );
}
TooltipDescription.displayName = 'Tooltip.Description';

export interface TooltipShortcutProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The keys, each drawn as a key cap: `['⌘', 'K']`. */
  keys: readonly string[];
}

/** The keys for the action, at the end of the line. It only shows them; handle the keys where the action lives. */
function TooltipShortcut({ keys, className, ...props }: TooltipShortcutProps) {
  const variant = useContext(TooltipLook);
  const slots = tooltipVariants({ variant });
  return (
    <span data-slot="tooltip-shortcut" className={slots.shortcut({ className })} {...props}>
      {keys.map((key, index) => (
        <kbd key={`${key}-${index}`} className={slots.key()}>
          {key}
        </kbd>
      ))}
    </span>
  );
}
TooltipShortcut.displayName = 'Tooltip.Shortcut';

export const Tooltip = Object.assign(TooltipRoot, {
  Provider: TooltipProvider,
  Trigger: TooltipTrigger,
  Content: TooltipContent,
  Title: TooltipTitle,
  Description: TooltipDescription,
  Shortcut: TooltipShortcut,
});

export { TooltipProvider, TooltipTrigger, TooltipContent, TooltipTitle, TooltipDescription, TooltipShortcut };

// ---- inlined from PanelUI registry: rolling-number/rolling-number.tsx ----
/**
 * RollingNumber — a number whose digits roll to their new values.
 *
 * ```tsx
 * <RollingNumber value={events} />
 * <RollingNumber value={balance} format={{ style: 'currency', currency: 'USD' }} />
 * ```
 *
 * Every digit is a column of ten, and the column is moved by a share of its
 * own height. Nothing is measured: one hidden `0` in flow gives the column the
 * width and the line box the font really has, and the ten digits stacked over
 * it are each exactly that tall, so `translateY(-30%)` is the 3 whatever the
 * type size turns out to be.
 *
 * That hidden `0` is also why the number sits on the text's baseline. A box
 * that clips its overflow takes its bottom edge as its baseline, which would
 * lift every digit above the words beside it. Here the clipping is done by an
 * absolutely positioned window inside the column, and the column's baseline
 * is still the `0`'s.
 *
 * The columns are keyed from the decimal point outwards. Going from 99 to 100
 * adds a hundreds column rather than re-labelling the two that were there, so
 * the nines roll to zeroes instead of being replaced by them.
 */

/** Draws a part as another element, or composes it with a component: `render={<a href="/" />}`. */
type RenderProp<Tag extends RenderElementType> = { render?: useRender.ComponentProps<Tag>['render'] };

const rollingNumberVariants = tv({
  slots: {
    // `tabular-nums` so a 1 is as wide as an 8 and the number does not change
    // width, and shove whatever is beside it, while it rolls.
    root: 'inline-flex items-baseline tabular-nums',
    column: 'relative inline-block',
    window: 'absolute inset-0 overflow-hidden',
    strip:
      'absolute inset-x-0 top-0 block h-[1000%] transition-transform ease-[cubic-bezier(0.2,0,0,1)] will-change-transform motion-reduce:transition-none',
    digit: 'block h-[10%] text-center',
  },
});

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

export interface RollingNumberProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The number to show. Each digit rolls to its new value on its own. */
  value: number;
  /**
   * How the number is written: currency, percent, compact notation, how many
   * decimals. Passed to `Intl.NumberFormat`.
   */
  format?: Intl.NumberFormatOptions;
  /**
   * The locale the number is written in. Defaults to `en-US` rather than the
   * browser's, so a page rendered on a server writes the same thing the
   * browser then does.
   */
  locales?: Intl.LocalesArgument;
  /** How long a digit takes to roll, in milliseconds. */
  duration?: number;
}

interface Piece {
  key: string;
  /** A digit to roll to, or `null` for a character that is just written. */
  digit: number | null;
  text: string;
}

/** Splits a formatted number into rolling digits and the characters around them. */
function piecesOf(parts: Intl.NumberFormatPart[]): Piece[] {
  // Whole digits are counted from the decimal point, so the units column is
  // the same column whatever is in front of it.
  let whole = parts.reduce((count, part) => (part.type === 'integer' ? count + part.value.length : count), 0);
  let fraction = 0;
  const pieces: Piece[] = [];

  parts.forEach((part, index) => {
    if (part.type === 'integer' || part.type === 'fraction') {
      for (const character of part.value) {
        const digit = character >= '0' && character <= '9' ? Number(character) : null;
        const key = part.type === 'integer' ? `i${(whole -= 1)}` : `f${(fraction += 1)}`;
        pieces.push({ key, digit, text: character });
      }
      return;
    }
    // A separator belongs to the digits on its right; anything else is keyed
    // by what it is, so a currency sign survives the number growing a digit.
    const key = part.type === 'group' ? `g${whole}` : `${part.type}${index}`;
    pieces.push({ key, digit: null, text: part.value });
  });

  return pieces;
}

export function RollingNumber({
  value,
  format,
  locales = 'en-US',
  duration = 600,
  className,
  render,
  ...props
}: RollingNumberProps & RenderProp<'span'>) {
  const slots = rollingNumberVariants();

  // The options object is usually written inline, so it is new on every
  // render. Its contents are what the formatter depends on.
  const formatKey = JSON.stringify(format ?? null);
  const formatter = useMemo(
    () => new Intl.NumberFormat(locales, format),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locales, formatKey]
  );

  const { label, pieces } = useMemo(() => {
    const parts = formatter.formatToParts(value);
    return { label: parts.map((part) => part.value).join(''), pieces: piecesOf(parts) };
  }, [formatter, value]);

  return useRender({
    defaultTagName: 'span',
    render,
    props: mergeProps(
      {
        className: slots.root({ className }),
        children: (
          <>
            {/* What a screen reader gets: the number, once, as it is written. */}
            <span className="sr-only">{label}</span>
            {pieces.map((piece) =>
              piece.digit === null ? (
                <span key={piece.key} aria-hidden="true">
                  {piece.text}
                </span>
              ) : (
                <span key={piece.key} aria-hidden="true" className={slots.column()}>
                  <span className="invisible">0</span>
                  <span className={slots.window()}>
                    <span
                      className={slots.strip()}
                      style={{
                        transform: `translateY(${-piece.digit * 10}%)`,
                        transitionDuration: `${duration}ms`,
                      }}
                    >
                      {DIGITS.map((digit) => (
                        <span key={digit} className={slots.digit()}>
                          {digit}
                        </span>
                      ))}
                    </span>
                  </span>
                </span>
              )
            )}
          </>
        ),
      },
      props
    ),
  });
}
RollingNumber.displayName = 'RollingNumber';

// ---- inlined from PanelUI registry: usage/usage.tsx ----
/**
 * Usage — how much of a model's context, or of a plan, has been used.
 *
 * ```tsx
 * <Usage limit={200_000} segments={segments} state="active">
 *   <Usage.Trigger />
 *   <Usage.Content>
 *     <Usage.Summary label="Context window" unit="tokens" />
 *     <Usage.Breakdown />
 *     <Usage.Section title="Plan">
 *       <Usage.Meter label="Session" value={62} limit={100} note="Resets in 2h 14m" />
 *     </Usage.Section>
 *   </Usage.Content>
 * </Usage>
 * ```
 *
 * ## An indicator that opens into the figures
 *
 * The trigger is small enough for a composer's footer or a chat header, and
 * says one thing at a glance: how full, and whether that is a problem yet.
 * Pressing it opens the figures behind it: what the space is taken up by,
 * and how much of the plan is left.
 *
 * ## Colour is the state
 *
 * The colour comes from the share used, not from the caller. Below
 * `warning` (70%) it is the info colour, from there to `critical` (90%) the
 * warning colour, and past that the destructive one. `state="idle"` greys it
 * out, for a conversation not yet started, and `state="done"` turns it to
 * the success colour, for a run that finished inside its budget.
 *
 * ## Segments
 *
 * Pass `segments` to say what the space is taken up by: the system prompt,
 * the tools, the files, the messages. The ring and the bar draw them in
 * order with a gap between each, the older ones in neutral steps and the
 * last, the one still growing, in the state's colour, so the eye goes to the
 * part that is changing. A segment's `color` overrides that.
 *
 * ## Six indicators
 *
 * `ring` is a dot inside a ring of arcs. `dots` is the same reading as
 * twelve dots round the dot. `gauge` is an open arc with the percentage in
 * it. `bar` is a short segmented bar with the percentage beside it, for a
 * footer. `cells` fills a small grid a twentieth at a time. `pill` is a
 * chip with a small ring and the count written out.
 */

export type UsageState = 'idle' | 'active' | 'done';
export type UsageLevel = 'idle' | 'normal' | 'warning' | 'critical' | 'done';
export type UsageVariant = 'ring' | 'dots' | 'gauge' | 'bar' | 'cells' | 'pill';

export interface UsageSegment {
  /** What takes up this share, as the breakdown names it: `System prompt`, `Messages`. */
  label: string;
  /** How much it takes up, in the same unit as `limit`. */
  value: number;
  /** A CSS colour for it, in place of the one picked from its place in the order. */
  color?: string;
}

/** Each level's colour, as the `--usage-tone` every part draws its state in. */
const TONES: Record<UsageLevel, string> = {
  idle: 'var(--muted-foreground)',
  normal: 'var(--info)',
  warning: 'var(--warning)',
  critical: 'var(--destructive)',
  done: 'var(--success)',
};

const KEYFRAMES =
  '@keyframes panelui-usage-breathe{0%,100%{transform:scale(1)}50%{transform:scale(.78)}}' +
  '@keyframes panelui-usage-glow{0%,100%{opacity:1}50%{opacity:.45}}' +
  // Reduced motion: the indicator jumps to each new reading and holds still.
  '@media (prefers-reduced-motion:reduce){[data-slot=usage-trigger] *{animation:none!important;transition:none!important}}';

const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

const usageVariants = tv({
  slots: {
    trigger: [
      'group/usage relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 text-foreground outline-none',
      'transition-[background-color,scale,color] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100',
      'focus-visible:ring-[3px] focus-visible:ring-ring/30 data-popup-open:bg-accent',
      'tabular-nums',
    ],
    positioner: 'z-50 outline-none',
    popup: [
      'w-80 max-w-[calc(100vw-1rem)] origin-(--transform-origin) overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg shadow-black/10 outline-none',
      'transition-[opacity,scale] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)]',
      'data-starting-style:scale-[0.96] data-starting-style:opacity-0 data-ending-style:scale-[0.96] data-ending-style:opacity-0',
      'motion-reduce:transition-none',
    ],
    summary: 'flex flex-col gap-3 p-4',
    summaryHead: 'flex items-end justify-between gap-3',
    summaryLabel: 'text-xs text-muted-foreground',
    summaryFigure: 'flex items-baseline gap-1.5 text-foreground',
    summaryValue: 'text-2xl leading-8 font-semibold tracking-tight tabular-nums',
    summaryLimit: 'text-sm text-muted-foreground tabular-nums',
    percent: [
      'inline-flex h-6 items-center rounded-md px-1.5 text-xs font-medium tabular-nums',
      'bg-[color-mix(in_oklab,var(--usage-tone)_12%,transparent)] text-[color-mix(in_oklab,var(--usage-tone),var(--foreground)_30%)]',
    ],
    stack: 'flex h-2 w-full gap-[3px] overflow-hidden',
    stackPiece: 'h-full min-w-0 rounded-[3px] transition-[flex-grow] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
    breakdown: 'flex flex-col gap-1.5 px-4 pb-4 text-[0.8125rem]',
    breakdownRow: 'flex items-center gap-2.5',
    swatch: 'size-2 shrink-0 rounded-[3px]',
    breakdownLabel: 'min-w-0 flex-1 truncate text-muted-foreground',
    breakdownValue: 'tabular-nums text-foreground',
    breakdownShare: 'w-10 text-end tabular-nums text-muted-foreground',
    section: 'flex flex-col gap-3 border-t p-4',
    sectionHead: 'flex items-center justify-between gap-3',
    sectionTitle: 'text-xs font-medium text-muted-foreground',
    sectionAside: 'text-xs text-muted-foreground',
    meter: 'flex flex-col gap-1.5',
    meterHead: 'flex items-baseline justify-between gap-3 text-[0.8125rem]',
    meterLabel: 'text-foreground',
    meterValue: 'tabular-nums text-muted-foreground',
    ticks: 'flex h-3.5 items-stretch gap-[2px]',
    tick: 'flex-1 rounded-[1px] transition-colors duration-300',
    meterNote: 'text-xs text-muted-foreground',
    footer: 'flex items-center justify-between gap-3 border-t bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground',
  },
  variants: {
    variant: {
      ring: { trigger: 'size-8 rounded-full hover:bg-accent [&>svg]:size-[22px]' },
      dots: { trigger: 'size-8 rounded-full hover:bg-accent [&>svg]:size-[22px]' },
      gauge: { trigger: 'size-11 rounded-full hover:bg-accent [&>svg]:size-10' },
      bar: { trigger: 'h-8 rounded-full px-2.5 text-xs font-medium hover:bg-accent' },
      cells: { trigger: 'h-8 rounded-lg px-2 text-xs font-medium hover:bg-accent' },
      pill: {
        trigger:
          'h-8 rounded-full border bg-background px-2.5 text-xs font-medium shadow-xs hover:bg-accent dark:bg-input/30 [&>svg]:size-3.5',
      },
    },
  },
  defaultVariants: { variant: 'ring' },
});

/* -------------------------------------------------------------------------- */
/* Reading the figures                                                        */
/* -------------------------------------------------------------------------- */

function levelOf(ratio: number, state: UsageState, warning: number, critical: number): UsageLevel {
  if (state === 'idle') return 'idle';
  if (state === 'done') return 'done';
  if (ratio >= critical) return 'critical';
  if (ratio >= warning) return 'warning';
  return 'normal';
}

/** The older segments in neutral steps, the last in the state's colour. */
function colourOf(index: number, count: number, own?: string) {
  if (own) return own;
  if (index === count - 1) return 'var(--usage-tone)';
  const strength = Math.max(28, 78 - (count - 2 - index) * 18);
  return `color-mix(in oklab, var(--muted-foreground) ${strength}%, transparent)`;
}

interface Piece_usage {
  label: string;
  value: number;
  share: number;
  color: string;
}

interface UsageContextValue {
  used: number;
  limit: number;
  ratio: number;
  level: UsageLevel;
  state: UsageState;
  label: string;
  pieces: Piece_usage[];
  warning: number;
  critical: number;
  format: Intl.NumberFormatOptions;
  locales?: Intl.LocalesArgument;
}

const UsageContext = createContext<UsageContextValue | null>(null);

function useUsage(part: string) {
  const usage = useContext(UsageContext);
  if (!usage) throw new Error(`${part} must be used inside <Usage>.`);
  return usage;
}

const toneStyle = (level: UsageLevel) => ({ '--usage-tone': TONES[level] }) as CSSProperties;

/** The figure written compactly, as the trigger and the breakdown show it. */
function useFormat() {
  const { format, locales } = useUsage('Usage');
  return useMemo(() => new Intl.NumberFormat(locales, format), [format, locales]);
}

/** False for the first frame, so the arcs and bars grow in from nothing once. */
function useDrawn() {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return drawn;
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

export interface UsageProps extends Omit<Popover.Root.Props, 'children'> {
  /** How much there is in all, in the unit of the values: tokens, requests, dollars. */
  limit: number;
  /** What the used space is taken up by, oldest first. Their sum is the amount used. */
  segments?: readonly UsageSegment[];
  /** The amount used, when there are no `segments` to add up. */
  value?: number;
  /** `idle` greys it out, `active` breathes, `done` turns it to the success colour. Default `active`. */
  state?: UsageState;
  /** The share, from 0 to 1, at which it turns to the warning colour. Default `0.7`. */
  warning?: number;
  /** The share, from 0 to 1, at which it turns to the destructive colour. Default `0.9`. */
  critical?: number;
  /** What is being measured, as the trigger's accessible name begins. Default `Context`. */
  label?: string;
  /** How amounts are written. Default compact, so 124000 is `124K`. */
  format?: Intl.NumberFormatOptions;
  /**
   * The locale the amounts are written in. Default `en-US`, so `124K` reads the same on every device;
   * pass the reader's locale to write them in their language.
   */
  locales?: Intl.LocalesArgument;
  children?: ReactNode;
}

const COMPACT: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 };

/** Holds the figures, and opens the popover from its trigger. */
function UsageRoot({
  limit,
  segments,
  value,
  state = 'active',
  warning = 0.7,
  critical = 0.9,
  label = 'Context',
  format = COMPACT,
  locales = 'en-US',
  children,
  ...props
}: UsageProps) {
  const context = useMemo<UsageContextValue>(() => {
    const parts = segments ?? [];
    const used = parts.length > 0 ? parts.reduce((sum, part) => sum + Math.max(0, part.value), 0) : Math.max(0, value ?? 0);
    const safeLimit = Math.max(1, limit);
    const ratio = Math.min(1, used / safeLimit);
    const pieces = parts.map((part, index) => ({
      label: part.label,
      value: Math.max(0, part.value),
      share: Math.max(0, part.value) / safeLimit,
      color: colourOf(index, parts.length, part.color),
    }));
    if (pieces.length === 0 && used > 0) {
      pieces.push({ label, value: used, share: ratio, color: 'var(--usage-tone)' });
    }
    return {
      used,
      limit: safeLimit,
      ratio,
      level: levelOf(ratio, state, warning, critical),
      state,
      label,
      pieces,
      warning,
      critical,
      format,
      locales,
    };
  }, [segments, value, limit, state, warning, critical, label, format, locales]);

  return (
    <UsageContext.Provider value={context}>
      <Popover.Root {...props}>{children}</Popover.Root>
    </UsageContext.Provider>
  );
}
UsageRoot.displayName = 'Usage';

/* -------------------------------------------------------------------------- */
/* Indicators                                                                 */
/* -------------------------------------------------------------------------- */

/** A dot that shrinks and grows while the amount is still changing. */
const breathe = (on: boolean): CSSProperties | undefined =>
  on ? { animation: 'panelui-usage-breathe 1.8s ease-in-out infinite', transformBox: 'fill-box', transformOrigin: 'center' } : undefined;

/** The newest bar or cell, fading in and out while the amount is still changing. */
const glow = (on: boolean): CSSProperties | undefined =>
  on ? { animation: 'panelui-usage-glow 1.8s ease-in-out infinite' } : undefined;

/** Arcs round a circle: each piece in turn, then the free track, with a gap between each. */
function arcsOf(pieces: Piece_usage[], ratio: number, circumference: number, gap: number) {
  const shown = pieces.filter((piece) => piece.share > 0);
  const free = Math.max(0, 1 - ratio);
  const all = [...shown.map((piece) => ({ ...piece, track: false })), ...(free > 0.001 ? [{ label: 'Free', value: 0, share: free, color: '', track: true }] : [])];
  const spacing = all.length > 1 ? gap : 0;
  let start = 0;
  return all.map((piece) => {
    const length = Math.max(0, Math.min(piece.share, 1) * circumference - spacing);
    const arc = { ...piece, start, length };
    start += Math.min(piece.share, 1) * circumference;
    return arc;
  });
}

function RingIndicator({ compact = false }: { compact?: boolean }) {
  const { pieces, ratio, level, state } = useUsage('Usage.Trigger');
  const drawn = useDrawn();
  const radius = compact ? 9.5 : 9.25;
  const circumference = 2 * Math.PI * radius;
  const arcs = arcsOf(pieces, ratio, circumference, compact ? 2.6 : 2.4);
  const done = level === 'done';
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" overflow="visible">
      <g
        style={{
          transformOrigin: '12px 12px',
          transform: done ? 'scale(0.55)' : 'scale(1)',
          opacity: done ? 0 : 1,
          transition: `transform 320ms ${EASE}, opacity 220ms ease-out`,
        }}
      >
        {arcs.map((arc, index) => (
          <circle
            key={index}
            cx="12"
            cy="12"
            r={radius}
            stroke={arc.track ? 'color-mix(in oklab, var(--muted-foreground) 20%, transparent)' : arc.color}
            strokeWidth={compact ? 3.5 : 3}
            strokeDasharray={`${drawn ? arc.length : 0} ${circumference}`}
            strokeDashoffset={-arc.start}
            transform="rotate(-90 12 12)"
            style={{ transition: `stroke-dasharray 600ms ${EASE}, stroke-dashoffset 600ms ${EASE}, stroke 300ms ease` }}
          />
        ))}
      </g>
      {compact ? null : (
        <circle
          cx="12"
          cy="12"
          r="5"
          fill="var(--usage-tone)"
          style={{
            transformOrigin: '12px 12px',
            transform: done ? 'scale(1.6)' : 'scale(1)',
            transition: `transform 320ms ${EASE}, fill 300ms ease`,
            ...breathe(state === 'active' && !done),
          }}
        />
      )}
    </svg>
  );
}

function DotsIndicator() {
  const { ratio, level, state } = useUsage('Usage.Trigger');
  const lit = level === 'done' ? 12 : Math.round(ratio * 12);
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      {Array.from({ length: 12 }, (_, index) => {
        const angle = (index / 12) * Math.PI * 2 - Math.PI / 2;
        const on = index < lit;
        return (
          <circle
            key={index}
            cx={12 + Math.cos(angle) * 9.5}
            cy={12 + Math.sin(angle) * 9.5}
            r={on ? 1.6 : 1.2}
            fill={on ? 'var(--usage-tone)' : 'color-mix(in oklab, var(--muted-foreground) 30%, transparent)'}
            style={{ transition: `r 300ms ${EASE}, fill 300ms ease`, transitionDelay: `${index * 25}ms` }}
          />
        );
      })}
      <circle cx="12" cy="12" r="4" fill="var(--usage-tone)" style={breathe(state === 'active' && level !== 'done')} />
    </svg>
  );
}

function GaugeIndicator() {
  const { ratio, state, level } = useUsage('Usage.Trigger');
  const drawn = useDrawn();
  const radius = 15;
  const sweep = 0.75;
  const circumference = 2 * Math.PI * radius;
  const full = circumference * sweep;
  const shown = drawn ? full * ratio : 0;
  const endAngle = ((135 + 270 * ratio) * Math.PI) / 180;
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" fill="none">
      <circle
        cx="20"
        cy="20"
        r={radius}
        stroke="color-mix(in oklab, var(--muted-foreground) 20%, transparent)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={`${full} ${circumference}`}
        transform="rotate(135 20 20)"
      />
      <circle
        cx="20"
        cy="20"
        r={radius}
        stroke="var(--usage-tone)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={`${shown} ${circumference}`}
        transform="rotate(135 20 20)"
        style={{ transition: `stroke-dasharray 600ms ${EASE}, stroke 300ms ease` }}
      />
      {state === 'active' && level !== 'done' && ratio > 0 ? (
        <circle
          cx={20 + Math.cos(endAngle) * radius}
          cy={20 + Math.sin(endAngle) * radius}
          r="1.5"
          fill="var(--background)"
          style={breathe(true)}
        />
      ) : null}
      <text
        x="20"
        y="20"
        dy="0.35em"
        textAnchor="middle"
        fill="currentColor"
        style={{ fontSize: 10, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
      >
        {Math.round(ratio * 100)}
      </text>
    </svg>
  );
}

function BarIndicator() {
  const { pieces, ratio, state, level } = useUsage('Usage.Trigger');
  const drawn = useDrawn();
  const shown = pieces.filter((piece) => piece.share > 0);
  return (
    <>
      <span aria-hidden="true" className="flex h-1.5 w-12 gap-[2px]">
        {shown.map((piece, index) => (
          <span
            key={piece.label}
            className="rounded-full"
            style={{
              flexGrow: drawn ? piece.share : 0,
              flexBasis: 0,
              background: piece.color,
              transition: `flex-grow 600ms ${EASE}, background-color 300ms ease`,
              ...glow(state === 'active' && level !== 'done' && index === shown.length - 1),
            }}
          />
        ))}
        <span
          className="rounded-full"
          style={{
            flexGrow: drawn ? Math.max(0, 1 - ratio) : 1,
            flexBasis: 0,
            background: 'color-mix(in oklab, var(--muted-foreground) 20%, transparent)',
            transition: `flex-grow 600ms ${EASE}`,
          }}
        />
      </span>
      <span>{Math.round(ratio * 100)}%</span>
    </>
  );
}

function CellsIndicator() {
  const { used, ratio, state, level } = useUsage('Usage.Trigger');
  const formatter = useFormat();
  const count = 20;
  const lit = ratio * count;
  return (
    <>
      <span aria-hidden="true" className="grid grid-flow-col grid-rows-2 gap-[2px]">
        {Array.from({ length: count }, (_, index) => {
          // Filled column by column, top then bottom, like reading a meter.
          const column = Math.floor(index / 2);
          const order = column * 2 + (index % 2);
          const fill = Math.max(0, Math.min(1, lit - order));
          const last = order === Math.ceil(lit) - 1;
          return (
            <span
              key={index}
              className="size-[5px] rounded-[1.5px]"
              style={{
                // A cell part-way full is the tone at part strength, by opacity, so
                // the colour itself never has to be mixed.
                background: fill > 0 ? 'var(--usage-tone)' : 'color-mix(in oklab, var(--muted-foreground) 22%, transparent)',
                opacity: fill > 0 ? 0.35 + fill * 0.65 : 1,
                transition: 'background-color 300ms ease, opacity 300ms ease',
                ...glow(state === 'active' && level !== 'done' && last),
              }}
            />
          );
        })}
      </span>
      <span>{formatter.format(used)}</span>
    </>
  );
}

function PillIndicator() {
  const { used, limit } = useUsage('Usage.Trigger');
  const formatter = useFormat();
  return (
    <>
      <RingIndicator compact />
      <span>
        {formatter.format(used)}
        <span className="text-muted-foreground"> / {formatter.format(limit)}</span>
      </span>
    </>
  );
}

const INDICATORS: Record<UsageVariant, () => ReactNode> = {
  ring: () => <RingIndicator />,
  dots: () => <DotsIndicator />,
  gauge: () => <GaugeIndicator />,
  bar: () => <BarIndicator />,
  cells: () => <CellsIndicator />,
  pill: () => <PillIndicator />,
};

export interface UsageTriggerProps extends Omit<Popover.Trigger.Props, 'children'> {
  /** The indicator: `ring`, `dots`, `gauge`, `bar`, `cells` or `pill`. Default `ring`. */
  variant?: UsageVariant;
  className?: string;
  children?: ReactNode;
}

/** The indicator, and the button that opens the figures. Its accessible name says the share used. */
function UsageTrigger({ variant = 'ring', className, style, children, ...props }: UsageTriggerProps) {
  const usage = useUsage('Usage.Trigger');
  const percent = Math.round(usage.ratio * 100);
  const name =
    usage.level === 'idle'
      ? `${usage.label}: not started`
      : `${usage.label}: ${percent}% used${usage.level === 'done' ? ', finished' : ''}`;
  return (
    <Popover.Trigger
      data-slot="usage-trigger"
      data-variant={variant}
      data-level={usage.level}
      aria-label={name}
      className={usageVariants({ variant }).trigger({ className })}
      style={{ ...toneStyle(usage.level), ...(style as CSSProperties) }}
      {...props}
    >
      <style>{KEYFRAMES}</style>
      {INDICATORS[variant]()}
      {children}
    </Popover.Trigger>
  );
}
UsageTrigger.displayName = 'Usage.Trigger';

/* -------------------------------------------------------------------------- */
/* The popover                                                                */
/* -------------------------------------------------------------------------- */

export interface UsageContentProps extends Popover.Popup.Props {
  /** Which side of the trigger it opens on. Default `top`, since the trigger usually sits low in a composer. */
  side?: Popover.Positioner.Props['side'];
  /** How it lines up with the trigger along that side. Default `start`. */
  align?: Popover.Positioner.Props['align'];
  /** The gap between the trigger and the popover, in pixels. Default `8`. */
  sideOffset?: number;
  /** Where in the document it is put. Default `document.body`. */
  container?: Popover.Portal.Props['container'];
  className?: string;
}

/** The figures, in a layer that grows out of the trigger. */
function UsageContent({ side = 'top', align = 'start', sideOffset = 8, container, className, style, ...props }: UsageContentProps) {
  const usage = useUsage('Usage.Content');
  const slots = usageVariants();
  return (
    <Popover.Portal container={container}>
      <Popover.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className={slots.positioner()}
      >
        <Popover.Popup
          data-slot="usage-content"
          className={slots.popup({ className })}
          style={{ ...toneStyle(usage.level), ...(style as CSSProperties) }}
          {...props}
        />
      </Popover.Positioner>
    </Popover.Portal>
  );
}
UsageContent.displayName = 'Usage.Content';

export interface UsageSummaryProps extends ComponentProps<'div'> {
  /** What is being measured, over the figure. Default the root's `label`. */
  label?: ReactNode;
  /** The unit after the limit: `tokens`. */
  unit?: ReactNode;
}

/** The amount used written large, with the limit, the share, and the segments as one bar. */
function UsageSummary({ label, unit, className, ...props }: UsageSummaryProps) {
  const usage = useUsage('Usage.Summary');
  const formatter = useFormat();
  const drawn = useDrawn();
  const slots = usageVariants();
  const shown = usage.pieces.filter((piece) => piece.share > 0);
  return (
    <div data-slot="usage-summary" className={slots.summary({ className })} {...props}>
      <div className={slots.summaryHead()}>
        <div className="flex flex-col gap-0.5">
          <span className={slots.summaryLabel()}>{label ?? usage.label}</span>
          <span className={slots.summaryFigure()}>
            <RollingNumber value={usage.used} format={usage.format} locales={usage.locales} className={slots.summaryValue()} />
            <span className={slots.summaryLimit()}>
              / {formatter.format(usage.limit)}
              {unit ? <> {unit}</> : null}
            </span>
          </span>
        </div>
        {usage.level === 'idle' ? null : <span className={slots.percent()}>{Math.round(usage.ratio * 100)}%</span>}
      </div>
      <div aria-hidden="true" className={slots.stack()}>
        {shown.map((piece) => (
          <span
            key={piece.label}
            className={slots.stackPiece()}
            style={{ flexGrow: drawn ? piece.share : 0, flexBasis: 0, background: piece.color }}
          />
        ))}
        <span
          className={slots.stackPiece()}
          style={{
            flexGrow: drawn ? Math.max(0, 1 - usage.ratio) : 1,
            flexBasis: 0,
            background: 'color-mix(in oklab, var(--muted-foreground) 16%, transparent)',
          }}
        />
      </div>
    </div>
  );
}
UsageSummary.displayName = 'Usage.Summary';

export interface UsageBreakdownProps extends ComponentProps<'ul'> {
  /** What the unused space is called in the last row. Pass `null` for no such row. Default `Free`. */
  freeLabel?: ReactNode;
}

/** One row per segment, in the colour the ring and the bar draw it in, with what is left last. */
function UsageBreakdown({ freeLabel = 'Free', className, ...props }: UsageBreakdownProps) {
  const usage = useUsage('Usage.Breakdown');
  const formatter = useFormat();
  const slots = usageVariants();
  const free = Math.max(0, usage.limit - usage.used);
  const share = (value: number) => `${Math.round((value / usage.limit) * 100)}%`;
  return (
    <ul data-slot="usage-breakdown" className={slots.breakdown({ className })} {...props}>
      {usage.pieces.map((piece) => (
        <li key={piece.label} className={slots.breakdownRow()}>
          <span aria-hidden="true" className={slots.swatch()} style={{ background: piece.color }} />
          <span className={slots.breakdownLabel()}>{piece.label}</span>
          <span className={slots.breakdownValue()}>{formatter.format(piece.value)}</span>
          <span className={slots.breakdownShare()}>{share(piece.value)}</span>
        </li>
      ))}
      {freeLabel === null ? null : (
        <li className={slots.breakdownRow()}>
          <span
            aria-hidden="true"
            className={slots.swatch()}
            style={{ background: 'color-mix(in oklab, var(--muted-foreground) 16%, transparent)' }}
          />
          <span className={slots.breakdownLabel()}>{freeLabel}</span>
          <span className={slots.breakdownValue()}>{formatter.format(free)}</span>
          <span className={slots.breakdownShare()}>{share(free)}</span>
        </li>
      )}
    </ul>
  );
}
UsageBreakdown.displayName = 'Usage.Breakdown';

export interface UsageSectionProps extends Omit<ComponentProps<'section'>, 'title'> {
  /** The section's heading: `Plan`, `This month`. */
  title?: ReactNode;
  /** Something at the far end of the heading, such as the plan's name. */
  aside?: ReactNode;
}

/** A block of figures under a rule, with a heading. */
function UsageSection({ title, aside, className, children, ...props }: UsageSectionProps) {
  const slots = usageVariants();
  return (
    <section data-slot="usage-section" className={slots.section({ className })} {...props}>
      {title || aside ? (
        <div className={slots.sectionHead()}>
          {title ? <h3 className={slots.sectionTitle()}>{title}</h3> : <span />}
          {aside ? <span className={slots.sectionAside()}>{aside}</span> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}
UsageSection.displayName = 'Usage.Section';

export interface UsageMeterProps extends ComponentProps<'div'> {
  /** What it measures: `Session`, `This week`. */
  label: ReactNode;
  /** How much is used. */
  value: number;
  /** How much there is. Default `100`, for a value that is already a percentage. */
  limit?: number;
  /** A line under the bar: when it resets, what happens at the limit. */
  note?: ReactNode;
  /** How the value is written beside the label. Default `value / limit` in the root's format, or a percentage when `limit` is 100. */
  display?: ReactNode;
}

/** One limit as a row of ticks lit up to the share used, in the colour of its own level. */
function UsageMeter({ label, value, limit = 100, note, display, className, style, ...props }: UsageMeterProps) {
  const usage = useUsage('Usage.Meter');
  const formatter = useFormat();
  const slots = usageVariants();
  const ratio = Math.min(1, Math.max(0, value / Math.max(1, limit)));
  const level = levelOf(ratio, usage.state === 'idle' ? 'idle' : 'active', usage.warning, usage.critical);
  const lit = Math.round(ratio * 32);
  const shown = display ?? (limit === 100 ? `${Math.round(value)}%` : `${formatter.format(value)} / ${formatter.format(limit)}`);
  return (
    <div
      data-slot="usage-meter"
      data-level={level}
      className={slots.meter({ className })}
      style={{ ...toneStyle(level), ...style }}
      {...props}
    >
      <div className={slots.meterHead()}>
        <span className={slots.meterLabel()}>{label}</span>
        <span className={slots.meterValue()}>{shown}</span>
      </div>
      <div
        role="meter"
        aria-label={typeof label === 'string' ? label : undefined}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={value}
        className={slots.ticks()}
      >
        {Array.from({ length: 32 }, (_, index) => (
          <span
            key={index}
            className={slots.tick()}
            style={{
              background:
                index < lit ? 'var(--usage-tone)' : 'color-mix(in oklab, var(--muted-foreground) 18%, transparent)',
              transitionDelay: `${index * 12}ms`,
            }}
          />
        ))}
      </div>
      {note ? <span className={slots.meterNote()}>{note}</span> : null}
    </div>
  );
}
UsageMeter.displayName = 'Usage.Meter';

export interface UsageFooterProps extends ComponentProps<'div'> {}

/** A band at the foot of the popover, for a note and an action. */
function UsageFooter({ className, ...props }: UsageFooterProps) {
  return <div data-slot="usage-footer" className={usageVariants().footer({ className })} {...props} />;
}
UsageFooter.displayName = 'Usage.Footer';

export const Usage = Object.assign(UsageRoot, {
  Trigger: UsageTrigger,
  Content: UsageContent,
  Summary: UsageSummary,
  Breakdown: UsageBreakdown,
  Section: UsageSection,
  Meter: UsageMeter,
  Footer: UsageFooter,
});

export { UsageTrigger, UsageContent, UsageSummary, UsageBreakdown, UsageSection, UsageMeter, UsageFooter };

/**
 * ModelPicker — chooses the model a message goes to.
 *
 * ```tsx
 * <ModelPicker items={models} providers={providers} defaultValue="claude-sonnet" hotkey="alt+m">
 *   <ModelPicker.Trigger />
 *   <ModelPicker.Content />
 * </ModelPicker>
 * ```
 *
 * ## A select that can be searched
 *
 * It behaves like a select: the trigger shows the chosen model, pressing it
 * opens a list, and choosing one closes it. The list opens with the search
 * field focused, because with more than a handful of models typing a few
 * letters is quicker than reading. Typing searches every model, whatever
 * filter is on.
 *
 * ## Keys
 *
 * The arrow keys move through the list and Enter chooses. ⌥1 to ⌥9 (Alt on
 * other systems) choose the row with that number, and ⌥S stars the
 * highlighted one. The numbers are on ⌥ because the browser keeps ⌘1 to ⌘9,
 * and Ctrl, for its tabs. `hotkey` opens it from anywhere on the page; opened
 * from the keyboard it appears at once, without growing, since a shortcut is
 * for being quick.
 *
 * ## Five layouts
 *
 * `rail` puts the providers in a column of icons beside the list, with
 * starred models first. `list` is one list under provider headings, with the
 * context size at the end of each row. `cards` shows each model as a card
 * with what it is good at, under a row of provider filters. `compare` sets
 * speed, intelligence and price side by side as small meters. `detail` keeps
 * a pane beside the list describing the highlighted model.
 *
 * ## Effort
 *
 * Given `efforts`, `ModelPicker.Effort` sets how hard the chosen model works.
 * It goes in `ModelPicker.Footer`, the band under the list, or anywhere else
 * inside the picker. It reads like a usage indicator: a ring of one arc per
 * level, lit up to the chosen one, with a dot that grows with it and the
 * level's name. Pressed, it opens a menu of the levels, each with what it
 * trades. Each level has a colour of its own, from green through blue and
 * amber to red, the order a usage indicator fills in. A model with
 * `supportsEffort: false` disables it.
 *
 * ## Usage
 *
 * A model's `usage` is drawn as a ring at the end of its row in `rail`, and
 * opens into the figures without choosing the model. For the conversation as
 * a whole, put a `Usage` in the footer.
 *
 * ## Icons
 *
 * Each provider takes an `icon`, and a model shows its provider's unless it
 * has one of its own. Nothing is drawn by the component, so a provider's
 * mark is whatever the app has the right to show.
 */

export type ModelPickerVariant = 'rail' | 'list' | 'cards' | 'compare' | 'detail';

export interface ModelPickerProvider {
  /** The provider's id, which each model's `provider` refers to. */
  value: string;
  /** Its name, as the list and the rail's tooltips write it. */
  label: string;
  /** Its mark. Drawn at 16px, or 20px in the rail. */
  icon?: ReactNode;
  /** A mark on its rail icon: `new` for a model just added, `limited` for one that is rate-limited. */
  status?: 'new' | 'limited';
}

export interface ModelPickerItem {
  /** The model's id: what `value` and `onValueChange` carry. */
  value: string;
  /** Its name. */
  label: string;
  /** The `value` of the provider it comes from. */
  provider: string;
  /** Its own icon, in place of its provider's. */
  icon?: ReactNode;
  /** What it is good for, in a sentence. Shown by `cards` and `detail`. */
  description?: string;
  /** A short flag after its name, such as `New` or `Beta`. */
  badge?: ReactNode;
  /** Whether it can be chosen. A disabled model stays in the list, greyed out, with its `note`. */
  disabled?: boolean;
  /** Why it is disabled, or anything else to say in its second line: `Rate-limited until 14:00`. */
  note?: ReactNode;
  /** How many tokens it reads at once. Shown by `list`, `compare` and `detail`. */
  contextWindow?: number;
  /** From 1 to 5. */
  speed?: number;
  /** From 1 to 5. */
  intelligence?: number;
  /** From 1, cheapest, to 4. */
  price?: number;
  /** What it is good at, as chips: `Code`, `Vision`, `Long context`. */
  tags?: readonly string[];
  /** Whether it takes an effort level. Default `true` when the picker has `efforts`. */
  supportsEffort?: boolean;
  /** How much of it has been used. In `rail`, a ring at the end of its row that opens into the figures. */
  usage?: ModelPickerItemUsage;
}

export interface ModelPickerItemUsage {
  /** How much there is in all, in the unit of the values. */
  limit: number;
  /** How much is used, when there are no `segments` to add up. */
  value?: number;
  /** What the used amount is made up of, oldest first. */
  segments?: readonly UsageSegment[];
  /** `idle` greys the ring out, `done` turns it to the success colour. Default `active`. */
  state?: UsageState;
  /** What is measured, over the figure: "This week". Default the model's name. */
  label?: string;
  /** The unit after the limit: `tokens`, `requests`. */
  unit?: string;
  /** A line at the foot of the figures: when it resets. */
  note?: ReactNode;
}

export interface ModelPickerEffortLevel {
  /** What `effort` and `onEffortChange` carry: `high`. */
  value: string;
  /** Its name: "High". */
  label: string;
  /** What it trades, in a few words: "Slower, for hard problems". */
  description?: string;
}

const pickerVariants = tv({
  slots: {
    trigger: [
      'group/model-trigger inline-flex h-8 min-w-0 cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 text-[0.8125rem] font-medium text-foreground outline-none',
      'transition-[background-color,scale] duration-150 ease-out active:scale-[0.97] motion-reduce:active:scale-100',
      'focus-visible:ring-[3px] focus-visible:ring-ring/30 data-popup-open:bg-accent',
      '[&_svg]:pointer-events-none [&_svg]:shrink-0',
    ],
    triggerIcon: 'flex size-4 shrink-0 items-center justify-center [&_svg]:size-4',
    triggerLabel: 'truncate',
    triggerEffort: 'shrink-0 font-normal transition-colors duration-300',
    effortTrigger: [
      'group/effort inline-flex h-8 shrink-0 cursor-pointer select-none items-center gap-1.5 rounded-full ps-1.5 pe-2.5 text-[0.8125rem] font-medium text-foreground outline-none',
      'transition-[background-color,scale] duration-150 ease-out hover:bg-accent active:scale-[0.97] data-popup-open:bg-accent motion-reduce:active:scale-100',
      'focus-visible:ring-[3px] focus-visible:ring-ring/30 disabled:cursor-default disabled:text-muted-foreground disabled:hover:bg-transparent',
      '[&>svg]:shrink-0',
    ],
    effortPositioner: 'z-50 outline-none',
    effortPopup: [
      'w-72 max-w-[calc(100vw-1rem)] origin-(--transform-origin) rounded-xl border bg-popover p-1 text-popover-foreground shadow-lg shadow-black/10 outline-none',
      'transition-[opacity,scale] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)] data-starting-style:scale-[0.96] data-starting-style:opacity-0 data-ending-style:scale-[0.96] data-ending-style:opacity-0',
      'motion-reduce:transition-none',
    ],
    effortHeading: 'flex items-baseline justify-between px-2.5 pb-1 pt-2 text-xs font-medium text-muted-foreground',
    effortItem: [
      'grid cursor-default select-none grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-lg px-2.5 py-2 outline-none',
      'data-highlighted:bg-accent',
    ],
    effortItemText: 'flex min-w-0 flex-col',
    effortItemName: 'text-sm font-medium text-foreground',
    effortItemHint: 'truncate text-xs text-muted-foreground',
    effortCheck: 'size-4 text-foreground',
    chevron:
      'size-3.5 text-muted-foreground transition-transform duration-200 group-data-popup-open/model-trigger:rotate-180 motion-reduce:transition-none',
    positioner: 'z-50 outline-none',
    popup: [
      '@container flex flex-col max-h-[min(30rem,var(--available-height))] max-w-[calc(100vw-1rem)] origin-(--transform-origin) overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-xl shadow-black/10 outline-none',
      'transition-[opacity,scale] duration-[180ms] ease-[cubic-bezier(0.23,1,0.32,1)]',
      'data-starting-style:scale-[0.96] data-starting-style:opacity-0 data-ending-style:scale-[0.96] data-ending-style:opacity-0',
      'data-instant:transition-none motion-reduce:transition-none',
    ],
    body: 'flex min-h-0 flex-1',
    // A band of its own colour across the whole foot, under the rail as well as the list.
    footBand: 'flex min-h-12 shrink-0 items-center gap-1 border-t bg-muted/70 px-2 py-1.5 text-xs text-muted-foreground dark:bg-black/40',
    itemUsage: '-me-1 flex shrink-0',
    rail: 'flex w-14 shrink-0 flex-col items-center gap-1 overflow-y-auto border-e bg-muted/40 py-2 [scrollbar-width:none]',
    railButton: [
      'relative flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground outline-none',
      'transition-[background-color,color,scale] duration-150 hover:bg-accent hover:text-foreground active:scale-95',
      'focus-visible:ring-[3px] focus-visible:ring-ring/30 aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs',
      '[&_svg]:size-5',
    ],
    // The bar that marks the chosen filter, on the rail's edge beside it.
    railMark: 'absolute -end-2 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-info',
    railStatus: 'absolute end-1 top-1 flex size-2.5 items-center justify-center rounded-full ring-2 ring-muted',
    railSeparator: 'my-1 h-px w-6 shrink-0 bg-border',
    main: 'flex min-w-0 flex-1 flex-col',
    searchRow: 'p-2 pb-1',
    search: [
      'flex h-10 items-center gap-2 rounded-xl border bg-background px-3 text-sm',
      'transition-[border-color,box-shadow] duration-150 focus-within:border-info focus-within:ring-[3px] focus-within:ring-info/20 dark:bg-input/30',
      '[&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground',
    ],
    searchInput: 'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground/80',
    list: 'min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5 pt-1 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] scroll-py-1.5',
    groupLabel: 'flex items-center gap-2 px-2.5 pb-1 pt-3 text-xs font-medium text-muted-foreground first:pt-1.5 [&_svg]:size-3.5',
    item: [
      'group/model relative flex cursor-default select-none items-center gap-3 rounded-xl px-2.5 outline-none',
      'data-highlighted:bg-accent data-disabled:opacity-50',
      'scroll-my-1.5',
    ],
    itemIcon: 'flex size-4 shrink-0 items-center justify-center [&_svg]:size-4',
    itemBody: 'flex min-w-0 flex-1 flex-col',
    itemName: 'flex min-w-0 items-center gap-1.5 text-sm font-medium text-foreground',
    itemNameText: 'truncate',
    itemMeta: 'flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground [&_svg]:size-3.5',
    itemEnd: 'ms-auto flex shrink-0 items-center gap-2 text-xs text-muted-foreground tabular-nums',
    badge: 'inline-flex h-[1.125rem] shrink-0 items-center rounded-md bg-info/12 px-1.5 text-[0.6875rem] font-medium text-info',
    check: 'size-4 text-foreground',
    star: [
      'flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground/60',
      'transition-[color,scale] duration-150 ease-out hover:text-foreground active:scale-75 motion-reduce:active:scale-100',
      'data-on:text-warning [&_svg]:size-4',
    ],
    kbd: 'inline-flex h-5 min-w-5 items-center justify-center rounded-md border bg-muted/60 px-1 font-sans text-[0.6875rem] font-medium text-muted-foreground',
    empty: 'px-3 py-8 text-center text-sm text-muted-foreground',
    chips: 'flex gap-1.5 overflow-x-auto px-2 pb-2 [scrollbar-width:none]',
    chip: [
      'inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium text-muted-foreground outline-none',
      'transition-[background-color,color,border-color] duration-150 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/30',
      'aria-pressed:border-foreground/20 aria-pressed:bg-foreground aria-pressed:text-background [&_svg]:size-3.5',
    ],
    cardRow: 'grid grid-cols-2 gap-1.5',
    card: [
      'flex min-w-0 cursor-default select-none flex-col gap-2 rounded-xl border bg-background p-3 outline-none dark:bg-input/20',
      'transition-[border-color,background-color] duration-150 data-highlighted:border-foreground/25 data-highlighted:bg-accent',
      'data-selected:border-info data-selected:ring-1 data-selected:ring-info data-disabled:opacity-50',
    ],
    cardHead: 'flex items-center gap-2 [&_svg]:size-4',
    cardText: 'line-clamp-2 text-xs leading-4 text-muted-foreground',
    tags: 'mt-auto flex flex-wrap gap-1',
    tag: 'inline-flex h-5 items-center rounded-md bg-muted px-1.5 text-[0.6875rem] text-muted-foreground',
    tableHead: 'flex items-center gap-3 border-b px-4 pb-2 pt-1 text-[0.6875rem] font-medium uppercase tracking-wide text-muted-foreground',
    column: 'w-12 shrink-0 text-start @[30rem]:w-16',
    // Price is the column left out when the list is narrow.
    priceColumn: 'hidden w-16 shrink-0 text-start @[30rem]:block',
    meter: 'flex w-12 shrink-0 items-center gap-[2px] @[30rem]:w-16 @[30rem]:gap-[3px]',
    meterCell: 'h-2.5 flex-1 rounded-[2px] bg-muted-foreground/20 data-on:bg-foreground/80',
    price: 'w-16 shrink-0 font-medium tracking-wider',
    priceCell: 'hidden @[30rem]:block',
    pane: 'hidden w-64 shrink-0 flex-col gap-4 overflow-y-auto border-s bg-muted/30 p-4 [scrollbar-width:thin] @[34rem]:flex',
    paneIcon: 'flex size-10 items-center justify-center rounded-xl border bg-background [&_svg]:size-5',
    paneTitle: 'text-base font-semibold text-foreground',
    paneText: 'text-[0.8125rem] leading-5 text-muted-foreground',
    stats: 'flex flex-col gap-2.5 text-[0.8125rem]',
    stat: 'flex items-center justify-between gap-3',
    statLabel: 'text-muted-foreground',
    footer: 'mt-auto flex items-center gap-3 text-xs text-muted-foreground',
  },
  variants: {
    variant: {
      rail: { popup: 'min-h-[18rem] w-[25rem]', item: 'min-h-14 py-2' },
      list: { popup: 'w-[21rem]', item: 'h-9' },
      cards: {
        popup: 'w-[34rem]',
        list: 'flex flex-col gap-1.5 p-2 pt-0',
        // On a narrow card the badge drops under the name rather than splitting it.
        itemName: 'flex-wrap gap-y-1',
        itemNameText: 'overflow-visible whitespace-normal',
      },
      compare: { popup: 'w-[33rem]', item: 'h-11' },
      // A fixed height: the pane's text changes with the highlight, and a popup
      // that grew with it moved the rows under the pointer, which moved the
      // highlight again.
      detail: { popup: 'h-[24rem] w-[38rem]', item: 'h-9' },
    },
    appearance: {
      ghost: { trigger: 'text-muted-foreground hover:bg-accent hover:text-foreground data-popup-open:text-foreground' },
      outline: { trigger: 'border bg-background shadow-xs hover:bg-accent dark:bg-input/30' },
    },
  },
  defaultVariants: { variant: 'rail', appearance: 'ghost' },
});

/* -------------------------------------------------------------------------- */
/* Keys                                                                       */
/* -------------------------------------------------------------------------- */

function isApple() {
  return typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
}

interface Hotkey {
  key: string;
  mod: boolean;
  shift: boolean;
  alt: boolean;
}

function parseHotkey(text: string): Hotkey {
  const parts = text.toLowerCase().split('+').map((part) => part.trim());
  return {
    key: parts[parts.length - 1] ?? '',
    mod: parts.includes('mod') || parts.includes('meta') || parts.includes('cmd') || parts.includes('ctrl'),
    shift: parts.includes('shift'),
    alt: parts.includes('alt') || parts.includes('option'),
  };
}

/** Each key of a hotkey as it is written on a key cap, in the order a Mac writes them. */
function hotkeyCaps(hotkey: Hotkey): string[] {
  const apple = isApple();
  const caps: string[] = [];
  if (hotkey.alt) caps.push(apple ? '⌥' : 'Alt');
  if (hotkey.shift) caps.push(apple ? '⇧' : 'Shift');
  if (hotkey.mod) caps.push(apple ? '⌘' : 'Ctrl');
  caps.push(hotkey.key.length === 1 ? hotkey.key.toUpperCase() : hotkey.key);
  return caps;
}

const modOf = (event: { metaKey: boolean; ctrlKey: boolean }) => (isApple() ? event.metaKey : event.ctrlKey);

/**
 * Whether an event is the given key. Letters and digits are matched by where
 * they are on the keyboard, because with ⌥ held a Mac reports the character
 * the key types instead (⌥M is `µ`).
 */
function isKey(event: { key: string; code: string }, key: string) {
  if (/^[a-z]$/.test(key)) return event.code === `Key${key.toUpperCase()}`;
  if (/^[0-9]$/.test(key)) return event.code === `Digit${key}`;
  return event.key.toLowerCase() === key;
}

/** The number a row's shortcut is pressed with: ⌥1 on a Mac, Alt+1 elsewhere. ⌘1 and Ctrl+1 belong to the browser's tabs. */
const rowCap = (number: number) => (isApple() ? `⌥${number}` : `Alt+${number}`);

/* -------------------------------------------------------------------------- */
/* Icons                                                                      */
/* -------------------------------------------------------------------------- */

const STAR = 'M11.48 3.5a.56.56 0 0 1 1.04 0l2.13 5.11a.56.56 0 0 0 .48.35l5.52.44c.5.04.7.66.32.99l-4.2 3.6a.56.56 0 0 0-.18.56l1.28 5.39a.56.56 0 0 1-.84.61l-4.73-2.89a.56.56 0 0 0-.58 0l-4.73 2.89a.56.56 0 0 1-.84-.61l1.28-5.39a.56.56 0 0 0-.18-.56l-4.2-3.6a.56.56 0 0 1 .32-.99l5.52-.44a.56.56 0 0 0 .48-.35l2.13-5.11Z';

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round">
      <path d={STAR} />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Root                                                                       */
/* -------------------------------------------------------------------------- */

interface PickerContextValue {
  items: readonly ModelPickerItem[];
  providers: ReadonlyMap<string, ModelPickerProvider>;
  providerList: readonly ModelPickerProvider[];
  value: string | null;
  choose: (value: string) => void;
  favorites: ReadonlySet<string>;
  toggleFavorite: (value: string) => void;
  variant: ModelPickerVariant;
  hotkey: Hotkey | null;
  instant: boolean;
  open: boolean;
  label: string;
  efforts: readonly ModelPickerEffortLevel[] | null;
  effort: string | null;
  setEffort: (value: string) => void;
}

const PickerContext = createContext<PickerContextValue | null>(null);

function usePicker(part: string) {
  const picker = useContext(PickerContext);
  if (!picker) throw new Error(`${part} must be used inside <ModelPicker>.`);
  return picker;
}

export interface ModelPickerProps {
  /** The models to choose from, in the order they are listed. */
  items: readonly ModelPickerItem[];
  /** The providers the models come from, in the order the rail and the headings show them. */
  providers: readonly ModelPickerProvider[];
  /** The chosen model, when the caller holds it. */
  value?: string | null;
  /** The model chosen to begin with, when the caller does not hold it. */
  defaultValue?: string | null;
  /** Called with the model's `value` when another is chosen. */
  onValueChange?: (value: string) => void;
  /** The starred models, when the caller holds them. */
  favorites?: readonly string[];
  /** The models starred to begin with. */
  defaultFavorites?: readonly string[];
  /** Called with every starred model when one is starred or unstarred. */
  onFavoritesChange?: (favorites: string[]) => void;
  /** The layout of the list: `rail`, `list`, `cards`, `compare` or `detail`. Default `rail`. */
  variant?: ModelPickerVariant;
  /**
   * Keys that open it from anywhere on the page, such as `alt+m`. `mod` is ⌘ on a Mac and Ctrl elsewhere.
   * Avoid keys the browser keeps for itself, such as ⌘1 to ⌘9, ⌘T and ⌘⇧M, which a page never receives.
   */
  hotkey?: string;
  /** Whether the list is open, when the caller holds it. */
  open?: boolean;
  /** Whether the list is open to begin with. */
  defaultOpen?: boolean;
  /** Called when the list opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** What a screen reader calls the trigger and the list. Default `Model`. */
  label?: string;
  /**
   * The effort levels to offer, lowest first. With them, `ModelPicker.Effort`
   * shows a control for them and the trigger names the chosen level.
   */
  efforts?: readonly ModelPickerEffortLevel[];
  /** The chosen effort level's `value`, when the caller holds it. */
  effort?: string | null;
  /** The level chosen to begin with, when the caller does not hold it. Default the middle one. */
  defaultEffort?: string | null;
  /** Called with the level's `value` when another is chosen. */
  onEffortChange?: (effort: string) => void;
  children?: ReactNode;
}

/** Holds the models, the chosen one and the starred ones. */
function ModelPickerRoot({
  items,
  providers,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  favorites: favoritesProp,
  defaultFavorites = [],
  onFavoritesChange,
  variant = 'rail',
  hotkey: hotkeyText,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  label = 'Model',
  efforts,
  effort: effortProp,
  defaultEffort,
  onEffortChange,
  children,
}: ModelPickerProps) {
  const [ownEffort, setOwnEffort] = useState<string | null>(
    defaultEffort !== undefined ? defaultEffort : (efforts?.[Math.floor((efforts.length - 1) / 2)]?.value ?? null)
  );
  const effort = effortProp !== undefined ? effortProp : ownEffort;
  const setEffort = useCallback(
    (next: string) => {
      if (effortProp === undefined) setOwnEffort(next);
      onEffortChange?.(next);
    },
    [effortProp, onEffortChange]
  );
  const [ownValue, setOwnValue] = useState<string | null>(defaultValue);
  const [ownFavorites, setOwnFavorites] = useState<readonly string[]>(defaultFavorites);
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const [instant, setInstant] = useState(false);
  const value = valueProp !== undefined ? valueProp : ownValue;
  const favoriteList = favoritesProp ?? ownFavorites;
  const open = openProp ?? ownOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOwnOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange]
  );

  const hotkey = useMemo(() => (hotkeyText ? parseHotkey(hotkeyText) : null), [hotkeyText]);

  useEffect(() => {
    if (!hotkey) return;
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (!isKey(event, hotkey!.key)) return;
      if (hotkey!.mod !== modOf(event) || hotkey!.shift !== event.shiftKey || hotkey!.alt !== event.altKey) return;
      event.preventDefault();
      // Opened from the keyboard: no growing in.
      setInstant(true);
      setOpen(!open);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hotkey, open, setOpen]);

  const context = useMemo<PickerContextValue>(() => {
    const favorites = new Set(favoriteList);
    return {
      items,
      providers: new Map(providers.map((provider) => [provider.value, provider])),
      providerList: providers,
      value,
      choose(next) {
        if (valueProp === undefined) setOwnValue(next);
        onValueChange?.(next);
        setOpen(false);
      },
      favorites,
      toggleFavorite(model) {
        const next = favorites.has(model) ? favoriteList.filter((entry) => entry !== model) : [...favoriteList, model];
        if (favoritesProp === undefined) setOwnFavorites(next);
        onFavoritesChange?.(next);
      },
      variant,
      hotkey,
      instant,
      open,
      label,
      efforts: efforts ?? null,
      effort,
      setEffort,
    };
  }, [items, providers, value, valueProp, onValueChange, setOpen, favoriteList, favoritesProp, onFavoritesChange, variant, hotkey, instant, open, label, efforts, effort, setEffort]);

  return (
    <PickerContext.Provider value={context}>
      <Popover.Root
        open={open}
        onOpenChange={(next) => {
          setInstant(false);
          setOpen(next);
        }}
      >
        {children}
      </Popover.Root>
    </PickerContext.Provider>
  );
}
ModelPickerRoot.displayName = 'ModelPicker';

/* -------------------------------------------------------------------------- */
/* Trigger                                                                    */
/* -------------------------------------------------------------------------- */

export interface ModelPickerTriggerProps extends Omit<Popover.Trigger.Props, 'children'> {
  /** `ghost` has no box until hovered, for a composer's footer. `outline` has an edge, for a toolbar. Default `ghost`. */
  appearance?: 'ghost' | 'outline';
  /** What it says before a model is chosen. Default `Choose a model`. */
  placeholder?: ReactNode;
  /** Names the chosen effort level after the model, for a picker whose `ModelPicker.Effort` is in its footer. Default `false`. */
  showEffort?: boolean;
  className?: string;
}

/** The button that opens the list, showing the chosen model's icon and name. */
function ModelPickerTrigger({
  appearance,
  placeholder = 'Choose a model',
  showEffort = false,
  className,
  ...props
}: ModelPickerTriggerProps) {
  const picker = usePicker('ModelPicker.Trigger');
  const slots = pickerVariants({ appearance });
  const chosen = picker.items.find((item) => item.value === picker.value);
  const icon = chosen ? (chosen.icon ?? picker.providers.get(chosen.provider)?.icon) : null;
  const efforts = showEffort && chosen?.supportsEffort !== false ? (picker.efforts ?? []) : [];
  const levelIndex = efforts.findIndex((entry) => entry.value === picker.effort);
  const level = efforts[levelIndex]?.label;
  const button = (
    <Popover.Trigger
      data-slot="model-picker-trigger"
      aria-label={`${picker.label}: ${chosen?.label ?? 'none chosen'}${level ? `, ${level} effort` : ''}`}
      className={slots.trigger({ className })}
      {...props}
    >
      {icon ? (
        <span aria-hidden="true" className={slots.triggerIcon()}>
          {icon}
        </span>
      ) : null}
      <span className={slots.triggerLabel()}>{chosen?.label ?? placeholder}</span>
      {level ? (
        <span className={slots.triggerEffort()} style={{ color: effortInk(effortTone(levelIndex, efforts.length)) }}>
          {level}
        </span>
      ) : null}
      <ChevronIcon className={slots.chevron()} />
    </Popover.Trigger>
  );
  if (!picker.hotkey) return button;
  // With a hotkey, the trigger's tooltip says what it is.
  return (
    <Tooltip.Provider>
      <Tooltip>
        <Tooltip.Trigger render={button} />
        <Tooltip.Content variant="shortcut">
          Switch model
          <Tooltip.Shortcut keys={hotkeyCaps(picker.hotkey)} />
        </Tooltip.Content>
      </Tooltip>
    </Tooltip.Provider>
  );
}
ModelPickerTrigger.displayName = 'ModelPicker.Trigger';

/* -------------------------------------------------------------------------- */
/* Content                                                                    */
/* -------------------------------------------------------------------------- */

type Filter = 'favorites' | 'all' | string;

interface Group {
  value: string;
  label: string;
  icon?: ReactNode;
  items: ModelPickerItem[];
}

function matches(item: ModelPickerItem, provider: ModelPickerProvider | undefined, query: string) {
  const text = `${item.label} ${provider?.label ?? ''} ${item.description ?? ''} ${(item.tags ?? []).join(' ')}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word));
}

function chunk<T>(list: readonly T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let index = 0; index < list.length; index += size) rows.push(list.slice(index, index + size));
  return rows;
}

const compactTokens = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

/* -------------------------------------------------------------------------- */
/* Rows                                                                       */
/* -------------------------------------------------------------------------- */

interface RowContextValue {
  picker: PickerContextValue;
  slots: ReturnType<typeof pickerVariants>;
  ordered: readonly ModelPickerItem[];
  /** The model whose figures are open. */
  usageOf: string | null;
  setUsageOf: (value: string | null) => void;
  /** The search field, which focus goes back to from a row's figures. */
  input: { current: HTMLInputElement | null };
}

/** What every row needs from the list it is in, so the rows can live at module scope and keep their state. */
const RowContext = createContext<RowContextValue | null>(null);

function useRow() {
  return useContext(RowContext)!;
}

const iconOf = (picker: PickerContextValue, item: ModelPickerItem) => item.icon ?? picker.providers.get(item.provider)?.icon;

function Star({ item }: { item: ModelPickerItem }) {
  const { picker, slots } = useRow();
  const on = picker.favorites.has(item.value);
  return (
    // Pressed with a pointer only; ⌥S stars the highlighted row from the
    // keyboard, since a button inside an option cannot be reached by Tab.
    <span
      aria-hidden="true"
      data-on={on ? '' : undefined}
      className={slots.star()}
      onPointerDown={(event) => event.preventDefault()}
      onClick={(event: MouseEvent) => {
        event.stopPropagation();
        event.preventDefault();
        picker.toggleFavorite(item.value);
      }}
    >
      <StarIcon filled={on} />
    </span>
  );
}

/**
 * How much of a model is used, and the figures behind it. Like the star, it is
 * pressed with a pointer, and ⌥U opens it for the highlighted row.
 */
function ItemUsage({ item, usage }: { item: ModelPickerItem; usage: ModelPickerItemUsage }) {
  const { slots, usageOf, setUsageOf, input } = useRow();
  const stop = (event: { stopPropagation(): void }) => event.stopPropagation();
  return (
    // The figures are in a layer elsewhere on the page but still inside this
    // row as far as events go, so nothing pressed in them reaches the row.
    <span
      className={slots.itemUsage()}
      onClick={stop}
      onPointerDown={stop}
      onPointerUp={stop}
      onMouseDown={stop}
      onMouseUp={stop}
      onMouseMove={stop}
      onKeyDown={stop}
    >
      <Usage
        limit={usage.limit}
        value={usage.value}
        segments={usage.segments}
        state={usage.state}
        label={`${item.label} usage`}
        open={usageOf === item.value}
        onOpenChange={(open) => setUsageOf(open ? item.value : null)}
      >
        <Usage.Trigger render={<span />} nativeButton={false} tabIndex={-1} />
        <Usage.Content side="right" align="center" sideOffset={14} finalFocus={input}>
          <Usage.Summary label={usage.label ?? item.label} unit={usage.unit} />
          {usage.segments?.length ? <Usage.Breakdown /> : null}
          {usage.note != null ? <Usage.Footer>{usage.note}</Usage.Footer> : null}
        </Usage.Content>
      </Usage>
    </span>
  );
}

function End({ item, showNumber = true }: { item: ModelPickerItem; showNumber?: boolean }) {
  const { picker, slots, ordered } = useRow();
  const index = ordered.indexOf(item);
  const number = index >= 0 && index < 9 ? index + 1 : null;
  return (
    <span className={slots.itemEnd()}>
      {item.value === picker.value ? <CheckIcon className={slots.check()} /> : null}
      {item.usage && picker.variant === 'rail' ? (
        <ItemUsage item={item} usage={item.usage} />
      ) : showNumber && number ? (
        <kbd className={slots.kbd()}>{rowCap(number)}</kbd>
      ) : null}
    </span>
  );
}

function Name({ item }: { item: ModelPickerItem }) {
  const { slots } = useRow();
  return (
    <span className={slots.itemName()}>
      <span className={slots.itemNameText()}>{item.label}</span>
      {item.badge ? <span className={slots.badge()}>{item.badge}</span> : null}
    </span>
  );
}

function Meta({ item }: { item: ModelPickerItem }) {
  const { picker, slots } = useRow();
  const provider = picker.providers.get(item.provider);
  if (item.note) {
    return (
      <span className={slots.itemMeta()}>
        {item.disabled ? <ClockIcon /> : null}
        <span className="truncate">{item.note}</span>
      </span>
    );
  }
  return (
    <span className={slots.itemMeta()}>
      {provider?.icon ? (
        <span aria-hidden="true" className="flex [&_svg]:size-3.5">
          {provider.icon}
        </span>
      ) : null}
      <span className="truncate">{provider?.label}</span>
    </span>
  );
}

function Meter({ value = 0, max = 5, label }: { value?: number; max?: number; label: string }) {
  const { slots } = useRow();
  return (
    <span role="img" aria-label={`${label} ${value} of ${max}`} className={slots.meter()}>
      {Array.from({ length: max }, (_, index) => (
        <span key={index} data-on={index < value ? '' : undefined} className={slots.meterCell()} />
      ))}
    </span>
  );
}

function Price({ value = 0 }: { value?: number }) {
  const { slots } = useRow();
  return (
    <span role="img" aria-label={`Price ${value} of 4`} className={slots.price()}>
      {Array.from({ length: 4 }, (_, index) => (
        <span key={index} className={index < value ? 'text-foreground' : 'text-muted-foreground/35'}>
          $
        </span>
      ))}
    </span>
  );
}

function ItemFrame({ item, children }: { item: ModelPickerItem; children: ReactNode }) {
  const { picker, slots } = useRow();
  return (
    <Autocomplete.Item
      value={item}
      disabled={item.disabled}
      data-slot="model-picker-item"
      data-selected={item.value === picker.value ? '' : undefined}
      className={slots.item()}
      onClick={() => picker.choose(item.value)}
    >
      {children}
    </Autocomplete.Item>
  );
}

function Row({ item }: { item: ModelPickerItem }) {
  const { picker, slots } = useRow();
  const { variant } = picker;
  const icon = iconOf(picker, item);
  if (variant === 'rail') {
    return (
      <ItemFrame item={item}>
        <Star item={item} />
        <span className={slots.itemBody()}>
          <Name item={item} />
          <Meta item={item} />
        </span>
        <End item={item} />
      </ItemFrame>
    );
  }
  if (variant === 'compare') {
    return (
      <ItemFrame item={item}>
        <span aria-hidden="true" className={slots.itemIcon()}>
          {icon}
        </span>
        <span className={slots.itemBody()}>
          <Name item={item} />
        </span>
        <Meter value={item.speed} label="Speed" />
        <Meter value={item.intelligence} label="Intelligence" />
        <span className={slots.priceCell()}>
          <Price value={item.price} />
        </span>
        <span className="flex w-4 justify-end">
          {item.value === picker.value ? <CheckIcon className={slots.check()} /> : null}
        </span>
      </ItemFrame>
    );
  }
  // list and detail: one line.
  return (
    <ItemFrame item={item}>
      <span aria-hidden="true" className={slots.itemIcon()}>
        {icon}
      </span>
      <span className={slots.itemBody()}>
        <Name item={item} />
      </span>
      {variant === 'list' && item.contextWindow ? (
        <span className="text-xs text-muted-foreground tabular-nums">{compactTokens.format(item.contextWindow)}</span>
      ) : null}
      <End item={item} showNumber={variant === 'list'} />
    </ItemFrame>
  );
}

function Card({ item }: { item: ModelPickerItem }) {
  const { picker, slots } = useRow();
  return (
    <Autocomplete.Item
      value={item}
      disabled={item.disabled}
      data-slot="model-picker-item"
      data-selected={item.value === picker.value ? '' : undefined}
      className={slots.card()}
      onClick={() => picker.choose(item.value)}
    >
      <span className={slots.cardHead()}>
        <span aria-hidden="true" className="flex">
          {iconOf(picker, item)}
        </span>
        <Name item={item} />
        <span className="ms-auto flex items-center gap-1">
          {item.value === picker.value ? <CheckIcon className={slots.check()} /> : null}
          <Star item={item} />
        </span>
      </span>
      {item.note || item.description ? <span className={slots.cardText()}>{item.note ?? item.description}</span> : null}
      {item.tags?.length ? <Tags tags={item.tags} /> : null}
    </Autocomplete.Item>
  );
}

function Tags({ tags }: { tags: readonly string[] }) {
  const { slots } = useRow();
  return (
    <span className={slots.tags()}>
      {tags.map((tag) => (
        <span key={tag} className={slots.tag()}>
          {tag}
        </span>
      ))}
    </span>
  );
}

/** The pane beside the `detail` list: the highlighted model, or the chosen one. */
function Pane({ item }: { item: ModelPickerItem }) {
  const { picker, slots } = useRow();
  return (
    <aside className={slots.pane()}>
      <span aria-hidden="true" className={slots.paneIcon()}>
        {iconOf(picker, item)}
      </span>
      <div className="flex flex-col gap-1">
        <span className={slots.paneTitle()}>{item.label}</span>
        <span className={slots.paneText()}>{item.note ?? item.description ?? picker.providers.get(item.provider)?.label}</span>
      </div>
      <div className={slots.stats()}>
        {item.contextWindow ? (
          <div className={slots.stat()}>
            <span className={slots.statLabel()}>Context</span>
            <span className="tabular-nums">{compactTokens.format(item.contextWindow)} tokens</span>
          </div>
        ) : null}
        {item.speed ? (
          <div className={slots.stat()}>
            <span className={slots.statLabel()}>Speed</span>
            <Meter value={item.speed} label="Speed" />
          </div>
        ) : null}
        {item.intelligence ? (
          <div className={slots.stat()}>
            <span className={slots.statLabel()}>Intelligence</span>
            <Meter value={item.intelligence} label="Intelligence" />
          </div>
        ) : null}
        {item.price ? (
          <div className={slots.stat()}>
            <span className={slots.statLabel()}>Price</span>
            <Price value={item.price} />
          </div>
        ) : null}
      </div>
      {item.tags?.length ? <Tags tags={item.tags} /> : null}
      <div className={slots.footer()}>
        <kbd className={slots.kbd()}>↵</kbd>
        {item.value === picker.value ? 'In use' : 'Use this model'}
      </div>
    </aside>
  );
}

export interface ModelPickerContentProps extends Omit<Popover.Popup.Props, 'children'> {
  /** Which side of the trigger it opens on. Default `bottom`. */
  side?: Popover.Positioner.Props['side'];
  /** How it lines up with the trigger along that side. Default `start`. */
  align?: Popover.Positioner.Props['align'];
  /** The gap between the trigger and the list, in pixels. Default `8`. */
  sideOffset?: number;
  /** What the search field says while empty. Default `Search models…`. */
  placeholder?: string;
  /** What the list says when nothing matches. Default `No models match`. */
  emptyText?: ReactNode;
  /** Where in the document it is put. Default `document.body`. */
  container?: Popover.Portal.Props['container'];
  /** A `ModelPicker.Footer`, or anything else to set under the list, across its whole width. */
  children?: ReactNode;
  className?: string;
}

/** The list, in the layout the root's `variant` names. */
function ModelPickerContent({
  side = 'bottom',
  align = 'start',
  sideOffset = 8,
  placeholder = 'Search models…',
  emptyText = 'No models match',
  container,
  className,
  children,
  ...props
}: ModelPickerContentProps) {
  const picker = usePicker('ModelPicker.Content');
  const { variant } = picker;
  const slots = useMemo(() => pickerVariants({ variant }), [variant]);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const firstFilter = (): Filter =>
    variant === 'rail' ? (picker.favorites.size > 0 ? 'favorites' : (picker.providerList[0]?.value ?? 'all')) : 'all';
  const [filter, setFilter] = useState<Filter>(firstFilter);
  const [highlighted, setHighlighted] = useState<ModelPickerItem | undefined>(undefined);
  const [usageOf, setUsageOf] = useState<string | null>(null);

  // Each opening starts afresh: no search left over from the last one.
  useEffect(() => {
    if (!picker.open) return;
    setQuery('');
    setFilter(firstFilter());
    setHighlighted(undefined);
    setUsageOf(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picker.open]);

  // Searching looks through every model, whatever the filter.
  const visible = useMemo(() => {
    if (query.trim()) return picker.items.filter((item) => matches(item, picker.providers.get(item.provider), query));
    if (filter === 'favorites') return picker.items.filter((item) => picker.favorites.has(item.value));
    if (filter === 'all') return [...picker.items];
    return picker.items.filter((item) => item.provider === filter);
    // The favourites are read when the filter changes, not as they are starred,
    // so starring a row does not pull it out from under the pointer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, filter, picker.items, picker.providers]);

  const groups = useMemo<Group[]>(() => {
    if (variant !== 'list') return [];
    const result: Group[] = [];
    const starred = query.trim() ? [] : visible.filter((item) => picker.favorites.has(item.value));
    if (starred.length > 0) result.push({ value: 'favorites', label: 'Starred', icon: <StarIcon filled />, items: starred });
    for (const provider of picker.providerList) {
      const own = visible.filter((item) => item.provider === provider.value && !starred.includes(item));
      if (own.length > 0) result.push({ value: provider.value, label: provider.label, icon: provider.icon, items: own });
    }
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, visible, query, picker.providerList]);

  // The order the rows are shown in, which ⌘1 to ⌘9 count along.
  const ordered = useMemo(() => (variant === 'list' ? groups.flatMap((group) => group.items) : visible), [variant, groups, visible]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // A menu or the figures opened from here sit elsewhere on the page, and their keys are their own.
    if (!event.currentTarget.contains(event.target as Node)) return;
    const digit = /^Digit([1-9])$/.exec(event.code);
    if (digit && event.altKey && !event.shiftKey && !event.metaKey && !event.ctrlKey) {
      const item = ordered[Number(digit[1]) - 1];
      event.preventDefault();
      if (item && !item.disabled) picker.choose(item.value);
      return;
    }
    if (event.altKey && !event.metaKey && !event.ctrlKey && isKey(event, 's') && highlighted) {
      event.preventDefault();
      picker.toggleFavorite(highlighted.value);
      return;
    }
    if (event.altKey && !event.metaKey && !event.ctrlKey && isKey(event, 'u') && highlighted?.usage && variant === 'rail') {
      event.preventDefault();
      setUsageOf(usageOf === highlighted.value ? null : highlighted.value);
    }
  }

  const list =
    variant === 'list' ? (
      <Autocomplete.List className={slots.list()}>
        {(group: Group) => (
          <Autocomplete.Group key={group.value} items={group.items}>
            <Autocomplete.GroupLabel className={slots.groupLabel()}>
              <span aria-hidden="true" className="flex">
                {group.icon}
              </span>
              {group.label}
            </Autocomplete.GroupLabel>
            <Autocomplete.Collection>{(item: ModelPickerItem) => <Row key={item.value} item={item} />}</Autocomplete.Collection>
          </Autocomplete.Group>
        )}
      </Autocomplete.List>
    ) : variant === 'cards' ? (
      <Autocomplete.List className={slots.list()}>
        {chunk(visible, 2).map((row, index) => (
          <Autocomplete.Row key={index} className={slots.cardRow()}>
            {row.map((item) => (
              <Card key={item.value} item={item} />
            ))}
          </Autocomplete.Row>
        ))}
      </Autocomplete.List>
    ) : (
      <Autocomplete.List className={slots.list()}>{(item: ModelPickerItem) => <Row key={item.value} item={item} />}</Autocomplete.List>
    );

  const source = (variant === 'list' ? groups : visible) as unknown as ModelPickerItem[];
  // Held steady across highlight changes, so moving the pointer re-renders the pane and not every row.
  const rowContext = useMemo(() => ({ picker, slots, ordered, usageOf, setUsageOf, input }), [picker, slots, ordered, usageOf]);
  const shown = highlighted ?? picker.items.find((item) => item.value === picker.value);

  return (
    <Popover.Portal container={container}>
      <Popover.Positioner side={side} align={align} sideOffset={sideOffset} collisionPadding={8} className={slots.positioner()}>
        <Popover.Popup
          data-slot="model-picker-content"
          data-variant={variant}
          data-instant={picker.instant ? '' : undefined}
          aria-label={`Choose a ${picker.label.toLowerCase()}`}
          initialFocus={input}
          className={slots.popup({ className })}
          onKeyDown={onKeyDown}
          {...props}
        >
          <Autocomplete.Root
            inline
            open
            // Grouped for `list`, flat for the rest; the two shapes are one prop.
            items={source}
            filteredItems={source}
            grid={variant === 'cards'}
            filter={null}
            itemToStringValue={(item: ModelPickerItem) => item.label}
            value={query}
            onValueChange={(next, details) => {
              if (details.reason !== 'item-press') setQuery(next);
            }}
            onItemHighlighted={(item) => setHighlighted(item as ModelPickerItem | undefined)}
            autoHighlight="always"
            keepHighlight
          >
            <RowContext.Provider value={rowContext}>
            <div className={slots.body()}>
            {variant === 'rail' ? (
              <div role="toolbar" aria-orientation="vertical" aria-label="Filter by provider" className={slots.rail()}>
                <Tooltip.Provider>
                  <RailButton label="Starred" on={filter === 'favorites' && !query} onPress={() => setFilter('favorites')}>
                    <StarIcon filled />
                  </RailButton>
                  <span aria-hidden="true" className={slots.railSeparator()} />
                  {picker.providerList.map((provider) => (
                    <RailButton
                      key={provider.value}
                      label={provider.label}
                      status={provider.status}
                      on={filter === provider.value && !query}
                      onPress={() => setFilter(provider.value)}
                    >
                      {provider.icon}
                    </RailButton>
                  ))}
                </Tooltip.Provider>
              </div>
            ) : null}

            <div className={slots.main()}>
              <div className={slots.searchRow()}>
                <Autocomplete.InputGroup className={slots.search()}>
                  <SearchIcon />
                  <Autocomplete.Input
                    ref={input}
                    aria-label={`Search ${picker.label.toLowerCase()}s`}
                    placeholder={placeholder}
                    className={slots.searchInput()}
                  />
                </Autocomplete.InputGroup>
              </div>
              {variant === 'cards' ? (
                <div role="toolbar" aria-label="Filter by provider" className={slots.chips()}>
                  {[{ value: 'all', label: 'All', icon: null as ReactNode }, ...picker.providerList].map((provider) => (
                    <button
                      key={provider.value}
                      type="button"
                      aria-pressed={filter === provider.value && !query}
                      className={slots.chip()}
                      onClick={() => setFilter(provider.value)}
                    >
                      {provider.icon ? <span aria-hidden="true" className="flex">{provider.icon}</span> : null}
                      {provider.label}
                    </button>
                  ))}
                </div>
              ) : null}
              {variant === 'compare' ? (
                <div aria-hidden="true" className={slots.tableHead()}>
                  <span className="flex-1">Model</span>
                  <span className={slots.column()}>Speed</span>
                  <span className={slots.column()}>Smarts</span>
                  <span className={slots.priceColumn()}>Price</span>
                  <span className="w-4" />
                </div>
              ) : null}
              {/* Always in the tree, so the padding goes on what it holds while the list is empty. */}
              <Autocomplete.Empty>
                <div className={slots.empty()}>{emptyText}</div>
              </Autocomplete.Empty>
              {list}
            </div>

            {variant === 'detail' && shown ? <Pane item={shown} /> : null}
            </div>
            {children}
            </RowContext.Provider>
          </Autocomplete.Root>
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
ModelPickerContent.displayName = 'ModelPicker.Content';

export interface ModelPickerFooterProps extends ComponentProps<'div'> {}

/**
 * A band across the foot of the list, in a colour of its own, for what goes
 * with the choice: a `ModelPicker.Effort` at its start, a `Usage` at its end.
 */
function ModelPickerFooter({ className, ...props }: ModelPickerFooterProps) {
  return <div data-slot="model-picker-footer" className={pickerVariants().footBand({ className })} {...props} />;
}
ModelPickerFooter.displayName = 'ModelPicker.Footer';

function RailButton({
  label,
  status,
  on,
  onPress,
  children,
}: {
  label: string;
  status?: ModelPickerProvider['status'];
  on: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  const slots = pickerVariants();
  return (
    <Tooltip>
      <Tooltip.Trigger
        render={<button type="button" aria-pressed={on} aria-label={label} className={slots.railButton()} onClick={onPress} />}
      >
        {children}
        {on ? <span aria-hidden="true" className={slots.railMark()} /> : null}
        {status === 'new' ? <span aria-hidden="true" className={slots.railStatus({ className: 'bg-info' })} /> : null}
        {status === 'limited' ? (
          <span aria-hidden="true" className={slots.railStatus({ className: 'bg-muted text-muted-foreground [&_svg]:size-2.5' })}>
            <ClockIcon />
          </span>
        ) : null}
      </Tooltip.Trigger>
      <Tooltip.Content side="right">
        {label}
        {status === 'new' ? ' · New' : status === 'limited' ? ' · Rate-limited' : ''}
      </Tooltip.Content>
    </Tooltip>
  );
}

/* -------------------------------------------------------------------------- */
/* Effort                                                                     */
/* -------------------------------------------------------------------------- */

export interface ModelPickerEffortProps {
  /** What the menu's heading says. Default `Effort`. */
  label?: ReactNode;
  /** What the trigger says when the chosen model takes no effort level. Default `Fixed`. */
  unsupportedText?: ReactNode;
  /** Which side of the trigger the menu opens on. Default `top`. */
  side?: Menu.Positioner.Props['side'];
  /** How the menu lines up with the trigger. Default `start`. */
  align?: Menu.Positioner.Props['align'];
  className?: string;
}

const EFFORT_ORANGE = 'color-mix(in oklab, var(--warning), var(--destructive))';

/** The colour of each level, by how many there are, so that every step up changes it. */
const EFFORT_TONES: readonly (readonly string[])[] = [
  ['var(--info)'],
  ['var(--info)', 'var(--destructive)'],
  ['var(--info)', 'var(--warning)', 'var(--destructive)'],
  ['var(--success)', 'var(--info)', 'var(--warning)', 'var(--destructive)'],
  ['var(--success)', 'var(--info)', 'var(--warning)', EFFORT_ORANGE, 'var(--destructive)'],
  [
    'var(--success)',
    'color-mix(in oklab, var(--success), var(--info))',
    'var(--info)',
    'var(--warning)',
    EFFORT_ORANGE,
    'var(--destructive)',
  ],
];

function effortTone(index: number, count: number) {
  const tones = EFFORT_TONES[Math.min(Math.max(1, count), EFFORT_TONES.length) - 1]!;
  // Past six levels, neighbours share a colour; the ends keep theirs.
  const at = count <= tones.length ? index : Math.round((index / Math.max(1, count - 1)) * (tones.length - 1));
  return tones[Math.min(tones.length - 1, Math.max(0, at))]!;
}

/** The same colour as words are written in: towards the text's own, so it reads on either theme. */
const effortInk = (tone: string) => `color-mix(in oklab, ${tone}, var(--foreground) 38%)`;

/**
 * A ring of one arc per level, lit up to the chosen one, with a dot at its
 * centre that grows with it: the same reading a usage indicator gives,
 * turned to how hard the model works rather than how full it is.
 */
function EffortRing({ index, count, muted = false, size = 20 }: { index: number; count: number; muted?: boolean; size?: number }) {
  const radius = 9.25;
  const circumference = 2 * Math.PI * radius;
  const gap = count > 1 ? 2.4 : 0;
  const share = circumference / Math.max(1, count);
  const tone = muted ? 'var(--muted-foreground)' : effortTone(index, count);
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" overflow="visible">
      {Array.from({ length: count }, (_, position) => (
        <circle
          key={position}
          cx="12"
          cy="12"
          r={radius}
          stroke={position <= index && !muted ? tone : 'color-mix(in oklab, var(--muted-foreground) 22%, transparent)'}
          strokeWidth="3"
          strokeDasharray={`${share - gap} ${circumference}`}
          strokeDashoffset={-position * share}
          transform="rotate(-90 12 12)"
          style={{ transition: 'stroke 300ms ease' }}
        />
      ))}
      <circle
        cx="12"
        cy="12"
        r={2.5 + (3 * (index + 1)) / Math.max(1, count)}
        fill={tone}
        style={{ transition: 'r 300ms cubic-bezier(0.23,1,0.32,1), fill 300ms ease' }}
      />
    </svg>
  );
}

/**
 * How hard the chosen model works: a ring lit up to the level, with its name,
 * that opens a menu of the levels. Put it in `ModelPicker.Footer`, with
 * `efforts` on the root.
 */
function ModelPickerEffort({
  label = 'Effort',
  unsupportedText = 'Fixed',
  side = 'top',
  align = 'start',
  className,
}: ModelPickerEffortProps) {
  const picker = usePicker('ModelPicker.Effort');
  const slots = pickerVariants();
  const levels = picker.efforts;
  if (!levels || levels.length === 0) return null;
  const chosen = picker.items.find((item) => item.value === picker.value);
  const disabled = chosen?.supportsEffort === false;
  const index = Math.max(
    0,
    levels.findIndex((level) => level.value === picker.effort)
  );
  const current = levels[index]!;

  return (
    <Menu.Root>
      <Menu.Trigger
        data-slot="model-picker-effort"
        disabled={disabled}
        aria-label={disabled ? `${typeof label === 'string' ? label : 'Effort'}: fixed for this model` : `${typeof label === 'string' ? label : 'Effort'}: ${current.label}`}
        className={slots.effortTrigger({ className })}
      >
        <EffortRing index={index} count={levels.length} muted={disabled} />
        <span
          className="transition-colors duration-300"
          style={disabled ? undefined : { color: effortInk(effortTone(index, levels.length)) }}
        >
          {disabled ? unsupportedText : current.label}
        </span>
        {disabled ? null : <ChevronIcon className={slots.chevron({ className: 'group-data-popup-open/effort:rotate-180' })} />}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side={side} align={align} sideOffset={8} className={slots.effortPositioner()}>
          <Menu.Popup className={slots.effortPopup()}>
            <div className={slots.effortHeading()}>
              {label}
              {chosen ? <span className="font-normal">{chosen.label}</span> : null}
            </div>
            <Menu.RadioGroup value={current.value} onValueChange={(value) => picker.setEffort(String(value))}>
              {levels.map((level, position) => (
                <Menu.RadioItem key={level.value} value={level.value} closeOnClick className={slots.effortItem()}>
                  <EffortRing index={position} count={levels.length} />
                  <span className={slots.effortItemText()}>
                    <span className={slots.effortItemName()}>{level.label}</span>
                    {level.description ? <span className={slots.effortItemHint()}>{level.description}</span> : null}
                  </span>
                  <Menu.RadioItemIndicator className="flex">
                    <CheckIcon className={slots.effortCheck()} />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
ModelPickerEffort.displayName = 'ModelPicker.Effort';

export const ModelPicker = Object.assign(ModelPickerRoot, {
  Trigger: ModelPickerTrigger,
  Content: ModelPickerContent,
  Footer: ModelPickerFooter,
  Effort: ModelPickerEffort,
});

export { ModelPickerTrigger, ModelPickerContent, ModelPickerFooter, ModelPickerEffort };

export default ModelPicker;
