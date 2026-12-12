"use client";

import * as React from "react";

import { IconPlaceholder } from "@/registry/icons/icon-placeholder";
import {
  TopNavigation2,
  type TopNavigation2Props,
} from "@/components/shadcncraft/pro-marketing/top-navigation/top-navigation-2";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  PageHeading,
  PageHeadingActions,
  PageHeadingBody,
  PageHeadingTitle,
} from "@/components/shadcncraft/pro-marketing/page-heading";

const person = (index: number) =>
  `https://assets.shadcncraft.com/images/registry/person-${index}.webp`;

// The waveform: each bar swells to its own height at its own pace, so the strip reads as speech.
const STYLES = `
@keyframes sc-hero-3-bar {
  0%, 100% { transform: scaleY(0.18); }
  50% { transform: scaleY(1); }
}
@keyframes sc-hero-3-line {
  from { opacity: 0; transform: translateY(0.5rem); }
}
[data-slot="hero-3-bar"] { animation: sc-hero-3-bar 1.1s ease-in-out infinite; transform-origin: center; }
[data-slot="hero-3-line"] { animation: sc-hero-3-line 0.45s cubic-bezier(0.22, 1, 0.36, 1) both; }
@media (prefers-reduced-motion: reduce) {
  [data-slot="hero-3-bar"], [data-slot="hero-3-line"] { animation: none; }
  [data-slot="hero-3-bar"] { transform: scaleY(var(--rest)); }
}
`;

const BARS = Array.from({ length: 56 }, (_, index) => ({
  // Deterministic, so server and client agree.
  height: 30 + ((index * 37) % 70),
  delay: -((index * 0.173) % 1.1),
  duration: 0.8 + ((index * 13) % 7) / 10,
}));

export type Hero3Speaker = { name: string; avatar: string };

export type Hero3Line = {
  /** Index into `speakers`. */
  speaker: number;
  text: string;
  /** The action this line settles, by index into `actions`. */
  completes?: number;
};

// A link that stays a link, but hands the click to the host when one is bound.
function actionLink(href: string, action?: () => void, disabled?: boolean) {
  if (!action) return undefined;
  return (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (disabled || href === "#") event.preventDefault();
    if (!disabled) action();
  };
}

export type Hero3Props = {
  /** Section id for in-page links. */
  anchor?: string;
  /** Content for the embedded TopNavigation2; false hides it. */
  navigation?: TopNavigation2Props | false;
  heading?: string;
  description?: string;
  primaryLabel?: string;
  primaryHref?: string;
  onPrimaryAction?: () => void;
  primaryDisabled?: boolean;
  secondaryLabel?: string;
  secondaryHref?: string;
  onSecondaryAction?: () => void;
  secondaryDisabled?: boolean;
  meetingTitle?: string;
  speakers?: Hero3Speaker[];
  /** The conversation, played one line at a time on a loop. */
  lines?: Hero3Line[];
  actions?: { label: string; owner: number }[];
  /** Milliseconds between lines. */
  interval?: number;
};

