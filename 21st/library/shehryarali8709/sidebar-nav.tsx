"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

/* ─────────────────────────────────────────────────────────
 * SIDEBAR NAV
 * A collapsible 272 ↔ 52px app sidebar: a workspace switcher
 * with a popover menu, primary navigation, a searchable chat
 * history and a footer call-to-action. One hover highlight
 * glides between rows; collapsing keeps every icon in place
 * while the copy fades and slides away.
 *
 * Props
 *   workspace        { name, logo?, monogram? } for the switcher
 *   workspaceActions menu rows under the workspace ({ key, label, icon?, divider? })
 *   navItems         primary rows ({ key, label, icon, count? })
 *   recents          chat history rows ({ id, label })
 *   footerLabel/Icon footer button; onFooterClick
 *   activeNav / defaultNav, activeRecent / defaultRecent (controlled or not)
 *   collapsed / defaultCollapsed / onCollapsedChange
 *   labels           UI strings (New chat, Chats, Search chats, …)
 *   height           sidebar height in px (default 560)
 *
 * Keyboard: Tab through rows, Esc closes search and the menu,
 * ↑ ↓ Home End move inside the workspace menu.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const EXPANDED = 272;
const COLLAPSED = 52;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

const STYLES = `
.sbn-root{--sbn-copy:180ms;--sbn-ease:${EASE}}
.sbn-row{width:256px;transition-duration:var(--sbn-copy);transition-timing-function:var(--sbn-ease)}
.sbn-copy{opacity:1;transform:translateX(0);transition:opacity var(--sbn-copy) ease-out,transform var(--sbn-copy) var(--sbn-ease)}
.sbn-fade{transition-duration:var(--sbn-copy);transition-timing-function:ease-out}
.sbn-expand{pointer-events:none;opacity:0}
.sbn-glide{left:8px;right:8px}
.sbn-root[data-collapsed="true"] .sbn-row{width:36px}
.sbn-root[data-collapsed="true"] .sbn-copy{pointer-events:none;opacity:0;transform:translateX(-8px)}
.sbn-root[data-collapsed="true"] .sbn-workspace{pointer-events:none}
.sbn-root[data-collapsed="true"] .sbn-logo,.sbn-root[data-collapsed="true"] .sbn-collapse{pointer-events:none;opacity:0}
.sbn-root[data-collapsed="true"] .sbn-expand{pointer-events:auto;opacity:1}
.sbn-root[data-collapsed="true"] .sbn-glide{right:auto;width:36px}
@keyframes sbn-pop{from{opacity:0;transform:scale(.95)}to{opacity:1;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){
  .sbn-root,.sbn-root *,.sbn-menu,.sbn-menu *{transition-duration:0ms!important;animation:none!important}
}
`;

export type SidebarWorkspace = {
  name: string;
  /** small mark shown left of the name (an icon or image) */
  logo?: ReactNode;
  /** one or two letters for the badge inside the workspace menu */
  monogram?: string;
};

export type SidebarWorkspaceAction = {
  key: string;
  label: string;
  icon?: ReactNode;
  /** draw a hairline above this row */
  divider?: boolean;
};

export type SidebarNavItem = {
  key: string;
  label: string;
  icon: ReactNode;
  /** small trailing count, e.g. "3/10" */
  count?: string;
};

export type SidebarRecent = {
  id: string;
  label: string;
};

export type SidebarNavLabels = {
  newChat: string;
  chats: string;
  searchPlaceholder: string;
  noResults: string;
  collapse: string;
  expand: string;
};

export type SidebarNavProps = {
  workspace: SidebarWorkspace;
  /** rows in the workspace popover; the current workspace is always listed first */
  workspaceActions?: SidebarWorkspaceAction[];
  navItems: SidebarNavItem[];
  recents: SidebarRecent[];
  /** footer button; hidden when no label is given */
  footerLabel?: string;
  footerIcon?: ReactNode;
  onFooterClick?: () => void;
  /** controlled primary-nav selection */
  activeNav?: string;
  /** initial primary-nav selection when uncontrolled */
  defaultNav?: string;
  onNavigate?: (key: string) => void;
  /** controlled selected chat id (null for none) */
  activeRecent?: string | null;
  /** initial selected chat id when uncontrolled */
  defaultRecent?: string | null;
  onPick?: (recent: SidebarRecent) => void;
  onNewChat?: () => void;
  onWorkspaceAction?: (key: string) => void;
  /** controlled collapsed state */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  labels?: Partial<SidebarNavLabels>;
  /** sidebar height in px */
  height?: number;
  className?: string;
};

