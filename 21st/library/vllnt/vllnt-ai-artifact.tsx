"use client"

import * as React from "react"
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react"
import { Check, Copy, Download, Maximize2, Minimize2, Pencil } from "lucide-react"
import { cn } from "@/lib/utils"
import { mergeProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive"

// ---- inlined from src/lib/copy-text.ts ----
/**
 * Elements that cannot hold the copy field as a child, or that render no
 * HTML children at all.
 */
const CANNOT_HOLD_FIELD = "button,input,select,textarea,svg,svg *";

/**
 * Runs the legacy `copy` command on the current selection. `execCommand` is
 * deprecated, yet no other synchronous copy path works where the async
 * Clipboard API is missing. This function looks it up by name and holds the
 * single call to it.
 */
function runCopyCommand(): boolean {
  const execute: unknown = Reflect.get(document, "execCommand");
  if (typeof execute !== "function") return false;
  const copied: unknown = Reflect.apply(execute, document, ["copy"]);
  return copied === true;
}

function createCopyField(value: string): HTMLTextAreaElement {
  const field = document.createElement("textarea");
  field.value = value;
  field.readOnly = true;
  field.style.cssText =
    "font-size:16px;left:-9999px;opacity:0;position:fixed;top:0";
  return field;
}

/**
 * Picks the element that receives the copy field: the focused element, or
 * its nearest ancestor that can hold a child. Whatever focus trap or inert
 * page lets the focused element keep focus then also lets the field have it,
 * with no list of known dialogs or menus to maintain.
 */
function findHost(focused: Element | null): HTMLElement {
  const host = focused?.closest(`:not(${CANNOT_HOLD_FIELD})`);
  return host instanceof HTMLElement && document.body.contains(host)
    ? host
    : document.body;
}

function saveSelection(): Range[] {
  const selection = document.getSelection();
  if (!selection) return [];
  return Array.from({ length: selection.rangeCount }, (_, index) =>
    selection.getRangeAt(index),
  );
}

function restoreSelection(ranges: Range[]): void {
  const selection = document.getSelection();
  if (!selection) return;
  selection.removeAllRanges();
  ranges.forEach((range) => {
    selection.addRange(range);
  });
}

function copyWithTextarea(value: string): boolean {
  if (typeof document === "undefined") return false;
  const previous = document.activeElement;
  const refocus =
    previous instanceof HTMLElement && previous.matches(":focus-visible")
      ? previous
      : undefined;
  const selection = saveSelection();
  const field = createCopyField(value);
  findHost(previous).append(field);
  try {
    field.focus({ preventScroll: true });
    field.setSelectionRange(0, value.length);
    return runCopyCommand();
  } catch {
    return false;
  } finally {
    field.remove();
    restoreSelection(selection);
    refocus?.focus({ preventScroll: true });
  }
}

/**
 * Writes `value` to the clipboard and resolves to `true` on success.
 *
 * Uses the async Clipboard API, which browsers hide outside secure contexts
 * (https, localhost). When the API is absent (plain http, such as a Tailnet IP)
 * or `writeText` rejects, it falls back to a temporary off-screen textarea and
 * `document.execCommand("copy")`. The textarea mounts inside the focused
 * element, or next to it when that element is a form control: a modal focus
 * trap (dialog, alert dialog, menu) or an inert page would otherwise take the
 * selection back and leave the clipboard unchanged. The fallback gives back the
 * text the user had selected on the page. It also gives back focus when it
 * came from the keyboard (`:focus-visible`), but not focus a pointer click
 * gave: restoring that fires focus handlers late, and the tooltip of a
 * button the pointer already left would open and stay open. Resolves to
 * `false` when neither path works.
 *
 * Call it from a user gesture such as a click handler; browsers refuse
 * clipboard writes otherwise.
 *
 * @param value - The text to copy.
 * @returns Whether the text reached the clipboard.
 *
 * @example
 * ```ts
 * const ok = await copyText(apiKey)
 * ```
 */
export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return copyWithTextarea(value);
  }
}

// ---- inlined from reg/ai-artifact/vllnt-resolve-labels.ts ----
/**
 * Merges caller overrides over their defaults, one key at a time. A key the
 * caller sets to `undefined` (or `null`) keeps its default, where an object
 * spread would erase it, for example leaving an empty accessible name. Fits
 * any per-key defaults: labels, icons, or a look of class strings.
 *
 * @param defaults - Every key, with its default value.
 * @param labels - Optional overrides from the caller.
 * @returns The defaults with each set override applied.
 *
 * @example
 * ```ts
 * resolveLabels({ stop: "Stop" }, { stop: undefined }); // { stop: "Stop" }
 * ```
 *
 * @public
 */
export function resolveLabels<TLabels extends object>(
  defaults: NoInfer<Readonly<Required<TLabels>>>,
  labels?: TLabels,
): Required<TLabels> {
  const overrides = Object.entries(labels ?? {}).filter(
    ([, value]) => value !== undefined && value !== null,
  );
  return { ...defaults, ...Object.fromEntries(overrides) };
}

// ---- inlined from src/lib/cx.ts ----
/**
 * The class joiner. `cx` joins class names (strings, arrays,
 * `{ class: condition }` objects) without resolving Tailwind conflicts:
 * `cx("px-2", "px-4")` keeps both. Use it where nothing can conflict, or to stay
 * free of `tailwind-merge`; use `cn` to let a later class replace an earlier
 * one. This module imports nothing, so a component that joins its classes with
 * `cx` adds neither `tailwind-merge` nor the variant helpers to a bundle.
 */
export type ClassDictionary = object;
export type ClassArray = ClassValue[];
export type ClassValue =
  | bigint
  | boolean
  | ClassArray
  | ClassDictionary
  | null
  | number
  | string
  | undefined;

const append = (left: string, right: string): string =>
  left ? `${left} ${right}` : right;

function isClassArray(value: ClassValue): value is ClassArray {
  return Array.isArray(value);
}

function joinClassValue(value: ClassValue): string {
  if (typeof value === "string" || typeof value === "number") return `${value}`;
  if (typeof value !== "object" || value === null) return "";
  if (isClassArray(value)) {
    return value
      .map((item) => (item ? joinClassValue(item) : ""))
      .filter((part) => part !== "")
      .reduce(append, "");
  }
  return Object.keys(value)
    .filter((key) => Reflect.get(value, key))
    .reduce(append, "");
}

/**
 * Joins class names like `clsx` 2.1.1, which the package no longer depends on:
 * strings and numbers as they are, arrays flattened, object keys kept when
 * their value is truthy, everything else dropped. An object contributes its own
 * enumerable keys; `clsx` also reads inherited ones. `variants.test.ts`
 * compares the output with the real package.
 *
 * @example
 * ```ts
 * cx("a", ["b", { c: true, d: false }], null); // "a b c"
 * ```
 */
export function cx(...inputs: ClassValue[]): string {
  return joinClassValue(inputs);
}

// ---- inlined from src/lib/variants.ts ----
/*
 * `ConfigSchema`, `StringToBoolean`, `ConfigVariants` and `ConfigVariantsMulti`
 * mirror the types of class-variance-authority 0.7.1 (Apache-2.0, Copyright
 * 2022 Joe Bell). The licence text is in `THIRD_PARTY_NOTICES.md` at the
 * package root.
 */

export type ClassProperty =
  | { class: ClassValue; className?: never }
  | { class?: never; className: ClassValue }
  | { class?: never; className?: never };

type ConfigSchema = Record<string, Record<string, ClassValue>>;

type StringToBoolean<TValue> = TValue extends "false" | "true"
  ? boolean
  : TValue;

