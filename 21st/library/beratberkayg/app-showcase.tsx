"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface AppShowcaseProps extends React.HTMLAttributes<HTMLElement> {
  name: string;
  tagline?: string;
  description?: string;
  iconSrc: string;
  screenshots: string[];
  storeUrl?: string;
  websiteUrl?: string;
  websiteLabel?: string;
  /** Up to this many screenshots fill the width as a grid; more become a scrollable strip. */
  maxGrid?: number;
}

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d={d} />
    </svg>
  );
}

function AppStoreBadge() {
  return (
    <span className="inline-flex h-[50px] items-center gap-2 rounded-[10px] border border-white/20 bg-black px-4 text-white">
      <svg viewBox="0 0 384 512" aria-hidden="true" className="size-7 fill-current">
        <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-[11px] font-medium">Download on the</span>
        <span className="text-[22px] font-semibold tracking-tight">App Store</span>
      </span>
    </span>
  );
}

export const AppShowcase = React.forwardRef<HTMLElement, AppShowcaseProps>(
  (
    { name, tagline, description, iconSrc, screenshots, storeUrl, websiteUrl, websiteLabel = "Website", maxGrid = 4, className, ...props },
    ref,
  ) => {
    const stripRef = React.useRef<HTMLUListElement>(null);
    const [atStart, setAtStart] = React.useState(true);
    const [atEnd, setAtEnd] = React.useState(false);
    const headingId = React.useId();

    React.useEffect(() => {
      const strip = stripRef.current;
      if (!strip) return;
      const update = () => {
        setAtStart(strip.scrollLeft < 8);
        setAtEnd(strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 8);
      };
      update();
      strip.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      return () => {
        strip.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
      };
    }, [screenshots.length]);

    const scrollBy = (direction: 1 | -1) => {
      const strip = stripRef.current;
      if (!strip) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      strip.scrollBy({ left: direction * strip.clientWidth * 0.75, behavior: reduce ? "auto" : "smooth" });
    };

    const navButton =
      "grid size-10 place-items-center rounded-full border border-border transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-30";

    return (
      <article
        ref={ref}
        aria-labelledby={headingId}
        className={cn("flex w-full flex-col gap-10 sm:gap-12", className)}
        {...props}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-5">
            <img
              src={iconSrc}
              alt=""
              width={96}
              height={96}
              className="size-16 shrink-0 rounded-[22%] shadow-[0_0_0_1px_rgb(0_0_0/0.06)] sm:size-20"
            />
            <div className="flex min-w-0 flex-col gap-1">
              <h3 id={headingId} className="text-4xl font-light tracking-tight sm:text-5xl">
                {name}
              </h3>
              {tagline && <p className="text-muted-foreground">{tagline}</p>}
            </div>
          </div>

          {description && <p className="max-w-2xl leading-relaxed text-muted-foreground">{description}</p>}

          {(storeUrl || websiteUrl) && (
            <div className="flex flex-wrap items-center gap-3">
              {storeUrl && (
                <a
                  href={storeUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Download ${name} on the App Store`}
                  className="rounded-[10px] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <AppStoreBadge />
                </a>
              )}
              {websiteUrl && (
                <a
                  href={websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2 py-2.5 text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
                >
                  {websiteLabel}
                  <Icon d="M7 17 17 7M7 7h10v10" className="size-4" />
                </a>
              )}
            </div>
          )}
        </div>

        {screenshots.length > 0 && screenshots.length <= maxGrid && (
          <ul
            aria-label={`${name} screenshots`}
            className="grid gap-3 sm:gap-4"
            style={{ gridTemplateColumns: `repeat(${screenshots.length}, minmax(0, 1fr))` }}
          >
            {screenshots.map((src, i) => (
              <li key={src}>
                <img
                  src={src}
                  alt={`${name} screenshot ${i + 1}`}
                  width={600}
                  height={1304}
                  loading="lazy"
                  decoding="async"
                  className="h-auto w-full rounded-[clamp(12px,4.5vw,26px)]"
                />
              </li>
            ))}
          </ul>
        )}

        {screenshots.length > maxGrid && (
          <div className="flex flex-col gap-4">
            <ul
              ref={stripRef}
              aria-label={`${name} screenshots`}
              className="flex snap-x snap-mandatory gap-3 overflow-x-auto [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
            >
              {screenshots.map((src, i) => (
                <li key={src} className="shrink-0 snap-start">
                  <img
                    src={src}
                    alt={`${name} screenshot ${i + 1}`}
                    width={600}
                    height={1304}
                    loading="lazy"
                    decoding="async"
                    className="h-[400px] w-auto rounded-[22px] sm:h-[480px] sm:rounded-[26px]"
                  />
                </li>
              ))}
            </ul>
            {!(atStart && atEnd) && (
            <div className="hidden justify-end gap-2 sm:flex">
              <button type="button" onClick={() => scrollBy(-1)} disabled={atStart} aria-label="Previous screenshots" className={navButton}>
                <Icon d="m15 18-6-6 6-6" className="size-5" />
              </button>
              <button type="button" onClick={() => scrollBy(1)} disabled={atEnd} aria-label="Next screenshots" className={navButton}>
                <Icon d="m9 18 6-6-6-6" className="size-5" />
              </button>
            </div>
            )}
          </div>
        )}
      </article>
    );
  },
);
AppShowcase.displayName = "AppShowcase";
