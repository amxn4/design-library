"use client";

import * as React from "react";

export interface SheetOverlayOption {
  value: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  defaultChecked?: boolean;
}

const FolderIcon = (
  <svg
    viewBox="0 0 28 28"
    xmlns="http://www.w3.org/2000/svg"
    focusable="false"
    aria-hidden="true"
  >
    <path d="M4.5 9a2 2 0 0 1 2-2h5l2.5 3h7.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2Z" />
  </svg>
);

const CopyIcon = (
  <svg
    viewBox="0 0 28 28"
    xmlns="http://www.w3.org/2000/svg"
    focusable="false"
    aria-hidden="true"
  >
    <rect x="5" y="8" width="13" height="16" rx="2.5" />
    <path d="M10 8V6.5A2.5 2.5 0 0 1 12.5 4h8A2.5 2.5 0 0 1 23 6.5v11a2.5 2.5 0 0 1-2.5 2.5H18" />
  </svg>
);

const ArchiveIcon = (
  <svg
    viewBox="0 0 28 28"
    xmlns="http://www.w3.org/2000/svg"
    focusable="false"
    aria-hidden="true"
  >
    <rect x="4" y="5" width="20" height="5" rx="1.5" />
    <path d="M6 10v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10M11 15h6" />
  </svg>
);

const CloseIcon = (
  <svg viewBox="0 0 28 28" aria-hidden="true">
    <path d="m8 8 12 12M20 8 8 20" />
  </svg>
);

const DEFAULT_OPTIONS: SheetOverlayOption[] = [
  {
    value: "Personal",
    label: "Personal",
    description: "Just for you",
    icon: FolderIcon,
    defaultChecked: true,
  },
  {
    value: "Team space",
    label: "Team space",
    description: "Made for working together",
    icon: CopyIcon,
  },
  {
    value: "Archive",
    label: "Archive",
    description: "Keep it for later",
    icon: ArchiveIcon,
  },
];

export interface SheetOverlayProps {
  /** Label shown on the launch button. */
  triggerLabel?: string;
  /** Icon rendered inside the launch button. */
  triggerIcon?: React.ReactNode;
  /** Initial helper text shown under the launch button. */
  initialFeedback?: string;
  /** Sheet heading. */
  title?: string;
  /** Sheet description paragraph. */
  description?: string;
  /** Radio options rendered inside the sheet. */
  options?: SheetOverlayOption[];
  /** Name of the radio group / form field. */
  name?: string;
  /** Label for the submit button. */
  confirmLabel?: string;
  /** Template for the feedback text after submit, e.g. "{collection} selected". `{name}` is replaced with the chosen value. */
  successTemplate?: string;
  /** Called with the submitted form values when the sheet is confirmed. */
  onCommit?: (values: Record<string, string>) => void;
  /** Render already open (useful for previews/screenshots). */
  defaultOpen?: boolean;
}

const DISMISS_THRESHOLD = 55;