type ConfigVariants<TSchema extends ConfigSchema> = {
  [Variant in keyof TSchema]?:
    | null
    | StringToBoolean<keyof TSchema[Variant]>
    | undefined;
};

type ConfigVariantsMulti<TSchema extends ConfigSchema> = {
  [Variant in keyof TSchema]?:
    | StringToBoolean<keyof TSchema[Variant]>
    | StringToBoolean<keyof TSchema[Variant]>[]
    | undefined;
};

type Config<TSchema> = TSchema extends ConfigSchema
  ? {
      compoundVariants?: ((
        | ConfigVariants<TSchema>
        | ConfigVariantsMulti<TSchema>
      ) &
        ClassProperty)[];
      defaultVariants?: ConfigVariants<TSchema>;
      variants?: TSchema;
    }
  : never;

type Props<TSchema> = TSchema extends ConfigSchema
  ? ClassProperty & ConfigVariants<TSchema>
  : ClassProperty;

/** The variant props of a `cva` function, without `class` and `className`. */
export type VariantProps<TComponent extends (props: never) => unknown> = Omit<
  Exclude<Parameters<TComponent>[0], undefined>,
  "class" | "className"
>;

type LooseProps = { class?: ClassValue; className?: ClassValue } & Record<
  string,
  unknown
>;

type LooseConfig = {
  compoundVariants?: LooseProps[];
  defaultVariants?: Record<string, unknown>;
  variants?: ConfigSchema;
};

/** `true`, `false` and `0` select the variants named "true", "false" and "0". */
function toKey(value: unknown): unknown {
  if (typeof value === "boolean") return `${value}`;
  return value === 0 ? "0" : value;
}

function selectedClasses(
  { defaultVariants, variants = {} }: LooseConfig,
  props: LooseProps | undefined,
): ClassValue[] {
  return Object.keys(variants).map((name) => {
    const value = props?.[name];
    if (value === null) return;
    const key = toKey(value) || toKey(defaultVariants?.[name]);
    return variants[name]?.[String(key)];
  });
}

function compoundClasses(
  { compoundVariants, defaultVariants }: LooseConfig,
  props: LooseProps | undefined,
): ClassValue[] | undefined {
  const given = Object.entries(props ?? {}).filter(
    ([, value]) => value !== undefined,
  );
  const resolved = { ...defaultVariants, ...Object.fromEntries(given) };
  return compoundVariants?.flatMap(
    ({ class: classValue, className: classNameValue, ...options }) =>
      Object.entries(options).every(([name, expected]) =>
        Array.isArray(expected)
          ? expected.includes(resolved[name])
          : resolved[name] === expected,
      )
        ? [classValue, classNameValue]
        : [],
  );
}

/**
 * Builds a function that turns variant props into a class string, like
 * `class-variance-authority` 0.7.1, which the package no longer depends on: the
 * base classes, the class of each selected variant (the default one for an
 * `undefined` prop, none for `null`), the classes of every matching compound
 * variant, then the `class` and `className` props. `variants.test.ts` compares
 * the output with the real package, and the types mirror theirs so the variant
 * props inferred from a config stay the same.
 *
 * @example
 * ```ts
 * const button = cva("rounded", {
 *   variants: { size: { sm: "h-8", lg: "h-10" } },
 *   defaultVariants: { size: "sm" },
 * });
 * button({ size: "lg" }); // "rounded h-10"
 * ```
 */
export function cva<TSchema>(
  base?: ClassValue,
  config?: Config<TSchema>,
): (props?: Props<TSchema>) => string;
export function cva(
  base?: ClassValue,
  config?: LooseConfig,
): (props?: LooseProps) => string {
  return (props) =>
    config?.variants === undefined
      ? cx(base, props?.class, props?.className)
      : cx(
          base,
          selectedClasses(config, props),
          compoundClasses(config, props),
          props?.class,
          props?.className,
        );
}

// ---- inlined from src/lib/status-dot.ts ----
/**
 * Tones that colour a status dot. The chip around the dot stays neutral and
 * its label stays foreground.
 */
export const STATUS_TONES = [
  "danger",
  "info",
  "neutral",
  "primary",
  "success",
  "warning",
] as const;

/** One of {@link STATUS_TONES}. */
export type StatusTone = (typeof STATUS_TONES)[number];

const STATUS_TONE_SET: ReadonlySet<unknown> = new Set(STATUS_TONES);

/** Narrow a value to a {@link StatusTone}. */
export function isStatusTone(value: unknown): value is StatusTone {
  return STATUS_TONE_SET.has(value);
}

/**
 * Classes for a 6px status dot. The dot draws with `currentColor`, so a tone
 * sets the colour on the dot and leaves the label alone. Without a tone the
 * dot follows the label colour.
 */
export const statusDotVariants = /* @__PURE__ */ cva(
  "size-1.5 shrink-0 rounded-full bg-current",
  {
    variants: {
      tone: {
        danger: "text-destructive",
        info: "text-info",
        neutral: "text-muted-foreground",
        primary: "text-primary",
        success: "text-success",
        warning: "text-warning",
      },
    },
  },
);

// ---- inlined from src/components/atoms/badge/badge.recipe.ts ----
/**
 * Badge's style recipe: every class Badge draws, as plain data any web renderer
 * can read. It imports nothing, so a renderer that is not React (Web
 * Components, Vue, Svelte, Solid) uses the same classes and cannot drift.
 *
 * A recipe has the shape of a `cva` config plus its base classes:
 *
 * - `base`: classes on every instance.
 * - `variants`: for each prop, the classes of each value. A value with no
 *   classes of its own (`""`) still lists the prop's allowed values.
 * - `compoundVariants`: classes added when every listed prop matches.
 * - `defaultVariants`: the value used when a prop is not given.
 *
 * Resolve it with `cva(recipe.base, recipe)` from `lib/variants` (no React, no
 * dependencies) or with `class-variance-authority`, which gives the same
 * output, then merge the result with the package's `cn` (`lib/utils`,
 * tailwind-merge). The merge is part of the recipe's meaning: it lets a later
 * class replace an earlier one, so a surface `tone` replaces the `variant`
 * surface. With `variant: "secondary"` and `tone: "danger-tint"`, `cva` returns
 * both `bg-secondary` and `bg-destructive/10`, and `cn` drops the secondary
 * classes.
 *
 * Badge adds one rule outside the recipe: a status tone (`neutral`, `primary`,
 * `info`, `success`, `warning`, `danger`) with no `variant` uses the
 * `secondary` surface. A badge is a static surface, so no class here responds
 * to hover (`badge.test.tsx` checks every variant and tone).
 */

const filledDestructive =
  "border-transparent bg-destructive text-destructive-foreground";
const filledPrimary = "border-transparent bg-primary text-primary-foreground";

export const badgeRecipe = {
  base: "inline-flex items-center rounded-full border font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  compoundVariants: [
    { class: filledDestructive, tone: "danger-solid" } as const,
    {
      class: "border-destructive/30 bg-destructive/10 text-foreground",
      tone: "danger-tint",
    } as const,
    { class: filledPrimary, tone: "solid" } as const,
    { border: "none", class: "border-transparent" } as const,
    { border: "strong", class: "border-foreground" } as const,
  ],
  defaultVariants: {
    dot: false,
    size: "default",
    variant: "default",
  } as const,
  variants: {
    border: {
      none: "",
      strong: "",
    },
    dot: {
      false: "",
      true: "gap-1.5",
    },
    size: {
      default: "px-2.5 py-0.5 text-xs",
      header: "px-3 py-1 text-sm",
      inline: "px-1.5 py-0 text-[10px] leading-4",
      sm: "px-2 py-0 text-[11px] leading-[1.125rem]",
    },
    tone: {
      danger: "",
      "danger-solid": "",
      "danger-tint": "",
      info: "",
      neutral: "",
      primary: "",
      solid: "",
      success: "",
      warning: "",
    },
    variant: {
      default: filledPrimary,
      destructive: filledDestructive,
      outline: "text-foreground",
      secondary: "border-transparent bg-secondary text-secondary-foreground",
      soft: "border-transparent bg-muted text-foreground",
    },
  },
};

