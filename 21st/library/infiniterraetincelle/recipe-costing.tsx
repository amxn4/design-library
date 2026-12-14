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
  ChefHat,
  CircleDollarSign,
  Minus,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  TriangleAlert,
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

export type PantryItem = {
  id: string;
  name: string;
  unit: string;
  /** How many base units a single purchase pack contains. */
  packSize: number;
  /** Cost of one purchase pack. */
  packCost: number;
  category: "produce" | "protein" | "dairy" | "pantry" | "spice";
};

export type RecipeLine = {
  ingredientId: string;
  /** Quantity in the ingredient's own unit for the base batch. */
  quantity: number;
};

export type RecipeCostingProps = React.ComponentProps<"div"> & {
  pantry: PantryItem[];
  initialLines: RecipeLine[];
  /** Portions produced by the base quantities. */
  baseServings?: number;
  /** Labour for the whole base batch. */
  laborCost?: number;
  /** Overhead applied as a percentage of food cost. */
  overheadRate?: number;
  packagingPerServing?: number;
  targetMargin?: number;
  currency?: string;
  title?: string;
  description?: string;
  onSave?: (payload: {
    lines: RecipeLine[];
    servings: number;
    price: number;
  }) => void;
};

const CATEGORY_DOT: Record<PantryItem["category"], string> = {
  produce: "bg-emerald-500",
  protein: "bg-rose-500",
  dairy: "bg-sky-500",
  pantry: "bg-amber-500",
  spice: "bg-violet-500",
};

