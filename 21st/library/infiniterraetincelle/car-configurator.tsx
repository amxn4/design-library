"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  Check,
  CircleDot,
  Cog,
  Gauge,
  Palette,
  RotateCcw,
  Sparkles,
  Users,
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

export type CarTrim = {
  id: string;
  name: string;
  price: number;
  range: string;
  power: string;
  seats: number;
  drive: string;
};

export type CarPaint = { id: string; name: string; hex: string; price: number };
export type CarWheel = { id: string; name: string; size: number; price: number };
export type CarPackage = { id: string; name: string; detail: string; price: number };

export type CarConfiguratorProps = React.ComponentProps<"div"> & {
  model: string;
  basePrice: number;
  trims: CarTrim[];
  paints: CarPaint[];
  wheels: CarWheel[];
  packages: CarPackage[];
  currency?: string;
  onSave?: (build: { code: string; total: number }) => void;
};

const TABS = [
  { id: "trim", label: "Trim", icon: Gauge },
  { id: "paint", label: "Paint", icon: Palette },
  { id: "wheels", label: "Wheels", icon: CircleDot },
  { id: "options", label: "Options", icon: Sparkles },
  { id: "summary", label: "Summary", icon: Check },
] as const;

type TabId = (typeof TABS)[number]["id"];

function Price({ value, reduce, currency }: { value: number; reduce: boolean; currency: string }) {
  const motionValue = useMotionValue(value);
  const text = useTransform(
    motionValue,
    (latest) => `${currency}${Math.round(latest).toLocaleString("en-US")}`,
  );
  React.useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 0.5, ease: EASE });
    return () => controls.stop();
  }, [motionValue, reduce, value]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