// ---- inlined from src/components/atoms/badge/badge.tsx ----
const badgeVariants = /* @__PURE__ */ cva(badgeRecipe.base, badgeRecipe);

type BadgeStyle = VariantProps<typeof badgeVariants>;

/**
 * Props for {@link Badge}.
 *
 * `variant`, `tone`, `size` and `border` are the Penpot library axes `Variant`,
 * `Tone`, `Size` and `Border`, with the same values. A Penpot Badge instance
 * maps to these props one to one. `dot` shows the Penpot `Dot` layer.
 *
 * @public
 */
export type BadgeProps = {
  /**
   * Border weight. Omit it to keep the border the `variant` draws (a hairline
   * on `outline`, none on the filled variants). `"none"` removes the border;
   * `"strong"` draws a full-contrast 1px border.
   */
  border?: BadgeStyle["border"];
  /**
   * Show a leading status dot. The dot is decorative (`aria-hidden`), so the
   * label has to say the status in words: colour never carries it alone.
   * The dot takes its colour from `tone`. Without a `tone` it follows the
   * label colour.
   */
  dot?: boolean;
  /**
   * Chip size: `"default"` (12px label), `"header"` (14px, for page headers),
   * `"inline"` (10px, sits in running text without growing the line) or
   * `"sm"` (11px, for dense lists and tables).
   */
  size?: BadgeStyle["size"];
  /**
   * Meaning of the chip, matching the Penpot `Tone` axis.
   *
   * - `"neutral"`, `"primary"`, `"info"`, `"success"`, `"warning"` and
   *   `"danger"` put the colour on the dot. The label stays foreground and the
   *   surface stays neutral. When `variant` is not set, these tones use the
   *   `"secondary"` surface.
   * - `"solid"`, `"danger-solid"` and `"danger-tint"` set their own surface
   *   (filled primary, filled destructive, tinted destructive) and override
   *   `variant`. `"danger-tint"` is the single tinted surface; use it when a
   *   failure has to stand out from a row of neutral chips. Its label stays
   *   foreground (status colour never goes on words); the tint, the border and
   *   the dot carry the colour.
   *
   * Omit `tone` to get the plain `variant` look.
   */
  tone?: BadgeStyle["tone"];
  /**
   * Surface of the chip: `"default"` (filled primary), `"secondary"`,
   * `"soft"` (muted) or `"outline"`.
   *
   * `"destructive"` still works, but new code should use
   * `tone="danger-solid"`, or `tone="danger"` with a dot for a calmer chip.
   */
  variant?: BadgeStyle["variant"];
} & React.HTMLAttributes<HTMLSpanElement>;

/**
 * Small status label.
 *
 * For a status chip, set a `tone` and a `dot`: the dot carries the status
 * colour and the label stays foreground on a neutral surface.
 *
 * @example
 * ```tsx
 * <Badge dot tone="success">Active</Badge>
 * <Badge dot size="sm" tone="warning" variant="outline">Past due</Badge>
 * ```
 *
 * @public
 */
function Badge({
  border,
  children,
  className,
  dot = false,
  ref,
  size,
  tone,
  variant,
  ...props
}: BadgeProps & { ref?: React.Ref<HTMLSpanElement> }): React.ReactElement {
  const statusTone = isStatusTone(tone) ? tone : undefined;
  const surface = variant ?? (statusTone ? "secondary" : "default");
  const dotTone = tone === "danger-tint" ? "danger" : statusTone;
  return (
    <span
      className={cn(
        badgeVariants({ border, dot, size, tone, variant: surface }),
        className,
      )}
      ref={ref}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className={statusDotVariants({ tone: dotTone })}
          data-badge-dot=""
        />
      ) : null}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };

// ---- inlined from src/lib/focus-ring.ts ----
/**
 * The keyboard focus ring every interactive element shows (DESIGN.md, Focus
 * rings visible; SPATIAL.md §4.2): the `--ring` colour, 2 px wide, 2 px from
 * the element, drawn on keyboard focus and not on a click. The offset gap
 * takes the page background, so it does not show as a white halo in dark mode.
 *
 * The ring draws 4 px outside the element, so an ancestor that clips its
 * overflow needs at least 4 px of room around the element.
 */
export const FOCUS_RING =
  "ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/** Keep the indicator visible when a scrolling container clips its bounds. */
export const FOCUS_RING_INSET = `focus-visible:ring-inset ${FOCUS_RING}`;

// ---- inlined from src/lib/hit-area.ts ----
/**
 * Classes that grow a small control's pointer target to at least 24 x 24 CSS
 * pixels (WCAG 2.5.8) without moving anything: a transparent `::after` box,
 * centred on the control, is never smaller than 24 px and never smaller than
 * the control. Put them on a control that is under 24 px and does not clip its
 * overflow. A control that is already positioned keeps its own position.
 */
export const HIT_AREA_24 =
  "relative after:absolute after:left-1/2 after:top-1/2 after:size-full after:min-h-6 after:min-w-6 after:-translate-x-1/2 after:-translate-y-1/2";

/**
 * The same box for a wrapper whose `[role=radio]` child is the clickable
 * control, laid over the wrapper. The box has to belong to that child: a box on
 * the wrapper would sit above the child and take its clicks and hovers.
 */
export const HIT_AREA_24_RADIO_CHILD =
  "[&>[role=radio]]:after:absolute [&>[role=radio]]:after:left-1/2 [&>[role=radio]]:after:top-1/2 [&>[role=radio]]:after:size-full [&>[role=radio]]:after:min-h-6 [&>[role=radio]]:after:min-w-6 [&>[role=radio]]:after:-translate-x-1/2 [&>[role=radio]]:after:-translate-y-1/2";

/**
 * The same box, sized by the input mode: never smaller than `--target-min`,
 * which the theme sets from `data-input` on the root (24 px for a pointer,
 * 44 px for touch, also a coarse pointer with no known attribute, and 60 px
 * for spatial), and 24 px if the variable is unset. Use it on a control with room
 * around it; controls packed closer than a touch target sit inside
 * {@link HIT_AREA_DENSE} or use {@link HIT_AREA_24}, so a grown box never
 * takes presses from a neighbour.
 *
 * @example
 * <button className={cn(HIT_AREA, "size-9")} />
 */
export const HIT_AREA = "relative ui-hit-area";

/**
 * Keeps every {@link HIT_AREA} inside an element at the pointer size (24 px)
 * in every input mode, for controls packed closer than a touch target: a
 * month of days, a toggle group, a toolbar, a button group. It sets
 * `--target-min` on the element; nothing visible changes.
 *
 * @example
 * <div className={cn(HIT_AREA_DENSE, "flex gap-1")}>{iconButtons}</div>
 */
export const HIT_AREA_DENSE =
  "[--target-min:var(--size-target-pointer,1.5rem)]";

