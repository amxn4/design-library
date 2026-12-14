"use client"

import * as React from "react"
import { useCallback, useInsertionEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { mergeProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive"
import { Popover as PopoverRoot, PopoverContent as PopoverContentPart, PopoverTrigger as PopoverTriggerPart } from "@ui-sdk/react/popover"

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

// ---- inlined from src/components/atoms/input/input.tsx ----
const Input = /* @__PURE__ */ named(
  "Input",
  ({
    className,
    ref: reference,
    type,
    ...props
  }: React.ComponentProps<"input"> & { ref?: React.Ref<HTMLInputElement> }) => {
    return (
      <input
        className={cn(
          "flex h-10 min-h-[var(--target-min,1.5rem)] w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className,
        )}
        ref={reference}
        type={type}
        {...props}
      />
    );
  },
);

export { Input };

// ---- inlined from src/lib/material.ts ----
/**
 * Surface material of a glass-capable component.
 *
 * The default theme is solid. Glass is opt-in: it applies inside a
 * `data-glass="on"` scope, either on the root (`<html data-glass="on">`) or on
 * one surface. GlassCard, GlassPanel, GlassProgress and LiquidGlass set that
 * attribute on their own root when `material` is `"glass"`, so they stay glass
 * on any page.
 *
 * - `"glass"` (default): inside a glass scope, the page background at the glass
 *   opacity, a backdrop blur, a hairline border and a top highlight
 *   (`vllnt-glass*` classes). Outside a scope the same classes draw the solid
 *   material.
 * - `"solid"`: the `vllnt/material/solid` values (opaque card tint, border
 *   colour hairline, no blur). A solid element makes its whole subtree solid.
 *
 * The browser and the app also switch glass to solid without this prop:
 * `prefers-reduced-transparency`, `prefers-contrast: more`, `forced-colors`,
 * no `backdrop-filter` support and `html[data-glass="off"]`.
 */
export type Material = "glass" | "solid";

/** The `material` prop every glass-capable component accepts. */
export type MaterialProps = {
  /** Surface material. Defaults to `"glass"`, which is glass inside a glass scope and solid elsewhere; `"solid"` opts out of glass. */
  material?: Material;
};

// ---- inlined from src/lib/ui-sdk-dismiss.tsx ----
/**
 * Radix's dismissal callbacks on ui-sdk popups.
 *
 * Radix put `onEscapeKeyDown`, `onPointerDownOutside` and the like on the
 * content, and `event.preventDefault()` kept the popup open. ui-sdk reports
 * every dismissal to the root's `onOpenChange(open, details)`, and
 * `details.cancel()` keeps it open. So the content hands its callbacks to the
 * root, and the root runs them when the popup closes:
 *
 *   // root
 *   const dismiss = useDismissRoot((open) => onOpenChange?.(open));
 *   <DismissContext value={dismiss.ref}>
 *     <PopupRoot onOpenChange={dismiss.handleOpenChange} />
 *   </DismissContext>
 *
 *   // content
 *   useRegisterDismissHandlers({ onEscapeKeyDown, onPointerDownOutside });
 *
 * A root that keeps its callbacks some other way (a menu also needs `loop`)
 * calls `runDismissHandlers` itself.
 */

/**
 * Radix's outside events: the DOM event that caused them sits in
 * `detail.originalEvent`.
 */
type PointerDownOutsideEvent = CustomEvent<{ originalEvent: PointerEvent }>;
type FocusOutsideEvent = CustomEvent<{ originalEvent: FocusEvent }>;

/** The Radix callbacks a content takes; each may call `preventDefault()`. */
type DismissHandlers = {
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onFocusOutside?: (event: FocusOutsideEvent) => void;
  onInteractOutside?: (
    event: FocusOutsideEvent | PointerDownOutsideEvent,
  ) => void;
  onPointerDownOutside?: (event: PointerDownOutsideEvent) => void;
};

/**
 * The mouse press that each synthetic `pointerup` ends (see
 * {@link useEndPressAtOnce}). A Radix outside event carries the press that
 * started the dismissal, not the release that ui-sdk closes on.
 */
const endedPresses = new WeakMap<Event, PointerEvent>();

/** The presses that already got their synthetic `pointerup`, one per press whatever the number of dialogs. */
const releasedPresses = new WeakSet<Event>();

/**
 * The last touch press. ui-sdk closes a popup for a touch press on its click,
 * and Radix's outside event carried the pointer down of that press, so
 * {@link runDismissHandlers} gives the callbacks this one in place of the click.
 */
const touchPress: { current?: PointerEvent } = {};

/** The owners that want touch presses recorded; one listener serves them all. */
const touchWatchers = new Set<object>();

function recordTouchPress(press: PointerEvent): void {
  touchPress.current = press.pointerType === "touch" ? press : undefined;
}

/**
 * Records every touch press on the document while `owner` watches. When the
 * last owner stops, the record goes too, so it holds no detached target.
 *
 * @param owner - Whoever needs the record, like a popup root.
 * @returns A function that stops the watch.
 */
function watchTouchPresses(owner: object): () => void {
  touchWatchers.add(owner);
  document.addEventListener("pointerdown", recordTouchPress, { capture: true });

  return () => {
    touchWatchers.delete(owner);
    if (touchWatchers.size === 0) {
      document.removeEventListener("pointerdown", recordTouchPress, {
        capture: true,
      });
      touchPress.current = undefined;
    }
  };
}

/**
 * Records touch presses for as long as the calling component stays mounted, for a part
 * that passes outside events to {@link runDismissHandlers} without
 * {@link useDismissRoot}, like the navigation menu's root.
 *
 * Building block for the registry shim of `navigation-menu`, with no promise of
 * stability.
 */
function useTouchPressRecord(): void {
  const owner = React.useRef({});
  React.useEffect(() => watchTouchPresses(owner.current), []);
}

/**
 * The press an outside event reports in `detail.originalEvent`, as Radix
 * passed it: the pointer down of a touch press (ui-sdk reports its click),
 * the pointer down of a mouse press that {@link useEndPressAtOnce} released
 * (ui-sdk reports the release), and the event itself otherwise.
 */
function pressBehind(event: Event): Event {
  return (
    endedPresses.get(event) ??
    (event.type === "click" ? touchPress.current : undefined) ??
    event
  );
}

/** What ui-sdk hands `onOpenChange` besides the new state. */
type DismissDetails = {
  cancel: () => void;
  canceled: boolean;
  event?: Event;
  reason: string;
};

/**
 * Runs Radix-style `handlers` on `event` and tells whether one of them called
 * `preventDefault()`. ui-sdk calls it on the event itself first, so
 * `defaultPrevented` cannot tell. `overrides` replace properties the handlers
 * read, such as the `detail` of a Radix outside event.
 */
function callPreventDefault<Handled extends Event>(
  event: Handled,
  handlers: (((event: Handled) => void) | undefined)[],
  overrides: Record<string, unknown> = {},
): boolean {
  let prevented = false;
  const watched = new Proxy(event, {
    get(target, key) {
      if (typeof key === "string" && Object.hasOwn(overrides, key)) {
        return overrides[key];
      }
      if (key === "preventDefault") {
        return () => {
          prevented = true;
          target.preventDefault();
        };
      }
      const value: unknown = Reflect.get(target, key);

      return typeof value === "function"
        ? (value as (...arguments_: unknown[]) => unknown).bind(target)
        : value;
    },
  });
  handlers.forEach((handler) => handler?.(watched));

  return prevented;
}

/**
 * Runs the callbacks that match why the popup closes, with the DOM event
 * ui-sdk reports, and keeps the popup open when one calls `preventDefault()`.
 * Outside callbacks also find that event in `detail.originalEvent`, as Radix
 * passed it.
 */
function runDismissHandlers(
  handlers: DismissHandlers,
  {
    cancel,
    event,
    reason,
  }: Pick<DismissDetails, "cancel" | "event" | "reason">,
): void {
  if (!event) {
    return;
  }
  const matching = {
    "escape-key": [handlers.onEscapeKeyDown],
    "focus-out": [handlers.onFocusOutside, handlers.onInteractOutside],
    "outside-press": [
      handlers.onPointerDownOutside,
      handlers.onInteractOutside,
    ],
  }[reason as "escape-key" | "focus-out" | "outside-press"] as
    | ((event: Event) => void)[]
    | undefined;
  const overrides =
    reason === "escape-key"
      ? {}
      : { detail: { originalEvent: pressBehind(event) } };
  if (matching && callPreventDefault(event, matching, overrides)) {
    cancel();
  }
}

/** Where a content hands its callbacks to the root that owns the open state. */
const DismissContext =
  /* @__PURE__ */ React.createContext<null | React.RefObject<DismissHandlers>>(
    null,
  );

/**
 * The roots that asked to close in the current tick. ui-sdk returns focus to
 * the trigger while the panel still reads `data-state="open"`, and that focus
 * is no "focus outside".
 */
const closingRoots = new WeakSet<object>();

/**
 * Where a dialog root keeps its focus-move flag, for the popups under it to
 * read. Give it a `useRef(false)`. See {@link useDialogFocusMove}.
 */
const DialogFocusMoveContext =
  /* @__PURE__ */ React.createContext<null | React.RefObject<boolean>>(null);

/**
 * Raises a flag for the rest of the current task.
 *
 * @param flag - The flag to raise.
 * @returns A function that lowers the flag and cancels the timer.
 */
function raiseUntilTaskEnds(flag: React.RefObject<boolean>): () => void {
  flag.current = true;
  const timer = setTimeout(() => {
    flag.current = false;
  });

  return () => {
    clearTimeout(timer);
    flag.current = false;
  };
}

/**
 * Calls `onClose` once the panel stops reading `data-state="open"`.
 *
 * @param panel - The panel element.
 * @param onClose - What to run when the panel closes.
 * @returns A function that stops the watch.
 */
function watchPanelClose(panel: HTMLElement, onClose: () => void): () => void {
  const observer = new MutationObserver(() => {
    if (panel.getAttribute("data-state") !== "open") {
      observer.disconnect();
      onClose();
    }
  });
  observer.observe(panel, { attributeFilter: ["data-state"] });

  return () => {
    observer.disconnect();
  };
}

/**
 * Raises `moving` for the first focus that lands in the panel each time it
 * opens. A panel that stays mounted while closed (`forceMount`) opens again
 * with the same element, so closing it re-arms the flag. Focus that reaches a
 * closed panel raises nothing.
 *
 * @param panel - The panel element, once rendered.
 * @param moving - The flag the dialog root holds.
 * @returns A function that stops listening and lowers the flag.
 */
function raiseOnFirstFocus(
  panel: React.RefObject<HTMLElement | null>,
  moving: React.RefObject<boolean>,
): () => void {
  let flagged: HTMLElement | null = null;
  let lower: (() => void) | undefined;
  let unwatch: (() => void) | undefined;
  const flag = (event: FocusEvent): void => {
    const element = panel.current;
    if (
      !element ||
      element === flagged ||
      element.getAttribute("data-state") !== "open" ||
      !(event.target instanceof Node) ||
      !element.contains(event.target)
    ) {
      return;
    }
    flagged = element;
    lower = raiseUntilTaskEnds(moving);
    unwatch?.();
    unwatch = watchPanelClose(element, () => {
      flagged = null;
    });
  };
  document.addEventListener("focusin", flag, { capture: true });

  return () => {
    document.removeEventListener("focusin", flag, { capture: true });
    unwatch?.();
    lower?.();
  };
}

/**
 * The panel's side of {@link DialogFocusMoveContext}. A popup that is already
 * open when its dialog takes focus (`<Popover defaultOpen>` in a dialog) would
 * otherwise close on that first move, which lands outside the popup and is no
 * choice of the user. The first focus that lands in a panel, whoever moves it
 * (ui-sdk's own initial focus, a touch open, a caller's `initialFocus`, an
 * `autoFocus` field), flags the move until its event has gone through, and the
 * popups' roots keep their popup open meanwhile. A later focus move out of the
 * popup still closes it. A panel that stays mounted while closed flags again
 * each time it opens.
 *
 * The listener sits on the document in the capture phase, ahead of ui-sdk's
 * own. It starts in a layout effect, which runs before the microtask in which
 * ui-sdk moves focus. Unmounting the panel stops the listener and clears the
 * flag.
 *
 * @param panel - The panel element, once rendered.
 */
function useDialogFocusMove(panel: React.RefObject<HTMLElement | null>): void {
  const moving = React.use(DialogFocusMoveContext);
  React.useLayoutEffect(
    () => (moving ? raiseOnFirstFocus(panel, moving) : undefined),
    [moving, panel],
  );
}

/** Hands the content's callbacks to the root, which runs them on dismissal. */
function useRegisterDismissHandlers(handlers: DismissHandlers): void {
  const registryRef = React.use(DismissContext);
  React.useEffect(() => {
    if (registryRef) {
      registryRef.current = handlers;
    }
  });
}

/** The element {@link restoreFocus} gave focus back to, until it loses it. */
let restoredFocus: HTMLElement | undefined;

/**
 * Gives focus back to `element` as a closing popup does, the way ui-sdk
 * returns it: a tooltip or hover card around `element` does not open for it.
 * A plain `focus()` right after Enter counts as focus from the keyboard, which
 * opens them. This holds until `element` loses focus, so focus the keyboard
 * brings back later opens them as usual. Like a plain `focus()`, it scrolls
 * `element` into view when the page scrolled it out while the popup was open.
 *
 * @param element - Where focus goes back, like the popup's trigger.
 * @example
 * ```tsx
 * function close() {
 *   setOpen(false);
 *   if (triggerRef.current) restoreFocus(triggerRef.current);
 * }
 * ```
 */
function restoreFocus(element: HTMLElement): void {
  restoredFocus = element;
  element.addEventListener(
    "blur",
    () => {
      if (restoredFocus === element) {
        restoredFocus = undefined;
      }
    },
    { once: true },
  );
  element.focus();
  if (document.activeElement !== element) {
    restoredFocus = undefined;
  }
}

/**
 * The root's side: the `ref` for `DismissContext`, and an `onOpenChange` for
 * the ui-sdk root. It runs the registered callbacks when the popup closes and
 * calls `onOpenChange` unless one of them kept the popup open. A popup inside a
 * dialog also stays open when the dialog's own focus move closes it (see
 * {@link useDialogFocusMove}), and one that opens on focus stays closed for
 * focus that {@link restoreFocus} gave back.
 */
function useDismissRoot<Details extends DismissDetails = DismissDetails>(
  onOpenChange?: (open: boolean, details: Details) => void,
) {
  const ref = React.useRef<DismissHandlers>({});
  const dialogMove = React.use(DialogFocusMoveContext);
  useTouchPressRecord();

  return {
    handleOpenChange: (open: boolean, details: Details) => {
      const keepsOpen =
        !open && details.reason === "focus-out" && dialogMove?.current;
      const keepsClosed =
        open &&
        details.reason === "trigger-focus" &&
        restoredFocus !== undefined &&
        restoredFocus === document.activeElement;
      if (keepsOpen || keepsClosed) {
        details.cancel();

        return;
      }
      if (!open) {
        runDismissHandlers(ref.current, details);
      }
      if (!details.canceled) {
        if (!open) {
          closingRoots.add(ref);
          queueMicrotask(() => {
            closingRoots.delete(ref);
          });
        }
        onOpenChange?.(open, details);
      }
    },
    ref,
  };
}

/**
 * Calls `onFocusOutside` and the focus half of `onInteractOutside` when focus
 * moves out of an open modal panel, as Radix did. ui-sdk reports no such
 * dismissal for a dialog: its focus trap pulls focus back, and a modal never
 * closes on it, so the callbacks observe and nothing more.
 *
 * Give the panel the returned capture handler. It tells focus inside the
 * panel's React tree, a nested dialog in a portal included, from focus outside.
 * Each `focusin` starts from "outside" (a capture listener on the document
 * resets the flag before React runs the handler), so an element that left the
 * page with focus, which fires no `blur`, leaves nothing stale behind.
 *
 * @param handlers - The callbacks the panel took.
 * @param panel - The panel element, once rendered, with `data-state="open"` while open.
 */
function useFocusOutside(
  { onFocusOutside, onInteractOutside }: DismissHandlers,
  panel: () => HTMLElement | null,
): {
  onFocusCapture: () => void;
} {
  const registry = React.use(DismissContext);
  const inside = React.useRef(false);
  const latest = React.useRef({ onFocusOutside, onInteractOutside, panel });
  React.useEffect(() => {
    latest.current = { onFocusOutside, onInteractOutside, panel };
  });
  React.useEffect(() => {
    const reset = (): void => {
      inside.current = false;
    };
    const listen = (event: FocusEvent): void => {
      const { current } = latest;
      if (current.panel()?.getAttribute("data-state") !== "open") {
        return;
      }
      if (inside.current || (registry && closingRoots.has(registry))) {
        return;
      }
      const outside: FocusOutsideEvent = new CustomEvent(
        "dismissableLayer.focusOutside",
        { cancelable: true, detail: { originalEvent: event } },
      );
      current.onFocusOutside?.(outside);
      current.onInteractOutside?.(outside);
    };
    document.addEventListener("focusin", reset, { capture: true });
    document.addEventListener("focusin", listen);

    return () => {
      document.removeEventListener("focusin", reset, { capture: true });
      document.removeEventListener("focusin", listen);
    };
  }, [registry]);

  return {
    onFocusCapture: () => {
      inside.current = true;
    },
  };
}

/**
 * Closes a modal dialog as a mouse press outside it starts, as Radix did. A
 * touch press still closes it on its click, as in Radix. ui-sdk's dialog takes
 * no option for this: its layer records an outside press on the pointer down
 * and closes on the pointer up, so that a text selection dragged out of a
 * field does not close the dialog.
 *
 * The layer has seen the press by the time it reaches the document, and has
 * cancelled it when it records a modal outside press. This listener then
 * sends the layer the `pointerup` that ends that press. The layer closes the
 * dialog (or its handlers keep it open) the way it does for a real release,
 * which then finds no press left to end. A press on the panel gets nothing,
 * though a popup inside the dialog may have cancelled it: that press falls
 * inside the dialog. A press the layer ignores gets nothing either.
 *
 * The release goes to the root element of the page, without bubbling, so the
 * elements and the React handlers of the page never see it. The capture
 * listeners of the window and the document do, and ui-sdk's layer is one of
 * them. A listener on the `<html>` element itself hears it too, in the target
 * phase, as an untrusted `pointerup` ahead of the press. Where the browser has
 * no `PointerEvent`, the dialog closes on the real release.
 *
 * @param panel - The panel element, once rendered, with `data-state="open"` while open.
 */
function useEndPressAtOnce(panel: React.RefObject<HTMLElement | null>): void {
  React.useEffect(() => {
    const end = (press: PointerEvent): void => {
      const target = press.composedPath()[0];
      const element = panel.current;
      if (
        typeof PointerEvent === "undefined" ||
        !target ||
        !press.defaultPrevented ||
        press.pointerType === "touch" ||
        releasedPresses.has(press) ||
        element?.getAttribute("data-state") !== "open" ||
        (target instanceof Node && element.contains(target))
      ) {
        return;
      }
      releasedPresses.add(press);
      const release = new PointerEvent("pointerup", {
        button: press.button,
        clientX: press.clientX,
        clientY: press.clientY,
        isPrimary: press.isPrimary,
        pointerId: press.pointerId,
        pointerType: press.pointerType,
        view: press.view,
      });
      endedPresses.set(release, press);
      element.ownerDocument.documentElement.dispatchEvent(release);
    };
    document.addEventListener("pointerdown", end, { capture: true });

    return () => {
      document.removeEventListener("pointerdown", end, { capture: true });
    };
  }, [panel]);
}

/**
 * Keeps a modal dialog open for a Ctrl+left click, which opens the context
 * menu on macOS, as Radix's did. ui-sdk's dialog layer already ignores every
 * button but the left one, so a right click never reaches this. Call it from
 * the `onPointerDownOutside` of the dialog's panel.
 */
function keepOpenForCtrlClick(event: PointerDownOutsideEvent): void {
  const { button, ctrlKey } = event.detail.originalEvent;
  if (button === 0 && ctrlKey) {
    event.preventDefault();
  }
}

export { callPreventDefault, DialogFocusMoveContext, DismissContext, type DismissDetails, type DismissHandlers, type FocusOutsideEvent, keepOpenForCtrlClick, type PointerDownOutsideEvent, restoreFocus, runDismissHandlers, useDialogFocusMove, useDismissRoot, useEndPressAtOnce, useFocusOutside, useRegisterDismissHandlers, useTouchPressRecord };

// ---- inlined from src/lib/popper.ts ----
/**
 * Placement math for the Radix popper props ui-sdk's positioning has no
 * counterpart for: `avoidCollisions`, `sticky`, `collisionBoundary`, per-side
 * `collisionPadding` and `hideWhenDetached`. Pure functions on viewport
 * coordinates, so they run and test without a DOM. `use-popper.ts` applies the
 * result to a popup.
 */

export type PopperSide = "bottom" | "left" | "right" | "top";
export type PopperAlign = "center" | "end" | "start";

/** A rectangle in viewport pixels. */
export type PopperBox = {
  height: number;
  width: number;
  x: number;
  y: number;
};

/** A point in viewport pixels, like where a right-click landed. */
export type PopperPoint = Pick<PopperBox, "x" | "y">;

/** Space to keep from the boundary: one number for every side, or per side. */
export type PopperPadding = number | Partial<Record<PopperSide, number>>;

export type PopperInput = {
  align: PopperAlign;
  alignOffset: number;
  anchor: PopperBox;
  /** Whether the popup flips to the other side and shifts to stay inside the boundary. */
  avoidCollisions: boolean;
  /** The area the popup stays inside, before padding. */
  boundary: PopperBox;
  /**
   * The area the anchor's own scrolling or clipping ancestors leave visible.
   * `hideWhenDetached` is the one option that reads it: the popup still sits
   * against the anchor wherever that is.
   */
  clip?: PopperBox;
  hideWhenDetached: boolean;
  padding: PopperPadding;
  rtl: boolean;
  side: PopperSide;
  sideOffset: number;
  size: Pick<PopperBox, "height" | "width">;
  /** `"partial"` keeps the popup touching its anchor while it shifts; `"always"` keeps it in the boundary whatever happens to the anchor. */
  sticky: "always" | "partial";
};

export type PopperResult = {
  align: PopperAlign;
  /** Room left on the chosen side, as ui-sdk's `--available-*` variables report it. */
  available: Pick<PopperBox, "height" | "width">;
  /** Whether the anchor has left the boundary, so the popup should hide. */
  hidden: boolean;
  side: PopperSide;
  /** Where the popup's origin sits against the anchor, for scale animations. */
  transformOrigin: PopperPoint;
  x: number;
  y: number;
};

/** Where a popup sits: its corner, the side it opens on and the alignment used there. */
type Placement = { align: PopperAlign; point: PopperPoint; side: PopperSide };

type Edges = { bottom: number; left: number; right: number; top: number };

const OPPOSITE: Record<PopperSide, PopperSide> = {
  bottom: "top",
  left: "right",
  right: "left",
  top: "bottom",
};

const OVERFLOW: Record<PopperSide, (box: PopperBox, edges: Edges) => number> = {
  bottom: (box, edges) => box.y + box.height - edges.bottom,
  left: (box, edges) => edges.left - box.x,
  right: (box, edges) => box.x + box.width - edges.right,
  top: (box, edges) => edges.top - box.y,
};

const isVertical = (side: PopperSide): boolean =>
  side === "top" || side === "bottom";

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), Math.max(min, max));