function formatMoney(value: number, currency: string) {
  return `${currency}${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function Money({
  value,
  currency,
  reduce,
  className,
}: {
  value: number;
  currency: string;
  reduce: boolean;
  className?: string;
}) {
  const motionValue = useMotionValue(value);
  const text = useTransform(motionValue, (latest) => formatMoney(latest, currency));
  React.useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 0.45, ease: EASE });
    return () => controls.stop();
  }, [motionValue, reduce, value]);
  return <motion.span className={cn("tabular-nums", className)}>{text}</motion.span>;
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  decrementLabel,
  incrementLabel,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  decrementLabel: string;
  incrementLabel: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="flex items-center gap-1 rounded-lg border bg-background p-1">
        <button
          type="button"
          aria-label={decrementLabel}
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Minus className="size-3.5" aria-hidden="true" />
        </button>
        <span
          className="w-8 text-center text-sm font-semibold tabular-nums"
          aria-live="polite"
        >
          {value}
        </span>
        <button
          type="button"
          aria-label={incrementLabel}
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Plus className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function RecipeCosting({
  pantry,
  initialLines,
  baseServings = 4,
  laborCost = 28,
  overheadRate = 12,
  packagingPerServing = 0.45,
  targetMargin = 68,
  currency = "$",
  title = "Cost the plate before it hits the menu",
  description = "Adjust quantities and yield, then watch the plate cost and margin move together.",
  onSave,
  className,
  ...props
}: RecipeCostingProps) {
  const reduce = useHydratedReducedMotion();
  const [lines, setLines] = React.useState<RecipeLine[]>(initialLines);
  const [servings, setServings] = React.useState(baseServings);
  const [margin, setMargin] = React.useState(targetMargin);
  const [priceInput, setPriceInput] = React.useState<string>("");
  const [saved, setSaved] = React.useState<string>("");
  const [announcement, setAnnouncement] = React.useState("");

  const pantryById = React.useMemo(
    () => new Map(pantry.map((item) => [item.id, item])),
    [pantry],
  );

  const scale = servings / Math.max(1, baseServings);
  const baseFood = lines.reduce((sum, line) => {
    const item = pantryById.get(line.ingredientId);
    if (!item) return sum;
    return sum + (item.packCost / Math.max(0.001, item.packSize)) * line.quantity;
  }, 0);

  const food = baseFood * scale;
  const labor = laborCost * scale;
  const overhead = (food * overheadRate) / 100;
  const packaging = packagingPerServing * servings;
  const batchCost = food + labor + overhead + packaging;
  const plateCost = batchCost / Math.max(1, servings);

  const suggested = plateCost / Math.max(0.05, 1 - margin / 100);
  const price = priceInput.trim() === "" ? suggested : Number(priceInput);
  const safePrice = Number.isFinite(price) && price > 0 ? price : suggested;
  const marginValue = safePrice - plateCost;
  const marginPct = safePrice > 0 ? (marginValue / safePrice) * 100 : 0;
  const foodPct = safePrice > 0 ? (food / servings / safePrice) * 100 : 0;
  const belowTarget = marginPct < margin - 0.5;

  const composition = [
    { key: "food", label: "Food", value: food, dot: "bg-emerald-500" },
    { key: "labor", label: "Labour", value: labor, dot: "bg-sky-500" },
    { key: "overhead", label: "Overhead", value: overhead, dot: "bg-amber-500" },
    { key: "packaging", label: "Packaging", value: packaging, dot: "bg-violet-500" },
  ];
  const compositionTotal = Math.max(0.01, batchCost);

  const dirty =
    saved !==
    JSON.stringify({
      lines,
      servings,
      margin,
      priceInput,
    });

  const used = new Set(lines.map((line) => line.ingredientId));
  const available = pantry.filter((item) => !used.has(item.id));
  const [pick, setPick] = React.useState<string>("");
  const pending = pick || available[0]?.id || "";

  const setQuantity = (ingredientId: string, quantity: number) => {
    const clean = Number.isFinite(quantity) ? Math.max(0, quantity) : 0;
    setLines((current) =>
      current.map((line) =>
        line.ingredientId === ingredientId ? { ...line, quantity: clean } : line,
      ),
    );
  };

  const removeLine = (ingredientId: string) => {
    const item = pantryById.get(ingredientId);
    setLines((current) => current.filter((line) => line.ingredientId !== ingredientId));
    setAnnouncement(`${item?.name ?? "Ingredient"} removed from the recipe.`);
  };

  const addLine = () => {
    if (!pending || used.has(pending)) return;
    const item = pantryById.get(pending);
    setLines((current) => [...current, { ingredientId: pending, quantity: 1 }]);
    setPick("");
    setAnnouncement(`${item?.name ?? "Ingredient"} added.`);
  };

  const save = () => {
    const snapshot = JSON.stringify({ lines, servings, margin, priceInput });
    setSaved(snapshot);
    setAnnouncement(
      `Recipe saved at ${formatMoney(plateCost, currency)} per plate and ${marginPct.toFixed(0)} percent margin.`,
    );
    onSave?.({ lines, servings, price: safePrice });
  };

  const reset = () => {
    setLines(initialLines);
    setServings(baseServings);
    setMargin(targetMargin);
    setPriceInput("");
    setSaved("");
    setAnnouncement("Recipe reset to its starting quantities.");
  };

  return (
    <div
      data-slot="recipe-costing"
      data-servings={servings}
      data-plate-cost={plateCost.toFixed(2)}
      data-margin={marginPct.toFixed(1)}
      data-lines={lines.length}
      data-dirty={dirty ? "true" : "false"}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <ChefHat className="size-4" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          </div>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
          <p className="text-xs text-muted-foreground">
            Base recipe yields {baseServings} portions.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <Stepper
            label="Portions"
            value={servings}
            min={1}
            max={40}
            onChange={setServings}
            decrementLabel="Decrease servings"
            incrementLabel="Increase servings"
          />
          <div className="flex min-w-40 flex-col gap-1.5">
            <label
              htmlFor="recipe-margin"
              className="flex items-center justify-between text-xs font-medium text-muted-foreground"
            >
              <span>Target margin</span>
              <span className="tabular-nums text-foreground">{margin}%</span>
            </label>
            <input
              id="recipe-margin"
              type="range"
              min={30}
              max={85}
              step={1}
              value={margin}
              onChange={(event) => setMargin(Number(event.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-emerald-600"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="flex flex-col gap-3" aria-label="Recipe ingredients">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Ingredients</h3>
            <span className="text-xs text-muted-foreground">
              {lines.length} lines · scaled ×{scale.toFixed(2)}
            </span>
          </div>

          <ul className="flex flex-col gap-2">
            <AnimatePresence initial={false}>
              {lines.map((line) => {
                const item = pantryById.get(line.ingredientId);
                if (!item) return null;
                const unitCost = item.packCost / Math.max(0.001, item.packSize);
                const scaledCost = unitCost * line.quantity * scale;
                return (
                  <motion.li
                    key={line.ingredientId}
                    layout={reduce ? false : true}
                    initial={reduce ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-background px-3 py-2">
                      <span
                        className={cn("size-2 rounded-full", CATEGORY_DOT[item.category])}
                        aria-hidden="true"
                      />
                      <span className="w-full min-w-0 truncate text-sm font-medium sm:w-auto sm:flex-1">
                        {item.name}
                      </span>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          step={item.unit === "unit" ? 1 : 5}
                          value={line.quantity}
                          aria-label={`Quantity of ${item.name}`}
                          onChange={(event) =>
                            setQuantity(line.ingredientId, Number(event.target.value))
                          }
                          className="w-16 rounded-md border bg-background px-2 py-1 text-right text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                        <span className="w-8 text-xs text-muted-foreground">{item.unit}</span>
                      </div>
                      <span className="ml-auto w-20 text-right text-sm font-medium tabular-nums sm:ml-0">
                        <Money value={scaledCost} currency={currency} reduce={reduce} />
                      </span>
                      <button
                        type="button"
                        onClick={() => removeLine(line.ingredientId)}
                        aria-label={`Remove ${item.name}`}
                        className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
            {lines.length === 0 ? (
              <li className="rounded-xl border border-dashed px-4 py-8 text-center text-xs text-muted-foreground">
                No ingredients yet. Add one from the pantry to start costing.
              </li>
            ) : null}
          </ul>

          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed p-2">
            <select
              aria-label="Add ingredient from pantry"
              value={pending}
              onChange={(event) => setPick(event.target.value)}
              className="min-w-0 flex-1 rounded-md border bg-background px-2 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {available.length === 0 ? (
                <option value="">Everything is already used</option>
              ) : (
                available.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.unit}
                  </option>
                ))
              )}
            </select>
            <button
              type="button"
              onClick={addLine}
              disabled={!pending || used.has(pending)}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Add
            </button>
          </div>
        </section>

        <aside className="flex flex-col gap-3 rounded-xl border bg-muted/30 p-4" aria-label="Cost summary">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Plate cost</p>
              <Money
                value={plateCost}
                currency={currency}
                reduce={reduce}
                className="text-2xl font-semibold tracking-[-0.02em]"
              />
            </div>
            <span className="grid size-9 place-items-center rounded-lg bg-background text-emerald-600 shadow-sm dark:text-emerald-400">
              <CircleDollarSign className="size-4" aria-hidden="true" />
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="recipe-price"
              className="text-xs font-medium text-muted-foreground"
            >
              Menu price
            </label>
            <div className="flex items-center gap-2">
              <div className="flex flex-1 items-center rounded-md border bg-background px-2">
                <span className="text-sm text-muted-foreground">{currency}</span>
                <input
                  id="recipe-price"
                  type="number"
                  min={0}
                  step={0.5}
                  value={priceInput}
                  placeholder={suggested.toFixed(2)}
                  onChange={(event) => setPriceInput(event.target.value)}
                  className="w-full bg-transparent px-1.5 py-1.5 text-sm tabular-nums focus-visible:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setPriceInput("")}
                className="rounded-md border bg-background px-2 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Suggest
              </button>
            </div>
            <p className="text-[11px] leading-4 text-muted-foreground">
              Suggested at {margin}% margin: {formatMoney(suggested, currency)}
            </p>
          </div>

          <div className="rounded-lg border bg-background px-3 py-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Margin per plate</span>
              <span className="font-semibold tabular-nums">
                <Money value={marginValue} currency={currency} reduce={reduce} />
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
              <motion.div
                className={cn(
                  "h-full rounded-full",
                  belowTarget ? "bg-amber-500" : "bg-emerald-500",
                )}
                animate={{ width: `${Math.max(0, Math.min(100, marginPct))}%` }}
                transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{marginPct.toFixed(0)}% margin</span>
              <span>Food cost {foodPct.toFixed(0)}%</span>
            </div>
          </div>

          {belowTarget ? (
            <motion.div
              layout={reduce ? false : true}
              className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-[11px] leading-4 text-amber-700 dark:text-amber-300"
            >
              <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              <span>
                Margin is {Math.max(0, margin - marginPct).toFixed(0)} points under target. Raise
                the price or trim the cost.
              </span>
            </motion.div>
          ) : null}

          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-muted-foreground">Cost breakdown</p>
            {composition.map((part) => (
              <div key={part.key} className="flex items-center gap-2 text-xs">
                <span className={cn("size-2 rounded-full", part.dot)} aria-hidden="true" />
                <span className="flex-1">{part.label}</span>
                <span className="w-10 text-right tabular-nums text-muted-foreground">
                  {Math.round((part.value / compositionTotal) * 100)}%
                </span>
                <span className="w-16 text-right font-medium tabular-nums">
                  {formatMoney(part.value, currency)}
                </span>
              </div>
            ))}
            <div className="mt-1 flex items-center justify-between border-t pt-2 text-xs font-semibold">
              <span>Batch total</span>
              <span className="tabular-nums">
                <Money value={batchCost} currency={currency} reduce={reduce} />
              </span>
            </div>
          </div>
        </aside>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground">
          {dirty ? "Unsaved changes" : saved ? "All changes saved" : "Not saved yet"}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset
          </button>
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Save className="size-3.5" aria-hidden="true" />
            Save recipe
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default RecipeCosting;
