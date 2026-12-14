"use client"

import { type ComponentPropsWithoutRef, type ReactNode } from "react"
import { cn } from "@/lib/utils"

// ---- inlined from reg/routing-assignment-panel/vllnt-resolve-labels.ts ----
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

/**
 * Role of an agent in the routing graph.
 *
 * @public
 */
export type RoutingRole = "fallback" | "primary" | "shadow";

const ROLE_LABEL: Record<RoutingRole, string> = {
  fallback: "Fallback",
  primary: "Primary",
  shadow: "Shadow",
};

const ROLE_TONE: Record<RoutingRole, StatusTone> = {
  fallback: "warning",
  primary: "success",
  shadow: "neutral",
};

/**
 * One row in the routing assignment list.
 *
 * @public
 */
export type RoutingAssignment = {
  /** Display name (e.g. `"researcher"`, `"ranker"`). */
  agent: ReactNode;
  /** Stable identifier — used as the React key. */
  id: string;
  /** Optional load fraction `0..1` rendered as a thin progress bar. */
  load?: number;
  /** Optional click handler — when provided, the row becomes a button. */
  onActivate?: () => void;
  /** Role of the agent for this slot. */
  role: RoutingRole;
};

/**
 * Localizable strings.
 *
 * @public
 */
export type RoutingAssignmentPanelLabels = {
  /** Empty-state copy. Defaults to `"No assignments"`. */
  empty?: string;
  /** Aria-label for the panel. Defaults to `"Routing assignments"`. */
  region?: string;
};

const DEFAULT_LABELS = {
  empty: "No assignments",
  region: "Routing assignments",
} as const satisfies Required<RoutingAssignmentPanelLabels>;

/**
 * Props for {@link RoutingAssignmentPanel}.
 *
 * @public
 */
export type RoutingAssignmentPanelProps = {
  /** Assignments in render order. */
  assignments: RoutingAssignment[];
  /** Localizable strings. */
  labels?: RoutingAssignmentPanelLabels;
  /** Panel title. Defaults to `"Routing"`. */
  title?: ReactNode;
} & ComponentPropsWithoutRef<"section">;

const clampLoad = (value: number): number => {
  if (value < 0) {
    return 0;
  }
  if (value > 1) {
    return 1;
  }
  return value;
};

const RowBody = (props: {
  assignment: RoutingAssignment;
}): React.ReactElement => {
  const { assignment } = props;
  const load =
    assignment.load === undefined ? null : clampLoad(assignment.load);
  return (
    <span className="flex flex-1 flex-col gap-1">
      <span className="flex items-center justify-between gap-2">
        <span className="truncate text-xs text-foreground">
          {assignment.agent}
        </span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-foreground"
          data-routing-role-chip
        >
          <span
            aria-hidden="true"
            className={statusDotVariants({ tone: ROLE_TONE[assignment.role] })}
            data-routing-role-dot
          />
          {ROLE_LABEL[assignment.role]}
        </span>
      </span>
      {load === null ? null : (
        <span
          aria-hidden="true"
          className="h-1 w-full overflow-hidden rounded-full bg-secondary/40"
        >
          <span
            className="block h-full rounded-full bg-foreground/50"
            style={{ width: `${load * 100}%` }}
          />
        </span>
      )}
    </span>
  );
};

const Row = (props: { assignment: RoutingAssignment }): React.ReactElement => {
  const { assignment } = props;
  if (assignment.onActivate) {
    const handleActivateAssignment = (): void => {
      assignment.onActivate?.();
    };
    return (
      <button
        className="flex w-full items-center gap-2 rounded-md border border-transparent px-2 py-1.5 text-left transition-colors hover:border-border hover:bg-secondary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        data-routing-assignment={assignment.id}
        data-routing-role={assignment.role}
        onClick={handleActivateAssignment}
        type="button"
      >
        <RowBody assignment={assignment} />
      </button>
    );
  }
  return (
    <div
      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5"
      data-routing-assignment={assignment.id}
      data-routing-role={assignment.role}
    >
      <RowBody assignment={assignment} />
    </div>
  );
};

/**
 * Right-dock panel listing the agent slots that the active route
 * dispatches to: primary handler + fallbacks + shadow probes. Each row
 * shows the agent name, role chip, and optional load bar. Pure
 * presentation; the host computes the assignments from the routing
 * config + observed traffic.
 *
 * @example
 * ```tsx
 * <RoutingAssignmentPanel
 *   assignments={[
 *     { id: "1", agent: "researcher",     role: "primary",  load: 0.82 },
 *     { id: "2", agent: "researcher-mini", role: "fallback", load: 0.04 },
 *     { id: "3", agent: "shadow-eval",    role: "shadow" },
 *   ]}
 * />
 * ```
 *
 * @public
 */
export const RoutingAssignmentPanel = /* @__PURE__ */ named(
  "RoutingAssignmentPanel",
  ({
    ref,
    ...props
  }: RoutingAssignmentPanelProps & { ref?: React.Ref<HTMLElement> }) => {
    const {
      assignments,
      className,
      labels,
      title = "Routing",
      ...rest
    } = props;
    const resolvedLabels = resolveLabels(DEFAULT_LABELS, labels);
    return (
      <section
        aria-label={resolvedLabels.region}
        className={cn(
          "flex w-full flex-col gap-2 rounded-lg border bg-background p-3 text-foreground",
          className,
        )}
        data-routing-assignment-panel
        ref={ref}
        {...rest}
      >
        <header>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {title}
          </h3>
        </header>
        {assignments.length === 0 ? (
          <p
            className="px-2 py-3 text-center text-xs text-muted-foreground"
            data-routing-state="empty"
          >
            {resolvedLabels.empty}
          </p>
        ) : (
          <ul className="space-y-0.5">
            {assignments.map((assignment) => (
              <li key={assignment.id}>
                <Row assignment={assignment} />
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  },
);

function named<TComponent extends object>(
  displayName: string,
  component: TComponent,
): TComponent & { displayName: string };
function named<TComponent extends object, TStatics extends object>(
  displayName: string,
  component: TComponent,
  statics: () => TStatics,
): TComponent & TStatics & { displayName: string };
function named(
  displayName: string,
  component: object,
  statics?: () => object,
): object {
  return Object.assign(component, statics?.(), { displayName });
}

export default RoutingAssignmentPanel
