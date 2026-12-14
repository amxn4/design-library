"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Check,
  Copy,
  Dice5,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  Sparkles,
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

export type ImageStyle = {
  id: string;
  label: string;
  prompt: string;
  colors: [string, string, string];
};

export type ImageAspect = { id: string; label: string; ratio: string };
export type ImagePalette = { id: string; label: string; colors: [string, string, string] };

export type ImageBriefStudioProps = React.ComponentProps<"div"> & {
  defaultSubject?: string;
  styles: ImageStyle[];
  aspects: ImageAspect[];
  palettes: ImagePalette[];
  moods: string[];
  title?: string;
  onExport?: (brief: { prompt: string; seed: number; ratio: string }) => void;
};

type Variant = { id: string; seed: number };

function gradientFor(variant: Variant, style: ImageStyle, palette: ImagePalette) {
  const colors = palette.colors;
  const angle = 110 + (variant.seed % 90);
  return `linear-gradient(${angle}deg, ${colors[0]} 0%, ${style.colors[1]} 46%, ${colors[2]} 100%)`;
}

export function ImageBriefStudio({
  defaultSubject = "A calm reading corner with warm afternoon light",
  styles,
  aspects,
  palettes,
  moods,
  title = "Image brief studio",
  onExport,
  className,
  ...props
}: ImageBriefStudioProps) {
  const reduce = useHydratedReducedMotion();
  const [subject, setSubject] = React.useState(defaultSubject);
  const [styleId, setStyleId] = React.useState(styles[0]?.id ?? "");
  const [aspectId, setAspectId] = React.useState(aspects[0]?.id ?? "");
  const [paletteId, setPaletteId] = React.useState(palettes[0]?.id ?? "");
  const [moodIds, setMoodIds] = React.useState<string[]>([moods[0], moods[1]].filter(Boolean));
  const [seed, setSeed] = React.useState(4821);
  const [generating, setGenerating] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [variants, setVariants] = React.useState<Variant[]>(() =>
    Array.from({ length: 4 }, (_, index) => ({
      id: `variant-4821-${index}`,
      seed: 4821 + index * 137,
    })),
  );
  const [selectedId, setSelectedId] = React.useState<string | null>("variant-4821-0");
  const [copied, setCopied] = React.useState(false);
  const [generatedSignature, setGeneratedSignature] = React.useState(
    JSON.stringify([defaultSubject, styles[0]?.id ?? "", aspects[0]?.id ?? "", palettes[0]?.id ?? "", [moods[0], moods[1]].filter(Boolean), 4821]),
  );
  const [announcement, setAnnouncement] = React.useState("");
  const timer = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (timer.current !== null) window.clearInterval(timer.current);
    },
    [],
  );

  const style = styles.find((entry) => entry.id === styleId) ?? styles[0];
  const aspect = aspects.find((entry) => entry.id === aspectId) ?? aspects[0];
  const palette = palettes.find((entry) => entry.id === paletteId) ?? palettes[0];
  const selected = variants.find((variant) => variant.id === selectedId) ?? null;

  const prompt = [
    subject.trim() || "An untitled scene",
    style?.prompt,
    moodIds.length > 0 ? `${moodIds.join(", ")} mood` : "",
    `${aspect?.label ?? "Square"} composition`,
    `${palette?.label ?? "Neutral"} palette`,
    `seed ${seed}`,
  ]
    .filter(Boolean)
    .join(", ");

  const wordCount = prompt.split(/\s+/).filter(Boolean).length;
  const tokenEstimate = Math.max(1, Math.ceil(prompt.length / 4));
  const signature = JSON.stringify([subject, styleId, aspectId, paletteId, moodIds, seed]);
  const signatureRef = React.useRef(signature);
  signatureRef.current = signature;
  const dirty = signature !== generatedSignature;

  const generate = () => {
    if (timer.current !== null) window.clearInterval(timer.current);
    setGenerating(true);
    setProgress(0);
    setSelectedId(null);
    let step = 0;
    timer.current = window.setInterval(() => {
      step += 1;
      setProgress(Math.min(100, step * 10));
      if (step >= 10) {
        if (timer.current !== null) window.clearInterval(timer.current);
        setVariants(
          Array.from({ length: 4 }, (_, index) => ({
            id: `variant-${seed}-${index}`,
            seed: seed + index * 137,
          })),
        );
        setGenerating(false);
        setGeneratedSignature(signatureRef.current);
        setAnnouncement("Four directions generated. Pick one to export.");
      }
    }, 90);
  };

  const surprise = () => {
    const nextSeed = Math.floor(1000 + Math.random() * 9000);
    setSeed(nextSeed);
    const randomStyle = styles[Math.floor(Math.random() * styles.length)];
    const randomPalette = palettes[Math.floor(Math.random() * palettes.length)];
    if (randomStyle) setStyleId(randomStyle.id);
    if (randomPalette) setPaletteId(randomPalette.id);
    setVariants([]);
    setSelectedId(null);
    setAnnouncement("Style, palette and seed randomised.");
  };

  const copy = async () => {
    const brief = JSON.stringify(
      {
        prompt,
        seed: selected?.seed ?? seed,
        ratio: aspect?.ratio,
        style: style?.label,
        palette: palette?.label,
        moods: moodIds,
      },
      null,
      2,
    );
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
      setAnnouncement("Brief copied as JSON.");
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setAnnouncement("Clipboard access was blocked.");
    }
  };

  const exportBrief = () => {
    setAnnouncement("Direction exported to the creative queue.");
    onExport?.({ prompt, seed: selected?.seed ?? seed, ratio: aspect?.ratio ?? "1:1" });
  };

  const reset = () => {
    setSubject(defaultSubject);
    setStyleId(styles[0]?.id ?? "");
    setAspectId(aspects[0]?.id ?? "");
    setPaletteId(palettes[0]?.id ?? "");
    setMoodIds([moods[0], moods[1]].filter(Boolean));
    setSeed(4821);
    setVariants(
      Array.from({ length: 4 }, (_, index) => ({
        id: `variant-4821-${index}`,
        seed: 4821 + index * 137,
      })),
    );
    setSelectedId("variant-4821-0");
    setProgress(0);
    setGenerating(false);
    setGeneratedSignature(
      JSON.stringify([
        defaultSubject,
        styles[0]?.id ?? "",
        aspects[0]?.id ?? "",
        palettes[0]?.id ?? "",
        [moods[0], moods[1]].filter(Boolean),
        4821,
      ]),
    );
    setAnnouncement("Studio reset.");
  };

  return (
    <div
      data-slot="image-brief-studio"
      data-style={styleId}
      data-ratio={aspect?.ratio}
      data-variants={variants.length}
      data-selected={selectedId ?? ""}
      data-generating={generating}
      data-moods={moodIds.length}
      data-dirty={dirty}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <ImageIcon className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              Shape a visual direction, generate variations and export the brief.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={surprise}
          className="inline-flex items-center gap-1 rounded-full border bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Dice5 className="size-3" aria-hidden="true" />
          Surprise me
        </button>
      </div>

      <div className="grid gap-3 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-2.5">
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Subject</span>
            <textarea
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              rows={2}
              className="resize-none rounded-lg border bg-background px-2.5 py-2 text-[11px] leading-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Describe the scene, subject and setting."
            />
          </label>

          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Illustration style</p>
            <div role="radiogroup" aria-label="Illustration style" className="grid grid-cols-2 gap-1.5">
              {styles.map((entry) => (
                <label
                  key={entry.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-2 rounded-lg border p-1.5 transition-colors",
                    styleId === entry.id ? "border-primary/60 bg-primary/[0.05]" : "hover:bg-muted/40",
                  )}
                >
                  <input
                    type="radio"
                    name="image-style"
                    className="sr-only"
                    checked={styleId === entry.id}
                    onChange={() => setStyleId(entry.id)}
                  />
                  <span
                    className="size-6 shrink-0 rounded-md"
                    style={{
                      background: `linear-gradient(135deg, ${entry.colors[0]}, ${entry.colors[1]}, ${entry.colors[2]})`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[10px] font-semibold">{entry.label}</span>
                    <span className="truncate text-[8px] text-muted-foreground">{entry.prompt}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Aspect</p>
              <div role="radiogroup" aria-label="Aspect ratio" className="flex gap-1">
                {aspects.map((entry) => (
                  <label
                    key={entry.id}
                    className={cn(
                      "flex-1 cursor-pointer rounded-md border py-1 text-center text-[9px] font-medium transition-colors",
                      aspectId === entry.id ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted",
                    )}
                  >
                    <input
                      type="radio"
                      name="image-aspect"
                      className="sr-only"
                      checked={aspectId === entry.id}
                      onChange={() => setAspectId(entry.id)}
                    />
                    {entry.label}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Palette</p>
              <div role="radiogroup" aria-label="Palette" className="flex gap-1">
                {palettes.map((entry) => (
                  <label
                    key={entry.id}
                    className={cn(
                      "flex flex-1 cursor-pointer items-center justify-center gap-0.5 rounded-md border py-1 transition-colors",
                      paletteId === entry.id ? "border-primary/60 bg-primary/[0.05]" : "hover:bg-muted",
                    )}
                    title={entry.label}
                  >
                    <input
                      type="radio"
                      name="image-palette"
                      className="sr-only"
                      checked={paletteId === entry.id}
                      onChange={() => setPaletteId(entry.id)}
                    />
                    {entry.colors.map((color) => (
                      <span key={color} className="size-2 rounded-full" style={{ background: color }} aria-hidden="true" />
                    ))}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Mood</p>
            <div className="flex flex-wrap gap-1">
              {moods.map((mood) => {
                const on = moodIds.includes(mood);
                return (
                  <button
                    key={mood}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      setMoodIds((current) =>
                        current.includes(mood)
                          ? current.filter((entry) => entry !== mood)
                          : [...current, mood],
                      )
                    }
                    className={cn(
                      "rounded-full border px-2 py-0.5 text-[9px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      on ? "border-primary bg-primary text-primary-foreground" : "bg-background text-muted-foreground hover:bg-muted",
                    )}
                  >
                    {mood}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground">
              Seed
              <input
                type="number"
                min={1}
                max={9999}
                value={seed}
                onChange={(event) => setSeed(Math.max(1, Math.min(9999, Number(event.target.value) || 1)))}
                className="w-16 rounded-md border bg-background px-1.5 py-0.5 text-right text-[10px] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
            <button
              type="button"
              onClick={() => setSeed(Math.floor(1000 + Math.random() * 9000))}
              aria-label="Roll a new seed"
              className="rounded-md border bg-background p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Dice5 className="size-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={generate}
              disabled={generating}
              className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Wand2 className="size-3.5" aria-hidden="true" />
              {generating ? "Generating" : "Generate 4"}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              <Layers className="size-3" aria-hidden="true" />
              Directions
              {dirty && variants.length > 0 && !generating ? (
                <span className="rounded-full bg-amber-500/10 px-1.5 py-0.5 text-[8px] font-semibold normal-case tracking-normal text-amber-700 dark:text-amber-300">
                  Brief changed
                </span>
              ) : null}
            </span>
            {selected ? (
              <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-semibold text-primary">
                seed {selected.seed}
              </span>
            ) : null}
          </div>

          <div className="relative min-h-48 flex-1 rounded-xl border bg-muted/20 p-1.5">
            {variants.length === 0 && !generating ? (
              <div className="flex h-full min-h-48 flex-col items-center justify-center gap-1 text-center">
                <Sparkles className="size-5 text-muted-foreground" aria-hidden="true" />
                <p className="text-[11px] font-medium">No directions yet</p>
                <p className="max-w-48 text-[9px] text-muted-foreground">
                  Set the brief and generate four variations.
                </p>
              </div>
            ) : null}
            {generating ? (
              <div className="flex h-full min-h-48 flex-col items-center justify-center gap-2 px-6">
                <div className="h-1.5 w-full max-w-48 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className="h-full rounded-full bg-primary"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: reduce ? 0 : 0.1 }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground">{progress}% · arranging shapes and light</p>
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-1.5">
              {variants.map((variant, index) => {
                const isSelected = selectedId === variant.id;
                const sunX = 18 + (variant.seed % 55);
                const sunY = 16 + ((variant.seed * 7) % 32);
                const sunSize = 20 + (variant.seed % 24);
                const horizon = 54 + (variant.seed % 18);
                return (
                  <motion.button
                    key={variant.id}
                    type="button"
                    initial={reduce ? false : { opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: reduce ? 0 : index * 0.06, duration: 0.3, ease: EASE }}
                    onClick={() => {
                      setSelectedId(variant.id);
                      setAnnouncement(`Direction ${index + 1} selected.`);
                    }}
                    aria-pressed={isSelected}
                    aria-label={`Select direction ${index + 1} with seed ${variant.seed}`}
                    className={cn(
                      "relative overflow-hidden rounded-lg border p-0 transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-card",
                    )}
                    style={{ aspectRatio: aspect?.ratio ?? "1 / 1" }}
                  >
                    <span
                      className="absolute inset-0"
                      style={{ background: gradientFor(variant, style, palette) }}
                      aria-hidden="true"
                    />
                    <span
                      className="absolute inset-0 opacity-40"
                      style={{
                        background: `radial-gradient(circle at ${20 + (variant.seed % 60)}% ${30 + (variant.seed % 40)}%, rgba(255,255,255,0.5), transparent 55%)`,
                      }}
                      aria-hidden="true"
                    />
                    <span
                      className="absolute rounded-full opacity-70 blur-[0.5px]"
                      style={{
                        left: `${sunX}%`,
                        top: `${sunY}%`,
                        width: `${sunSize}%`,
                        height: `${sunSize}%`,
                        background: style?.colors[0] ?? palette?.colors[0],
                        boxShadow: `0 0 24px ${style?.colors[0] ?? palette?.colors[0]}`,
                      }}
                      aria-hidden="true"
                    />
                    <span
                      className="absolute inset-x-0 bottom-0 opacity-80"
                      style={{
                        top: `${horizon}%`,
                        background: `linear-gradient(180deg, transparent, ${palette?.colors[2] ?? "#000"} 70%)`,
                      }}
                      aria-hidden="true"
                    />
                    <span
                      className="absolute opacity-50 mix-blend-soft-light"
                      style={{
                        left: `${12 + ((variant.seed * 3) % 30)}%`,
                        bottom: `${8 + (variant.seed % 18)}%`,
                        width: `${26 + (variant.seed % 30)}%`,
                        height: `${7 + (variant.seed % 10)}%`,
                        borderRadius: "999px",
                        background: style?.colors[2] ?? palette?.colors[1],
                        transform: `rotate(${-12 + (variant.seed % 24)}deg)`,
                      }}
                      aria-hidden="true"
                    />
                    <span className="absolute inset-x-2 bottom-2 flex items-end justify-between gap-1 text-[8px] font-medium text-white/90 drop-shadow">
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <span>{variant.seed}</span>
                    </span>
                    {isSelected ? (
                      <span className="absolute right-1.5 top-1.5 grid size-4 place-items-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-2.5" aria-hidden="true" />
                      </span>
                    ) : null}
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border bg-background px-2.5 py-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[8px] font-semibold uppercase tracking-wide text-muted-foreground">
                Compiled prompt
              </p>
              <span className="text-[8px] tabular-nums text-muted-foreground">
                {wordCount} words · ~{tokenEstimate} tokens
              </span>
            </div>
            <p className="mt-0.5 line-clamp-3 text-[10px] leading-4 text-foreground/85">{prompt}</p>
          </div>

          <dl className="grid grid-cols-3 gap-1">
            <div className="rounded-md border bg-background px-1.5 py-1">
              <dt className="text-[8px] text-muted-foreground">Style</dt>
              <dd className="truncate text-[9px] font-semibold">{style?.label ?? "—"}</dd>
            </div>
            <div className="rounded-md border bg-background px-1.5 py-1">
              <dt className="text-[8px] text-muted-foreground">Moods</dt>
              <dd className="truncate text-[9px] font-semibold">
                {moodIds.length > 0 ? moodIds.join(", ") : "none"}
              </dd>
            </div>
            <div className="rounded-md border bg-background px-1.5 py-1">
              <dt className="text-[8px] text-muted-foreground">Palette</dt>
              <dd className="flex items-center gap-1 text-[9px] font-semibold">
                {palette?.colors.map((color) => (
                  <span
                    key={color}
                    className="size-2 rounded-full border border-black/10"
                    style={{ background: color }}
                    aria-hidden="true"
                  />
                ))}
                <span className="truncate">{palette?.label ?? "—"}</span>
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 text-[10px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {copied ? <Check className="size-3" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
              {copied ? "Copied brief" : "Copy brief"}
            </button>
            <button
              type="button"
              onClick={exportBrief}
              disabled={!selected}
              className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[10px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Sparkles className="size-3" aria-hidden="true" />
              Export direction
            </button>
          </div>
          <AnimatePresence>
            {selected ? (
              <motion.p
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-[10px] text-emerald-700 dark:text-emerald-300"
              >
                {style?.label} · {aspect?.label} · {palette?.label} · seed {selected.seed} ready to
                export.
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="text-[9px] text-muted-foreground">
          Previews are generated locally; no image service is called.
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default ImageBriefStudio;
