import { Check, LoaderCircle, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"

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

const markerVariants = /* @__PURE__ */ cva(
  "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-medium",
  {
    defaultVariants: {
      status: "pending",
    },
    variants: {
      status: {
        active: "border-primary bg-primary/10 text-primary",
        complete: "border-transparent bg-primary text-primary-foreground",
        error: "border-transparent bg-destructive text-destructive-foreground",
        pending: "border-border bg-muted text-muted-foreground",
      },
    },
  },
);

export type ChainOfThoughtStatus = NonNullable<
  VariantProps<typeof markerVariants>["status"]
>;

export type ChainOfThoughtStep = {
  /** Optional supporting detail shown under the title. */
  description?: string;
  /** Current status of the step. Defaults to "pending". */
  status?: ChainOfThoughtStatus;
  /** Short step title. */
  title: string;
};

export type ChainOfThoughtProps = {
  className?: string;
  /** Ordered steps to render. */
  steps: ChainOfThoughtStep[];
};

function StepMarkerIcon({
  index,
  status,
}: {
  index: number;
  status: ChainOfThoughtStatus;
}) {
  if (status === "complete") {
    return <Check className="size-3.5" />;
  }
  if (status === "error") {
    return <X className="size-3.5" />;
  }
  if (status === "active") {
    return (
      <LoaderCircle
        className="size-3.5 animate-spin motion-reduce:[animation-duration:1.5s]"
        data-motion="essential"
      />
    );
  }
  return <span>{index + 1}</span>;
}

function ChainOfThoughtItem({
  index,
  isLast,
  step,
}: {
  index: number;
  isLast: boolean;
  step: ChainOfThoughtStep;
}) {
  const status = step.status ?? "pending";

  return (
    <li className="flex gap-3">
      <div className="flex flex-col items-center">
        <span className={markerVariants({ status })}>
          <StepMarkerIcon index={index} status={status} />
        </span>
        {isLast ? null : <span className="my-1 w-px flex-1 bg-border" />}
      </div>
      <div className={cn("pb-4", isLast && "pb-0")}>
        <p
          className={cn(
            "text-sm font-medium",
            status === "pending" ? "text-muted-foreground" : "text-foreground",
          )}
        >
          {step.title}
        </p>
        {step.description ? (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {step.description}
          </p>
        ) : null}
      </div>
    </li>
  );
}

/**
 * Ordered, status-aware visualization of a model's chain of thought.
 *
 * Renders a numbered vertical step list where each step carries a status
 * ("pending" | "active" | "complete" | "error") reflected in its marker icon
 * and color. A vertical rail links the steps.
 *
 * @example
 * <ChainOfThought
 *   steps={[
 *     { status: "complete", title: "Read the file" },
 *     { status: "active", title: "Apply the edit" },
 *     { title: "Run the tests" },
 *   ]}
 * />
 */
export const ChainOfThought = /* @__PURE__ */ named(
  "ChainOfThought",
  ({
    className,
    ref,
    steps,
  }: ChainOfThoughtProps & { ref?: React.Ref<HTMLOListElement> }) => (
    <ol className={cn("flex flex-col", className)} ref={ref}>
      {keyByOccurrence(steps, (step) => step.title).map(
        ({ item: step, key }, index) => (
          <ChainOfThoughtItem
            index={index}
            isLast={index === steps.length - 1}
            key={key}
            step={step}
          />
        ),
      )}
    </ol>
  ),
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

export default ChainOfThought