/**
 * The padding of every side as numbers.
 *
 * @param padding - A number for all sides, or the sides to pad.
 */
export function paddingBySide(
  padding: PopperPadding | undefined,
): Record<PopperSide, number> {
  if (typeof padding === "number") {
    return { bottom: padding, left: padding, right: padding, top: padding };
  }
  return {
    bottom: padding?.bottom ?? 0,
    left: padding?.left ?? 0,
    right: padding?.right ?? 0,
    top: padding?.top ?? 0,
  };
}

/**
 * The one number ui-sdk's own positioning takes as `collisionPadding`: the
 * padding itself, or the widest side of a per-side padding.
 *
 * @param padding - The caller's `collisionPadding`.
 * @param fallback - Used when the caller gave none.
 */
export function uniformPadding(
  padding: PopperPadding | undefined,
  fallback: number,
): number {
  if (padding === undefined) {
    return fallback;
  }
  const sides = paddingBySide(padding);
  return Math.max(sides.top, sides.right, sides.bottom, sides.left);
}

/**
 * The overlap of two boxes. Boxes that do not meet give a box with no width or
 * height, at the larger left and the larger top of the two.
 */
export function intersect(first: PopperBox, second: PopperBox): PopperBox {
  const left = Math.max(first.x, second.x);
  const top = Math.max(first.y, second.y);
  const right = Math.min(first.x + first.width, second.x + second.width);
  const bottom = Math.min(first.y + first.height, second.y + second.height);
  return {
    height: Math.max(0, bottom - top),
    width: Math.max(0, right - left),
    x: left,
    y: top,
  };
}

