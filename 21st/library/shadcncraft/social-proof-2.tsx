"use client";

import * as React from "react";

import { IconPlaceholder } from "@/registry/icons/icon-placeholder";
import { cn } from "@/lib/utils";
import { AvatarStack } from "@/components/shadcncraft/pro-marketing/avatar-stack";

const person = (index: number) =>
  `https://assets.shadcncraft.com/images/registry/person-${index}.webp`;
const logo = (name: string) =>
  `https://assets.shadcncraft.com/registry/logos/${name}.svg`;

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const count = new Intl.NumberFormat("en-US");

export type SocialProof2Stat = {
  label: string;
  value: number;
  /** What changed lately, such as "+820 this month". */
  change?: string;
  href?: string;
};

export type SocialProof2Props = {
  /** Section id for in-page links. */
  anchor?: string;
  /** "" hides it. */
  heading?: string;
  /** The headline figure and what it counts. */
  total?: number;
  totalLabel?: string;
  /** The headline figure over time, oldest first. Drawn as the chart. */
  history?: number[];
  /** Labels for the chart's first and last points. */
  historyFrom?: string;
  historyTo?: string;
  stats?: SocialProof2Stat[];
  /** Faces of recent contributors, and how many there are in all. */
  contributors?: number;
  avatars?: string[];
  /** Line over the logos; "" hides the row. */
  logosLabel?: string;
  logos?: { name: string; src: string }[];
};

// The chart, as an SVG path over a 100 × 100 box that stretches to the panel.
function line(history: number[]) {
  const peak = Math.max(...history, 1);
  const step = 100 / Math.max(1, history.length - 1);
  return history
    .map((value, index) => {
      const x = (index * step).toFixed(2);
      const y = (96 - (Math.max(0, value) / peak) * 88).toFixed(2);
      return `${index === 0 ? "M" : "L"}${x} ${y}`;
    })
    .join(" ");
}