export default function SheetOverlay({
  triggerLabel = "Choose collection",
  triggerIcon = FolderIcon,
  initialFeedback = "Try it here. Nothing leaves this preview.",
  title = "Keep it together",
  description = "Choose a home for this project.",
  options = DEFAULT_OPTIONS,
  name = "collection",
  confirmLabel = "Use collection",
  successTemplate,
  onCommit,
  defaultOpen = false,
}: SheetOverlayProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDialogElement>(null);
  const formRef = React.useRef<HTMLFormElement>(null);

  const [open, setOpen] = React.useState(defaultOpen);
  const [dragging, setDragging] = React.useState(false);
  const [feedback, setFeedback] = React.useState(initialFeedback);

  const revisionRef = React.useRef(0);
  const openedRef = React.useRef(defaultOpen);
  const dragRef = React.useRef<{ id: number; y: number; dy: number } | null>(
    null,
  );
  const backdropDownRef = React.useRef(false);

  const prefersReducedMotion = React.useCallback(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const openPanel = React.useCallback(() => {
    const panel = panelRef.current;
    const trigger = triggerRef.current;
    if (!panel) return;
    revisionRef.current += 1;
    openedRef.current = true;
    setOpen(true);
    if (!panel.open) panel.showModal();
    panel.removeAttribute("aria-hidden");
    (panel as any).inert = false;
    trigger?.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => {
      const field = panel.querySelector<HTMLInputElement>("input");
      (field ?? panel.querySelector<HTMLButtonElement>("[data-close]"))?.focus({
        preventScroll: true,
      });
    });
  }, []);

  const closePanel = React.useCallback(
    (opts: { restoreFocus?: boolean; instant?: boolean } = {}) => {
      const { restoreFocus = true, instant = false } = opts;
      const panel = panelRef.current;
      const trigger = triggerRef.current;
      if (!panel) return;
      const token = (revisionRef.current += 1);
      openedRef.current = false;
      setOpen(false);
      trigger?.setAttribute("aria-expanded", "false");
      if (!panel.open) return;
      (panel as any).inert = true;
      const finish = () => {
        if (openedRef.current || revisionRef.current !== token) return;
        const returnFocus = restoreFocus && document.hasFocus();
        const disabled = trigger?.disabled;
        if (trigger) trigger.disabled = true;
        panel.close();
        if (trigger) trigger.disabled = !!disabled;
        (panel as any).inert = false;
        if (returnFocus && !disabled) trigger?.focus({ preventScroll: true });
      };
      if (instant || prefersReducedMotion()) {
        finish();
      } else {
        Promise.allSettled(panel.getAnimations().map((a) => a.finished)).then(
          finish,
        );
      }
    },
    [prefersReducedMotion],
  );

  React.useEffect(() => {
    if (defaultOpen) openPanel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      if (media.matches && !openedRef.current && panelRef.current?.open) {
        closePanel({ instant: true });
      }
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [closePanel]);

  function handleTriggerClick() {
    if (openedRef.current) closePanel();
    else openPanel();
  }

  function handleCancel(e: React.SyntheticEvent<HTMLDialogElement>) {
    e.preventDefault();
    closePanel();
  }

  function isOutside(
    e: { clientX: number; clientY: number },
    panel: HTMLDialogElement,
  ) {
    const r = panel.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  }

  function handlePanelPointerDown(e: React.PointerEvent<HTMLDialogElement>) {
    const panel = panelRef.current;
    if (!panel) return;
    backdropDownRef.current = e.target === panel && isOutside(e, panel);
  }

  function handlePanelClick(e: React.MouseEvent<HTMLDialogElement>) {
    const panel = panelRef.current;
    if (!panel) return;
    if (backdropDownRef.current && e.target === panel && isOutside(e, panel))
      closePanel();
    backdropDownRef.current = false;
  }

  function handlePanelKeyDown(e: React.KeyboardEvent<HTMLDialogElement>) {
    if (e.key !== "Tab" || !openedRef.current) return;
    const panel = panelRef.current;
    if (!panel) return;
    const stops = Array.from(
      panel.querySelectorAll<HTMLElement>(
        "button,input,select,textarea,[tabindex]",
      ),
    ).filter(
      (n) =>
        !(n as HTMLButtonElement).disabled &&
        n.tabIndex >= 0 &&
        n.getClientRects().length,
    );
    const first = stops[0];
    const last = stops[stops.length - 1];
    const active = document.activeElement;
    if ((e.shiftKey && active === first) || (!e.shiftKey && active === last)) {
      e.preventDefault();
      (e.shiftKey ? last : first)?.focus({ preventScroll: true });
    }
  }

  function handleNativeClose() {
    const panel = panelRef.current;
    if (!panel || panel.open || !openedRef.current) return;
    openedRef.current = false;
    setOpen(false);
    triggerRef.current?.setAttribute("aria-expanded", "false");
  }

  function resetDrag() {
    dragRef.current = null;
    setDragging(false);
    rootRef.current?.style.removeProperty("--drag-y");
  }

  function handleHandlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || !openedRef.current) return;
    dragRef.current = { id: e.pointerId, y: e.clientY, dy: 0 };
    setDragging(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }

  function handleHandlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    drag.dy = Math.max(0, e.clientY - drag.y);
    rootRef.current?.style.setProperty("--drag-y", `${drag.dy}px`);
  }

  function handleHandlePointerUp() {
    const drag = dragRef.current;
    if (!drag) return;
    const dismiss = drag.dy > DISMISS_THRESHOLD;
    resetDrag();
    if (dismiss) closePanel();
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries()) as Record<
      string,
      string
    >;
    let text = `${values[name]} selected in this preview.`;
    if (successTemplate) {
      text = successTemplate.replace(
        /\{(\w+)\}/g,
        (_, key) => values[key] ?? "",
      );
    }
    setFeedback(text);
    rootRef.current?.dispatchEvent(
      new CustomEvent("overlaycommit", { bubbles: true, detail: values }),
    );
    onCommit?.(values);
    closePanel();
  }

  return (
    <div
      className="matte-sheet-overlay overlay-demo"
      data-overlay="sheet"
      data-open={open ? "true" : "false"}
      data-dragging={dragging ? "true" : undefined}
      ref={rootRef}
    >
      <div className="overlay-launch">
        <button
          className="overlay-trigger"
          type="button"
          data-trigger
          aria-haspopup="dialog"
          aria-expanded={open}
          ref={triggerRef}
          onClick={handleTriggerClick}
        >
          <i className="menu-glyph" aria-hidden="true">
            {triggerIcon}
          </i>
          <span>{triggerLabel}</span>
        </button>
        <p className="overlay-feedback" role="status">
          {feedback}
        </p>
      </div>
      <dialog
        className="overlay-panel"
        aria-labelledby="panel-title"
        ref={panelRef}
        onCancel={handleCancel}
        onClose={handleNativeClose}
        onPointerDown={handlePanelPointerDown}
        onClick={handlePanelClick}
        onKeyDown={handlePanelKeyDown}
      >
        <div
          className="sheet-handle"
          data-drag-handle
          aria-hidden="true"
          onPointerDown={handleHandlePointerDown}
          onPointerMove={handleHandlePointerMove}
          onPointerUp={handleHandlePointerUp}
          onPointerCancel={resetDrag}
          onLostPointerCapture={resetDrag}
        >
          <span />
        </div>
        <button
          className="overlay-close"
          type="button"
          data-close
          aria-label="Close"
          onClick={() => closePanel()}
        >
          {CloseIcon}
        </button>
        <h2 id="panel-title">{title}</h2>
        <p>{description}</p>
        <form data-form ref={formRef} onSubmit={handleSubmit}>
          <fieldset className="collection-choices">
            <legend className="sr-only">Collection</legend>
            {options.map((opt) => (
              <label key={opt.value}>
                <i className="menu-glyph" aria-hidden="true">
                  {opt.icon}
                </i>
                <span>
                  <strong>{opt.label}</strong>
                  <small>{opt.description}</small>
                </span>
                <input
                  type="radio"
                  name={name}
                  value={opt.value}
                  defaultChecked={opt.defaultChecked}
                />
                <span className="choice-ring" aria-hidden="true" />
              </label>
            ))}
          </fieldset>
          <button className="overlay-primary sheet-confirm" type="submit">
            {confirmLabel}
          </button>
        </form>
      </dialog>
    </div>
  );
}
