"use client"

import * as React from "react"
import { useCallback, useEffect, useRef, type FocusEvent, type KeyboardEvent } from "react"
import { cn } from "@/lib/utils"
import { mergeProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive"

// ---- inlined from reg/toolbar/vllnt-hit-area.ts ----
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
export const HIT_AREA = "relative ui-hit-area after:absolute after:left-1/2 after:top-1/2 after:size-full after:min-h-[var(--target-min,1.5rem)] after:min-w-[var(--target-min,1.5rem)] after:-translate-x-1/2 after:-translate-y-1/2";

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

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

// The toolbar marks each control it manages. A custom control that the toolbar
// moved out of the tab order (`tabindex="-1"`) no longer matches
// `FOCUSABLE_SELECTOR`, so the mark keeps it reachable by the arrow keys.
const ITEM_SELECTOR = `${FOCUSABLE_SELECTOR},[data-toolbar-item]`;

/**
 * Leaves `current` as the single control of the toolbar in the tab order, or
 * the first enabled control when `current` left the toolbar or got disabled.
 */
function syncTabStops(toolbar: HTMLElement, current: Element | null): void {
  const items = [...toolbar.querySelectorAll<HTMLElement>(ITEM_SELECTOR)];
  const enabled = items.filter(
    (item) => !item.matches(':disabled, [aria-disabled="true"]'),
  );
  const stop = enabled.find((item) => item === current) ?? enabled[0];
  items.forEach((item) => {
    item.dataset.toolbarItem = "";
    item.tabIndex = item === stop ? 0 : -1;
  });
}

/** Orientation shared by the toolbar and its separators. */
export type ToolbarOrientation = "horizontal" | "vertical";

/** Props for the {@link Toolbar} container. */
export type ToolbarProps = {
  /** Layout and arrow-key navigation axis. Defaults to `horizontal`. */
  orientation?: ToolbarOrientation;
} & React.HTMLAttributes<HTMLDivElement>;

/**
 * Horizontal (or vertical) container that groups related controls with
 * `role="toolbar"`. The toolbar is one tab stop: Tab enters on the control
 * that had focus last, and the arrow keys along `orientation`, Home and End
 * move between controls.
 * @example
 * <Toolbar aria-label="Formatting">
 *   <Button>Bold</Button>
 *   <ToolbarSeparator />
 *   <Button>Italic</Button>
 * </Toolbar>
 */
const Toolbar = /* @__PURE__ */ named(
  "Toolbar",
  ({
    className,
    onFocus,
    onKeyDown,
    orientation = "horizontal",
    ref,
    ...props
  }: ToolbarProps & { ref?: React.Ref<HTMLDivElement> }) => {
    const toolbarRef = useRef<HTMLDivElement | null>(null);
    const lastFocusedRef = useRef<Element | null>(null);

    const setRef = useCallback(
      (node: HTMLDivElement | null) => {
        toolbarRef.current = node;
        assignRef(ref, node);
      },
      [ref],
    );

    // Controls come and go, and get disabled, without the toolbar rendering.
    useEffect(() => {
      const toolbar = toolbarRef.current;
      if (!toolbar) return;
      const sync = (): void => {
        syncTabStops(toolbar, lastFocusedRef.current);
      };
      sync();
      const observer = new MutationObserver(sync);
      observer.observe(toolbar, {
        attributeFilter: ["aria-disabled", "disabled"],
        attributes: true,
        childList: true,
        subtree: true,
      });
      return () => {
        observer.disconnect();
      };
    }, []);

    function handleFocus(event: FocusEvent<HTMLDivElement>): void {
      onFocus?.(event);
      if (
        event.target instanceof HTMLElement &&
        event.target.matches("[data-toolbar-item]")
      ) {
        lastFocusedRef.current = event.target;
        syncTabStops(event.currentTarget, event.target);
      }
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>): void {
      onKeyDown?.(event);
      moveRovingFocus(event, ITEM_SELECTOR, { orientation });
    }

    return (
      <div
        aria-orientation={orientation}
        className={cn(
          HIT_AREA_DENSE,
          "flex items-center gap-1 rounded-md border border-border bg-background p-1",
          orientation === "vertical" ? "flex-col" : "flex-row",
          className,
        )}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        ref={setRef}
        role="toolbar"
        {...props}
      />
    );
  },
);

/** Props for the {@link ToolbarSeparator}. */
export type ToolbarSeparatorProps = {
  /** Separator axis. Defaults to `vertical` (for a horizontal toolbar). */
  orientation?: ToolbarOrientation;
} & React.HTMLAttributes<HTMLDivElement>;

/** Visual and semantic divider between groups of toolbar controls. */
const ToolbarSeparator = /* @__PURE__ */ named(
  "ToolbarSeparator",
  ({
    className,
    orientation = "vertical",
    ref,
    ...props
  }: ToolbarSeparatorProps & { ref?: React.Ref<HTMLDivElement> }) => (
    <div
      aria-orientation={orientation}
      className={cn(
        "shrink-0 bg-border",
        orientation === "vertical" ? "mx-1 h-6 w-px" : "my-1 h-px w-full",
        className,
      )}
      ref={ref}
      role="separator"
      {...props}
    />
  ),
);

export { Toolbar, ToolbarSeparator };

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

export default Toolbar
