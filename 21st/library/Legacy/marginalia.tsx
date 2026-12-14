"use client";

/**
 * Marginalia © 2026 Christian Katzmann. MIT.
 * Origin: the /works index on https://ktzm.dk.
 * A margin that reads whatever the scroll is looking at. Keep this notice with copies.
 */
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export type MarginaliaFact = { label: string; values: string[] };

export type MarginaliaItem = {
  /** Also the row's element id, so `#id` in the address bar opens on this row. */
  id: string;
  title: string;
  summary?: string;
  facts?: MarginaliaFact[];
  /** Wraps the card in a link. Omit for cards the reader operates rather than follows. */
  href?: string;
  /** Panel link text. Defaults to the title. */
  linkLabel?: string;
  /** The card itself. An image, a canvas, a live widget, a block of text. */
  media: ReactNode;
  /** CSS `aspect-ratio` for the frame, e.g. `"16 / 10"`. Omit to let the media set the height. */
  aspect?: string;
};

export type MarginaliaStyle = CSSProperties & {
  "--mg-ink"?: string;
  "--mg-muted"?: string;
  "--mg-faint"?: string;
  "--mg-surface"?: string;
  "--mg-wash"?: string;
  "--mg-radius"?: string;
};

export type MarginaliaLinkProps = {
  href: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
};

export type MarginaliaProps = {
  items: MarginaliaItem[];
  /** Optional sticky column to the left of the panel. A logo, a back link, a filter. */
  rail?: ReactNode;
  railWidth?: number;
  panelWidth?: number;
  /** Space between the three columns. This gutter is what makes the page read as two things side by side. */
  gutter?: number;
  /** Space between card rows. */
  gap?: number;
  /** Distance from the top of the scroll container the panel parks at. */
  stickyTop?: number;
  /** Pixels the cards run past the right edge. Needs a clipping ancestor. See README. */
  bleed?: number;
  /** Container width, in px, at which the margin appears. Below it, cards stack and caption themselves. */
  breakpoint?: number;
  /** Open on the row named by `location.hash`. */
  anchorHash?: boolean;
  onActiveChange?: (item: MarginaliaItem, index: number) => void;
  /** Supply your router's link. Defaults to `<a>`. */
  renderLink?: (props: MarginaliaLinkProps) => ReactNode;
  className?: string;
  style?: MarginaliaStyle;
};

/**
 * The nearest ancestor that actually scrolls. Read once per layout rather than
 * per frame: `getComputedStyle` up a deep tree is not something to do at 120Hz.
 */
function scrollParent(element: HTMLElement): HTMLElement | null {
  for (let p = element.parentElement; p; p = p.parentElement) {
    const overflow = getComputedStyle(p).overflowY;
    if (/(auto|scroll)/.test(overflow) && p !== document.body && p !== document.documentElement) return p;
  }
  return null;
}

const isExternal = (href: string) => /^[a-z][a-z0-9+.-]*:|^\/\//i.test(href);

function Anchor({ href, children, className, style, ...rest }: MarginaliaLinkProps) {
  const out = isExternal(href);
  return (
    <a
      href={href}
      className={className}
      style={style}
      {...(out ? { target: "_blank", rel: "noopener noreferrer" } : null)}
      {...rest}
    >
      {children}
    </a>
  );
}

