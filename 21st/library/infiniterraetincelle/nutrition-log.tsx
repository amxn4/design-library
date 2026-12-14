"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Apple,
  Check,
  Droplet,
  Drumstick,
  Flame,
  Plus,
  RotateCcw,
  Search,
  UtensilsCrossed,
  Wheat,
  X,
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

export type NutritionItem = {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type NutritionMeal = {
  id: string;
  label: string;
  time: string;
  items: NutritionItem[];
};

export type NutritionGoals = { calories: number; protein: number; carbs: number; fat: number };

export type NutritionLogProps = React.ComponentProps<"div"> & {
  meals: NutritionMeal[];
  goals: NutritionGoals;
  presets: Omit<NutritionItem, "id">[];
  title?: string;
  onAdd?: (item: NutritionItem, mealId: string) => void;
};

export function NutritionLog({
  meals,
  goals,
  presets,
  title = "Nutrition log",
  onAdd,
  className,
  ...props
}: NutritionLogProps) {
  const reduce = useHydratedReducedMotion();
  const [list, setList] = React.useState<NutritionMeal[]>(meals);
  const [activeMeal, setActiveMeal] = React.useState(meals[0]?.id ?? "");
  const [query, setQuery] = React.useState("");
  const [adding, setAdding] = React.useState(false);
  const [custom, setCustom] = React.useState({ name: "", calories: "", protein: "", carbs: "", fat: "" });
  const [announcement, setAnnouncement] = React.useState("");
  const tabRefs = React.useRef(new Map<string, HTMLButtonElement>());

  const totals = list.reduce(
    (accumulator, meal) => {
      meal.items.forEach((item) => {
        accumulator.calories += item.calories;
        accumulator.protein += item.protein;
        accumulator.carbs += item.carbs;
        accumulator.fat += item.fat;
      });
      return accumulator;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  const current = list.find((meal) => meal.id === activeMeal) ?? list[0];
  const remaining = goals.calories - totals.calories;
  const over = totals.calories > goals.calories;
  const caloriePercent = Math.min(100, Math.round((totals.calories / goals.calories) * 100));
  const circumference = 2 * Math.PI * 40;
  const ringOffset = circumference * (1 - caloriePercent / 100);
  const filteredPresets = presets.filter((preset) =>
    preset.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const mealCalories = list.map((meal) => ({
    meal,
    calories: meal.items.reduce((sum, item) => sum + item.calories, 0),
  }));
  const mealPalette = ["bg-sky-500", "bg-amber-500", "bg-violet-500", "bg-emerald-500", "bg-rose-500"];

  const addItem = (mealId: string, item: Omit<NutritionItem, "id">) => {
    const instance: NutritionItem = { ...item, id: `${item.name}-${Date.now()}` };
    setList((currentList) =>
      currentList.map((meal) =>
        meal.id === mealId ? { ...meal, items: [...meal.items, instance] } : meal,
      ),
    );
    setAnnouncement(`${item.name} added to ${list.find((meal) => meal.id === mealId)?.label}.`);
    onAdd?.(instance, mealId);
  };

  const removeItem = (mealId: string, item: NutritionItem) => {
    setList((currentList) =>
      currentList.map((meal) =>
        meal.id === mealId
          ? { ...meal, items: meal.items.filter((entry) => entry.id !== item.id) }
          : meal,
      ),
    );
    setAnnouncement(`${item.name} removed.`);
  };

  const addCustom = () => {
    if (!custom.name.trim() || !Number(custom.calories)) {
      setAnnouncement("Add a name and calories first.");
      return;
    }
    addItem(current.id, {
      name: custom.name.trim(),
      calories: Number(custom.calories) || 0,
      protein: Number(custom.protein) || 0,
      carbs: Number(custom.carbs) || 0,
      fat: Number(custom.fat) || 0,
    });
    setCustom({ name: "", calories: "", protein: "", carbs: "", fat: "" });
    setAdding(false);
  };

  const reset = () => {
    setList(meals);
    setActiveMeal(meals[0]?.id ?? "");
    setQuery("");
    setAdding(false);
    setCustom({ name: "", calories: "", protein: "", carbs: "", fat: "" });
    setAnnouncement("Food log reset.");
  };

  const onTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    let next = -1;
    if (event.key === "ArrowRight") next = (index + 1) % list.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + list.length) % list.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = list.length - 1;
    if (next < 0) return;
    event.preventDefault();
    const meal = list[next];
    setActiveMeal(meal.id);
    tabRefs.current.get(meal.id)?.focus();
  };

  return (
    <div
      data-slot="nutrition-log"
      data-calories={totals.calories}
      data-remaining={remaining}
      data-protein={totals.protein}
      data-carbs={totals.carbs}
      data-fat={totals.fat}
      data-over={over}
      data-meal={activeMeal}
      data-items={list.reduce((sum, meal) => sum + meal.items.length, 0)}
      className={cn(
        "flex w-full max-w-3xl flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Apple className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            <p className="text-sm text-muted-foreground">
              {totals.calories} of {goals.calories} kcal · {list.reduce((sum, meal) => sum + meal.items.length, 0)} foods
            </p>
          </div>
        </div>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[10px] font-semibold",
            remaining >= 0
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "bg-rose-500/10 text-rose-700 dark:text-rose-300",
          )}
        >
          {remaining >= 0 ? `${remaining} kcal left` : `${Math.abs(remaining)} kcal over`}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-muted/20 p-2.5">
        <div className="relative grid size-24 place-items-center">
          <svg viewBox="0 0 100 100" className="size-24 -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="40" fill="none" strokeWidth="8" className="stroke-muted" />
            <motion.circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              className={remaining < 0 ? "stroke-rose-500" : "stroke-primary"}
              strokeDasharray={circumference}
              initial={reduce ? false : { strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: ringOffset }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 110, damping: 20 }}
            />
          </svg>
          <span className="absolute flex flex-col items-center">
            <span className="text-base font-semibold tabular-nums">{totals.calories}</span>
            <span className="text-[8px] text-muted-foreground">kcal</span>
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {[
            { label: "Protein", value: totals.protein, goal: goals.protein, icon: Drumstick, color: "bg-rose-500" },
            { label: "Carbs", value: totals.carbs, goal: goals.carbs, icon: Wheat, color: "bg-amber-500" },
            { label: "Fat", value: totals.fat, goal: goals.fat, icon: Droplet, color: "bg-sky-500" },
          ].map((macro) => {
            const Icon = macro.icon;
            const percent = Math.min(100, Math.round((macro.value / Math.max(1, macro.goal)) * 100));
            const macroOver = macro.value > macro.goal;
            return (
              <div key={macro.label} className="flex flex-col gap-0.5">
                <div className="flex items-center justify-between gap-2 text-[9px]">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Icon className="size-2.5" aria-hidden="true" />
                    {macro.label}
                  </span>
                  <span className={cn("tabular-nums", macroOver && "font-semibold text-rose-600 dark:text-rose-300")}>
                    {macro.value}g / {macro.goal}g
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className={cn("h-full rounded-full", macro.color)}
                    initial={reduce ? false : { width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {over ? (
        <div
          role="status"
          className="flex flex-wrap items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/[0.06] px-2.5 py-1.5 text-[9px] text-rose-800 dark:text-rose-200"
        >
          <Flame className="size-3 shrink-0" aria-hidden="true" />
          <span className="font-semibold">{Math.abs(remaining)} kcal over the daily goal</span>
          <span className="text-muted-foreground">Adjust a later meal to bring the day back in balance.</span>
        </div>
      ) : null}

      <div className="rounded-xl border bg-muted/20 px-2.5 py-1.5">
        <div className="flex items-center justify-between gap-2 text-[8px] font-semibold uppercase tracking-wide text-muted-foreground">
          <span>Meal distribution</span>
          <span className="tabular-nums normal-case">{totals.calories} kcal</span>
        </div>
        <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          {mealCalories.map((entry, index) => (
            <motion.span
              key={entry.meal.id}
              className={cn("block h-full", mealPalette[index % mealPalette.length])}
              initial={reduce ? false : { width: 0 }}
              animate={{
                width: totals.calories === 0 ? "0%" : `${(entry.calories / totals.calories) * 100}%`,
              }}
              transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
            />
          ))}
        </div>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {mealCalories.map((entry, index) => (
            <button
              key={entry.meal.id}
              type="button"
              onClick={() => setActiveMeal(entry.meal.id)}
              aria-pressed={activeMeal === entry.meal.id}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[8px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                activeMeal === entry.meal.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-background/60",
              )}
            >
              <span className={cn("size-1.5 rounded-full", mealPalette[index % mealPalette.length])} aria-hidden="true" />
              {entry.meal.label}
              <span className="tabular-nums opacity-70">{entry.calories}</span>
            </button>
          ))}
        </div>
      </div>

      <div role="tablist" aria-label="Meals" className="flex gap-1 overflow-x-auto rounded-xl border bg-muted/30 p-1">
        {list.map((meal, index) => {
          const active = activeMeal === meal.id;
          const mealCalories = meal.items.reduce((sum, item) => sum + item.calories, 0);
          return (
            <button
              key={meal.id}
              ref={(node) => {
                if (node) tabRefs.current.set(meal.id, node);
                else tabRefs.current.delete(meal.id);
              }}
              role="tab"
              id={`meal-tab-${meal.id}`}
              aria-selected={active}
              aria-controls={`meal-panel-${meal.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setActiveMeal(meal.id)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              className={cn(
                "relative flex flex-1 flex-col items-center rounded-lg px-2 py-1 text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active ? (
                <motion.span
                  layoutId="nutrition-tab"
                  className="absolute inset-0 rounded-lg bg-background shadow-sm"
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
                />
              ) : null}
              <span className="relative">{meal.label}</span>
              <span className="relative text-[8px] opacity-70">{mealCalories} kcal</span>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`meal-panel-${current?.id}`}
        aria-labelledby={`meal-tab-${current?.id}`}
        className="flex flex-col gap-2"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] text-muted-foreground">
            {current?.time} · {current?.items.length ?? 0} items
          </p>
          <button
            type="button"
            onClick={() => setAdding((value) => !value)}
            className="inline-flex items-center gap-1 rounded-md border bg-background px-1.5 py-0.5 text-[9px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus className="size-2.5" aria-hidden="true" />
            Add food
          </button>
        </div>

        <ul className="flex max-h-40 flex-col gap-1 overflow-y-auto">
          <AnimatePresence initial={false}>
            {current?.items.map((item) => (
              <motion.li
                key={item.id}
                layout={reduce ? false : true}
                initial={reduce ? false : { opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: 6 }}
                className="flex items-center gap-2 rounded-lg border bg-background px-2 py-1"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[10px] font-medium">{item.name}</span>
                  <span className="text-[8px] text-muted-foreground">
                    P {item.protein}g · C {item.carbs}g · F {item.fat}g
                  </span>
                </span>
                <span className="shrink-0 text-[10px] font-semibold tabular-nums">{item.calories} kcal</span>
                <button
                  type="button"
                  onClick={() => removeItem(current.id, item)}
                  aria-label={`Remove ${item.name}`}
                  className="rounded p-0.5 text-muted-foreground transition-colors hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-2.5" aria-hidden="true" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
          {current?.items.length === 0 ? (
            <li className="rounded-lg border border-dashed px-2 py-5 text-center text-[9px] text-muted-foreground">
              Nothing logged for this meal yet.
            </li>
          ) : null}
        </ul>

        <AnimatePresence initial={false}>
          {adding ? (
            <motion.div
              initial={reduce ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-1.5 rounded-xl border bg-muted/20 p-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2 top-1/2 size-3 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search common foods"
                    aria-label="Search foods"
                    className="w-full rounded-lg border bg-background py-1 pl-7 pr-2 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div className="flex flex-wrap gap-1">
                  {filteredPresets.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => addItem(current.id, preset)}
                      className="inline-flex items-center gap-1 rounded-full border bg-background px-1.5 py-0.5 text-[8px] font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Plus className="size-2" aria-hidden="true" />
                      {preset.name}
                      <span className="text-muted-foreground">{preset.calories}</span>
                    </button>
                  ))}
                  {filteredPresets.length === 0 ? (
                    <span className="text-[8px] text-muted-foreground">No preset matches.</span>
                  ) : null}
                </div>
                <div className="flex items-center gap-1 text-[8px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <UtensilsCrossed className="size-2.5" aria-hidden="true" />
                  Quick add
                </div>
                <div className="grid grid-cols-2 gap-1 sm:grid-cols-5">
                  <input
                    value={custom.name}
                    onChange={(event) => setCustom({ ...custom, name: event.target.value })}
                    placeholder="Food"
                    aria-label="Custom food name"
                    className="rounded border bg-background px-1.5 py-0.5 text-[9px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  {(
                    [
                      ["calories", "kcal"],
                      ["protein", "P"],
                      ["carbs", "C"],
                      ["fat", "F"],
                    ] as const
                  ).map(([key, label]) => (
                    <input
                      key={key}
                      type="number"
                      min={0}
                      value={custom[key]}
                      onChange={(event) => setCustom({ ...custom, [key]: event.target.value })}
                      placeholder={label}
                      aria-label={`${label} amount`}
                      className="rounded border bg-background px-1.5 py-0.5 text-[9px] tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  ))}
                </div>
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => setAdding(false)}
                    className="rounded px-1.5 py-0.5 text-[8px] font-medium text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={addCustom}
                    className="inline-flex items-center gap-1 rounded bg-primary px-1.5 py-0.5 text-[8px] font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Check className="size-2" aria-hidden="true" />
                    Add food
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <p className="flex items-center gap-1 text-[9px] text-muted-foreground">
          <Flame className="size-2.5" aria-hidden="true" />
          Goals: {goals.calories} kcal · {goals.protein}P / {goals.carbs}C / {goals.fat}F
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          Reset day
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default NutritionLog;
