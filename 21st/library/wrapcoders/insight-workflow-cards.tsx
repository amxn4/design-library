"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig } from "framer-motion";
import { ArrowRight, Check, Layers, Plus, Sparkles } from "lucide-react";

/**
 * Merges conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Suggested search prompt item displayed in the first insight card.
 */
export interface InsightPromptItem {
  /** Unique identifier for the prompt. */
  id: string;
  /** Prompt question text. */
  prompt: string;
  /** Estimated search volume badge label. */
  volumeLabel: string;
  /** Intent or feature tags associated with the prompt. */
  tags: string[];
}

/**
 * Competitor entry displayed in the second insight card.
 */
export interface InsightCompetitorItem {
  /** Unique identifier for the competitor. */
  id: string;
  /** Company or product name. */
  name: string;
  /** Domain displayed under the name. */
  domain: string;
  /** Single-character monogram badge. */
  monogram: string;
  /** Additional keyword overlap count. */
  overlapCount: number;
  /** Initial tracking state. */
  tracking: boolean;
}

/**
 * Actionable recommendation row displayed in the third insight card.
 */
export interface InsightRecommendationItem {
  /** Unique identifier for the recommendation. */
  id: string;
  /** Primary action headline. */
  title: string;
  /** Supporting rationale shown beneath the title. */
  subtitle: string;
}

/**
 * Props for the InsightWorkflowCards component.
 */
export interface InsightWorkflowCardsProps {
  /** Prompt suggestions rendered in the first card. */
  prompts?: InsightPromptItem[];
  /** Competitor rows rendered in the second card. */
  competitors?: InsightCompetitorItem[];
  /** Recommendation rows rendered in the third card. */
  recommendations?: InsightRecommendationItem[];
  /** Default selected recommendation identifier. */
  defaultRecommendationId?: string;
  /** Additional Tailwind classes applied to the outer section. */
  className?: string;
  /** Callback fired when a prompt card is selected. */
  onSelectPrompt?: (prompt: InsightPromptItem) => void;
  /** Callback fired when a competitor tracking state is toggled. */
  onToggleCompetitor?: (
    competitor: InsightCompetitorItem,
    tracking: boolean
  ) => void;
  /** Callback fired when a recommendation row is selected. */
  onSelectRecommendation?: (recommendation: InsightRecommendationItem) => void;
}

const DEFAULT_PROMPTS: InsightPromptItem[] = [
  {
    id: "crm-ui",
    prompt: "Best CRM software with clear interfaces and customizable workflows",
    volumeLabel: "High volume",
    tags: ["Solution aware", "Feature"],
  },
  {
    id: "crm-automation",
    prompt: "Which CRM systems provide automated pipeline insights and alerts?",
    volumeLabel: "Medium volume",
    tags: ["Automation", "Reporting"],
  },
];

const DEFAULT_COMPETITORS: InsightCompetitorItem[] = [
  {
    id: "hubspot",
    name: "HubSpot",
    domain: "hubspot.com",
    monogram: "H",
    overlapCount: 3,
    tracking: false,
  },
  {
    id: "pipedrive",
    name: "Pipedrive",
    domain: "pipedrive.com",
    monogram: "p",
    overlapCount: 2,
    tracking: true,
  },
  {
    id: "attio",
    name: "Attio",
    domain: "attio.com",
    monogram: "a",
    overlapCount: 4,
    tracking: false,
  },
];

const DEFAULT_RECOMMENDATIONS: InsightRecommendationItem[] = [
  {
    id: "g2-profile",
    title: "Update product profile on G2",
    subtitle: "Review directories are cited across buyer queries.",
  },
  {
    id: "linkedin-threads",
    title: "LinkedIn is a common source",
    subtitle: "Consider joining the conversation",
  },
  {
    id: "reddit-crm",
    title: "Join r/CRM subreddit discussions",
    subtitle: "Discussions show frequently in sources.",
  },
  {
    id: "press-benchmarks",
    title: "Publish quarterly benchmark notes",
    subtitle: "Editorial citations support brand visibility.",
  },
];

interface InsightCardShellProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

function InsightCardShell({
  title,
  description,
  children,
}: InsightCardShellProps) {
  return (
    <article className="flex min-h-[420px] flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-7 pb-0 text-card-foreground transition-colors duration-200 hover:border-foreground/20">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="relative mt-6 h-[270px] w-full overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-6 bg-gradient-to-b from-card to-transparent"
        />
        <div className="relative z-10 h-full w-full">{children}</div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-card via-card/85 to-transparent"
        />
      </div>
    </article>
  );
}

/**
 * Three-column insight workflow card section with interactive prompt, competitor, and action stages.
 */
