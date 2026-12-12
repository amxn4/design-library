// Notchset empty-state 1.0.0 · https://notchset.dev/changelog
"use client";
import * as React from "react";
import { CircleCheck, SearchX } from "@/lib/notchset/icons";
import { cn } from "@/lib/utils";
import { fill } from "@/lib/notchset/words";
import { ButtonTick } from "@/lib/notchset/button-look";
import { play } from "@/lib/notchset/button-move";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/* a forwarded ref, a function or an object, gets the node too (React 18 types the object's current as read-only) */
function assignRef<T>(ref: React.ForwardedRef<T>, el: T | null) {
  if (typeof ref === "function") ref(el);
  else if (ref) (ref as { current: T | null }).current = el;
}

/*
 * Empty state: what goes here and the one way to fill it. Every kind of empty has one family: a glyph, a title,
 * ONE line in readable ink (--ns-ink-2), one primary and at most one more; a failure adds `code`, the mono line to
 * quote to support. Each size sets its own type, so it reads the same wherever it is placed. Sizes:
 * - "page" is the whole main column or a tall panel (first run, a load that failed, no access, not found): the one
 *   state column, StatePanel's too. A 24 glyph in ink-3 with no well, the title at 15/22 500, the line at 13/18 in
 *   ink-2, centred, at most 420 wide; 12 from the glyph to the words, 4 between them, 16 to the actions;
 * - "section" sits where the rows were, at the top and to the left, with a 36px tile: a list filtered to nothing names
 *   the search and the filter and offers Clear filters, so it never jumps to the middle;
 * - "inline" is the quiet line inside a row or a short section ("No notes yet"), with its action after the words.
 * Leave `size` out and the space it is placed in picks: page in a space 360px tall or more, else section.
 * When the copy changes (empty, then no results), the words cross-fade in place.
 * `ghosts` draws quiet rows in a list's shape above the words; with `over` (something held over) they lift and tint.
 *
 * Two presets cover the commonest empties: NoResults (a search or filter that matched nothing: it names the search and
 * the filters on; give it Clear filters as its action) and CaughtUp (a queue or inbox that is done: a check, no action).
 *
 *   <NoResults query="acme" filters={["Owner: Maya"]} action={<Button size="sm" onClick={clear}>Clear filters</Button>} />
 */
type EmptyStateProps = Omit<React.ComponentPropsWithoutRef<"div">, "title"> & {
  /** what is empty, in a few words */
  title?: React.ReactNode;
  /** A Lucide glyph: drawn on its own on a page, in a quiet tile in a section. */
  icon?: React.ReactNode;
  /** the one way to fill it: a Button */
  action?: React.ReactNode;
  /** The mono line a person can quote to support (a failure's status · code · time · request id). */
  code?: React.ReactNode;
  /** Leave it out to let the space decide (page when 360px tall or more, else section). "row": a list's own empty,
   *  left-aligned in its card: the heading, a line, ghost rows in the real row's shape (a target: a press on one is
   *  the action), and the action; `filled` swaps the ghosts for the real rows. */
  size?: "page" | "section" | "inline" | "row" | undefined;
  /** row: the parts of a ghost row, in the real row's order */
  ghost?: EmptyGhostPart[] | undefined;
  /** row: how many ghost rows (1 by default) */
  ghostRows?: number | undefined;
  /** row: the filters that emptied it, as chips above the heading; they leave when it fills */
  chips?: React.ReactNode[] | undefined;
  /** row: the list has its rows now (`filledRows`): the ghosts give way, the heading rolls to doneTitle */
  filled?: boolean | undefined;
  /** row: the real rows, one node each, shown once filled */
  filledRows?: React.ReactNode[] | undefined;
  /** row: the heading once filled ("1 deal in Berlin") */
  doneTitle?: React.ReactNode;
  /** row: the first row was just added: the green tick lands on its corner */
  added?: boolean | undefined;
  /** row: said aloud once filled ("Airtable deal added") */
  announce?: string | undefined;
  /** row: its own live region (default true); false when the page says `announce` in its one region */
  live?: boolean | undefined;
  /** Quiet rows in a list's shape above the words (3 reads well). */
  ghosts?: number | undefined;
  /** Something is held over to drop: the ghosts lift. */
  over?: boolean | undefined;
};

