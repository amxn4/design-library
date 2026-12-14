"use client"

import * as React from "react"
import { useCallback, useInsertionEffect, useRef, useState, type KeyboardEvent } from "react"
import { cn } from "@/lib/utils"

// ---- inlined from reg/animated-tabs/vllnt-focus-ring.ts ----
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

// ---- inlined from src/lib/roving-focus.ts ----
/** Arrow keys a composite widget responds to. */
export type RovingOrientation = "both" | "horizontal" | "vertical";

/** Options for {@link moveRovingFocus}. */
export type RovingFocusOptions = {
  /** Click the newly focused item, so selection follows focus. Defaults to `false`. */
  activate?: boolean;
  /** Wrap from the last item to the first and back. Defaults to `true`. */
  loop?: boolean;
  /** Arrow keys that move focus. Defaults to `"horizontal"`. */
  orientation?: RovingOrientation;
  /** Items PageUp / PageDown skip. Without it, PageUp / PageDown do nothing. */
  pageStep?: number;
};

const PREVIOUS_KEYS: Record<RovingOrientation, readonly string[]> = {
  both: ["ArrowLeft", "ArrowUp"],
  horizontal: ["ArrowLeft"],
  vertical: ["ArrowUp"],
};

const NEXT_KEYS: Record<RovingOrientation, readonly string[]> = {
  both: ["ArrowRight", "ArrowDown"],
  horizontal: ["ArrowRight"],
  vertical: ["ArrowDown"],
};

type Position = { count: number; index: number };

function isEnabled(item: HTMLElement): boolean {
  return (
    !item.hasAttribute("disabled") &&
    item.getAttribute("aria-disabled") !== "true"
  );
}

function arrowStep(key: string, orientation: RovingOrientation): number {
  if (PREVIOUS_KEYS[orientation].includes(key)) return -1;
  if (NEXT_KEYS[orientation].includes(key)) return 1;
  return 0;
}

function pageTarget(
  key: string,
  { count, index }: Position,
  pageStep: number | undefined,
): number | undefined {
  if (pageStep === undefined) return undefined;
  if (key === "PageUp") return Math.max(index - pageStep, 0);
  if (key === "PageDown") return Math.min(index + pageStep, count - 1);
  return undefined;
}

function targetIndex(
  key: string,
  position: Position,
  options: RovingFocusOptions,
): number | undefined {
  const { loop = true, orientation = "horizontal", pageStep } = options;
  const { count, index } = position;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const paged = pageTarget(key, position, pageStep);
  if (paged !== undefined) return paged;
  const step = arrowStep(key, orientation);
  if (step === 0) return undefined;
  const next = index + step;
  if (loop) return (next + count) % count;
  return Math.min(Math.max(next, 0), count - 1);
}

/**
 * Enabled items, plus the focused item whether enabled or not, so arrows still
 * move focus off a disabled item.
 */
function navigableItems(
  container: HTMLElement,
  itemSelector: string,
  target: EventTarget,
): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(itemSelector)].filter(
    (item) =>
      isEnabled(item) || (target instanceof Node && item.contains(target)),
  );
}

/**
 * Keyboard handler for a composite widget that uses a roving tabindex
 * (WAI-ARIA APG, "Keyboard Navigation Inside Components"). Call it from the
 * container's `onKeyDown`: for an arrow key along `orientation`, Home / End
 * or (with `pageStep`) PageUp / PageDown, focus moves to the matching enabled
 * item inside `event.currentTarget` and the default action stops. The helper
 * skips keys another handler already took (`defaultPrevented`) and keys
 * pressed with Alt, Ctrl or Meta.
 *
 * @param event - keydown event from the container.
 * @param itemSelector - CSS selector for the items, e.g. `'[role="tab"]'`.
 * @param options - orientation, wrapping, paging and activation.
 * @returns the newly focused item, or `undefined` when the key does not apply.
 */
export function moveRovingFocus(
  event: KeyboardEvent<HTMLElement>,
  itemSelector: string,
  options: RovingFocusOptions = {},
): HTMLElement | undefined {
  const {
    altKey,
    ctrlKey,
    currentTarget,
    defaultPrevented,
    key,
    metaKey,
    target,
  } = event;
  if (defaultPrevented || altKey || ctrlKey || metaKey) return undefined;
  const items = navigableItems(currentTarget, itemSelector, target);
  const index = items.findIndex(
    (item) => target instanceof Node && item.contains(target),
  );
  if (index < 0) return undefined;
  const nextIndex = targetIndex(key, { count: items.length, index }, options);
  const next = nextIndex === undefined ? undefined : items[nextIndex];
  if (next === undefined) return undefined;
  event.preventDefault();
  if (nextIndex === index) return next;
  next.focus();
  if (options.activate === true) next.click();
  return next;
}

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

