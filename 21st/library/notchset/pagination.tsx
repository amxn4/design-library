// Notchset pagination 1.0.0 · https://notchset.dev/changelog
"use client";
import * as React from "react";
import { ChevronLeft, ChevronRight, Ellipsis } from "@/lib/notchset/icons";
import { cn } from "@/lib/utils";
import { useControllable } from "@/lib/notchset/controllable";
import { HIT_AREA } from "@/lib/notchset/hit-area";
import { MEDIA } from "@/lib/notchset/media";
import { EASE, lessMotion } from "@/lib/notchset/motion";
import { RollingNumber } from "@/components/ui/notchset/rolling-number";
import { RovingList } from "@/components/ui/notchset/roving-list-parts";
import { Tooltip } from "@/components/ui/notchset/tooltip";
import { fill, formatCount } from "@/lib/notchset/words";
import { useLocale } from "@/lib/notchset/locale";
import { FIELD } from "@/components/ui/notchset/field-parts";

/* layout effects run as plain effects on the server, so React 18 server rendering stays silent */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/*
 * Pagination: a long list or table read a page at a time, where the reader keeps their place ("21–40 of 2,418")
 * and can jump to a page by its number. The range sits at the start and rolls as the page turns (only the digits
 * that change turn); the arrows and a fixed window of seven pages sit at the end: the first, the last, and the pages
 * either side of the current one, with an ellipsis for the gaps, so the row never changes width as you move. The
 * current page wears one raised pill with a hairline ring (the sidebar's current page), in ink and never the
 * Signature (nested navigation), with no change of weight; it glides to the next page with a soft squash. When the
 * window shifts, the numbers move as a belt by the slots they moved: those that stay slide, those that leave fade
 * over half a slot, new ones arrive a beat later (a gap mark later still), and the pill stays put when the current
 * page's slot does. At either end its arrow says so (aria-disabled) and keeps its focus. Under 620px of its own
 * width it reads "Page 2 of 121" between two arrows, the number rolling. Less motion: everything lands.
 *
 * `value` is the page, from 1 (or `defaultValue`), with `onValueChange`; `total` and `pageSize` make the pages.
 * ← and → walk the focus along the pages, Home and End to the first and last, Enter or Space opens one; given
 * `keysFrom` (the table it sits under), N and P there turn the page.
 */
/** Its built-in words: the count ({from}, {to}, {total}), the nav's name, the arrows, a page's name, the narrow line
    ({page}, {pages}). English by default. The count is said once a page turns. */
type PaginationLabels = { count: string; nav: string; previous: string; next: string; page: string; phone: string };
const PAGINATION_LABELS: PaginationLabels = {
  count: "{from}–{to} of {total}",
  nav: "Pages",
  previous: "Previous page",
  next: "Next page",
  page: "Page {page}",
  phone: "Page {page} of {pages}",
};

/** The pager's moments, in ms: the pill's glide (and the belt's), its squash, a leaving number's fade, the wait
    before a new number (and a new gap mark) arrives; and the width under which it reads "Page 2 of 121". */
export const PAGER = { glide: 380, squash: 500, leave: 200, arrive: 80, gap: 160, narrow: 620 } as const;

type PaginationProps = {
  /** the page shown, from 1 (controlled) */
  value?: number | undefined;
  /** the page at first (uncontrolled); 1 by default */
  defaultValue?: number | undefined;
  /** called with the page picked, numbered from 1 */
  onValueChange?: ((page: number) => void) | undefined;
  /** how many rows there are in all */
  total: number;
  /** rows on a page; 25 by default */
  pageSize?: number | undefined;
  /** the locale its figures are written in */
  locale?: string | undefined;
  /** its built-in words, English by default; `count` names the rows ("{from}–{to} of {total} deals") */
  labels?: Partial<PaginationLabels> | undefined;
  /** the element whose N and P keys turn the page (the table the pager sits under); none by default */
  keysFrom?: React.RefObject<HTMLElement | null> | undefined;
  className?: string | undefined;
};

type Slot = number | "gap-start" | "gap-end";

/** The pages shown for `page` of `pages` in `slots` places (7 on a desktop, 5 on a phone): first, last, and the
    current page's neighbours, with a gap for what is left out. Always `slots` long once there are more pages. */
