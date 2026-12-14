"use client";

import { useEffect, useId, useState, type ButtonHTMLAttributes, type ReactNode } from "react";

/* ─────────────────────────────────────────────────────────
 * RECOMMENDATION CARD — an agent proposal with alternatives
 *
 * The card states one recommended action with a confidence
 * meter. "Alternatives" opens a drawer listing the other
 * options; picking one promotes it to the recommendation.
 * The primary action confirms and turns into a success state.
 *
 * Props
 *   agent         { name, avatar?, meta? } shown above the question
 *   title         the question the agent is asking
 *   options       recommendation options (body, short label,
 *                 signal 0–3, tone, confidence label, CTA,
 *                 evidence tiles { label, value, note?, tone? })
 *   labels        alternatives / other options / accepted copy
 *   defaultIndex  which option is recommended initially
 *   onAccept / onSelect
 *
 * Also exports EntityChip and ValuePill for composing option
 * bodies inline. Themed with the shadcn variables so light and
 * dark both work. Esc closes the drawer.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const KEYFRAMES = `
@keyframes rc-fade-in{from{opacity:0}to{opacity:1}}
@keyframes rc-pop{from{opacity:.6;transform:scale(.96)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){[data-rc-anim]{animation:none!important;transition:none!important}}
`;

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

/* ---------- inline atoms ---------- */

type ButtonVariant = "primary" | "secondary" | "accent" | "success";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-foreground text-background hover:opacity-90 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]",
  secondary: "bg-card text-foreground border border-border shadow-sm hover:bg-accent aria-expanded:bg-accent",
  accent: "bg-primary text-primary-foreground hover:opacity-90 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]",
  success: "bg-emerald-600 text-white hover:bg-emerald-600 dark:bg-emerald-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]",
};

