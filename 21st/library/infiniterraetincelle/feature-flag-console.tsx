"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Flag,
  FlaskConical,
  Globe,
  Rocket,
  Search,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};
function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(subscribe, () => true, () => false);
  return mounted ? reduce : false;
}

export type FlagEnvironment = "development" | "staging" | "production";
export type FlagState = Record<FlagEnvironment, boolean>;
export type FlagRollout = Record<FlagEnvironment, number>;

export type FeatureFlag = {
  /** Stable identifier used by callbacks and list keys. */
  id: string;
  /** Display name. */
  name: string;
  /** Code key shown next to the name. */
  key: string;
  /** One-line explanation of the flag. */
  description: string;
  /** Person responsible for the flag. */
  owner: string;
  /** Free-form relative time such as "2h ago". */
  updatedAt: string;
  /** Lowercase labels used by search. */
  tags: string[];
  /** Switch state per environment. */
  enabled: FlagState;
  /** Rollout percentage per environment. */
  rollout: FlagRollout;
};

export type FeatureFlagConsoleProps = React.ComponentProps<"div"> & {
  /** Flags to display. */
  flags: FeatureFlag[];
  /** Heading. @default "Feature flags" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Environment tab active on mount. @default "production" */
  defaultEnvironment?: FlagEnvironment;
  /** List filter on mount. @default "all" */
  defaultFilter?: "all" | "enabled" | "disabled";
  /** Called when a flag is toggled. */
  onToggle?: (flagId: string, environment: FlagEnvironment, enabled: boolean) => void;
};

type FlagFilter = "all" | "enabled" | "disabled";

const ENVIRONMENTS: Array<{ id: FlagEnvironment; label: string; icon: LucideIcon }> = [
  { id: "development", label: "Development", icon: FlaskConical },
  { id: "staging", label: "Staging", icon: ShieldCheck },
  { id: "production", label: "Production", icon: Rocket },
];

const FILTERS: Array<{ id: FlagFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "enabled", label: "Enabled" },
  { id: "disabled", label: "Disabled" },
];

/**
 * An environment-aware feature flag console with search, status filters,
 * per-flag switches and inline rollout sliders. Flag data comes from props.
 *
 * @requires react, motion/react, lucide-react
 */
