"use client";
import { useEffect, useRef, useState } from "react";

type IconName = "folder" | "file" | "pin";

interface SidebarSection {
  label: string;
  icon: IconName;
  title: string;
  description: string;
  count: string;
}

interface MatteSidebarNavigationProps {
  sections?: SidebarSection[];
  navLabel?: string;
  defaultSelected?: number;
  defaultCollapsed?: boolean;
  className?: string;
}

const DEFAULT_SECTIONS: SidebarSection[] = [
  {
    label: "Projects",
    icon: "folder",
    title: "Projects",
    description: "A place for your next idea.",
    count: "Three active projects",
  },
  {
    label: "Files",
    icon: "file",
    title: "Files",
    description: "Everything you need, together.",
    count: "Ten project files",
  },
  {
    label: "Saved",
    icon: "pin",
    title: "Saved",
    description: "Keep the details that matter.",
    count: "Four saved items",
  },
];

const ITEM_HEIGHT = 44;

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      aria-hidden="true"
    >
      <path d="m8 11 6 6 6-6" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      aria-hidden="true"
    >
      <path d="M4.5 9a2 2 0 0 1 2-2h5l2.5 3h7.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2Z" />
    </svg>
  );
}

function FileIcon() {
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

function PinIcon() {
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

const ICONS: Record<IconName, () => JSX.Element> = {
  folder: FolderIcon,
  file: FileIcon,
  pin: PinIcon,
};

export default function MatteSidebarNavigation({
  sections = DEFAULT_SECTIONS,
  navLabel = "Workspace sections",
  defaultSelected = 0,
  defaultCollapsed = false,
  className,
}: MatteSidebarNavigationProps) {
  const [selected, setSelected] = useState(defaultSelected);
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [ready, setReady] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const node = contentRef.current;
    if (!node) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) return;
    const animation = node.animate(
      [
        { opacity: 0.5, transform: "translateY(4px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 180, easing: "cubic-bezier(.22,.61,.36,1)" },
    );
    return () => animation.cancel();
  }, [selected]);

  const active = sections[selected] ?? sections[0];
  const ActiveIcon = ICONS[active.icon];

  function toggleCollapsed() {
    setCollapsed((value) => !value);
  }

  return (
    <div
      className={["nav-demo", className].filter(Boolean).join(" ")}
      data-navigation="sidebar"
      data-collapsed={collapsed ? "true" : "false"}
      data-ready={ready ? "true" : "false"}
      style={{ ["--side-y" as any]: `${selected * ITEM_HEIGHT}px` }}
    >
      <div className="nav-surface sidebar-surface">
        <nav className="side-rail" aria-label={navLabel}>
          <button
            type="button"
            className="rail-toggle"
            data-collapse=""
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            aria-expanded={!collapsed}
            onClick={toggleCollapsed}
          >
            <i
              className="menu-glyph arrow-left"
              data-icon="chevron"
              aria-hidden="true"
            >
              <ChevronIcon />
            </i>
          </button>
          <div className="side-links">
            <span className="side-marker" aria-hidden="true" />
            {sections.map((section, index) => {
              const Icon = ICONS[section.icon];
              return (
                <button
                  key={section.label}
                  type="button"
                  data-section={index}
                  aria-label={section.label}
                  aria-current={selected === index ? "page" : undefined}
                  onClick={() => setSelected(index)}
                >
                  <i
                    className="menu-glyph"
                    data-icon={section.icon}
                    aria-hidden="true"
                  >
                    <Icon />
                  </i>
                  <span>{section.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
        <section
          className="side-content"
          ref={contentRef}
          data-side-content
          aria-live="polite"
        >
          <i className="menu-glyph" aria-hidden="true">
            <ActiveIcon />
          </i>
          <h3>{active.title}</h3>
          <p>{active.description}</p>
          <small>{active.count}</small>
        </section>
      </div>
    </div>
  );
}