export function InsightWorkflowCards({
  prompts = DEFAULT_PROMPTS,
  competitors = DEFAULT_COMPETITORS,
  recommendations = DEFAULT_RECOMMENDATIONS,
  defaultRecommendationId = "reddit-crm",
  className,
  onSelectPrompt,
  onToggleCompetitor,
  onSelectRecommendation,
}: InsightWorkflowCardsProps) {
  const safePrompts = prompts.length > 0 ? prompts : DEFAULT_PROMPTS;
  const safeCompetitors =
    competitors.length > 0 ? competitors : DEFAULT_COMPETITORS;
  const safeRecommendations =
    recommendations.length > 0 ? recommendations : DEFAULT_RECOMMENDATIONS;

  const [selectedPromptId, setSelectedPromptId] = React.useState(
    safePrompts[0].id
  );
  const [trackedMap, setTrackedMap] = React.useState<Record<string, boolean>>(
    () => {
      const initial: Record<string, boolean> = {};
      for (const item of safeCompetitors) {
        initial[item.id] = item.tracking;
      }
      return initial;
    }
  );
  const [activeRecommendationId, setActiveRecommendationId] = React.useState(
    () => {
      const found = safeRecommendations.some(
        (item) => item.id === defaultRecommendationId
      );
      return found ? defaultRecommendationId : safeRecommendations[0].id;
    }
  );

  const handleToggleCompetitor = (item: InsightCompetitorItem) => {
    const nextTracking = !trackedMap[item.id];
    setTrackedMap((prev) => ({
      ...prev,
      [item.id]: nextTracking,
    }));
    onToggleCompetitor?.(item, nextTracking);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        className={cn(
          "mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8",
          className
        )}
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Card 1: Suggested prompts */}
          <InsightCardShell
            title="Use data to pick winners"
            description="Use search volume estimates and prompt suggestions to prioritize the topics buyers ask about most."
          >
            <div className="origin-top-left -rotate-2 space-y-2.5 pt-2">
              <div className="flex items-center gap-1.5 px-1 text-xs font-medium text-muted-foreground">
                <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>Suggested prompts (14)</span>
              </div>

              <div className="rounded-xl border border-border bg-background/95 p-3 shadow-sm">
                <p className="mb-2 text-[11px] text-muted-foreground">
                  Based on what buyers are actually asking
                </p>

                <div className="space-y-2">
                  {safePrompts.map((item) => {
                    const isSelected = item.id === selectedPromptId;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedPromptId(item.id);
                          onSelectPrompt?.(item);
                        }}
                        aria-pressed={isSelected}
                        className={cn(
                          "w-full rounded-lg border p-3 text-left transition-colors",
                          isSelected
                            ? "border-primary/50 bg-card shadow-sm"
                            : "border-border bg-muted/30 opacity-80 hover:opacity-100",
                          FOCUS_RING
                        )}
                      >
                        <div className="text-xs font-medium leading-snug text-foreground">
                          {item.prompt}
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2">
                          <div className="space-y-1">
                            <span className="block text-[10px] text-muted-foreground">
                              Estimated volume
                            </span>
                            <span className="inline-flex rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                              {item.volumeLabel}
                            </span>
                          </div>
                          <div className="space-y-1 text-right">
                            <span className="block text-[10px] text-muted-foreground">
                              Intent tags
                            </span>
                            <div className="flex flex-wrap justify-end gap-1">
                              {item.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="inline-flex rounded-full border border-border bg-muted/60 px-2 py-0.5 text-[10px] font-medium text-foreground"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </InsightCardShell>

          {/* Card 2: Competitor tracker */}
          <InsightCardShell
            title="Add competitors"
            description="See how your domain ranks against the key products competing across your market."
          >
            <div className="origin-top-left -rotate-2 space-y-2.5 px-1 pt-2">
              <div className="flex items-center gap-1.5 px-1 text-xs font-medium text-muted-foreground">
                <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span>Competitors ({safeCompetitors.length + 2})</span>
              </div>

              <div className="space-y-2.5">
                {safeCompetitors.map((item, idx) => {
                  const isTracking = Boolean(trackedMap[item.id]);
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "flex items-center justify-between gap-2.5 rounded-xl border border-border bg-background p-3 shadow-sm transition-colors",
                        idx === 1 && "translate-x-1",
                        idx >= 2 && "opacity-70"
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50 font-mono text-xs font-semibold text-foreground">
                          {item.monogram}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-semibold text-foreground">
                              {item.name}
                            </span>
                            <span className="font-mono text-[10px] text-muted-foreground">
                              +{item.overlapCount}
                            </span>
                          </div>
                          <span className="block truncate text-[11px] text-muted-foreground">
                            {item.domain}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleCompetitor(item)}
                        aria-pressed={isTracking}
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors",
                          isTracking
                            ? "border-border bg-card text-foreground hover:border-foreground/30"
                            : "border-primary bg-primary text-primary-foreground hover:bg-primary/90",
                          FOCUS_RING
                        )}
                      >
                        {isTracking ? (
                          <Check
                            className="h-3 w-3 text-primary"
                            aria-hidden="true"
                          />
                        ) : (
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>
                          {isTracking ? "Actively tracking" : "Start tracking"}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </InsightCardShell>

          {/* Card 3: Actionable recommendations */}
          <InsightCardShell
            title="Act on insights"
            description="Follow prioritized channel recommendations to capture citations and improve search visibility."
          >
            <div className="flex h-full flex-col justify-center gap-2.5 py-3">
              {safeRecommendations.map((item) => {
                const isActive = item.id === activeRecommendationId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveRecommendationId(item.id);
                      onSelectRecommendation?.(item);
                    }}
                    aria-pressed={isActive}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors",
                      isActive
                        ? "border-primary bg-primary text-primary-foreground shadow-md"
                        : "border-border bg-background/90 text-foreground hover:border-foreground/30",
                      FOCUS_RING
                    )}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-medium">
                        {item.title}
                      </div>
                      <div
                        className={cn(
                          "truncate text-[11px]",
                          isActive
                            ? "text-primary-foreground/80"
                            : "text-muted-foreground"
                        )}
                      >
                        {item.subtitle}
                      </div>
                    </div>

                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border",
                        isActive
                          ? "border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground"
                          : "border-border bg-muted/40 text-muted-foreground"
                      )}
                    >
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          </InsightCardShell>
        </div>
      </section>
    </MotionConfig>
  );
}

export default InsightWorkflowCards;