/** The coordinate on the axis that crosses the anchor's edge: below, above, right of or left of it. */
function sidePosition(input: PopperInput, side: PopperSide): number {
  const { anchor, sideOffset, size } = input;
  if (side === "bottom") {
    return anchor.y + anchor.height + sideOffset;
  }
  if (side === "top") {
    return anchor.y - size.height - sideOffset;
  }
  if (side === "right") {
    return anchor.x + anchor.width + sideOffset;
  }
  return anchor.x - size.width - sideOffset;
}

/** The coordinate along the anchor's edge, from the alignment. */
function alignedPosition(
  input: PopperInput,
  side: PopperSide,
  align: PopperAlign,
): number {
  const { alignOffset, anchor, size } = input;
  const vertical = isVertical(side);
  const start = vertical ? anchor.x : anchor.y;
  const length = vertical ? anchor.width : anchor.height;
  const own = vertical ? size.width : size.height;
  if (align === "start") {
    return start + alignOffset;
  }
  if (align === "center") {
    return start + length / 2 - own / 2 + alignOffset;
  }
  return start + length - own - alignOffset;
}

function placeOn(
  input: PopperInput,
  side: PopperSide,
  align: PopperAlign,
): PopperPoint {
  const across = sidePosition(input, side);
  const along = alignedPosition(input, side, align);
  return isVertical(side) ? { x: along, y: across } : { x: across, y: along };
}