function Button({ variant = "secondary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      type="button"
      className={`inline-flex h-9 select-none items-center justify-center gap-1.5 rounded-lg px-3.5 text-[14px] font-medium leading-none transition-[transform,background-color,opacity,color] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

/** inline entity reference — a monogram disc plus a name */
export function EntityChip({ name, color, monogram }: {
  name: string;
  /** CSS colour for the monogram disc; defaults to the primary colour */
  color?: string;
  /** glyph inside the disc; defaults to the first letter */
  monogram?: ReactNode;
}) {
  return (
    <span className="mx-0.5 inline-flex items-center gap-1 rounded-full bg-muted py-px pl-[3px] pr-1.5 align-middle ring-1 ring-border">
      <span
        className={`flex size-4 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold leading-none ${color ? "text-white" : "bg-primary text-primary-foreground"}`}
        style={color ? { background: color } : undefined}
      >
        {monogram ?? name.charAt(0).toUpperCase()}
      </span>
      <span className="text-[13.5px] font-medium text-foreground">{name}</span>
    </span>
  );
}

export type ValuePillTone = "neutral" | "success" | "warning" | "danger" | "primary";

const PILL_TONES: Record<ValuePillTone, string> = {
  neutral: "bg-muted text-muted-foreground ring-border",
  success: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-400",
  warning: "bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-400",
  danger: "bg-rose-500/10 text-rose-700 ring-rose-500/25 dark:text-rose-400",
  primary: "bg-primary/10 text-primary ring-primary/25",
};

/** inline value badge — a date, a name or a count set off in prose */
export function ValuePill({ children, tone = "neutral" }: { children: ReactNode; tone?: ValuePillTone }) {
  return (
    <span className={`mx-0.5 inline-flex items-center rounded-full px-1.5 align-middle text-[13.5px] font-medium ring-1 ${PILL_TONES[tone]}`}>
      {children}
    </span>
  );
}

/* ---------- types ---------- */

export type RecommendationTone = "success" | "warning" | "neutral";

export type RecommendationOption = {
  key: string;
  /** the full recommendation, as prose */
  body: ReactNode;
  /** one-line summary used in the alternatives list */
  short: string;
  /** confidence bars lit, 0–3 */
  signal: number;
  /** colour of the confidence meter */
  tone: RecommendationTone;
  /** confidence label, e.g. "High confidence" */
  label: string;
  /** primary action label */
  cta: string;
  /** primary action style */
  ctaVariant?: "primary" | "accent";
  /** the numbers behind the option, shown as small tiles */
  evidence?: RecommendationEvidence[];
};

export type RecommendationEvidence = {
  label: string;
  value: string;
  /** small line under the value */
  note?: string;
  tone?: ValuePillTone;
};

export type RecommendationLabels = {
  alternatives: string;
  otherOptions: string;
  accepted: string;
};

const DEFAULT_LABELS: RecommendationLabels = {
  alternatives: "Alternatives",
  otherOptions: "Other options",
  accepted: "Accepted",
};

export type RecommendationCardProps = {
  /** the question the agent asks */
  title: string;
  /** who is asking, shown above the question */
  agent?: { name: string; avatar?: ReactNode; meta?: string };
  options: RecommendationOption[];
  /** UI copy for the secondary controls */
  labels?: Partial<RecommendationLabels>;
  /** option recommended initially */
  defaultIndex?: number;
  /** fired when the primary action is pressed */
  onAccept?: (option: RecommendationOption) => void;
  /** fired when an alternative is promoted */
  onSelect?: (option: RecommendationOption) => void;
  className?: string;
};

const METER_TONES: Record<RecommendationTone, string> = {
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  neutral: "bg-muted-foreground",
};

function Meter({ signal, tone }: { signal: number; tone: RecommendationTone }) {
  return (
    <span className="flex items-end gap-0.5" aria-hidden>
      {[0, 1, 2].map((bar) => (
        <span
          key={bar}
          data-rc-anim
          className={`h-3 w-[5px] rounded-full transition-colors duration-300 ${bar < signal ? METER_TONES[tone] : "bg-foreground/15"}`}
        />
      ))}
    </span>
  );
}

export default function RecommendationCard({
  title,
  agent,
  options,
  labels,
  defaultIndex = 0,
  onAccept,
  onSelect,
  className = "",
}: RecommendationCardProps) {
  const t = { ...DEFAULT_LABELS, ...labels };
  const [selected, setSelected] = useState(Math.min(defaultIndex, options.length - 1));
  const [open, setOpen] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const drawerId = useId();

  const active = options[selected];
  const others = options.map((o, i) => ({ o, i })).filter(({ i }) => i !== selected);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!active) return null;

  return (
    <section
      aria-label={title}
      className={`w-full max-w-[560px] overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-14px_rgba(0,0,0,0.18)] ${className}`}
    >
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />
      <div className="px-5 pb-5 pt-4">
        {agent && (
          <div className="mb-3 flex items-center gap-2 text-[13px] text-muted-foreground">
            <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
              {agent.avatar ?? agent.name.charAt(0)}
            </span>
            <span className="font-medium text-foreground">{agent.name}</span>
            {agent.meta && <span>· {agent.meta}</span>}
          </div>
        )}
        <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-foreground">{title}</h3>
        <div key={active.key} data-rc-anim aria-live="polite" style={{ animation: "rc-fade-in 200ms ease-out both" }}>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{active.body}</p>
          {active.evidence && active.evidence.length > 0 && (
            <dl className="mt-4 grid gap-2" style={{ gridTemplateColumns: `repeat(${Math.min(active.evidence.length, 3)}, minmax(0, 1fr))` }}>
              {active.evidence.map((item) => (
                <div key={item.label} className="rounded-xl border border-border bg-muted/40 px-3 py-2.5">
                  <dt className="text-[12px] text-muted-foreground">{item.label}</dt>
                  <dd className={`mt-0.5 text-[17px] font-semibold tabular-nums tracking-[-0.01em] ${
                    item.tone === "success" ? "text-emerald-600 dark:text-emerald-400"
                    : item.tone === "warning" ? "text-amber-600 dark:text-amber-400"
                    : item.tone === "danger" ? "text-rose-600 dark:text-rose-400"
                    : "text-foreground"
                  }`}>{item.value}</dd>
                  {item.note && <dd className="text-[12px] text-muted-foreground">{item.note}</dd>}
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>

      {/* alternatives drawer */}
      <div
        id={drawerId}
        data-rc-anim
        className="grid transition-[grid-template-rows,opacity] duration-300"
        style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0, transitionTimingFunction: EASE }}
        inert={!open ? true : undefined}
      >
        <div className="overflow-hidden">
          <div className="border-t border-border bg-muted/30 px-3 py-2.5">
            <p className="px-1.5 pb-1 text-[12.5px] font-medium uppercase tracking-[0.04em] text-muted-foreground">{t.otherOptions}</p>
            {others.map(({ o, i }) => (
              <button
                key={o.key}
                type="button"
                onClick={() => { setSelected(i); setAccepted(false); onSelect?.(o); }}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors duration-100 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Meter signal={o.signal} tone={o.tone} />
                <span className="min-w-0 flex-1 truncate text-[14px] text-foreground">{o.short}</span>
                <span className="shrink-0 text-[12.5px] text-muted-foreground">{o.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/20 px-5 py-3">
        <span className="flex items-center gap-2">
          <Meter signal={active.signal} tone={active.tone} />
          <span className="text-[14px] font-medium text-foreground/80">{active.label}</span>
        </span>

        <span className="flex items-center gap-2">
          <Button
            variant="secondary"
            aria-expanded={open}
            aria-controls={drawerId}
            onClick={() => setOpen((current) => !current)}
            className="px-2.5"
          >
            {t.alternatives}
            <svg data-rc-anim width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="transition-transform duration-200" style={{ transform: open ? "rotate(180deg)" : "none" }}>
              <path d="M6 9l6 6 6-6" />
            </svg>
          </Button>
          <Button
            key={accepted ? "done" : active.key}
            data-rc-anim
            variant={accepted ? "success" : active.ctaVariant ?? "primary"}
            onClick={() => { if (accepted) return; setAccepted(true); setOpen(false); onAccept?.(active); }}
            style={accepted ? { animation: `rc-pop 220ms ${EASE} both` } : undefined}
          >
            {accepted && (
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M20 6L9 17l-5-5" /></svg>
            )}
            {accepted ? t.accepted : active.cta}
          </Button>
        </span>
      </div>
    </section>
  );
}
