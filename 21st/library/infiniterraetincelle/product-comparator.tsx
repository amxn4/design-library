"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, Columns3, Sparkles, Star, Tag, X } from "lucide-react";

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

export type CompareProduct = {
  id: string;
  name: string;
  tagline: string;
  price: number;
  rating: number;
  reviews: number;
  /** Values keyed by spec id. Numbers are used to highlight the best value. */
  values: Record<string, string | number>;
};

export type CompareSpec = {
  id: string;
  label: string;
  /** Render a numeric value with this prefix. */
  prefix?: string;
  /** Render a numeric value with this suffix. */
  suffix?: string;
  /** When true, a higher number wins; otherwise a lower number wins. */
  higherIsBetter?: boolean;
  /** Plain-language note shown under the row label. */
  hint?: string;
};

export type ProductComparatorProps = React.ComponentProps<"div"> & {
  products: CompareProduct[];
  specs: CompareSpec[];
  title?: string;
  description?: string;
  /** Products compared on first render. */
  defaultSelected?: string[];
  maxSelected?: number;
  currency?: string;
  onCompareChange?: (products: CompareProduct[]) => void;
};

function formatMoney(value: number, currency: string) {
  return `${currency}${value.toLocaleString("en-US")}`;
}

function numericValue(product: CompareProduct, spec: CompareSpec): number | null {
  const raw = product.values[spec.id];
  return typeof raw === "number" && Number.isFinite(raw) ? raw : null;
}

function displayValue(product: CompareProduct, spec: CompareSpec): string {
  const raw = product.values[spec.id];
  if (raw === undefined || raw === "") return "—";
  if (typeof raw === "number") {
    return `${spec.prefix ?? ""}${raw.toLocaleString("en-US")}${spec.suffix ?? ""}`;
  }
  return raw;
}