/** The glyph on an outbound link. */
function LinkOut() {
  return (
    <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden style={{ marginLeft: 4, flexShrink: 0 }}>
      <path
        d="M3.5 8.5 8.5 3.5M4.6 3.4h4.1v4.1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Marginalia({
  items,
  rail,
  railWidth = rail ? 110 : 0,
  panelWidth = 334,
  gutter = 72,
  gap = 10,
  stickyTop = 100,
  bleed = 0,
  breakpoint = 1180,
  anchorHash = true,
  onActiveChange,
  renderLink,
  className,
  style,
}: MarginaliaProps) {
  const uid = `mg-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [active, setActive] = useState(0);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const root = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = root.current;
    if (!host) return;

    let scroller = scrollParent(host);
    let frame = 0;
    /** Scroll position at which the end rule last fired, or -1 while it is not holding. */
    let endHold = -1;

    /** The panel names whichever card owns the middle of the visible box. */
    const pick = () => {
      const els = cards.current.filter(Boolean) as HTMLDivElement[];
      if (!els.length) return;
      const box = scroller
        ? scroller.getBoundingClientRect()
        : { top: 0, height: window.innerHeight };
      const mid = box.top + box.height / 2;

      let best = 0;
      let bestDistance = Infinity;
      els.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - mid);
        if (d < bestDistance) {
          bestDistance = d;
          best = i;
        }
      });

      /**
       * The middle line cannot reach the ends of a list whose cards are shorter
       * than the screen: scrolled to the bottom, the centre still sits on the
       * second-to-last card, and the last one can never be named. So the two
       * extremes are answered by where the scroll is rather than by the centre.
       * Guarded on the card actually being in the box, because a list that ends
       * halfway down a long page must not claim the page's own last pixel.
       *
       * Content can also grow under a reader who is already at the end: a font
       * swaps in, an image arrives, and the end moves away without any scroll.
       * So once the end rule has fired it holds until the reader scrolls back
       * up past where it fired, or the last card leaves the box.
       */
      const surface = scroller ?? document.scrollingElement;
      if (surface) {
        const top = surface.scrollTop;
        const last = els.length - 1;
        const atTop = top <= 2;
        const atEnd = top + surface.clientHeight >= surface.scrollHeight - 2;
        const lastInside = els[last].getBoundingClientRect().bottom <= box.top + box.height + 1;
        const holding = endHold >= 0 && top >= endHold && lastInside;
        if (atTop && els[0].getBoundingClientRect().top >= box.top - 1) best = 0;
        else if ((atEnd && lastInside) || holding) best = last;
        endHold = best === last && (atEnd || holding) ? (holding ? endHold : top) : -1;
      }

      setActive((prev) => (prev === best ? prev : best));
    };

    /**
     * One measurement per frame however many events arrive. A trackpad can fire
     * scroll faster than the screen repaints, and every extra pass is a full
     * layout read across every card in the list.
     */
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        pick();
      });
    };

    const relayout = () => {
      scroller = scrollParent(host);
      schedule();
    };

    /**
     * Captured on the document rather than bound to one element. Scroll does not
     * bubble, so a list inside a scrolling panel inside a scrolling page has to
     * be caught on the way down or the panel sits on card one forever.
     */
    document.addEventListener("scroll", schedule, { capture: true, passive: true });
    window.addEventListener("resize", relayout);

    const observer = new ResizeObserver(schedule);
    observer.observe(host);

    const first = requestAnimationFrame(() => {
      if (anchorHash && window.location.hash.length > 1) {
        const id = decodeURIComponent(window.location.hash.slice(1));
        cards.current.find((card) => card?.id === id)?.scrollIntoView({ block: "start" });
      }
      pick();
    });

    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("scroll", schedule, { capture: true });
      window.removeEventListener("resize", relayout);
    };
  }, [anchorHash, items.length]);

  const changed = useRef(onActiveChange);
  changed.current = onActiveChange;
  useEffect(() => {
    const item = items[active];
    if (item) changed.current?.(item, active);
  }, [active, items]);

  const current = items[active] ?? items[0];
  const Link = renderLink ?? Anchor;

  const columns = railWidth > 0 ? `${railWidth}px ${panelWidth}px 1fr` : `${panelWidth}px 1fr`;
  const panelColumn = railWidth > 0 ? "2 / 3" : "1 / 2";
  const cardColumn = railWidth > 0 ? 3 : 2;

  if (!current) return null;

  return (
    <div
      className={className}
      style={{ containerType: "inline-size", ...style }}
    >
      <style>{`
.${uid}{position:relative;isolation:isolate;display:grid;grid-template-columns:1fr;row-gap:${gap}px;}
.${uid} *{box-sizing:border-box;}
.${uid}-rail,.${uid}-panel{display:none;}
.${uid}-line{font-size:16px;line-height:1.35;margin:0;}
.${uid}-card{position:relative;isolation:isolate;display:grid;width:100%;overflow:hidden;border-radius:var(--mg-radius,24px);background:var(--mg-surface,rgba(0,0,0,.045));}
.${uid}-media{grid-area:1/1;position:relative;min-width:0;transition:transform .9s cubic-bezier(.2,.8,.2,1);}
.${uid}-wash{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(110% 80% at 12% 0%,var(--mg-wash,rgba(255,255,255,.16)),transparent 75%);transition:opacity .45s cubic-bezier(.2,.6,.2,1);}
.${uid}-follow{display:block;width:100%;color:inherit;text-decoration:none;}
.${uid}-follow:hover .${uid}-wash,.${uid}-follow:focus-visible .${uid}-wash{opacity:1;}
.${uid}-follow:hover .${uid}-media{transform:scale(1.025);}
.${uid}-follow:focus-visible{outline:2px solid currentColor;outline-offset:4px;border-radius:var(--mg-radius,24px);}
.${uid}-caption{display:flex;flex-direction:column;gap:3px;padding:12px 2px 10px;}
.${uid}-facts{display:flex;flex-wrap:wrap;column-gap:14px;row-gap:2px;margin-top:5px;}
.${uid}-fact{white-space:nowrap;}
.${uid}-out{display:inline-flex;width:fit-content;align-items:center;color:inherit;text-decoration:none;}
.${uid}-out:hover{text-decoration:underline;text-underline-offset:3px;}
@keyframes ${uid}-in{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:none;}}
.${uid}-group{display:flex;flex-direction:column;animation:${uid}-in .34s cubic-bezier(.22,.61,.36,1) both;animation-delay:var(--mg-delay,0ms);}
@media (prefers-reduced-motion:reduce){.${uid}-group{animation:none;}.${uid}-follow:hover .${uid}-media{transform:none;}}
@container (min-width:${breakpoint}px){
  .${uid}{grid-template-columns:${columns};column-gap:${gutter}px;}
  .${uid}-rail{display:block;grid-column:1/2;grid-row:1/span var(--mg-rows);}
  .${uid}-rail-inner{position:sticky;top:${stickyTop}px;}
  .${uid}-panel{display:block;position:absolute;inset:0;z-index:0;grid-column:${panelColumn};grid-row:1/span var(--mg-rows);}
  .${uid}-panel-inner{position:sticky;top:${stickyTop}px;}
  .${uid}-row{grid-column:${cardColumn};grid-row:var(--mg-row);margin-inline-end:-${bleed}px;}
  .${uid}-caption{display:none;}
}
      `}</style>

      <div ref={root} className={uid} style={{ ["--mg-rows" as string]: items.length }}>
        {rail ? (
          <div className={`${uid}-rail`}>
            <div className={`${uid}-rail-inner`}>{rail}</div>
          </div>
        ) : null}

        {/*
          Absolute across every card row, so the sticky child travels the whole
          list instead of being released at the end of row one.

          `${panelColumn}`, not a bare column number. For an absolutely positioned
          grid child an `auto` end line resolves to the grid's padding edge, not
          to a single track, and the panel silently becomes as wide as the list.
        */}
        <div className={`${uid}-panel`}>
          <div className={`${uid}-panel-inner`}>
            {/*
              Keyed on the item, so every change remounts this block and the
              entrance runs again. There is no exit: the outgoing text is gone on
              the same frame the new one starts, which is what makes it read as a
              snap to the next card rather than a dissolve between two.
            */}
            <div key={current.id} style={{ display: "flex", flexDirection: "column", gap: 20, width: panelWidth }}>
              <div className={`${uid}-group`} style={{ gap: 8 }}>
                <p className={`${uid}-line`} style={{ fontWeight: 500, color: "var(--mg-ink, inherit)" }}>
                  {current.title}
                </p>
                {current.summary ? (
                  <p className={`${uid}-line`} style={{ color: "var(--mg-muted, rgba(0,0,0,.62))" }}>
                    {current.summary}
                  </p>
                ) : null}
              </div>

              {current.facts?.length ? (
                <div className={`${uid}-group`} style={{ gap: 12, ["--mg-delay" as string]: "50ms" }}>
                  {current.facts.map((fact) => (
                    <div key={fact.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <p className={`${uid}-line`} style={{ color: "var(--mg-faint, rgba(0,0,0,.4))" }}>
                        {fact.label}
                      </p>
                      <p className={`${uid}-line`} style={{ color: "var(--mg-ink, inherit)" }}>
                        {fact.values.join(", ")}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}

              {/*
                Only when there is somewhere to go. A row that repeats the name and
                points at the page you are on is a dead end dressed as a link.
              */}
              {current.href ? (
                <div className={`${uid}-group`} style={{ ["--mg-delay" as string]: "100ms" }}>
                  <Link href={current.href} className={`${uid}-line ${uid}-out`}>
                    {current.linkLabel ?? current.title}
                    <LinkOut />
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {items.map((item, i) => {
          /*
            The media sits in its own layer so that hover can lift it while the
            frame holds still, and the wash is light arriving from the top left
            rather than a scrim over the whole picture. The card is a grid so
            the layer fills a frame sized by `aspect` and hugs one that is not.
          */
          const frame = (
            <div className={`${uid}-card`} style={item.aspect ? { aspectRatio: item.aspect } : undefined}>
              <div className={`${uid}-media`}>{item.media}</div>
              <div className={`${uid}-wash`} />
            </div>
          );

          return (
            <div
              key={item.id}
              id={item.id}
              data-marginalia-row={item.id}
              className={`${uid}-row`}
              ref={(el) => {
                cards.current[i] = el;
              }}
              style={{ zIndex: 1, scrollMarginTop: stickyTop, ["--mg-row" as string]: i + 1 }}
            >
              {item.href ? (
                <Link
                  href={item.href}
                  className={`${uid}-follow`}
                  aria-label={item.summary ? `${item.title}: ${item.summary}` : item.title}
                >
                  {frame}
                </Link>
              ) : (
                frame
              )}

              {/*
                Below the breakpoint the margin is gone, and a card with no name is
                a picture of nothing. The panel moves under the card as a caption:
                title, summary, and the facts run together on one wrapping line.
                The link is not repeated, because the card itself is the link.
              */}
              <div className={`${uid}-caption`}>
                <p className={`${uid}-line`} style={{ fontWeight: 500, color: "var(--mg-ink, inherit)" }}>{item.title}</p>
                {item.summary ? (
                  <p className={`${uid}-line`} style={{ color: "var(--mg-muted, rgba(0,0,0,.62))" }}>
                    {item.summary}
                  </p>
                ) : null}
                {item.facts?.length ? (
                  <p className={`${uid}-line ${uid}-facts`}>
                    {item.facts.map((fact) => (
                      <span key={fact.label} className={`${uid}-fact`}>
                        <span style={{ color: "var(--mg-faint, rgba(0,0,0,.4))" }}>{fact.label} </span>
                        <span style={{ color: "var(--mg-ink, inherit)" }}>{fact.values.join(", ")}</span>
                      </span>
                    ))}
                  </p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