export function FeatureFlagConsole({
  flags,
  title = "Feature flags",
  description,
  defaultEnvironment = "production",
  defaultFilter = "all",
  onToggle,
  className,
  ...props
}: FeatureFlagConsoleProps) {
  const reduce = useHydratedReducedMotion();
  const [list, setList] = React.useState<FeatureFlag[]>(flags);
  const [environment, setEnvironment] = React.useState<FlagEnvironment>(defaultEnvironment);
  const [query, setQuery] = React.useState("");
  const [filter, setFilter] = React.useState<FlagFilter>(defaultFilter);
  const [notice, setNotice] = React.useState("");
  const tabRefs = React.useRef(new Map<FlagEnvironment, HTMLButtonElement>());
  const filterRefs = React.useRef(new Map<FlagFilter, HTMLButtonElement>());

  const enabledCount = list.filter((flag) => flag.enabled[environment]).length;
  const needle = query.trim().toLowerCase();
  const visible = list.filter((flag) => {
    const enabled = flag.enabled[environment];
    const filterMatch = filter === "all" || (filter === "enabled" ? enabled : !enabled);
    if (!filterMatch) return false;
    if (!needle) return true;
    return (
      flag.name.toLowerCase().includes(needle) ||
      flag.key.toLowerCase().includes(needle) ||
      flag.description.toLowerCase().includes(needle) ||
      flag.owner.toLowerCase().includes(needle) ||
      flag.tags.some((tag) => tag.toLowerCase().includes(needle))
    );
  });
  const counts: Record<FlagFilter, number> = {
    all: list.length,
    enabled: enabledCount,
    disabled: list.length - enabledCount,
  };

  const onTabKey = (event: React.KeyboardEvent, index: number) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const last = ENVIRONMENTS.length - 1;
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index === last ? 0 : index + 1;
    else next = index === 0 ? last : index - 1;
    const target = ENVIRONMENTS[next];
    if (!target) return;
    setEnvironment(target.id);
    tabRefs.current.get(target.id)?.focus();
  };

  const onFilterKey = (event: React.KeyboardEvent, index: number) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const last = FILTERS.length - 1;
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else if (event.key === "ArrowRight") next = index === last ? 0 : index + 1;
    else next = index === 0 ? last : index - 1;
    const target = FILTERS[next];
    if (!target) return;
    setFilter(target.id);
    filterRefs.current.get(target.id)?.focus();
  };

  const toggleFlag = (flag: FeatureFlag) => {
    const next = !flag.enabled[environment];
    setList((current) =>
      current.map((entry) =>
        entry.id === flag.id
          ? { ...entry, enabled: { ...entry.enabled, [environment]: next }, updatedAt: "Just now" }
          : entry,
      ),
    );
    setNotice(`${flag.name} ${next ? "enabled" : "disabled"} in ${environment}.`);
    onToggle?.(flag.id, environment, next);
  };

  const setRollout = (flag: FeatureFlag, value: number) => {
    setList((current) =>
      current.map((entry) =>
        entry.id === flag.id
          ? { ...entry, rollout: { ...entry.rollout, [environment]: value }, updatedAt: "Just now" }
          : entry,
      ),
    );
  };

  return (
    <div
      data-slot="feature-flag-console"
      data-environment={environment}
      data-enabled-count={enabledCount}
      data-flag-count={list.length}
      className={cn(
        "flex w-full max-w-6xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Flag className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            {description ? (
              <p className="text-sm leading-5 text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-xs font-medium tabular-nums text-muted-foreground">
          <Globe className="size-3" aria-hidden="true" />
          {enabledCount}/{list.length} on
        </span>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Environment" className="flex w-full max-w-full flex-wrap items-center gap-1 rounded-xl border bg-background p-1 sm:w-auto">
          {ENVIRONMENTS.map((item, index) => {
            const Icon = item.icon;
            const selected = environment === item.id;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  if (node) tabRefs.current.set(item.id, node);
                  else tabRefs.current.delete(item.id);
                }}
                type="button"
                role="tab"
                aria-selected={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => setEnvironment(item.id)}
                onKeyDown={(event) => onTabKey(event, index)}
                className={cn(
                  "relative inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {selected ? (
                  <motion.span
                    layoutId={reduce ? undefined : "flag-env-pill"}
                    className="absolute inset-0 rounded-lg bg-primary"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    aria-hidden="true"
                  />
                ) : null}
                <Icon className="relative size-3.5" aria-hidden="true" />
                <span className="relative">{item.label}</span>
                <span className={cn("relative rounded-full px-1 text-xs tabular-nums", selected ? "bg-primary-foreground/20" : "bg-muted")}>
                  {list.filter((flag) => flag.enabled[item.id]).length}
                </span>
              </button>
            );
          })}
        </div>

        <div role="radiogroup" aria-label="Filter flags" className="flex flex-wrap items-center gap-1">
          {FILTERS.map((item, index) => {
            const checked = filter === item.id;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  if (node) filterRefs.current.set(item.id, node);
                  else filterRefs.current.delete(item.id);
                }}
                type="button"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => setFilter(item.id)}
                onKeyDown={(event) => onFilterKey(event, index)}
                className={cn(
                  "rounded-full border px-2 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  checked ? "border-primary/40 bg-primary/10 text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
                <span className="ml-1 tabular-nums opacity-70">{counts[item.id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      <section className="flex min-w-0 flex-col rounded-xl border bg-background">
        <div className="border-b p-3">
          <label className="relative flex items-center">
            <span className="sr-only">Search flags</span>
            <Search className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, key, owner or tag"
              className="h-8 w-full rounded-md border bg-background pl-8 pr-2 text-sm outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
        </div>

        <ul className="space-y-1.5 p-2.5">
          {visible.map((flag) => {
            const enabled = flag.enabled[environment];
            const rollout = flag.rollout[environment];
            return (
              <li key={flag.id} className="rounded-lg border bg-background p-2.5">
                <div className="flex items-start gap-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={`Toggle ${flag.name} in ${environment}`}
                    onClick={() => toggleFlag(flag)}
                    className={cn(
                      "relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      enabled ? "border-primary bg-primary" : "border-border bg-muted",
                    )}
                  >
                    <motion.span
                      layout={reduce ? false : true}
                      transition={{ type: "spring", stiffness: 500, damping: 34 }}
                      className={cn("block size-3.5 rounded-full shadow-sm", enabled ? "ml-auto mr-0.5 bg-primary-foreground" : "ml-0.5 bg-background")}
                      aria-hidden="true"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate text-sm font-semibold">{flag.name}</span>
                      <code className="rounded bg-muted px-1 py-px text-xs text-muted-foreground">{flag.key}</code>
                      <span className="ml-auto text-xs font-medium tabular-nums text-muted-foreground">
                        {enabled ? `${rollout}%` : "off"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{flag.description}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Users className="size-2.5" aria-hidden="true" />
                        {flag.owner}
                      </span>
                      {flag.tags.map((tag) => (
                        <span key={tag} className="rounded-full bg-muted px-1.5 py-px uppercase tracking-wide">{tag}</span>
                      ))}
                      <span className="tabular-nums">{flag.updatedAt}</span>
                      <span className="ml-auto flex items-center gap-0.5" aria-hidden="true">
                        {ENVIRONMENTS.map((env, index) => (
                          <span
                            key={env.id}
                            className={cn(
                              "size-1.5 rounded-full",
                              flag.enabled[env.id] ? (index === 2 ? "bg-primary" : index === 1 ? "bg-chart-2" : "bg-chart-1") : "bg-muted-foreground/30",
                            )}
                          />
                        ))}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={cn("mt-2 flex items-center gap-2", !enabled && "opacity-50")}>
                  <label htmlFor={`rollout-${flag.id}`} className="shrink-0 text-xs text-muted-foreground">
                    Rollout
                  </label>
                  <input
                    id={`rollout-${flag.id}`}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={rollout}
                    disabled={!enabled}
                    onChange={(event) => setRollout(flag, Number(event.target.value))}
                    aria-label={`Rollout for ${flag.name} in ${environment}`}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary disabled:cursor-not-allowed"
                  />
                </div>
              </li>
            );
          })}
        </ul>

        {visible.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-4 py-10 text-center">
            <Flag className="size-4 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">No flags match</p>
            <p className="text-xs text-muted-foreground">Try another filter or search term.</p>
          </div>
        ) : null}
      </section>

      <p className="sr-only" aria-live="polite">{notice}</p>
    </div>
  );
}

export default FeatureFlagConsole;