function CarScene({
  paint,
  wheel,
  reduce,
}: {
  paint: CarPaint;
  wheel: CarWheel;
  reduce: boolean;
}) {
  const rimWidth = wheel.id === "sport" ? 5 : wheel.id === "aero" ? 8 : 6;
  return (
    <svg
      viewBox="0 0 400 170"
      role="img"
      aria-label={`Vehicle preview in ${paint.name} with ${wheel.name} wheels`}
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="car-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.02" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="400" height="170" fill="url(#car-floor)" rx="16" />
      <ellipse cx="204" cy="139" rx="150" ry="9" className="fill-foreground/10" />
      <motion.path
        d="M32 110 C32 95 48 87 76 83 L120 55 C135 45 156 39 192 39 L248 39 C278 39 300 47 320 65 L352 87 C371 91 378 99 378 111 L378 120 C378 126 374 130 368 130 L42 130 C36 130 32 126 32 120 Z"
        initial={false}
        animate={{ fill: paint.hex }}
        transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
        stroke="rgba(0,0,0,0.18)"
        strokeWidth="1"
      />
      <motion.g initial={false} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        <path
          d="M128 57 C140 49 158 45 186 45 L208 45 L208 82 L120 82 Z"
          fill="rgba(255,255,255,0.22)"
          stroke="rgba(0,0,0,0.12)"
        />
        <path
          d="M216 45 L246 45 C268 45 287 52 304 67 L318 82 L216 82 Z"
          fill="rgba(255,255,255,0.18)"
          stroke="rgba(0,0,0,0.12)"
        />
        <rect x="208" y="45" width="6" height="37" fill="rgba(0,0,0,0.14)" />
      </motion.g>
      <rect x="44" y="93" width="30" height="6" rx="3" fill="rgba(255,235,180,0.9)" />
      <rect x="338" y="93" width="24" height="6" rx="3" fill="rgba(255,90,90,0.85)" />
      <path d="M40 112 L376 112" stroke="rgba(0,0,0,0.12)" strokeWidth="1" />
      <g>
        {[124, 304].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={116} r="23" className="fill-foreground" opacity="0.82" />
            <motion.circle
              cx={cx}
              cy={116}
              r="15"
              fill="none"
              stroke={wheel.id === "aero" ? "#d4d4d8" : "#a1a1aa"}
              strokeWidth={rimWidth}
              initial={false}
              animate={{ strokeWidth: rimWidth }}
              transition={{ duration: reduce ? 0 : 0.35 }}
            />
            <circle cx={cx} cy={116} r="4" className="fill-background" opacity="0.8" />
            {[0, 72, 144, 216, 288].map((angle) => (
              <line
                key={angle}
                x1={cx}
                y1={116}
                x2={cx + 14 * Math.cos((angle * Math.PI) / 180)}
                y2={116 + 14 * Math.sin((angle * Math.PI) / 180)}
                stroke="#a1a1aa"
                strokeWidth={wheel.id === "sport" ? 3 : 1.5}
                strokeLinecap="round"
              />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}

export function CarConfigurator({
  model,
  basePrice,
  trims,
  paints,
  wheels,
  packages,
  currency = "$",
  onSave,
  className,
  ...props
}: CarConfiguratorProps) {
  const reduce = useHydratedReducedMotion();
  const [trimId, setTrimId] = React.useState(trims[0]?.id ?? "");
  const [paintId, setPaintId] = React.useState(paints[0]?.id ?? "");
  const [wheelId, setWheelId] = React.useState(wheels[0]?.id ?? "");
  const [packageIds, setPackageIds] = React.useState<string[]>([]);
  const [tab, setTab] = React.useState<TabId>("trim");
  const [buildCode, setBuildCode] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");
  const tabRefs = React.useRef(new Map<TabId, HTMLButtonElement>());

  const trim = trims.find((entry) => entry.id === trimId) ?? trims[0];
  const paint = paints.find((entry) => entry.id === paintId) ?? paints[0];
  const wheel = wheels.find((entry) => entry.id === wheelId) ?? wheels[0];
  const chosenPackages = packages.filter((entry) => packageIds.includes(entry.id));
  const total =
    basePrice +
    (trim?.price ?? 0) +
    (paint?.price ?? 0) +
    (wheel?.price ?? 0) +
    chosenPackages.reduce((sum, entry) => sum + entry.price, 0);

  const onTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = -1;
    if (event.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    if (next >= 0) {
      event.preventDefault();
      const nextTab = TABS[next];
      setTab(nextTab.id);
      tabRefs.current.get(nextTab.id)?.focus();
    }
  };

  const togglePackage = (id: string) => {
    setPackageIds((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id],
    );
  };

  const save = () => {
    const code = `BUILD-${Math.floor(1000 + Math.random() * 9000)}`;
    setBuildCode(code);
    setAnnouncement(`Build saved with reference ${code}.`);
    onSave?.({ code, total });
  };

  const reset = () => {
    setTrimId(trims[0]?.id ?? "");
    setPaintId(paints[0]?.id ?? "");
    setWheelId(wheels[0]?.id ?? "");
    setPackageIds([]);
    setTab("trim");
    setBuildCode("");
    setAnnouncement("Build reset to the base configuration.");
  };

  return (
    <div
      data-slot="car-configurator"
      data-trim={trim?.id}
      data-paint={paint?.id}
      data-wheel={wheel?.id}
      data-total={total}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Build your {model}
          </p>
          <h2 className="text-xl font-semibold tracking-[-0.02em]">{trim?.name}</h2>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Zap className="size-3" aria-hidden="true" />
              {trim?.range} range
            </span>
            <span className="inline-flex items-center gap-1">
              <Gauge className="size-3" aria-hidden="true" />
              {trim?.power} power
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="size-3" aria-hidden="true" />
              {trim?.seats} seats
            </span>
            <span className="inline-flex items-center gap-1">
              <Cog className="size-3" aria-hidden="true" />
              {trim?.drive}
            </span>
          </p>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground">Your build</span>
          <span className="text-xl font-semibold tracking-tight">
            <Price value={total} reduce={reduce} currency={currency} />
          </span>
        </div>
      </div>

      <div className="grid items-center gap-3 rounded-xl border bg-muted/20 p-2 sm:grid-cols-[1.35fr_1fr]">
        <div className="relative">
          <CarScene paint={paint ?? { id: "default", name: "Default", hex: "#94a3b8", price: 0 }} wheel={wheel ?? { id: "aero", name: "Aero", size: 18, price: 0 }} reduce={reduce} />
          <AnimatePresence>
            {chosenPackages.length > 0 ? (
              <motion.span
                key="options-badge"
                initial={reduce ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute left-3 top-3 rounded-full border bg-background/90 px-2 py-0.5 text-[10px] font-semibold backdrop-blur"
              >
                {chosenPackages.length} option{chosenPackages.length > 1 ? "s" : ""}
              </motion.span>
            ) : null}
          </AnimatePresence>
        </div>
        <div className="flex flex-col gap-1 px-2 pb-2 text-[11px] text-muted-foreground sm:pb-0">
          <span className="flex items-center justify-between gap-2">
            <span>Paint</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <span className="size-3 rounded-full border" style={{ background: paint?.hex }} aria-hidden="true" />
              {paint?.name}
            </span>
          </span>
          <span className="flex items-center justify-between gap-2">
            <span>Wheels</span>
            <span className="font-medium text-foreground">
              {wheel?.size}″ {wheel?.name}
            </span>
          </span>
          <span className="mt-1 rounded-md bg-background px-2 py-1 text-[10px] leading-4">
            Every change updates the price and the preview together.
          </span>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Configuration steps"
        className="grid grid-cols-5 gap-1 rounded-xl border bg-muted/30 p-1"
      >
        {TABS.map((entry, index) => {
          const active = tab === entry.id;
          const Icon = entry.icon;
          return (
            <button
              key={entry.id}
              ref={(node) => {
                if (node) tabRefs.current.set(entry.id, node);
                else tabRefs.current.delete(entry.id);
              }}
              role="tab"
              id={`car-tab-${entry.id}`}
              aria-selected={active}
              aria-controls={`car-panel-${entry.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setTab(entry.id)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              className={cn(
                "relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 py-1.5 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:gap-1.5 sm:px-2 sm:text-[11px]",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active ? (
                <motion.span
                  layoutId="car-tab-pill"
                  className="absolute inset-0 rounded-lg bg-background shadow-sm"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
                />
              ) : null}
              <Icon className="relative size-3.5" aria-hidden="true" />
              <span className="relative">{entry.label}</span>
            </button>
          );
        })}
      </div>

      <div className="min-h-[7rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            role="tabpanel"
            id={`car-panel-${tab}`}
            aria-labelledby={`car-tab-${tab}`}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
          >
            {tab === "trim" ? (
              <div role="radiogroup" aria-label="Trim" className="grid gap-2 sm:grid-cols-3">
                {trims.map((entry) => (
                  <label
                    key={entry.id}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-xl border p-3 transition-colors",
                      trimId === entry.id
                        ? "border-primary/60 bg-primary/[0.05]"
                        : "hover:bg-muted/40",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">{entry.name}</span>
                      <input
                        type="radio"
                        name="car-trim"
                        className="accent-[var(--primary)] dark:[color-scheme:dark]"
                        checked={trimId === entry.id}
                        onChange={() => {
                          setTrimId(entry.id);
                          setAnnouncement(`${entry.name} selected.`);
                        }}
                      />
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {entry.range} · {entry.power} · {entry.drive}
                    </span>
                    <span className="mt-1 text-xs font-semibold">
                      {entry.price === 0 ? "Included" : `+ ${currency}${entry.price.toLocaleString("en-US")}`}
                    </span>
                  </label>
                ))}
              </div>
            ) : null}

            {tab === "paint" ? (
              <div role="radiogroup" aria-label="Paint colour" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {paints.map((entry) => (
                  <label
                    key={entry.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-2.5 rounded-xl border p-2.5 transition-colors",
                      paintId === entry.id
                        ? "border-primary/60 bg-primary/[0.05]"
                        : "hover:bg-muted/40",
                    )}
                  >
                    <input
                      type="radio"
                      name="car-paint"
                      className="sr-only"
                      checked={paintId === entry.id}
                      onChange={() => {
                        setPaintId(entry.id);
                        setAnnouncement(`${entry.name} paint selected.`);
                      }}
                    />
                    <span
                      className="grid size-7 shrink-0 place-items-center rounded-full border shadow-inner"
                      style={{ background: entry.hex }}
                      aria-hidden="true"
                    >
                      {paintId === entry.id ? (
                        <Check className="size-3.5 text-white drop-shadow" strokeWidth={3} />
                      ) : null}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-xs font-medium">{entry.name}</span>
                      <span className="text-[10px] text-muted-foreground">
                        {entry.price === 0 ? "Included" : `+ ${currency}${entry.price}`}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            ) : null}

            {tab === "wheels" ? (
              <div role="radiogroup" aria-label="Wheel design" className="grid gap-2 sm:grid-cols-3">
                {wheels.map((entry) => (
                  <label
                    key={entry.id}
                    className={cn(
                      "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-colors",
                      wheelId === entry.id
                        ? "border-primary/60 bg-primary/[0.05]"
                        : "hover:bg-muted/40",
                    )}
                  >
                    <input
                      type="radio"
                      name="car-wheel"
                      className="sr-only"
                      checked={wheelId === entry.id}
                      onChange={() => {
                        setWheelId(entry.id);
                        setAnnouncement(`${entry.name} wheels selected.`);
                      }}
                    />
                    <svg viewBox="0 0 48 48" className="size-10" aria-hidden="true">
                      <circle cx="24" cy="24" r="19" className="fill-foreground/80" />
                      <circle
                        cx="24"
                        cy="24"
                        r="13"
                        fill="none"
                        stroke="#d4d4d8"
                        strokeWidth={entry.id === "aero" ? 7 : entry.id === "sport" ? 4 : 5}
                      />
                      <circle cx="24" cy="24" r="3" className="fill-background" />
                    </svg>
                    <span className="text-xs font-medium">
                      {entry.size}″ {entry.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {entry.price === 0 ? "Included" : `+ ${currency}${entry.price}`}
                    </span>
                  </label>
                ))}
              </div>
            ) : null}

            {tab === "options" ? (
              <div role="group" aria-label="Optional packages" className="grid gap-2 sm:grid-cols-2">
                {packages.map((entry) => {
                  const checked = packageIds.includes(entry.id);
                  return (
                    <label
                      key={entry.id}
                      className={cn(
                        "flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 transition-colors",
                        checked ? "border-primary/60 bg-primary/[0.05]" : "hover:bg-muted/40",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePackage(entry.id)}
                        className="mt-0.5 size-3.5 accent-[var(--primary)] dark:[color-scheme:dark]"
                      />
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{entry.name}</span>
                          <span className="shrink-0 text-[10px] font-semibold text-muted-foreground">
                            + {currency}
                            {entry.price}
                          </span>
                        </span>
                        <span className="text-[10px] leading-4 text-muted-foreground">{entry.detail}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            ) : null}

            {tab === "summary" ? (
              <div className="flex flex-col gap-2">
                <ul className="flex flex-col divide-y rounded-xl border text-xs">
                  {[
                    ["Base price", basePrice],
                    [`${trim?.name ?? "Trim"} package`, trim?.price ?? 0],
                    [`${paint?.name ?? "Paint"} paint`, paint?.price ?? 0],
                    [`${wheel?.size}″ ${wheel?.name} wheels`, wheel?.price ?? 0],
                    ...chosenPackages.map((entry) => [entry.name, entry.price] as [string, number]),
                  ].map(([label, amount], index) => (
                    <li key={`${label}-${index}`} className="flex items-center justify-between gap-2 px-3 py-1.5">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="tabular-nums">
                        {amount === 0 ? "Included" : `${currency}${Number(amount).toLocaleString("en-US")}`}
                      </span>
                    </li>
                  ))}
                  <li className="flex items-center justify-between gap-2 bg-muted/40 px-3 py-2 font-semibold">
                    <span>Total</span>
                    <span><Price value={total} reduce={reduce} currency={currency} /></span>
                  </li>
                </ul>
                {buildCode ? (
                  <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                    Saved as <span className="font-semibold">{buildCode}</span>. Share it with your
                    dealer.
                  </p>
                ) : null}
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset build
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {chosenPackages.length} option{chosenPackages.length === 1 ? "" : "s"} · {paint?.name}
          </span>
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Check className="size-3.5" aria-hidden="true" />
            Save this build
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default CarConfigurator;
