"use client";

import * as React from "react";

export interface DrawerHandle {
  /** Opens the drawer (emits sb-open via onOpenChange). */
  show: () => void;
  /** Closes the drawer (emits sb-close via onOpenChange, reason "api"). */
  hide: (value?: string) => void;
  /** Same as hide(), sb-modal's name for it. */
  close: (value?: string) => void;
  /** Whether the drawer is currently showing. */
  isOpen: () => boolean;
}

export type DrawerCloseReason =
  "button" | "escape" | "backdrop" | "action" | "api";

export interface DrawerProps {
  /** Title of the drawer (the header slot/prop replaces it). */
  heading?: string;
  /** The edge it slides in from. start and end follow the text direction. */
  side?: "end" | "start" | "top" | "bottom";
  /** Inert page, backdrop and trapped focus. modal={false} leaves the page usable. */
  modal?: boolean;
  /** The server's word: a changed value wins; starts the drawer open/closed. */
  open?: boolean;
  /** Render in place, always visible, without an overlay or close button (previews, docs). */
  inline?: boolean;
  /** Show the close button (not on inline panels). */
  closable?: boolean;
  /** Replaces the heading, next to the close button. It labels the drawer. */
  header?: React.ReactNode;
  /** Action buttons, fixed at the bottom. Elements with data-sb-close close the drawer. */
  footer?: React.ReactNode;
  /** Drawer body. It scrolls when it is taller than the drawer. */
  children?: React.ReactNode;
  /** After show() opened it, or the user / hide() / close() / escape / backdrop / a data-sb-close element closed it. */
  onOpenChange?: (
    open: boolean,
    reason: DrawerCloseReason,
    value?: string,
  ) => void;
  className?: string;
  style?: React.CSSProperties;
}

const Drawer = React.forwardRef<DrawerHandle, DrawerProps>(function Drawer(
  {
    heading = "Drawer",
    side = "end",
    modal = true,
    open: openProp,
    inline = false,
    closable = true,
    header,
    footer,
    children,
    onOpenChange,
    className,
    style,
  },
  ref,
) {
  const [open, setOpen] = React.useState(!!openProp);
  React.useEffect(() => {
    if (openProp !== undefined) setOpen(openProp);
  }, [openProp]);

  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const downOnSelf = React.useRef(false);

  const requestClose = React.useCallback(
    (reason: DrawerCloseReason = "api", value?: string) => {
      setOpen((was) => {
        if (!was) return was;
        onOpenChange?.(false, reason, value);
        return false;
      });
    },
    [onOpenChange],
  );

  const requestOpen = React.useCallback(() => {
    setOpen((was) => {
      if (was) return was;
      onOpenChange?.(true, "api");
      return true;
    });
  }, [onOpenChange]);

  React.useImperativeHandle(
    ref,
    () => ({
      show: requestOpen,
      hide: (value?: string) => requestClose("api", value),
      close: (value?: string) => requestClose("api", value),
      isOpen: () => open,
    }),
    [requestOpen, requestClose, open],
  );

  // Mirror the open state onto the native <dialog>: open it in the right mode, or close it.
  React.useEffect(() => {
    if (inline) return;
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      const isModal = dlg.matches(":modal");
      if (!(dlg.open && isModal === modal)) {
        dlg.close();
        modal ? dlg.showModal() : dlg.show();
      }
    } else if (dlg.open) {
      dlg.close();
    }
  }, [open, modal, inline]);

  // Escape in a non-modal drawer (a modal <dialog> already gets a native cancel event).
  React.useEffect(() => {
    if (inline || modal || !open) return;
    const onKey = (evt: KeyboardEvent) => {
      if (evt.key !== "Escape" || evt.defaultPrevented) return;
      const dlg = dialogRef.current;
      for (const el of evt.composedPath() as EventTarget[]) {
        if (el === dlg) {
          evt.preventDefault();
          requestClose("escape");
          return;
        }
        if ((el as Element).matches?.(":popover-open, dialog[open]")) return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inline, modal, open, requestClose]);

  const handleCancel = (evt: React.SyntheticEvent) => {
    evt.preventDefault();
    requestClose("escape");
  };

  const handlePointerDown = (evt: React.PointerEvent) => {
    downOnSelf.current = evt.target === evt.currentTarget;
  };

  // A click directly on the dialog (its backdrop) closes it; a click on an element
  // carrying data-sb-close reports its value (or text) as the close value.
  const handleClick = (evt: React.MouseEvent) => {
    if (downOnSelf.current && evt.target === evt.currentTarget) {
      requestClose("backdrop");
      return;
    }
    const target = evt.target as HTMLElement;
    const btn = target.closest?.("[data-sb-close]") as HTMLElement | null;
    if (btn)
      requestClose(
        "action",
        btn.getAttribute("data-sb-close") ||
          btn.textContent?.trim() ||
          undefined,
      );
  };

  const inner = (
    <>
      <header>
        <div className="title" id={inline ? undefined : "title"}>
          {header ?? <h2>{heading}</h2>}
        </div>
        {closable && !inline && (
          <button
            className="close"
            type="button"
            aria-label="Close"
            onClick={() => requestClose("button")}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        )}
      </header>
      <div className="body">{children}</div>
      {footer != null && <footer>{footer}</footer>}
    </>
  );

  if (inline) {
    return (
      <div
        className={`sb-drawer${className ? ` ${className}` : ""}`}
        style={style}
      >
        <section
          className={`panel ${side}`}
          role="group"
          aria-label={heading}
          onClick={handleClick}
        >
          {inner}
        </section>
      </div>
    );
  }

  return (
    <div
      className={`sb-drawer${className ? ` ${className}` : ""}`}
      style={style}
    >
      <dialog
        ref={dialogRef}
        className={`panel ${side}`}
        aria-labelledby="title"
        onCancel={handleCancel}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
      >
        {inner}
      </dialog>
    </div>
  );
});

export default Drawer;
