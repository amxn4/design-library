import * as React from "react"
import { cn } from "@/lib/utils"

// ---- inlined from src/lib/occurrence-keys.ts ----
/** An item paired with a React key that survives edits to other items. */
export type OccurrenceKeyed<TItem> = {
  readonly item: TItem;
  readonly key: string;
};

/**
 * Keys items that have no id and may repeat, such as labels, tags or
 * transcript lines. A key is the item's identity text plus the number of
 * identical items before it, so an equal item keeps its key when others are
 * inserted or removed around it, and two equal items never share a key.
 *
 * @param items - items to key, in render order.
 * @param identity - text that makes two items "the same", for example a label.
 * @returns each item with its React key.
 */
export function keyByOccurrence<TItem>(
  items: readonly TItem[],
  identity: (item: TItem) => string,
): readonly OccurrenceKeyed<TItem>[] {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const text = identity(item);
    const occurrence = seen.get(text) ?? 0;
    seen.set(text, occurrence + 1);
    return { item, key: `${text}-${occurrence.toString()}` };
  });
}

// ---- inlined from src/lib/types.ts ----
// Shared types for components
export type SupportedLanguage = "en" | "fr";

export type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  en: "EN",
  fr: "FR",
} as const;

export function getOtherLanguage(lang: SupportedLanguage): SupportedLanguage {
  return lang === "en" ? "fr" : "en";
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

// ---- inlined from src/components/atoms/card/card.tsx ----
const Card = /* @__PURE__ */ named(
  "Card",
  ({
    className,
    ref: reference,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & {
    ref?: React.Ref<HTMLDivElement>;
  }) => (
    <div
      className={cn(
        "rounded-lg border bg-card text-card-foreground shadow-sm",
        className,
      )}
      data-slot="card"
      ref={reference}
      {...props}
    />
  ),
);

const CardHeader = /* @__PURE__ */ named(
  "CardHeader",
  ({
    className,
    ref: reference,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & {
    ref?: React.Ref<HTMLDivElement>;
  }) => (
    <div
      className={cn("flex flex-col space-y-1.5 p-6", className)}
      data-slot="card-header"
      ref={reference}
      {...props}
    />
  ),
);

const CardTitle = /* @__PURE__ */ named(
  "CardTitle",
  ({
    className,
    ref: reference,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & {
    ref?: React.Ref<HTMLDivElement>;
  }) => (
    <div
      className={cn(
        "text-2xl font-semibold leading-none tracking-tight",
        className,
      )}
      data-slot="card-title"
      ref={reference}
      {...props}
    />
  ),
);

const CardDescription = /* @__PURE__ */ named(
  "CardDescription",
  ({
    className,
    ref: reference,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & {
    ref?: React.Ref<HTMLDivElement>;
  }) => (
    <div
      className={cn("text-sm text-muted-foreground", className)}
      data-slot="card-description"
      ref={reference}
      {...props}
    />
  ),
);

const CardContent = /* @__PURE__ */ named(
  "CardContent",
  ({
    className,
    ref: reference,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & {
    ref?: React.Ref<HTMLDivElement>;
  }) => (
    <div
      className={cn("p-6 pt-0", className)}
      data-slot="card-content"
      ref={reference}
      {...props}
    />
  ),
);

const CardFooter = /* @__PURE__ */ named(
  "CardFooter",
  ({
    className,
    ref: reference,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & {
    ref?: React.Ref<HTMLDivElement>;
  }) => (
    <div
      className={cn("flex items-center p-6 pt-0", className)}
      data-slot="card-footer"
      ref={reference}
      {...props}
    />
  ),
);

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };

export type StatusBoardStatus =
  | "critical"
  | "healthy"
  | "maintenance"
  | "offline"
  | "warning";

export type StatusBoardItem = {
  description?: string;
  label: string;
  meta?: string;
  status: StatusBoardStatus;
  value?: string;
};

export type StatusBoardProps = React.ComponentPropsWithoutRef<"div"> & {
  /** Heading tag for the title. Defaults to `h2`. */
  as?: HeadingTag;
  columns?: 2 | 3 | 4;
  description?: string;
  items: StatusBoardItem[];
  title?: string;
};

type StatusMeta = {
  badgeVariant: "default" | "destructive" | "outline" | "secondary";
  dotClassName: string;
  label: string;
  panelClassName: string;
};

const STATUS_META: Record<StatusBoardStatus, StatusMeta> = {
  critical: {
    badgeVariant: "destructive",
    dotClassName: "bg-destructive",
    label: "Critical",
    panelClassName: "border-destructive/30 bg-destructive/5",
  },
  healthy: {
    badgeVariant: "default",
    dotClassName: "bg-emerald-500",
    label: "Healthy",
    panelClassName: "border-emerald-500/25 bg-emerald-500/5",
  },
  maintenance: {
    badgeVariant: "secondary",
    dotClassName: "bg-sky-500",
    label: "Maintenance",
    panelClassName: "border-sky-500/25 bg-sky-500/5",
  },
  offline: {
    badgeVariant: "outline",
    dotClassName: "bg-muted-foreground",
    label: "Offline",
    panelClassName: "border-border bg-muted/30",
  },
  warning: {
    badgeVariant: "secondary",
    dotClassName: "bg-amber-500",
    label: "Warning",
    panelClassName: "border-amber-500/25 bg-amber-500/5",
  },
};

const STATUS_ORDER: StatusBoardStatus[] = [
  "healthy",
  "warning",
  "critical",
  "maintenance",
  "offline",
];

function getColumnsClassName(columns: 2 | 3 | 4): string {
  if (columns === 2) {
    return "md:grid-cols-2";
  }

  if (columns === 4) {
    return "md:grid-cols-2 xl:grid-cols-4";
  }

  return "md:grid-cols-2 xl:grid-cols-3";
}

function getSummary(items: StatusBoardItem[]) {
  const counts = items.reduce<Record<StatusBoardStatus, number>>(
    (summary, item) => {
      summary[item.status] += 1;
      return summary;
    },
    {
      critical: 0,
      healthy: 0,
      maintenance: 0,
      offline: 0,
      warning: 0,
    },
  );

  return STATUS_ORDER.reduce<{ count: number; status: StatusBoardStatus }[]>(
    (summary, status) => {
      const count = counts[status];
      if (count > 0) {
        summary.push({ count, status });
      }
      return summary;
    },
    [],
  );
}

function StatusBoardSummary({ items }: { items: StatusBoardItem[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {getSummary(items).map(({ count, status }) => {
        const meta = STATUS_META[status];

        return (
          <Badge key={status} variant={meta.badgeVariant}>
            {count} {meta.label}
          </Badge>
        );
      })}
    </div>
  );
}

function StatusBoardCard({ item }: { item: StatusBoardItem }) {
  const meta = STATUS_META[item.status];

  return (
    <Card className={cn("shadow-sm", meta.panelClassName)}>
      <CardHeader className="gap-3 space-y-0">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn("size-2.5 rounded-full", meta.dotClassName)}
              />
              <CardTitle className="text-base leading-none">
                {item.label}
              </CardTitle>
            </div>
            {item.description ? (
              <CardDescription>{item.description}</CardDescription>
            ) : null}
          </div>
          <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex items-end justify-between gap-3">
        <div>
          {item.value ? (
            <div className="text-2xl font-semibold tracking-tight">
              {item.value}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">
              No metric reported
            </div>
          )}
        </div>
        {item.meta ? (
          <div className="text-xs text-muted-foreground">{item.meta}</div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export const StatusBoard = /* @__PURE__ */ namedStatusBoard(
  "StatusBoard",
  ({
    as: Heading = "h2",
    className,
    columns = 3,
    description,
    items,
    ref,
    title = "Status board",
    ...props
  }: StatusBoardProps & { ref?: React.Ref<HTMLDivElement> }) => {
    return (
      <div className={cn("space-y-4", className)} ref={ref} {...props}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <Heading className="text-lg font-semibold tracking-tight">
              {title}
            </Heading>
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
          <StatusBoardSummary items={items} />
        </div>

        <div className={cn("grid gap-4", getColumnsClassName(columns))}>
          {keyByOccurrence(items, (item) => item.label).map(({ item, key }) => (
            <StatusBoardCard item={item} key={key} />
          ))}
        </div>
      </div>
    );
  },
);

function namedStatusBoard<TComponent extends object>(
  displayName: string,
  component: TComponent,
): TComponent & { displayName: string };
function namedStatusBoard<TComponent extends object, TStatics extends object>(
  displayName: string,
  component: TComponent,
  statics: () => TStatics,
): TComponent & TStatics & { displayName: string };
function namedStatusBoard(
  displayName: string,
  component: object,
  statics?: () => object,
): object {
  return Object.assign(component, statics?.(), { displayName });
}

export default StatusBoard
