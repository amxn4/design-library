"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Clock,
  Flag,
  Gauge,
  MapPin,
  Navigation,
  RotateCcw,
  Route,
  Wand2,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};
function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type RouteStop = {
  id: string;
  label: string;
  zone: string;
  service: number;
  priority: "high" | "normal" | "low";
  x: number;
  y: number;
};

export type RouteOptimizerProps = React.ComponentProps<"div"> & {
  depot: { label: string; x: number; y: number };
  stops: RouteStop[];
  title?: string;
  onPublish?: (order: string[], distance: number) => void;
};

const PRIORITY_TONE = {
  high: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  normal: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  low: "bg-muted text-muted-foreground",
} as const;

function distanceBetween(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y) * 0.14;
}

function pathDistance(depot: { x: number; y: number }, route: RouteStop[]) {
  let total = 0;
  let previous: { x: number; y: number } = depot;
  route.forEach((stop) => {
    total += distanceBetween(previous, stop);
    previous = stop;
  });
  total += distanceBetween(previous, depot);
  return total;
}

export function RouteOptimizer({
  depot,
  stops,
  title = "Route optimizer",
  onPublish,
  className,
  ...props
}: RouteOptimizerProps) {
  const reduce = useHydratedReducedMotion();
  const [order, setOrder] = React.useState<RouteStop[]>(stops);
  const [initialOrder] = React.useState<RouteStop[]>(stops);
  const [selectedId, setSelectedId] = React.useState<string | null>(stops[0]?.id ?? null);
  const [optimized, setOptimized] = React.useState(false);
  const [step, setStep] = React.useState<"plan" | "done">("plan");
  const [mode, setMode] = React.useState<"distance" | "priority">("distance");
  const [announcement, setAnnouncement] = React.useState("");

  const distance = pathDistance(depot, order);
  const driveMinutes = Math.round((distance / 38) * 60);
  const serviceMinutes = order.reduce((sum, stop) => sum + stop.service, 0);
  const totalMinutes = driveMinutes + serviceMinutes;
  const highCount = order.filter((stop) => stop.priority === "high").length;
  const returnLeg = order.length === 0 ? 0 : distanceBetween(order[order.length - 1], depot);
  const legFor = (index: number) => {
    const previous: { x: number; y: number } = index === 0 ? depot : order[index - 1];
    return distanceBetween(previous, order[index]);
  };

  const move = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    setOrder((current) => {
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
    setOptimized(false);
    setAnnouncement("Stop order adjusted manually.");
  };

  const optimize = () => {
    const remaining = [...order];
    const result: RouteStop[] = [];
    let position: { x: number; y: number } = depot;
    const rank = { high: 0, normal: 1, low: 2 } as const;
    while (remaining.length > 0) {
      let pool = remaining;
      if (mode === "priority") {
        const bestRank = Math.min(...remaining.map((stop) => rank[stop.priority]));
        pool = remaining.filter((stop) => rank[stop.priority] === bestRank);
      }
      let target: RouteStop = pool[0];
      let bestDistance = Number.POSITIVE_INFINITY;
      pool.forEach((stop) => {
        const value = distanceBetween(position, stop);
        if (value < bestDistance) {
          bestDistance = value;
          target = stop;
        }
      });
      const index = remaining.indexOf(target);
      remaining.splice(index, 1);
      result.push(target);
      position = target;
    }
    setOrder(result);
    setOptimized(true);
    setAnnouncement(
      mode === "priority"
        ? "Route optimised by priority, nearest stop within each level."
        : "Route optimised with the shortest available path.",
    );
  };

  const publish = () => {
    setStep("done");
    setAnnouncement(`Route published with ${order.length} stops and ${distance.toFixed(1)} km.`);
    onPublish?.(order.map((stop) => stop.id), distance);
  };

  const reset = () => {
    setOrder(initialOrder);
    setSelectedId(initialOrder[0]?.id ?? null);
    setOptimized(false);
    setStep("plan");
    setAnnouncement("Route reset to the imported order.");
  };

  const selected = order.find((stop) => stop.id === selectedId) ?? null;
  const selectedIndex = order.findIndex((stop) => stop.id === selectedId);
  const nextLeg =
    selectedIndex === -1 ? 0 : distanceBetween(selected ?? depot, order[selectedIndex + 1] ?? depot);
  const routePoints = [depot, ...order, depot].map((point) => `${point.x},${point.y}`).join(" ");

  return (
    <div
      data-slot="route-optimizer"
      data-stops={order.length}
      data-optimized={optimized}
      data-distance={distance.toFixed(1)}
      data-selected={selectedId ?? ""}
      data-drive={driveMinutes}
      data-service={serviceMinutes}
      data-mode={mode}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Route className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {order.length} stops from {depot.label} · returning to the depot.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={optimize}
            className="inline-flex items-center gap-1 rounded-lg border bg-background px-2 py-1 text-[10px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Wand2 className="size-3" aria-hidden="true" />
            Optimise
          </button>
          <button
            type="button"
            onClick={step === "done" ? reset : publish}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Check className="size-3.5" aria-hidden="true" />
            {step === "done" ? "Plan again" : "Publish route"}
          </button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-4">
        {[
          { label: "Distance", value: `${distance.toFixed(1)} km`, icon: Navigation },
          { label: "Drive", value: `${driveMinutes} min`, icon: Gauge },
          { label: "Service", value: `${serviceMinutes} min`, icon: Clock },
          { label: "Total", value: `${totalMinutes} min`, icon: Clock },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-lg border bg-muted/20 px-2.5 py-1.5">
              <p className="flex items-center gap-1 text-[9px] uppercase tracking-wide text-muted-foreground">
                <Icon className="size-2.5" aria-hidden="true" />
                {stat.label}
              </p>
              <p className="text-sm font-semibold tabular-nums">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="radiogroup"
          aria-label="Optimisation mode"
          className="flex rounded-lg border bg-muted/30 p-0.5 text-[9px] font-medium"
        >
          {(
            [
              ["distance", "Shortest path"],
              ["priority", "Priority first"],
            ] as const
          ).map(([id, label]) => (
            <label
              key={id}
              className={cn(
                "cursor-pointer rounded-md px-2 py-0.5 transition-colors",
                mode === id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground",
              )}
            >
              <input
                type="radio"
                name="route-mode"
                className="sr-only"
                checked={mode === id}
                onChange={() => {
                  setMode(id);
                  setOptimized(false);
                  setAnnouncement(`Optimisation mode set to ${label.toLowerCase()}.`);
                }}
              />
              {label}
            </label>
          ))}
        </div>
        <span className="inline-flex items-center gap-1.5 text-[9px] text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-rose-500" aria-hidden="true" />
            {highCount} high
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            return {returnLeg.toFixed(1)} km
          </span>
        </span>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
        <div className="relative overflow-hidden rounded-xl border bg-muted/20">
          <svg viewBox="0 0 100 100" className="h-full w-full" aria-label="Route map">
            <defs>
              <pattern id="route-grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.3" className="text-border" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#route-grid)" />
            <motion.polyline
              key={order.map((stop) => stop.id).join("-")}
              points={routePoints}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-primary/60"
              initial={reduce ? false : { pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.7, ease: EASE }}
            />
            <g>
              <rect x={depot.x - 3} y={depot.y - 3} width="6" height="6" rx="1" className="fill-foreground" />
              <text x={depot.x + 4} y={depot.y - 4} className="fill-foreground text-[3px] font-semibold">
                Depot
              </text>
            </g>
            {order.map((stop, index) => {
              const isSelected = selectedId === stop.id;
              return (
                <g
                  key={stop.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Stop ${index + 1}, ${stop.label}`}
                  onClick={() => setSelectedId(stop.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedId(stop.id);
                    }
                  }}
                  className="cursor-pointer focus-visible:outline-none"
                >
                  {isSelected ? (
                    <motion.circle
                      cx={stop.x}
                      cy={stop.y}
                      r="5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="0.8"
                      className="text-primary"
                      animate={reduce ? undefined : { r: [4, 6.5, 4], opacity: [0.9, 0.2, 0.9] }}
                      transition={{ duration: 1.8, repeat: Infinity }}
                    />
                  ) : null}
                  <circle
                    cx={stop.x}
                    cy={stop.y}
                    r="3"
                    className={cn(
                      "stroke-background",
                      stop.priority === "high"
                        ? "fill-rose-500"
                        : stop.priority === "normal"
                          ? "fill-sky-500"
                          : "fill-muted-foreground",
                    )}
                    strokeWidth="0.8"
                  />
                  <text
                    x={stop.x}
                    y={stop.y + 1}
                    textAnchor="middle"
                    className="fill-white text-[2.4px] font-bold"
                  >
                    {index + 1}
                  </text>
                </g>
              );
            })}
          </svg>
          <span className="pointer-events-none absolute bottom-2 right-2 rounded bg-background/80 px-1.5 py-0.5 text-[8px] text-muted-foreground backdrop-blur">
            {optimized ? "Optimised order" : "Imported order"}
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Stop sequence
            </h3>
            {optimized ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[8px] font-semibold text-emerald-700 dark:text-emerald-300">
                <Check className="size-2.5" aria-hidden="true" />
                Shortest path
              </span>
            ) : null}
          </div>
          <ul className="flex max-h-[19rem] flex-col gap-1 overflow-y-auto rounded-xl border p-1">
            <AnimatePresence initial={false}>
              {order.map((stop, index) => {
                const isSelected = selectedId === stop.id;
                return (
                  <motion.li
                    key={stop.id}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
                    className={cn(
                      "flex items-center gap-1 rounded-lg border px-2 py-1 transition-colors",
                      isSelected ? "border-primary/50 bg-primary/[0.05]" : "border-transparent",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(stop.id)}
                      onKeyDown={(event) => {
                        if (!event.altKey) return;
                        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                        event.preventDefault();
                        move(index, event.key === "ArrowUp" ? -1 : 1);
                      }}
                      aria-pressed={isSelected}
                      aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
                      className="flex min-w-0 flex-1 items-center gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span
                        className={cn(
                          "grid size-4 shrink-0 place-items-center rounded-full text-[8px] font-bold",
                          stop.priority === "high"
                            ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                            : stop.priority === "normal"
                              ? "bg-sky-500/15 text-sky-700 dark:text-sky-300"
                              : "bg-muted text-muted-foreground",
                        )}
                      >
                        {index + 1}
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-[10px] font-medium">{stop.label}</span>
                        <span className="flex items-center gap-1.5 text-[8px] text-muted-foreground">
                          <MapPin className="size-2" aria-hidden="true" />
                          {stop.zone} · {stop.service} min · {legFor(index).toFixed(1)} km leg
                        </span>
                      </span>
                      <span className={cn("ml-auto shrink-0 rounded px-1 py-px text-[7px] font-semibold uppercase", PRIORITY_TONE[stop.priority])}>
                        {stop.priority}
                      </span>
                    </button>
                    <span className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => move(index, -1)}
                        disabled={index === 0}
                        aria-label={`Move ${stop.label} earlier`}
                        className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ArrowUp className="size-2.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(index, 1)}
                        disabled={index === order.length - 1}
                        aria-label={`Move ${stop.label} later`}
                        className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ArrowDown className="size-2.5" aria-hidden="true" />
                      </button>
                    </span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
          {selected ? (
            <p className="rounded-lg bg-muted/40 px-2 py-1.5 text-[9px] text-muted-foreground">
              <span className="font-semibold text-foreground">{selected.label}</span> is stop{" "}
              {selectedIndex + 1} · {selected.zone} · {selected.service} min service · next leg{" "}
              {nextLeg.toFixed(1)} km.
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="flex items-center gap-1 text-[9px] text-muted-foreground">
          <Flag className="size-2.5" aria-hidden="true" />
          The route starts and ends at {depot.label}. Alt + ↑/↓ reorders a focused stop.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset order
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default RouteOptimizer;
