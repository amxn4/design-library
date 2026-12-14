"use client";
import * as React from "react";

export interface DetailsDisplayItem {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}

export interface DetailsDisplayProps {
  title?: string;
  ariaLabel?: string;
  icon?: React.ReactNode;
  items?: DetailsDisplayItem[];
  extraItems?: DetailsDisplayItem[];
  caption?: string;
  moreLabel?: string;
  fewerLabel?: string;
  defaultExpanded?: boolean;
  onToggle?: (expanded: boolean) => void;
  className?: string;
}

const defaultIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5m-18 5 9 5 9-5" />
  </svg>
);

const chevron = (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/**
 * Ported from SLtowl's SL UI Library "details-display" vanilla package
 * (public/packages/details-display). Original behaviour preserved:
 * - a details list (dl) of primary properties
 * - a collapsible region of extra properties toggled by a "More details" /
 *   "Fewer details" button
 * - focus moves back to the toggle button when collapsing while focus was
 *   inside the collapsed region
 * - a visually-hidden live region announces expand/collapse changes
 */
export default function DetailsDisplay({
  title = "Project details",
  ariaLabel = "Details list",
  icon = defaultIcon,
  items = [
    { label: "Project", value: "Studio" },
    { label: "Owner", value: "Alex Lee" },
    { label: "Visibility", value: <span className="dd-pill">Private</span> },
  ],
  extraItems = [
    { label: "Project ID", value: "PRJ-2048", mono: true },
    { label: "Region", value: "Europe" },
    { label: "Created", value: "Sep 01, 2026" },
  ],
  caption = "Expand the properties without leaving the card.",
  moreLabel = "More details",
  fewerLabel = "Fewer details",
  defaultExpanded = false,
  onToggle,
  className,
}: DetailsDisplayProps) {
  const [expanded, setExpanded] = React.useState(defaultExpanded);
  const [liveMessage, setLiveMessage] = React.useState("");
  const rootRef = React.useRef<HTMLDivElement>(null);
  const extraRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  const toggle = React.useCallback(
    (value: boolean = !expanded) => {
      const extra = extraRef.current;
      if (!extra) return;
      const root = rootRef.current;
      const activeElement = root?.ownerDocument.activeElement;
      if (!value && activeElement && extra.contains(activeElement)) {
        buttonRef.current?.focus({ preventScroll: true });
      }
      setExpanded(value);
      setLiveMessage(
        value ? "Additional details shown." : "Additional details hidden.",
      );
      onToggle?.(value);
    },
    [expanded, onToggle],
  );

  return (
    <div
      className={["dd-demo", className].filter(Boolean).join(" ")}
      data-display="details"
      data-expanded={expanded}
      tabIndex={-1}
      ref={rootRef}
    >
      <div className="dd-scene">
        <section className="dd-card dd-card--details" aria-label={ariaLabel}>
          <div className="dd-head">
            <h3>{title}</h3>
            <span className="dd-icon">{icon}</span>
          </div>
          <dl className="dd-details">
            {items.map((item, i) => (
              <div key={i}>
                <dt>{item.label}</dt>
                <dd className={item.mono ? "dd-mono" : undefined}>
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
          <div
            className="dd-collapse"
            data-expanded={expanded}
            data-extra
            aria-hidden={!expanded}
            inert={!expanded ? true : undefined}
            ref={extraRef}
          >
            <div>
              <dl className="dd-details dd-details--extra">
                {extraItems.map((item, i) => (
                  <div key={i}>
                    <dt>{item.label}</dt>
                    <dd className={item.mono ? "dd-mono" : undefined}>
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="dd-bottom">
            <button
              className="dd-button"
              type="button"
              data-action="toggle"
              aria-expanded={expanded}
              ref={buttonRef}
              onClick={() => toggle()}
            >
              {expanded ? fewerLabel : moreLabel}
              {chevron}
            </button>
          </div>
        </section>
      </div>
      {caption ? <p className="dd-caption">{caption}</p> : null}
      <span
        className="dd-sr"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {liveMessage}
      </span>
    </div>
  );
}
