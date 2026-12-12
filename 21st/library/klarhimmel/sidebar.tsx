/// <reference path="../css.d.ts" />
import { createContext, useContext, useId, useLayoutEffect, useRef, type AnchorHTMLAttributes, type DetailsHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { ArrowLeft, ChevronRight, Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { Tooltip } from './tooltip';
import { BlockPlacementContext } from '../lib/placement';
import './sidebar.css';

// An app's side navigation, drawn from the app-shell-sidebar block. Everything works rendered on the server with no script:
// groups are native <details>, and under 56rem of SidebarLayout the sidebar is a top bar with a menu button that opens the
// navigation as a drawer from the right, the side of the button (one more <details>; sidebar.css). Felix 2026-10-22: "mobile menu
// should be a hamburger in the top bar", then "move to the right side of the top bar". The backdrop belongs to the button, so tapping it closes the drawer with no script; with script, Escape and
// following a link close it too.
// Height comes from the parent (full height in SidebarLayout); no limit on groups or items.

const Ctx = createContext({ rail: false, inLayout: false });
const focus = 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--kh-focus)';

export interface SidebarLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** The <Sidebar>: beside the content from 56rem of this layout's width (sticky, full height), above it when narrower. */
  sidebar?: ReactNode;
  children: ReactNode;
  /** 'panels' (default; Felix 2026-10-22 14:4x "we make it the default look for all our apps"): from 56rem the sidebar and the
   *  content are rounded panels floating on a soft canvas with an even gap (sidebar.css, --kh-shell-* variables). 'flush': the
   *  sidebar column against the window edge with a line, as before. Phones keep the top bar and drawer either way. */
  frame?: 'panels' | 'flush';
  /** A focus page (a task, a board): no sidebar, the work gets the whole width. */
  focus?: boolean;
  /** A top bar over the content (a focus page's way back, title and actions): its own floating panel in the panels frame. */
  bar?: ReactNode;
  /** The bar is one element of the app's own that fills the bar's panel edge to edge (its own surface and padding): no padding or
   *  line from the shell, its corners follow the panel's. */
  barFlush?: boolean;
  /** No content panel: the work sits on the canvas and draws its own panels (a board's columns). Panels frame only. */
  bareContent?: boolean;
  /** The bar on the canvas with no panel of its own (a board's title and zoom over its columns, Felix 28 Oct: "the title on the
   *  canvas with no panel, so the columns carry the eye"). Panels frame only. */
  barOpen?: boolean;
  /** The page's address (a route or hash). In the panels frame from 56rem the content panel scrolls, not the window, so a host's
   *  scrollTo(0, 0) on navigation misses it: when this changes, the content panel goes back to its top. */
  scrollKey?: string;
}

/** The app shell: a sidebar column and the content. Responsive by its own width (a container), not the viewport. The content is
 *  one column (the bar, then the children in one panel), so a host can pass any number of children. */
export function SidebarLayout({ sidebar, children, frame = 'panels', focus = false, bar, barFlush = false, bareContent = false, barOpen = false, scrollKey, className, ...rest }: SidebarLayoutProps) {
  const side = !focus && sidebar != null;
  const content = useRef<HTMLDivElement>(null);
  const seen = useRef(scrollKey);
  // Before paint, so the new page never shows at the old one's scroll.
  useLayoutEffect(() => {
    if (seen.current === scrollKey) return;
    seen.current = scrollKey;
    content.current?.scrollTo?.(0, 0);
  }, [scrollKey]);
  return (
    <div className={cn('kh-sidebar-layout', className)} data-frame={frame} data-focus={side ? undefined : ''} {...rest}>
      <div className="kh-sidebar-grid">
        {side && (
          <Ctx.Provider value={{ rail: false, inLayout: true }}>
            <div className="kh-sidebar-slot">{sidebar}</div>
          </Ctx.Provider>
        )}
        <div className="kh-shell-main" data-bare={bareContent ? '' : undefined}>
          {bar != null && <div className="kh-shell-bar" data-flush={barFlush ? '' : undefined} data-open={barOpen ? '' : undefined}>{bar}</div>}
          <div ref={content} className="kh-shell-content" data-bare={bareContent ? '' : undefined}>
            {/* The content is an app panel: blocks in it drop their page band and column (InPanel), with no wrapper. */}
            <BlockPlacementContext.Provider value="panel">{children}</BlockPlacementContext.Provider>
          </div>
        </div>
      </div>
    </div>
  );
}

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  /** Always shown, also when the rest folds away (the brand row). */
  header?: ReactNode;
  /** Inside SidebarLayout: the menu button's name under 56rem ("Menu"); the button opens the navigation as a drawer.
   *  Without it the sidebar stays above the content on a narrow screen. */
  foldLabel?: ReactNode;
  /** The same button's name while the drawer is open (it shows an X then). Default "Close menu". */
  closeLabel?: ReactNode;
  /** A narrow rail of icons: item and group names go to screen readers and tooltips. */
  rail?: boolean;
  children: ReactNode;
}