function insideEdges(boundary: PopperBox, padding: PopperPadding): Edges {
  const sides = paddingBySide(padding);
  return {
    bottom: boundary.y + boundary.height - sides.bottom,
    left: boundary.x + sides.left,
    right: boundary.x + boundary.width - sides.right,
    top: boundary.y + sides.top,
  };
}

/** The popup's box with its corner at `point`. */
const boxAt = (input: PopperInput, point: PopperPoint): PopperBox => ({
  ...input.size,
  ...point,
});

/** `start` and `end` swap under right-to-left on a popup above or below its anchor. */
function logicalAlign(input: PopperInput): PopperAlign {
  if (!input.rtl || !isVertical(input.side) || input.align === "center") {
    return input.align;
  }
  return input.align === "start" ? "end" : "start";
}

/** The other side of the anchor, when the wanted one overflows and the other overflows less. */
function flip(input: PopperInput, edges: Edges, wanted: Placement): Placement {
  const over = OVERFLOW[wanted.side](boxAt(input, wanted.point), edges);
  if (over <= 0) {
    return wanted;
  }
  const side = OPPOSITE[wanted.side];
  const point = placeOn(input, side, wanted.align);
  const otherOver = OVERFLOW[side](boxAt(input, point), edges);
  return otherOver < over ? { ...wanted, point, side } : wanted;
}

/** Slides the popup along its anchor's edge to stay inside the boundary. */
function shift(
  input: PopperInput,
  edges: Edges,
  placement: Placement,
): PopperPoint {
  const { anchor, size, sticky } = input;
  const { point, side } = placement;
  const vertical = isVertical(side);
  const inside = vertical
    ? clamp(point.x, edges.left, edges.right - size.width)
    : clamp(point.y, edges.top, edges.bottom - size.height);
  const touching = vertical
    ? clamp(inside, anchor.x - size.width, anchor.x + anchor.width)
    : clamp(inside, anchor.y - size.height, anchor.y + anchor.height);
  const along = sticky === "always" ? inside : touching;
  return vertical ? { x: along, y: point.y } : { x: point.x, y: along };
}

function roomOn(
  side: PopperSide,
  input: PopperInput,
  edges: Edges,
): PopperResult["available"] {
  const { anchor, sideOffset } = input;
  const full = {
    height: edges.bottom - edges.top,
    width: edges.right - edges.left,
  };
  const room = {
    bottom: {
      ...full,
      height: edges.bottom - (anchor.y + anchor.height + sideOffset),
    },
    left: { ...full, width: anchor.x - sideOffset - edges.left },
    right: {
      ...full,
      width: edges.right - (anchor.x + anchor.width + sideOffset),
    },
    top: { ...full, height: anchor.y - sideOffset - edges.top },
  }[side];
  return { height: Math.max(0, room.height), width: Math.max(0, room.width) };
}

function originOn(input: PopperInput, placement: Placement): PopperPoint {
  const { anchor, size } = input;
  const { align, point, side } = placement;
  const vertical = isVertical(side);
  const start = vertical ? anchor.x - point.x : anchor.y - point.y;
  const length = vertical ? anchor.width : anchor.height;
  const along = start + { center: length / 2, end: length, start: 0 }[align];
  const far = vertical ? size.height : size.width;
  const across = side === "bottom" || side === "right" ? 0 : far;
  return vertical ? { x: along, y: across } : { x: across, y: along };
}

