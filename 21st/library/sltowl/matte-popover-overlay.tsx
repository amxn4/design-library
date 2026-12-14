"use client";

import * as React from "react";

export interface MattePopoverOverlayProps {
  triggerLabel?: string;
  feedbackText?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
  footerLabel?: string;
  pinOffLabel?: string;
  pinOnLabel?: string;
  pinAriaLabel?: string;
  closeLabel?: string;
  defaultOpen?: boolean;
  defaultPinned?: boolean;
  onPinnedChange?: (pinned: boolean) => void;
  className?: string;
}

export default function MattePopoverOverlay({
  triggerLabel = "Project info",
  feedbackText = "Try it here. Nothing leaves this preview.",
  eyebrow = "PROJECT BRIEF",
  title = "The details, nearby.",
  description = "A small space for context without leaving your work.",
  footerLabel = "Updated today",
  pinOffLabel = "Pin",
  pinOnLabel = "Pinned",
  pinAriaLabel = "Pin project info",
  closeLabel = "Close",
  defaultOpen = false,
  defaultPinned = false,
  onPinnedChange,
  className,
}: MattePopoverOverlayProps) {
  const uid = React.useId();
  const panelId = `overlay-popover-${uid}`;
  const titleId = `panel-title-${uid}`;

  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const pinInputRef = React.useRef<HTMLInputElement>(null);

  const [open, setOpen] = React.useState(defaultOpen);
  const [pinned, setPinned] = React.useState(defaultPinned);
  const [placement, setPlacement] = React.useState<"above" | "below">("below");
  const [posStyle, setPosStyle] = React.useState<{
    left?: number;
    top?: number;
  }>({});

  const position = React.useCallback(() => {
    const root = rootRef.current;
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!root || !trigger || !panel) return;
    const r = root.getBoundingClientRect();
    const b = trigger.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    const left = Math.max(
      12,
      Math.min(b.x - r.x + (b.width - p.width) / 2, r.width - p.width - 12),
    );
    const above = b.top - r.top - p.height - 12;
    const below = b.bottom - r.top + 12;
    const top = above >= 12 ? above : Math.min(below, r.height - p.height - 12);
    setPlacement(above >= 12 ? "above" : "below");
    setPosStyle({ left, top: Math.max(12, top) });
  }, []);

  const close = React.useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus && panelRef.current?.contains(document.activeElement)) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const openPanel = React.useCallback(() => {
    setOpen(true);
  }, []);

  React.useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    if (open) panel.removeAttribute("inert");
    else panel.setAttribute("inert", "");
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    position();
    const field = pinInputRef.current;
    (field || closeRef.current)?.focus({ preventScroll: true });

    const root = rootRef.current;
    const panel = panelRef.current;
    const trigger = triggerRef.current;
    if (!root || !panel || !trigger) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!panel.contains(target) && !trigger.contains(target)) {
        close(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    const onFocusOut = (e: FocusEvent) => {
      if (e.relatedTarget && !root.contains(e.relatedTarget as Node)) {
        close(false);
      }
    };
    const onBlur = () => close(false);

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    root.addEventListener("focusout", onFocusOut);
    window.addEventListener("blur", onBlur);

    const observer = new ResizeObserver(() => position());
    observer.observe(root);
    observer.observe(panel);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      root.removeEventListener("focusout", onFocusOut);
      window.removeEventListener("blur", onBlur);
      observer.disconnect();
    };
  }, [open, position, close]);

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPinned(e.target.checked);
    onPinnedChange?.(e.target.checked);
  };

  return (
    <div
      className={["overlay-demo", className].filter(Boolean).join(" ")}
      data-overlay="popover"
      data-open={open ? "true" : "false"}
      ref={rootRef}
    >
      <div className="overlay-launch">
        <button
          className="overlay-trigger"
          type="button"
          ref={triggerRef}
          data-trigger
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => (open ? close() : openPanel())}
        >
          <i className="menu-glyph" data-icon="file" aria-hidden="true">
            <svg
              viewBox="0 0 28 28"
              xmlns="http://www.w3.org/2000/svg"
              focusable="false"
              aria-hidden="true"
            >
              <path d="M7 4h10l6 6v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm10 0v6h6" />
            </svg>
          </i>
          <span>{triggerLabel}</span>
        </button>
        <p className="overlay-feedback" data-feedback role="status">
          {feedbackText}
        </p>
      </div>
      <section
        className="overlay-panel"
        role="dialog"
        id={panelId}
        aria-labelledby={titleId}
        aria-hidden={!open}
        data-placement={placement}
        style={{ left: posStyle.left, top: posStyle.top }}
        ref={panelRef}
      >
        <button
          className="overlay-close"
          type="button"
          ref={closeRef}
          data-close
          aria-label={closeLabel}
          onClick={() => close()}
        >
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <path d="m8 8 12 12M20 8 8 20" />
          </svg>
        </button>
        <div className="overlay-eyebrow">{eyebrow}</div>
        <h2 id={titleId}>{title}</h2>
        <p>{description}</p>
        <div className="popover-footer">
          <span>{footerLabel}</span>
          <div className="sl-check-card popover-pin" data-pin>
            <label className="sl-check sl-check--icon sl-check--round sl-check--pin">
              <input
                className="sl-check__input"
                type="checkbox"
                id={`${panelId}-pin`}
                name="pinned"
                aria-label={pinAriaLabel}
                checked={pinned}
                onChange={handlePinChange}
                ref={pinInputRef}
              />
              <span className="sl-check__box" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <g className="mark-icon">
                    <path d="M8 3h8v3l-1 1v5l3 3v2H6v-2l3-3V7L8 6V3ZM12 17v5" />
                  </g>
                  <path className="sl-check__dash" d="M6 12h12" />
                </svg>
              </span>
              <span className="sl-check__copy">
                <span className="sl-check__title" aria-hidden="true">
                  <span className="pin-off">{pinOffLabel}</span>
                  <span className="pin-on">{pinOnLabel}</span>
                </span>
              </span>
            </label>
          </div>
        </div>
      </section>
    </div>
  );
}