/**
 * A transparent `::after` over the control's own box, for controls already at
 * least `--target-min` in both directions (they grow their visible box with
 * the input mode): it covers rounded corners, so a press anywhere in the
 * bounding box lands on the control. Layout places it, not a transform, so
 * it snaps to whole pixels like the box and never takes a neighbour's edge,
 * as {@link HIT_AREA} could between controls that sit edge to edge.
 *
 * @example
 * <button className={cn(HIT_AREA_SELF, "min-h-[var(--target-min)] rounded-md")} />
 */
export const HIT_AREA_SELF = "relative after:absolute after:inset-0";

// ---- inlined from src/lib/named.ts ----
/**
 * Gives a component its `displayName` and, for a compound component, its
 * statics. Put the `@__PURE__` annotation comment right before the call, as in
 * `const Card = <annotation> named("Card", (props) => <div />)`.
 *
 * The annotation lets a bundler drop `Card` when nothing imports it. A bare
 * `Card.displayName = "Card"` statement does the opposite: it keeps `Card` and
 * everything it uses in every bundle that loads the module.
 *
 * Every argument has to be something webpack counts as pure: a literal, an
 * identifier or a function. An object literal is not, and one in the call makes
 * webpack ignore the annotation, so the statics come as a function.
 *
 * @param displayName - The name React DevTools, tests and slot lookups read.
 * @param component - The component, which this call changes in place.
 * @param statics - Returns the compound parts to hang on the component, as in
 *   `() => ({ List: TabsList })` for `Tabs.List`.
 * @returns the same component, typed with its `displayName` and statics.
 */
export function named<TComponent extends object>(
  displayName: string,
  component: TComponent,
): TComponent & { displayName: string };
export function named<TComponent extends object, TStatics extends object>(
  displayName: string,
  component: TComponent,
  statics: () => TStatics,
): TComponent & TStatics & { displayName: string };
export function named(
  displayName: string,
  component: object,
  statics?: () => object,
): object {
  return Object.assign(component, statics?.(), { displayName });
}

// ---- inlined from src/lib/web-platform.ts ----
/**
 * Stand-ins for the browser APIs ui-sdk reads on a popup, for environments
 * that lack them, like jsdom. Each stand-in goes on the one element that lacks
 * the API, so no global changes and a real browser pays one type check.
 */

type StandInAnimation = {
  cancel: () => void;
  finished: Promise<void>;
  onfinish?: () => void;
};

/** An animation that has already finished: what a missing `animate` stands in for. */
function finishedAnimation(): StandInAnimation {
  const animation: StandInAnimation = {
    cancel: () => {
      animation.onfinish = undefined;
    },
    finished: Promise.resolve(),
  };
  queueMicrotask(() => animation.onfinish?.());
  return animation;
}

/** An inline `display` the stand-in replaced: its value and its priority. */
type InlineDisplay = { priority: string; value: string };

/** The inline `display` the stand-in writes to show an open popup. */
const SHOWN_DISPLAY = "block";

/**
 * Puts back the inline `display` the stand-in replaced, or removes the property
 * when the element had none. A render can write its own `display` while the
 * stand-in shows the popup (React sets the value it has now and not the one the
 * stand-in saved), so this restores when the element still holds the stand-in's
 * own `block` and leaves any other value, which is the render's.
 */
function restoreDisplay(element: HTMLElement, replaced: InlineDisplay): void {
  const current = element.style;
  if (
    current.getPropertyValue("display") !== SHOWN_DISPLAY ||
    current.getPropertyPriority("display") !== ""
  ) {
    return;
  }
  if (replaced.value === "") {
    element.style.removeProperty("display");
  } else {
    element.style.setProperty("display", replaced.value, replaced.priority);
  }
}

/** Whether an open popup (it has the attribute and lacks `hidden`) stays hidden by the environment's own rule. */
function hiddenWhileOpen(element: HTMLElement): boolean {
  return (
    element.hasAttribute("popover") &&
    !element.hidden &&
    getComputedStyle(element).display === "none"
  );
}

/**
 * Without the Popover API the browser's own rule never shows an open popup:
 * jsdom hides every `[popover]`. This shows the element while it stays open and
 * nothing else shows it. ui-sdk can add the attribute after React hands over
 * the ref, so the stand-in watches every element and writes a `display` on one
 * that has the attribute. Releasing puts back the inline `display` the stand-in
 * replaced, with its priority, or removes the property when the element had
 * none. A `display` that a render writes while the stand-in shows the popup
 * stays.
 *
 * @returns A function that stops watching and gives back the `display` it replaced.
 */
function showWhileOpen(element: HTMLElement): () => void {
  let replaced: InlineDisplay | undefined;
  const release = (): void => {
    if (replaced) {
      restoreDisplay(element, replaced);
      replaced = undefined;
    }
  };
  const sync = (): void => {
    release();
    if (hiddenWhileOpen(element)) {
      replaced = {
        priority: element.style.getPropertyPriority("display"),
        value: element.style.getPropertyValue("display"),
      };
      element.style.setProperty("display", SHOWN_DISPLAY);
    }
  };
  sync();
  const observer = new MutationObserver(sync);
  observer.observe(element, { attributeFilter: ["hidden", "popover"] });

  return () => {
    observer.disconnect();
    release();
  };
}

/**
 * Gives an element the Web Animations entry points ui-sdk reads when it opens
 * or closes a panel, if the environment has none. For a panel that is not a
 * popup, like an accordion's. Safe to call on every render.
 *
 * @param element - The element a part rendered, or `null` on unmount.
 */
export function guardAnimations(element: HTMLElement | null): void {
  if (!element) {
    return;
  }
  if (typeof element.getAnimations !== "function") {
    Object.defineProperty(element, "getAnimations", {
      configurable: true,
      value: () => [],
    });
  }
  if (typeof element.animate !== "function") {
    Object.defineProperty(element, "animate", {
      configurable: true,
      value: finishedAnimation,
      writable: true,
    });
  }
}

/**
 * Gives an element the Web Animations entry points ui-sdk reads, when the
 * environment has none, and a popup (an element that has the `popover`
 * attribute, now or later) the visibility ui-sdk relies on. Any other element,
 * a trigger for one, keeps its own `display`. Use it as a ref: React calls the
 * returned function when the element unmounts.
 *
 * @param element - The element a part rendered, or `null` on unmount.
 * @returns A function that stops what the call started, if it started anything.
 */
export function guardElement(
  element: HTMLElement | null,
): (() => void) | undefined {
  if (!element) {
    return undefined;
  }
  guardAnimations(element);
  return typeof element.showPopover === "function"
    ? undefined
    : showWhileOpen(element);
}

// ---- inlined from src/lib/ui-sdk.tsx ----
/** Radix's `asChild`: render the single child as the part's element. */
type AsChildProps = { asChild?: boolean };

/** A ui-sdk part's props with a plain string `className`, as Radix had. */
type NarrowPartProps<Props> = Omit<
  Props,
  "children" | "className" | "render"
> & {
  children?: React.ReactNode;
  className?: string;
};

/**
 * The HTML button props ui-sdk's trigger parts leave out and Radix's triggers
 * took: `onChange` hears a change inside an `asChild` child, `value` is the
 * button's attribute, and React ignores `defaultValue` on a button.
 */
type ButtonValueProps = Pick<
  React.ComponentPropsWithoutRef<"button">,
  "defaultValue" | "onChange" | "value"
>;

type DataAttributes = Record<
  `aria-${string}` | `data-${string}`,
  string | undefined
>;

type SlotProps = React.HTMLAttributes<HTMLElement> & {
  children?: React.ReactNode;
  ref?: React.Ref<HTMLElement>;
};