export function SocialProof2({
  anchor,
  heading = "Built in the open, trusted in production",
  total = 48200,
  totalLabel = "developers install it every week",
  history = defaultHistory,
  historyFrom = "Dec 2025",
  historyTo = "Today",
  stats = defaultStats,
  contributors = 640,
  avatars = [1, 4, 6, 9, 3].map(person),
  logosLabel = "Running in production at",
  logos = defaultLogos,
}: SocialProof2Props) {
  const id = React.useId();
  // Colons in useId are legal in a fragment but not inside url(#…); strip them.
  const fillId = `social-proof-2-fill-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const path = history.length > 1 ? line(history) : "";

  return (
    <section id={anchor} className="py-10 lg:py-20">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:gap-12 lg:px-8">
        {heading && (
          <h2 className="cn-font-heading max-w-2xl text-3xl font-medium tracking-tight text-balance lg:text-5xl">
            {heading}
          </h2>
        )}

        <div className="grid gap-5 lg:grid-cols-[7fr_5fr]">
          {/* The headline figure, standing on its own growth curve. */}
          <div className="relative isolate flex min-h-80 flex-col gap-1 overflow-hidden rounded-xl bg-muted/60 p-6 lg:min-h-[26rem] lg:p-8">
            <span
              dir="ltr"
              className="cn-font-heading text-6xl font-medium tracking-tight tabular-nums lg:text-8xl"
            >
              {count.format(total)}
            </span>
            <span className="text-lg text-muted-foreground">{totalLabel}</span>

            {path && (
              <>
                <svg
                  aria-hidden
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-x-0 bottom-0 -z-10 h-3/5 w-full text-chart-2 rtl:-scale-x-100"
                >
                  <defs>
                    <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="currentColor" stopOpacity="0.35" />
                      <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path d={`${path} L100 100 L0 100 Z`} fill={`url(#${fillId})`} />
                  <path
                    d={path}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="mt-auto flex justify-between text-sm text-muted-foreground">
                  <span>{historyFrom}</span>
                  <span>{historyTo}</span>
                </div>
              </>
            )}
          </div>

          {/* The numbers behind it. A row links only when it has somewhere to go. */}
          <ul className="flex flex-col divide-y">
            {stats.map((stat) => {
              const row = (
                <>
                  <span className="flex flex-col gap-1">
                    <span
                      className={cn(
                        "flex items-center gap-1.5 font-medium",
                        stat.href &&
                          "underline-offset-4 group-hover:underline group-focus-visible:underline"
                      )}
                    >
                      {stat.label}
                      {stat.href && (
                        <IconPlaceholder
                          lucide="ArrowUpRightIcon"
                          tabler="IconArrowUpRight"
                          hugeicons="ArrowUpRight01Icon"
                          phosphor="ArrowUpRightIcon"
                          remixicon="RiArrowRightUpLine"
                          aria-hidden
                          className="size-4 text-muted-foreground rtl:-scale-x-100"
                        />
                      )}
                    </span>
                    {stat.change && (
                      <span
                        dir="ltr"
                        className="text-sm text-muted-foreground rtl:text-end"
                      >
                        {stat.change}
                      </span>
                    )}
                  </span>
                  <span
                    dir="ltr"
                    className="cn-font-heading text-4xl font-medium tracking-tight tabular-nums lg:text-5xl"
                  >
                    {compact.format(stat.value)}
                  </span>
                </>
              );

              return (
                <li
                  key={stat.label}
                  className="flex flex-1 items-center first:pt-0 last:pb-0"
                >
                  {stat.href ? (
                    <a
                      href={stat.href}
                      className="group flex w-full items-center justify-between gap-4 py-5 outline-none"
                    >
                      {row}
                    </a>
                  ) : (
                    <div className="flex w-full items-center justify-between gap-4 py-5">
                      {row}
                    </div>
                  )}
                </li>
              );
            })}
            {contributors > 0 && (
              <li className="flex flex-1 items-center justify-between gap-4 py-5 last:pb-0">
                <span className="flex flex-col gap-2">
                  <span className="font-medium">Contributors</span>
                  <AvatarStack avatarSize={28}>
                    {avatars.map((src, index) => (
                      <img
                        key={`${src}-${index}`}
                        src={src}
                        alt=""
                        className="rounded-full object-cover"
                      />
                    ))}
                  </AvatarStack>
                </span>
                <span
                  dir="ltr"
                  className="cn-font-heading text-4xl font-medium tracking-tight tabular-nums lg:text-5xl"
                >
                  {count.format(contributors)}
                </span>
              </li>
            )}
          </ul>
        </div>

        {logosLabel && logos.length > 0 && (
          <div className="flex flex-col gap-5 border-t pt-8 lg:flex-row lg:items-center lg:justify-between">
            <p className="shrink-0 text-sm text-muted-foreground">{logosLabel}</p>
            <ul className="grid grid-cols-3 gap-6 lg:flex lg:gap-12">
              {logos.map((item) => (
                <li key={item.name} className="flex items-center gap-2 font-medium">
                  <img src={item.src} alt="" className="size-6 shrink-0" />
                  <span className="truncate">{item.name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

const defaultHistory = [
  8.2, 8.9, 9.4, 10.8, 11.5, 13.9, 14.6, 16.2, 19.8, 21.1, 23.4, 27.9, 29.3, 31.0, 35.6,
  37.2, 39.9, 41.3, 44.8, 46.1, 48.2,
];

const defaultStats: SocialProof2Stat[] = [
  {
    label: "GitHub stars",
    value: 31400,
    change: "+820 this month",
    href: "https://github.com/shadcncraft/shadcncraft",
  },
  {
    label: "Weekly downloads",
    value: 1240000,
    change: "+9% on last week",
    href: "https://www.npmjs.com/package/shadcncraft",
  },
  {
    label: "Discord members",
    value: 18600,
    change: "312 online now",
    href: "https://discord.gg/shadcncraft",
  },
];

const defaultLogos = [
  { name: "Notion", src: logo("notion") },
  { name: "Slack", src: logo("slack") },
  { name: "Figma", src: logo("figma") },
  { name: "Dropbox", src: logo("dropbox") },
  { name: "Zendesk", src: logo("zendesk") },
  { name: "Spotify", src: logo("spotify") },
];