type EmptyGhostPart = "mark" | "file" | "check" | "done" | "lines" | "pill" | "figure";
const bar = "bg-[color-mix(in_oklab,var(--ns-ink)_6%,transparent)]";
function GhostParts({ parts }: { parts: EmptyGhostPart[] }) {
  return parts.map((p, i) =>
    p === "mark" || p === "file" ? (
      <span key={i} className={cn("size-7 shrink-0 rounded-[var(--ns-radius-sm)]", bar, p === "file" && "w-6")} />
    ) : p === "check" ? (
      <span key={i} className={cn("size-4 shrink-0 rounded-full", bar)} />
    ) : p === "done" ? (
      <span key={i} className="grid size-5 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--ns-ok)_16%,var(--ns-raised))] text-[var(--ns-ok-ink)] motion-safe:[animation:ns-banner-pop_var(--ns-time-long-in)_var(--ns-ease-out)_both] [&>svg]:size-3.5">
        <ButtonTick />
      </span>
    ) : p === "lines" ? (
      <span key={i} className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className={cn("h-2 w-[38%] rounded-full", bar)} />
        <span className={cn("h-1.5 w-[24%] rounded-full", bar)} />
      </span>
    ) : p === "pill" ? (
      <span key={i} className={cn("h-5 w-14 shrink-0 rounded-full", bar)} />
    ) : (
      <span key={i} className={cn("h-2 w-10 shrink-0 rounded-full", bar)} />
    ),
  );
}

/* The row form: the list's own empty. The ghost row is the action's target; filled, the parts rise row by row, the
   first row takes the green tick if it was just added, the heading rolls, and the line and action fold away; focus
   then moves to the first new row when the person pressed, and the change is said aloud. */