export function pageWindow(page: number, pages: number, slots: 5 | 7): Slot[] {
  if (pages <= slots) return Array.from({ length: pages }, (_, i) => i + 1);
  const run = (from: number, n: number) => Array.from({ length: n }, (_, i) => from + i);
  const edge = slots - 2;
  if (page <= edge - (slots === 7 ? 1 : 0)) return [...run(1, edge), "gap-end", pages];
  if (page > pages - edge + (slots === 7 ? 1 : 0)) return [1, "gap-start", ...run(pages - edge + 1, edge)];
  return slots === 7 ? [1, "gap-start", page - 1, page, page + 1, "gap-end", pages] : [1, "gap-start", page, "gap-end", pages];
}

/* narrow by its own width (a pager in a side panel is as narrow as one on a phone); the window's width until measured */
function useNarrow(box: React.RefObject<HTMLElement | null>) {
  const [narrow, setNarrow] = React.useState(false);
  React.useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => {
      const w = el.getBoundingClientRect().width;
      setNarrow(w > 0 ? w < PAGER.narrow : window.matchMedia?.(MEDIA.phone).matches === true);
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [box]);
  return narrow;
}

const Pagination = React.forwardRef<HTMLDivElement, PaginationProps>(function Pagination({ value: given, defaultValue = 1, onValueChange, total, pageSize = 25, locale: localeProp, labels, keysFrom, className }, ref) {
  const locale = useLocale(localeProp);
  const L = { ...PAGINATION_LABELS, ...labels };
  const pages = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
  const [asked, setPage] = useControllable({ value: given, defaultValue, onChange: onValueChange });
  const page = Math.min(pages, Math.max(1, Math.round(asked)));
  const root = React.useRef<HTMLDivElement | null>(null);
  const narrow = useNarrow(root);
  const slots = pageWindow(page, pages, 7);
  const belt = React.useRef<HTMLDivElement>(null);
  const pill = React.useRef<HTMLSpanElement>(null);
  const placed = React.useRef(false);
  const before = React.useRef<Map<string, number> | null>(null);
  const from = total ? (page - 1) * pageSize + 1 : 0;
  const to = Math.min(total, page * pageSize);
  const n = (x: number) => formatCount(x, locale);
  /* every slot is as wide as the longest page number, so the row keeps its width from page to page */
  const width = `max(var(--ns-ladder-sm), calc(${String(pages).length}ch + 12px))`;

  const go = (p: number) => {
    const next = Math.min(pages, Math.max(1, p));
    if (next === page) return;
    /* the belt: where each number sits now, and a fading copy of each one the next window drops */
    const b = belt.current;
    if (b && !narrow && !lessMotion(b)) {
      const keep = new Set(pageWindow(next, pages, 7).map(String));
      const was = new Map<string, number>();
      const dir = next > page ? -1 : 1;
      const bb = b.getBoundingClientRect();
      b.querySelectorAll<HTMLElement>("[data-page-slot]").forEach((el) => {
        const k = el.dataset.pageSlot!;
        const x = el.getBoundingClientRect().left - bb.left;
        was.set(k, x);
        if (keep.has(k) || typeof el.animate !== "function") return;
        const ghost = el.cloneNode(true) as HTMLElement;
        ghost.removeAttribute("data-page-slot");
        ghost.removeAttribute("aria-current");
        ghost.setAttribute("aria-hidden", "");
        ghost.tabIndex = -1;
        Object.assign(ghost.style, { position: "absolute", left: `${x}px`, top: "0", pointerEvents: "none", margin: "0" });
        b.appendChild(ghost);
        /* gone over half a slot, before the belt brings a neighbour over its place */
        ghost.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${dir * (el.offsetWidth + 2) * 0.5}px) scale(.9)` }], { duration: PAGER.leave, easing: EASE.exit, fill: "forwards" }).onfinish = () => ghost.remove();
      });
      before.current = was;
    }
    setPage(next);
  };

  useIsomorphicLayoutEffect(() => {
    const b = belt.current, p = pill.current;
    if (!b || !p) return;
    const still = lessMotion(b);
    const was = before.current;
    before.current = null;
    const bb = b.getBoundingClientRect();
    if (was && !still)
      for (const el of b.querySelectorAll<HTMLElement>("[data-page-slot]")) {
        if (typeof el.animate !== "function") continue;
        const k = el.dataset.pageSlot!;
        const x = el.getBoundingClientRect().left - bb.left;
        const at = was.get(k);
        el.getAnimations().forEach((a) => a.cancel());
        if (at === undefined) {
          const wait = k.startsWith("gap") ? PAGER.gap : PAGER.arrive;
          const side = k === "gap-end" || Number(k) > page ? 1 : -1;
          el.animate([{ opacity: 0, transform: `translateX(${side * (el.offsetWidth + 2) * 0.5}px)` }, { opacity: 1, transform: "none" }], { duration: PAGER.glide - wait, delay: wait, easing: EASE.inOut, fill: "backwards" });
        } else if (Math.abs(at - x) > 0.5) el.animate([{ transform: `translateX(${at - x}px)` }, { transform: "none" }], { duration: PAGER.glide, easing: EASE.inOut });
      }
    /* the pill: on the current page's final place; it glides only if that place moved */
    const cur = b.querySelector<HTMLElement>("[aria-current=page]");
    if (!cur) return void (p.style.opacity = "0");
    const left = `${cur.offsetLeft}px`, w = `${cur.offsetWidth}px`;
    const moved = placed.current && (p.style.left !== left || p.style.width !== w);
    p.style.transition = moved && !still ? `left ${PAGER.glide}ms ${EASE.inOut}, width ${PAGER.glide}ms ${EASE.inOut}` : "none";
    p.style.left = left;
    p.style.width = w;
    p.style.opacity = "1";
    const skin = p.firstElementChild as HTMLElement | null;
    if (moved && !still && typeof skin?.animate === "function") {
      skin.getAnimations().forEach((a) => a.cancel());
      skin.animate([{ scale: "1 1" }, { scale: "1.1 .96", offset: 0.5 }, { scale: ".97 1.03", offset: 0.84 }, { scale: "1 1" }], { duration: PAGER.squash, easing: "linear" });
    }
    placed.current = true;
  }, [page, pages, narrow]);

  /* N and P from the table it sits under (never while typing) */
  const turn = React.useRef(go);
  useIsomorphicLayoutEffect(() => {
    turn.current = go;
  });
  React.useEffect(() => {
    const el = keysFrom?.current;
    if (!el) return;
    const on = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).closest?.("input,textarea,select,[contenteditable=true]")) return;
      const k = e.key.toLowerCase();
      if (k !== "n" && k !== "p") return;
      e.preventDefault();
      turn.current(page + (k === "n" ? 1 : -1));
    };
    el.addEventListener("keydown", on);
    return () => el.removeEventListener("keydown", on);
  }, [keysFrom, page]);

  const arrow = (dir: -1 | 1) => {
    const off = dir < 0 ? page <= 1 : page >= pages;
    return (
      <Tooltip label={dir < 0 ? L.previous : L.next}>
        <button
          type="button"
          aria-label={dir < 0 ? L.previous : L.next}
          aria-keyshortcuts={keysFrom ? (dir < 0 ? "P" : "N") : undefined}
          aria-disabled={off || undefined}
          onClick={() => !off && go(page + dir)}
          className={cn(
            HIT_AREA,
            `relative grid ${FIELD.width.sm} ${FIELD.height.sm} cursor-pointer place-items-center rounded-[var(--ns-radius-control-sm)] text-[var(--ns-ink-2)] outline-hidden [transition:color_var(--ns-time-fast),background-color_var(--ns-time-fast)] [&_svg]:size-[var(--ns-icon)] rtl:[&_svg]:-scale-x-100`,
            "hover:bg-[var(--ns-hover)] hover:text-[var(--ns-ink)] ns-focus",
            "aria-disabled:cursor-default aria-disabled:text-[var(--ns-ink-3)] aria-disabled:opacity-60 aria-disabled:hover:bg-transparent",
          )}
        >
          {dir < 0 ? <ChevronLeft aria-hidden /> : <ChevronRight aria-hidden />}
        </button>
      </Tooltip>
    );
  };
  const words = { from: n(from), to: n(to), total: n(total), page: n(page), pages: n(pages) };
  /* the range: the part through {to} rolls in ink, the rest stays quiet; the whole is said once a page turns */
  const cut = L.count.indexOf("{to}");
  const [rolls, rest] = cut < 0 ? [L.count, ""] : [L.count.slice(0, cut + 4), L.count.slice(cut + 4)];
  const said = (
    <span className="sr-only" aria-live="polite">
      {fill(L.count, words)}
    </span>
  );
  const setRoot = (el: HTMLDivElement | null) => {
    root.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) (ref as { current: HTMLDivElement | null }).current = el;
  };

  if (narrow) {
    const [head, tail = ""] = L.phone.split("{page}");
    return (
      <div ref={setRoot} data-slot="pagination" data-narrow="" className={cn("flex w-full min-w-0 items-center", className)}>
        {said}
        <RovingList as="nav" orientation="horizontal" skipEnds={1} rows="button:not([aria-hidden])" label={L.nav} className="flex w-full items-center justify-between gap-2">
          {arrow(-1)}
          <span aria-hidden className="inline-flex items-baseline text-[length:var(--ns-text-small)] whitespace-pre text-[var(--ns-ink-3)] tabular-nums">
            {fill(head ?? "", words)}
            <span className="text-[var(--ns-ink)]">
              <RollingNumber value={n(page)} />
            </span>
            {fill(tail, words)}
          </span>
          {arrow(1)}
        </RovingList>
      </div>
    );
  }
  return (
    <div ref={setRoot} data-slot="pagination" className={cn("flex w-full min-w-0 items-center justify-between gap-4", className)}>
      {said}
      <span aria-hidden data-slot="pagination-range" className="inline-flex items-baseline text-[length:var(--ns-text-small)] whitespace-pre text-[var(--ns-ink-3)] tabular-nums">
        <span className="text-[var(--ns-ink)]">
          <RollingNumber value={fill(rolls, words)} />
        </span>
        {fill(rest, words)}
      </span>
      <RovingList as="nav" orientation="horizontal" skipEnds={1} rows="button:not([aria-hidden])" label={L.nav} className="flex items-center gap-1">
        {arrow(-1)}
        <div ref={belt} data-slot="pagination-belt" className="relative flex items-center gap-0.5">
          <span ref={pill} aria-hidden className={`pointer-events-none absolute top-0 ${FIELD.height.sm} opacity-0`} style={{ left: 0 }}>
            <span data-slot="pagination-pill" className="block size-full rounded-[var(--ns-radius-control-sm)] bg-[var(--ns-raised)] shadow-[0_0_0_1px_var(--ns-line),0_1px_2px_rgb(0_0_0/.06)]" />
          </span>
          {slots.map((s) =>
            typeof s === "number" ? (
              <button
                key={s}
                data-page-slot={String(s)}
                type="button"
                aria-current={s === page ? "page" : undefined}
                aria-label={fill(L.page, { page: n(s) })}
                onClick={() => go(s)}
                style={{ minWidth: width }}
                className={cn(
                  HIT_AREA,
                  `relative grid ${FIELD.height.sm} cursor-pointer place-items-center rounded-[var(--ns-radius-control-sm)] px-1.5 text-[length:var(--ns-text-small)] tabular-nums outline-hidden [transition:color_var(--ns-time-fast),background-color_var(--ns-time-fast)]`,
                  "ns-focus",
                  s === page ? "text-[var(--ns-ink)]" : "text-[var(--ns-ink-3)] hover:bg-[var(--ns-hover)] hover:text-[var(--ns-ink)]",
                )}
              >
                {n(s)}
              </button>
            ) : (
              <span key={s} data-page-slot={s} aria-hidden style={{ minWidth: width }} className={`grid ${FIELD.height.sm} place-items-center text-[var(--ns-ink-3)]`}>
                <Ellipsis className="size-3" />
              </span>
            ),
          )}
        </div>
        {arrow(1)}
      </RovingList>
    </div>
  );
});

export { Pagination, PAGINATION_LABELS, type PaginationLabels, type PaginationProps };