/** A single tab descriptor. */
export type AnimatedTab = {
  /** Visible label. */
  label: string;
  /** Stable identifier for the tab. */
  value: string;
};

/** Props for {@link AnimatedTabs}. */
export type AnimatedTabsProps = React.ComponentPropsWithoutRef<"div"> & {
  /** Initially active tab value. Defaults to the first tab. */
  defaultValue?: string;
  /** Called with the new value when the active tab changes. */
  onValueChange?: (value: string) => void;
  /** Tabs rendered in order. */
  tabs: AnimatedTab[];
  /** Active tab value. Pair it with `onValueChange` to control the tabs. */
  value?: string;
};

type IndicatorStyle = {
  left: number;
  width: number;
};

function indicatorPosition(button: HTMLButtonElement | null): IndicatorStyle {
  if (button === null) {
    return { left: 0, width: 0 };
  }

  return { left: button.offsetLeft, width: button.offsetWidth };
}

/** Where the pill sits: under the active tab's button, measured after each change. */
function useIndicator(
  buttons: React.RefObject<Map<string, HTMLButtonElement>>,
  active: string | undefined,
): IndicatorStyle {
  const [indicator, setIndicator] = React.useState<IndicatorStyle>({
    left: 0,
    width: 0,
  });

  React.useLayoutEffect(() => {
    setIndicator(indicatorPosition(buttons.current.get(active ?? "") ?? null));
  }, [active, buttons]);

  return indicator;
}

function TabButton({
  active,
  label,
  onSelect,
  reference,
  tabStop,
}: {
  active: boolean;
  label: string;
  onSelect: () => void;
  reference: (node: HTMLButtonElement | null) => void;
  tabStop: boolean;
}) {
  return (
    <button
      aria-selected={active}
      className={cn(
        "relative z-10 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
        FOCUS_RING,
        active ? "text-primary-foreground" : "text-muted-foreground",
      )}
      onClick={onSelect}
      ref={reference}
      role="tab"
      tabIndex={tabStop ? 0 : -1}
      type="button"
    >
      {label}
    </button>
  );
}

/**
 * Row of tabs with a pill that slides behind the active tab.
 *
 * Respects `prefers-reduced-motion`: the pill jumps without sliding.
 * Keyboard follows the WAI-ARIA APG tabs pattern: one tab stop, ArrowLeft /
 * ArrowRight (wrapping), Home and End move focus and select the tab.
 *
 * @example
 * ```tsx
 * <AnimatedTabs tabs={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} />
 * ```
 */
export const AnimatedTabs = /* @__PURE__ */ named(
  "AnimatedTabs",
  ({
    className,
    defaultValue,
    onKeyDown,
    onValueChange,
    ref,
    tabs,
    value,
    ...props
  }: AnimatedTabsProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const [active, setActive] = useControllableState<string | undefined>({
      defaultValue: defaultValue ?? tabs[0]?.value,
      onChange: (next) => {
        if (next !== undefined) onValueChange?.(next);
      },
      value,
    });
    const buttons = React.useRef(new Map<string, HTMLButtonElement>());
    const indicator = useIndicator(buttons, active);

    const hasActiveTab = tabs.some((tab) => tab.value === active);

    const handleKeyDown = (
      event: React.KeyboardEvent<HTMLDivElement>,
    ): void => {
      onKeyDown?.(event);
      moveRovingFocus(event, '[role="tab"]', { activate: true });
    };

    return (
      <div
        className={cn(
          "relative inline-flex items-center gap-1 rounded-lg border border-border bg-muted p-1",
          className,
        )}
        onKeyDown={handleKeyDown}
        ref={ref}
        role="tablist"
        tabIndex={-1}
        {...props}
      >
        <span
          aria-hidden="true"
          className="absolute top-1 z-0 h-[calc(100%-0.5rem)] rounded-md bg-primary transition-[left,width] duration-300 ease-out motion-reduce:transition-none"
          style={{ left: indicator.left, width: indicator.width }}
        />
        {tabs.map((tab, index) => (
          <TabButton
            active={tab.value === active}
            key={tab.value}
            label={tab.label}
            onSelect={() => {
              setActive(tab.value);
            }}
            reference={(node) => {
              if (node === null) {
                buttons.current.delete(tab.value);
              } else {
                buttons.current.set(tab.value, node);
              }
            }}
            tabStop={tab.value === active || (!hasActiveTab && index === 0)}
          />
        ))}
      </div>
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

export default AnimatedTabs