/**
 * Renders its single child element with the slot's props merged in: the
 * `asChild` pattern. The child's props win; class names, styles and refs
 * combine, and the child's event handler runs before the slot's.
 */
function Slot({ children, ref, ...props }: SlotProps) {
  if (!React.isValidElement<Record<string, unknown>>(children)) {
    return null;
  }

  return React.cloneElement(
    children,
    mergeProps(props, ref ? { ref } : {}, children.props),
  );
}
Slot.displayName = "Slot";

/**
 * Maps the `asChild` prop onto a ui-sdk part: with `asChild`, the single child
 * element becomes the part's `render` element and takes the part's props.
 */
function asChildProps<Children>({
  asChild,
  children,
}: {
  asChild?: boolean;
  children?: Children;
}): {
  children?: Children;
  render?: React.ReactElement<Record<string, unknown>>;
} {
  return asChild && React.isValidElement<Record<string, unknown>>(children)
    ? { render: children }
    : { children };
}

/**
 * A `render` function that adds the data attributes a part's state maps to,
 * such as the `data-state` values Radix emitted, so selectors written against
 * them keep matching. `render` is the caller's own element or function, if any.
 * The element also gets the browser APIs ui-sdk reads when its environment
 * lacks them, like jsdom (see `guardElement`). The result always takes the
 * function form of a `RenderProp`, so a caller can call it.
 */
function withDataAttributes<State>(
  tag: string,
  attributes: (state: State) => DataAttributes,
  render?: RenderProp<State>,
): Extract<RenderProp<State>, (...parameters: never[]) => unknown> {
  return (props, state) =>
    renderElement(
      tag,
      {
        ...props,
        ...attributes(state),
        ref: mergeProps({ ref: props.ref }, { ref: guardElement }).ref,
      },
      render,
      state,
    );
}

/**
 * Runs a Radix-style auto-focus handler with a cancelable event dispatched on
 * the content, as Radix's focus scope did, so `event.currentTarget` is the
 * content element. Returns whether the handler called `preventDefault()`.
 */
function autoFocusEvent(
  handler: ((event: Event) => void) | undefined,
  content: HTMLElement | null,
) {
  const event = new Event("vllnt.autoFocus", { cancelable: true });
  if (!handler) {
    return false;
  }
  if (!content) {
    handler(event);
    return event.defaultPrevented;
  }
  content.addEventListener(event.type, handler, { once: true });
  content.dispatchEvent(event);
  return event.defaultPrevented;
}

function activeHTMLElement(): HTMLElement | undefined {
  const active = document.activeElement;
  return active instanceof HTMLElement ? active : undefined;
}

const TABBABLE =
  'input:not([type="hidden"]), select, textarea, button, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/**
 * The `initialFocus` of a dialog-like popup, matching Radix's focus scope:
 * focus stays put when already inside the content, otherwise the first
 * tabbable element that isn't a link takes it, and an input's text is
 * selected. `onOpenAutoFocus` gets a cancelable event first; calling
 * `preventDefault()` keeps focus where the handler put it. `getTarget` names
 * the element that takes focus instead, as the alert dialog's cancel button
 * does; the event still goes to the content.
 */
function openAutoFocus(
  getContent: () => HTMLElement | null,
  onOpenAutoFocus?: (event: Event) => void,
  getTarget?: () => HTMLElement | null | undefined,
): () => HTMLElement | undefined {
  return () => {
    const content = getContent();
    if (autoFocusEvent(onOpenAutoFocus, content)) {
      return activeHTMLElement();
    }
    const preferred = getTarget?.();
    if (preferred) {
      return preferred;
    }
    const active = activeHTMLElement();
    if (!content || (active && content.contains(active))) {
      return active;
    }
    const target = [...content.querySelectorAll<HTMLElement>(TABBABLE)].find(
      (element) =>
        element.tabIndex >= 0 &&
        !element.matches(":disabled") &&
        element.getClientRects().length > 0,
    );
    if (target instanceof HTMLInputElement) {
      queueMicrotask(() => {
        target.select();
      });
    }
    return target ?? content;
  };
}

/**
 * Adapts a Radix-style `onCloseAutoFocus` handler to a ui-sdk `finalFocus`
 * function. The handler gets a cancelable event; when it calls
 * `preventDefault()`, focus stays where the handler put it instead of
 * returning to the trigger.
 */
function closeAutoFocus(
  onCloseAutoFocus: ((event: Event) => void) | undefined,
  getContent?: () => HTMLElement | null,
): (() => HTMLElement | undefined) | undefined {
  if (!onCloseAutoFocus) {
    return undefined;
  }

  return () =>
    autoFocusEvent(onCloseAutoFocus, getContent?.() ?? null)
      ? activeHTMLElement()
      : undefined;
}

function assignRef<T>(ref: React.Ref<T> | undefined, element: null | T) {
  if (typeof ref === "function") {
    ref(element);
  } else if (ref) {
    ref.current = element;
  }
}

/**
 * Keeps the element a part renders in a ref, for callbacks that read it when
 * they run (an `initialFocus` function), and still passes it to the caller's
 * `ref`. It never re-renders, so prefer it to `useElementRef` unless an effect
 * or the render itself must react to the element.
 */
function useLazyElementRef<T>(
  ref?: React.Ref<T>,
): readonly [React.RefObject<null | T>, React.RefCallback<T>] {
  const element = React.useRef<null | T>(null);
  const callback = React.useCallback(
    (node: null | T) => {
      element.current = node;
      assignRef(ref, node);
    },
    [ref],
  );
  return [element, callback] as const;
}

/**
 * Tracks the element a part renders, for wrappers that need it (focus,
 * anchoring), and still passes it to the caller's `ref`. It re-renders once
 * the element mounts, so an effect can react to it; for a callback that reads
 * the element later, use `useLazyElementRef`.
 */
function useElementRef<T>(
  ref: React.Ref<T> | undefined,
): readonly [null | T, React.RefCallback<T>] {
  const [element, setElement] = React.useState<null | T>(null);
  const callback = React.useCallback(
    (node: null | T) => {
      setElement(node);
      assignRef(ref, node);
    },
    [ref],
  );
  return [element, callback] as const;
}

/**
 * Tells React's `onChange` that a checkbox or radio input changed. React hears
 * such a change as a `click` and nothing else, and then it needs the value it
 * tracked to be stale. ui-sdk keeps that value fresh, so write the old state
 * back through the input, then the new one where React does not look.
 */
function relayChange(input: HTMLInputElement, bubbles: boolean) {
  const setChecked = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "checked",
  )?.set;
  if (!setChecked) {
    return;
  }
  const { checked } = input;
  input.checked = !checked;
  setChecked.call(input, checked);
  input.dispatchEvent(new Event("click", { bubbles }));
}

/** Elements a form control can label; ui-sdk handles a click on any other one itself. */
const LABELABLE = "button, input, meter, output, progress, select, textarea";

/**
 * The hidden form input of a control, its next sibling, or `null`. A labelable
 * control has one that ui-sdk leaves alone; ui-sdk toggles any other `asChild`
 * element on a click on the input, so a repeat there would toggle twice.
 */
function hiddenInput(control: Element | null): HTMLInputElement | null {
  const input = control?.matches(LABELABLE) ? control.nextElementSibling : null;
  return input instanceof HTMLInputElement ? input : null;
}

/** Whether a click on the input changes it: a radio that is already checked stays checked. */
function changesOnClick(input: HTMLInputElement): boolean {
  return input.type !== "radio" || !input.checked;
}