const RowEmpty = React.forwardRef<HTMLDivElement, EmptyStateProps>(function RowEmpty({ title, action, ghost = ["mark", "lines", "pill", "figure"], ghostRows = 1, chips, filled, filledRows, doneTitle, added, announce, live = true, children, className, size: _s, icon: _i, code: _c, ghosts: _g, over: _o, ...props }, ref) {
  const own = React.useRef<HTMLDivElement | null>(null);
  const act = React.useRef<HTMLDivElement>(null);
  const pressed = React.useRef<"key" | "pointer" | null>(null);
  const [hot, setHot] = React.useState(false);
  const rows = React.useRef<HTMLDivElement>(null);
  /* filled after a press: focus goes to the first new row */
  React.useEffect(() => {
    if (!filled || !pressed.current) return;
    /* the ring shows only after a key; a pointer's fill moves focus without it */
    const ring = pressed.current === "key";
    pressed.current = null;
    const id = window.setTimeout(() => rows.current?.querySelector<HTMLElement>("[data-slot=empty-state-row]")?.focus({ preventScroll: true, focusVisible: ring } as FocusOptions), 560);
    return () => window.clearTimeout(id);
  }, [filled]);
  const fire = () => {
    const b = act.current?.querySelector<HTMLElement>("button,a[href]");
    if (!b) return;
    play(b, "squash");
    window.setTimeout(() => b.click(), 110);
  };
  return (
    <div
      ref={(el) => {
        own.current = el;
        assignRef(ref, el);
      }}
      data-slot="empty-state"
      data-size="row"
      data-filled={filled || undefined}
      onPointerDownCapture={() => (pressed.current = "pointer")}
      onKeyDownCapture={(e) => (e.key === "Enter" || e.key === " ") && (pressed.current = "key")}
      className={cn("flex w-full max-w-[400px] flex-col rounded-[var(--ns-radius-lg)] border border-[var(--ns-line)] bg-[var(--ns-raised)] p-3.5 text-start", className)}
      {...props}
    >
      {chips?.length ? (
        <div data-slot="empty-state-chips" className={cn("grid [transition:grid-template-rows_var(--ns-time-long-in)_var(--ns-ease-out)_140ms]", filled ? "grid-rows-[0fr]" : "grid-rows-[1fr]")}>
          <div className="flex min-h-0 flex-wrap gap-1.5 overflow-hidden">
            {chips.map((c, i) => (
              <span key={i} style={{ transitionDelay: `${i * 50}ms` }} className={cn("mb-3 inline-flex h-6 items-center rounded-full bg-[var(--ns-hover)] px-2.5 text-[length:var(--ns-text-small)] text-[var(--ns-ink-2)] [transition:opacity_var(--ns-time-normal),scale_var(--ns-time-normal)]", filled && "scale-90 opacity-0")}>
                {c}
              </span>
            ))}
          </div>
        </div>
      ) : null}
      <h3 key={filled ? "done" : "empty"} className={cn("m-0 text-[length:14px] leading-5 font-[number:600] text-[var(--ns-ink)]", filled && "[animation:ns-btn-roll-in_var(--ns-time-overlay)_var(--ns-ease-in-out)_both]")}>
        {filled && doneTitle ? doneTitle : title}
      </h3>
      <div className={cn("grid [transition:grid-template-rows_var(--ns-time-long-in)_var(--ns-ease-out)]", filled ? "grid-rows-[0fr]" : "grid-rows-[1fr]")}>
        <p className="m-0 min-h-0 max-w-[36ch] overflow-hidden pt-0.5 text-[length:var(--ns-text-small)] text-[var(--ns-ink-2)]">{children}</p>
      </div>
      <div ref={rows} className="mt-3 flex flex-col gap-2">
        {filled
          ? filledRows?.map((r, i) => (
              <div
                key={i}
                tabIndex={-1}
                data-slot="empty-state-row"
                style={{ "--d": `${120 + 80 * i}ms` } as React.CSSProperties}
                className="relative flex min-h-14 items-center gap-3 rounded-[var(--ns-radius-ladder-lg)] border border-[var(--ns-line)] bg-[var(--ns-raised)] px-3 outline-hidden [animation:ns-banner-rise_var(--ns-time-overlay)_var(--ns-ease-in-out)_var(--d)_both] ns-focus"
              >
                {r}
                {added && i === 0 && (
                  <span aria-hidden data-slot="empty-state-added" className="absolute -end-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-[var(--ns-ok)] text-white [animation:ns-banner-pop_var(--ns-time-long-in)_var(--ns-ease-out)_520ms_both,ns-fade_var(--ns-time-slow)_var(--ns-ease-exit)_1920ms_reverse_forwards] [&>svg]:size-3.5">
                    <ButtonTick />
                  </span>
                )}
              </div>
            ))
          : Array.from({ length: ghostRows }, (_, i) => (
              <div
                key={i}
                aria-hidden
                data-ghost=""
                onClick={action ? fire : undefined}
                onPointerEnter={() => setHot(true)}
                onPointerLeave={() => setHot(false)}
                className={cn(
                  "flex h-14 items-center gap-3 rounded-[var(--ns-radius-ladder-lg)] border-[1.5px] border-dashed px-3 [transition:border-color_var(--ns-time-overlay)]",
                  hot ? "border-[color-mix(in_oklab,var(--ns-ink)_40%,transparent)]" : "border-[color-mix(in_oklab,var(--ns-ink)_22%,transparent)]",
                  action && "cursor-pointer",
                )}
              >
                <GhostParts parts={ghost} />
              </div>
            ))}
      </div>
      {action ? (
        <div className={cn("grid [transition:grid-template-rows_var(--ns-time-long-in)_var(--ns-ease-out)]", filled ? "grid-rows-[0fr]" : "grid-rows-[1fr]")}>
          <div ref={act} className="min-h-0 overflow-hidden" onPointerEnter={() => setHot(true)} onPointerLeave={() => setHot(false)} onFocus={() => setHot(true)} onBlur={() => setHot(false)}>
            <div className="pt-3">{action}</div>
          </div>
        </div>
      ) : null}
      {live ? <span role="status" className="sr-only">{filled ? announce : ""}</span> : null}
    </div>
  );
});

function Ghosts({ n, over }: { n: number; over: boolean | undefined }) {
  const tint = (p: number) => `color-mix(in oklab, var(--ns-${over ? "signal" : "ink"}) ${over ? p * 3 : p}%, transparent)`;
  return (
    <div aria-hidden data-slot="empty-state-ghosts" className="mb-3 w-full self-stretch">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} data-ns-glide="" className="flex h-12 items-center gap-3 px-1 transition-[translate] duration-[var(--ns-time-overlay)]" style={{ opacity: 1 - i * 0.28, translate: over ? "0 -3px" : "", transitionDelay: `${i * 50}ms` }}>
          <span className="size-7 rounded-[var(--ns-radius-sm)] transition-colors" style={{ background: tint(7) }} />
          <span className="h-2.5 rounded-full transition-colors" style={{ width: `${62 - i * 14}%`, background: tint(6) }} />
          <span className="ms-auto h-2.5 w-12 rounded-full" style={{ background: tint(5) }} />
        </div>
      ))}
    </div>
  );
}

/** The tallest space that still takes the section form: from this height the page form is used. */
export const EMPTY_PAGE_MIN = 360;