export function ProductComparator({
  products,
  specs,
  title = "Compare your shortlist",
  description = "Pick up to four products and see where they actually differ.",
  defaultSelected,
  maxSelected = 4,
  currency = "$",
  onCompareChange,
  className,
  ...props
}: ProductComparatorProps) {
  const reduce = useHydratedReducedMotion();
  const [selected, setSelected] = React.useState<string[]>(
    () =>
      defaultSelected?.filter((id) => products.some((p) => p.id === id)) ??
      products.slice(0, 2).map((p) => p.id),
  );
  const [diffOnly, setDiffOnly] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState("");

  const chosen = React.useMemo(
    () =>
      selected
        .map((id) => products.find((product) => product.id === id))
        .filter((product): product is CompareProduct => Boolean(product)),
    [products, selected],
  );

  const toggle = (product: CompareProduct) => {
    const isOn = selected.includes(product.id);
    let next: string[];
    if (isOn) {
      next = selected.filter((id) => id !== product.id);
    } else if (selected.length >= maxSelected) {
      setAnnouncement(`You can compare ${maxSelected} products at once.`);
      return;
    } else {
      next = [...selected, product.id];
    }
    setSelected(next);
    setAnnouncement(
      `${product.name} ${isOn ? "removed from" : "added to"} the comparison.`,
    );
    onCompareChange?.(
      products.filter((item) => next.includes(item.id)),
    );
  };

  const rows = diffOnly
    ? specs.filter((spec) => {
        if (chosen.length < 2) return true;
        const values = chosen.map((product) => String(product.values[spec.id] ?? ""));
        return new Set(values).size > 1;
      })
    : specs;

  const bestBySpec = React.useMemo(() => {
    const result: Record<string, string | null> = {};
    specs.forEach((spec) => {
      const numbers = chosen
        .map((product) => ({ id: product.id, value: numericValue(product, spec) }))
        .filter((entry): entry is { id: string; value: number } => entry.value !== null);
      if (numbers.length < 2) {
        result[spec.id] = null;
        return;
      }
      const target = spec.higherIsBetter
        ? Math.max(...numbers.map((entry) => entry.value))
        : Math.min(...numbers.map((entry) => entry.value));
      result[spec.id] = numbers.find((entry) => entry.value === target)?.id ?? null;
    });
    return result;
  }, [chosen, specs]);

  const cheapest = chosen.length
    ? chosen.reduce((best, product) => (product.price < best.price ? product : best))
    : null;
  const topRated = chosen.length
    ? chosen.reduce((best, product) => (product.rating > best.rating ? product : best))
    : null;

  return (
    <div
      data-slot="product-comparator"
      data-selected={selected.length}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-primary">
              <Columns3 className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={diffOnly}
          onClick={() => setDiffOnly((value) => !value)}
          className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span
            className={cn(
              "relative inline-flex h-4 w-7 items-center rounded-full transition-colors",
              diffOnly ? "bg-primary" : "bg-muted-foreground/30",
            )}
            aria-hidden="true"
          >
            <motion.span
              layout={reduce ? false : true}
              transition={
                reduce ? { duration: 0 } : { type: "spring", stiffness: 600, damping: 34 }
              }
              className={cn(
                "absolute size-3 rounded-full bg-white shadow-sm",
                diffOnly ? "left-3.5" : "left-0.5",
              )}
            />
          </span>
          Only differences
        </button>
      </div>

      <div
        role="group"
        aria-label="Products available to compare"
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4"
      >
        {products.map((product) => {
          const index = selected.indexOf(product.id);
          const isOn = index >= 0;
          return (
            <button
              key={product.id}
              type="button"
              aria-pressed={isOn}
              aria-label={`${isOn ? "Remove" : "Add"} ${product.name} ${isOn ? "from" : "to"} comparison`}
              onClick={() => toggle(product)}
              className={cn(
                "relative flex flex-col gap-1 rounded-xl border p-3 text-left transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                isOn
                  ? "border-primary/60 bg-primary/[0.06]"
                  : "border-border bg-background hover:bg-muted/40",
              )}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold leading-5">{product.name}</span>
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border",
                    isOn
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/40 text-transparent",
                  )}
                  aria-hidden="true"
                >
                  {isOn ? (
                    <span className="text-[10px] font-bold">{index + 1}</span>
                  ) : (
                    <Check className="size-3" />
                  )}
                </span>
              </span>
              <span className="text-xs leading-4 text-muted-foreground">{product.tagline}</span>
              <span className="mt-1 flex items-center gap-1 text-xs font-medium">
                <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                {product.rating.toFixed(1)}
                <span className="font-normal text-muted-foreground">
                  ({product.reviews} reviews)
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence initial={false} mode="wait">
        {chosen.length === 0 ? (
          <motion.div
            key="empty"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-1 rounded-xl border border-dashed px-4 py-10 text-center"
          >
            <Tag className="size-5 text-muted-foreground" aria-hidden="true" />
            <p className="text-sm font-medium">Nothing selected yet</p>
            <p className="text-xs text-muted-foreground">
              Choose at least one product above to see its specs.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="table"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
            className="overflow-x-auto rounded-xl border"
          >
            <table className="w-full min-w-[34rem] border-collapse text-sm">
              <caption className="sr-only">
                Specification comparison of {chosen.map((p) => p.name).join(", ")}
              </caption>
              <thead>
                <tr className="bg-muted/50">
                  <th
                    scope="col"
                    className="sticky left-0 z-10 w-36 bg-muted px-3 py-2.5 text-left text-xs font-medium text-muted-foreground"
                  >
                    Specification
                  </th>
                  {chosen.map((product) => (
                    <th key={product.id} scope="col" className="min-w-40 px-3 py-2.5 text-left">
                      <span className="flex items-start justify-between gap-2">
                        <span className="flex flex-col gap-0.5">
                          <span className="text-xs font-semibold">{product.name}</span>
                          <span className="text-[11px] font-normal text-muted-foreground">
                            {formatMoney(product.price, currency)}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => toggle(product)}
                          aria-label={`Stop comparing ${product.name}`}
                          className="rounded-md p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <X className="size-3.5" aria-hidden="true" />
                        </button>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((spec) => {
                  const bestId = bestBySpec[spec.id];
                  return (
                    <tr key={spec.id} className="border-t border-border/70 align-top">
                      <th
                        scope="row"
                        className="sticky left-0 z-10 bg-card px-3 py-2.5 text-left font-medium"
                      >
                        <span className="flex flex-col gap-0.5">
                          <span className="text-xs">{spec.label}</span>
                          {spec.hint ? (
                            <span className="text-[11px] font-normal text-muted-foreground">
                              {spec.hint}
                            </span>
                          ) : null}
                        </span>
                      </th>
                      {chosen.map((product) => {
                        const isBest = bestId === product.id;
                        return (
                          <td
                            key={product.id}
                            className={cn(
                              "px-3 py-2.5 text-xs",
                              isBest && "bg-emerald-500/[0.06]",
                            )}
                          >
                            <span className="flex items-center gap-1.5">
                              <span className={cn(isBest && "font-semibold text-emerald-700 dark:text-emerald-300")}>
                                {displayValue(product, spec)}
                              </span>
                              {isBest ? (
                                <motion.span
                                  initial={reduce ? false : { scale: 0, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={
                                    reduce
                                      ? { duration: 0 }
                                      : { type: "spring", stiffness: 520, damping: 24 }
                                  }
                                  className="rounded-full bg-emerald-500/15 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300"
                                >
                                  Best
                                </motion.span>
                              ) : null}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                {rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={chosen.length + 1}
                      className="px-3 py-8 text-center text-xs text-muted-foreground"
                    >
                      These products share the same specs. Switch the filter off to see every
                      row.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </motion.div>
        )}
      </AnimatePresence>

      {chosen.length > 0 ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {cheapest ? (
            <div className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2">
              <Tag className="size-4 shrink-0 text-sky-500" aria-hidden="true" />
              <p className="text-xs leading-4">
                <span className="font-semibold">Lowest price</span>{" "}
                <span className="text-muted-foreground">
                  {cheapest.name} at {formatMoney(cheapest.price, currency)}
                </span>
              </p>
            </div>
          ) : null}
          {topRated ? (
            <div className="flex items-center gap-2 rounded-lg border bg-background px-3 py-2">
              <Sparkles className="size-4 shrink-0 text-amber-500" aria-hidden="true" />
              <p className="text-xs leading-4">
                <span className="font-semibold">Best rated</span>{" "}
                <span className="text-muted-foreground">
                  {topRated.name} with {topRated.rating.toFixed(1)} from {topRated.reviews} reviews
                </span>
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default ProductComparator;