export function Sidebar({ header, foldLabel, closeLabel = 'Close menu', rail = false, className, children, ...rest }: SidebarProps) {
  const { inLayout } = useContext(Ctx);
  const body = <div className="kh-sidebar-body flex min-h-0 flex-1 flex-col">{children}</div>;
  return (
    <Ctx.Provider value={{ rail, inLayout: false }}>
      <aside data-rail={rail || undefined} className={cn('kh-sidebar flex h-full min-h-0 flex-col bg-kh-surface', className)} {...rest}>
        {inLayout && foldLabel ? (
          <>
            <div className="kh-sidebar-top">{header}</div>
            <details
              className="kh-sidebar-fold flex min-h-0 flex-1 flex-col"
              onKeyDown={(e) => { if (e.key === 'Escape' && e.currentTarget.open) { e.currentTarget.open = false; e.currentTarget.querySelector('summary')?.focus(); } }}
              onClick={(e) => { if ((e.target as HTMLElement).closest('a[href]')) e.currentTarget.open = false; }}
            >
              <summary className={cn('kh-sidebar-menu inline-flex size-11 cursor-pointer list-none items-center justify-center rounded-kh text-kh-ink hover:bg-kh-surface-2 [&::-webkit-details-marker]:hidden', focus)}>
                {/* One button opens and closes: a menu icon and its name while closed, an X and closeLabel while open (sidebar.css). */}
                <Menu aria-hidden className="kh-sidebar-open size-5" />
                <X aria-hidden className="kh-sidebar-close size-5" />
                <span className="kh-sidebar-open sr-only">{foldLabel}</span>
                <span className="kh-sidebar-close sr-only">{closeLabel}</span>
              </summary>
              {body}
            </details>
          </>
        ) : (
          <>{header}{body}</>
        )}
      </aside>
    </Ctx.Provider>
  );
}

/** The brand row: a name or logo and an optional action (a rail toggle). */
export function SidebarHeader({ action, className, children, ...rest }: HTMLAttributes<HTMLDivElement> & { action?: ReactNode }) {
  const { rail } = useContext(Ctx);
  return (
    <div className={cn('flex min-h-14 items-center gap-2 border-b border-kh-line px-3', rail ? 'justify-center' : 'justify-between pl-4', className)} {...rest}>
      <div data-kh-rail-name={rail || undefined} className={cn('flex min-w-0 flex-1 flex-col justify-center gap-0.5 py-2', rail && 'sr-only')}>{children}</div>
      {action}
    </div>
  );
}

