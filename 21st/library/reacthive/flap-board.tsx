"use client";

import { useEffect, useRef } from "react";

type Props = {
  /** Sets of rows the board cycles through; each row is padded or cut to the board's width. */
  sets: string[][];
  /** Characters per row. */
  columns?: number;
  /** Seconds each set stays before the board flips to the next. 0 holds the first. */
  interval?: number;
  /** Milliseconds per flap. */
  speed?: number;
  /** Optional second message per row of the current set, shown while that row is hovered. */
  alternates?: (string | undefined)[][];
  className?: string;
};

// The order the flaps turn through. Digits come first, so times settle quickest.
const CHARS = " 0123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZ.,-/&!?'";
const pad = (s: string, n: number) => (s.toUpperCase() + " ".repeat(n)).slice(0, n);
const idx = (c: string) => Math.max(0, CHARS.indexOf(c));

type Cell = {
  el: HTMLElement;
  top: HTMLElement;
  bottom: HTMLElement;
  flapTop: HTMLElement;
  flapBottom: HTMLElement;
  now: string;
  target: string;
  busy: boolean;
};

/**
 * A split-flap board, like an old departures board. Each character is a flap that turns over through the
 * alphabet to reach its next letter, so a change runs across the board in a ripple of flips, every cell on its
 * own count. It cycles through sets of rows, flips straight to the next set on a click, and a hovered row turns
 * over to its second message.
 */
