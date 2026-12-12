"use client";
import { createFormatters, FALLBACK_LOCALE } from "../../runtime/messages";
import { type Translator } from "../../runtime/messages";
import { numberFormatter, useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useLocale } from "../../runtime/localization";

import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type Ref } from "react";
import {
  Ban,
  Bot,
  ChevronRight,
  CircleCheck,
  CircleX,
  Database,
  Hourglass,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Spinner } from "../spinner/spinner";
import { useActive } from "../../hooks/use-active";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useFlip } from "../../hooks/use-flip";
import { useWidthAs } from "../../hooks/use-content-width";
import { useNow } from "../../lib/now";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import styles from "./run-trace.module.css";

export type TraceSpanKind = "agent" | "llm" | "tool" | "retrieval" | "guardrail" | "wait";
/** `queued`: not started yet (a replay before the step begins): its row holds its place, with no bar and no time. */
export type TraceSpanStatus = "ok" | "error" | "running" | "cancelled" | "queued";

export interface TraceSpan {
  id: string;
  /** The step that started this one; omit for the run's top steps. */
  parentId?: string | null;
  name: string;
  kind?: TraceSpanKind;
  /** ms from the start of the run. */
  start: number;
  /** ms from the start of the run; missing while it runs. */
  end?: number | null;
  status?: TraceSpanStatus;
  /** Earlier tries that failed before the one that counts (start/end in ms from the run's start). */
  attempts?: { start: number; end: number; error?: string }[];
  /** null when the provider did not report them. */
  tokens?: { input: number; output: number } | null;
  /** In the money of `currency`; null when not reported. */
  cost?: number | null;
  model?: string;
  input?: unknown;
  output?: unknown;
  error?: string;
}

/** A second run of the same steps from one changed step (a ghost re-run), drawn under the real run on the same axis. */
export interface TraceGhost {
  /** The ghost's steps, matched to the real run's by id. A real step after `from` with no ghost counterpart is one
   *  the ghost didn't run (a retry it skipped shows as attempts it doesn't have); a ghost step with a new id is one
   *  only the ghost ran. */
  spans: TraceSpan[];
  /** The step that was changed: real steps that ended before it began were reused, not run again ("same"). */
  from: string;
  /** How a ghost step got its result when it wasn't run live, by id: "recorded", "dry run". */
  notes?: Record<string, string>;
}

export type RunTraceClassNames = Partial<
  Record<
    "root" | "summary" | "axis" | "row" | "name" | "bar" | "attempt" | "duration" | "detail" | "ghost" | "delta",
    string
  >
>;

export interface RunTraceProps {
  spans: TraceSpan[];
  /** ms since the run started; omit to let the trace keep its own clock while something runs. */
  now?: number;
  /** The time axis's length in ms; omit to fit the run so far. Give the whole run's length while a replay rewinds it
   *  (the Replay bar's `frozen`), so the bars stay in place and only the line at now moves. */
  extent?: number;
  title?: ReactNode;
  selected?: string | null;
  defaultSelected?: string | null;
  onSelectedChange?: (id: string | null) => void;
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  density?: "compact" | "default";
  currency?: string;
  /** A ghost re-run to draw under the real run: dashed bars on the same axis, each step's time and cost difference. */
  ghost?: TraceGhost;
  /** Mark the critical path (the chain of steps that set the run's length), and the ghost's. */
  criticalPath?: boolean;
  /** More in the chosen step's detail, after its output: a re-run picker, links. */
  detailExtra?: (span: TraceSpan) => ReactNode;
  className?: string;
  classNames?: RunTraceClassNames;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}
