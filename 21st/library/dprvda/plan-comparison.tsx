"use client";
import { useMessages, numberFormatter } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useMemo } from "react";

import { useLocale } from "../../runtime/localization";

import { Fragment, useEffect, useRef, useState, type ReactNode, type Ref, type CSSProperties } from "react";
import { useWidthAs } from "../../hooks/use-content-width";
import { useFlip } from "../../hooks/use-flip";
import { Check, Info } from "lucide-react";
import { Badge } from "../../components/badge/badge";
import { Button } from "../../components/button/button";
import { EmptyState } from "../../components/empty-state/empty-state";
import { SegmentedControl } from "../../components/segmented-control/segmented-control";
import { SlotText } from "../../components/slot-text/slot-text";
import { Switch } from "../../components/switch/switch";
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/table/table";
import { Tooltip } from "../../components/tooltip/tooltip";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import { IconAction } from "../../components/_shared/icon-action";

export type PlanPeriod = "monthly" | "yearly";

export interface PlanComparisonPlan {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Human-readable name of this record. Required. */
  name: string;
  /** One line under the name: who it is for. */
  description?: string;
  /** Price per unit per month for each period. null: quoted by sales. 0: free. */
  price: { monthly: number; yearly: number } | null;
  /** After the price. Default "per seat / month". */
  unit?: string;
  /** The button's words. Default "Choose {name}", or "Talk to sales" for a quoted plan. */
  cta?: string;
}

/** true: included · false: not included · text or a number: how much · null or absent: not specified. */
export type PlanFeatureValue = boolean | string | number | null;
export interface PlanFeature {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Text displayed for this item. Required. */
  label: string;
  /** A short explanation behind an info button. */ hint?: string;
  /** Feature values keyed by plan id. Required. */
  values: Record<string, PlanFeatureValue | undefined>;
}
export interface PlanFeatureGroup {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Text displayed for this item. Required. */
  label: string;
  /** Feature rows in this comparison group. Required. */
  features: PlanFeature[];
}

export type PlanComparisonClassNames = Partial<
  Record<
    | "billing"
    | "differences"
    | "planPicker"
    | "empty"
    | "showAll"
    | "root"
    | "header"
    | "heading"
    | "title"
    | "description"
    | "controls"
    | "mobilePlans"
    | "table"
    | "featureColumn"
    | "tableHeader"
    | "featureHeader"
    | "planHeader"
    | "plan"
    | "badges"
    | "planName"
    | "planDescription"
    | "price"
    | "unit"
    | "billingNote"
    | "choose"
    | "error"
    | "groupHeading"
    | "groupLabel"
    | "row"
    | "feature"
    | "featureLabel"
    | "hint"
    | "cell"
    | "included"
    | "notIncluded"
    | "unknown",
    string
  >
>;

export interface PlanComparisonProps {
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: PlanComparisonClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Plans offered for comparison or switching. Required. */
  plans: PlanComparisonPlan[];
  /** Feature groups and their per-plan values shown in the comparison. Required. */
  groups: PlanFeatureGroup[];
  /** Billing period, controlled or not. Default yearly. */
  period?: PlanPeriod;
  /** Initial billing period when uncontrolled; defaults to yearly. */
  defaultPeriod?: PlanPeriod;
  /** Reports reporting period after a change; no callback by default. */
  onPeriodChange?: (period: PlanPeriod) => void;
  /** The plan the account is on now. */
  currentPlan?: string;
  /** The plan to steer people towards. */
  recommendedPlan?: string;
  /** A plan's button. Return a promise to show progress on it; a rejection shows its message under it. */
  onSelectPlan?: (planId: string, period: PlanPeriod) => void | Promise<void>;
  /** Hide rows where every plan is the same, controlled or not. */
  differencesOnly?: boolean;
  /** Initial differences only when uncontrolled. Defaults to false. */
  defaultDifferencesOnly?: boolean;
  /** Reports differences only after a change; no callback by default. */
  onDifferencesOnlyChange?: (on: boolean) => void;
  /** Formats a price. Default whole US dollars. */
  format?: (amount: number) => string;
  /** Heading shown above the content. Defaults to "Compare plans". */
  title?: ReactNode;
  /** Supporting text beneath the label or heading. Defaults to no supporting text. */
  description?: ReactNode;
  /** Words for a value that was never given. Default "Not specified". */
  unknownLabel?: string;
  /** Where the header sticks, in px from the top of the scrolling parent (under your own app bar). */
  stickyOffset?: number;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
}

