"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";

/* ─────────────────────────────────────────────────────────
 * APPROVAL CARD — human-in-the-loop questions from an agent
 *
 * One question at a time. The stack slides vertically between
 * questions while the card's height animates to fit, the step
 * counter rolls like an odometer, and a single hover layer
 * glides between the options. Single-choice answers
 * auto-advance; multi-select waits for Continue. Every question
 * also accepts a typed custom answer.
 *
 * Props: questions (ApprovalQuestion[]), labels (button and
 * placeholder copy), onSubmit, onAnswerChange, onDismiss,
 * resettable, className.
 *
 * Keyboard: ↑/↓ move between options, Enter/Space picks, Enter
 * in the custom field continues, Esc dismisses the card.
 * Themed with the shadcn variables; reduced motion turns the
 * slide and roll into instant swaps.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const KEYFRAMES = `
@keyframes ac-up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes ac-pop{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){[style*="ac-up"],[style*="ac-pop"]{animation:none!important}}
`;

const ROLL_MS = 400;
const SLIDE = "360ms cubic-bezier(0.22, 1, 0.36, 1)";
const EASE = "cubic-bezier(0.23,1,0.32,1)";

export type ApprovalQuestion = {
  /** the question, rendered as the card's heading */
  q: string;
  /** radio auto-advances on pick; check allows several picks */
  type: "radio" | "check";
  options: string[];
};

/** answers keyed by question index: picked option indexes plus any typed text */
export type ApprovalAnswers = Record<number, { picked: number[]; custom: string }>;

export type ApprovalLabels = {
  skip: string;
  continue: string;
  send: string;
  customPlaceholder: string;
  sentMessage: string;
  startOver: string;
  reopen: string;
};

const DEFAULT_LABELS: ApprovalLabels = {
  skip: "Skip",
  continue: "Continue",
  send: "Send",
  customPlaceholder: "Something else…",
  sentMessage: "Answers sent",
  startOver: "Start over",
  reopen: "Open approval",
};

export type ApprovalCardProps = {
  questions: ApprovalQuestion[];
  /** override any button or placeholder copy */
  labels?: Partial<ApprovalLabels>;
  /** fires when the last question is sent */
  onSubmit?: (answers: ApprovalAnswers) => void;
  /** fires on every pick or toggle */
  onAnswerChange?: (questionIndex: number, picked: number[]) => void;
  /** fires when the card is dismissed (× button, Esc, or Skip on the last step) */
  onDismiss?: () => void;
  /** show "Start over" after sending and a reopen pill after dismissing */
  resettable?: boolean;
  className?: string;
};

/* ---------- inline atoms ---------- */

type ButtonVariant = "primary" | "ghost";