export function FlapBoard({
  sets,
  columns = 18,
  interval = 6,
  speed = 55,
  alternates,
  className = "",
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const settings = useRef({ speed });
  useEffect(() => {
    settings.current = { speed };
  });
  const rows = Math.max(...sets.map((s) => s.length));

  useEffect(() => {
    const el = host.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cells: Cell[][] = [...el.querySelectorAll<HTMLElement>("[data-row]")].map((row) =>
      [...row.querySelectorAll<HTMLElement>("[data-cell]")].map((c) => ({
        el: c,
        top: c.querySelector("[data-top]")!,
        bottom: c.querySelector("[data-bottom]")!,
        flapTop: c.querySelector("[data-flap-top]")!,
        flapBottom: c.querySelector("[data-flap-bottom]")!,
        now: " ",
        target: " ",
        busy: false,
      })),
    );
    let live = true;
    const set = (node: HTMLElement, ch: string) => {
      (node.firstElementChild as HTMLElement).textContent = ch;
    };

    // One flap: the top half of the old letter falls away to show the new one's top, then the new bottom half
    // swings down over the old bottom.
    const flip = (c: Cell, next: string) =>
      new Promise<void>((done) => {
        const d = settings.current.speed;
        set(c.top, next);
        set(c.flapTop, c.now);
        set(c.flapBottom, next);
        c.flapTop.style.visibility = "visible";
        const a = c.flapTop.animate(
          {
            transform: ["rotateX(0deg)", "rotateX(-90deg)"],
            filter: ["brightness(1)", "brightness(0.6)"],
          },
          { duration: d * 0.5, easing: "cubic-bezier(0.55, 0, 1, 0.45)" },
        );
        a.onfinish = () => {
          c.flapTop.style.visibility = "hidden";
          c.flapBottom.style.visibility = "visible";
          const b = c.flapBottom.animate(
            {
              transform: ["rotateX(90deg)", "rotateX(0deg)"],
              filter: ["brightness(1.4)", "brightness(1)"],
            },
            { duration: d * 0.5, easing: "cubic-bezier(0, 0.55, 0.45, 1)" },
          );
          b.onfinish = () => {
            set(c.bottom, next);
            c.flapBottom.style.visibility = "hidden";
            c.now = next;
            done();
          };
        };
      });

    // A cell runs forward through the alphabet to its target, one flap at a time.
    const run = async (c: Cell, delay: number) => {
      if (c.busy) return;
      c.busy = true;
      await new Promise((r) => setTimeout(r, delay));
      while (live && c.now !== c.target) {
        if (reduced) {
          set(c.top, c.target);
          set(c.bottom, c.target);
          c.now = c.target;
          break;
        }
        await flip(c, CHARS[(idx(c.now) + 1) % CHARS.length]);
      }
      c.busy = false;
      // The target may have changed while it was turning.
      if (live && c.now !== c.target) run(c, 0);
    };

    const show = (lines: string[], only?: number) => {
      cells.forEach((row, r) => {
        if (only !== undefined && r !== only) return;
        const text = pad(lines[r] ?? "", columns);
        row.forEach((c, i) => {
          c.target = text[i];
          // A ripple from the left, a little loose, so it never reads as one block.
          run(c, i * 28 + r * 60 + Math.random() * 90);
        });
      });
    };

    let current = 0;
    show(sets[0]);
    let timer = 0;
    const next = () => {
      current = (current + 1) % sets.length;
      show(sets[current]);
    };
    const loop = () => {
      clearInterval(timer);
      if (interval > 0 && sets.length > 1) timer = window.setInterval(next, interval * 1000);
    };
    loop();
    const onClick = () => {
      next();
      loop();
    };
    el.addEventListener("click", onClick);

    // A hovered row turns over to its second message, and back when the pointer leaves.
    const rowEls = [...el.querySelectorAll<HTMLElement>("[data-row]")];
    const enter = rowEls.map((row, r) => () => {
      const alt = alternates?.[current]?.[r];
      if (alt) show(Object.assign([], sets[current], { [r]: alt }), r);
    });
    const leave = rowEls.map((_, r) => () => {
      if (alternates?.[current]?.[r]) show(sets[current], r);
    });
    rowEls.forEach((row, r) => {
      row.addEventListener("pointerenter", enter[r]);
      row.addEventListener("pointerleave", leave[r]);
    });
    return () => {
      live = false;
      clearInterval(timer);
      el.removeEventListener("click", onClick);
      rowEls.forEach((row, r) => {
        row.removeEventListener("pointerenter", enter[r]);
        row.removeEventListener("pointerleave", leave[r]);
      });
    };
  }, [sets, columns, interval, alternates]);

  const half = "absolute inset-x-0 overflow-hidden bg-[var(--flap,#1b1b1d)]";
  const glyph = "absolute inset-x-0 h-[2em] text-center leading-[2em]";
  return (
    <div
      ref={host}
      role="img"
      aria-label={sets[0].join(". ")}
      className={`inline-grid cursor-pointer gap-[0.18em] select-none ${className}`}
    >
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} data-row className="flex gap-[0.08em]">
          {Array.from({ length: columns }, (_, i) => (
            <span
              key={i}
              data-cell
              aria-hidden="true"
              className="relative block h-[2em] w-[1.35em] [perspective:6em]"
            >
              <span data-top className={`${half} top-0 h-[1em] rounded-t-[0.14em]`}>
                <span className={`${glyph} top-0`}> </span>
              </span>
              <span data-bottom className={`${half} bottom-0 h-[1em] rounded-b-[0.14em]`}>
                <span className={`${glyph} -top-[1em]`}> </span>
              </span>
              <span
                data-flap-top
                className={`${half} invisible top-0 h-[1em] origin-bottom rounded-t-[0.14em] [backface-visibility:hidden]`}
              >
                <span className={`${glyph} top-0`}> </span>
              </span>
              <span
                data-flap-bottom
                className={`${half} invisible bottom-0 h-[1em] origin-top rounded-b-[0.14em] [backface-visibility:hidden]`}
              >
                <span className={`${glyph} -top-[1em]`}> </span>
              </span>
              {/* Light on the top flap, shade on the bottom one, and the split between them. */}
              <span className="pointer-events-none absolute inset-0 rounded-[0.14em] bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0)_48%,rgba(0,0,0,0.22)_52%,rgba(0,0,0,0.06))]" />
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-black/70" />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