function localizedKIND(
  i18n: Translator<typeof englishMessages>,
): Record<TraceSpanKind, { label: string; icon: ReactNode }> {
  return {
    agent: { label: i18n("agent"), icon: <Bot /> },
    llm: { label: i18n("model"), icon: <Sparkles /> },
    tool: { label: i18n("tool"), icon: <Wrench /> },
    retrieval: { label: i18n("retrieval"), icon: <Database /> },
    guardrail: { label: i18n("check"), icon: <ShieldCheck /> },
    wait: { label: i18n("wait"), icon: <Hourglass /> },
  };
}
const duration = (ms: number, locale = FALLBACK_LOCALE) => {
  const n = createFormatters(locale).number;
  if (ms < 1000) return n(Math.round(ms), { style: "unit", unit: "millisecond", unitDisplay: "narrow" });
  if (ms < 60000)
    return n(ms / 1000, {
      style: "unit",
      unit: "second",
      unitDisplay: "narrow",
      minimumFractionDigits: ms < 10000 ? 2 : 1,
      maximumFractionDigits: ms < 10000 ? 2 : 1,
    });
  return (
    n(Math.floor(ms / 60000), { style: "unit", unit: "minute", unitDisplay: "narrow" }) +
    " " +
    n(Math.round((ms % 60000) / 1000), { style: "unit", unit: "second", unitDisplay: "narrow" })
  );
};
function createLocalFormatters(locale: string) {
  const compact = numberFormatter(locale, { notation: "compact", maximumFractionDigits: 1 });
  return { compact };
}
function useLocalFormatters(override?: string) {
  const locale = useLocale(override);
  return useMemo(() => createLocalFormatters(locale), [locale]);
}

/** A "nice" step for about `n` marks over `span` ms. */
function tickStep(span: number, n: number) {
  const raw = span / Math.max(1, n);
  const pow = 10 ** Math.floor(Math.log10(raw));
  const m = raw / pow;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow;
}
const show = (v: unknown) => (v == null ? null : typeof v === "string" ? v : JSON.stringify(v, null, 2));

/**
 * One agent run as a waterfall: steps nested under the step that started them, each a bar on a shared time axis,
 * retries as earlier attempts on the same bar, tokens and cost per step and for the run. Live bars grow while a step
 * runs (a clock that stops when nothing runs or the trace is off screen); choosing a step shows its detail.
 */
