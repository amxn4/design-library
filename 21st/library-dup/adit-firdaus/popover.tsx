import type {
  HTMLAttributes,
  MouseEvent as ReactMouseEvent,
  ReactNode,
} from "react";
import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { cx } from "./popover-utils/cx";
import { useIsomorphicLayoutEffect } from "./popover-utils/use-isomorphic-layout-effect";
import { useAutoId } from "./popover-utils/use-id";
import { usePressFeedback } from "./popover-utils/use-press-feedback";
import { useReducedMotion } from "./popover-utils/use-reduced-motion";
import {
  FOCUSABLE,
  useDismissLayer,
  useExitDelay,
  useOpenState,
} from "./popover-utils/overlay-index";

/** Which edge of the anchor the panel sits against. */
export type PopoverSide = "top" | "bottom" | "left" | "right";

/** Where the panel sits along that edge. */
export type PopoverAlign = "start" | "center" | "end";

export type PopoverPlacement =
  PopoverSide | `${PopoverSide}-${Exclude<PopoverAlign, "center">}`;

const OPPOSITE: Record<PopoverSide, PopoverSide> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

const DEFAULT_OFFSET = 8;
const VIEWPORT_PADDING = 8;
const ARROW_REACH = 8;
const ARROW_MARGIN = 24;
const EXIT_MS = 150;

export interface FloatingPosition {
  x: number;
  y: number;
  side: PopoverSide;
  align: PopoverAlign;
  anchorOffset: number;
  maxHeight: number;
}

export function placeFloating(
  anchor: DOMRect,
  panel: { width: number; height: number },
  placement: PopoverPlacement,
  gap: number,
  relativeTo?: Element | null,
): FloatingPosition {
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;

  const [preferred, requested] = placement.split("-") as [
    PopoverSide,
    PopoverAlign | undefined,
  ];
  const align: PopoverAlign = requested ?? "center";

  const room: Record<PopoverSide, number> = {
    top: anchor.top - VIEWPORT_PADDING,
    bottom: vh - anchor.bottom - VIEWPORT_PADDING,
    left: anchor.left - VIEWPORT_PADDING,
    right: vw - anchor.right - VIEWPORT_PADDING,
  };

  const vertical = preferred === "top" || preferred === "bottom";
  const needed = (vertical ? panel.height : panel.width) + gap;
  const opposite = OPPOSITE[preferred];

  const side =
    room[preferred] >= needed || room[opposite] <= room[preferred]
      ? preferred
      : opposite;

  const onVerticalAxis = side === "top" || side === "bottom";
  const maxHeight = onVerticalAxis
    ? room[side] - gap
    : vh - VIEWPORT_PADDING * 2;
  const height = Math.min(panel.height, maxHeight);
  const width = Math.min(panel.width, vw - VIEWPORT_PADDING * 2);

  let x = 0;
  let y = 0;
  if (side === "top") y = anchor.top - gap - height;
  else if (side === "bottom") y = anchor.bottom + gap;
  else if (side === "left") x = anchor.left - gap - width;
  else x = anchor.right + gap;

  const anchorStart = onVerticalAxis ? anchor.left : anchor.top;
  const anchorSpan = onVerticalAxis ? anchor.width : anchor.height;
  const panelSpan = onVerticalAxis ? width : height;

  const mirrored =
    onVerticalAxis &&
    getComputedStyle(relativeTo ?? document.documentElement).direction ===
      "rtl";
  const resolved: PopoverAlign =
    !mirrored || align === "center"
      ? align
      : align === "start"
        ? "end"
        : "start";

  let cross = anchorStart + (anchorSpan - panelSpan) / 2;
  if (resolved === "start") cross = anchorStart;
  else if (resolved === "end") cross = anchorStart + anchorSpan - panelSpan;

  const limit = (onVerticalAxis ? vw : vh) - VIEWPORT_PADDING - panelSpan;
  cross = Math.max(
    VIEWPORT_PADDING,
    Math.min(cross, Math.max(VIEWPORT_PADDING, limit)),
  );
  if (onVerticalAxis) x = cross;
  else y = cross;

  const margin = Math.min(ARROW_MARGIN, panelSpan / 2);
  const centre = anchorStart + anchorSpan / 2 - cross;
  const anchorOffset = Math.max(margin, Math.min(centre, panelSpan - margin));

  return {
    x: Math.round(x),
    y: Math.round(y),
    side,
    align,
    anchorOffset: Math.round(anchorOffset),
    maxHeight: Math.round(maxHeight),
  };
}

export { useExitDelay } from "./popover-utils/overlay-index";

interface TriggerProps {
  onClick?: (event: ReactMouseEvent<HTMLElement>) => void;
  "aria-haspopup"?: "dialog" | "menu" | "listbox";
  "aria-expanded"?: boolean;
  "aria-controls"?: string;
}

export interface PopoverProps extends Omit<
  HTMLAttributes<HTMLSpanElement>,
  "role"
> {
  trigger: ReactNode;
  children?: ReactNode;
  /** @default 'bottom' */
  placement?: PopoverPlacement;
  /** Visual gap between anchor and panel, in px. @default 8 */
  offset?: number;
  /** Controlled open state. */
  open?: boolean;
  /** Uncontrolled initial state. @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Draw the pointer arrow. @default true */
  arrow?: boolean;
  /** @default 'dialog' */
  role?: "dialog" | "none";
  /** What the trigger advertises it opens. @default 'dialog' */
  haspopup?: "dialog" | "menu" | "listbox";
  /** Move focus into the panel when it opens. @default true */
  autoFocus?: boolean;
  /** Inset the panel's content. Turn off for edge-to-edge rows. @default true */
  padded?: boolean;
  /** Class for the inline wrapper around the trigger. */
  className?: string;
  /** Class for the floating panel itself. */
  surfaceClassName?: string;
  "aria-label"?: string;
}

