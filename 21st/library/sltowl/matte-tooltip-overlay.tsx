"use client";

import * as React from "react";

export interface MatteTooltipOverlayProps {
  icon?: React.ReactNode;
  label?: React.ReactNode;
  feedback?: string;
  title?: string;
  description?: string;
  id?: string;
  className?: string;
}

function ClockIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="9" />
      <path d="M14 8v6l4 3" />
    </svg>
  );
}

export default function MatteTooltipOverlay({
  icon,
  label = "Version history",
  feedback = "Hover, focus or tap for a hint.",
  title = "Room to explore.",
  description = "Every saved change stays in your version history.",
  id = "overlay-tooltip",
  className = "",
}: MatteTooltipOverlayProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);

  const [open, setOpen] = React.useState(false);
  const [placement, setPlacement] = React.useState<"above" | "below">("above");
  const [coords, setCoords] = React.useState({ left: 14, top: 14, arrowX: 14 });

  const pinnedRef = React.useRef(false);
  const dismissedRef = React.useRef(false);
  const hoverTriggerRef = React.useRef(false);
  const hoverTipRef = React.useRef(false);
  const focusedRef = React.useRef(false);
  const showTimer = React.useRef<ReturnType<typeof setTimeout>>();
  const hideTimer = React.useRef<ReturnType<typeof setTimeout>>();

  const position = React.useCallback(() => {
    const root = rootRef.current,
      trigger = triggerRef.current,
      panel = panelRef.current;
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
    setCoords({
      left,
      top: Math.max(12, top),
      arrowX: Math.max(
        14,
        Math.min(p.width - 14, b.x - r.x + b.width / 2 - left),
      ),
    });
  }, []);

  const closePanel = React.useCallback(() => {
    setOpen(false);
  }, []);

  const openPanel = React.useCallback(() => {
    setOpen(true);
    position();
  }, [position]);

  const hideIfAway = React.useCallback(() => {
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => {
      if (
        !hoverTriggerRef.current &&
        !hoverTipRef.current &&
        !focusedRef.current &&
        !pinnedRef.current
      ) {
        closePanel();
      }
    }, 140);
  }, [closePanel]);

  React.useEffect(() => {
    if (!open) return;
    position();
    const root = rootRef.current,
      panel = panelRef.current;
    if (!root || !panel) return;
    const observer = new ResizeObserver(() => position());
    observer.observe(root);
    observer.observe(panel);
    return () => observer.disconnect();
  }, [open, position]);

  React.useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      const root = rootRef.current;
      if (
        open &&
        root &&
        e.target instanceof Node &&
        !root.contains(e.target)
      ) {
        pinnedRef.current = false;
        dismissedRef.current = true;
        closePanel();
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        e.preventDefault();
        pinnedRef.current = false;
        dismissedRef.current = true;
        closePanel();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, closePanel]);

  React.useEffect(() => {
    return () => {
      clearTimeout(showTimer.current);
      clearTimeout(hideTimer.current);
    };
  }, []);

  function handleTriggerClick() {
    pinnedRef.current = !pinnedRef.current;
    dismissedRef.current = !pinnedRef.current;
    if (pinnedRef.current) openPanel();
    else closePanel();
  }

  function handleTriggerPointerEnter(e: React.PointerEvent) {
    if (e.pointerType === "touch") return;
    hoverTriggerRef.current = true;
    dismissedRef.current = false;
    clearTimeout(hideTimer.current);
    showTimer.current = setTimeout(() => {
      if (hoverTriggerRef.current && !dismissedRef.current) openPanel();
    }, 180);
  }

  function handleTriggerPointerLeave() {
    hoverTriggerRef.current = false;
    clearTimeout(showTimer.current);
    hideIfAway();
  }

  function handleTriggerFocus() {
    focusedRef.current = true;
    dismissedRef.current = false;
    openPanel();
  }

  function handleTriggerBlur() {
    focusedRef.current = false;
    hideIfAway();
  }

  function handlePanelPointerEnter() {
    hoverTipRef.current = true;
    clearTimeout(hideTimer.current);
  }

  function handlePanelPointerLeave() {
    hoverTipRef.current = false;
    hideIfAway();
  }

  return (
    <div
      ref={rootRef}
      className={`overlay-demo ${className}`}
      data-overlay="tooltip"
      data-open={open ? "true" : "false"}
    >
      <div className="overlay-launch">
        <button
          ref={triggerRef}
          className="overlay-trigger"
          type="button"
          data-trigger
          aria-describedby={id}
          onClick={handleTriggerClick}
          onPointerEnter={handleTriggerPointerEnter}
          onPointerLeave={handleTriggerPointerLeave}
          onFocus={handleTriggerFocus}
          onBlur={handleTriggerBlur}
        >
          <i className="menu-glyph" data-icon="clock" aria-hidden="true">
            {icon ?? <ClockIcon />}
          </i>
          <span>{label}</span>
        </button>
        <p className="overlay-feedback" data-feedback role="status">
          {feedback}
        </p>
      </div>
      <div
        ref={panelRef}
        className="overlay-panel"
        id={id}
        role="tooltip"
        aria-hidden={!open}
        data-placement={placement}
        onPointerEnter={handlePanelPointerEnter}
        onPointerLeave={handlePanelPointerLeave}
        style={
          {
            left: coords.left,
            top: coords.top,
            "--arrow-x": `${coords.arrowX}px`,
          } as React.CSSProperties
        }
      >
        <strong>{title}</strong>
        <span>{description}</span>
      </div>
    </div>
  );
}