/** The anchor lies entirely beyond one edge of the area, as Radix's `referenceHidden`. */
function anchorDetached(anchor: PopperBox, edges: Edges): boolean {
  return (
    anchor.y + anchor.height <= edges.top ||
    anchor.y >= edges.bottom ||
    anchor.x + anchor.width <= edges.left ||
    anchor.x >= edges.right
  );
}

/**
 * Places a popup against its anchor the way Radix's popper did: on the wanted
 * side and alignment, flipped to the other side when it overflows there and
 * fits better, then shifted along the anchor to stay inside the boundary.
 *
 * @param input - The anchor, the popup's size, the boundary and the options.
 * @returns The popup's top-left corner and what ended up chosen.
 */
export function computePopper(input: PopperInput): PopperResult {
  const edges = insideEdges(input.boundary, input.padding);
  const align = logicalAlign(input);
  const wanted: Placement = {
    align,
    point: placeOn(input, input.side, align),
    side: input.side,
  };
  const flipped = input.avoidCollisions ? flip(input, edges, wanted) : wanted;
  const placement = input.avoidCollisions
    ? { ...flipped, point: shift(input, edges, flipped) }
    : flipped;
  const visible = input.clip
    ? insideEdges(intersect(input.boundary, input.clip), input.padding)
    : edges;

  return {
    align: input.align,
    available: roomOn(placement.side, input, edges),
    hidden: input.hideWhenDetached && anchorDetached(input.anchor, visible),
    side: placement.side,
    transformOrigin: originOn(input, placement),
    x: placement.point.x,
    y: placement.point.y,
  };
}

// ---- inlined from src/lib/use-popper.ts ----
/** Anything with a rectangle: the Radix `Measurable`, as `PopoverAnchor`'s `virtualRef` holds. */
export type PopperMeasurable = {
  getBoundingClientRect: () => {
    height: number;
    width: number;
    x: number;
    y: number;
  };
};

/** What a popup sits against: an element, a measurable, or a point. */
export type PopperAnchorTarget = Element | PopperMeasurable | PopperPoint;

/** What an anchor function may return: a target, or nothing yet. */
type PopperAnchorSource = null | PopperAnchorTarget | undefined;

/**
 * Radix's popper props on a content part. ui-sdk's own positioning has no
 * counterpart for them, so `usePopper` places the popup once the caller sets
 * any of them to a non-default value.
 */
export type PopperProps = {
  /**
   * Whether the popup flips to the other side and shifts to stay inside the
   * boundary. `false` keeps it where `side` and `align` put it.
   * Defaults to `true`.
   */
  avoidCollisions?: boolean;
  /**
   * Element(s) the popup stays inside, next to the viewport. Defaults to the
   * viewport alone.
   */
  collisionBoundary?: (Element | null)[] | Element | null;
  /**
   * Space to keep from the boundary: a number for every side, or per side.
   * Defaults to `0`.
   */
  collisionPadding?: PopperPadding;
  /** Hides the popup once its anchor has left the boundary. Defaults to `false`. */
  hideWhenDetached?: boolean;
  /**
   * `"partial"` keeps the popup touching its anchor while it shifts;
   * `"always"` keeps it in the boundary even when the anchor is out of it.
   * Defaults to `"partial"`.
   */
  sticky?: "always" | "partial";
  /**
   * When the popup follows its anchor: `"optimized"` on scroll, resize and size
   * changes, `"always"` on every animation frame. Defaults to `"optimized"`.
   */
  updatePositionStrategy?: "always" | "optimized";
};

type PopperConfig = PopperProps & {
  align: PopperAlign;
  alignOffset?: number;
  /**
   * What the popup sits against, or a function that returns it on each
   * placement. Without one, the popup sits against its trigger.
   */
  anchor?: (() => PopperAnchorSource) | null | PopperAnchorTarget;
  /** `"start"` and `"end"` follow the reading direction, as in ui-sdk. */
  side: "end" | "start" | PopperSide;
  sideOffset: number;
};

function physicalSide(side: PopperConfig["side"], rtl: boolean): PopperSide {
  if (side === "start") {
    return rtl ? "right" : "left";
  }
  if (side === "end") {
    return rtl ? "left" : "right";
  }
  return side;
}

const CONTENT_SUFFIX = "-content";
const TRIGGER_SUFFIX = "-trigger";

/** Whether `value` is an element. A server has no `Element`, and nothing there is one. */
function isElement(value: unknown): value is Element {
  return typeof Element !== "undefined" && value instanceof Element;
}

function boundariesOf(props: PopperProps): Element[] {
  const { collisionBoundary } = props;
  const list = Array.isArray(collisionBoundary)
    ? collisionBoundary
    : [collisionBoundary];
  return list.filter(isElement);
}

/** Whether a prop moves the popup's placement away from what ui-sdk does by default. */
function isEngaged(props: PopperProps): boolean {
  return (
    props.avoidCollisions === false ||
    props.sticky === "always" ||
    props.hideWhenDetached === true ||
    props.updatePositionStrategy === "always" ||
    typeof props.collisionPadding === "object" ||
    boundariesOf(props).length > 0
  );
}

const POINTS_AT_POPUP = "[aria-controls],[aria-describedby],[aria-labelledby]";

