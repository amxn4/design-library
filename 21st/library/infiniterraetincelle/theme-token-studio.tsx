"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Copy,
  Moon,
  Palette,
  RotateCcw,
  Save,
  Sun,
  SwatchBook,
  Undo2,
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

export type ThemeTokens = {
  background: string;
  surface: string;
  foreground: string;
  primary: string;
  accent: string;
  muted: string;
  border: string;
  radius: number;
};

export type ThemePreset = {
  id: string;
  name: string;
  light: ThemeTokens;
  dark: ThemeTokens;
};

export type ThemeTokenStudioProps = React.ComponentProps<"div"> & {
  initialLight: ThemeTokens;
  initialDark: ThemeTokens;
  presets?: ThemePreset[];
  title?: string;
  description?: string;
  onSave?: (light: ThemeTokens, dark: ThemeTokens) => void;
};

type Mode = "light" | "dark";
type PaletteKey = keyof Omit<ThemeTokens, "radius">;

const TOKEN_LABELS: { key: PaletteKey; label: string; hint: string }[] = [
  { key: "background", label: "Background", hint: "Page canvas" },
  { key: "surface", label: "Surface", hint: "Cards and panels" },
  { key: "foreground", label: "Foreground", hint: "Primary text" },
  { key: "primary", label: "Primary", hint: "Actions and focus" },
  { key: "accent", label: "Accent", hint: "Highlights and charts" },
  { key: "muted", label: "Muted", hint: "Quiet fills" },
  { key: "border", label: "Border", hint: "Dividers and outlines" },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((part) => part + part).join("") : clean;
  const value = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(value)) return [0, 0, 0];
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function channel(value: number) {
  const normalized = value / 255;
  return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: string, b: string) {
  const lighter = Math.max(luminance(a), luminance(b));
  const darker = Math.min(luminance(a), luminance(b));
  return (lighter + 0.05) / (darker + 0.05);
}

function readableOn(background: string) {
  return contrast(background, "#ffffff") >= contrast(background, "#000000") ? "#ffffff" : "#111111";
}

