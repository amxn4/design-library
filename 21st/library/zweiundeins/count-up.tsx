"use client";

import * as React from "react";

export interface CountUpProps extends Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  "children"
> {
  /** The number to arrive at. */
  value: number;
  /** Where the count starts the first time it is seen. */
  from?: number;
  /** Fixed digits after the decimal mark, kept for every frame so the width stays put. */
  decimals?: number;
  /** Length of the count in milliseconds. */
  duration?: number;
  /** Group thousands the way the locale does. */
  grouping?: boolean;
  /** Locale for the separators (default: the page's lang, then the browser's). */
  lang?: string;
}

// An invalid tag (en_US, a typo) would make Intl throw and render nothing.
const toLocale = (tag?: string) => {
  try {
    return Intl.getCanonicalLocales(tag?.replace(/_/g, "-") || [])[0];
  } catch {
    return undefined;
  }
};

// Counts a number up (or down) to its value when it scrolls into view.
//
// Ported from zweiundeins/starbase's <sb-count-up> web component (itself
// ported from libretto.ch's <count-up>) to a plain React component. The
// original rendered the server-formatted number inside the element as a
// no-JS/SEO fallback and animated it once the module loaded; this component
// is client-only, so the very first paint shows the plain target value and
// the effects below take over immediately after mount.
//
// Counts once, the first time it is on screen (moving the element doesn't
// count it again). Screen readers always get the final value, never the
// frames in between, and a printed page shows the final value too.
export default function CountUp({
  value,
  from = 0,
  decimals,
  duration = 1400,
  grouping = true,
  lang,
  className,
  style,
  ...rest
}: CountUpProps) {
  const hostRef = React.useRef<HTMLSpanElement>(null);
  const countedRef = React.useRef(false);
  const shownRef = React.useRef(from);
  const visibleRef = React.useRef(false);
  const rafRef = React.useRef(0);
  const stillRef = React.useRef(false);
  const mountedOnce = React.useRef(false);

  // Props read inside stable callbacks: always the latest, never stale.
  const propsRef = React.useRef({
    value,
    from,
    decimals,
    duration,
    grouping,
    lang,
  });
  propsRef.current = { value, from, decimals, duration, grouping, lang };

  const [display, setDisplay] = React.useState(() => String(from));
  const [final, setFinal] = React.useState(() => String(value));

  const format = React.useCallback((n: number) => {
    const { lang, decimals, grouping } = propsRef.current;
    // closest() finds the nearest ancestor with an explicit lang; falls back to the page's.
    const tag =
      lang ||
      hostRef.current?.closest("[lang]")?.getAttribute("lang") ||
      (typeof document !== "undefined"
        ? document.documentElement.lang
        : undefined);
    const nf = new Intl.NumberFormat(toLocale(tag), {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: grouping,
    });
    return nf.format(n);
  }, []);

  const show = React.useCallback(
    (n: number) => {
      shownRef.current = n;
      setDisplay(format(n));
    },
    [format],
  );

  const settle = React.useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    show(propsRef.current.value);
  }, [show]);

  const count = React.useCallback(
    (a: number, b: number) => {
      cancelAnimationFrame(rafRef.current);
      const { duration } = propsRef.current;
      if (!duration || a === b) {
        settle();
        return;
      }
      let start: number | undefined;
      const step = (now: number) => {
        // The frame's own clock: a frame can start before the change arrived.
        const t = Math.min((now - (start ??= now)) / duration, 1);
        show(a + (b - a) * (1 - (1 - t) ** 3));
        rafRef.current = t < 1 ? requestAnimationFrame(step) : 0;
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [settle, show],
  );

  // Reduced motion: show the value straight away, no animation ever.
  React.useEffect(() => {
    stillRef.current =
      typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (stillRef.current) countedRef.current = true;
  }, []);

  // Setup: show the starting number, then count once the first time it is visible.
  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    show(countedRef.current ? propsRef.current.value : propsRef.current.from);
    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (visibleRef.current && !countedRef.current) {
          countedRef.current = true;
          count(propsRef.current.from, propsRef.current.value);
        }
      },
      { threshold: 0.4 },
    );
    io.observe(host);
    return () => {
      io.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [count, show]);

  // The final value, formatted: an invisible copy that holds the width so
  // the line doesn't move while the digits grow.
  React.useEffect(() => {
    setFinal(format(value));
  }, [format, value, decimals, grouping, lang]);

  // A new value (or formatting option) arrives while mounted: count from
  // where it stands if visible, otherwise jump straight to it.
  React.useEffect(() => {
    if (!mountedOnce.current) {
      mountedOnce.current = true;
      return;
    }
    if (!countedRef.current) {
      show(from);
      return;
    }
    if (visibleRef.current && !stillRef.current) {
      count(shownRef.current, value);
    } else {
      settle();
    }
  }, [value, decimals, duration, grouping, lang, from, show, count, settle]);

  return (
    <span
      ref={hostRef}
      className={`sb-count-up${className ? ` ${className}` : ""}`}
      style={style}
      {...rest}
    >
      <span>
        <span className="sr">{final}</span>
        <span data-part="value" aria-hidden="true">
          {display}
        </span>
      </span>
    </span>
  );
}