export function Hero3({
  anchor,
  navigation,
  heading = "Leave every meeting with the notes already written",
  description = "Relay records the call, writes up who said what and sends each action to the person who owns it.",
  primaryLabel = "Start recording free",
  primaryHref = "#",
  onPrimaryAction,
  primaryDisabled,
  secondaryLabel = "Watch the demo",
  secondaryHref = "#",
  onSecondaryAction,
  secondaryDisabled,
  meetingTitle = "Q1 launch review",
  speakers = defaultSpeakers,
  lines = defaultLines,
  actions = defaultActions,
  interval = 2400,
}: Hero3Props) {
  // How many lines have been said so far. Starts mid-call so the first paint is never empty.
  const [said, setSaid] = React.useState(Math.min(2, lines.length));

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSaid(lines.length);
      return;
    }
    const timer = window.setInterval(() => {
      // One beat of rest on the finished notes, then the call starts again.
      setSaid((count) => (count > lines.length ? 1 : count + 1));
    }, interval);
    return () => window.clearInterval(timer);
  }, [interval, lines.length]);

  const heard = lines.slice(0, said);
  const speaking = heard.at(-1)?.speaker ?? 0;
  const done = new Set(heard.flatMap((line) => line.completes ?? []));
  const seconds = 12 * 60 + 40 + heard.length * 4;

  return (
    <div id={anchor} className="relative isolate flex min-h-svh flex-col overflow-hidden">
      <style>{STYLES}</style>
      {/* A wash of the theme's chart colour behind the recorder. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-[radial-gradient(60%_70%_at_50%_100%,color-mix(in_oklch,var(--chart-2)_22%,transparent),transparent)]"
      />

      {navigation !== false && <TopNavigation2 brandName="Relay" {...navigation} />}

      <section className="flex flex-1 flex-col pt-12 lg:pt-16">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center gap-10 px-5 lg:gap-12 lg:px-8">
          <PageHeading alignment="center" className="my-auto max-w-4xl">
            <PageHeadingTitle className="font-medium lg:text-7xl">
              {heading}
            </PageHeadingTitle>
            {description && <PageHeadingBody>{description}</PageHeadingBody>}
            <PageHeadingActions>
              {primaryLabel && (
                <Button size="lg" asChild>
                  <a
                    href={primaryHref}
                    aria-disabled={primaryDisabled || undefined}
                    onClick={actionLink(primaryHref, onPrimaryAction, primaryDisabled)}
                  >
                    <IconPlaceholder
                      lucide="Mic"
                      tabler="IconMicrophone"
                      hugeicons="Mic02Icon"
                      phosphor="MicrophoneIcon"
                      remixicon="RiMicLine"
                      data-icon="inline-start"
                      aria-hidden
                    />
                    {primaryLabel}
                  </a>
                </Button>
              )}
              {secondaryLabel && (
                <Button size="lg" variant="outline" asChild>
                  <a
                    href={secondaryHref}
                    aria-disabled={secondaryDisabled || undefined}
                    onClick={actionLink(
                      secondaryHref,
                      onSecondaryAction,
                      secondaryDisabled
                    )}
                  >
                    <IconPlaceholder
                      lucide="Play"
                      tabler="IconPlayerPlay"
                      hugeicons="PlayIcon"
                      phosphor="PlayIcon"
                      remixicon="RiPlayLine"
                      data-icon="inline-start"
                      aria-hidden
                    />
                    {secondaryLabel}
                  </a>
                </Button>
              )}
            </PageHeadingActions>
          </PageHeading>

          {/* The recorder: the call on one side, the notes it is writing on the other. */}
          <div
            role="img"
            aria-label={`${meetingTitle}: a call being recorded while its notes and actions are written`}
            className="grid w-full max-w-5xl shrink-0 overflow-hidden rounded-t-xl border border-b-0 bg-card shadow-2xl shadow-foreground/10 lg:grid-cols-[5fr_6fr]"
          >
            <div
              aria-hidden
              className="flex flex-col gap-6 border-b p-5 lg:border-e lg:border-b-0 lg:p-8"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="truncate font-medium">{meetingTitle}</span>
                <span className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground tabular-nums">
                  <span className="size-2 animate-pulse rounded-full bg-red-500 motion-reduce:animate-none" />
                  <span dir="ltr">
                    {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
                  </span>
                </span>
              </div>

              <div className="flex h-20 items-center gap-0.5 lg:h-28" dir="ltr">
                {BARS.map((bar, index) => (
                  <span
                    key={index}
                    data-slot="hero-3-bar"
                    className={cn(
                      "flex-1 rounded-full bg-chart-2",
                      index % 2 === 1 && "max-sm:hidden"
                    )}
                    style={
                      {
                        height: `${bar.height}%`,
                        animationDelay: `${bar.delay}s`,
                        animationDuration: `${bar.duration}s`,
                        "--rest": 0.3 + (bar.height % 60) / 100,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>

              <ul className="flex flex-col gap-1">
                {speakers.map((speaker, index) => (
                  <li
                    key={index}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-2 py-2 transition-colors",
                      index === speaking && "bg-muted"
                    )}
                  >
                    <img
                      src={speaker.avatar}
                      alt=""
                      className={cn(
                        "size-8 rounded-full object-cover ring-2 ring-offset-2 ring-offset-card transition-shadow",
                        index === speaking ? "ring-chart-2" : "ring-transparent"
                      )}
                    />
                    <span className="flex-1 truncate text-sm font-medium">
                      {speaker.name}
                    </span>
                    {index === speaking && (
                      <span className="text-sm text-muted-foreground">Speaking</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div aria-hidden className="flex flex-col gap-6 p-5 lg:p-8">
              {/* A fixed height, so the card never grows as lines arrive. */}
              <ul className="flex h-44 flex-col justify-end gap-4 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_40%)]">
                {heard.slice(-3).map((line, index) => (
                  <li
                    key={heard.length - Math.min(3, heard.length) + index}
                    data-slot="hero-3-line"
                    className="flex flex-col gap-1"
                  >
                    <span className="text-sm font-medium">
                      {speakers[line.speaker]?.name}
                    </span>
                    <span className="text-sm text-pretty text-muted-foreground">
                      {line.text}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col gap-3 border-t pt-5">
                <span className="flex items-center justify-between font-medium">
                  Actions
                  <span className="text-sm font-normal text-muted-foreground tabular-nums">
                    {done.size} of {actions.length}
                  </span>
                </span>
                <ul className="flex flex-col gap-2">
                  {actions.map((action, index) => {
                    const captured = done.has(index);
                    return (
                      <li
                        key={index}
                        className={cn(
                          "flex items-center gap-3 text-sm transition-opacity duration-500",
                          !captured && "opacity-40"
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-500",
                            captured && "border-transparent bg-chart-2 text-background"
                          )}
                        >
                          {captured && (
                            <IconPlaceholder
                              lucide="CheckIcon"
                              tabler="IconCheck"
                              hugeicons="Tick02Icon"
                              phosphor="CheckIcon"
                              remixicon="RiCheckLine"
                              className="size-3"
                            />
                          )}
                        </span>
                        <span className="flex-1 truncate">{action.label}</span>
                        {speakers[action.owner] ? (
                          <img
                            src={speakers[action.owner].avatar}
                            alt=""
                            className="size-6 shrink-0 rounded-full object-cover"
                          />
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

const defaultSpeakers: Hero3Speaker[] = [
  { name: "Priya Raman", avatar: person(2) },
  { name: "Tom Okafor", avatar: person(5) },
  { name: "Elena Marsh", avatar: person(8) },
];

const defaultLines: Hero3Line[] = [
  { speaker: 0, text: "Billing is ready. The last blocker is the pricing page copy." },
  { speaker: 1, text: "I can have the copy to design by Thursday.", completes: 0 },
  {
    speaker: 2,
    text: "Then we move the launch email to the following Tuesday.",
    completes: 1,
  },
  {
    speaker: 0,
    text: "Agreed. I’ll book the support briefing for Monday.",
    completes: 2,
  },
  { speaker: 1, text: "That covers everything on my list." },
];

const defaultActions = [
  { label: "Send pricing copy to design", owner: 1 },
  { label: "Move launch email to Tuesday", owner: 2 },
  { label: "Book the support briefing", owner: 0 },
];