const DEFAULT_LABELS: SidebarNavLabels = {
  newChat: "New chat",
  chats: "Chats",
  searchPlaceholder: "Search chats",
  noResults: "No chats found",
  collapse: "Collapse sidebar",
  expand: "Expand sidebar",
};

/* ── icons ── */

function Svg({ children, size = 18, className = "" }: { children: ReactNode; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

const ChevronDown = ({ size = 16 }: { size?: number }) => (
  <Svg size={size}>
    <path d="m8 10 4 4 4-4" />
  </Svg>
);
const Search = ({ size = 16 }: { size?: number }) => (
  <Svg size={size}>
    <circle cx="11" cy="11" r="6" />
    <path d="m20 20-4.35-4.35" />
  </Svg>
);
const Cross = () => (
  <Svg size={16}>
    <path d="m8 8 8 8M16 8l-8 8" />
  </Svg>
);
const Check = () => (
  <Svg size={18}>
    <path d="m7 12.5 3.2 3L17 9" />
  </Svg>
);
const Compose = () => (
  <Svg size={18}>
    <path d="M12 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-5" />
    <path d="M18.4 3.6a2 2 0 0 1 2.8 2.8L13 14.6l-3.5.9.9-3.5 8-8.4z" />
  </Svg>
);
const SidebarIcon = ({ flip = false }: { flip?: boolean }) => (
  <Svg size={18} className={flip ? "rotate-180" : ""}>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M9 4v16" />
    <path d="m16 10-2 2 2 2" />
  </Svg>
);

/* ── glide highlight: one layer that follows the hovered / focused row ── */

function Glide({
  children,
  rowSelector,
  highlightClassName,
  className = "",
}: {
  children: ReactNode;
  rowSelector: string;
  highlightClassName: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ top: number; height: number } | null>(null);
  const [visible, setVisible] = useState(false);

  const moveTo = (target: EventTarget | null) => {
    const container = ref.current;
    if (!(target instanceof Element) || !container) return;
    const row = target.closest(rowSelector);
    if (!(row instanceof HTMLElement) || !container.contains(row)) return;
    const c = container.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    setBox({ top: r.top - c.top, height: r.height });
    setVisible(true);
  };

  return (
    <div
      ref={ref}
      onMouseOver={(e) => moveTo(e.target)}
      onMouseLeave={() => setVisible(false)}
      onFocusCapture={(e) => moveTo(e.target)}
      onBlurCapture={(e) => {
        if (!ref.current?.contains(e.relatedTarget as Node | null)) setVisible(false);
      }}
      className={`group/glide relative ${className}`}
    >
      <span
        aria-hidden
        className={`pointer-events-none absolute ${highlightClassName}`}
        style={{
          top: box?.top ?? 0,
          height: box?.height ?? 0,
          opacity: box && visible ? 1 : 0,
          transition: `top 220ms ${EASE}, height 220ms ${EASE}, opacity 150ms ease`,
        }}
      />
      {children}
    </div>
  );
}

function RailButton({
  icon,
  label,
  active = false,
  count,
  onClick,
  tabIndex,
}: {
  icon?: ReactNode;
  label: string;
  active?: boolean;
  count?: string;
  onClick?: () => void;
  tabIndex?: number;
}) {
  return (
    <button
      data-row
      type="button"
      title={label}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      tabIndex={tabIndex}
      className={`sbn-row relative z-10 mx-2 flex h-8 items-center rounded-lg px-2 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-ring/40
        transition-[width,background-color,color,transform] active:scale-[0.98]
        focus-visible:ring-2 focus-visible:ring-ring
        ${active ? "bg-accent group-hover/glide:bg-transparent" : ""}`}
    >
      {icon && (
        <span
          className={`flex size-5 shrink-0 items-center justify-center ${active ? "text-foreground" : "text-foreground/70"}`}
        >
          {icon}
        </span>
      )}
      <span
        className={`sbn-copy min-w-0 flex-1 truncate text-[14px] font-medium ${icon ? "ml-1.5" : ""} ${
          active ? "text-foreground" : "text-foreground/75"
        }`}
      >
        {label}
      </span>
      {count && (
        <span className="sbn-copy mr-1 shrink-0 text-[13.5px] font-medium tabular-nums text-muted-foreground">{count}</span>
      )}
    </button>
  );
}

/* ── workspace popover (portal, so the collapsing aside never clips it) ── */

function WorkspaceMenu({
  workspace,
  actions,
  position,
  onClose,
  onAction,
}: {
  workspace: SidebarWorkspace;
  actions: SidebarWorkspaceAction[];
  position: { top: number; left: number };
  onClose: (restoreFocus: boolean) => void;
  onAction?: (key: string) => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    menuRef.current?.querySelector<HTMLElement>("[data-menu-row]")?.focus();
  }, []);

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const rows = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("[data-menu-row]") ?? []);
    const i = rows.indexOf(document.activeElement as HTMLElement);
    const go = (n: number) => {
      e.preventDefault();
      rows[(n + rows.length) % rows.length]?.focus();
    };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(rows.length - 1);
    else if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      onClose(e.key === "Escape");
    }
  };

  const row =
    "relative z-10 flex w-full items-center gap-2 rounded-lg px-2 text-left text-[15px] text-popover-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return createPortal(
    <div
      ref={menuRef}
      role="menu"
      aria-label={workspace.name}
      data-sbn-menu
      onKeyDown={onKeyDown}
      className="sbn-menu fixed z-50 w-64 rounded-[14px] bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-border"
      style={{
        top: position.top,
        left: position.left,
        animation: "sbn-pop 180ms cubic-bezier(0.23,1,0.32,1) both",
        transformOrigin: "top left",
      }}
    >
      <Glide rowSelector="[data-menu-row]" highlightClassName="inset-x-0 rounded-lg bg-accent" className="flex flex-col gap-px">
        <button data-menu-row role="menuitemradio" aria-checked type="button" onClick={() => onClose(true)} className={`${row} h-10`}>
          <span className="flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-foreground text-[12.5px] font-semibold text-background">
            {workspace.monogram ?? workspace.name.charAt(0)}
          </span>
          <span className="min-w-0 flex-1 truncate font-medium">{workspace.name}</span>
          <span className="shrink-0 text-foreground">
            <Check />
          </span>
        </button>
        {actions.map((action) => (
          <div key={action.key} className="contents">
            {action.divider && <div role="separator" className="mx-1 my-1 h-px bg-border" />}
            <button
              data-menu-row
              role="menuitem"
              type="button"
              onClick={() => {
                onAction?.(action.key);
                onClose(true);
              }}
              className={`${row} h-9`}
            >
              {action.icon && (
                <span className="flex size-5 shrink-0 items-center justify-center text-muted-foreground">{action.icon}</span>
              )}
              <span className="min-w-0 flex-1 truncate">{action.label}</span>
            </button>
          </div>
        ))}
      </Glide>
    </div>,
    document.body,
  );
}

