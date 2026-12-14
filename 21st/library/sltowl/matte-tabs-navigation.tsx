"use client";

import * as React from "react";

export interface MatteTab {
  /** Tab label text */
  label: string;
  /** Tab panel content */
  panel: React.ReactNode;
}

export interface MatteTabsNavigationProps {
  /** Tabs to render. Defaults to the original demo content. */
  tabs?: MatteTab[];
  /** Accessible label for the tablist */
  ariaLabel?: string;
  /** Index of the tab selected on mount */
  defaultIndex?: number;
  className?: string;
}

const FileIcon = () => (
  <i className="menu-glyph " data-icon="file" aria-hidden="true">
    <svg
      viewBox="0 0 28 28"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      aria-hidden="true"
    >
      <path d="M7 4h10l6 6v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm10 0v6h6" />
    </svg>
  </i>
);

const FolderIcon = () => (
  <i className="menu-glyph " data-icon="folder" aria-hidden="true">
    <svg
      viewBox="0 0 28 28"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      aria-hidden="true"
    >
      <path d="M4.5 9a2 2 0 0 1 2-2h5l2.5 3h7.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2Z" />
    </svg>
  </i>
);

const defaultTabs: MatteTab[] = [
  {
    label: "Overview",
    panel: (
      <>
        <span className="nav-eyebrow">STUDIO PROJECT</span>
        <h3>A little more clarity.</h3>
        <p>Your ideas, files and progress in one place.</p>
        <div className="project-meta">
          <span className="status-dot" />
          In progress
          <span className="meta-line" />
          Updated today
        </div>
      </>
    ),
  },
  {
    label: "Files",
    panel: (
      <>
        <div className="document-row">
          <FileIcon />
          <div>
            <strong>Project brief</strong>
            <small>Document · Updated today</small>
          </div>
        </div>
        <div className="document-row">
          <FolderIcon />
          <div>
            <strong>Design assets</strong>
            <small>Folder · Three files</small>
          </div>
        </div>
      </>
    ),
  },
  {
    label: "Activity",
    panel: (
      <>
        <div className="activity-line">
          <span />
          <div>
            <strong>Brief updated</strong>
            <small>Alex · Just now</small>
          </div>
        </div>
        <div className="activity-line">
          <span />
          <div>
            <strong>Assets added</strong>
            <small>Sam · Earlier today</small>
          </div>
        </div>
      </>
    ),
  },
];

export default function MatteTabsNavigation({
  tabs = defaultTabs,
  ariaLabel = "Project sections",
  defaultIndex = 0,
  className,
}: MatteTabsNavigationProps) {
  const id = React.useId();
  const trackRef = React.useRef<HTMLDivElement>(null);
  const buttonRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const panelRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const animations = React.useRef<Map<HTMLElement, Animation>>(new Map());

  const [selected, setSelected] = React.useState(defaultIndex);
  const [ready, setReady] = React.useState(false);

  const position = React.useCallback(() => {
    const track = trackRef.current;
    const button = buttonRefs.current[selected];
    if (!track || !button) return;
    track.style.setProperty("--indicator-x", `${button.offsetLeft}px`);
    track.style.setProperty("--indicator-width", `${button.offsetWidth}px`);
  }, [selected]);

  const reveal = React.useCallback((node: HTMLElement | null) => {
    if (!node) return;
    animations.current.get(node)?.cancel();
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = node.animate(
      [
        { opacity: 0.5, transform: "translateY(4px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 180, easing: "cubic-bezier(.22,.61,.36,1)" },
    );
    animations.current.set(node, animation);
    animation.onfinish = () => animations.current.delete(node);
  }, []);

  const select = React.useCallback(
    (index: number, animate = true) => {
      setSelected(index);
      if (animate) {
        requestAnimationFrame(() => reveal(panelRefs.current[index]));
      }
    },
    [reveal],
  );

  React.useEffect(() => {
    position();
  }, [position]);

  React.useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(position);
    observer.observe(track);
    return () => observer.disconnect();
  }, [position]);

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const count = tabs.length;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? count - 1
          : (selected + (event.key === "ArrowRight" ? 1 : -1) + count) % count;
    select(next);
    buttonRefs.current[next]?.focus();
  };

  return (
    <div
      className={["nav-demo", className].filter(Boolean).join(" ")}
      data-navigation="tabs"
      data-ready={ready}
    >
      <div className="nav-surface tabs-surface">
        <div
          className="nav-track underline-track"
          role="tablist"
          aria-label={ariaLabel}
          ref={trackRef}
          onKeyDown={handleKeyDown}
        >
          <span className="nav-indicator" aria-hidden="true" />
          {tabs.map((tab, index) => (
            <button
              key={tab.label}
              type="button"
              role="tab"
              id={`${id}-tab-${index}`}
              aria-controls={`${id}-panel-${index}`}
              aria-selected={selected === index}
              tabIndex={selected === index ? 0 : -1}
              data-choice={index}
              ref={(node) => {
                buttonRefs.current[index] = node;
              }}
              onClick={() => {
                if (index !== selected) select(index);
              }}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
        {tabs.map((tab, index) => (
          <div
            key={tab.label}
            className="nav-content"
            role="tabpanel"
            id={`${id}-panel-${index}`}
            aria-labelledby={`${id}-tab-${index}`}
            tabIndex={0}
            hidden={selected !== index}
            ref={(node) => {
              panelRefs.current[index] = node;
            }}
          >
            {tab.panel}
          </div>
        ))}
      </div>
    </div>
  );
}