function Button({ variant = "ghost", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  const tone =
    variant === "primary"
      ? "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] hover:bg-primary/90"
      : "bg-muted text-foreground hover:bg-muted/70 dark:bg-foreground/10 dark:hover:bg-foreground/15";
  return (
    <button
      type="button"
      className={`inline-flex h-[27px] select-none items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium leading-none outline-none transition-[transform,background-color,opacity] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 ${tone} ${className}`}
      {...props}
    />
  );
}

/** a single hover layer that glides between rows marked data-menu-row */
function GlideMenu({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ top: number; height: number } | null>(null);
  const [visible, setVisible] = useState(false);

  const moveTo = (target: EventTarget | null) => {
    const container = ref.current;
    if (!(target instanceof Element) || !container) return;
    const row = target.closest("[data-menu-row]");
    if (!(row instanceof HTMLElement) || !container.contains(row)) return;
    const c = container.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    setBox({ top: r.top - c.top, height: r.height });
    setVisible(true);
  };

  return (
    <div
      ref={ref}
      onMouseOver={(e) => moveTo(e.target)}
      onMouseLeave={() => setVisible(false)}
      onFocusCapture={(e) => moveTo(e.target)}
      onBlurCapture={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node | null)) setVisible(false);
      }}
      className={`relative ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 rounded-lg bg-muted dark:bg-foreground/[0.07]"
        style={{
          top: box?.top ?? 0,
          height: box?.height ?? 0,
          opacity: box && visible ? 1 : 0,
          transition: `top 220ms ${EASE}, height 220ms ${EASE}, opacity 150ms ease`,
        }}
      />
      {children}
    </div>
  );
}

/* odometer digits: each character that changes rolls up (or down) */
function RollingDigits({ value }: { value: string }) {
  const prevRef = useRef(value);
  const [oldVal, setOldVal] = useState(value);
  const [newVal, setNewVal] = useState(value);
  const [rolling, setRolling] = useState(false);
  const [shifted, setShifted] = useState(false);
  const [dir, setDir] = useState<"up" | "down">("up");

  useEffect(() => {
    if (prevRef.current === value) return;
    const from = prevRef.current;
    prevRef.current = value;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setOldVal(value);
      setNewVal(value);
      return;
    }
    const a = parseInt(from, 10);
    const b = parseInt(value, 10);
    setDir(Number.isFinite(a) && Number.isFinite(b) && b < a ? "down" : "up");
    setOldVal(from);
    setNewVal(value);
    setRolling(true);
    setShifted(false);
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setShifted(true));
    });
    const done = setTimeout(() => {
      setRolling(false);
      setOldVal(value);
      setShifted(false);
    }, ROLL_MS);
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(done);
    };
  }, [value]);

  const chars = rolling ? newVal : oldVal;
  const cell: CSSProperties = { height: "1em", lineHeight: "1em" };

  return (
    <>
      {Array.from({ length: chars.length }, (_, i) => {
        const o = oldVal[i] ?? "";
        const n = chars[i] ?? "";
        if (!rolling || o === n) return <span key={`${i}-${n}`}>{n}</span>;
        const top = dir === "down" ? n : o;
        const bottom = dir === "down" ? o : n;
        const rest = dir === "down" ? "0" : "-1em";
        const start = dir === "down" ? "-1em" : "0";
        return (
          <span key={`${i}-${o}-${n}-${dir}`} className="relative inline-block overflow-hidden" style={{ ...cell, verticalAlign: "-0.05em" }}>
            <span
              className="flex flex-col"
              style={{ transition: "transform 350ms cubic-bezier(0.4, 0, 0.2, 1)", transform: `translateY(${shifted ? rest : start})` }}
            >
              <span style={cell}>{top}</span>
              <span style={cell}>{bottom}</span>
            </span>
          </span>
        );
      })}
    </>
  );
}

function Icon({ children, size = 14, sw = 2 }: { children: ReactNode; size?: number; sw?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}

/* ---------- card ---------- */

export default function ApprovalCard({
  questions,
  labels,
  onSubmit,
  onAnswerChange,
  onDismiss,
  resettable = true,
  className = "",
}: ApprovalCardProps) {
  const t = { ...DEFAULT_LABELS, ...labels };
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number[]>>({});
  const [custom, setCustom] = useState<Record<number, string>>({});
  const [sent, setSent] = useState(false);
  const [open, setOpen] = useState(true);

  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const questionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const measured = useRef(false);
  const [viewportH, setViewportH] = useState<number | undefined>(undefined);
  const [trackY, setTrackY] = useState(0);
  const [animate, setAnimate] = useState(false);
  /* render only the active question until measured, so the card opens at its real height */
  const [ready, setReady] = useState(false);

  const count = questions.length;
  const last = qi === count - 1;
  const selected = answers[qi] ?? [];
  const hasAnswer = selected.length > 0 || Boolean(custom[qi]?.trim());

  const sync = (withAnim: boolean) => {
    const item = questionRefs.current[qi];
    if (!item) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setViewportH(item.offsetHeight);
    setTrackY(item.offsetTop);
    setAnimate(withAnim && !reduce);
  };

  useLayoutEffect(() => {
    const withAnim = measured.current;
    measured.current = true;
    sync(withAnim);
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qi, answers, custom, open, sent]);

  useEffect(() => {
    const id = requestAnimationFrame(() => sync(measured.current));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qi]);

  useEffect(() => () => { if (advanceTimer.current) clearTimeout(advanceTimer.current); }, []);

  const clearTimer = () => { if (advanceTimer.current) clearTimeout(advanceTimer.current); };

  const goTo = (next: number) => {
    clearTimer();
    setQi(Math.min(Math.max(next, 0), count - 1));
  };

  const send = () => {
    clearTimer();
    setSent(true);
    const out: ApprovalAnswers = {};
    questions.forEach((_, i) => { out[i] = { picked: answers[i] ?? [], custom: custom[i]?.trim() ?? "" }; });
    onSubmit?.(out);
  };

  const dismiss = () => {
    clearTimer();
    setOpen(false);
    onDismiss?.();
  };

  const advance = () => (last ? send() : goTo(qi + 1));

  const toggle = (index: number) => {
    const type = questions[qi].type;
    const picked = answers[qi] ?? [];
    const next = type === "radio" ? [index] : picked.includes(index) ? picked.filter((x) => x !== index) : [...picked, index];
    setAnswers((cur) => ({ ...cur, [qi]: next }));
    onAnswerChange?.(qi, next);
    if (type === "radio") {
      setCustom((cur) => ({ ...cur, [qi]: "" }));
      clearTimer();
      advanceTimer.current = setTimeout(() => {
        if (qi === count - 1) send();
        else setQi((cur) => Math.min(count - 1, cur + 1));
      }, 480);
    }
  };

  const reset = () => {
    clearTimer();
    setQi(0);
    setAnswers({});
    setCustom({});
    setSent(false);
    setOpen(true);
    measured.current = false;
  };

  /* ↑/↓ walk the option rows of the active question */
  const onListKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const rows = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[data-menu-focus]"));
    const at = rows.indexOf(document.activeElement as HTMLElement);
    if (at === -1) return;
    event.preventDefault();
    const next = event.key === "ArrowDown" ? Math.min(rows.length - 1, at + 1) : Math.max(0, at - 1);
    rows[next]?.focus();
  };

  if (!open) {
    if (!resettable) return null;
    return (
      <button
        type="button"
        onClick={reset}
        className="rounded-full border border-border bg-card px-3 py-1.5 text-[12.5px] font-medium text-foreground shadow-sm outline-none transition-colors duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        style={{ animation: `ac-pop 220ms ${EASE} both` }}
      >
        {t.reopen}
      </button>
    );
  }

  if (sent) {
    return (
      <div role="status" className={`flex w-full max-w-[320px] items-center gap-3 ${className}`} style={{ animation: `ac-pop 260ms ${EASE} both` }}>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 py-1 pl-1 pr-2.5 text-[12.5px] font-medium text-emerald-700 dark:text-emerald-400">
          <span className="flex size-[18px] items-center justify-center rounded-full bg-emerald-500 text-white dark:bg-emerald-500/90">
            <Icon size={11} sw={3}><path d="M20 6L9 17l-5-5" /></Icon>
          </span>
          {t.sentMessage}
        </span>
        {resettable && (
          <button
            type="button"
            onClick={reset}
            className="rounded-md text-[12px] font-medium text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t.startOver}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={`w-full max-w-[320px] ${className}`}>
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />
      <section
        aria-label={questions[qi]?.q}
        onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); dismiss(); } }}
        className="relative overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_12px_-2px_rgba(0,0,0,0.06)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.3),0_4px_14px_-2px_rgba(0,0,0,0.35)]"
        style={{ animation: `ac-up 380ms ${EASE} both` }}
      >
        <button
          type="button"
          aria-label="Dismiss"
          onClick={dismiss}
          className="absolute right-2.5 top-2.5 z-10 inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors duration-100 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Icon size={14} sw={2.2}><path d="M18 6L6 18M6 6l12 12" /></Icon>
        </button>

        <div className="p-3">
          <div className="overflow-hidden" style={{ height: viewportH, transition: animate ? `height ${SLIDE}` : undefined }} aria-live="polite">
            <div
              className="flex flex-col gap-[26px]"
              style={{ transform: `translate3d(0, ${-trackY}px, 0)`, transition: animate ? `transform ${SLIDE}` : undefined, willChange: "transform" }}
            >
              {questions.map((question, qIdx) => {
                const active = qIdx === qi;
                if (!ready && !active) return null;
                const picked = answers[qIdx] ?? [];
                const radio = question.type === "radio";
                return (
                  <div
                    key={qIdx}
                    ref={(el) => { questionRefs.current[qIdx] = el; }}
                    aria-hidden={active ? undefined : true}
                    style={{ opacity: active ? 1 : 0, transition: animate ? `opacity ${SLIDE}` : undefined, pointerEvents: active ? undefined : "none" }}
                  >
                    <h3 className="pr-8 text-[14px] font-medium leading-snug text-foreground">{question.q}</h3>
                    <GlideMenu className="mt-2.5">
                      <div role={radio ? "radiogroup" : "group"} aria-label={question.q} className="flex flex-col gap-1" onKeyDown={onListKeyDown}>
                        {question.options.map((option, i) => {
                          const on = picked.includes(i);
                          return (
                            <button
                              key={option}
                              type="button"
                              data-menu-row
                              data-menu-focus
                              role={radio ? "radio" : "checkbox"}
                              aria-checked={on}
                              tabIndex={active ? 0 : -1}
                              onClick={() => { if (active) toggle(i); }}
                              className="relative z-10 flex items-center gap-2 rounded-lg py-1.5 pl-1.5 pr-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <span
                                className={`flex size-4 shrink-0 items-center justify-center transition-colors duration-200 ${radio ? "rounded-full" : "rounded-[5px]"} ${
                                  on ? "bg-foreground text-background" : "text-transparent ring-[1.5px] ring-inset ring-foreground/20"
                                }`}
                              >
                                {radio ? (
                                  <span className="size-1.5 rounded-full bg-background transition-transform duration-200" style={{ transform: on ? "scale(1)" : "scale(0)" }} />
                                ) : (
                                  <Icon size={12} sw={3}><path d="M20 6L9 17l-5-5" /></Icon>
                                )}
                              </span>
                              <span className={`text-[13px] leading-none transition-colors duration-200 ${on ? "text-foreground" : "text-muted-foreground"}`}>{option}</span>
                            </button>
                          );
                        })}
                        <label data-menu-row className="relative z-10 flex items-center gap-2 rounded-lg py-1.5 pl-1.5 pr-2">
                          <span aria-hidden className="flex size-4 shrink-0 items-center justify-center text-muted-foreground">
                            <Icon size={13}><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z" /></Icon>
                          </span>
                          <input
                            data-menu-focus
                            value={custom[qIdx] ?? ""}
                            tabIndex={active ? 0 : -1}
                            onChange={(e) => {
                              if (!active) return;
                              setCustom((cur) => ({ ...cur, [qIdx]: e.target.value }));
                              if (radio) setAnswers((cur) => ({ ...cur, [qIdx]: [] }));
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && hasAnswer) {
                                e.preventDefault();
                                advance();
                              }
                            }}
                            placeholder={t.customPlaceholder}
                            aria-label={t.customPlaceholder}
                            className="min-w-0 flex-1 bg-transparent text-[13px] leading-none rounded-sm text-foreground focus:outline-none focus-visible:ring-1 focus-visible:ring-ring/40 placeholder:text-muted-foreground"
                          />
                        </label>
                      </div>
                    </GlideMenu>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* footer: step nav with rolling counter, then pill actions */}
        <div className="flex items-center justify-between gap-3 border-t border-border/60 bg-muted/30 p-2.5 dark:bg-foreground/[0.02]">
          <div className="flex items-center gap-1 text-muted-foreground">
            <button
              type="button"
              aria-label="Previous question"
              disabled={qi <= 0}
              onClick={() => goTo(qi - 1)}
              className="flex size-5 items-center justify-center rounded-md outline-none transition-colors duration-100 focus-visible:ring-2 focus-visible:ring-ring enabled:hover:text-foreground disabled:opacity-30"
            >
              <Icon size={14}><path d="M18 15l-6-6-6 6" /></Icon>
            </button>
            <span className="inline-flex items-center text-[12px] font-medium tabular-nums leading-none tracking-[-0.1px]" aria-label={`Question ${qi + 1} of ${count}`}>
              <RollingDigits value={`${qi + 1} / ${count}`} />
            </span>
            <button
              type="button"
              aria-label="Next question"
              disabled={last}
              onClick={() => goTo(qi + 1)}
              className="flex size-5 items-center justify-center rounded-md outline-none transition-colors duration-100 focus-visible:ring-2 focus-visible:ring-ring enabled:hover:text-foreground disabled:opacity-30"
            >
              <Icon size={14}><path d="M6 9l6 6 6-6" /></Icon>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <Button variant="ghost" onClick={() => (last ? dismiss() : goTo(qi + 1))}>{t.skip}</Button>
            <Button variant="primary" disabled={!hasAnswer} onClick={advance}>
              {last ? t.send : t.continue}
              <span aria-hidden className="text-[11px] opacity-60">⏎</span>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
