'use client';

// Tooltip: a small label beside a control on hover or keyboard focus (a description of its trigger, never a control),
// on the Radix tooltip the theme already installs. Parts: `TooltipProvider`, `Tooltip`, `TooltipTrigger`,
// `TooltipContent`.
//   the panel  the 8 px corner inside a 0.5 px border in the border colour, the surface fill, the small soft shadow,
//              ignoring the pointer; 6 px off its trigger, centred on it, above by default (the primitive's side);
//   the row    a centred row 8 px apart, 5 px above and below and 8 px in, at most 520 px; its words 11 px at weight
//              450 on a 16.5 px line in the secondary text colour, breaking a long word.
// Motion: the first tooltip, after the delay, grows in from its trigger's side on the theme's scale-in. Along a row of
// icon buttons (a toolbar) the tooltips read as ONE bubble that moves: one shown at once (a neighbour reached within
// the provider's skip window, or a keyboard focus moving on) does not fade again — the bubble glides from where the last
// one stood to its new trigger by its four edges (never a scale, so its corners keep their round), its width following
// the new words while the old words fade out and the new fade in, on the base step and the enter curve, with no
// overshoot; it opens on the side the last one stood on. A bubble whose pointer leaves its trigger for the gap beside a
// neighbouring trigger holds for the base step (`duration.base`, 150 ms: the enter timing's duration, which keeps its
// 100 ms under reduced motion, so the bubble never blinks there either), so crossing the gap does not blink it out, and
// once the hold runs out with no neighbour reached it fades out as a lone one does; a
// tooltip with no neighbouring trigger, and one closed by a press, Escape or a blur, fades out where it stands on the
// exit timing (a transition: shown again before it has gone, it comes back from where its fade stands), while a
// tooltip the next one takes over goes at once (the next glides from it). Under reduced motion the bubble does not
// move: it stands at its new trigger at once and the words change on a quick fade; a close still fades.
// The delay before it shows is 300 ms (the primitive's own 700 ms felt slow in dense app chrome, where most controls
// are icons; chosen after comparing the delays app component sets use, never timed on the product), and the window
// in which the next shows at once is 300 ms (the primitive's). Tooltips with no provider above them share one window
// across the page, so moving along a row of icon buttons shows each name at once after the first.
import { Tooltip as TooltipPrimitive } from 'radix-ui';
import {
  type ComponentProps,
  createContext,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  type TransitionEvent,
  use,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { durationMs } from '@/lib/goop/trail/milliseconds';
import { InTooltipTrigger } from '@/lib/goop/trail/name-tip';
import { setRef } from '@/lib/goop/trail/set-ref';
import { cn } from '@/lib/goop/trail/utils';

/** The panel's look, shared by the placed panel and the tooltip. */
const LOOK = [
  'z-menu rounded-lg border-half border-border bg-background shadow-xs',
  'text-foreground-strong cursor-default pointer-events-none',
].join(' ');

/** A panel a part places itself (a chart's) arrives on the theme's enter, opacity only, as it mounts. */
const PANEL = `${LOOK} transition-[opacity] motion-enter starting:opacity-0`;

/**
 * The tooltip's own motion, by its open state: after the delay it grows in from its trigger's side; shown at once it
 * stands where it opens, and while it glides from the last bubble (`data-glide`) its own frame and words give way to
 * the gliding bubble drawn inside it (`GLIDE`), so nothing but that bubble shows until it lands. Closed, it fades out
 * where it stands on the exit timing (`data-fading`), then it is gone; taken over by the next, it is gone at once. A
 * held picture (`data-still`) does not move: it is drawn as the placed panel is, fading in where it rests. Live, it is
 * never wider than the room the window leaves it, its words wrapping inside.
 */
const MOTION = [
  'max-w-(--radix-tooltip-content-available-width)',
  'origin-(--radix-tooltip-content-transform-origin)',
  'data-[state=delayed-open]:animate-(--animate-scale-in)',
  // closing alone it fades where it stands (kept on the page while `data-fading`), and shown again it comes back from
  // where its fade stands
  'transition-[opacity] motion-enter data-[fading]:opacity-0 data-[fading]:motion-exit',
  'data-[glide]:relative',
  'data-[glide]:border-transparent data-[glide]:bg-transparent data-[glide]:shadow-none',
  'data-[glide]:[&>[data-slot=tooltip-inner]]:opacity-0',
].join(' ');

/**
 * The gliding bubble: the panel's own frame (its corner, edge, fill and shadow), placed by its four edges inside the
 * panel, from where the last bubble stood (set as it starts) to the panel's own edges, on the base step and the enter
 * curve. Its edges move, never a scale, so its corners keep their round. Under reduced motion the base step is the
 * theme's instant: it stands at the new trigger at once. Its two rows of words (`GLIDE_WORDS`) sit centred in it, each
 * at its own width, cut at its edges.
 */
const GLIDE = [
  'group/glide absolute inset-0 grid place-content-center place-items-center overflow-clip',
  LOOK,
  'transition-[inset] duration-base ease-enter',
].join(' ');

/** The row the words sit in (its words at weight 450). */
const ROW = [
  'flex items-center max-w-130 px-2 py-1 gap-2',
  'text-xs font-book text-secondary-foreground',
  'leading-normal',
  '[word-break:break-word]' /* kept literal: no utility sets word-break to break-word */,
].join(' ');

/**
 * The gliding bubble's words: the last bubble's (`out`) fading out on the theme's exit timing, its own (`in`) fading in
 * on the enter timing, both opacity alone, so the words cross-fade as the bubble moves (and, under reduced motion, in
 * place on the quick fade). Each keeps the width it has in its own bubble, so no word wraps anew while the edges move.
 */
const GLIDE_WORDS = {
  out: `${ROW} [grid-area:1/1] shrink-0 transition-[opacity] motion-exit group-data-[glide=to]/glide:opacity-0`,
  in: `${ROW} [grid-area:1/1] shrink-0 opacity-0 transition-[opacity] motion-enter group-data-[glide=to]/glide:opacity-100`,
};

/**
 * The primitive's window after a tooltip closes in which the next one under its provider shows at once, in ms: its
 * default, handed to it here so the glide below reads the same window.
 */
const SKIP_WINDOW = 300;

/**
 * How long the pointer rests on a trigger before its tooltip shows, in ms: the provider's default (a caller's own
 * `delayDuration`, on the provider or the root, wins). A keyboard focus shows it at once.
 */
const DELAY = 300;

/** A side the panel stands on of its trigger. */
type Side = NonNullable<ComponentProps<typeof TooltipPrimitive.Content>['side']>;

/** A bubble's edges on the page. */
type Box = { top: number; right: number; bottom: number; left: number };

/**
 * What the last tooltip under a provider leaves the next one: its trigger, its panel while on the page, its words, and
 * — read as it closes, or as the next one opens while it still shows — where its bubble stood, on which side, and its
 * words' width; and when it closed (`null`: it is open).
 */
type Stood = {
  trigger: HTMLElement;
  panel: HTMLElement | null;
  words: RefObject<ReactNode>;
  box: Box | null;
  side: Side | undefined;
  wide: number;
  closed: number | null;
};

/** Where a bubble glides from: the last one's edges, its side, its words and their width. */
type Glide = { box: Box; side: Side | undefined; words: ReactNode; wide: number };

/**
 * A provider's memory: its last tooltip, its skip window, and the triggers under it (a leaving bubble holds only beside
 * a neighbour).
 */
type Travel = {
  last: RefObject<Stood | null>;
  /** Makes a bubble the last one, the one the next glides from. */
  stand: (here: Stood) => void;
  window: number;
  triggers: Set<HTMLElement>;
};

/** Whether a caller's provider is above: a tooltip with none brings its own. */
const Provided = createContext(false);

/** The provider's memory (a tooltip with no provider above brings its own). */
const Travelled = createContext<Travel | null>(null);

/**
 * The page's memory, shared by every tooltip with no provider above it: its last tooltip and the window after it, so
 * neighbours with no provider written round them still show at once after the first, and glide.
 */
const PAGE_LAST: RefObject<Stood | null> = { current: null };
const PAGE: Travel = {
  last: PAGE_LAST,
  stand: (here) => {
    PAGE_LAST.current = here;
  },
  window: SKIP_WINDOW,
  triggers: new Set(),
};

/** Whether a tooltip under this memory is open, or closed within its window (a clock that went back counts as not). */
const warm = ({ last, window }: Travel) => {
  const stood = last.current;
  if (stood === null) return false;
  if (stood.closed === null) return true;
  const since = performance.now() - stood.closed;
  return since >= 0 && since <= window;
};

/** Reads the last bubble while it is on the page: its drawn edges (the gliding bubble's while it glides), side, width. */
const read = (stood: Stood) => {
  const panel = stood.panel as (HTMLElement & { dataset: { side?: string | undefined } }) | null;
  if (!panel?.isConnected) return;
  const glide = panel.querySelector(':scope > [data-slot="tooltip-glide"]');
  const { top, right, bottom, left } = (glide ?? panel).getBoundingClientRect();
  stood.box = { top, right, bottom, left };
  stood.side = (panel.dataset.side as Side | undefined) ?? stood.side;
  const row = panel.querySelector(':scope > [data-slot="tooltip-inner"]');
  if (row) stood.wide = row.getBoundingClientRect().width;
};

/**
 * Where a tooltip shown now glides from: the last bubble under its memory, open or closed within the window — not its
 * own bubble still showing (a pointer back on a held bubble's trigger: it stays where it is).
 */
const glideFrom = (travel: Travel, trigger: HTMLElement | null): Glide | null => {
  const last = travel.last.current;
  if (last === null || !warm(travel)) return null;
  if (last.trigger === trigger && last.panel?.isConnected) return null;
  read(last);
  return last.box ? { box: last.box, side: last.side, words: last.words.current, wide: last.wide } : null;
};

/**
 * Whether a trigger has a neighbour under its memory: another trigger beside it in its row (or its column), no further
 * off than the trigger's own size — a toolbar's next button, not a tooltip across the page.
 */
const neighboured = (trigger: HTMLElement | null, travel: Travel) => {
  if (!trigger) return false;
  const a = trigger.getBoundingClientRect();
  const reach = Math.min(a.width, a.height);
  for (const other of travel.triggers) {
    if (other === trigger || !other.isConnected) continue;
    const b = other.getBoundingClientRect();
    const across = Math.max(b.left - a.right, a.left - b.right);
    const down = Math.max(b.top - a.bottom, a.top - b.bottom);
    if ((down < 0 && across <= reach) || (across < 0 && down <= reach)) return true;
  }
  return false;
};

/**
 * What the page is doing as a tooltip is asked to close: a pointer moving or leaving its trigger (the primitive closes
 * a tooltip whose pointer has left on the leave or on a later move), or another tooltip opening (which takes over at
 * once). Kept by listeners round each dispatch, set up by the first tooltip on the page.
 */
const INPUT = { moving: false, leaving: false, opening: false, heard: false };

/**
 * The bubbles held on the page (closed, their pointer crossing toward a neighbour), each by how it ends: another tooltip
 * opening, a press, a key or a scroll ends them all at once — in the same dispatch, before the next bubble is read.
 */
const HELD = new Set<() => void>();
const release = () => {
  for (const end of [...HELD]) end();
};

/** Sets up the page's listeners for `INPUT` and `HELD`, once. */
const listen = () => {
  if (INPUT.heard) return;
  INPUT.heard = true;
  const still = () => {
    INPUT.moving = false;
    INPUT.leaving = false;
  };
  const pressed = () => {
    still();
    release();
  };
  window.addEventListener(
    'pointermove',
    () => {
      // a new move: whatever opened before it is done opening
      INPUT.moving = true;
      INPUT.opening = false;
    },
    { capture: true },
  );
  window.addEventListener('pointermove', still);
  window.addEventListener('pointerdown', pressed, { capture: true });
  window.addEventListener('keydown', pressed, { capture: true });
  window.addEventListener('scroll', release, { capture: true });
  window.addEventListener(
    'tooltip.open',
    () => {
      INPUT.opening = true;
      release();
      queueMicrotask(() => {
        INPUT.opening = false;
      });
    },
    { capture: true },
  );
};

/** The root's own state its trigger and content read. */
type RootState = {
  /** Under the page's window (no provider above). */
  paged: boolean;
  open: boolean;
  /** Shown at once by the page's window. */
  atOnce: boolean;
  openAtOnce: () => void;
  /** Where its bubble glides from as it opens, and on which side it stands (`null`: it opens where it stands). */
  from: Glide | null;
  /** Closed, its bubble still held on the page for the base step (its pointer crossing toward a neighbour). */
  lingering: boolean;
  /** Closed alone, its bubble still on the page while it fades out. */
  fading: boolean;
  /** Said by the content once its fade has ended: the bubble goes. */
  faded: () => void;
};
const Root = createContext<RootState>({
  paged: false,
  open: false,
  atOnce: false,
  openAtOnce: () => {},
  from: null,
  lingering: false,
  fading: false,
  faded: () => {},
});

/** A held content's claim on its root: while it is set, nothing but the caller's `open` closes the tooltip. */
const Hold = createContext<(held: boolean) => void>(() => {});

/** The root's trigger element, which its content stands by: read and handed over outside the render. */
type AnchorShare = { get: () => HTMLElement | null; set: (node: HTMLElement | null) => void };
const Anchor = createContext<AnchorShare>({ get: () => null, set: () => {} });

/**
 * Shares the delay before a tooltip shows among the tooltips inside it: a tooltip shown in that window does not fade
 * again — the bubble glides over from the one before. Optional:
 * a tooltip with no provider above it brings its own. Wrap a toolbar (or the app) in one.
 */
export function TooltipProvider({
  delayDuration = DELAY,
  skipDelayDuration = SKIP_WINDOW,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Provider>) {
  const last = useRef<Stood | null>(null);
  const [triggers] = useState(() => new Set<HTMLElement>());
  const travel = useMemo(
    () => ({
      last,
      stand: (here: Stood) => {
        last.current = here;
      },
      window: skipDelayDuration,
      triggers,
    }),
    [skipDelayDuration, triggers],
  );
  return (
    <Provided value={true}>
      <Travelled value={travel}>
        <TooltipPrimitive.Provider delayDuration={delayDuration} skipDelayDuration={skipDelayDuration} {...props} />
      </Travelled>
    </Provided>
  );
}

/** The props `TooltipProvider` takes, by name. */
export type TooltipProviderProps = ComponentProps<typeof TooltipProvider>;

/** The provider a tooltip with none above it brings: the theme's delay and the page's shared window. */
function PageProvider({ children }: { children: ReactNode }) {
  return (
    <Provided value={true}>
      <Travelled value={PAGE}>
        <TooltipPrimitive.Provider delayDuration={DELAY} skipDelayDuration={SKIP_WINDOW}>
          {children}
        </TooltipPrimitive.Provider>
      </Travelled>
    </Provided>
  );
}

/**
 * A short label shown on hover or focus that names an icon button or explains a control; for a richer preview use
 * HoverCard.
 * The tooltip's root: shows after the pointer rests on its trigger for the delay, at once on a keyboard focus, and
 * hides on a pointer leave, a press, a blur or Escape. `open` / `defaultOpen` / `onOpenChange` as Radix's.
 */
export function Tooltip({
  open,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Root>) {
  const provided = use(Provided);
  const travel = use(Travelled) ?? PAGE;
  const [inner, setInner] = useState(defaultOpen);
  const [atOnce, setAtOnce] = useState(false);
  const [from, setFrom] = useState<Glide | null>(null);
  const [lingering, setLingering] = useState(false);
  const [fading, setFading] = useState(false);
  const fadeEnd = useRef<(() => void) | null>(null);
  const [faded] = useState(() => () => fadeEnd.current?.());
  const skipping = useRef(false);
  const held = useRef(false);
  const anchor = useRef<HTMLElement | null>(null);
  const [anchorShare] = useState<AnchorShare>(() => ({
    get: () => anchor.current,
    set: (node) => {
      anchor.current = node;
    },
  }));
  const ending = useRef<(() => void) | null>(null);
  // what was last asked of it, until the next render says what it is: the primitive may ask a closing tooltip to close
  // again later in the same move (its pointer leaving the area toward the panel), which is not a second close
  const wanted = useRef(false);
  const [claim] = useState(() => (on: boolean) => {
    held.current = on;
  });
  useEffect(() => {
    listen();
    return () => ending.current?.();
  }, []);
  // A held bubble (closed, its pointer crossing toward a neighbour) stays for `ms`, or until another tooltip opens, a
  // press, a key or a scroll: the primitive already counts it closed, so the window for the next starts now. A hold
  // that runs out with no neighbour reached fades out where it stands, as a lone tooltip does; the others end it at once.
  const linger = (ms: number) => {
    ending.current?.();
    const end = () => {
      window.clearTimeout(timer);
      HELD.delete(end);
      if (ending.current === end) ending.current = null;
      setLingering(false);
    };
    const timer = window.setTimeout(() => {
      end();
      fade();
    }, ms);
    HELD.add(end);
    ending.current = end;
    setLingering(true);
  };
  // A bubble closed alone fades where it stands until its fade has ended (`faded`); another tooltip opening, a press, a
  // key or a scroll ends it at once, as a held bubble.
  const fade = () => {
    ending.current?.();
    const end = () => {
      HELD.delete(end);
      if (ending.current === end) ending.current = null;
      if (fadeEnd.current === end) fadeEnd.current = null;
      setFading(false);
    };
    HELD.add(end);
    ending.current = end;
    fadeEnd.current = end;
    setFading(true);
  };
  const change = (next: boolean) => {
    if (!next && (held.current || !wanted.current)) return;
    wanted.current = next;
    const trigger = anchor.current;
    // opening: from where the last bubble stood, on its side; closing: where this one stands, read for the next
    if (next) setFrom(glideFrom(travel, trigger));
    else {
      const last = travel.last.current;
      if (last !== null && last.trigger === trigger) read(last);
    }
    // The pointer gone from the trigger toward the gap beside a neighbour: the bubble holds for the enter timing's
    // duration (the base step; the quick fade's under reduced motion), so the neighbour it reaches takes it over without
    // a blink. A lone tooltip, a press, Escape and a blur close it on a fade; another tooltip opening, at once.
    let ms = 0;
    if (!next && trigger && !INPUT.opening && (INPUT.moving || INPUT.leaving) && neighboured(trigger, travel))
      ms = durationMs(getComputedStyle(trigger).getPropertyValue('--transition-enter-duration'), 0);
    if (ms >= 1) linger(ms);
    else if (!next && !INPUT.opening) fade();
    else ending.current?.();
    setAtOnce(next && skipping.current);
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const shown = open ?? inner;
  useLayoutEffect(() => {
    wanted.current = shown;
  });
  // The page's window (a tooltip with no provider above it): the trigger asks for it at once, as the primitive's own
  // shared window would, closing any other tooltip first as the primitive does when it opens one.
  const openAtOnce = () => {
    document.dispatchEvent(new CustomEvent('tooltip.open'));
    skipping.current = true;
    change(true);
    skipping.current = false;
  };
  const state = {
    paged: !provided,
    open: shown,
    atOnce: atOnce && shown,
    openAtOnce,
    from,
    lingering: lingering && !shown,
    fading: fading && !shown,
    faded,
  };
  const root = (
    <Hold value={claim}>
      <Anchor value={anchorShare}>
        <Root value={state}>
          <TooltipPrimitive.Root open={shown} onOpenChange={change} {...props} />
        </Root>
      </Anchor>
    </Hold>
  );
  return provided ? root : <PageProvider>{root}</PageProvider>;
}

/** The props `Tooltip` takes, by name. */
export type TooltipProps = ComponentProps<typeof Tooltip>;

/**
 * What the tooltip describes: a button of its own, or the one child given with `asChild` (the theme's IconButton), which
 * keeps its own name and slot. The trigger is described by the tooltip while it shows.
 */
export function TooltipTrigger({
  asChild = false,
  ref,
  onPointerMove,
  onPointerLeave,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Trigger>) {
  const anchor = use(Anchor);
  const root = use(Root);
  const travel = use(Travelled) ?? PAGE;
  const skipped = useRef(false);
  // The root keeps its trigger for the content, the memory knows it as a neighbour; a caller's own ref is still handed
  // the element.
  const mark = useCallback(
    (node: HTMLButtonElement | null) => {
      anchor.set(node);
      if (node === null) return undefined;
      travel.triggers.add(node);
      const theirs = setRef(ref, node);
      return () => {
        travel.triggers.delete(node);
        if (anchor.get() === node) anchor.set(null);
        if (typeof theirs === 'function') theirs();
        else setRef(ref, null);
      };
    },
    [anchor, ref, travel],
  );
  // Under the page's window (no provider above), a pointer arriving while a neighbour's tooltip shows or has just
  // closed shows this one at once; the primitive's own delay is then not started for this visit.
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerMove?.(event);
    if (event.defaultPrevented || event.pointerType === 'touch' || !root.paged) return;
    if (skipped.current) event.preventDefault();
    else if (!root.open && warm(PAGE)) {
      event.preventDefault();
      skipped.current = true;
      root.openAtOnce();
    }
  };
  const leave = (event: PointerEvent<HTMLButtonElement>) => {
    skipped.current = false;
    onPointerLeave?.(event);
    if (event.pointerType === 'touch') return;
    // the primitive may close on the leave itself (a provider whose tooltips are not hoverable): that close is the
    // pointer's, read before this event is done
    INPUT.leaving = true;
    queueMicrotask(() => {
      INPUT.leaving = false;
    });
  };
  const handlers = { onPointerMove: move, onPointerLeave: leave };
  // a control inside draws no name tip of its own: this tooltip is the one that shows
  return (
    <InTooltipTrigger value={true}>
      {asChild ? (
        <TooltipPrimitive.Trigger asChild ref={mark} {...props} {...handlers} />
      ) : (
        <TooltipPrimitive.Trigger data-slot="tooltip-trigger" type="button" ref={mark} {...props} {...handlers} />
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

/** A static preview's handler stops Radix's own (dismissal). */
const hold = (event: Event) => event.preventDefault();

/**
 * A frozen preview (`data-still` on the panel), for static documentation pictures: it never flips, and neither Escape,
 * a pointer leave, a blur, a press nor another tooltip closes it. An attribute JSX accepts but no exported type names,
 * so your editor never offers it; read here and kept off the page.
 */
type Held = { 'data-still'?: boolean };

/**
 * The panel (`role="tooltip"`, the words that describe its trigger), placed above its trigger, flipping to stay inside
 * the window. It portals to the end of `<body>`, or
 * into `container`. Shown at once beside the one before (a toolbar's next button), it stands on that one's side.
 */
export function TooltipContent({
  className,
  container,
  side = 'top',
  align = 'center',
  sideOffset = 6,
  collisionPadding = 8,
  children,
  ...rest
}: ComponentProps<typeof TooltipPrimitive.Content> & {
  /** Where the layer is portalled; the end of `<body>` when left out. */
  container?: HTMLElement | null | undefined;
}) {
  const { 'data-still': still = false, ref, ...props } = rest as typeof rest & Held;
  const claim = use(Hold);
  const anchor = use(Anchor);
  const travel = use(Travelled);
  const { atOnce, from, lingering, fading, faded } = use(Root);
  // closed, held for its neighbour or fading out: kept on the page though the primitive counts it gone
  const kept = lingering || fading ? ({ forceMount: true } as const) : {};
  const content = useRef<HTMLDivElement | null>(null);
  const setContent = useCallback(
    (node: HTMLDivElement | null) => {
      content.current = node;
      return setRef(ref, node);
    },
    [ref],
  );
  // Fading, it says so (`data-fading`) only once the page has drawn it closed: the open's keyframe (its opacity held at
  // its end) has let go by then, so the fade starts from where the panel stands — set in the same pass, Chrome starts
  // no transition. It goes once that fade has ended (at once where none runs); shown again first, it stays and comes back.
  useLayoutEffect(() => {
    const panel = content.current;
    if (!fading || !panel) return;
    void getComputedStyle(panel).opacity;
    panel.setAttribute('data-fading', '');
    const running = (panel.getAnimations?.() ?? []).filter(
      (animation) => (animation as CSSTransition).transitionProperty === 'opacity',
    );
    let live = true;
    if (running.length === 0) faded();
    else
      void Promise.allSettled(running.map((animation) => animation.finished)).then(() => {
        if (live) faded();
      });
    return () => {
      live = false;
      panel.removeAttribute('data-fading');
    };
  }, [fading, faded]);
  const words = useRef<ReactNode>(children);
  const [landed, setLanded] = useState<Glide | null>(null);
  // shown at once beside the last bubble, it glides from there until it lands (a held picture never glides)
  const glide = !still && from !== null && landed !== from ? from : null;
  useLayoutEffect(() => {
    words.current = children;
  });
  useLayoutEffect(() => {
    if (!still) return;
    claim(true);
    return () => claim(false);
  }, [still, claim]);
  // It is the bubble the next one glides from, from the moment its row reaches the page — the primitive mounts the
  // panel a pass after it opens — until it leaves (the one it replaced, closing later, leaves that alone). A held
  // picture neither glides nor is glided from.
  const place = useCallback(
    (row: HTMLDivElement | null) => {
      const panel = row?.parentElement;
      // The primitive places the panel in a wrapper of its own that takes the pointer; the panel ignores it (LOOK), and
      // so does the wrapper: a press beside the trigger (a finger's, inside its tap area of the touch size) reaches what
      // lies under the tooltip, never the tooltip.
      const wrapper = panel?.parentElement;
      if (wrapper?.hasAttribute('data-radix-popper-content-wrapper')) wrapper.style.pointerEvents = 'none';
      const trigger = anchor.get();
      if (still || !travel || !panel || !trigger) return undefined;
      const here: Stood = { trigger, panel, words, box: null, side: undefined, wide: 0, closed: null };
      travel.stand(here);
      return () => {
        here.closed = performance.now();
        here.panel = null;
      };
    },
    [still, travel, anchor],
  );
  // The glide starts once the primitive has placed the panel (a frame after it mounts, before it is first drawn): the
  // bubble is set where the last one stood, laid out there, then sent to the panel's own edges, the words crossing.
  const start = useCallback(
    (layer: (HTMLDivElement & { dataset: { glide?: string | undefined } }) | null) => {
      if (!layer || !glide) return undefined;
      const frame = requestAnimationFrame(() => {
        const panel = layer.parentElement;
        const row = panel?.querySelector(':scope > [data-slot="tooltip-inner"]');
        if (!panel || !row) return;
        const at = panel.getBoundingClientRect();
        const edge = getComputedStyle(panel);
        const [top, right, bottom, left] = [
          edge.borderTopWidth,
          edge.borderRightWidth,
          edge.borderBottomWidth,
          edge.borderLeftWidth,
        ].map((width) => Number.parseFloat(width) || 0) as [number, number, number, number];
        const { box } = glide;
        // each row of words at the width it has in its own bubble
        const words = layer.querySelectorAll<HTMLElement>(':scope > [data-glide-words]');
        words[0]?.style.setProperty('width', `${glide.wide}px`);
        words[1]?.style.setProperty('width', `${row.getBoundingClientRect().width}px`);
        layer.style.transition = 'none';
        layer.style.inset = `${box.top - at.top - top}px ${at.right - right - box.right}px ${at.bottom - bottom - box.bottom}px ${box.left - at.left - left}px`;
        layer.getBoundingClientRect();
        layer.style.transition = '';
        layer.style.inset = `${-top}px ${-right}px ${-bottom}px ${-left}px`;
        layer.dataset.glide = 'to';
      });
      return () => cancelAnimationFrame(frame);
    },
    [glide],
  );
  // landed when its own words have faded in: the panel draws itself again, exactly where the bubble stands
  const land = (event: TransitionEvent<HTMLDivElement>) => {
    if (event.propertyName === 'opacity' && (event.target as Element).getAttribute('data-glide-words') === 'in')
      setLanded(glide);
  };
  return (
    <TooltipPrimitive.Portal container={container} {...kept}>
      <TooltipPrimitive.Content
        ref={setContent}
        data-slot="tooltip-content"
        side={from?.side ?? side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={cn(still ? PANEL : LOOK, !still && MOTION, className)}
        // shown at once by the page's window, it is the primitive's instant open (its own attribute says how the root
        // last opened)
        {...(atOnce ? { 'data-state': 'instant-open' } : {})}
        {...(glide ? { 'data-glide': '' } : {})}
        {...(still ? { avoidCollisions: false, onEscapeKeyDown: hold, onPointerDownOutside: hold } : {})}
        {...kept}
        {...props}
      >
        {glide && (
          <div
            data-slot="tooltip-glide"
            aria-hidden
            ref={start}
            className={GLIDE}
            onTransitionEnd={land}
            onTransitionCancel={land}
          >
            <div data-glide-words="out" className={GLIDE_WORDS.out}>
              {glide.words}
            </div>
            <div data-glide-words="in" className={GLIDE_WORDS.in}>
              {children}
            </div>
          </div>
        )}
        <div data-slot="tooltip-inner" ref={place} className={ROW}>
          {children}
        </div>
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

/** The props `TooltipContent` takes, by name. */
export type TooltipContentProps = ComponentProps<typeof TooltipContent>;
