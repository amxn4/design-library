"use client"

import * as React from "react"
import { useCallback, useInsertionEffect, useRef, useState } from "react"
import { Search, X } from "lucide-react"
import { cn } from "@/lib/utils"

// ---- inlined from src/lib/use-event-callback.ts ----
/**
 * Returns a stable function that always calls the latest `callback`.
 *
 * Stand-in for React 19.2's `useEffectEvent` so the package keeps working on
 * React 19.0 and 19.1. Call the result from effects and event listeners, never
 * during render. The ref updates in an insertion effect, so the ref is current
 * before any layout effect or event handler runs.
 *
 * @param callback - the latest closure to call.
 * @returns a stable-identity callback.
 */
export function useEventCallback<TArguments extends unknown[], TResult>(
  callback: (...arguments_: TArguments) => TResult,
): (...arguments_: TArguments) => TResult {
  const reference = useRef(callback);

  useInsertionEffect(() => {
    reference.current = callback;
  });

  return useCallback(
    (...arguments_: TArguments) => reference.current(...arguments_),
    [],
  );
}

// ---- inlined from src/lib/use-controllable-state.ts ----
/** Options for {@link useControllableState}. */
export type ControllableStateOptions<T> = {
  /** The value of an uncontrolled state at first. */
  defaultValue: T;
  /** Called with the next value when it differs from the current one. */
  onChange?: (value: T) => void;
  /**
   * The value of a controlled state. Left `undefined` the hook holds the state
   * itself; `null` is a value, so a controlled `null` stays controlled.
   */
  value?: T;
};

/**
 * One owner for a value that is either controlled by a `value` prop or held
 * by the component, as `defaultValue` + `onValueChange` pairs are. Returns the
 * current value and a stable setter. The setter updates the state it holds
 * (uncontrolled state) and calls `onChange`, skipping a value equal to the
 * current one (`Object.is`).
 *
 * @example
 * const [open, setOpen] = useControllableState({
 *   defaultValue: defaultOpen,
 *   onChange: onOpenChange,
 *   value: openProp,
 * });
 */
export function useControllableState<T>({
  defaultValue,
  onChange,
  value,
}: ControllableStateOptions<T>): readonly [T, (next: T) => void] {
  const [internal, setInternal] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : internal;

  const setValue = useEventCallback((next: T) => {
    if (Object.is(next, current)) {
      return;
    }
    if (!controlled) {
      setInternal(next);
    }
    onChange?.(next);
  });

  return [current, setValue] as const;
}

/** Search input with a leading icon and a clear button. */
export type SearchFieldProps = Omit<
  React.ComponentPropsWithoutRef<"input">,
  "defaultValue" | "onChange" | "type" | "value"
> & {
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  value?: string;
};

const SearchField = /* @__PURE__ */ named(
  "SearchField",
  ({
    className,
    defaultValue = "",
    onValueChange,
    placeholder = "Search...",
    ref,
    value,
    ...props
  }: SearchFieldProps & { ref?: React.Ref<HTMLInputElement> }) => {
    const [currentValue, setValue] = useControllableState({
      defaultValue,
      onChange: onValueChange,
      value,
    });

    return (
      <div className="relative w-full">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          {...props}
          className={cn(
            "flex h-10 min-h-[var(--target-min)] w-full rounded-md border border-input bg-background py-2 pl-9 pr-[max(2.25rem,calc(var(--target-min,1.5rem)_+_.375rem))] text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm [&::-webkit-search-cancel-button]:appearance-none",
            className,
          )}
          onChange={(event) => {
            setValue(event.target.value);
          }}
          placeholder={placeholder}
          ref={ref}
          type="search"
          value={currentValue}
        />
        {currentValue ? (
          <button
            aria-label="Clear search"
            className="absolute right-1.5 top-1/2 inline-flex size-6 min-h-[var(--target-min)] min-w-[var(--target-min)] -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            onClick={() => {
              setValue("");
            }}
            type="button"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        ) : null}
      </div>
    );
  },
);

export { SearchField };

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

export default SearchField