/** The least a plan's column takes beside the features: its name, price with unit and button on one line each. */
const PLAN_MIN = 150;
const FEATURE_COLUMN = { narrow: "w-[46%]", middle: "w-[24%]", wide: "w-[34%]" } as const;
function createLocalFormatters(locale: string) {
  const usd = (v: number) =>
    numberFormatter(locale, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v);
  return { usd };
}
function useLocalFormatters(override?: string) {
  const locale = useLocale(override);
  return useMemo(() => createLocalFormatters(locale), [locale]);
}

const same = (a: unknown, b: unknown) => (a ?? null) === (b ?? null);

/**
 * Plans against features. The plan header (name, price, button) stays in view while the features scroll under it;
 * prices roll when the period changes; the current and recommended plans are named, not only coloured. On a narrow
 * screen one plan shows at a time, picked above the table, so nothing scrolls sideways.
 */
export function PlanComparison({
  plans,
  groups,
  period: periodProp,
  defaultPeriod = "yearly",
  onPeriodChange,
  currentPlan,
  recommendedPlan,
  onSelectPlan,
  differencesOnly: diffProp,
  defaultDifferencesOnly = false,
  onDifferencesOnlyChange,
  format: formatProp,
  title: titleProp,
  description,
  unknownLabel: unknownLabelProp,
  stickyOffset = 0,
  className,
  classNames,
  style,
  ref,
}: PlanComparisonProps) {
  const i18n = useMessages("plan-comparison", englishMessages);
  const title = titleProp === undefined ? i18n("title") : titleProp;
  const unknownLabel = unknownLabelProp === undefined ? i18n("unknownLabel") : unknownLabelProp;

  const { usd } = useLocalFormatters();
  const format = formatProp ?? usd;

  const [period, setPeriod] = useControllable(periodProp, defaultPeriod, onPeriodChange);
  const [diffOnly, setDiffOnly] = useControllable(diffProp, defaultDifferencesOnly, onDifferencesOnlyChange);
  const [shown, setShown] = useState(recommendedPlan ?? currentPlan ?? plans[0]?.id);
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState<{ plan: string; message: string } | null>(null);

  // the header casts its shadow only while it is stuck over scrolled features
  const sentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let root: HTMLElement | null = el.parentElement;
    while (root && !/(auto|scroll)/.test(getComputedStyle(root).overflowY)) root = root.parentElement;
    const io = new IntersectionObserver(
      ([e]) =>
        setStuck(!e.isIntersecting && e.boundingClientRect.bottom <= (e.rootBounds?.top ?? 0) + stickyOffset + 1),
      { root, rootMargin: `${-stickyOffset}px 0px 0px 0px`, threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [stickyOffset]);

  // the yearly note says the most a plan saves
  const saving = Math.max(
    0,
    ...plans.map((p) =>
      p.price && p.price.monthly > 0 ? Math.round((1 - p.price.yearly / p.price.monthly) * 100) : 0,
    ),
  );
  const rows = groups
    .map((g) => ({
      ...g,
      features: diffOnly
        ? g.features.filter((f) => plans.some((p) => !same(f.values[p.id], f.values[plans[0].id])))
        : g.features,
    }))
    .filter((g) => g.features.length > 0);

  const choose = async (plan: PlanComparisonPlan) => {
    if (!onSelectPlan) return;
    setFailed(null);
    setBusy(plan.id);
    try {
      await onSelectPlan(plan.id, period);
    } catch (e) {
      setFailed({
        plan: plan.id,
        message: e instanceof Error && e.message ? e.message : i18n("thatDidNotGoThroughTryAgain"),
      });
    } finally {
      setBusy(null);
    }
  };

  // the room decides the table's shape: wide, the features take a third; in a middle room they give the plans more
  // (24 %); once a plan's column would still be narrower than its name, price and button need, one plan shows at a
  // time with a picker (the table keeps two columns and never scrolls sideways) — under 640px, and sooner the more
  // plans there are (four plans need about 830px)
  const root = useRef<HTMLDivElement | null>(null);
  const composedRef = useComposedRef(root, ref);
  const room = useWidthAs<"narrow" | "middle" | "wide">(
    root,
    (w) => (w < 640 || (w * 0.76) / Math.max(1, plans.length) < PLAN_MIN ? "narrow" : w < 1100 ? "middle" : "wide"),
    "wide",
  );
  const narrow = room === "narrow";
  const activePlan = [shown, recommendedPlan, currentPlan, plans[0]?.id].find((id) => plans.some((p) => p.id === id));
  const visible = narrow ? plans.filter((p) => p.id === activePlan) : plans;
  // narrow: the one column shown keeps its identity across plans, so its price rolls from one plan's to the next
  // instead of the column being replaced
  const colKey = (id: string) => (narrow ? "shown" : id);
  // rows keep their path: Only differences slides the rows that stay together and grows the ones that come back
  const table = useRef<HTMLTableElement>(null);
  useFlip(table, { ghost: false });

  // relative: the cells' hidden "Included" labels are placed against the block itself; placed against an ancestor
  // outside whatever scrolls the table, they would sit below it and lengthen the page around it
  return (
    <div
      ref={composedRef}
      style={style}
      data-slot="plan-comparison"
      data-period={period}
      data-narrow={narrow || undefined}
      className={cn("relative w-full min-w-0 bg-canvas text-ink", classNames?.root, className)}
    >
      <div
        data-slot="plan-comparison-header"
        className={cn("flex flex-wrap items-end gap-x-6 gap-y-3 px-1 pb-5", classNames?.header)}
      >
        <div data-slot="plan-comparison-heading" className={cn("me-auto grid min-w-0 gap-1", classNames?.heading)}>
          <h2
            data-slot="plan-comparison-title"
            className={cn(
              "font-display text-2xl leading-tight font-title tracking-[var(--pui-tracking-display)] text-balance",
              classNames?.title,
            )}
          >
            {title}
          </h2>
          {description && (
            <p
              data-slot="plan-comparison-description"
              className={cn("text-sm leading-relaxed text-pretty text-ink-2", classNames?.description)}
            >
              {description}
            </p>
          )}
        </div>
        <div
          data-slot="plan-comparison-controls"
          className={cn("flex flex-wrap items-center gap-x-5 gap-y-3", classNames?.controls)}
        >
          <SegmentedControl
            showLabel={false}
            label={i18n("billingPeriod")}
            size="sm"
            className={classNames?.billing}
            value={period}
            onValueChange={(v) => setPeriod(v as PlanPeriod)}
            options={[
              { value: "monthly", label: i18n("monthly") },
              {
                value: "yearly",
                label: i18n("yearly"),
                note: saving ? `−${i18n.percent(saving / 100)}` : undefined,
                activeNote: saving ? i18n("savingUpTo", { saving: saving }) : undefined,
              },
            ]}
          />
          <Switch
            className={classNames?.differences}
            label={i18n("onlyDifferences")}
            checked={diffOnly}
            onCheckedChange={setDiffOnly}
            size="sm"
          />
        </div>
      </div>

      {narrow && plans.length > 1 && (
        <div data-slot="plan-comparison-mobilePlans" className={cn("px-1 pb-4", classNames?.mobilePlans)}>
          <SegmentedControl
            showLabel={false}
            className={classNames?.planPicker}
            label={i18n("planToShow")}
            fill
            size="sm"
            value={activePlan}
            onValueChange={setShown}
            options={plans.map((p) => ({ value: p.id, label: p.name }))}
          />
        </div>
      )}

      <div ref={sentinel} aria-hidden className="h-px" />
      <table
        ref={table}
        data-slot="plan-comparison-table"
        className={cn("w-full table-fixed border-collapse text-sm", classNames?.table)}
      >
        <caption className="sr-only">
          {typeof title === "string" ? title : i18n("plans")}
          {i18n("billed", { period: period })}
        </caption>
        <colgroup>
          <col
            data-slot="plan-comparison-featureColumn"
            className={cn(FEATURE_COLUMN[room], classNames?.featureColumn)}
          />
          {visible.map((p) => (
            <col key={colKey(p.id)} />
          ))}
        </colgroup>
        <TableHeader className={cn("[&_tr]:border-0", classNames?.tableHeader)}>
          <TableRow>
            {/* narrow: the one plan shown spans the row, so its name, price and button use the whole width */}
            {!narrow && (
              <TableHead
                className={cn(
                  "sticky z-[2] h-auto bg-canvas align-bottom",
                  stuck && "shadow-[0_1px_0_var(--pui-line)]",
                  classNames?.featureHeader,
                )}
                style={{ top: stickyOffset }}
              >
                <span className="sr-only">{i18n("feature")}</span>
              </TableHead>
            )}
            {visible.map((p) => {
              const current = p.id === currentPlan,
                recommended = p.id === recommendedPlan;
              const amount = p.price ? p.price[period] : null;
              return (
                <TableHead
                  key={colKey(p.id)}
                  scope="col"
                  colSpan={narrow ? 2 : undefined}
                  data-plan={p.id}
                  data-recommended={recommended || undefined}
                  data-current={current || undefined}
                  style={{ top: stickyOffset }}
                  className={cn(
                    "sticky z-[2] h-auto bg-canvas px-3 pt-0 pb-4 align-top font-normal whitespace-normal text-ink transition-shadow duration-[var(--pui-motion-out)]",
                    stuck && "shadow-[0_1px_0_var(--pui-line)]",
                    recommended && "bg-[color-mix(in_oklab,var(--pui-accent-tint)_40%,var(--pui-canvas))]",
                    classNames?.planHeader,
                  )}
                >
                  <div
                    className={cn(
                      "grid gap-2 border-t-2 pt-3",
                      recommended ? "border-accent" : "border-transparent",
                      classNames?.plan,
                    )}
                    data-slot="plan-comparison-plan"
                  >
                    {/* badges sit on their own line in every column, so names, prices and buttons line up across plans */}
                    {/* (narrow, there is one column to line up, so a plan without a badge drops the empty line) */}
                    {(currentPlan || recommendedPlan) && (!narrow || current || recommended) && (
                      <div
                        className={cn("-mb-1 flex h-5 items-center gap-1.5", classNames?.badges)}
                        data-slot="plan-comparison-badges"
                      >
                        {recommended && (
                          <Badge tone="accent" size="sm">
                            {i18n("recommended")}
                          </Badge>
                        )}
                        {current && (
                          <Badge size="sm" dot>
                            {i18n("currentPlan")}
                          </Badge>
                        )}
                      </div>
                    )}
                    <span data-slot="plan-comparison-planName" className={cn("text-subheading", classNames?.planName)}>
                      {p.name}
                    </span>
                    {plans.some((x) => x.description) && (
                      <p
                        data-slot="plan-comparison-planDescription"
                        className={cn(
                          "text-xs leading-snug text-pretty text-ink-2",
                          !narrow && "min-h-[2lh]",
                          classNames?.planDescription,
                        )}
                      >
                        {p.description}
                      </p>
                    )}
                    <div
                      className={cn(
                        "flex h-9 items-baseline gap-1.5 font-display text-2xl leading-9 font-medium tracking-[var(--pui-tracking-display)]",
                        classNames?.price,
                      )}
                      data-slot="plan-comparison-price"
                    >
                      {amount === null ? (
                        i18n("custom")
                      ) : amount === 0 ? (
                        i18n("free")
                      ) : (
                        <>
                          {/* a figure reads left to right in every direction (O1 D2) */}
                          <span dir="ltr">
                            <SlotText value={amount} format={format} />
                          </span>
                          {/* in a narrow column the unit wraps: its last line sits on the figure's baseline, so both
                              lines stay inside the price's row instead of running into the billing note */}
                          <span
                            data-slot="plan-comparison-unit"
                            className={cn(
                              "self-baseline-last font-sans text-xs leading-tight font-normal tracking-normal text-ink-2",
                              classNames?.unit,
                            )}
                          >
                            {p.unit ?? i18n("perSeatMonth")}
                          </span>
                        </>
                      )}
                    </div>
                    <p
                      data-slot="plan-comparison-billingNote"
                      className={cn("min-h-4 text-xs text-ink-3", classNames?.billingNote)}
                    >
                      {amount === null
                        ? i18n("pricedForYourVolume")
                        : amount === 0
                          ? i18n("noCardNeeded")
                          : period === "yearly"
                            ? i18n("perYearBilledYearly", { value: format(amount * 12) })
                            : i18n("billedMonthly")}
                    </p>
                    <Button
                      size="sm"
                      className={cn("w-full", classNames?.choose)}
                      variant={current ? "secondary" : recommended ? "accent" : "secondary"}
                      disabled={current || !onSelectPlan || (!!busy && busy !== p.id)}
                      loading={busy === p.id}
                      onClick={() => choose(p)}
                    >
                      {current
                        ? i18n("yourPlan")
                        : (p.cta ?? (p.price === null ? i18n("talkToSales") : i18n("choose", { name: p.name })))}
                    </Button>
                    {failed?.plan === p.id && (
                      <p
                        data-slot="plan-comparison-error"
                        role="alert"
                        className={cn("text-xs leading-snug text-red", classNames?.error)}
                      >
                        {failed.message}
                      </p>
                    )}
                  </div>
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((g) => (
            <Fragment key={g.id}>
              <tr data-slot="plan-comparison-group" data-flip={`group:${g.id}`}>
                <th
                  data-slot="plan-comparison-groupHeading"
                  scope="colgroup"
                  colSpan={visible.length + 1}
                  className={cn("px-3 pt-6 pb-2 text-start", classNames?.groupHeading)}
                >
                  <span
                    data-slot="plan-comparison-groupLabel"
                    className={cn("eyebrow text-ink-2", classNames?.groupLabel)}
                  >
                    {g.label}
                  </span>
                </th>
              </tr>
              {g.features.map((f) => (
                <TableRow
                  key={f.id}
                  data-flip={f.id}
                  data-slot="plan-comparison-row"
                  className={cn("hover:bg-hover/60", classNames?.row)}
                >
                  <th
                    data-slot="plan-comparison-feature"
                    scope="row"
                    className={cn("px-3 py-2.5 text-start align-middle font-normal text-ink", classNames?.feature)}
                  >
                    <span
                      data-slot="plan-comparison-featureLabel"
                      className={cn("inline-flex items-center gap-1.5", classNames?.featureLabel)}
                    >
                      {f.label}
                      {f.hint && (
                        <Tooltip content={f.hint}>
                          <IconAction
                            data-slot="plan-comparison-hint"
                            size="xs"
                            aria-label={i18n("about", { label: f.label })}
                            className={cn("rounded-full", classNames?.hint)}
                          >
                            <Info className="size-3.5" />
                          </IconAction>
                        </Tooltip>
                      )}
                    </span>
                  </th>
                  {visible.map((p) => (
                    <TableCell
                      key={colKey(p.id)}
                      data-plan={p.id}
                      className={cn(
                        "text-ink",
                        p.id === recommendedPlan && "bg-[color-mix(in_oklab,var(--pui-accent-tint)_40%,transparent)]",
                        classNames?.cell,
                      )}
                    >
                      <Value classNames={classNames} value={f.values[p.id]} unknownLabel={unknownLabel} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </Fragment>
          ))}
        </TableBody>
      </table>
      {rows.length === 0 && (
        <EmptyState
          className={classNames?.empty}
          size="sm"
          title={i18n("thesePlansDifferOnlyInPrice")}
          description={i18n("everyFeatureListedIsTheSameOn")}
          action={
            <Button className={classNames?.showAll} size="sm" variant="secondary" onClick={() => setDiffOnly(false)}>
              {i18n("showAllFeatures")}
            </Button>
          }
        />
      )}
    </div>
  );
}

function Value({
  value,
  unknownLabel,
  classNames,
}: {
  value: PlanFeatureValue | undefined;
  unknownLabel: string;
  classNames?: PlanComparisonClassNames;
}) {
  const i18n = useMessages("plan-comparison", englishMessages);

  const locale = useLocale();

  if (value === true)
    return (
      <span
        data-slot="plan-comparison-included"
        data-value="included"
        className={cn("inline-flex items-center text-ink", classNames?.included)}
      >
        <Check aria-hidden className="size-4" />
        <span className="sr-only">{i18n("included")}</span>
      </span>
    );
  if (value === false)
    return (
      <span
        data-slot="plan-comparison-notIncluded"
        data-value="not-included"
        className={cn("text-ink-3", classNames?.notIncluded)}
      >
        <span aria-hidden>—</span>
        <span className="sr-only">{i18n("notIncluded")}</span>
      </span>
    );
  if (value === null || value === undefined)
    return (
      <span
        data-slot="plan-comparison-unknown"
        data-value="unknown"
        className={cn("unmeasured inline-flex rounded-chip px-1.5 py-0.5 text-xs text-ink-2", classNames?.unknown)}
      >
        {unknownLabel}
      </span>
    );
  return <span data-value="text">{typeof value === "number" ? numberFormatter(locale).format(value) : value}</span>;
}

export default PlanComparison;