function useChosenSize(size: EmptyStateProps["size"], el: React.RefObject<HTMLDivElement | null>) {
  const [auto, setAuto] = React.useState<"page" | "section">("page");
  useIsomorphicLayoutEffect(() => {
    const parent = el.current?.parentElement;
    if (size || !parent) return;
    const pick = () => setAuto(parent.clientHeight >= EMPTY_PAGE_MIN ? "page" : "section");
    pick();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(pick);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [size, el]);
  return size ?? auto;
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(all, ref) {
  if (all.size === "row") return <RowEmpty {...all} ref={ref} />;
  return <AreaEmpty {...all} ref={ref} />;
});

const AreaEmpty = React.forwardRef<HTMLDivElement, EmptyStateProps>(function AreaEmpty({ title, icon, action, code, size, ghosts, over, className, children, ghost: _gp, ghostRows: _gr, chips: _ch, filled: _f, filledRows: _fr, doneTitle: _dt, added: _a, announce: _an, live: _l, ...props }, ref) {
  const own = React.useRef<HTMLDivElement | null>(null);
  const setRef = (el: HTMLDivElement | null) => {
    own.current = el;
    assignRef(ref, el);
  };
  const chosen = useChosenSize(size, own);
  /* the page form rises once, on its first appearance: a re-render (new words, a size change) never plays it again */
  const [risen, setRisen] = React.useState(false);
  /* the words cross-fade when the copy changes (empty, then no results), never on the first paint */
  const said = typeof title === "string" ? title : undefined;

  if (chosen === "inline") {
    return (
      <div data-slot="empty-state" data-size="inline" className={cn("py-2.5 text-[length:var(--ns-text-small)] text-[var(--ns-ink-3)]", className)} ref={setRef} {...props}>
        {action ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="min-w-0">{children ?? title}</span>
            <span className="ms-auto">{action}</span>
          </div>
        ) : (
          (children ?? title)
        )}
      </div>
    );
  }
  if (chosen === "page") return <PageEmpty {...{ title, icon, action, code, ghosts, over, className, children, said, setRef, props }} rise={!risen} onRisen={() => setRisen(true)} />;
  return (
    <div data-slot="empty-state" data-size="section" className={cn("flex items-start gap-3", ghosts && "flex-wrap", "border-b border-[var(--ns-line-soft)] px-4 py-5 text-start last:border-b-0 text-[length:var(--ns-text-small)] leading-normal", className)} ref={setRef} {...props}>
      {!!ghosts && <Ghosts n={ghosts} over={over} />}
      {/* the tile sits 4px down, so its top meets the title's cap height rather than its line box */}
      {icon && (
        <span aria-hidden data-slot="empty-state-tile" className="mt-1 grid size-9 shrink-0 place-items-center rounded-[var(--ns-radius)] bg-[var(--ns-well)] text-[var(--ns-ink-3)] [&_svg]:size-4.5 [&_svg]:[stroke-width:1.5]">
          {icon}
        </span>
      )}
      <div key={said} data-ns-moves="" className="flex min-w-0 flex-1 basis-0 flex-col [animation:ns-fade_var(--ns-time-slow)_var(--ns-ease-out)]">
        {title && <b className="font-[family-name:var(--ns-font-display)] text-[length:var(--ns-text-body)] leading-[var(--ns-lead-body)] font-[number:var(--ns-weight-medium)] text-[var(--ns-ink)]">{title}</b>}
        {children && <div className="m-0 mt-0.5 max-w-[44ch] text-[length:var(--ns-text-small)] text-[var(--ns-ink-2)]">{children}</div>}
        {action && <div className="mt-3 flex flex-wrap justify-start gap-2">{action}</div>}
        {code && <span data-slot="empty-state-code" suppressHydrationWarning className="mt-2 font-[family-name:var(--ns-font-mono)] text-[length:var(--ns-text-meta)] text-[var(--ns-ink-3)] select-all">{code}</span>}
      </div>
    </div>
  );
});

type PageEmptyProps = Pick<EmptyStateProps, "title" | "icon" | "action" | "code" | "ghosts" | "over" | "className" | "children"> & {
  said: string | undefined;
  setRef: (el: HTMLDivElement | null) => void;
  props: React.ComponentPropsWithoutRef<"div">;
  rise: boolean;
  onRisen: () => void;
};

/* the one state column (StatePanel draws it too): glyph, 12 to the words (title, 4, line), 16 to the actions, then the
   line to quote; centred in the space, at most 420 wide. It rises once, when it first appears; with less motion it
   just stands there */
