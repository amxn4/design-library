'use client';

import { Tooltip as TooltipPrimitive } from 'radix-ui';
import { type ComponentProps, createContext, use } from 'react';
import { InTooltipTrigger } from '@/lib/goop/meadow/name-tip';
import { cn } from '@/lib/goop/meadow/utils';

const DELAY = 400;

/** The window after a tooltip hides in which the next one under the same provider shows at once, in ms. */
const SKIP_WINDOW = 300;

/** Whether a provider is above: a tooltip with none brings its own. */
const Provided = createContext(false);

const LOOK = [
  'rounded-lg bg-foreground/80 dark:bg-dot/70 backdrop-blur-sm shadow-md inset-ring inset-ring-tint-on-fill',
  'font-sans text-xs leading-none font-medium text-accent dark:text-foreground',
  'cursor-default select-none pointer-events-none',
  // a key cap on the label: its white tint (the inner edge's) and the label's own ink
  '[&_[data-slot=shortcut-key]]:bg-tint-on-fill [&_[data-slot=shortcut-key]]:text-current',
].join(' ');

/** The row the words sit in: 7 px above and below, 8 px each side, one line while the window leaves it room. */
const ROW = 'flex items-center gap-2 px-2 py-1.75 wrap-break-word';

/** A panel a part places itself (a chart's) fades in on the theme's enter timing as it mounts. */
const PANEL = `${LOOK} transition-opacity motion-enter starting:opacity-0`;

const CONTENT = ['z-50 outline-none', LOOK, 'max-w-(--radix-tooltip-content-available-width)'].join(' ');

/**
 * Shares the delay before a tooltip shows, and the window in which the next one shows at once, among the tooltips
 * inside it. Optional: a tooltip with no provider above it brings its own. Wrap a toolbar (or the app) in one, so moving
 * along a row of icon buttons shows each next tooltip at once.
 */
export function TooltipProvider({
  delayDuration = DELAY,
  skipDelayDuration = SKIP_WINDOW,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <Provided value={true}>
      <TooltipPrimitive.Provider delayDuration={delayDuration} skipDelayDuration={skipDelayDuration} {...props} />
    </Provided>
  );
}

/** The props `TooltipProvider` takes, by name. */
export type TooltipProviderProps = ComponentProps<typeof TooltipProvider>;

/**
 * A short label shown on hover or focus that names an icon button or explains a control; for a panel with controls in
 * it use Popover.
 * The tooltip's root: shows after the pointer rests on its trigger for the delay (400 ms), at once on a keyboard focus,
 * and hides on a press, a blur or Escape, or once the pointer has left its trigger and the label. `open` /
 * `defaultOpen` / `onOpenChange` as Radix's.
 */
export function Tooltip({ defaultOpen = false, ...props }: ComponentProps<typeof TooltipPrimitive.Root>) {
  const provided = use(Provided);
  const root = <TooltipPrimitive.Root defaultOpen={defaultOpen} {...props} />;
  if (provided) return root;
  return (
    <TooltipPrimitive.Provider delayDuration={DELAY} skipDelayDuration={SKIP_WINDOW}>
      {root}
    </TooltipPrimitive.Provider>
  );
}

/** The props `Tooltip` takes, by name. */
export type TooltipProps = ComponentProps<typeof Tooltip>;

/**
 * What the tooltip describes: a button of its own, or the one child given with `asChild` (the theme's IconButton), which
 * keeps its own name, look and slot. The trigger is described by the tooltip (`aria-describedby`) while it shows.
 */
export function TooltipTrigger({ asChild = false, ...props }: ComponentProps<typeof TooltipPrimitive.Trigger>) {
  // a control inside draws no name tip of its own (lib/name-tip.ts): this tooltip is the one that shows
  return (
    <InTooltipTrigger value={true}>
      {asChild ? (
        <TooltipPrimitive.Trigger asChild {...props} />
      ) : (
        <TooltipPrimitive.Trigger data-slot="tooltip-trigger" type="button" {...props} />
      )}
    </InTooltipTrigger>
  );
}

/** The props `TooltipTrigger` takes, by name. */
export type TooltipTriggerProps = ComponentProps<typeof TooltipTrigger>;

/**
 * The tooltip's panel alone, with no trigger and no placing of its own: for a part that places itself (a chart's
 * tooltip at the plot's active point). It draws what `TooltipContent`'s panel draws, fading in as it mounts; hold its
 * words in `TooltipPanelRow`s.
 */
export function TooltipPanel({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="tooltip-panel" className={cn(PANEL, className)} {...props} />;
}

/** The props `TooltipPanel` takes, by name. */
export type TooltipPanelProps = ComponentProps<typeof TooltipPanel>;

/** One row of words in a `TooltipPanel`: the row `TooltipContent`'s words sit in. */
export function TooltipPanelRow({ className, ...props }: ComponentProps<'div'>) {
  return <div data-slot="tooltip-panel-row" className={cn(ROW, className)} {...props} />;
}

/** The props `TooltipPanelRow` takes, by name. */
export type TooltipPanelRowProps = ComponentProps<typeof TooltipPanelRow>;

/**
 * The label (`role="tooltip"`, the words that describe its trigger), above its trigger, centred, 8 px off (`side`,
 * `align`, `sideOffset` move it), shifting and flipping to stay 8 px inside the window (`collisionPadding`). It portals
 * to the end of `<body>`, or into `container`. It never takes the focus: the focus stays on its trigger. Words only —
 * a link or a button inside it is never reached by the keyboard; for those use Popover.
 */
export function TooltipContent({
  className,
  container,
  side = 'top',
  align = 'center',
  sideOffset = 8,
  collisionPadding = 8,
  children,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Content> & {
  /** Where the layer is portalled; the end of `<body>` when left out. */
  container?: HTMLElement | null | undefined;
}) {
  return (
    <TooltipPrimitive.Portal container={container}>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(CONTENT, className)}
        {...props}
      >
        <div data-slot="tooltip-inner" className={ROW}>
          {children}
        </div>
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

/** The props `TooltipContent` takes, by name. */
export type TooltipContentProps = ComponentProps<typeof TooltipContent>;
