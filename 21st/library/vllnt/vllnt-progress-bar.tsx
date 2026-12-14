"use client"

import * as React from "react"
import { mergeProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive"
import { Progress as ProgressPrimitive, ProgressIndicator } from "@ui-sdk/react/progress"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"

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

const progressBarTrackVariants = /* @__PURE__ */ cva(
  "overflow-hidden rounded-full bg-secondary",
  {
    defaultVariants: {
      size: "md",
    },
    variants: {
      size: {
        lg: "h-3",
        md: "h-2",
        sm: "h-1",
      },
    },
  },
);

const progressBarFillVariants = /* @__PURE__ */ cva("h-full", {
  defaultVariants: {
    tone: "primary",
  },
  variants: {
    tone: {
      danger: "bg-destructive",
      info: "bg-info",
      neutral: "bg-muted-foreground",
      primary: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
    },
  },
});

const progressBarCompleteVariants = /* @__PURE__ */ cva("", {
  defaultVariants: {
    tone: "primary",
  },
  variants: {
    tone: {
      danger: "border-destructive/50 bg-destructive/5",
      info: "border-info/50 bg-info/5",
      neutral: "border-border bg-muted/30",
      primary: "border-primary/50 bg-primary/5",
      success: "border-success/50 bg-success/5",
      warning: "border-warning/50 bg-warning/5",
    },
  },
});

/** Cells in a block-style track. Each one stands for 10% of the range. */
const BLOCKS = Array.from({ length: 10 }, (_, index) => index + 1);

/**
 * Blocks that `value / max` fills. It floors the raw ratio instead of the
 * rounded percentage, so 999 of 1000 fills nine blocks and a complete task
 * fills all ten. The result stays between zero and the block count.
 */
function countFilledBlocks(value: number, max: number): number {
  if (max <= 0) {
    return 0;
  }
  const filled = Math.floor((value * BLOCKS.length) / max);
  return Math.min(Math.max(filled, 0), BLOCKS.length);
}

/** Colour role of the fill. Matches the Penpot `Tone` axis. */
export type ProgressBarTone = NonNullable<
  VariantProps<typeof progressBarFillVariants>["tone"]
>;

/** Track height. Matches the Penpot `Size` axis. */
export type ProgressBarSize = NonNullable<
  VariantProps<typeof progressBarTrackVariants>["size"]
>;

/** Progress mode. Matches the Penpot `Mode` axis. */
export type ProgressBarMode = "determinate" | "indeterminate";

/** Props for the {@link ProgressBar} component. */
export type ProgressBarProps = {
  /**
   * Names the progressbar and overrides the visible label. Without it, the
   * visible label names the bar; with no label rendered, the name falls back
   * to `"Progress"`.
   */
  "aria-label"?: string;
  /**
   * Draws the track as ten equal blocks. One block fills for each whole 10%
   * of `value / max`, so a full row means the task reached 100%.
   * `aria-valuenow` still reports the exact value. An `indeterminate` bar
   * keeps its continuous animation, and a loading bar shows ten empty blocks.
   */
  blocks?: boolean;
  className?: string;
  completedLabel?: string;
  currentLabel?: string;
  /** Marks the task done. Ends `indeterminate` mode and tints the card. */
  isComplete?: boolean;
  /** Shows a skeleton header and an empty bar, and omits `aria-valuenow`. */
  isLoading?: boolean;
  /** Visible label in the header row. Takes priority over `currentLabel`. */
  label?: React.ReactNode;
  max: number;
  /**
   * `"indeterminate"` shows an animated bar and omits `aria-valuenow`, the
   * way ARIA reports an unknown value. The bar then ignores `value` and
   * `max`. Defaults to `"determinate"`.
   */
  mode?: ProgressBarMode;
  showLabels?: boolean;
  /** Shows the percentage as the value text when `valueLabel` is absent. */
  showValue?: boolean;
  /** Track height. Defaults to `"md"`. */
  size?: ProgressBarSize;
  /**
   * Colour role of the fill. Defaults to `"primary"`, or `"success"` for a
   * complete task.
   */
  tone?: ProgressBarTone;
  value: number;
  /** Value text in the header row, for example a step label such as `3 / 8`. */
  valueLabel?: React.ReactNode;
};

type ProgressBarHeaderProps = Pick<
  ProgressBarProps,
  "completedLabel" | "max" | "showValue" | "value" | "valueLabel"
> & {
  isIndeterminate: boolean;
  isLoading: boolean;
  label: React.ReactNode;
  labelId: string;
  percent: number;
};

function renderValueText({
  completedLabel,
  isIndeterminate,
  max,
  percent,
  showValue,
  value,
  valueLabel,
}: ProgressBarHeaderProps): React.ReactNode {
  if (valueLabel !== undefined) {
    return valueLabel;
  }
  if (isIndeterminate) {
    return null;
  }
  if (showValue) {
    return `${percent}%`;
  }
  return (
    <>
      {value} / {max} {completedLabel ?? ""}
    </>
  );
}

function ProgressBarHeader(props: ProgressBarHeaderProps): React.ReactNode {
  return (
    <div className="flex items-center justify-between mb-2 h-5">
      {props.isLoading ? (
        <>
          <span className="h-5 w-16 bg-secondary rounded animate-pulse motion-reduce:animate-none" />
          <span className="h-5 w-24 bg-secondary rounded animate-pulse motion-reduce:animate-none" />
        </>
      ) : (
        <>
          <span className="text-sm font-medium leading-5" id={props.labelId}>
            {props.label}
          </span>
          <span className="text-sm text-muted-foreground leading-5">
            {renderValueText(props)}
          </span>
        </>
      )}
    </div>
  );
}

type ProgressBarTrackProps = Pick<
  ProgressBarProps,
  "blocks" | "max" | "size" | "value"
> & {
  ariaLabel?: string;
  isIndeterminate: boolean;
  isLoading: boolean;
  labelledBy?: string;
  percent: number;
  tone: ProgressBarTone;
};

type FillProps = { style?: React.CSSProperties } & Record<string, unknown>;

/**
 * Renders the fill with the rounded percentage the header reads, where ui-sdk
 * writes the exact one.
 */
function renderFill(percent: number) {
  return (props: FillProps, state: object) =>
    renderElement(
      "div",
      { ...props, style: { ...props.style, width: `${percent}%` } },
      undefined,
      state,
    );
}

function ProgressBarTrack({
  ariaLabel,
  blocks,
  isIndeterminate,
  isLoading,
  labelledBy,
  max,
  percent,
  size,
  tone,
  value,
}: ProgressBarTrackProps): React.ReactNode {
  const isValueKnown = !isLoading && !isIndeterminate;
  const showBlocks = blocks === true && !isIndeterminate;
  const filledBlocks = isValueKnown ? countFilledBlocks(value, max) : 0;

  return (
    <ProgressPrimitive
      aria-label={labelledBy ? undefined : (ariaLabel ?? "Progress")}
      className={cn(
        progressBarTrackVariants({ size }),
        showBlocks && "flex gap-0.5 bg-transparent",
      )}
      max={max}
      min={0}
      // Names the bar from the header label (or `aria-label`) and reports the
      // plain value, where ui-sdk would link a label part and read a percent.
      render={withDataAttributes("div", () => ({
        "aria-labelledby": labelledBy,
        "aria-valuetext": undefined,
      }))}
      value={isValueKnown ? value : null}
    >
      {showBlocks ? (
        BLOCKS.map((block) => (
          <div
            className={cn(
              "h-full flex-1 transition-colors duration-300 motion-reduce:transition-none",
              block <= filledBlocks
                ? progressBarFillVariants({ tone })
                : "bg-secondary",
            )}
            key={block}
          />
        ))
      ) : (
        <ProgressIndicator
          className={cn(
            progressBarFillVariants({ tone }),
            isIndeterminate
              ? "w-full animate-shimmer motion-reduce:w-1/3 motion-reduce:animate-none"
              : "transition-all duration-300 motion-reduce:transition-none",
            isLoading && "w-0",
          )}
          render={isValueKnown ? renderFill(percent) : undefined}
        />
      )}
    </ProgressPrimitive>
  );
}

/**
 * Progress bar with an optional header row (label and value text), tone and
 * size variants, and an indeterminate mode. The track carries
 * `role="progressbar"`.
 *
 * @example
 * ```tsx
 * <ProgressBar label="Step" max={8} value={3} valueLabel="3 / 8" />
 * ```
 */
const ProgressBar = /* @__PURE__ */ named(
  "ProgressBar",
  ({
    "aria-label": ariaLabel,
    blocks,
    className,
    completedLabel,
    currentLabel,
    isComplete = false,
    isLoading = false,
    label,
    max,
    mode = "determinate",
    ref,
    showLabels = true,
    showValue = false,
    size,
    tone,
    value,
    valueLabel,
  }: ProgressBarProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const labelId = React.useId();
    const percent = max > 0 ? Math.round((value / max) * 100) : 0;
    const isIndeterminate =
      mode === "indeterminate" && !isLoading && !isComplete;
    const resolvedTone = tone ?? (isComplete ? "success" : "primary");
    const labelledBy =
      showLabels && !isLoading && ariaLabel === undefined ? labelId : undefined;

    return (
      <div
        className={cn(
          "border rounded-lg p-4 transition-colors motion-reduce:transition-none",
          !isLoading && isComplete
            ? progressBarCompleteVariants({ tone: resolvedTone })
            : "border-border bg-muted/30",
          className,
        )}
        ref={ref}
      >
        {showLabels ? (
          <ProgressBarHeader
            completedLabel={completedLabel}
            isIndeterminate={isIndeterminate}
            isLoading={isLoading}
            label={
              label ?? currentLabel ?? (isComplete ? "Complete" : "Progress")
            }
            labelId={labelId}
            max={max}
            percent={percent}
            showValue={showValue}
            value={value}
            valueLabel={valueLabel}
          />
        ) : null}
        <ProgressBarTrack
          ariaLabel={ariaLabel}
          blocks={blocks}
          isIndeterminate={isIndeterminate}
          isLoading={isLoading}
          labelledBy={labelledBy}
          max={max}
          percent={percent}
          size={size}
          tone={resolvedTone}
          value={value}
        />
      </div>
    );
  },
);

export { ProgressBar };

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

export default ProgressBar