/**
 * Makes a change the user makes in a `Switch`, `Checkbox` or `RadioGroupItem`
 * inside a form reach `onChange` on a parent or the form, as it did with Radix.
 * ui-sdk fires a native `change` on the control's hidden form input, which
 * React's `onChange` does not hear for a checkbox or radio; this repeats it as
 * the `click` React does.
 *
 * Like Radix, it lets a parent hear one click per change, not two: the control
 * stops its own click from rising and the repeat rises in its place. A click on
 * a radio that is already checked changes nothing, so the parent hears none. If
 * the caller's `onClick` has stopped the click, the repeat for that click's
 * change stays down too; a change no click caused, such as an arrow key in a
 * radio group, rises as usual. Outside a form it repeats nothing and the click
 * rises as usual.
 *
 * Attach `setControl` as the `ref` and `handleClick` as the `onClick` of the
 * control, whose hidden input is its next sibling. Both pass the caller's `ref`
 * and `onClick` on.
 */
function useChangeRelay<T extends HTMLElement>(
  ref: React.Ref<T> | undefined,
  onClick: React.MouseEventHandler<T> | undefined,
): {
  handleClick: React.MouseEventHandler<T>;
  setControl: React.RefCallback<T>;
} {
  const stopped = React.useRef(false);
  const setControl = React.useCallback(
    (control: null | T) => {
      assignRef(ref, control);
      const input = hiddenInput(control);
      if (!input) {
        return () => {
          assignRef(ref, null);
        };
      }
      const relay = () => {
        const bubbles = !stopped.current;
        stopped.current = false;
        if (input.form !== null) {
          relayChange(input, bubbles);
        }
      };
      input.addEventListener("change", relay);
      return () => {
        input.removeEventListener("change", relay);
        assignRef(ref, null);
      };
    },
    [ref],
  );
  const handleClick = React.useCallback(
    (event: React.MouseEvent<T>) => {
      onClick?.(event);
      const input = hiddenInput(event.currentTarget);
      if (!input?.form) {
        return;
      }
      const callerStopped = event.isPropagationStopped();
      stopped.current = callerStopped && changesOnClick(input);
      if (!callerStopped) {
        event.stopPropagation();
      }
    },
    [onClick],
  );
  return { handleClick, setControl };
}

const openState = (state: { open: boolean }): DataAttributes => ({
  "data-state": state.open ? "open" : "closed",
});

const checkedState = (state: {
  checked: boolean;
  indeterminate?: boolean;
}): DataAttributes => ({
  "data-state": state.indeterminate
    ? "indeterminate"
    : state.checked
      ? "checked"
      : "unchecked",
});

export { activeHTMLElement, type AsChildProps, asChildProps, assignRef, autoFocusEvent, type ButtonValueProps, checkedState, closeAutoFocus, type DataAttributes, type NarrowPartProps, openAutoFocus, openState, Slot, useChangeRelay, useElementRef, useLazyElementRef, withDataAttributes };

// ---- inlined from src/components/atoms/button/button.tsx ----
const styledButtonVariants = /* @__PURE__ */ cva(
  [
    HIT_AREA,
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors",
    FOCUS_RING,
    "disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-10 px-4 py-2",
        icon: "size-10",
        "icon-lg": "size-11",
        lg: "h-11 rounded-md px-8",
        sm: "h-9 rounded-md px-3",
      },
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        outline:
          "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
      },
    },
  },
);

type ClassValueButton = Parameters<typeof cn>[number];

type StyledButtonOptions = NonNullable<
  Parameters<typeof styledButtonVariants>[0]
>;

/** {@link buttonVariants} options: the styled variants plus `"unstyled"`. */
type ButtonVariantOptions = {
  class?: ClassValueButton;
  className?: ClassValueButton;
  size?: StyledButtonOptions["size"];
  variant?: "unstyled" | StyledButtonOptions["variant"];
};

/**
 * Button classes. `variant: "unstyled"` adds none of its own: the result is
 * the caller's `className` (or `class`), merged with `cn`, and `size` has no
 * effect.
 */
const buttonVariants = (options: ButtonVariantOptions = {}): string => {
  // cva accepted `null` at runtime, outside its type; keep accepting it.
  const { class: classValue, className, size, variant } = options ?? {};
  return variant === "unstyled"
    ? cn(classValue, className)
    : styledButtonVariants({
        // cva flattens the array, so the string matches passing each value.
        className: [classValue, className],
        size,
        variant,
      });
};

export type ButtonProps = {
  asChild?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

const Button = /* @__PURE__ */ named(
  "Button",
  ({
    asChild = false,
    className,
    ref: reference,
    size,
    variant,
    ...props
  }: ButtonProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        // An unstyled button with no className renders no class attribute.
        className={
          cn(buttonVariants({ className, size, variant })) || undefined
        }
        ref={reference}
        {...props}
      />
    );
  },
);

export { Button, buttonVariants };

const COPIED_TIMEOUT_MS = 2000;

/**
 * Artifact rendering type for {@link AIArtifact}. Drives the visual badge
 * but consumers render the actual content inside {@link AIArtifactContent}.
 *
 * @public
 */
export type AIArtifactType =
  | "code"
  | "custom"
  | "diagram"
  | "document"
  | "html"
  | "image"
  | "table";

/**
 * Localizable strings.
 *
 * @public
 */
export type AIArtifactLabels = {
  /** Accessible name of the scrolling content region. Defaults to `"Artifact content"`. */
  content?: string;
  /** Aria-label after a successful copy. Defaults to `"Copied"`. */
  copied?: string;
  /** Aria-label for the copy control. Defaults to `"Copy"`. */
  copy?: string;
  /** Aria-label for the download control. Defaults to `"Download"`. */
  download?: string;
  /** Aria-label for the edit control. Defaults to `"Edit"`. */
  edit?: string;
  /** Aria-label for the fullscreen control when collapsed. Defaults to `"Enter fullscreen"`. */
  enterFullscreen?: string;
  /** Aria-label for the fullscreen control when expanded. Defaults to `"Exit fullscreen"`. */
  exitFullscreen?: string;
  /** Aria-label for the version list. Defaults to `"Versions"`. */
  versions?: string;
};

const DEFAULT_LABELS = {
  content: "Artifact content",
  copied: "Copied",
  copy: "Copy",
  download: "Download",
  edit: "Edit",
  enterFullscreen: "Enter fullscreen",
  exitFullscreen: "Exit fullscreen",
  versions: "Versions",
} as const satisfies Required<AIArtifactLabels>;

type AIArtifactContextValue = {
  copied: boolean;
  copy: () => Promise<boolean>;
  download: () => void;
  filename: string;
  fullscreen: boolean;
  hasOnEdit: boolean;
  labels: Required<AIArtifactLabels>;
  onEdit: () => void;
  toggleFullscreen: () => void;
  type: AIArtifactType;
  value: string;
};

const NO_OP = (): void => {
  return;
};

const DEFAULT_CONTEXT: AIArtifactContextValue = {
  copied: false,
  copy: async () => false,
  download: NO_OP,
  filename: "artifact.txt",
  fullscreen: false,
  hasOnEdit: false,
  labels: DEFAULT_LABELS,
  onEdit: NO_OP,
  toggleFullscreen: NO_OP,
  type: "code",
  value: "",
};

const AIArtifactContext =
  /* @__PURE__ */ createContext<AIArtifactContextValue>(DEFAULT_CONTEXT);

/**
 * Hook for reading the artifact's state from inside a custom child.
 *
 * @public
 */
export function useAIArtifact(): AIArtifactContextValue {
  return use(AIArtifactContext);
}