/** The element with this id. An attribute selector takes any id, even one with `:` or `«`. */
function byId(root: Document, id: string): Element | undefined {
  const quoted = id.replaceAll(/["\\]/g, (char) => `\\${char}`);
  return root.querySelector(`[id="${quoted}"]`) ?? undefined;
}

/**
 * The trigger of a popup. ui-sdk names a popup `<id>-content` and its trigger
 * `<id>-trigger`; a trigger without that id (a tooltip's) still points at the
 * popup with `aria-controls`, `aria-describedby` or `aria-labelledby`.
 */
function triggerOf(popup: HTMLElement): Element | undefined {
  if (!popup.id) {
    return undefined;
  }
  const named = popup.id.endsWith(CONTENT_SUFFIX)
    ? byId(
        popup.ownerDocument,
        `${popup.id.slice(0, -CONTENT_SUFFIX.length)}${TRIGGER_SUFFIX}`,
      )
    : undefined;
  if (named) {
    return named;
  }
  const pointing = popup.ownerDocument.querySelectorAll(POINTS_AT_POPUP);
  return [...pointing].find((candidate) =>
    ["aria-controls", "aria-describedby", "aria-labelledby"].some((name) =>
      candidate.getAttribute(name)?.split(/\s+/).includes(popup.id),
    ),
  );
}

function boxOf(target: PopperAnchorSource): PopperBox | undefined {
  if (!target) {
    return undefined;
  }
  if ("getBoundingClientRect" in target) {
    const { height, width, x, y } = target.getBoundingClientRect();
    return { height, width, x, y };
  }
  return { height: 0, width: 0, x: target.x, y: target.y };
}

function viewportOf(view: Window): PopperBox {
  const visual = view.visualViewport;
  return {
    height: visual?.height ?? view.document.documentElement.clientHeight,
    width: visual?.width ?? view.document.documentElement.clientWidth,
    x: visual?.offsetLeft ?? 0,
    y: visual?.offsetTop ?? 0,
  };
}

/** What a style or an attribute holds, or `undefined` when it has no value. */
type Stored = string | undefined;

/** One property of the popup the engine writes: an inline style, or an attribute. */
type SlotUsePopper = {
  /** The value now there. */
  current: () => Stored;
  /** Whether the value carries `!important`, which is how the engine writes styles. */
  important: () => boolean;
  /** Puts back a value `current` returned earlier. `undefined` removes it. */
  restore: (value: Stored) => void;
  set: (value: string) => void;
};

function styleSlot(element: HTMLElement, name: string): SlotUsePopper {
  return {
    current: () => {
      const value = element.style.getPropertyValue(name);
      return value === "" ? undefined : value;
    },
    important: () => element.style.getPropertyPriority(name) === "important",
    restore: (value) => {
      if (value === undefined) {
        element.style.removeProperty(name);
      } else {
        element.style.setProperty(name, value);
      }
    },
    set: (value) => {
      element.style.setProperty(name, value, "important");
    },
  };
}

function attributeSlot(element: HTMLElement, name: string): SlotUsePopper {
  return {
    current: () => element.getAttribute(name) ?? undefined,
    important: () => true,
    restore: (value) => {
      if (value === undefined) {
        element.removeAttribute(name);
      } else {
        element.setAttribute(name, value);
      }
    },
    set: (value) => {
      element.setAttribute(name, value);
    },
  };
}

/**
 * Writes to the popup and remembers what each property held before. Styles go
 * in as important, so they win over what ui-sdk writes after. Whatever ui-sdk
 * wrote last is what `release` puts back, so a popup the engine lets go of is
 * where ui-sdk left it.
 */
function writer(element: HTMLElement) {
  const written = new Map<
    string,
    { before: Stored; mine: string; slot: SlotUsePopper }
  >();

  const put = (key: string, slot: SlotUsePopper, value: string): void => {
    const known = written.get(key);
    const current = slot.current();
    const still =
      current !== undefined && known?.mine === current && slot.important();
    if (still && current === value) {
      return;
    }
    written.set(key, {
      before: still ? known?.before : current,
      mine: value,
      slot,
    });
    slot.set(value);
  };

  const release = (key: string): void => {
    const entry = written.get(key);
    if (entry) {
      entry.slot.restore(entry.before);
      written.delete(key);
    }
  };

  return {
    attribute: (name: string, value: string): void => {
      put(`attribute:${name}`, attributeSlot(element, name), value);
    },
    /** Puts back every property this writer set. */
    releaseAll: (): void => {
      [...written.keys()].forEach(release);
    },
    style: (name: string, value: string): void => {
      put(`style:${name}`, styleSlot(element, name), value);
    },
    unstyle: (name: string): void => {
      release(`style:${name}`);
    },
  };
}

/** Whether the element's overflow cuts off what sticks out of it. */
function cutsOff(style: CSSStyleDeclaration): boolean {
  return (
    /auto|clip|hidden|overlay|scroll/.test(
      `${style.overflow} ${style.overflowX} ${style.overflowY}`,
    ) &&
    style.display !== "contents" &&
    style.display !== "inline"
  );
}

/** The ancestors of `node` below `<body>`, nearest first. */
function ancestorsOf(node: Element): Element[] {
  const parent = node.parentElement;
  const { body, documentElement } = node.ownerDocument;
  return parent && parent !== body && parent !== documentElement
    ? [parent, ...ancestorsOf(parent)]
    : [];
}

/** The box inside `node`'s border that its overflow leaves visible. */
function visibleInside(node: Element): PopperBox {
  const { x, y } = node.getBoundingClientRect();
  return {
    height: node.clientHeight,
    width: node.clientWidth,
    x: x + node.clientLeft,
    y: y + node.clientTop,
  };
}

/** A box, or `undefined` when nothing clips yet. */
type Visible = PopperBox | undefined;

/** Where the walk up from the anchor stands: what is visible so far, and which ancestors still count. */
type ClipWalk = {
  area: Visible;
  /** Stays `true` from a fixed ancestor on: nothing above it clips the anchor. */
  done: boolean;
  /** Stays `true` while the nearest positioned ancestor is the containing block to find. */
  escaping: boolean;
};

/**
 * The part of the page the anchor's `overflow` ancestors leave visible. The
 * viewport does not count here, because the boundary already holds it. An anchor with
 * `position: absolute` skips the ancestors that are not positioned: they are
 * not its containing block, so they do not clip it. A fixed anchor has no
 * clipping ancestors.
 */
function clipOf(anchor: Element, view: Window): PopperBox | undefined {
  const own = view.getComputedStyle(anchor).position;
  if (own === "fixed") {
    return undefined;
  }
  return ancestorsOf(anchor).reduce<ClipWalk>(
    (walk, node) => {
      const style = view.getComputedStyle(node);
      if (walk.done || (walk.escaping && style.position === "static")) {
        return walk;
      }
      const inner = cutsOff(style) ? visibleInside(node) : undefined;
      return {
        area:
          inner && walk.area
            ? intersect(walk.area, inner)
            : (inner ?? walk.area),
        done: style.position === "fixed",
        escaping: style.position === "absolute",
      };
    },
    { area: undefined, done: false, escaping: own === "absolute" },
  ).area;
}

/**
 * Places `element` against its anchor and keeps it there, over ui-sdk's own
 * placement: this code overwrites whatever ui-sdk writes to the popup's
 * position right after, before the browser paints. `update` places it again
 * and follows the current `updatePositionStrategy`; `stop` lets go of the popup
 * and gives back what the engine wrote.
 *
 * The popup sits in the frame of the viewport: in the top layer, or fixed in a
 * portal at the end of `<body>`. Inside a container with a scale or a
 * transform (a `container` prop pointing at one) it lands offset; ui-sdk
 * corrects that with a helper it does not export. Leave the popper props at
 * their defaults in such a container.
 */
function engage(
  element: HTMLElement,
  read: () => PopperConfig,
): { stop: () => void; update: () => void } {
  const write = writer(element);
  let detached = false;
  let trigger: Element | undefined;

  const targetOf = (config: PopperConfig): PopperAnchorSource => {
    const chosen =
      typeof config.anchor === "function" ? config.anchor() : config.anchor;
    if (chosen) {
      return chosen;
    }
    if (!trigger?.isConnected) {
      trigger = triggerOf(element);
    }
    return trigger;
  };

  const apply = (): void => {
    if (element.hidden || !element.isConnected) {
      return;
    }
    const size = { height: element.offsetHeight, width: element.offsetWidth };
    if (size.width === 0 && size.height === 0) {
      return;
    }
    const config = read();
    const target = targetOf(config);
    const anchor = boxOf(target);
    if (!anchor) {
      return;
    }
    const view = element.ownerDocument.defaultView ?? window;
    const boundaries = boundariesOf(config);
    const boundary = boundaries.reduce(
      (area, node) => intersect(area, node.getBoundingClientRect()),
      viewportOf(view),
    );
    const rtl = view.getComputedStyle(element).direction === "rtl";
    const result = computePopper({
      align: config.align,
      alignOffset: config.alignOffset ?? 0,
      anchor,
      avoidCollisions: config.avoidCollisions !== false,
      boundary,
      clip:
        config.hideWhenDetached === true &&
        boundaries.length === 0 &&
        isElement(target)
          ? clipOf(target, view)
          : undefined,
      hideWhenDetached: config.hideWhenDetached === true,
      padding: config.collisionPadding ?? 0,
      rtl,
      side: physicalSide(config.side, rtl),
      sideOffset: config.sideOffset,
      size,
      sticky: config.sticky ?? "partial",
    });
    write.style("left", `${result.x}px`);
    write.style("top", `${result.y}px`);
    write.attribute("data-side", result.side);
    write.attribute("data-align", result.align);
    write.style("--available-width", `${result.available.width}px`);
    write.style("--available-height", `${result.available.height}px`);
    write.style(
      "--transform-origin",
      `${Math.round(result.transformOrigin.x)}px ${Math.round(result.transformOrigin.y)}px`,
    );
    if (result.hidden) {
      write.style("visibility", "hidden");
      write.style("pointer-events", "none");
      detached = true;
    } else if (detached) {
      write.unstyle("visibility");
      write.unstyle("pointer-events");
      detached = false;
    }
  };

  const view = element.ownerDocument.defaultView ?? window;
  const observer = new MutationObserver(apply);
  observer.observe(element, {
    attributeFilter: ["data-align", "data-side", "hidden", "style"],
    attributes: true,
  });
  const resize =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(apply)
      : undefined;
  resize?.observe(element);
  view.addEventListener("resize", apply);
  const scroll = (event: Event): void => {
    if (event.target instanceof view.Node && element.contains(event.target)) {
      return;
    }
    apply();
  };
  view.addEventListener("scroll", scroll, { capture: true, passive: true });
  let frame: number | undefined;
  const follow = (): void => {
    apply();
    frame = view.requestAnimationFrame(follow);
  };
  const update = (): void => {
    const always = read().updatePositionStrategy === "always";
    if (always && frame === undefined) {
      frame = view.requestAnimationFrame(follow);
    } else if (!always && frame !== undefined) {
      view.cancelAnimationFrame(frame);
      frame = undefined;
    }
    apply();
  };
  update();

  return {
    stop: () => {
      observer.disconnect();
      resize?.disconnect();
      view.removeEventListener("resize", apply);
      view.removeEventListener("scroll", scroll, { capture: true });
      if (frame !== undefined) {
        view.cancelAnimationFrame(frame);
      }
      write.releaseAll();
    },
    update,
  };
}

/**
 * Radix's popper props for a popup built on ui-sdk. While every prop keeps its
 * default this does nothing and ui-sdk places the popup. Once one changes,
 * this hook places the popup (flip, shift, boundary, per-side padding,
 * detach) and follows its anchor on scroll, resize and size changes, or on
 * every frame with `updatePositionStrategy="always"`.
 *
 * The popup's anchor is `config.anchor`, else its trigger. Give the popup the
 * returned `ref` and ui-sdk the returned `collisionPadding`.
 *
 * @param config - The placement the caller asked for, with the content's defaults.
 * @param fallbackPadding - ui-sdk's `collisionPadding` when the caller set none.
 * @param ref - The caller's own ref for the popup. The returned `ref` sets it too.
 */
export function usePopper<TTarget extends HTMLElement>(
  config: PopperConfig,
  fallbackPadding: number,
  ref?: React.Ref<TTarget>,
): { collisionPadding: number; ref: React.RefCallback<TTarget> } {
  const engaged = isEngaged(config);
  const latest = React.useRef(config);
  const running = React.useRef<ReturnType<typeof engage>>(undefined);
  const popup = React.useRef<null | TTarget>(null);
  const empty = React.useRef<null | TTarget>(null);
  const given = React.useRef(ref);

  React.useEffect(() => {
    latest.current = config;
    running.current?.update();
  });

  /**
   * The caller's ref may be a new function on every render (an inline one), and
   * the returned ref must not follow it: a new ref would stop and rebuild the
   * engine each time. So when the caller's ref changes, this effect lets the
   * old one go (it gets `empty`, which stays `null`) and gives the new one the
   * popup, as React does for any ref.
   */
  React.useLayoutEffect(() => {
    if (given.current !== ref) {
      assignRef(given.current, empty.current);
      given.current = ref;
      assignRef(ref, popup.current);
    }
  }, [ref]);

  const popupRef = React.useCallback(
    (element: null | TTarget) => {
      popup.current = element;
      assignRef(given.current, element);
      running.current?.stop();
      running.current =
        element && engaged ? engage(element, () => latest.current) : undefined;
    },
    [engaged],
  );

  return {
    collisionPadding: uniformPadding(config.collisionPadding, fallbackPadding),
    ref: popupRef,
  };
}

/**
 * Takes the popper props out of a content part's props, so the rest can go to
 * the part without them.
 *
 * @param props - The content part's props.
 * @returns `popper` holds the popper props, `rest` everything else.
 */
export function splitPopperProps<TProps extends PopperProps>(
  props: TProps,
): { popper: PopperProps; rest: Omit<TProps, keyof PopperProps> } {
  const {
    avoidCollisions,
    collisionBoundary,
    collisionPadding,
    hideWhenDetached,
    sticky,
    updatePositionStrategy,
    ...rest
  } = props;
  return {
    popper: {
      avoidCollisions,
      collisionBoundary,
      collisionPadding,
      hideWhenDetached,
      sticky,
      updatePositionStrategy,
    },
    rest,
  };
}

// ---- inlined from src/components/atoms/popover/popover.tsx ----
/** ui-sdk's own `collisionPadding` for a popover, which a `collisionPadding` from the caller replaces. */
const SDK_COLLISION_PADDING = 8;

type AnchorContextValue = {
  anchor: null | PopperAnchorTarget;
  setAnchor: (target: null | PopperAnchorTarget) => void;
};

const AnchorContext =
  /* @__PURE__ */ React.createContext<AnchorContextValue | null>(null);

/** Holds the open state. Renders no element. */
const Popover = /* @__PURE__ */ named(
  "Popover",
  ({ onOpenChange, ...props }: React.ComponentProps<typeof PopoverRoot>) => {
    const [anchor, setAnchor] = React.useState<null | PopperAnchorTarget>(null);
    const value = React.useMemo(() => ({ anchor, setAnchor }), [anchor]);
    const dismiss = useDismissRoot(onOpenChange);

    return (
      <AnchorContext value={value}>
        <DismissContext value={dismiss.ref}>
          <PopoverRoot onOpenChange={dismiss.handleOpenChange} {...props} />
        </DismissContext>
      </AnchorContext>
    );
  },
);

type TriggerProps = ButtonValueProps &
  Omit<React.ComponentProps<typeof PopoverTriggerPart>, "render"> & {
    asChild?: boolean;
  };

const PopoverTrigger = /* @__PURE__ */ named(
  "PopoverTrigger",
  ({ asChild, children, ...props }: TriggerProps) => {
    const slot = asChildProps({ asChild, children });

    return (
      <PopoverTriggerPart
        render={withDataAttributes("button", openState, slot.render)}
        {...props}
      >
        {slot.children}
      </PopoverTriggerPart>
    );
  },
);

/**
 * Positions the content against this element instead of the trigger. With
 * `virtualRef` it renders nothing and the content sits against what the ref
 * holds: any object with a `getBoundingClientRect()`.
 */
const PopoverAnchor = /* @__PURE__ */ named(
  "PopoverAnchor",
  ({
    asChild,
    children,
    ref,
    virtualRef,
    ...props
  }: React.HTMLAttributes<HTMLDivElement> & {
    asChild?: boolean;
    ref?: React.Ref<HTMLDivElement>;
    virtualRef?: React.RefObject<null | PopperMeasurable>;
  }) => {
    const setAnchor = React.use(AnchorContext)?.setAnchor;
    const [element, anchorReference] = useElementRef(ref);
    React.useEffect(() => {
      setAnchor?.(virtualRef?.current ?? element);
    });
    React.useEffect(
      () => () => {
        setAnchor?.(null);
      },
      [setAnchor],
    );

    if (virtualRef) {
      return null;
    }

    return asChild ? (
      <Slot ref={anchorReference} {...props}>
        {children}
      </Slot>
    ) : (
      <div ref={anchorReference} {...props}>
        {children}
      </div>
    );
  },
);

type ContentProps = DismissHandlers &
  MaterialProps &
  PopperProps &
  Omit<
    React.ComponentProps<typeof PopoverContentPart>,
    "collisionPadding" | "render"
  > & {
    asChild?: boolean;
    /**
     * Radix-compatible, no effect: ui-sdk's popover closes on the press, not on
     * the click that follows it.
     */
    deferPointerDownOutside?: boolean;
    /** Keeps the panel in the page while closed, like Radix's `forceMount`. */
    forceMount?: boolean;
    /** Radix-compatible: `preventDefault()` keeps focus where the handler put it. */
    onCloseAutoFocus?: (event: Event) => void;
    /** Radix-compatible: `preventDefault()` keeps focus where the handler put it. */
    onOpenAutoFocus?: (event: Event) => void;
  };

/**
 * The data attributes of the panel. Radix gave the content no name of its own,
 * so an `aria-label` named it. ui-sdk labels it by the trigger, so this drops
 * that label when the caller names the panel.
 */
function nameAttributes(
  props: Pick<ContentProps, "aria-label" | "aria-labelledby">,
): (state: { open: boolean }) => DataAttributes {
  const hasOwnName =
    props["aria-label"] !== undefined && props["aria-labelledby"] === undefined;

  return (state) => ({
    ...openState(state),
    ...(hasOwnName ? { "aria-labelledby": undefined } : {}),
  });
}

/**
 * Popover panel. It renders as `role="dialog"`, so give it an accessible
 * name with `aria-label` or `aria-labelledby` (WAI-ARIA dialog pattern).
 */
const PopoverContent = /* @__PURE__ */ named(
  "PopoverContent",
  ({
    align = "center",
    asChild,
    children,
    className,
    deferPointerDownOutside: _deferPointerDownOutside,
    finalFocus,
    forceMount,
    initialFocus,
    material = "glass",
    onCloseAutoFocus,
    onEscapeKeyDown,
    onFocusOutside,
    onInteractOutside,
    onOpenAutoFocus,
    onPointerDownOutside,
    ref,
    side = "bottom",
    sideOffset = 4,
    ...props
  }: ContentProps) => {
    const anchor = React.use(AnchorContext)?.anchor ?? undefined;
    const { popper: popperProps, rest } = splitPopperProps(props);
    const [content, contentReference] = useLazyElementRef(ref);
    const popper = usePopper(
      {
        ...popperProps,
        align,
        alignOffset: rest.alignOffset,
        anchor,
        side,
        sideOffset,
      },
      SDK_COLLISION_PADDING,
      contentReference,
    );
    const slot = asChildProps({ asChild, children });
    useRegisterDismissHandlers({
      onEscapeKeyDown,
      onFocusOutside,
      onInteractOutside,
      onPointerDownOutside,
    });

    return (
      <PopoverContentPart
        align={align}
        anchor={anchor}
        className={cn(
          "vllnt-glass-floating vllnt-glass-dense z-50 w-72 rounded-md border p-4 text-popover-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring vllnt-radix-popover data-[state=open]:animate-in data-[closed]:animate-out data-[closed]:fade-out-0 data-[state=open]:fade-in-0 data-[closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          className,
        )}
        collisionPadding={popper.collisionPadding}
        data-material={material}
        finalFocus={
          finalFocus ?? closeAutoFocus(onCloseAutoFocus, () => content.current)
        }
        initialFocus={
          initialFocus ?? openAutoFocus(() => content.current, onOpenAutoFocus)
        }
        keepMounted={forceMount}
        ref={popper.ref}
        render={withDataAttributes("div", nameAttributes(rest), slot.render)}
        side={side}
        sideOffset={sideOffset}
        {...rest}
      >
        {slot.children}
      </PopoverContentPart>
    );
  },
);

export { Popover, PopoverAnchor, PopoverContent, PopoverTrigger };

const presetSwatches: string[] = [
  "#ef4444",
  "#f97316",
  "#f59e0b",
  "#84cc16",
  "#22c55e",
  "#14b8a6",
  "#3b82f6",
  "#6366f1",
  "#a855f7",
  "#ec4899",
  "#64748b",
  "#0f172a",
];

function hexPart(value: number): string {
  return value.toString(16).padStart(2, "0");
}

function toHex(red: number, green: number, blue: number): string {
  return `#${hexPart(red)}${hexPart(green)}${hexPart(blue)}`;
}

function hueChannel(hue: number, offset: number): number {
  const k = (offset + hue / 30) % 12;
  const amount = 0.45;
  const value = 0.5 - amount * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  return Math.round(value * 255);
}

function hueToHex(hue: number): string {
  return toHex(hueChannel(hue, 0), hueChannel(hue, 8), hueChannel(hue, 4));
}

type SwatchGridProps = {
  onSelect: (value: string) => void;
  selected: string;
  swatches: string[];
};

function SwatchGrid({ onSelect, selected, swatches }: SwatchGridProps) {
  return (
    <div className="grid grid-cols-6 gap-2" role="group">
      {keyByOccurrence(swatches, (swatch) => swatch).map(
        ({ item: swatch, key }) => (
          <button
            aria-label={swatch}
            aria-pressed={swatch.toLowerCase() === selected.toLowerCase()}
            className={cn(
              "size-7 rounded-md border outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              swatch.toLowerCase() === selected.toLowerCase() &&
                "ring-2 ring-ring",
            )}
            key={key}
            onClick={() => {
              onSelect(swatch);
            }}
            style={{ backgroundColor: swatch }}
            type="button"
          />
        ),
      )}
    </div>
  );
}

/** Popover colour picker with swatches, a hue slider, and a hex input. */
export type ColorPickerProps = {
  className?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Accessible name of the picker popover dialog. Defaults to "Choose colour". */
  popoverLabel?: string;
  swatches?: string[];
  value?: string;
};

const ColorPicker = /* @__PURE__ */ namedColorPicker(
  "ColorPicker",
  ({
    className,
    defaultValue = "#3b82f6",
    onValueChange,
    popoverLabel = "Choose colour",
    ref,
    swatches = presetSwatches,
    value,
  }: ColorPickerProps & { ref?: React.Ref<HTMLButtonElement> }) => {
    const [currentValue, update] = useControllableState({
      defaultValue,
      onChange: onValueChange,
      value,
    });

    return (
      <Popover>
        <PopoverTrigger asChild>
          <Button
            className={cn("w-full justify-start gap-2 font-normal", className)}
            ref={ref}
            variant="outline"
          >
            <span
              aria-hidden
              className="size-4 rounded-sm border"
              style={{ backgroundColor: currentValue }}
            />
            <span className="uppercase tabular-nums">{currentValue}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label={popoverLabel}
          className="w-56 space-y-3"
        >
          <SwatchGrid
            onSelect={update}
            selected={currentValue}
            swatches={swatches}
          />
          <input
            aria-label="Hue"
            className="h-3 w-full cursor-pointer appearance-none rounded-full"
            max={360}
            min={0}
            onChange={(event) => {
              update(hueToHex(Number(event.target.value)));
            }}
            style={{
              background:
                "linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)",
            }}
            type="range"
          />
          <Input
            aria-label="Hex value"
            onChange={(event) => {
              update(event.target.value);
            }}
            value={currentValue}
          />
        </PopoverContent>
      </Popover>
    );
  },
);

export { ColorPicker };

function namedColorPicker<TComponent extends object>(
  displayName: string,
  component: TComponent,
): TComponent & { displayName: string };
function namedColorPicker<TComponent extends object, TStatics extends object>(
  displayName: string,
  component: TComponent,
  statics: () => TStatics,
): TComponent & TStatics & { displayName: string };
function namedColorPicker(
  displayName: string,
  component: object,
  statics?: () => object,
): object {
  return Object.assign(component, statics?.(), { displayName });
}

export default ColorPicker
