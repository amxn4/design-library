"use client";

import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { AnimatePresence, motion, type Transition } from "motion/react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useActive } from "../../hooks/use-active";
import { useHold } from "../../hooks/use-hold";
import { useReducedMotionSafe } from "../../hooks/use-reduced-motion-safe";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { cn } from "../../lib/utils";
import styles from "./logo-carousel.module.css";

export interface CarouselLogo {
  /** Company or product name: the accessible name and the key. */
  name: string;
  logo: ReactNode;
}

export interface LogoCarouselClassNames {
  root?: string;
  slot?: string;
  logo?: string;
}

export interface LogoCarouselProps extends Omit<ComponentProps<"div">, "children"> {
  logos: CarouselLogo[];
  classNames?: LogoCarouselClassNames;
  /** How many logos show at once. "fit": as many whole logos as the room holds side by side; when every logo fits,
   *  the wall stands still (no turning, nothing running). */
  columns?: number | "fit";
  /** Milliseconds between turns. */
  interval?: number;
  /** Accessible name of the wall, e.g. "Teams on Northline". */
  label?: string;
}

/**
 * A wall of logos shown a few at a time (or, with columns "fit", as many as its room holds). Every `interval` the slots turn one after another, left to right: the logo
 * leaves upward and blurs out as the next one rises in. Holds still while hovered or focused (a turning wall is a tab
 * stop), after a tap on touch until the next tap, off screen, or in a hidden tab.
 */
export function LogoCarousel({
  logos,
  columns = 4,
  interval = 2600,
  label: labelProp,
  className,
  classNames,
  style,
  ref,
  ...props
}: LogoCarouselProps) {
  const i18n = useMessages("logo-carousel", englishMessages);
  const label = labelProp === undefined ? i18n("label") : labelProp;

  const host = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(host, ref);
  const motionTokens = useMotionTokens(host);
  const active = useActive(host);
  const requestedReduced = useReducedMotionSafe();
  const reduce = requestedReduced || motionTokens.reduced;
  const [turn, setTurn] = useState(0);
  // the shared hold (WCAG 2.2.2, pause what moves): the pointer over it, keyboard focus, or a tap on touch until the next
  const { held, handlers: holdHandlers } = useHold(host);
  const fitting = columns === "fit";
  // "fit": how many whole logos the room holds, measured below; the widest logo seen so far only grows, so the count
  // settles instead of trading places as narrower and wider logos come and go
  const [fitCols, setFitCols] = useState(() => Math.min(4, Math.max(logos.length, 1)));
  const widestSeen = useRef(0);
  const logoSet = logos.map((l) => l.name).join("\u0001");
  const measuredSet = useRef(logoSet);
  const cols = Math.max(1, Math.min(fitting ? fitCols : columns, logos.length));
  const pages = Math.max(1, Math.ceil(logos.length / cols));

  // logos per row: all `cols` show at once, in two or more even rows when whole logos do not fit side by side (a
  // phone); a slot never cuts its logo. A logo keeps its own width whatever its slot's, so one measurement before
  // paint (and again when the wall's size or its logos change) gives the count; the same count renders nothing again.
  const [perRow, setPerRow] = useState(cols);
  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const fit = () => {
      const s = getComputedStyle(el);
      const gap = parseFloat(s.columnGap) || 0;
      const width = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      const shown = el.querySelectorAll<HTMLElement>('[data-slot="logo-carousel-logo"]');
      const widest = Math.max(0, ...[...shown].map((l) => l.offsetWidth));
      if (fitting) {
        // another set of logos starts its measure afresh
        if (measuredSet.current !== logoSet) {
          measuredSet.current = logoSet;
          widestSeen.current = 0;
        }
        widestSeen.current = Math.max(widestSeen.current, widest);
        const n = Math.max(1, Math.min(logos.length, Math.floor((width + gap) / (widestSeen.current + gap))));
        setFitCols(n);
        setPerRow(n);
        return;
      }
      let n = cols;
      while (n > 1 && (width - (n - 1) * gap) / n < widest) n--;
      setPerRow(Math.ceil(cols / Math.ceil(cols / n))); // 2 + 2, not 3 + 1
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cols, turn, fitting, logos.length, logoSet]);

  // a turning logo wall is a decorative loop: reduced motion holds the first set still (DESIGN-LANGUAGE motion)
  useEffect(() => {
    if (!active || held || reduce || pages < 2) return;
    const id = window.setInterval(() => setTurn((t) => t + 1), interval);
    return () => window.clearInterval(id);
  }, [active, held, reduce, pages, interval]);
  // while it turns the wall is one tab stop, so a keyboard can hold it still the way a pointer does (like Matrix's
  // scrolling text); a still wall is a picture with no stop
  const turning = pages >= 2 && !reduce;

  return (
    <div
      ref={attach}
      role="list"
      aria-label={label}
      data-slot="logo-carousel"
      data-held={held || undefined}
      tabIndex={turning ? 0 : undefined}
      className={cn(styles.root, classNames?.root, className)}
      style={{ gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))`, ...style }}
      {...holdHandlers}
      {...props}
    >
      {Array.from({ length: cols }, (_, col) => {
        const i = ((turn % pages) * cols + col) % logos.length;
        const item = logos[i];
        const t: Transition = reduce
          ? { duration: motionTokens.duration.standard }
          : {
              duration: motionTokens.duration.considered,
              ease: motionTokens.ease.standard,
              delay: col * motionTokens.stagger.line,
            };
        return (
          <div key={col} role="listitem" className={cn(styles.slot, classNames?.slot)} data-slot="logo-carousel-slot">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={item.name}
                aria-label={item.name}
                role="img"
                data-slot="logo-carousel-logo"
                className={cn(styles.logo, classNames?.logo)}
                // a whole transform (not `y`) so the browser runs the rise on the compositor, like the fade and blur:
                // a turning wall asks nothing of the page's main thread
                initial={
                  reduce
                    ? { opacity: 0 }
                    : { opacity: 0, transform: "translateY(70%)", filter: `blur(${motionTokens.blur.soft}px)` }
                }
                animate={{ opacity: 1, transform: "translateY(0%)", filter: "blur(0px)" }}
                exit={
                  reduce
                    ? { opacity: 0 }
                    : { opacity: 0, transform: "translateY(-70%)", filter: `blur(${motionTokens.blur.soft}px)` }
                }
                transition={t}
              >
                {item.logo}
              </motion.div>
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export default LogoCarousel;