function pickExtension(type: AIArtifactType, language: string): string {
  if (language) return language;
  switch (type) {
    case "code":
      return "txt";
    case "custom":
      return "txt";
    case "diagram":
      return "mmd";
    case "document":
      return "md";
    case "html":
      return "html";
    case "image":
      return "png";
    case "table":
      return "csv";
  }
}

const SLUG_INVALID_CHARS = /[^\da-z]+/g;
const FIRST_NON_HYPHEN = /[^-]/;
// Anchored on a non-hyphen: each hyphen run gets one scan, so this stays linear.
const LAST_NON_HYPHEN = /[^-]-*$/;

/** Strips leading/trailing hyphens without a backtracking `-+$` regex. */
function trimHyphens(value: string): string {
  const start = value.search(FIRST_NON_HYPHEN);
  if (start === -1) return "";
  return value.slice(start, value.search(LAST_NON_HYPHEN) + 1);
}

type FilenameInput = {
  filename?: string;
  language: string;
  title: ReactNode;
  type: AIArtifactType;
};

function buildFilename({
  filename,
  language,
  title,
  type,
}: FilenameInput): string {
  if (filename) return filename;
  const base =
    typeof title === "string" && title.length > 0 ? title : "artifact";
  const slug = trimHyphens(
    base.toLowerCase().replaceAll(SLUG_INVALID_CHARS, "-"),
  );
  const safeBase = slug.length > 0 ? slug : "artifact";
  return `${safeBase}.${pickExtension(type, language)}`;
}

function downloadValueAsFile(value: string, filename: string): void {
  if (typeof document === "undefined") return;
  const blob = new Blob([value], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/**
 * Props for {@link AIArtifact}.
 *
 * @public
 */
export type AIArtifactProps = {
  /** Initial fullscreen state. */
  defaultFullscreen?: boolean;
  /** Override the auto-derived filename for downloads. */
  filename?: string;
  /** Localizable strings. */
  labels?: AIArtifactLabels;
  /** Optional language tag rendered next to the title (e.g. `tsx`). */
  language?: string;
  /** Fires when the user clicks the edit control. */
  onEdit?: () => void;
  /** Subtitle / sub-headline. */
  subtitle?: ReactNode;
  /** Primary title. */
  title?: ReactNode;
  /** Artifact type — drives the badge and default download extension. */
  type?: AIArtifactType;
  /** Raw text content used by the copy + download controls. */
  value?: string;
} & ComponentPropsWithoutRef<"section">;

type ArtifactHeaderProps = {
  language: string;
  subtitle?: ReactNode;
  title?: ReactNode;
  type: AIArtifactType;
};

function ArtifactHeader({
  language,
  subtitle,
  title,
  type,
}: ArtifactHeaderProps): ReactNode {
  if (!title && !subtitle && !language) return null;
  return (
    <header className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        {title ? (
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            {title}
          </h3>
        ) : null}
        <Badge variant="secondary">{language || type}</Badge>
      </div>
      {subtitle ? (
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      ) : null}
    </header>
  );
}

/**
 * Rendered output area for AI-generated content — code previews, documents,
 * diagrams, or any custom artifact. Composes {@link Badge} + {@link Button}.
 *
 * The compound family pairs a root context with action buttons and a
 * content slot:
 *
 * - {@link AIArtifactToolbar} — wraps the action row.
 * - {@link AIArtifactCopyButton} / {@link AIArtifactDownloadButton} —
 *   wired to `value` + `filename` automatically.
 * - {@link AIArtifactEditButton} — fires `onEdit`; hidden when no
 *   handler exists.
 * - {@link AIArtifactFullscreenButton} — toggles `data-fullscreen` on the
 *   root so consumers can drive the layout via CSS.
 * - {@link AIArtifactContent} — scrollable body slot for the actual
 *   payload (code block, MDX, mermaid output, iframe, etc.).
 * - {@link AIArtifactVersions} / {@link AIArtifactVersion} — version
 *   navigator at the bottom.
 *
 * @example
 * ```tsx
 * <AIArtifact
 *   type="code"
 *   title="UserProfile.tsx"
 *   language="tsx"
 *   value={generatedCode}
 *   onEdit={openEditor}
 * >
 *   <AIArtifactToolbar>
 *     <AIArtifactCopyButton />
 *     <AIArtifactEditButton />
 *     <AIArtifactDownloadButton />
 *     <AIArtifactFullscreenButton />
 *   </AIArtifactToolbar>
 *   <AIArtifactContent>
 *     <CodeBlock language="tsx">{generatedCode}</CodeBlock>
 *   </AIArtifactContent>
 * </AIArtifact>
 * ```
 *
 * @public
 */
type ControllerOptions = {
  defaultFullscreen: boolean;
  filename?: string;
  labels: Required<AIArtifactLabels>;
  language: string;
  onEdit?: () => void;
  title: ReactNode;
  type: AIArtifactType;
  value: string;
};

function useCopiedFlag(): { copied: boolean; flagCopied: () => void } {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      clearTimeout(timerRef.current);
    },
    [],
  );

  const flagCopied = useCallback(() => {
    setCopied(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setCopied(false);
    }, COPIED_TIMEOUT_MS);
  }, []);

  return { copied, flagCopied };
}

function useArtifactController(
  options: ControllerOptions,
): AIArtifactContextValue {
  const {
    defaultFullscreen,
    filename,
    labels,
    language,
    onEdit,
    title,
    type,
    value,
  } = options;
  const [fullscreen, setFullscreen] = useState(defaultFullscreen);
  const { copied, flagCopied } = useCopiedFlag();
  const resolvedFilename = useMemo(
    () => buildFilename({ filename, language, title, type }),
    [filename, language, title, type],
  );

  const copy = useCallback(async () => {
    const ok = await copyText(value);
    if (!ok) return false;
    flagCopied();
    return true;
  }, [flagCopied, value]);

  const download = useCallback(() => {
    downloadValueAsFile(value, resolvedFilename);
  }, [resolvedFilename, value]);

  const toggleFullscreen = useCallback(() => {
    setFullscreen((current) => !current);
  }, []);

  const triggerEdit = useCallback(() => {
    onEdit?.();
  }, [onEdit]);

  return useMemo<AIArtifactContextValue>(
    () => ({
      copied,
      copy,
      download,
      filename: resolvedFilename,
      fullscreen,
      hasOnEdit: onEdit !== undefined,
      labels,
      onEdit: triggerEdit,
      toggleFullscreen,
      type,
      value,
    }),
    [
      copied,
      copy,
      download,
      fullscreen,
      labels,
      onEdit,
      resolvedFilename,
      toggleFullscreen,
      triggerEdit,
      type,
      value,
    ],
  );
}

export const AIArtifact = /* @__PURE__ */ namedAiArtifact(
  "AIArtifact",
  ({ ref, ...props }: AIArtifactProps & { ref?: React.Ref<HTMLElement> }) => {
    const {
      children,
      className,
      defaultFullscreen = false,
      filename,
      labels,
      language = "",
      onEdit,
      subtitle,
      title,
      type = "code",
      value = "",
      ...rest
    } = props;
    const resolvedLabels = useMemo(
      () => resolveLabels(DEFAULT_LABELS, labels),
      [labels],
    );
    const contextValue = useArtifactController({
      defaultFullscreen,
      filename,
      labels: resolvedLabels,
      language,
      onEdit,
      title,
      type,
      value,
    });

    return (
      <AIArtifactContext.Provider value={contextValue}>
        <section
          aria-label={typeof title === "string" ? title : undefined}
          className={cn(
            "flex flex-col gap-3 rounded-2xl border bg-background p-4",
            className,
          )}
          data-fullscreen={contextValue.fullscreen ? "true" : "false"}
          data-type={type}
          ref={ref}
          {...rest}
        >
          <ArtifactHeader
            language={language}
            subtitle={subtitle}
            title={title}
            type={type}
          />
          {children}
        </section>
      </AIArtifactContext.Provider>
    );
  },
);

