"use client";
/**
 * Matte Context Menu
 * Ported to React from the original vanilla HTML/CSS/JS component
 * "Context menu" by SLtowl, from the sl-ui-library package set:
 * https://github.com/SLtowl/sl-ui-library (public/packages/context-menu)
 * Licensed under the MIT License. Credit: SLtowl.
 */
import * as React from "react";

export interface MatteContextMenuItem {
  value: string;
  label: string;
  result: string;
  icon: React.ReactNode;
}

export interface MatteContextMenuProps {
  icon?: React.ReactNode;
  title?: string;
  description?: string;
  triggerLabel?: string;
  items?: MatteContextMenuItem[];
  initialFeedback?: string;
  onSelect?: (values: string[]) => void;
  className?: string;
}

function FileGlyph() {
  return (
    <svg
      viewBox="0 0 28 28"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      aria-hidden="true"
    >
      <path d="M7 4h10l6 6v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm10 0v6h6" />
    </svg>
  );
}

function DotsGlyph() {
  return (
    <svg
      viewBox="0 0 28 28"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      aria-hidden="true"
    >
      <circle cx="7" cy="14" r="1" fill="currentColor" />
      <circle cx="14" cy="14" r="1" fill="currentColor" />
      <circle cx="21" cy="14" r="1" fill="currentColor" />
    </svg>
  );
}

function PinGlyph() {
  return (
    <svg
      viewBox="0 0 28 28"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      aria-hidden="true"
    >
      <path d="m17 4 7 7c-4 0-6 2-7 7l-3-3-5 1-4-4c5-1 7-3 7-7l5-1ZM10 18l-6 6" />
    </svg>
  );
}

function CopyGlyph() {
  return (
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
}

const defaultItems: MatteContextMenuItem[] = [
  {
    value: "open",
    label: "Open document",
    result: "Document opened in this preview.",
    icon: <FileGlyph />,
  },
  {
    value: "pin",
    label: "Pin to top",
    result: "Document pinned in this preview.",
    icon: <PinGlyph />,
  },
  {
    value: "duplicate",
    label: "Duplicate",
    result: "Document duplicated in this preview.",
    icon: <CopyGlyph />,
  },
];

export default function MatteContextMenu({
  icon = <FileGlyph />,
  title = "Project brief",
  description = "Document · Local preview",
  triggerLabel = "Open file actions",
  items = defaultItems,
  initialFeedback = "Right-click works here. No real files are changed.",
  onSelect,
  className,
}: MatteContextMenuProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const itemRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = React.useState(false);
  const [feedback, setFeedback] = React.useState(initialFeedback);
  const [pos, setPos] = React.useState<{
    x?: string;
    y?: string;
    originX?: string;
  }>({});
  const typeBuffer = React.useRef("");
  const typeTimer = React.useRef<ReturnType<typeof setTimeout>>();

  const visibleItems = () =>
    itemRefs.current.filter(Boolean) as HTMLButtonElement[];

  function closeMenu(restore = false) {
    setOpen(false);
    if (restore) triggerRef.current?.focus({ preventScroll: true });
  }

  function openMenu(focus = false, last = false) {
    setOpen(true);
    if (focus) {
      requestAnimationFrame(() => {
        const vis = visibleItems();
        (last ? vis[vis.length - 1] : vis[0])?.focus({ preventScroll: true });
      });
    }
  }

  function report(item: MatteContextMenuItem) {
    setFeedback(item.result);
    onSelect?.([item.value]);
    closeMenu(true);
  }

  React.useEffect(() => {
    function handlePointerDown(e: PointerEvent) {
      if (
        open &&
        rootRef.current &&
        !rootRef.current.contains(e.target as Node)
      )
        closeMenu();
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  function handleContextMenu(e: React.MouseEvent) {
    e.preventDefault();
    const root = rootRef.current;
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width - 232, e.clientX - rect.left));
    const y = Math.max(76, Math.min(112, e.clientY - rect.top));
    const originX = Math.max(0, Math.min(232, e.clientX - rect.left - x));
    setPos({ x: `${x}px`, y: `${y}px`, originX: `${originX}px` });
    openMenu(true);
  }

  function handleTriggerClick(e: React.MouseEvent) {
    if (open) closeMenu();
    else openMenu(e.detail === 0);
  }

  function handleTriggerKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    openMenu(true, e.key === "ArrowUp");
  }

  function handleRootKeyDown(e: React.KeyboardEvent) {
    if (!open) return;
    if (e.target === triggerRef.current && e.key !== "Escape") return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeMenu(true);
      return;
    }
    const options = visibleItems();
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      const index = options.indexOf(e.target as HTMLButtonElement);
      const next =
        e.key === "Home"
          ? 0
          : e.key === "End"
            ? options.length - 1
            : (index + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
              options.length;
      options[next]?.focus();
    } else if (
      e.key.length === 1 &&
      e.key !== " " &&
      !e.ctrlKey &&
      !e.metaKey
    ) {
      typeBuffer.current += e.key.toLowerCase();
      clearTimeout(typeTimer.current);
      const match = options.find((option) =>
        option.textContent?.trim().toLowerCase().startsWith(typeBuffer.current),
      );
      match?.focus();
      typeTimer.current = setTimeout(() => {
        typeBuffer.current = "";
      }, 600);
    }
  }

  function handleFocusOut() {
    queueMicrotask(() => {
      if (open && rootRef.current && !rootRef.current.matches(":focus-within"))
        closeMenu();
    });
  }

  const style = {
    ...(pos.x ? { "--menu-x": pos.x } : {}),
    ...(pos.y ? { "--menu-y": pos.y } : {}),
    ...(pos.originX ? { "--origin-x": pos.originX } : {}),
  } as React.CSSProperties;

  return (
    <div
      ref={rootRef}
      className={["menu-demo", className].filter(Boolean).join(" ")}
      data-menu="context"
      data-open={open ? "true" : "false"}
      style={style}
      onKeyDown={handleRootKeyDown}
      onBlur={handleFocusOut}
    >
      <div
        className="context-target"
        data-context
        onContextMenu={handleContextMenu}
      >
        <i className="menu-glyph" data-icon="file" aria-hidden="true">
          {icon}
        </i>
        <div className="context-title">
          <strong>{title}</strong>
          <small>{description}</small>
        </div>
        <button
          type="button"
          ref={triggerRef}
          className="menu-trigger"
          data-trigger
          aria-expanded={open}
          aria-haspopup="menu"
          aria-controls="menu-context"
          aria-label={triggerLabel}
          onClick={handleTriggerClick}
          onKeyDown={handleTriggerKeyDown}
        >
          <i className="menu-glyph" data-icon="dots" aria-hidden="true">
            <DotsGlyph />
          </i>
        </button>
      </div>
      <div
        id="menu-context"
        className="menu-panel"
        role="menu"
        aria-label="context options"
        aria-hidden={!open}
        // @ts-expect-error inert is a valid boolean HTML attribute
        inert={!open ? "" : undefined}
      >
        {items.map((item, index) => (
          <button
            key={item.value}
            type="button"
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            className="menu-item"
            role="menuitem"
            tabIndex={-1}
            data-value={item.value}
            onClick={() => report(item)}
          >
            <i className="menu-glyph" aria-hidden="true">
              {item.icon}
            </i>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
      <p
        className="menu-feedback"
        data-feedback
        role="status"
        aria-live="polite"
      >
        {feedback}
      </p>
    </div>
  );
}
