"use client";

/**
 * Driftwall © 2026 Christian Katzmann. MIT.
 * Origin: the tool wall on https://ktzm.dk/ai.
 * A wall of marks that drifts sideways and changes lanes. Keep this notice with copies.
 */
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";

export type DriftwallItem = {
  /** Unique. Also the React key and the value of `data-driftwall-item`. */
  id: string;
  /** What drifts: an image element, an inline SVG, a word, a small card. */
  node: ReactNode;
  /** Accessible name and tooltip. Without one the item is decoration. */
  label?: string;
  /** Wraps the item in a link. Omit and the item is not interactive. */
  href?: string;
};

export type DriftwallLinkProps = {
  href: string;
  children: ReactNode;
  title?: string;
  "aria-label"?: string;
};

export type DriftwallStyle = CSSProperties & {
  "--dw-surface"?: string;
  "--dw-ink"?: string;
  "--dw-border"?: string;
  "--dw-radius"?: string;
  /** Opacity of a mark nobody is pointing at. `1` turns the wake off. */
  "--dw-rest"?: string;
};

export type DriftwallProps = {
  items: DriftwallItem[];
  /** Horizontal tracks. The dial that sets how long a mark waits off-screen. */
  lanes?: number;
  /** Pixels per second for the middle lane. The others are spread either side of it. */
  speed?: number;
  direction?: "left" | "right";
  /** Fixed cell width in px. Omit and it is read from the container. */
  itemWidth?: number;
  /** Roughly how many cells fit across, when `itemWidth` is not given. */
  across?: number;
  /** Clamps on the width read from the container. */
  minItemWidth?: number;
  maxItemWidth?: number;
  /** Trailing space after each cell, as a fraction of its width. Also the queue depth. */
  gap?: number;
  /** Width of the fade at the left and right edges, in px. `0` turns it off. */
  fade?: number;
  /** What the drift slows to while a pointer is inside the wall. `1` turns that off. */
  hoverPace?: number;
  /** Accessible name for the list. */
  label?: string;
  /** Supply your router's link. Defaults to `<a>`. */
  renderLink?: (props: DriftwallLinkProps) => ReactNode;
  className?: string;
  style?: DriftwallStyle;
};

type Cell = { x: number; lane: number };

/** 1 / φ. Successive multiples of it never fall into step with each other. */
const PHI = 0.6180339887498949;

/**
 * One lane's share of the speed.
 *
 * Lanes at the same speed read as a single sliding sheet, so each is scaled by
 * a factor spread either side of 1 and taken from the golden ratio: for any
 * lane count at all, no two land on the same number and none is a simple
 * multiple of another. A hand-written list of six values only works until
 * someone asks for seven.
 */
const paceOf = (lane: number) => 0.72 + 0.56 * (((lane + 1) * PHI) % 1);

/** `useLayoutEffect` warns when React renders this on a server. */
const useMeasure = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * A wall of marks that drifts sideways and changes lanes.
 *
 * This cannot be a CSS marquee, and the difference is the whole point. A
 * marquee row is a fixed strip that loops, so whatever leaves the right of a
 * row is the same thing that comes back into that row, in the same company,
 * for as long as the page is open. To land somewhere else a mark has to be
 * tracked on its own, so every one of them is absolutely positioned and
 * carries its own x and lane.
 *
 * On exit it is dealt to the emptiest other lane. "Other" is the requirement,
 * and it is what keeps the wall from repeating itself. "Emptiest" is what
 * stops the marks piling up: the target is the lane whose trailing item sits
 * furthest along, and the mark is placed a clear span behind that item. Two
 * marks can therefore never overlap, and no lane starves while another queues.
 *
 * Positions live in a ref and are written straight to `style.transform`.
 * Putting thirty items through React state at 60fps would re-render the wall
 * every frame for no benefit.
 */
