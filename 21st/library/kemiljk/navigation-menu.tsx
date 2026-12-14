import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useState,
} from "react";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
  Ref,
  RefCallback,
  RefObject,
} from "react";
import {
  useFloatingPosition,
  type FloatingAlign,
  type FloatingPlacement,
} from "@/components/ui/navigation-menu-utils/use-floating-position";
import styles from "@/components/ui/navigation-menu-utils/navigation-menu.module.css";

/** Presence-based data attribute: renders `data-foo=""` when true, and is
 * omitted entirely when false, so `[data-foo]` selectors just work in CSS.
 * Inlined from kernel-ui's shared utils/polymorphic.ts (only export this
 * component needs). */
function dataAttr(condition: boolean | undefined): true | undefined {
  return condition ? true : undefined;
}

/** Inlined from kernel-ui's shared utils/polymorphic.ts (only other export
 * this component needs). */
function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as RefObject<T | null>).current = node;
    }
  };
}

interface NavigationMenuItemContextValue {
  contentId: string;
  open: boolean;
  placement: FloatingPlacement;
  align: FloatingAlign;
  anchorRef: RefObject<HTMLButtonElement | null>;
  floatingRef: RefObject<HTMLDivElement | null>;
}

const NavigationMenuItemContext =
  createContext<NavigationMenuItemContextValue | null>(null);

export interface NavigationMenuProps {
  children: ReactNode;
  /** Required: a page can have more than one navigation menu, so each
   * needs its own accessible name. */
  "aria-label": string;
}

/** A real `<nav>` landmark wrapping a real `<ul>`. Each top-level entry is
 * a `NavigationMenuItem`, either a plain link or a trigger that opens a
 * mega-menu panel. */
export function NavigationMenu({
  children,
  "aria-label": ariaLabel,
}: NavigationMenuProps) {
  return (
    <nav aria-label={ariaLabel} className={styles.root}>
      <ul className={styles.list}>{children}</ul>
    </nav>
  );
}

/**
 * Wraps one top-level entry and provides the shared popover id/open-state
 * so `NavigationMenuTrigger` and `NavigationMenuContent` inside it can
 * coordinate without prop drilling. `useFloatingPosition` is called here
 * (once per item that has a panel) rather than inside the trigger or
 * content themselves, since both need the same pair of refs.
 */
export interface NavigationMenuItemProps {
  children: ReactNode;
  /** Which side of the trigger the panel opens on. */
  placement?: FloatingPlacement;
  /** Cross-axis alignment relative to the trigger. */
  align?: FloatingAlign;
  /** Gap between the trigger and the panel, in pixels. */
  offset?: number;
}

export function NavigationMenuItem({
  children,
  placement = "bottom",
  align = "center",
  offset = 8,
}: NavigationMenuItemProps) {
  const contentId = useId();
  const [open, setOpen] = useState(false);
  const { anchorRef, floatingRef } = useFloatingPosition<
    HTMLButtonElement,
    HTMLDivElement
  >({
    open,
    placement,
    align,
    offset,
  });

  // Read the ref inside the effect, not during render — on the first
  // render `floatingRef.current` is always null, so capturing it in the
  // dependency array meant the toggle listener never attached.
  useLayoutEffect(() => {
    const floatingNode = floatingRef.current;
    if (!floatingNode) return;

    function handleToggle(event: Event) {
      setOpen((event as ToggleEvent).newState === "open");
    }

    floatingNode.addEventListener("toggle", handleToggle);
    return () => floatingNode.removeEventListener("toggle", handleToggle);
  }, [floatingRef]);

  return (
    <NavigationMenuItemContext.Provider
      value={{ contentId, open, placement, align, anchorRef, floatingRef }}
    >
      <li className={styles.item}>{children}</li>
    </NavigationMenuItemContext.Provider>
  );
}

export interface NavigationMenuLinkProps extends Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "className"
> {
  href: string;
  children: ReactNode;
}

/** A plain link, for items with no submenu. */
export function NavigationMenuLink({
  children,
  ...rest
}: NavigationMenuLinkProps) {
  return (
    <a {...rest} className={styles.link}>
      {children}
    </a>
  );
}

export interface NavigationMenuTriggerProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "popoverTarget"
> {
  children: ReactNode;
}

/**
 * The clickable label for an item with a submenu. Opens its sibling
 * `NavigationMenuContent` via `popoverTarget`, the native `popover="auto"`
 * + toggle-event mechanism, click-based rather than hover-only so the
 * panel behaves the same on a touchscreen as it does with a mouse.
 */
export function NavigationMenuTrigger({
  children,
  ...rest
}: NavigationMenuTriggerProps) {
  const context = useContext(NavigationMenuItemContext);
  if (!context) {
    throw new Error(
      "NavigationMenuTrigger must be used inside a NavigationMenuItem",
    );
  }
  const { contentId, open, anchorRef } = context;

  return (
    <button
      {...rest}
      ref={anchorRef}
      type="button"
      popoverTarget={contentId}
      aria-haspopup="true"
      aria-expanded={open}
      className={styles.trigger}
    >
      {children}
      <svg
        className={styles.chevron}
        viewBox="0 0 16 16"
        width="16"
        height="16"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 6L8 10L12 6"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}

export interface NavigationMenuContentProps {
  children: ReactNode;
}

/** The mega-menu panel for an item, shown and hidden via the native
 * popover mechanism. */
export function NavigationMenuContent({
  children,
}: NavigationMenuContentProps) {
  const context = useContext(NavigationMenuItemContext);
  if (!context) {
    throw new Error(
      "NavigationMenuContent must be used inside a NavigationMenuItem",
    );
  }
  const { contentId, open, placement, align, floatingRef } = context;

  return (
    <div
      ref={mergeRefs(floatingRef)}
      id={contentId}
      popover="auto"
      data-slot="navigation-menu-content"
      data-placement={placement}
      data-align={align}
      data-open={dataAttr(open)}
      className={styles.content}
    >
      {children}
    </div>
  );
}

export default NavigationMenu;