/** A slot above the navigation, for a search form. */
export function SidebarSearch({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-3 pt-3', className)} {...rest} />;
}

export interface SidebarNavProps extends HTMLAttributes<HTMLElement> {
  /** Names the navigation landmark. Not shown. (Or aria-labelledby.) */
  label?: string;
}

/** The labelled, scrolling navigation: SidebarMenu and SidebarGroup inside. */
export function SidebarNav({ label, className, ...rest }: SidebarNavProps) {
  return <nav aria-label={label} className={cn('flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2', className)} {...rest} />;
}

/** A list of SidebarItems outside a group. */
export function SidebarMenu({ className, inset, ...rest }: HTMLAttributes<HTMLUListElement> & { inset?: boolean }) {
  return <ul className={cn('flex flex-col gap-0.5', inset && 'pl-4', className)} {...rest} />;
}

const countClass = 'text-kh-caption tabular-nums text-kh-muted';

export interface SidebarItemProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  /** The page the person is on: aria-current, a soft fill and a heavier weight (never the fill alone); no bar at the side at any width (Felix 2026-10-21 16:2x). */
  current?: boolean;
  icon?: ReactNode;
  /** An accent count that wants attention ("3 to answer"). */
  badge?: ReactNode;
  /** A quiet count or note at the end of the row. */
  meta?: ReactNode;
  /** The name in the rail's tooltip. Defaults to the children when they are a string. */
  tooltip?: string;
  children: ReactNode;
}

export function SidebarItem({ href, current, icon, badge, meta, tooltip, className, children, ...rest }: SidebarItemProps) {
  const { rail } = useContext(Ctx);
  const link = (
    <a
      href={href}
      aria-current={current ? 'page' : undefined}
      data-kh-rail-item={rail || undefined}
      className={cn(
        'relative flex min-h-9 items-center gap-3 rounded-kh px-3 text-kh-small font-medium pointer-coarse:min-h-11',
        current ? 'bg-(--kh-row-active) font-semibold text-kh-ink' : 'text-kh-ink-2 hover:bg-kh-surface-2 hover:text-kh-ink',
        rail && 'justify-center px-0',
        focus,
        className,
      )}
      {...rest}
    >
      {icon}
      <span data-kh-rail-name={rail || undefined} className={cn('min-w-0 flex-1 truncate', rail && 'sr-only')}>{children}</span>
      {badge != null && badge !== '' && (
        <span className={cn('rounded-kh-pill bg-kh-accent-soft px-2 text-kh-caption tabular-nums text-kh-accent-ink', rail && 'absolute right-0 top-0 min-w-4 px-1 text-center text-[0.625rem] leading-4')}>{badge}</span>
      )}
      {meta != null && meta !== '' && <span className={cn(countClass, rail && 'sr-only')}>{meta}</span>}
    </a>
  );
  const name = tooltip ?? (typeof children === 'string' ? children : undefined);
  return <li>{rail && name ? <Tooltip content={name} side="right">{link}</Tooltip> : link}</li>;
}

export interface SidebarGroupProps extends Omit<DetailsHTMLAttributes<HTMLElement>, 'open' | 'onToggle'> {
  label: ReactNode;
  /** false: a fixed heading, always open. */
  collapsible?: boolean;
  /** Whether a collapsible group starts open (a native <details>, no script needed). */
  defaultOpen?: boolean;
  /** Controlled instead: a button with aria-expanded, for an app that keeps the state itself. Needs onOpenChange. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  badge?: ReactNode;
  meta?: ReactNode;
  /** Indent the items under the heading (groups of plain text links, no icons). */
  inset?: boolean;
  children: ReactNode;
}

