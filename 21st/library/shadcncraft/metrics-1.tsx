"use client";

import * as React from "react";

import {
  Metric,
  MetricLabel,
  MetricSubLabel,
} from "@/components/shadcncraft/pro-marketing/metric";

export type Metrics1Item = {
  /** Display value, shown verbatim ("98%", "$1.2M"). Any number in it counts up. */
  value: string;
  label: string;
};

const DEFAULT_METRICS: Metrics1Item[] = [
  { value: "12,400+", label: "Projects shipped with the platform" },
  { value: "38%", label: "Faster from kickoff to launch" },
  { value: "94%", label: "Of teams still here after a year" },
  { value: "42", label: "Countries with an active team" },
];

const number = new Intl.NumberFormat("en-US");

/** The value, counting from zero to its number when it first scrolls into view. */
function CountUp({ value }: { value: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  // Only the animating frame lives here: once it ends the prop shows as is.
  const [frame, setFrame] = React.useState<string | null>(null);

  React.useEffect(() => {
    const element = ref.current;
    const match = value.match(/^([^0-9]*)([\d.,]+)(.*)$/);
    const target = match ? Number(match[2].replace(/,/g, "")) : Number.NaN;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!element || !match || reduced || !Number.isFinite(target)) {
      setFrame(null);
      return;
    }

    const [, prefix, digits, suffix] = match;
    const decimals = digits.includes(".") ? digits.split(".")[1].length : 0;
    const format = (current: number) =>
      `${prefix}${
        decimals > 0 ? current.toFixed(decimals) : number.format(Math.round(current))
      }${suffix}`;

    let handle = 0;
    let started = 0;
    const run = (now: number) => {
      if (!started) started = now;
      const progress = Math.min(1, (now - started) / 1100);
      if (progress === 1) {
        setFrame(null);
        return;
      }
      // Ease out, so the number settles rather than stopping dead.
      const eased = 1 - (1 - progress) ** 3;
      setFrame(format(target * eased));
      handle = window.requestAnimationFrame(run);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setFrame(format(0));
        handle = window.requestAnimationFrame(run);
      },
      { threshold: 0.4 }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(handle);
    };
  }, [value]);

  return (
    <>
      <span ref={ref} aria-hidden dir="ltr" className="tabular-nums">
        {frame ?? value}
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}

export type Metrics1Props = {
  /** Section id for in-page links. */
  anchor?: string;
  imageSrc?: string;
  imageAlt?: string;
  metrics?: Metrics1Item[];
};

export function Metrics1({
  anchor,
  imageSrc = "https://assets.shadcncraft.com/registry/map.svg",
  imageAlt = "A map of the countries with an active team",
  metrics = DEFAULT_METRICS,
}: Metrics1Props) {
  return (
    <section id={anchor} className="py-4 lg:py-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 lg:gap-8 lg:px-8">
        {/* Map Image */}
        <div className="pointer-events-auto relative aspect-24/9 h-auto w-full overflow-hidden mask-y-from-70%">
          <img src={imageSrc} className="size-full object-cover" alt={imageAlt} />
        </div>

        {/* Metrics */}
        <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-8">
          {metrics.map((metric) => (
            <Metric key={metric.label}>
              <MetricLabel>
                <CountUp value={metric.value} />
              </MetricLabel>
              <MetricSubLabel>{metric.label}</MetricSubLabel>
            </Metric>
          ))}
        </div>
      </div>
    </section>
  );
}