function PageEmpty({ title, icon, action, code, ghosts, over, className, children, said, setRef, props, rise, onRisen }: PageEmptyProps) {
  return (
    <div data-slot="empty-state" data-size="page" data-rise={rise || undefined} onAnimationEnd={(e) => e.target === e.currentTarget && onRisen()} className={cn("flex min-h-full w-full min-w-0 flex-1 flex-col items-center justify-center px-4 py-14 text-center", rise && "[animation:ns-rise_var(--ns-time-long-in)_var(--ns-ease-out)] less-motion:[animation:none]", className)} ref={setRef} {...props}>
      {!!ghosts && <Ghosts n={ghosts} over={over} />}
      <div key={said} className="flex w-full max-w-105 flex-col items-center gap-3 [animation:ns-fade_var(--ns-time-slow)_var(--ns-ease-out)]">
        {icon && <span aria-hidden data-slot="empty-state-glyph" className="grid text-[var(--ns-ink-3)] [&_svg]:size-6 [&_svg]:[stroke-width:1.5]">{icon}</span>}
        {(title || children) && (
          <div className="flex flex-col items-center gap-1">
            {title && <b className="text-[length:var(--ns-text-control-lg)] leading-[var(--ns-lead-control-lg)] font-[number:var(--ns-weight-medium)] text-balance text-[var(--ns-ink)] [overflow-wrap:anywhere]">{title}</b>}
            {children && <div className="m-0 text-[length:var(--ns-text-small)] leading-[var(--ns-lead-small)] text-pretty text-[var(--ns-ink-2)] [overflow-wrap:anywhere]">{children}</div>}
          </div>
        )}
        {action && <div className="mt-1 flex flex-wrap justify-center gap-2">{action}</div>}
        {code && (
          <span data-slot="empty-state-code" suppressHydrationWarning className={cn("flex max-w-full items-center gap-1 font-[family-name:var(--ns-font-mono)] text-[length:var(--ns-text-meta)] leading-[var(--ns-lead-meta)] text-[var(--ns-ink-3)]", typeof code === "string" && "select-all")}>
            {code}
          </span>
        )}
      </div>
    </div>
  );
}

/** NoResults' words, over the English defaults: `{query}` is what was searched, `{filters}` the filters on. */
const NO_RESULTS_LABELS = {
  title: "Nothing matches “{query}”",
  /** when there is no query, only filters */
  titleFiltered: "Nothing matches these filters",
  filters: "Filtered by {filters}.",
};
type NoResultsLabels = typeof NO_RESULTS_LABELS;
type NoResultsProps = Omit<EmptyStateProps, "title" | "icon" | "children" | "code"> & {
  /** What was typed in the search, if anything. */
  query?: string | undefined;
  /** The filters that are on, by their names ("Owner: Maya", "Stage: Won"): the line names them. */
  filters?: string[] | undefined;
  /** its built-in words (NO_RESULTS_LABELS) */
  labels?: Partial<NoResultsLabels> | undefined;
};

/** A search or filter that matched nothing: names what was searched and the filters on; pass Clear filters as its `action`. */
const NoResults = React.forwardRef<HTMLDivElement, NoResultsProps>(function NoResults({ query, filters, labels, size = "section", className, ...props }, ref) {
  const L = { ...NO_RESULTS_LABELS, ...labels };
  const q = query?.trim();
  return (
    <EmptyState className={className} ref={ref}
      size={size}
      icon={<SearchX />}
      title={q ? fill(L.title, { query: q }) : L.titleFiltered}
      data-kind="no-results"
      {...props}
    >
      {filters?.length ? fill(L.filters, { filters: filters.join(", ") }) : undefined}
    </EmptyState>
  );
});

/** CaughtUp's words, over the English defaults: its title when none is given. */
const CAUGHT_UP_LABELS = { title: "You’re all caught up" };
type CaughtUpProps = Omit<EmptyStateProps, "icon" | "action" | "code"> & {
  /** The one line under the title ("New replies land here."). */
  children?: React.ReactNode;
};

/** A queue or inbox that is done: a check, the good news and one line; it asks for nothing. */
const CaughtUp = React.forwardRef<HTMLDivElement, CaughtUpProps>(function CaughtUp({ title, className, ...props }, ref) {
  return <EmptyState className={className} ref={ref} icon={<CircleCheck />} title={title ?? CAUGHT_UP_LABELS.title} data-kind="caught-up" {...props} />;
});

export { CAUGHT_UP_LABELS, CaughtUp, EmptyState, NO_RESULTS_LABELS, NoResults, type CaughtUpProps, type EmptyStateProps, type EmptyGhostPart, type NoResultsLabels, type NoResultsProps };