export function Driftwall({
  items,
  lanes = 5,
  speed = 26,
  direction = "right",
  itemWidth,
  across = 5.3,
  minItemWidth = 110,
  maxItemWidth = 200,
  gap = 0.15,
  fade = 48,
  hoverPace = 0.12,
  label = "Logos",
  renderLink,
  className,
  style,
}: DriftwallProps) {
  const scope = "dw-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const boxRef = useRef<HTMLUListElement>(null);
  const nodes = useRef<(HTMLLIElement | null)[]>([]);
  const cells = useRef<Cell[]>([]);
  /** The drift multiplier, eased rather than switched. */
  const rate = useRef(1);
  /**
   * Two ways to ask the wall to wait, and they are not the same request. A
   * pointer wants it slow enough to catch; a keyboard needs it stopped, because
   * a link that is still moving at any speed is a link that cannot be tabbed
   * to and then clicked.
   */
  const hovered = useRef(false);
  const focused = useRef(false);

  /**
   * Re-deal when the set changes, not when the caller re-renders. An inline
   * array literal is a new array on every render, and re-laying out the wall
   * on each of those would jump every mark back to the edge it started from.
   */
  const key = items.map((item) => item.id).join(" ");
  const count = items.length;
  const rows = Math.max(1, Math.round(lanes));

  const hold = useCallback((which: "hovered" | "focused", on: boolean) => {
    (which === "hovered" ? hovered : focused).current = on;
  }, []);

  useMeasure(() => {
    const box = boxRef.current;
    if (!box) return;

    const dir = direction === "left" ? -1 : 1;

    let width = 0;
    let laneHeight = 0;
    let cellWidth = 0;
    let span = 0;
    let still = false;
    let frame = 0;
    let last = 0;
    let running = false;

    const paint = () => {
      cells.current.forEach((cell, i) => {
        const node = nodes.current[i];
        if (node) {
          node.style.transform = `translate3d(${Math.round(cell.x * 100) / 100}px, ${cell.lane * laneHeight}px, 0)`;
        }
      });
    };

    /** The size of a cell, and where the cells start. */
    const layout = () => {
      const rect = box.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      laneHeight = rect.height / rows;
      // Wide enough to read a lockup, and it sets the gap: fewer per lane means
      // a longer wait before any one mark comes round again.
      cellWidth =
        itemWidth ?? Math.min(maxItemWidth, Math.max(minItemWidth, width / across));

      if (still) {
        // Nothing is going to move, so the queue waiting off the edge would be
        // marks the reader never sees. Everything gets a place on a centred
        // grid instead, narrowing the cells if that is what it takes to fit.
        const columns = Math.max(1, Math.ceil(count / rows));
        cellWidth = Math.min(cellWidth, width / columns);
        const left = (width - cellWidth * columns) / 2;
        cells.current = items.map((_, i) => ({
          lane: i % rows,
          x: left + Math.floor(i / rows) * cellWidth,
        }));
      } else {
        // The trailing gap is also queue depth: every pixel of it is time a
        // mark spends waiting off-screen.
        span = cellWidth * (1 + gap);

        // Deal back from the leading edge, so the wall starts full and any
        // spare marks are already queued off the other side.
        //
        // Two rules in order, because they answer different questions. First,
        // cover the wall: a lane that does not reach the far edge yet is short
        // of marks, and filling those comes before anything else, or the page
        // opens with a hole in it. Only then are the spares handed out, and
        // those go by time rather than by count: lanes run at different speeds,
        // so an equal share of the marks is not an equal share of the work, and
        // the fastest lane is the one that will run dry first.
        const queued = new Array<number>(rows).fill(0);
        cells.current = items.map(() => {
          let lane = -1;
          let short = false;
          let rank = 0;
          for (let r = 0; r < rows; r++) {
            const bare = queued[r] < width;
            // Pixels while a lane is still short, seconds once it is covered.
            const value = bare ? queued[r] : queued[r] / paceOf(r);
            const better =
              lane < 0 || (bare && !short) || (bare === short && value < rank);
            if (better) {
              lane = r;
              short = bare;
              rank = value;
            }
          }
          // The lane offset stops the columns lining up on load.
          const behind = queued[lane] + span - (lane * span) / rows;
          queued[lane] += span;
          return { lane, x: dir > 0 ? width - behind : behind - cellWidth };
        });
      }

      // Two paddings, because they do different jobs. The vertical one decides
      // how big a square mark gets to be, since its height is what limits it,
      // and 11% leaves a mark filling most of its lane. The horizontal one is
      // the air between neighbours, which a wide lockup needs more of.
      const padY = Math.round(laneHeight * 0.11);
      const padX = Math.round(cellWidth * 0.09);
      items.forEach((_, i) => {
        const node = nodes.current[i];
        if (node) {
          node.style.width = `${cellWidth}px`;
          node.style.height = `${laneHeight}px`;
          node.style.padding = `${padY}px ${padX}px`;
          // React wrote a lane on this node when it rendered; the deal above
          // may have put the mark somewhere else.
          node.dataset.driftwallLane = String(cells.current[i].lane);
        }
      });
      paint();
      box.dataset.driftwallReady = "true";
    };

    /** The trailing edge of a lane: the last x its queue reaches back to. */
    const trailing = (lane: number, skip: number) => {
      let edge = dir > 0 ? Infinity : -Infinity;
      cells.current.forEach((cell, i) => {
        if (i === skip || cell.lane !== lane) return;
        if (dir > 0 ? cell.x < edge : cell.x > edge) edge = cell.x;
      });
      return edge;
    };

    const step = (now: number) => {
      frame = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;

      // Eased, not switched. A wall that stops dead under the pointer reads as
      // broken; one that slows reads as making room. 0.18s is the time
      // constant, so any change is over in about half a second.
      const wanted = focused.current
        ? 0
        : hovered.current
          ? Math.max(0, Math.min(1, hoverPace))
          : 1;
      rate.current += (wanted - rate.current) * (1 - Math.exp(-dt / 0.18));

      cells.current.forEach((cell, i) => {
        cell.x += dir * speed * paceOf(cell.lane) * rate.current * dt;
        const gone = dir > 0 ? cell.x > width : cell.x < -cellWidth;
        if (!gone) return;

        // Off the end. Pick any lane but this one, preferring whichever has the
        // most room behind it. With a single lane there is no other one, and
        // the mark goes back behind its own queue.
        let target = cell.lane;
        let best = dir > 0 ? -Infinity : Infinity;
        for (let lane = 0; lane < rows; lane++) {
          if (lane === cell.lane && rows > 1) continue;
          const edge = trailing(lane, i);
          if (dir > 0 ? edge > best : edge < best) {
            best = edge;
            target = lane;
          }
        }
        cell.lane = target;
        // Never in front of the queue already waiting in that lane. An empty
        // lane returns an infinite edge, which is what the clamp is for.
        cell.x =
          dir > 0 ? Math.min(-cellWidth, best - span) : Math.max(width, best + span);
        const node = nodes.current[i];
        if (node) node.dataset.driftwallLane = String(target);
      });

      paint();
      if (running) frame = requestAnimationFrame(step);
    };

    const start = () => {
      if (running || still) return;
      running = true;
      last = 0;
      frame = requestAnimationFrame(step);
    };
    const stop = () => {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    // The host page may already be running a canvas or two. This loop has no
    // business burning frames while the wall is nowhere near the screen.
    const io = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) start();
      else stop();
    });
    const ro = new ResizeObserver(() => layout());

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const settle = () => {
      stop();
      // A requestAnimationFrame loop is invisible to the stylesheet's
      // reduced-motion rule, so it has to opt out here. Read live, because a
      // reader can turn the preference on while the page is open.
      still = calm.matches;
      rate.current = 1;
      layout();
      if (!still) start();
    };

    settle();
    calm.addEventListener("change", settle);
    io.observe(box);
    ro.observe(box);

    return () => {
      stop();
      calm.removeEventListener("change", settle);
      io.disconnect();
      ro.disconnect();
    };
  }, [
    key,
    count,
    rows,
    speed,
    direction,
    itemWidth,
    across,
    minItemWidth,
    maxItemWidth,
    gap,
    hoverPace,
  ]);

  // Touch has no hover: a tap fires pointerenter and nothing ever fires the
  // leave, which would strand the wall at a crawl for the rest of the visit.
  const hoverable = () =>
    typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches;

  const edge = `${Math.max(0, fade)}px`;

  return (
    <>
      {/* Outside the list, not in it: a `<ul>` may only contain list items,
          and a stylesheet parked among them is markup no validator accepts. */}
      <style>{`
.${scope}{position:relative;display:block;overflow:hidden;margin:0;padding:0;list-style:none;contain:layout paint;
 color:var(--dw-ink,#1b1c1e);background:var(--dw-surface,rgba(255,255,255,.75));
 border:1px solid var(--dw-border,rgba(255,255,255,.5));border-radius:var(--dw-radius,22px);
 opacity:0;transition:opacity .45s ease}
.${scope}[data-driftwall-ready]{opacity:1}
.${scope}[data-driftwall-fade]{-webkit-mask-image:linear-gradient(90deg,transparent,#000 ${edge},#000 calc(100% - ${edge}),transparent);mask-image:linear-gradient(90deg,transparent,#000 ${edge},#000 calc(100% - ${edge}),transparent)}
.${scope}>li{position:absolute;left:0;top:0;display:flex;align-items:center;justify-content:center}
.${scope}>li>*{display:flex;align-items:center;justify-content:center;width:100%;height:100%;
 color:inherit;text-decoration:none;opacity:var(--dw-rest,.86);
 transition:opacity .3s ease,transform .3s cubic-bezier(.22,1,.36,1)}
.${scope} img,.${scope} svg{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain}
.${scope}>li>a{cursor:pointer}
.${scope}>li>*:hover,.${scope}>li>a:focus-visible{opacity:1;transform:scale(1.08)}
.${scope}>li>a:focus-visible{outline:2px solid currentColor;outline-offset:4px;border-radius:8px}
@media (prefers-reduced-motion:reduce){.${scope}{transition:none}.${scope}>li>*{transition:none}
 .${scope}>li>*:hover,.${scope}>li>a:focus-visible{transform:none}}
`}</style>
      <ul
        ref={boxRef}
        data-driftwall=""
        data-driftwall-fade={fade > 0 ? "" : undefined}
        // Safari drops list semantics from a list with no markers unless the
        // role is written out.
        role="list"
        aria-label={label}
        className={[scope, className].filter(Boolean).join(" ")}
        style={style}
        onPointerEnter={() => {
          if (hoverable()) hold("hovered", true);
        }}
        onPointerLeave={() => hold("hovered", false)}
        // Not a slow-down: a full stop, for as long as anything inside has focus.
        onFocusCapture={() => hold("focused", true)}
        onBlurCapture={() => hold("focused", false)}
      >
        {items.map((item, i) => (
          <li
            key={item.id}
            ref={(el) => {
              nodes.current[i] = el;
            }}
            data-driftwall-item={item.id}
            data-driftwall-lane={i % rows}
          >
            {item.href ? (
              renderLink ? (
                renderLink({
                  href: item.href,
                  children: item.node,
                  title: item.label,
                  "aria-label": item.label,
                })
              ) : (
                <a href={item.href} title={item.label} aria-label={item.label}>
                  {item.node}
                </a>
              )
            ) : (
              <span title={item.label}>{item.node}</span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export default Driftwall;
