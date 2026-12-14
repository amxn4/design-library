"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  BatteryCharging,
  Check,
  Home,
  RotateCcw,
  Sparkles,
  Sun,
  TrendingUp,
  Wrench,
  Zap,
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
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SEASON = [0.55, 0.68, 0.88, 1.05, 1.18, 1.28, 1.32, 1.2, 1.0, 0.8, 0.62, 0.5];

export type SolarPanelOption = { id: string; name: string; wattage: number; price: number };
export type SolarBatteryOption = { id: string; name: string; capacity: number; price: number };

export type SolarConfiguratorProps = React.ComponentProps<"div"> & {
  maxPanels?: number;
  panels: SolarPanelOption[];
  batteries: SolarBatteryOption[];
  tariff: number;
  sunHours: number;
  annualUsage: number;
  installationCost?: number;
  currency?: string;
  title?: string;
  onRequest?: (payload: { panels: number; battery: string; total: number }) => void;
};

export function SolarConfigurator({
  maxPanels = 24,
  panels,
  batteries,
  tariff,
  sunHours,
  annualUsage,
  installationCost = 1800,
  currency = "$",
  title = "Solar configurator",
  onRequest,
  className,
  ...props
}: SolarConfiguratorProps) {
  const reduce = useHydratedReducedMotion();
  const [count, setCount] = React.useState(12);
  const [panelId, setPanelId] = React.useState(panels[0]?.id ?? "");
  const [batteryId, setBatteryId] = React.useState(batteries[0]?.id ?? "");
  const [installation, setInstallation] = React.useState(true);
  const [step, setStep] = React.useState<"plan" | "done">("plan");
  const [reference, setReference] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");

  const panel = panels.find((entry) => entry.id === panelId) ?? panels[0];
  const battery = batteries.find((entry) => entry.id === batteryId) ?? batteries[0];
  const kw = ((panel?.wattage ?? 0) * count) / 1000;
  const annualProduction = kw * sunHours * 365 * 0.82;
  const annualSavings = annualProduction * tariff;
  const offset = Math.min(150, Math.round((annualProduction / Math.max(1, annualUsage)) * 100));
  const cost =
    count * (panel?.price ?? 0) + (battery?.price ?? 0) + (installation ? installationCost : 0);
  const payback = annualSavings > 0 ? cost / annualSavings : 0;
  const monthly = SEASON.map((weight) => Math.round((annualProduction * weight) / SEASON.reduce((sum, value) => sum + value, 0)));
  const maxMonthly = Math.max(...monthly, 1);

  const togglePanel = (index: number) => {
    setStep("plan");
    setCount((current) => (index < current ? index : index + 1));
    setAnnouncement(index < count ? `${index + 1} panels selected.` : `${index + 1} panels selected.`);
  };

  const fillRoof = () => {
    setCount(maxPanels);
    setStep("plan");
    setAnnouncement(`Roof filled with ${maxPanels} panels.`);
  };

  const request = () => {
    const id = `SOL-${Math.floor(10000 + Math.random() * 90000)}`;
    setReference(id);
    setStep("done");
    setAnnouncement(`Proposal ${id} requested.`);
    onRequest?.({ panels: count, battery: battery?.id ?? "", total: cost });
  };

  const reset = () => {
    setCount(12);
    setPanelId(panels[0]?.id ?? "");
    setBatteryId(batteries[0]?.id ?? "");
    setInstallation(true);
    setStep("plan");
    setReference("");
    setAnnouncement("Configuration reset.");
  };

  return (
    <div
      data-slot="solar-configurator"
      data-step={step}
      data-panels={count}
      data-kw={kw.toFixed(2)}
      data-payback={payback.toFixed(1)}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300">
            <Sun className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {count} panels · {kw.toFixed(1)} kW · {offset}% of annual use
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="rounded-lg border bg-muted/30 px-2 py-1 text-right">
            <p className="text-[8px] uppercase tracking-wide text-muted-foreground">Upfront</p>
            <p className="text-xs font-semibold tabular-nums">
              {currency}
              {Math.round(cost).toLocaleString("en-US")}
            </p>
          </div>
          <button
            type="button"
            onClick={step === "done" ? reset : request}
            disabled={step === "plan" && count === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {step === "done" ? (
              <RotateCcw className="size-3.5" aria-hidden="true" />
            ) : (
              <ArrowRight className="size-3.5" aria-hidden="true" />
            )}
            {step === "done" ? "New design" : "Request proposal"}
          </button>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {[
          { label: "Annual production", value: `${Math.round(annualProduction).toLocaleString("en-US")} kWh`, icon: Zap },
          { label: "Annual savings", value: `${currency}${Math.round(annualSavings).toLocaleString("en-US")}`, icon: TrendingUp },
          { label: "Payback", value: `${payback.toFixed(1)} years`, icon: BatteryCharging },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-lg border bg-muted/20 px-2.5 py-1.5">
              <p className="flex items-center gap-1 text-[8px] uppercase tracking-wide text-muted-foreground">
                <Icon className="size-2.5" aria-hidden="true" />
                {stat.label}
              </p>
              <p className="text-sm font-semibold tabular-nums">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.1fr_1fr]">
        <section aria-label="Roof layout" className="flex flex-col gap-1.5 rounded-xl border bg-muted/20 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
              <Home className="size-3" aria-hidden="true" />
              Roof layout
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={fillRoof}
                className="rounded border bg-background px-1.5 py-0.5 text-[8px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Fill roof
              </button>
              <button
                type="button"
                onClick={() => setCount(0)}
                className="rounded border bg-background px-1.5 py-0.5 text-[8px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Clear
              </button>
            </div>
          </div>
          <div
            role="group"
            aria-label="Solar panels on the roof"
            className="grid grid-cols-6 gap-1 rounded-lg bg-sky-500/10 p-1.5"
          >
            {Array.from({ length: maxPanels }, (_, index) => {
              const active = index < count;
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => togglePanel(index)}
                  aria-pressed={active}
                  aria-label={`Panel ${index + 1}${active ? ", placed" : ", empty"}`}
                  className={cn(
                    "relative aspect-[3/2] rounded-[3px] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active
                      ? "border-amber-400/60 bg-gradient-to-br from-sky-700 to-sky-900"
                      : "border-dashed border-sky-500/30 bg-background/50 hover:bg-sky-500/10",
                  )}
                >
                  {active ? (
                    <span className="absolute inset-0 flex">
                      <span className="m-auto h-px w-2/3 bg-white/30" aria-hidden="true" />
                      <span className="absolute inset-y-0 left-1/2 w-px bg-white/20" aria-hidden="true" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-1">
            <label className="flex items-center gap-1.5 text-[9px] font-medium text-muted-foreground">
              Panels
              <input
                type="range"
                min={0}
                max={maxPanels}
                step={1}
                value={count}
                onChange={(event) => {
                  setCount(Number(event.target.value));
                  setStep("plan");
                }}
                aria-label="Number of panels"
                className="h-1 w-24 cursor-pointer accent-[var(--primary)]"
              />
            </label>
            <span className="text-[9px] font-semibold tabular-nums">
              {count} / {maxPanels}
            </span>
          </div>
        </section>

        <section aria-label="System options" className="flex flex-col gap-2">
          <div>
            <p className="mb-1 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">Panel type</p>
            <div role="radiogroup" aria-label="Panel type" className="flex flex-col gap-1">
              {panels.map((entry) => (
                <label
                  key={entry.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-1 transition-colors",
                    panelId === entry.id ? "border-primary/60 bg-primary/[0.05]" : "bg-background hover:bg-muted/40",
                  )}
                >
                  <input
                    type="radio"
                    name="solar-panel"
                    className="accent-[var(--primary)]"
                    checked={panelId === entry.id}
                    onChange={() => {
                      setPanelId(entry.id);
                      setStep("plan");
                    }}
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[10px] font-medium">{entry.name}</span>
                    <span className="text-[8px] text-muted-foreground">{entry.wattage} W per panel</span>
                  </span>
                  <span className="text-[9px] font-semibold tabular-nums">
                    {currency}
                    {entry.price}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">Battery</p>
            <div role="radiogroup" aria-label="Battery" className="flex flex-col gap-1">
              {batteries.map((entry) => (
                <label
                  key={entry.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-1 transition-colors",
                    batteryId === entry.id ? "border-primary/60 bg-primary/[0.05]" : "bg-background hover:bg-muted/40",
                  )}
                >
                  <input
                    type="radio"
                    name="solar-battery"
                    className="accent-[var(--primary)]"
                    checked={batteryId === entry.id}
                    onChange={() => {
                      setBatteryId(entry.id);
                      setStep("plan");
                    }}
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[10px] font-medium">{entry.name}</span>
                    <span className="text-[8px] text-muted-foreground">
                      {entry.capacity === 0 ? "No backup" : `${entry.capacity} kWh storage`}
                    </span>
                  </span>
                  <span className="text-[9px] font-semibold tabular-nums">
                    {entry.price === 0 ? "Included" : `${currency}${entry.price.toLocaleString("en-US")}`}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between gap-2 rounded-lg border bg-background px-2 py-1.5 text-[9px] font-medium">
            <span className="flex items-center gap-1.5">
              <Wrench className="size-3 text-muted-foreground" aria-hidden="true" />
              Professional installation
            </span>
            <span className="flex items-center gap-2">
              <span className="text-[8px] text-muted-foreground">
                {currency}
                {installationCost.toLocaleString("en-US")}
              </span>
              <input
                type="checkbox"
                checked={installation}
                onChange={(event) => {
                  setInstallation(event.target.checked);
                  setStep("plan");
                }}
                className="size-3 accent-[var(--primary)]"
              />
            </span>
          </label>
        </section>
      </div>

      <div className="rounded-xl border bg-muted/20 p-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">
            <Sun className="size-3" aria-hidden="true" />
            Monthly production estimate
          </h3>
          <span className="text-[8px] text-muted-foreground">
            {Math.round(annualProduction).toLocaleString("en-US")} kWh per year
          </span>
        </div>
        <div className="mt-1.5 flex gap-0.5">
          {monthly.map((value, index) => (
            <div key={MONTHS[index]} className="flex flex-1 flex-col items-center gap-0.5">
              <div className="flex h-14 w-full items-end">
                <motion.div
                  className="w-full rounded-t bg-gradient-to-t from-amber-500 to-amber-300"
                  initial={reduce ? false : { height: 0 }}
                  animate={{ height: `${Math.max(4, (value / maxMonthly) * 100)}%` }}
                  transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : index * 0.015, ease: EASE }}
                  title={`${MONTHS[index]} · ${value} kWh`}
                />
              </div>
              <span className="text-[7px] text-muted-foreground">{MONTHS[index][0]}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background px-3 py-2">
        <div className="flex items-center gap-3 text-[9px] text-muted-foreground">
          <span>
            System <span className="font-semibold text-foreground">{kw.toFixed(1)} kW</span>
          </span>
          <span>
            Offset <span className="font-semibold text-foreground">{offset}%</span>
          </span>
          <span>
            Payback <span className="font-semibold text-foreground">{payback.toFixed(1)} years</span>
          </span>
        </div>
        <AnimatePresence>
          {step === "done" ? (
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-semibold text-emerald-700 dark:text-emerald-300"
            >
              <Check className="size-2.5" aria-hidden="true" />
              Proposal {reference} requested
            </motion.p>
          ) : (
            <motion.span
              key="hint"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-1 text-[8px] text-muted-foreground"
            >
              <Sparkles className="size-2.5" aria-hidden="true" />
              Estimates use {sunHours} sun hours and {currency}
              {tariff}/kWh.
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="text-[9px] text-muted-foreground">
          Click roof cells to add or remove panels; every change updates the estimate.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset design
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default SolarConfigurator;
