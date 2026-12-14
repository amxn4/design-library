"use client"

import * as React from "react"
import { useCallback, useInsertionEffect, useRef, useState } from "react"
import { Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { mergeProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive"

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

export type NumberInputProps = Omit<
  React.ComponentPropsWithoutRef<"input">,
  "defaultValue" | "onChange" | "type" | "value"
> & {
  /** Accessible name of the decrement button. Defaults to `"Decrease"`. */
  decrementLabel?: string;
  defaultValue?: number;
  /** Accessible name of the increment button. Defaults to `"Increase"`. */
  incrementLabel?: string;
  onValueChange?: (value?: number) => void;
  step?: number;
  value?: number;
};

function getNumericBound(bound: number | string | undefined) {
  if (bound === undefined) {
    return;
  }

  const parsedBound = Number(bound);
  return Number.isNaN(parsedBound) ? undefined : parsedBound;
}

function clampNumber(
  nextValue: number,
  min: number | undefined,
  max: number | undefined,
) {
  let result = nextValue;

  if (min !== undefined) {
    result = Math.max(min, result);
  }
  if (max !== undefined) {
    result = Math.min(max, result);
  }

  return result;
}

function StepButton({
  direction,
  disabled,
  label,
  onClick,
}: {
  direction: "decrement" | "increment";
  disabled?: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      aria-label={label}
      className={cn(
        "h-full px-3",
        direction === "decrement"
          ? "rounded-r-none border-r"
          : "rounded-l-none border-l",
      )}
      disabled={disabled}
      onClick={onClick}
      tabIndex={-1}
      type="button"
      variant="ghost"
    >
      {direction === "decrement" ? (
        <Minus className="size-4" />
      ) : (
        <Plus className="size-4" />
      )}
    </Button>
  );
}

function NumberInputField({
  disabled,
  onValueChange,
  placeholder,
  reference,
  resolvedValue,
  ...props
}: React.ComponentPropsWithoutRef<"input"> & {
  onValueChange: (value?: number) => void;
  reference?: React.Ref<HTMLInputElement>;
  resolvedValue?: number;
}) {
  return (
    <input
      {...props}
      className="h-full w-full border-0 bg-transparent px-3 text-center text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
      disabled={disabled}
      inputMode="decimal"
      onChange={(event) => {
        if (event.target.value === "") {
          onValueChange();
          return;
        }

        const parsedValue = Number(event.target.value);
        if (!Number.isNaN(parsedValue)) {
          onValueChange(parsedValue);
        }
      }}
      placeholder={placeholder}
      ref={reference}
      type="number"
      value={resolvedValue ?? ""}
    />
  );
}

const NumberInputComponent = /* @__PURE__ */ namedNumberInput(
  "NumberInput",
  function NumberInputComponent({
    className,
    decrementLabel = "Decrease",
    defaultValue,
    disabled,
    incrementLabel = "Increase",
    max,
    min,
    onValueChange,
    placeholder,
    ref: reference,
    step = 1,
    value,
    ...props
  }: NumberInputProps & { ref?: React.Ref<HTMLInputElement> }) {
    const [resolvedValue, commitValue] = useControllableState<
      number | undefined
    >({ defaultValue, onChange: onValueChange, value });
    const parsedMin = getNumericBound(min);
    const parsedMax = getNumericBound(max);

    const handleStepChange = (direction: number) => {
      const baseValue = resolvedValue ?? parsedMin ?? 0;
      commitValue(
        clampNumber(baseValue + direction * step, parsedMin, parsedMax),
      );
    };

    return (
      <div
        className={cn(
          "flex h-10 w-full items-center rounded-md border border-input bg-background ring-offset-background has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring has-[input:focus-visible]:ring-offset-2",
          disabled && "cursor-not-allowed opacity-50",
          className,
        )}
      >
        <StepButton
          direction="decrement"
          disabled={disabled}
          label={decrementLabel}
          onClick={() => {
            handleStepChange(-1);
          }}
        />
        <NumberInputField
          {...props}
          disabled={disabled}
          onValueChange={(nextValue) => {
            commitValue(
              nextValue === undefined
                ? undefined
                : clampNumber(nextValue, parsedMin, parsedMax),
            );
          }}
          placeholder={placeholder}
          reference={reference}
          resolvedValue={resolvedValue}
        />
        <StepButton
          direction="increment"
          disabled={disabled}
          label={incrementLabel}
          onClick={() => {
            handleStepChange(1);
          }}
        />
      </div>
    );
  },
);

const NumberInput = NumberInputComponent;

export { NumberInput };

function namedNumberInput<TComponent extends object>(
  displayName: string,
  component: TComponent,
): TComponent & { displayName: string };
function namedNumberInput<TComponent extends object, TStatics extends object>(
  displayName: string,
  component: TComponent,
  statics: () => TStatics,
): TComponent & TStatics & { displayName: string };
function namedNumberInput(
  displayName: string,
  component: object,
  statics?: () => object,
): object {
  return Object.assign(component, statics?.(), { displayName });
}

export default NumberInput