export default function SidebarNav({
  workspace,
  workspaceActions = [],
  navItems,
  recents,
  footerLabel,
  footerIcon,
  onFooterClick,
  activeNav,
  defaultNav = "chats",
  onNavigate,
  activeRecent,
  defaultRecent = null,
  onPick,
  onNewChat,
  onWorkspaceAction,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  labels,
  height = 560,
  className = "",
}: SidebarNavProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const headingId = useId();

  const [innerCollapsed, setInnerCollapsed] = useState(defaultCollapsed);
  const collapsed = collapsedProp ?? innerCollapsed;
  const setCollapsed = (next: boolean) => {
    setInnerCollapsed(next);
    onCollapsedChange?.(next);
  };

  const [innerNav, setInnerNav] = useState(defaultNav);
  const currentNav = activeNav ?? innerNav;
  const selectNav = (key: string) => {
    setInnerNav(key);
    onNavigate?.(key);
  };

  const [innerRecent, setInnerRecent] = useState<string | null>(defaultRecent);
  const currentRecent = activeRecent === undefined ? innerRecent : activeRecent;

  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const workspaceRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);

  const q = query.trim().toLowerCase();
  const visibleRecents = recents.filter((r) => r.label.toLowerCase().includes(q));

  /* outside click closes the workspace menu */
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: PointerEvent) => {
      const target = event.target as Element;
      if (!target.closest("[data-sbn-trigger]") && !target.closest("[data-sbn-menu]")) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menuOpen]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const closeSearch = (restoreFocus = false) => {
    setSearchOpen(false);
    setQuery("");
    if (restoreFocus) requestAnimationFrame(() => searchButtonRef.current?.focus());
  };

  const collapse = () => {
    setCollapsed(true);
    setMenuOpen(false);
    closeSearch();
  };

  const toggleMenu = () => {
    if (!menuOpen && workspaceRef.current) {
      const rect = workspaceRef.current.getBoundingClientRect();
      setMenuPos({ top: rect.bottom + 6, left: rect.left });
    }
    setMenuOpen((open) => !open);
  };

  const hiddenTab = collapsed ? -1 : 0;
  const iconBtn =
    "flex items-center justify-center rounded-lg text-muted-foreground outline-none transition-[opacity,background-color,color,transform] hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]";

  return (
    <aside
      data-collapsed={collapsed}
      aria-label="Workspace navigation"
      className={`sbn-root relative flex shrink-0 overflow-hidden rounded-2xl bg-card py-2 text-card-foreground shadow-sm ring-1 ring-border transition-[width] ${className}`}
      style={
        {
          width: collapsed ? COLLAPSED : EXPANDED,
          height,
          transitionDuration: "280ms",
          transitionTimingFunction: EASE,
        } as CSSProperties
      }
    >
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />
      <div className="flex min-h-0 w-[272px] shrink-0 flex-col">
        {/* workspace row */}
        <div className="relative mb-2.5 h-10 shrink-0">
          <button
            ref={workspaceRef}
            data-sbn-trigger
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-hidden={collapsed}
            tabIndex={hiddenTab}
            onClick={toggleMenu}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" && !menuOpen) {
                e.preventDefault();
                toggleMenu();
              }
            }}
            className="sbn-workspace absolute left-2 top-1 flex h-8 w-[218px] items-center rounded-lg px-2 text-left outline-none transition-[background-color,transform] duration-100 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99]"
          >
            <span className="sbn-logo sbn-fade flex size-5 shrink-0 items-center justify-center text-foreground transition-opacity">
              {workspace.logo ?? (
                <span className="flex size-5 items-center justify-center rounded-md bg-foreground text-[10px] font-semibold text-background">
                  {workspace.monogram ?? workspace.name.charAt(0)}
                </span>
              )}
            </span>
            <span className="sbn-copy ml-1.5 min-w-0 flex-1 truncate text-[14px] font-medium text-foreground/80">
              {workspace.name}
            </span>
            <span className={`sbn-copy ml-1 flex shrink-0 text-muted-foreground transition-transform ${menuOpen ? "rotate-180" : ""}`}>
              <ChevronDown />
            </span>
          </button>

          {menuOpen && (
            <WorkspaceMenu
              workspace={workspace}
              actions={workspaceActions}
              position={menuPos}
              onAction={onWorkspaceAction}
              onClose={(restore) => {
                setMenuOpen(false);
                if (restore) workspaceRef.current?.focus();
              }}
            />
          )}

          <button
            type="button"
            aria-label={text.collapse}
            aria-hidden={collapsed}
            tabIndex={hiddenTab}
            onClick={collapse}
            className={`sbn-collapse sbn-fade absolute right-2 top-1 size-8 ${iconBtn}`}
          >
            <SidebarIcon />
          </button>
          <button
            type="button"
            aria-label={text.expand}
            aria-hidden={!collapsed}
            tabIndex={collapsed ? 0 : -1}
            onClick={() => setCollapsed(false)}
            className={`sbn-expand sbn-fade absolute left-2 top-0.5 size-9 ${iconBtn}`}
          >
            <SidebarIcon flip />
          </button>
        </div>

        {/* primary navigation */}
        <nav aria-label="Primary">
          <Glide rowSelector="[data-row]" highlightClassName="sbn-glide rounded-lg bg-accent" className="flex flex-col gap-px">
            <RailButton
              icon={<Compose />}
              label={text.newChat}
              onClick={() => {
                if (activeRecent === undefined) setInnerRecent(null);
                selectNav("chats");
                onNewChat?.();
              }}
            />
            {navItems.map((item) => (
              <RailButton
                key={item.key}
                icon={item.icon}
                label={item.label}
                count={item.count}
                active={currentNav === item.key}
                onClick={() => selectNav(item.key)}
              />
            ))}
          </Glide>
        </nav>

        {/* chat history */}
        <div className="mt-3 min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="sbn-copy relative mx-2 mb-1 h-8">
            <div
              aria-hidden={searchOpen}
              className={`absolute inset-0 flex items-center gap-1 px-1.5 text-[14px] font-medium text-muted-foreground transition-[opacity,transform] duration-200 ${
                searchOpen ? "pointer-events-none -translate-x-1 opacity-0" : "translate-x-0 opacity-100"
              }`}
              style={{ transitionTimingFunction: EASE }}
            >
              <ChevronDown />
              <span id={headingId}>{text.chats}</span>
            </div>

            <button
              ref={searchButtonRef}
              type="button"
              aria-label={text.searchPlaceholder}
              aria-expanded={searchOpen}
              tabIndex={searchOpen || collapsed ? -1 : 0}
              onClick={() => setSearchOpen(true)}
              className={`absolute right-0 top-0 z-10 size-8 duration-200 ${iconBtn} ${searchOpen ? "pointer-events-none opacity-0" : "opacity-100"}`}
            >
              <Search />
            </button>

            <div
              className={`absolute right-0 top-0 z-20 flex h-8 items-center overflow-hidden rounded-lg bg-muted text-muted-foreground ring-1 ring-border transition-[width,opacity] duration-200 focus-within:ring-ring ${
                searchOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
              }`}
              style={{ width: searchOpen ? "100%" : 28, transitionTimingFunction: EASE }}
            >
              <span className="ml-2 flex shrink-0 items-center justify-center">
                <Search size={15} />
              </span>
              <input
                ref={searchRef}
                value={query}
                tabIndex={searchOpen ? 0 : -1}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.preventDefault();
                    closeSearch(true);
                  }
                }}
                placeholder={text.searchPlaceholder}
                aria-label={text.searchPlaceholder}
                className="ml-1.5 min-w-0 flex-1 bg-transparent text-[14.5px] font-medium text-foreground focus:outline-none focus-visible:ring-1 focus-visible:ring-ring/40 placeholder:text-muted-foreground"
              />
              <button
                type="button"
                aria-label="Close search"
                tabIndex={searchOpen ? 0 : -1}
                onClick={() => closeSearch(true)}
                className={`size-8 shrink-0 ${iconBtn}`}
              >
                <Cross />
              </button>
            </div>
          </div>

          <Glide rowSelector="[data-row]" highlightClassName="sbn-glide rounded-lg bg-accent" className="sbn-copy flex flex-col gap-px">
            <ul aria-labelledby={headingId} className="contents">
              {visibleRecents.map((item) => (
                <li key={item.id} className="contents">
                  <RailButton
                    label={item.label}
                    active={item.id === currentRecent}
                    tabIndex={hiddenTab}
                    onClick={() => {
                      selectNav("chats");
                      if (activeRecent === undefined) setInnerRecent(item.id);
                      onPick?.(item);
                    }}
                  />
                </li>
              ))}
            </ul>
            {q && visibleRecents.length === 0 && (
              <div role="status" className="sbn-copy mx-2 px-2 py-2 text-[14px] text-muted-foreground">
                {text.noResults}
              </div>
            )}
          </Glide>
        </div>

        {/* footer */}
        {footerLabel && (
          <div className="sbn-copy mx-2 mt-2 w-[256px] border-t border-border pt-3">
            <button
              type="button"
              tabIndex={hiddenTab}
              onClick={onFooterClick}
              className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-muted text-[14px] font-medium text-foreground outline-none ring-1 ring-border transition-[background-color,transform] duration-150 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]"
            >
              {footerIcon}
              {footerLabel}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