/**
 * Toolbar slot — wraps action buttons in a horizontal row.
 *
 * @public
 */
export const AIArtifactToolbar = /* @__PURE__ */ namedAiArtifact(
  "AIArtifactToolbar",
  ({
    className,
    ref,
    ...rest
  }: ComponentPropsWithoutRef<"div"> & { ref?: React.Ref<HTMLDivElement> }) => (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5 border-b border-border pb-2",
        className,
      )}
      ref={ref}
      role="toolbar"
      {...rest}
    />
  ),
);

type ToolbarButtonProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "children" | "type"
>;

/**
 * Copy-to-clipboard control for the artifact's `value`. Visually flips to
 * a check after a successful copy.
 *
 * @public
 */
export const AIArtifactCopyButton = /* @__PURE__ */ namedAiArtifact(
  "AIArtifactCopyButton",
  ({
    className,
    onClick,
    ref,
    ...rest
  }: ToolbarButtonProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    const { copied, copy, labels } = useAIArtifact();
    const handleCopyArtifact = useCallback(
      (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        void copy();
      },
      [copy, onClick],
    );
    return (
      <Button
        aria-label={copied ? labels.copied : labels.copy}
        className={cn("size-8", className)}
        onClick={handleCopyArtifact}
        ref={ref}
        size="icon"
        type="button"
        variant="ghost"
        {...rest}
      >
        {copied ? (
          <Check aria-hidden="true" className="size-4" />
        ) : (
          <Copy aria-hidden="true" className="size-4" />
        )}
      </Button>
    );
  },
);

/**
 * Edit control. Renders nothing when the artifact has no `onEdit`
 * handler so consumers do not have to conditionally hide it.
 *
 * @public
 */
export const AIArtifactEditButton = /* @__PURE__ */ namedAiArtifact(
  "AIArtifactEditButton",
  ({
    className,
    onClick,
    ref,
    ...rest
  }: ToolbarButtonProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    const { hasOnEdit, labels, onEdit } = useAIArtifact();
    const handleEditArtifact = useCallback(
      (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        onEdit();
      },
      [onClick, onEdit],
    );
    if (!hasOnEdit) return null;
    return (
      <Button
        aria-label={labels.edit}
        className={cn("size-8", className)}
        onClick={handleEditArtifact}
        ref={ref}
        size="icon"
        type="button"
        variant="ghost"
        {...rest}
      >
        <Pencil aria-hidden="true" className="size-4" />
      </Button>
    );
  },
);

/**
 * Download control — saves the artifact's `value` as a file with an
 * auto-derived (or overridden) filename.
 *
 * @public
 */
export const AIArtifactDownloadButton = /* @__PURE__ */ namedAiArtifact(
  "AIArtifactDownloadButton",
  ({
    className,
    onClick,
    ref,
    ...rest
  }: ToolbarButtonProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    const { download, labels } = useAIArtifact();
    const handleDownloadArtifact = useCallback(
      (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        download();
      },
      [download, onClick],
    );
    return (
      <Button
        aria-label={labels.download}
        className={cn("size-8", className)}
        onClick={handleDownloadArtifact}
        ref={ref}
        size="icon"
        type="button"
        variant="ghost"
        {...rest}
      >
        <Download aria-hidden="true" className="size-4" />
      </Button>
    );
  },
);

/**
 * Fullscreen toggle. Updates the root's `data-fullscreen` attribute so
 * consumers can drive layout changes via CSS or React state on
 * {@link useAIArtifact}.
 *
 * @public
 */
export const AIArtifactFullscreenButton = /* @__PURE__ */ namedAiArtifact(
  "AIArtifactFullscreenButton",
  ({
    className,
    onClick,
    ref,
    ...rest
  }: ToolbarButtonProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    const { fullscreen, labels, toggleFullscreen } = useAIArtifact();
    const handleToggleArtifactFullscreen = useCallback(
      (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        toggleFullscreen();
      },
      [onClick, toggleFullscreen],
    );
    return (
      <Button
        aria-label={fullscreen ? labels.exitFullscreen : labels.enterFullscreen}
        aria-pressed={fullscreen}
        className={cn("size-8", className)}
        onClick={handleToggleArtifactFullscreen}
        ref={ref}
        size="icon"
        type="button"
        variant="ghost"
        {...rest}
      >
        {fullscreen ? (
          <Minimize2 aria-hidden="true" className="size-4" />
        ) : (
          <Maximize2 aria-hidden="true" className="size-4" />
        )}
      </Button>
    );
  },
);

/**
 * Scrollable body slot. Render the actual payload here (code block,
 * markdown, mermaid output, sandboxed iframe, etc.).
 *
 * @public
 */
export const AIArtifactContent = /* @__PURE__ */ namedAiArtifact(
  "AIArtifactContent",
  ({
    className,
    ref,
    ...rest
  }: ComponentPropsWithoutRef<"div"> & { ref?: React.Ref<HTMLDivElement> }) => (
    <div
      aria-label={useAIArtifact().labels.content}
      className={cn(
        "min-h-[6rem] overflow-auto rounded-lg border border-border bg-muted/20 p-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      ref={ref}
      role="region"
      tabIndex={0}
      {...rest}
    />
  ),
);

/**
 * Version navigator container.
 *
 * @public
 */
export const AIArtifactVersions = /* @__PURE__ */ namedAiArtifact(
  "AIArtifactVersions",
  ({
    children,
    className,
    ref,
    ...rest
  }: ComponentPropsWithoutRef<"nav"> & { ref?: React.Ref<HTMLElement> }) => {
    const { labels } = useAIArtifact();
    return (
      <nav
        aria-label={labels.versions}
        className={cn(
          "flex flex-wrap items-center gap-1.5 border-t border-border pt-2",
          className,
        )}
        ref={ref}
        {...rest}
      >
        {children}
      </nav>
    );
  },
);

/**
 * Props for {@link AIArtifactVersion}.
 *
 * @public
 */
export type AIArtifactVersionProps = {
  /** When true, renders with active styling and `aria-current="true"`. */
  active?: boolean;
  /** Caption for the chip. */
  label: ReactNode;
} & Omit<ComponentPropsWithoutRef<"button">, "type">;

/**
 * Single chip inside an {@link AIArtifactVersions}. Emits `onClick` so
 * consumers can drive version state externally.
 *
 * @public
 */
export const AIArtifactVersion = /* @__PURE__ */ namedAiArtifact(
  "AIArtifactVersion",
  ({
    active = false,
    className,
    label,
    ref,
    ...rest
  }: AIArtifactVersionProps & { ref?: React.Ref<HTMLButtonElement> }) => (
    <button
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-muted-foreground hover:bg-accent",
        className,
      )}
      ref={ref}
      type="button"
      {...rest}
    >
      {label}
    </button>
  ),
);

function namedAiArtifact<TComponent extends object>(
  displayName: string,
  component: TComponent,
): TComponent & { displayName: string };
function namedAiArtifact<TComponent extends object, TStatics extends object>(
  displayName: string,
  component: TComponent,
  statics: () => TStatics,
): TComponent & TStatics & { displayName: string };
function namedAiArtifact(
  displayName: string,
  component: object,
  statics?: () => object,
): object {
  return Object.assign(component, statics?.(), { displayName });
}

export default Badge
