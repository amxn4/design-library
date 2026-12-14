import { type ReactNode } from "react"
import { cn } from "@/lib/utils"

// ---- inlined from reg/object-handle/vllnt-focus-ring.ts ----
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

export type ObjectHandleProps = Omit<
  React.ComponentPropsWithoutRef<"button">,
  "type"
> & {
  hint?: ReactNode;
  label?: ReactNode;
};

const ObjectHandle = /* @__PURE__ */ named(
  "ObjectHandle",
  ({
    className,
    hint,
    label = "Move",
    ref,
    ...props
  }: ObjectHandleProps & { ref?: React.Ref<HTMLButtonElement> }) => (
    <button
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/85 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm transition-colors hover:border-border hover:text-foreground",
        FOCUS_RING,
        className,
      )}
      ref={ref}
      type="button"
      {...props}
    >
      <span
        aria-hidden="true"
        className="grid grid-cols-2 gap-0.5 text-[8px] leading-none"
      >
        <span>•</span>
        <span>•</span>
        <span>•</span>
        <span>•</span>
      </span>
      <span>{label}</span>
      {hint ? <span className="text-muted-foreground">{hint}</span> : null}
    </button>
  ),
);

export { ObjectHandle };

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

export default ObjectHandle