export function Popover({
  trigger,
  children,
  placement = "bottom",
  offset = DEFAULT_OFFSET,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  arrow = true,
  role = "dialog",
  haspopup = "dialog",
  autoFocus = true,
  padded = true,
  className,
  surfaceClassName,
  "aria-label": ariaLabel,
  ...rest
}: PopoverProps) {
  const { open, setOpen } = useOpenState({
    open: openProp,
    defaultOpen,
    onOpenChange,
  });
  const reducedMotion = useReducedMotion();
  const mounted = useExitDelay(open, reducedMotion ? 0 : EXIT_MS);

  const rootRef = useRef<HTMLSpanElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const skipRestore = useRef(false);
  const wasOpen = useRef(open);
  const surfaceId = useAutoId();
  const { pressProps } = usePressFeedback();

  const gap = offset + (arrow ? ARROW_REACH : 0);

  const reposition = useCallback(() => {
    const anchor = anchorRef.current;
    const surface = surfaceRef.current;
    if (!anchor || !surface) return;

    surface.style.maxHeight = "";
    const panel = { width: surface.offsetWidth, height: surface.offsetHeight };
    const next = placeFloating(
      anchor.getBoundingClientRect(),
      panel,
      placement,
      gap,
      anchor,
    );

    surface.style.left = `${next.x}px`;
    surface.style.top = `${next.y}px`;
    surface.style.maxHeight = `${next.maxHeight}px`;
    surface.style.setProperty("--may-popover-anchor", `${next.anchorOffset}px`);
    surface.dataset.side = next.side;
    surface.dataset.align = next.align;
    surface.dataset.positioned = "true";
  }, [placement, gap]);

  useIsomorphicLayoutEffect(() => {
    if (!mounted) return;
    reposition();

    const onScroll = (event: Event) => {
      if (surfaceRef.current?.contains(event.target as Node)) return;
      reposition();
    };
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => reposition());
    if (anchorRef.current) observer?.observe(anchorRef.current);

    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
      observer?.disconnect();
    };
  }, [mounted, open, reposition]);

  const requestClose = useCallback(
    (restoreFocus: boolean) => {
      skipRestore.current = !restoreFocus;
      setOpen(false);
    },
    [setOpen],
  );

  useDismissLayer({
    open,
    onClose: useCallback(() => requestClose(true), [requestClose]),
  });

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      requestClose(false);
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () =>
      document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open, requestClose]);

  useEffect(() => {
    if (!open || !autoFocus) return;
    const surface = surfaceRef.current;
    if (!surface) return;
    const target = surface.querySelector<HTMLElement>(FOCUSABLE) ?? surface;
    target.focus({ preventScroll: true });
  }, [open, autoFocus]);

  useEffect(() => {
    if (wasOpen.current && !open) {
      const holdingFocus = surfaceRef.current?.contains(document.activeElement);
      if (holdingFocus && !skipRestore.current) {
        const back = anchorRef.current?.querySelector<HTMLElement>(FOCUSABLE);
        back?.focus({ preventScroll: true });
      }
      skipRestore.current = false;
    }
    wasOpen.current = open;
  }, [open]);

  const toggle = (event: ReactMouseEvent<HTMLElement>) => {
    if (event.defaultPrevented) return;
    if (open) requestClose(true);
    else setOpen(true);
  };

  const injected: TriggerProps = {
    "aria-haspopup": haspopup,
    "aria-expanded": open,
    "aria-controls": mounted ? surfaceId : undefined,
  };

  const triggerNode = isValidElement<TriggerProps>(trigger) ? (
    cloneElement(trigger, {
      ...injected,
      onClick: (event: ReactMouseEvent<HTMLElement>) => {
        trigger.props.onClick?.(event);
        toggle(event);
      },
    })
  ) : (
    <button
      {...injected}
      {...pressProps}
      type="button"
      onClick={toggle}
      className="may-popover__trigger may-pressable may-hoverable"
    >
      {trigger}
    </button>
  );

  return (
    <span
      {...rest}
      ref={rootRef}
      data-slot="popover"
      className={cx("may-popover", className)}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if (!open || !next || rootRef.current?.contains(next)) return;
        requestClose(false);
      }}
    >
      <span ref={anchorRef} className="may-popover__anchor">
        {triggerNode}
      </span>

      {mounted && (
        <div
          ref={surfaceRef}
          id={surfaceId}
          role={role === "none" ? undefined : role}
          aria-label={ariaLabel}
          tabIndex={-1}
          data-slot="popover-surface"
          data-state={open ? "open" : "closed"}
          data-positioned="false"
          data-padded={padded ? undefined : "false"}
          className={cx("may-popover__surface", surfaceClassName)}
        >
          {arrow && <span className="may-popover__arrow" aria-hidden />}
          <div
            className="may-popover__body"
            data-slot="scroll-area"
            data-scroll-hint="true"
          >
            {children}
          </div>
        </div>
      )}
    </span>
  );
}

export default Popover;