function grade(ratio: number) {
  if (ratio >= 7) return { label: "AAA", className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300" };
  if (ratio >= 4.5) return { label: "AA", className: "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300" };
  if (ratio >= 3) return { label: "Large text only", className: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300" };
  return { label: "Fail", className: "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300" };
}

function copyTokens(tokens: ThemeTokens) {
  return [
    `--background: ${tokens.background};`,
    `--surface: ${tokens.surface};`,
    `--foreground: ${tokens.foreground};`,
    `--primary: ${tokens.primary};`,
    `--accent: ${tokens.accent};`,
    `--muted: ${tokens.muted};`,
    `--border: ${tokens.border};`,
    `--radius: ${tokens.radius}px;`,
  ].join("\n");
}

function HexField({
  value,
  label,
  onChange,
}: {
  value: string;
  label: string;
  onChange: (value: string) => void;
}) {
  const [draft, setDraft] = React.useState(value);
  React.useEffect(() => setDraft(value), [value]);
  return (
    <input
      value={draft}
      aria-label={`${label} hex value`}
      spellCheck={false}
      onChange={(event) => {
        setDraft(event.target.value);
        if (/^#[0-9a-f]{6}$/i.test(event.target.value)) onChange(event.target.value.toLowerCase());
      }}
      onBlur={() => setDraft(value)}
      className="w-[74px] rounded-md border border-border bg-background px-1.5 py-1 font-mono text-[10px] uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    />
  );
}

export function ThemeTokenStudio({
  initialLight,
  initialDark,
  presets = [],
  title = "Theme token studio",
  description = "Tune the palette against a real interface, check contrast and copy the CSS variables straight into a project.",
  onSave,
  className,
  ...props
}: ThemeTokenStudioProps) {
  const reduce = useHydratedReducedMotion();
  const [light, setLight] = React.useState<ThemeTokens>(initialLight);
  const [dark, setDark] = React.useState<ThemeTokens>(initialDark);
  const [baseline, setBaseline] = React.useState<{ light: ThemeTokens; dark: ThemeTokens }>({
    light: initialLight,
    dark: initialDark,
  });
  const [mode, setMode] = React.useState<Mode>("light");
  const [selectedKey, setSelectedKey] = React.useState<PaletteKey>("primary");
  const [copied, setCopied] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [notice, setNotice] = React.useState("");
  const noticeTimer = React.useRef<number | null>(null);
  const copyTimer = React.useRef<number | null>(null);
  const modeRefs = React.useRef(new Map<Mode, HTMLButtonElement>());

  React.useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const tokens = mode === "light" ? light : dark;
  const dirty = JSON.stringify(light) !== JSON.stringify(baseline.light) || JSON.stringify(dark) !== JSON.stringify(baseline.dark);
  const activeToken = TOKEN_LABELS.find((entry) => entry.key === selectedKey);
  const ratio = contrast(tokens.foreground, tokens.background);
  const primaryRatio = contrast(tokens.primary, tokens.background);
  const mutedRatio = contrast(tokens.muted, tokens.surface);
  const foregroundOnPrimary = readableOn(tokens.primary);

  const announce = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3600);
  };

  const update = (patch: Partial<ThemeTokens>) => {
    if (mode === "light") setLight((current) => ({ ...current, ...patch }));
    else setDark((current) => ({ ...current, ...patch }));
    setSaved(false);
  };

  const setToken = (key: PaletteKey, value: string) => {
    update({ [key]: value } as Partial<ThemeTokens>);
  };

  const applyPreset = (preset: ThemePreset) => {
    setLight(preset.light);
    setDark(preset.dark);
    setSaved(false);
    announce(`${preset.name} preset applied.`);
  };

  const copyCss = async () => {
    const css = `:root {\n${copyTokens(light)
      .split("\n")
      .map((line) => `  ${line}`)
      .join("\n")}\n}\n\n.dark {\n${copyTokens(dark)
      .split("\n")
      .map((line) => `  ${line}`)
      .join("\n")}\n}`;
    try {
      await navigator.clipboard.writeText(css);
    } catch {
      // Clipboard access may be unavailable in a preview iframe.
    }
    setCopied(true);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
    announce("CSS variables copied.");
  };

  const save = () => {
    setBaseline({ light, dark });
    setSaved(true);
    announce("Theme saved.");
    onSave?.(light, dark);
  };

  const reset = () => {
    setLight(baseline.light);
    setDark(baseline.dark);
    setSaved(false);
    announce("Theme reset to the last saved palette.");
  };

  const onModeKey = (event: React.KeyboardEvent, current: Mode) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const order: Mode[] = ["light", "dark"];
    const index = order.indexOf(current);
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = order.length - 1;
    else if (event.key === "ArrowRight") next = index === order.length - 1 ? 0 : index + 1;
    else next = index === 0 ? order.length - 1 : index - 1;
    const target = order[next];
    if (!target) return;
    setMode(target);
    modeRefs.current.get(target)?.focus();
  };

  const modeTabs: { id: Mode; label: string; icon: React.ReactNode }[] = [
    { id: "light", label: "Light", icon: <Sun className="size-3" aria-hidden="true" /> },
    { id: "dark", label: "Dark", icon: <Moon className="size-3" aria-hidden="true" /> },
  ];

  return (
    <div
      data-slot="theme-token-studio"
      data-mode={mode}
      data-token={selectedKey}
      data-contrast={ratio.toFixed(2)}
      data-dirty={dirty ? "true" : "false"}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <Palette className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
            <p className="max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <div role="tablist" aria-label="Preview mode" className="flex items-center gap-0.5 rounded-lg border border-border bg-background p-0.5">
            {modeTabs.map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(node) => {
                    if (node) modeRefs.current.set(tab.id, node);
                    else modeRefs.current.delete(tab.id);
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setMode(tab.id)}
                  onKeyDown={(event) => onModeKey(event, tab.id)}
                  className={cn(
                    "relative inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId={reduce ? undefined : "theme-mode"}
                      className="absolute inset-0 rounded-md bg-primary"
                      transition={{ type: "spring", stiffness: 340, damping: 30 }}
                    />
                  ) : null}
                  <span className="relative inline-flex items-center gap-1">
                    {tab.icon}
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={copyCss}
            className="inline-flex items-center gap-1 rounded-lg border border-border px-2 py-1.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {copied ? <Check className="size-3 text-emerald-500" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
            {copied ? "Copied" : "Copy CSS"}
          </button>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start">
        <section className="min-w-0 rounded-xl border border-border bg-background p-3" aria-label="Theme tokens">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold">Tokens</h4>
            <span className="text-[9px] text-muted-foreground">{mode === "light" ? "Light palette" : "Dark palette"}</span>
          </div>

          {presets.length > 0 ? (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  aria-label={`Apply ${preset.name} preset`}
                  className="inline-flex items-center gap-1 rounded-md border border-border px-1.5 py-0.5 text-[9px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="flex -space-x-0.5" aria-hidden="true">
                    <span className="size-2 rounded-full border border-background" style={{ background: preset.light.primary }} />
                    <span className="size-2 rounded-full border border-background" style={{ background: preset.light.accent }} />
                    <span className="size-2 rounded-full border border-background" style={{ background: preset.light.surface }} />
                  </span>
                  {preset.name}
                </button>
              ))}
            </div>
          ) : null}

          <ul className="mt-2 space-y-1">
            {TOKEN_LABELS.map((entry) => {
              const value = tokens[entry.key];
              const active = selectedKey === entry.key;
              return (
                <li key={entry.key}>
                  <button
                    type="button"
                    onClick={() => setSelectedKey(entry.key)}
                    aria-pressed={active}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active ? "border-primary/40 bg-primary/[0.04]" : "border-border bg-background hover:bg-muted/40",
                    )}
                  >
                    <span
                      className="size-5 shrink-0 rounded-md border border-black/10 shadow-inner"
                      style={{ background: value }}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-medium">{entry.label}</span>
                      <span className="block text-[9px] text-muted-foreground">{entry.hint}</span>
                    </span>
                    <span className="font-mono text-[9px] uppercase text-muted-foreground">{value}</span>
                  </button>
                </li>
              );
            })}
            <li className="flex items-center gap-2 rounded-lg border border-border bg-background px-2 py-1.5">
              <span className="grid size-5 shrink-0 place-items-center rounded-md bg-muted text-[8px] font-semibold text-muted-foreground" aria-hidden="true">
                R
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium">Radius</span>
                <span className="block text-[9px] text-muted-foreground">Corners across the interface</span>
              </span>
              <input
                type="range"
                min={0}
                max={24}
                value={tokens.radius}
                aria-label="Corner radius"
                onChange={(event) => update({ radius: Number(event.target.value) })}
                className="w-20 accent-primary"
              />
              <span className="w-8 text-right text-[10px] tabular-nums">{tokens.radius}px</span>
            </li>
          </ul>

          <div className="mt-2 rounded-lg border border-border bg-muted/30 p-2">
            <p className="text-[9px] font-medium uppercase tracking-wide text-muted-foreground">
              {activeToken?.label ?? "Token"}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <input
                type="color"
                aria-label={`Pick ${activeToken?.label ?? "token"} colour`}
                value={tokens[selectedKey]}
                onChange={(event) => setToken(selectedKey, event.target.value.toLowerCase())}
                className="h-7 w-10 cursor-pointer rounded border border-border bg-background p-0.5"
              />
              <HexField
                value={tokens[selectedKey]}
                label={activeToken?.label ?? "Token"}
                onChange={(value) => setToken(selectedKey, value)}
              />
              <span className="text-[9px] text-muted-foreground">Used for {activeToken?.hint.toLowerCase() ?? "the interface"}.</span>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-1.5">
            <button
              type="button"
              onClick={save}
              disabled={!dirty}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Save className="size-3.5" aria-hidden="true" />
              Save theme
            </button>
            <button
              type="button"
              onClick={reset}
              disabled={!dirty}
              className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
          <AnimatePresence initial={false}>
            {dirty ? (
              <motion.p
                initial={reduce ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-1.5 inline-flex items-center gap-1 overflow-hidden text-[9px] text-amber-600 dark:text-amber-300"
              >
                <Undo2 className="size-2.5" aria-hidden="true" />
                Unsaved palette changes
              </motion.p>
            ) : null}
          </AnimatePresence>
        </section>

        <section className="min-w-0 rounded-xl border border-border bg-background p-3" aria-label="Live preview">
          <div className="flex items-center justify-between gap-2">
            <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold">
              <SwatchBook className="size-3.5 text-muted-foreground" aria-hidden="true" />
              Live preview
            </h4>
            <span className="text-[9px] text-muted-foreground">{mode === "light" ? "Light" : "Dark"} · radius {tokens.radius}px</span>
          </div>

          <div
            className="mt-2 overflow-hidden border"
            style={{
              background: tokens.background,
              color: tokens.foreground,
              borderColor: tokens.border,
              borderRadius: tokens.radius,
            }}
          >
            <div
              className="flex items-center justify-between border-b px-2.5 py-1.5"
              style={{ borderColor: tokens.border, background: tokens.surface }}
            >
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="size-1.5 rounded-full" style={{ background: tokens.accent }} />
                <span className="size-1.5 rounded-full" style={{ background: tokens.primary }} />
                <span className="size-1.5 rounded-full" style={{ background: tokens.muted }} />
              </span>
              <span className="text-[8px] font-semibold uppercase tracking-wide" style={{ color: tokens.foreground }}>
                Preview
              </span>
              <span className="rounded-full px-1.5 py-px text-[7px] font-medium" style={{ background: tokens.accent, color: readableOn(tokens.accent) }}>
                New
              </span>
            </div>
            <div className="flex">
              <aside className="hidden w-20 shrink-0 border-r p-1.5 sm:block" style={{ borderColor: tokens.border, background: tokens.surface }}>
                {["Overview", "Projects", "Reports", "Settings"].map((item, index) => (
                  <div
                    key={item}
                    className="mb-0.5 flex items-center gap-1 rounded-md px-1 py-0.5 text-[7px]"
                    style={{
                      background: index === 0 ? tokens.muted : "transparent",
                      color: index === 0 ? tokens.foreground : tokens.muted,
                    }}
                  >
                    <span className="size-1 rounded-full" style={{ background: index === 0 ? tokens.primary : tokens.border }} aria-hidden="true" />
                    {item}
                  </div>
                ))}
              </aside>
              <div className="min-w-0 flex-1 p-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold" style={{ color: tokens.foreground }}>
                      Workspace overview
                    </p>
                    <p className="mt-0.5 text-[7px]" style={{ color: tokens.muted }}>
                      Tokens applied to real components
                    </p>
                  </div>
                  <button
                    type="button"
                    tabIndex={-1}
                    className="rounded-md px-1.5 py-0.5 text-[7px] font-semibold"
                    style={{ background: tokens.primary, color: foregroundOnPrimary }}
                  >
                    New report
                  </button>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  <div className="rounded-md border p-1.5" style={{ borderColor: tokens.border, background: tokens.surface }}>
                    <p className="text-[6px] uppercase tracking-wide" style={{ color: tokens.muted }}>
                      Active users
                    </p>
                    <p className="text-[12px] font-semibold" style={{ color: tokens.foreground }}>
                      2,481
                    </p>
                    <div className="mt-1 h-1 overflow-hidden rounded-full" style={{ background: tokens.muted }}>
                      <div className="h-full w-2/3 rounded-full" style={{ background: tokens.accent }} />
                    </div>
                  </div>
                  <div className="rounded-md border p-1.5" style={{ borderColor: tokens.border, background: tokens.surface }}>
                    <p className="text-[6px] uppercase tracking-wide" style={{ color: tokens.muted }}>
                      Conversion
                    </p>
                    <p className="text-[12px] font-semibold" style={{ color: tokens.foreground }}>
                      6.4%
                    </p>
                    <div className="mt-1 flex gap-0.5" aria-hidden="true">
                      {[40, 65, 50, 80, 60, 90, 72].map((height, index) => (
                        <span key={index} className="w-1 rounded-sm" style={{ height: `${height / 10}px`, background: tokens.primary }} />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-1.5 flex items-center gap-1">
                  <div className="flex-1 rounded-md border px-1.5 py-1 text-[7px]" style={{ borderColor: tokens.border, color: tokens.muted }}>
                    Search…
                  </div>
                  <button
                    type="button"
                    tabIndex={-1}
                    className="rounded-md border px-1.5 py-1 text-[7px]"
                    style={{ borderColor: tokens.border, color: tokens.foreground }}
                  >
                    Filter
                  </button>
                </div>
                <div className="mt-1.5 flex items-center gap-1 text-[6px]" style={{ color: tokens.muted }}>
                  <span className="size-1 rounded-full" style={{ background: tokens.accent }} aria-hidden="true" />
                  Focus ring and accents stay readable in both palettes.
                </div>
              </div>
            </div>
          </div>

          <div className="mt-2 grid gap-1 sm:grid-cols-3">
            {[
              { label: "Text / background", value: ratio },
              { label: "Primary / background", value: primaryRatio },
              { label: "Muted / surface", value: mutedRatio },
            ].map((check) => {
              const badge = grade(check.value);
              return (
                <div key={check.label} className="rounded-lg border border-border p-1.5">
                  <p className="text-[8px] font-medium text-muted-foreground">{check.label}</p>
                  <div className="mt-0.5 flex items-center justify-between gap-1">
                    <span className="text-[11px] font-semibold tabular-nums">{check.value.toFixed(2)}:1</span>
                    <span className={cn("rounded-full border px-1 py-px text-[7px] font-medium", badge.className)}>{badge.label}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-2 rounded-lg border border-border bg-muted/30 p-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9px] font-medium uppercase tracking-wide text-muted-foreground">CSS variables</p>
              <span className="text-[8px] text-muted-foreground">:root · .dark</span>
            </div>
            <pre className="mt-1 max-h-24 overflow-auto font-mono text-[8px] leading-3 text-muted-foreground">
              {`:root {\n${copyTokens(light)
                .split("\n")
                .map((line) => `  ${line}`)
                .join("\n")}\n}`}
            </pre>
          </div>
        </section>
      </div>

      <AnimatePresence>
        {saved ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-700 dark:text-emerald-300"
          >
            <Check className="size-3.5" aria-hidden="true" />
            Theme saved. Both palettes are now the baseline for reset.
          </motion.div>
        ) : null}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </div>
  );
}

export default ThemeTokenStudio;