export function RunTrace({
  spans,
  now: nowProp,
  extent,
  title,
  selected: selectedProp,
  defaultSelected = null,
  onSelectedChange,
  expanded: expandedProp,
  defaultExpanded,
  onExpandedChange,
  density = "compact",
  currency = "$",
  ghost,
  criticalPath = false,
  detailExtra,
  className,
  classNames,
  style,
  ref,
}: RunTraceProps) {
  const i18n = useMessages("run-trace", englishMessages);
  const kinds = useMemo(() => localizedKIND(i18n), [i18n]);

  const { compact } = useLocalFormatters();

  const root = useRef<HTMLDivElement>(null);
  const attach = useComposedRef(root, ref);
  const active = useActive(root);
  const running = spans.some((s) => s.end == null && s.status !== "cancelled" && s.status !== "error");
  // the trace's own clock: from the latest time it has been told, forward in real time, only while something runs
  const anchor = useRef<{ at: number; base: number } | null>(null);
  const known = Math.max(0, ...spans.map((s) => s.end ?? s.start));
  const wall = useNow(nowProp === undefined && running && active, 100);
  if (wall != null && (!anchor.current || known > anchor.current.base)) anchor.current = { at: wall, base: known };
  const now =
    nowProp ?? (running && wall != null && anchor.current ? anchor.current.base + (wall - anchor.current.at) : known);

  const [selected, select] = useControllable<string | null>(selectedProp, defaultSelected, onSelectedChange);
  const realIds = useMemo(() => new Set(spans.map((s) => s.id)), [spans]);
  const ghostById = useMemo(() => new Map((ghost?.spans ?? []).map((s) => [s.id, s])), [ghost]);
  // steps only the ghost ran join the tree under their parent, drawn as ghosts alone
  const ghostOnly = useMemo(() => (ghost?.spans ?? []).filter((s) => !realIds.has(s.id)), [ghost, realIds]);
  const childrenOf = useMemo(() => {
    const m = new Map<string | null, TraceSpan[]>();
    for (const s of [...spans, ...ghostOnly]) {
      const k = s.parentId ?? null;
      m.set(k, [...(m.get(k) ?? []), s]);
    }
    for (const list of m.values()) list.sort((a, b) => a.start - b.start);
    return m;
  }, [spans, ghostOnly]);
  const [openIds, setOpenIds] = useControllable<string[] | null, string[]>(
    expandedProp,
    defaultExpanded ?? null,
    onExpandedChange,
  );
  const isOpen = (id: string) => openIds === null || openIds.includes(id);
  const setOpen = (id: string, open: boolean) => {
    const all = openIds ?? spans.filter((s) => childrenOf.has(s.id)).map((s) => s.id);
    const next = open ? [...new Set([...all, id])] : all.filter((x) => x !== id);
    setOpenIds(next);
  };

  // the visible rows, depth first, under open parents only
  const rows = useMemo(() => {
    const out: { span: TraceSpan; depth: number }[] = [];
    const walk = (parent: string | null, depth: number) => {
      for (const s of childrenOf.get(parent) ?? []) {
        out.push({ span: s, depth });
        if (isOpen(s.id)) walk(s.id, depth + 1);
      }
    };
    walk(null, 0);
    return out;
  }, [childrenOf, openIds]); // eslint-disable-line react-hooks/exhaustive-deps -- isOpen reads openIds
  const byId = useMemo(() => new Map(spans.map((s) => [s.id, s])), [spans]);
  const endOf = (s: TraceSpan) => s.end ?? (s.status === "cancelled" || s.status === "error" ? s.start : now);
  const statusOf = (s: TraceSpan): TraceSpanStatus => s.status ?? (s.end == null ? "running" : "ok");
  // how long the run has taken, and the axis it is drawn on (the same unless `extent` holds it longer)
  const elapsed = Math.max(1, now, ...spans.filter((s) => s.status !== "queued").map(endOf));
  const ghostEnd = (s: TraceSpan) => s.end ?? (s.status === "cancelled" || s.status === "error" ? s.start : now);
  const total = Math.max(elapsed, extent ?? 0, ...(ghost?.spans ?? []).map(ghostEnd));
  const fromStart = ghost ? (byId.get(ghost.from)?.start ?? ghostById.get(ghost.from)?.start ?? 0) : 0;
  // the chain of steps that set a run's length: the top step that ends last, then its child that ends last, and down
  const critical = (list: TraceSpan[], end: (s: TraceSpan) => number) => {
    const kids = new Map<string | null, TraceSpan[]>();
    for (const s of list) kids.set(s.parentId ?? null, [...(kids.get(s.parentId ?? null) ?? []), s]);
    const out = new Set<string>();
    let level = kids.get(null) ?? [];
    while (level.length) {
      const last = level.reduce((a, b) => (end(b) > end(a) ? b : a));
      out.add(last.id);
      level = kids.get(last.id) ?? [];
    }
    return out;
  };
  const realCritical = useMemo(
    () => (criticalPath ? critical(spans, endOf) : new Set<string>()),
    [criticalPath, spans, now], // eslint-disable-line react-hooks/exhaustive-deps -- endOf reads now
  );
  const ghostCritical = useMemo(
    () => (criticalPath && ghost ? critical(ghost.spans, ghostEnd) : new Set<string>()),
    [criticalPath, ghost, now], // eslint-disable-line react-hooks/exhaustive-deps -- ghostEnd reads now
  );
  // a failing step marks the steps above it, so a closed parent still says something under it failed
  const failedBelow = useMemo(() => {
    const set = new Set<string>();
    for (const s of spans)
      if (statusOf(s) === "error") {
        let p = s.parentId;
        while (p) {
          set.add(p);
          p = byId.get(p)?.parentId;
        }
      }
    return set;
  }, [spans, byId]);

  const room = useWidthAs(root, (w) => (w < 560 ? "narrow" : w < 860 ? "mid" : "wide"), "wide");
  // as many time labels as the lane holds (one per 64 px, a label's width and a gap), at most three narrow and five wide
  const laneRef = useRef<HTMLSpanElement>(null);
  const lane = useWidthAs(laneRef, (w) => Math.floor(w / 64), -1);
  const step = tickStep(total, Math.max(1, Math.min(room === "narrow" ? 3 : 5, lane < 0 ? Infinity : lane)));
  const ticks = Array.from({ length: Math.floor(total / step) + 1 }, (_, i) => i * step);
  const pct = (ms: number) => `${(ms / total) * 100}%`;
  // a mark on the lane: its start and length as fractions, drawn as one transform (a lane-wide box moved and scaled),
  // so a replay grows bars and moves the now line without laying anything out
  const mark = (start: number, length: number) =>
    ({ "--s": start / total, "--w": Math.max(length, total / 400) / total }) as CSSProperties;

  const errors = spans.filter((s) => statusOf(s) === "error").length;
  const tokens = spans.reduce(
    (t, s) => (s.tokens ? { input: t.input + s.tokens.input, output: t.output + s.tokens.output, any: true } : t),
    { input: 0, output: 0, any: false },
  );
  const reportedCost = spans.filter((s) => s.cost != null);
  const cost = reportedCost.reduce((c, s) => c + (s.cost ?? 0), 0);
  const runStatus: TraceSpanStatus = running ? "running" : errors ? "error" : "ok";

  const list = useRef<HTMLDivElement>(null);
  useFlip(list, { ghost: false });
  const [cursor, setCursor] = useState<string | null>(null);
  const at = rows.find((r) => r.span.id === (cursor ?? selected))?.span.id ?? rows[0]?.span.id ?? null;
  const focusRow = (id: string) => {
    setCursor(id);
    requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(id)}"]`)?.focus());
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!at) return;
    const i = rows.findIndex((r) => r.span.id === at);
    const span = rows[i]?.span;
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === "ArrowDown" && rows[i + 1]) focusRow(rows[i + 1].span.id);
    else if (e.key === "ArrowUp" && rows[i - 1]) focusRow(rows[i - 1].span.id);
    else if (e.key === "Home" && rows[0]) focusRow(rows[0].span.id);
    else if (e.key === "End" && rows.length) focusRow(rows[rows.length - 1].span.id);
    else if (e.key === forward && span) {
      if (childrenOf.has(span.id) && !isOpen(span.id)) setOpen(span.id, true);
      else if (childrenOf.has(span.id) && rows[i + 1]) focusRow(rows[i + 1].span.id);
    } else if (e.key === back && span) {
      if (childrenOf.has(span.id) && isOpen(span.id)) setOpen(span.id, false);
      else if (span.parentId) focusRow(span.parentId);
    } else if ((e.key === "Enter" || e.key === " ") && span) select(selected === span.id ? null : span.id);
    else if (e.key === "Escape" && selected) select(null);
    else return;
    e.preventDefault();
  };

  const chosen = selected ? byId.get(selected) : undefined;
  return (
    <div
      ref={attach}
      data-slot="run-trace"
      data-room={room}
      data-density={density}
      data-state={runStatus}
      data-ghosted={ghost ? "" : undefined}
      style={style}
      className={cn("m-surface", styles.root, classNames?.root, className)}
    >
      <div data-slot="run-trace-summary" className={cn(styles.summary, classNames?.summary)}>
        <span className={styles.runStatus} data-status={runStatus}>
          {runStatus === "running" ? (
            <Spinner size="sm" label={i18n("running")} />
          ) : runStatus === "error" ? (
            <CircleX aria-hidden />
          ) : (
            <CircleCheck aria-hidden />
          )}
          {runStatus === "running" ? i18n("running") : runStatus === "error" ? i18n("failed") : i18n("succeeded")}
        </span>
        {title && <span className={styles.title}>{title}</span>}
        <dl className={styles.facts}>
          <div>
            <dt>{i18n("time")}</dt>
            <dd className="tabular-nums">{duration(elapsed, i18n.locale)}</dd>
          </div>
          <div>
            <dt>{i18n("steps")}</dt>
            <dd>
              {spans.length}
              {errors > 0 && <span className={styles.errCount}> {i18n("failed2", { errors: errors })}</span>}
            </dd>
          </div>
          <div>
            <dt>{i18n("tokens")}</dt>
            <dd className="tabular-nums">
              {tokens.any
                ? i18n("inOut", {
                    value: compact.format(tokens.input),
                    value2: compact.format(tokens.output),
                  })
                : i18n("notReported")}
            </dd>
          </div>
          <div>
            <dt>{i18n("cost")}</dt>
            <dd className="tabular-nums">
              {reportedCost.length
                ? `${currency}${i18n.number(cost, { minimumFractionDigits: cost < 1 ? 4 : 2, maximumFractionDigits: cost < 1 ? 4 : 2 })}`
                : i18n("notReported")}
            </dd>
          </div>
        </dl>
      </div>

      <div className={styles.body}>
        <div className={styles.trace}>
          <div aria-hidden data-slot="run-trace-axis" className={cn(styles.axis, classNames?.axis)}>
            <span />
            <span ref={laneRef} className={styles.lane}>
              {ticks.map((t) => (
                <span key={t} className={styles.tick} style={{ insetInlineStart: pct(t) }}>
                  {duration(t, i18n.locale)}
                </span>
              ))}
            </span>
          </div>
          {rows.length === 0 ? (
            <p className={styles.empty}>{i18n("noStepsYetTheyAppearHereAs")}</p>
          ) : (
            <div
              ref={list}
              role="treegrid"
              aria-label={typeof title === "string" ? i18n("trace", { title: title }) : i18n("runTrace")}
              aria-readonly
              className={styles.rows}
              onKeyDown={onKey}
            >
              {running && (
                <div aria-hidden className={styles.nowOverlay}>
                  <span />
                  <span className={styles.lane}>
                    <span className={styles.nowLine} style={{ "--s": now / total } as CSSProperties} />
                  </span>
                </div>
              )}
              {rows.map(({ span: s, depth }) => {
                const g = ghost ? ghostById.get(s.id) : undefined;
                const onlyGhost = !!ghost && !realIds.has(s.id);
                // shared: ended before the changed step began, so the ghost reused it
                const shared = !!ghost && !onlyGhost && endOf(s) <= fromStart && s.id !== ghost.from;
                const skipped = !!ghost && !onlyGhost && !shared && !g && s.start >= fromStart;
                const gms = g ? Math.max(0, ghostEnd(g) - g.start) : 0;
                const st = statusOf(s);
                const kind = s.kind ?? "tool";
                const hasKids = childrenOf.has(s.id);
                const end = endOf(s);
                const ms = Math.max(0, end - s.start);
                const open = hasKids && isOpen(s.id);
                return (
                  <div
                    key={s.id}
                    data-flip={s.id}
                    data-id={s.id}
                    role="row"
                    aria-level={depth + 1}
                    aria-expanded={hasKids ? open : undefined}
                    aria-selected={selected === s.id}
                    tabIndex={s.id === at ? 0 : -1}
                    data-slot="run-trace-row"
                    data-status={st}
                    data-kind={kind}
                    data-below={failedBelow.has(s.id) && !open ? "" : undefined}
                    data-ghost={g || onlyGhost ? (onlyGhost ? "only" : "") : undefined}
                    data-shared={shared ? "" : undefined}
                    data-critical={realCritical.has(s.id) ? "" : undefined}
                    className={cn(styles.row, classNames?.row)}
                    style={{ "--_depth": depth } as CSSProperties}
                    onClick={() => {
                      setCursor(s.id);
                      select(selected === s.id ? null : s.id);
                    }}
                    onFocus={() => setCursor(s.id)}
                  >
                    <span role="gridcell" data-slot="run-trace-name" className={cn(styles.name, classNames?.name)}>
                      <span className={styles.indent} />
                      {hasKids ? (
                        <button
                          type="button"
                          tabIndex={-1}
                          aria-label={open ? i18n("close", { name: s.name }) : i18n("open", { name: s.name })}
                          className={styles.chevron}
                          data-open={open || undefined}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpen(s.id, !open);
                          }}
                        >
                          <ChevronRight aria-hidden />
                        </button>
                      ) : (
                        <span className={styles.chevronSpace} />
                      )}
                      <span aria-hidden className={styles.kindIcon}>
                        {kinds[kind].icon}
                      </span>
                      <span className={styles.label}>{s.name}</span>
                      {s.model && <span className={styles.model}>{s.model}</span>}
                      <span className="sr-only">
                        , {kinds[kind].label},{" "}
                        {st === "error"
                          ? i18n("failed3")
                          : st === "running"
                            ? i18n("running2")
                            : st === "cancelled"
                              ? i18n("cancelled")
                              : i18n("done")}
                        , {duration(ms, i18n.locale)}
                        {s.attempts?.length ? i18n("attempts", { value: s.attempts.length + 1 }) : ""}
                        {g ? `, ${i18n("ghostSays", { value: duration(gms, i18n.locale) })}` : ""}
                        {shared ? `, ${i18n("same")}` : skipped ? `, ${i18n("notRun")}` : ""}
                      </span>
                    </span>
                    <span role="gridcell" aria-hidden className={styles.lane}>
                      {g && (
                        <span
                          data-slot="run-trace-ghost"
                          data-critical={ghostCritical.has(s.id) ? "" : undefined}
                          className={cn(styles.ghostBar, classNames?.ghost)}
                          style={mark(g.start, gms)}
                        />
                      )}
                      {!onlyGhost &&
                        s.attempts?.map((a, i) => (
                          <span
                            key={i}
                            data-slot="run-trace-attempt"
                            className={cn(styles.attempt, classNames?.attempt)}
                            style={mark(a.start, a.end - a.start)}
                            title={a.error}
                          />
                        ))}
                      {!onlyGhost && st !== "queued" && (
                        <span
                          data-slot="run-trace-bar"
                          className={cn(styles.bar, classNames?.bar)}
                          style={mark(s.start, ms)}
                        />
                      )}
                    </span>
                    <span
                      role="gridcell"
                      data-slot="run-trace-duration"
                      className={cn(styles.duration, classNames?.duration)}
                    >
                      {st === "error" ? (
                        <span className={styles.failedWord}>{i18n("failed")}</span>
                      ) : st === "cancelled" ? (
                        <Ban aria-hidden className="size-3" />
                      ) : null}
                      {st === "queued" && !onlyGhost ? (
                        <span className={styles.ghostWord}>{i18n("queued")}</span>
                      ) : (
                        <span className="tabular-nums">{duration(onlyGhost ? gms : ms, i18n.locale)}</span>
                      )}
                      {g && !onlyGhost && g.end != null && s.end != null && (
                        <Delta
                          ms={gms - ms}
                          cost={g.cost != null && s.cost != null ? g.cost - s.cost : null}
                          note={ghost?.notes?.[s.id]}
                          currency={currency}
                          className={classNames?.delta}
                        />
                      )}
                      {onlyGhost && <span className={styles.ghostWord}>{i18n("ghostOnly")}</span>}
                      {shared && <span className={styles.sameWord}>{i18n("same")}</span>}
                      {skipped && <span className={styles.ghostWord}>{i18n("notRun")}</span>}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {chosen && (
          <Detail
            span={chosen}
            end={endOf(chosen)}
            status={statusOf(chosen)}
            currency={currency}
            className={classNames?.detail}
            extra={detailExtra?.(chosen)}
          />
        )}
      </div>
    </div>
  );
}

/** A ghost step against its real step: time and cost, signed by what it does to the run, in words as well as tone. */
function Delta({
  ms,
  cost,
  note,
  currency,
  className,
}: {
  ms: number;
  cost: number | null;
  note?: string;
  currency: string;
  className?: string;
}) {
  const i18n = useMessages("run-trace", englishMessages);
  const sign = (n: number) => (n > 0 ? "+" : n < 0 ? "−" : "±");
  const time = Math.abs(ms) < 50 ? null : `${sign(ms)}${duration(Math.abs(ms), i18n.locale)}`;
  const money =
    cost == null || Math.abs(cost) < 0.00005
      ? null
      : `${sign(cost)}${currency}${i18n.number(Math.abs(cost), { minimumFractionDigits: 2, maximumFractionDigits: Math.abs(cost) < 0.01 ? 4 : 2 })}`;
  const better = ms <= 0 && (cost == null || cost <= 0);
  const worse = ms >= 0 && (cost == null || cost >= 0) && (time || money);
  return (
    <span
      data-slot="run-trace-delta"
      data-tone={better ? "good" : worse ? "warn" : "mixed"}
      className={cn(styles.delta, className)}
    >
      {[time, money].filter(Boolean).join(" · ") || i18n("noDifference")}
      {note && <span className={styles.ghostWord}> · {note}</span>}
    </span>
  );
}

function Detail({
  span,
  end,
  status,
  currency,
  className,
  extra,
}: {
  span: TraceSpan;
  end: number;
  status: TraceSpanStatus;
  currency: string;
  className?: string;
  extra?: ReactNode;
}) {
  const i18n = useMessages("run-trace", englishMessages);
  const kinds = useMemo(() => localizedKIND(i18n), [i18n]);

  const locale = useLocale();

  const kind = span.kind ?? "tool";
  const input = show(span.input);
  const output = show(span.error ?? span.output);
  return (
    <aside
      data-slot="run-trace-detail"
      aria-label={i18n("details", { name: span.name })}
      className={cn(styles.detail, className)}
    >
      <div key={span.id} className={styles.detailBody}>
        <p className={styles.detailTitle}>
          <span aria-hidden className={styles.kindIcon}>
            {kinds[kind].icon}
          </span>
          {span.name}
        </p>
        <dl className={styles.detailFacts}>
          <dt>{i18n("kind")}</dt>
          <dd>
            {kinds[kind].label}
            {span.model ? ` · ${span.model}` : ""}
          </dd>
          <dt>{i18n("started")}</dt>
          <dd className="tabular-nums">{i18n("at", { value: duration(span.start, i18n.locale) })}</dd>
          <dt>{i18n("took")}</dt>
          <dd className="tabular-nums">
            {duration(Math.max(0, end - span.start), i18n.locale)}
            {status === "running" ? i18n("soFar") : ""}
          </dd>
          <dt>{i18n("tokens")}</dt>
          <dd className="tabular-nums">
            {span.tokens
              ? i18n("inOut", {
                  value: numberFormatter(locale).format(span.tokens.input),
                  value2: numberFormatter(locale).format(span.tokens.output),
                })
              : span.kind === "llm"
                ? i18n("notReported")
                : "—"}
          </dd>
          <dt>{i18n("cost")}</dt>
          <dd className="tabular-nums">
            {span.cost != null
              ? `${currency}${i18n.number(span.cost, { minimumFractionDigits: 4, maximumFractionDigits: 4 })}`
              : span.kind === "llm"
                ? i18n("notReported")
                : "—"}
          </dd>
        </dl>
        {!!span.attempts?.length && (
          <div className={styles.attempts}>
            <p className={styles.blockLabel}>{i18n("attempts2")}</p>
            <ol>
              {span.attempts.map((a, i) => (
                <li key={i}>
                  <span className={styles.failedWord}>{i18n("failed")}</span>{" "}
                  {i18n("after", { value: duration(a.end - a.start, i18n.locale) })}
                  {a.error ? `: ${a.error}` : ""}
                </li>
              ))}
              <li>
                {status === "error" ? (
                  <span className={styles.failedWord}>{i18n("failed")}</span>
                ) : status === "running" ? (
                  i18n("running")
                ) : (
                  i18n("succeeded")
                )}{" "}
                {i18n("after", { value: duration(Math.max(0, end - span.start), i18n.locale) })}
              </li>
            </ol>
          </div>
        )}
        {input && (
          <div>
            <p className={styles.blockLabel}>{i18n("input")}</p>
            <pre dir="ltr" className={cn("m-inset", styles.block)}>
              {input}
            </pre>
          </div>
        )}
        {output && (
          <div>
            <p className={styles.blockLabel}>{span.error ? i18n("error") : i18n("output")}</p>
            <pre dir="ltr" className={cn("m-inset", styles.block)} data-error={span.error ? "" : undefined}>
              {output}
            </pre>
          </div>
        )}
        {extra}
      </div>
    </aside>
  );
}

export default RunTrace;