export function SidebarGroup({ label, collapsible = true, defaultOpen, open, onOpenChange, badge, meta, inset, className, children, ...rest }: SidebarGroupProps) {
  const id = useId();
  const { rail } = useContext(Ctx);
  const list = (hidden?: boolean) => <SidebarMenu id={`${id}-g`} inset={inset && !rail} hidden={hidden}>{children}</SidebarMenu>;
  const counts = (
    <span className="flex shrink-0 items-center gap-1.5">
      {badge != null && badge !== '' && <span className="rounded-kh-pill bg-kh-accent-soft px-2 text-kh-caption tabular-nums text-kh-accent-ink">{badge}</span>}
      {meta != null && meta !== '' && <span className={countClass}>{meta}</span>}
    </span>
  );
  const head = cn('flex min-h-9 pointer-coarse:min-h-11 w-full items-center justify-between gap-2 rounded-kh px-3 text-kh-small text-kh-ink hover:bg-kh-surface-2', focus);
  const title = (chevron: ReactNode) => <span className="flex min-w-0 items-center gap-1.5 truncate font-medium">{chevron}{label}</span>;

  if (rail || !collapsible) {
    return (
      <div className={cn('mb-3 flex flex-col', className)} {...(rest as HTMLAttributes<HTMLDivElement>)}>
        <p className={cn('flex min-h-8 items-end px-3 pb-1 pt-3 text-kh-caption text-kh-muted', rail && 'sr-only')}>{label}</p>
        {list()}
      </div>
    );
  }
  if (onOpenChange) {
    const shown = !!open;
    return (
      <div className={cn('flex flex-col gap-0.5', className)} {...(rest as HTMLAttributes<HTMLDivElement>)}>
        <button type="button" aria-expanded={shown} aria-controls={`${id}-g`} onClick={() => onOpenChange(!shown)} className={head}>
          {title(<ChevronRight aria-hidden className={cn('size-4 shrink-0 text-kh-muted transition-transform', shown && 'rotate-90')} />)}
          {counts}
        </button>
        {list(!shown)}
      </div>
    );
  }
  return (
    // The chevron turns with its own group only: a group-open variant would also match an open group around it, so nested groups
    // inside an open one would all point down while closed.
    <details open={defaultOpen} className={cn('flex flex-col gap-0.5 [&[open]>summary>span>svg:first-child]:rotate-90', className)} {...rest}>
      <summary className={cn(head, 'cursor-pointer list-none [&::-webkit-details-marker]:hidden')}>
        {title(<ChevronRight aria-hidden className="size-4 shrink-0 text-kh-muted transition-transform" />)}
        {counts}
      </summary>
      {list()}
    </details>
  );
}

/** The page's title for SidebarLayout's bar: the H1 (and a badge) at the start, actions at the end, as the bar's two children so
 *  the panels bar lays them out at the sidebar switcher's 60 px. /ws and the builder each had this copy. */
export function PageBar({ title, badge, actions }: { title: ReactNode; badge?: ReactNode; actions?: ReactNode }) {
  return (
    <>
      <div className="flex min-h-11 min-w-0 flex-wrap items-center gap-3"><h1 className="font-kh-display text-kh-heading font-semibold [overflow-wrap:anywhere]">{title}</h1>{badge}</div>
      {actions && <div className="flex flex-wrap items-center justify-end gap-2">{actions}</div>}
    </>
  );
}

/** A focus page's bar (SidebarLayout focus, the sidebar hidden): the way back at the start, the title, actions at the end. A row on
 *  a phone; from 56rem the wrapper dissolves so its three parts are the panels bar's three columns and the title sits centred.
 *  Studio drew this and Klar Agent copied it (Felix 10-27 22:3x "the back button appears in the top bar"); both import this one. */
export function FocusBar({ back, backLabel = 'Back', title, actions }: { back: string; backLabel?: string; title: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex min-h-14 min-w-0 flex-1 items-center gap-3 px-3 @4xl:contents">
      {/* 44 px on every pointer, and a press darkens and settles at once, so the tap reads as taken (KUI-102). */}
      <a href={back} aria-label={backLabel} className="inline-flex size-11 shrink-0 touch-manipulation items-center justify-center rounded-[10px] border border-(--kh-card-line) text-kh-ink-2 transition-[transform,background-color] duration-(--kh-dur) ease-out hover:bg-kh-surface-2 hover:text-kh-ink active:scale-95 active:bg-kh-surface-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus) motion-reduce:transform-none"><ArrowLeft aria-hidden className="size-4" /></a>
      <h1 className="min-w-0 flex-1 truncate font-medium @4xl:text-center">{title}</h1>
      {/* The right column keeps a 44 px control's height even when empty, so every bar is the same height. */}
      <div className="flex items-center justify-end gap-2 @4xl:min-h-11">{actions}</div>
    </div>
  );
}

/** The foot: settings, the account, a theme toggle. */
export function SidebarFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex items-center justify-between gap-2 border-t border-kh-line px-2 py-2', className)} {...rest} />;
}
