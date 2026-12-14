"use client"

// Prestige UI (prestigeui.com), MIT License. Source: https://github.com/vora-aryan/Prestige-UI/blob/main/components/prestigeui/navbar-announce.tsx
// Shared helpers (navbar-ui.tsx, prestige-brand.tsx) are inlined below.

import * as React from "react";
import { AnimatePresence, motion, useMotionValue, MotionConfig } from "motion/react"
import { cn } from "@/lib/utils"
import { ArrowRight, X } from "lucide-react"

export { BrandMark }

/** Strong ease-out: responds at once, lands softly. */
export const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * One accent for meaning only (unread dots, progress, selection). Retint by
 * overriding --nav-accent on the header.
 */
export const accentVars = "[--nav-accent:#2f6bff] dark:[--nav-accent:#5b8bff]";

/** The focus ring every control in the family shares. */
export const ring =
  "outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--nav-accent)_45%,transparent)] focus-visible:ring-offset-1 focus-visible:ring-offset-background";

/** Floating surfaces: hairline border plus a soft, layered shadow. */
export const surface =
  "border border-border bg-background shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(15,23,42,0.22)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_16px_40px_-12px_rgba(0,0,0,0.7)]";

// Placeholder links ("#") stay put instead of jumping or changing the URL.
// Real hrefs passed in by you navigate as usual.
export const preventPlaceholder = (event: React.MouseEvent<HTMLAnchorElement>) => {
  if (event.currentTarget.getAttribute("href") === "#") event.preventDefault();
};

/** The brand mark plus wordmark, shared by every navbar. */
export function Logo({
  name = "Prestige UI",
  href = "#",
  className,
  hideName = false,
}: {
  name?: string;
  href?: string;
  className?: string;
  hideName?: boolean;
}) {
  return (
    <a
      href={href}
      onClick={preventPlaceholder}
      aria-label={hideName ? name : undefined}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-md text-[15px] font-semibold tracking-[-0.02em]",
        ring,
        className,
      )}
    >
      <BrandMark className="size-7" />
      {hideName ? null : name}
    </a>
  );
}

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-grid h-5 min-w-5 place-items-center rounded-[5px] border border-border bg-muted/60 px-1 font-sans text-[11px] font-medium text-muted-foreground",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

const subscribeNothing = () => () => {};

/** True on Apple platforms, so shortcuts read ⌘ there and Ctrl elsewhere. */
export function useIsMac() {
  return React.useSyncExternalStore(
    subscribeNothing,
    () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent),
    () => true,
  );
}

function scrollParent(node: HTMLElement | null): HTMLElement | Window {
  let el = node?.parentElement ?? null;
  while (el && el !== document.body) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(el).overflowY)) return el;
    el = el.parentElement;
  }
  return window;
}

/**
 * Scroll position of whatever actually scrolls this header: the window, or
 * the nearest scrolling ancestor (a preview pane, an app shell). Returns
 * a motion value so reading it never re-renders the tree.
 */
export function useScrollY(ref: React.RefObject<HTMLElement | null>) {
  const y = useMotionValue(0);

  React.useEffect(() => {
    const source = scrollParent(ref.current);
    const read = () => {
      const top = source === window ? window.scrollY : (source as HTMLElement).scrollTop;
      y.set(Math.max(0, top));
    };
    read();
    source.addEventListener("scroll", read, { passive: true });
    return () => {
      source.removeEventListener("scroll", read);
    };
  }, [ref, y]);

  return { y };
}

/**
 * Closes a popover on Escape (returning focus to its trigger) or on a
 * pointer press outside every element in `refs`.
 */
export function useDismiss(
  open: boolean,
  close: () => void,
  refs: React.RefObject<HTMLElement | null>[],
  trigger?: React.RefObject<HTMLElement | null>,
) {
  const closeRef = React.useRef(close);
  React.useEffect(() => {
    closeRef.current = close;
  });

  React.useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (refs.some((ref) => ref.current?.contains(target))) return;
      closeRef.current();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      closeRef.current();
      trigger?.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
    // refs are stable ref objects
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

/** Arrow keys, Home and End move focus between a menu's items. */
export function onMenuKeyDown(event: React.KeyboardEvent<HTMLElement>) {
  const items = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"],[role="menuitemradio"]'),
  );
  if (!items.length) return;
  const index = items.indexOf(document.activeElement as HTMLElement);
  let next = -1;
  if (event.key === "ArrowDown") next = (index + 1) % items.length;
  else if (event.key === "ArrowUp") next = (index - 1 + items.length) % items.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = items.length - 1;
  if (next < 0) return;
  event.preventDefault();
  items[next].focus();
}

/** Focuses the first item of a menu once it has mounted. */
export function focusFirstItem(menu: React.RefObject<HTMLElement | null>) {
  requestAnimationFrame(() =>
    menu.current
      ?.querySelector<HTMLElement>('[role="menuitem"],[role="menuitemradio"],input')
      ?.focus(),
  );
}

/**
 * A floating panel anchored under its trigger. It grows from the trigger's
 * side, enters with ease-out and leaves faster than it came.
 */
export function Popover({
  open,
  align = "start",
  className,
  children,
  ...rest
}: {
  open: boolean;
  align?: "start" | "end" | "center";
  className?: string;
  children: React.ReactNode;
  ref?: React.Ref<HTMLDivElement>;
} & Omit<React.HTMLAttributes<HTMLDivElement>, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd">) {
  const origin = align === "end" ? "top right" : align === "center" ? "top center" : "top left";
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          {...rest}
          initial={{ opacity: 0, y: -4, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.22, ease: EASE } }}
          exit={{ opacity: 0, y: -2, scale: 0.98, transition: { duration: 0.12, ease: "easeOut" } }}
          style={{ transformOrigin: origin }}
          className={cn(
            "absolute top-full z-50 mt-2 rounded-xl p-1",
            surface,
            align === "end" ? "right-0" : align === "center" ? "left-1/2 -translate-x-1/2" : "left-0",
            className,
          )}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** Two lines that fold into an X. Pure transform, no icon swap flicker. */
export function MenuGlyph({ open }: { open: boolean }) {
  return (
    <span aria-hidden className="relative block h-3 w-4">
      <span
        className={cn(
          "absolute top-[5px] left-0 h-[1.5px] w-4 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          open ? "rotate-45" : "-translate-y-[3px]",
        )}
      />
      <span
        className={cn(
          "absolute top-[5px] left-0 h-[1.5px] w-4 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          open ? "-rotate-45" : "translate-y-[3px]",
        )}
      />
    </span>
  );
}

/**
 * The Prestige UI mark: a hexagonal P ribbon around a small shaded cube,
 * drawn inline so it needs no image files. Ink in light mode, slate in dark;
 * `tone="ink"` keeps the ink colors for marks that sit on white in any theme.
 */
function BrandMark({ className, tone = "auto" }: { className?: string; tone?: "auto" | "ink" }) {
  const dark = tone === "auto";
  return (
    <svg viewBox="245 214 764 764" className={cn("size-6 shrink-0", className)} aria-hidden>
      <path
        d="M626 222 961 414V772L622 975 519 917V780L628 835 838 712V481L628 357 413 481V866L292 798V414Z"
        strokeWidth="14"
        strokeLinejoin="round"
        className={cn("fill-[#1b1d23] stroke-[#1b1d23]", dark && "dark:fill-[#8fa2c3] dark:stroke-[#8fa2c3]")}
      />
      <path d="M627 478 734 539 627 600 520 539Z" className={cn("fill-[#9497a3]", dark && "dark:fill-[#e6e8f8]")} />
      <path d="M520 539 627 600V720L520 659Z" className={cn("fill-[#565865]", dark && "dark:fill-[#bcc0e0]")} />
      <path d="M627 600 734 539V659L627 720Z" className={cn("fill-[#2c2e36]", dark && "dark:fill-[#a5a8c7]")} />
    </svg>
  );
}



type NavLink = { label: string; href: string };

type NavbarAnnounceProps = {
  announcement?: React.ReactNode;
  announcementHref?: string;
  announcementId?: string;
  brand?: string;
  links?: NavLink[];
  className?: string;
};

const defaultLinks: NavLink[] = [
  { label: "Product", href: "#product" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
  { label: "Blog", href: "#blog" },
];

const storageKey = (id: string) => `navbar-announce:${id}`;

function readDismissed(id: string) {
  try {
    return window.localStorage.getItem(storageKey(id)) === "1";
  } catch {
    return false;
  }
}

const subscribeStorage = (callback: () => void) => {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

function NavbarAnnounce({
  announcement = (
    <>
      <span className="font-medium">Prestige UI 3.0 is here.</span>
      <span className="hidden text-background/70 sm:inline"> Eight new navbars, a faster CLI and live previews.</span>
    </>
  ),
  announcementHref = "#",
  announcementId = "launch-3",
  brand = "Prestige UI",
  links = defaultLinks,
  className,
}: NavbarAnnounceProps) {
  // A dismissal from an earlier visit hides the bar before it can animate;
  // a dismissal right now folds it away.
  const dismissedBefore = React.useSyncExternalStore(
    subscribeStorage,
    () => readDismissed(announcementId),
    () => false,
  );
  const [dismissedNow, setDismissedNow] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState<string>();
  const panelRef = React.useRef<HTMLDivElement>(null);
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const logoRef = React.useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), [panelRef, toggleRef], toggleRef);

  const dismiss = () => {
    setDismissedNow(true);
    try {
      window.localStorage.setItem(storageKey(announcementId), "1");
    } catch {
      // Storage can be unavailable (private mode); the bar still closes.
    }
    // The dismiss button is about to disappear; keep focus somewhere sane.
    logoRef.current?.querySelector("a")?.focus();
  };

  const go = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    preventPlaceholder(event);
    setActive(href);
    setOpen(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* display: contents, so the bar scrolls away while the nav sticks. */}
      <div className={cn("contents font-sans", accentVars, className)}>
        {dismissedBefore ? null : (
          <AnimatePresence initial={false}>
            {dismissedNow ? null : (
              <motion.div
                role="region"
                aria-label="Announcement"
                exit={{ height: 0, opacity: 0, transition: { duration: 0.32, ease: EASE } }}
                className="w-full overflow-hidden bg-foreground font-sans text-background"
              >
                <div className="relative mx-auto flex h-10 max-w-6xl items-center justify-center px-12 text-[13px]">
                  <a
                    href={announcementHref}
                    onClick={preventPlaceholder}
                    className="group flex min-w-0 items-center gap-2 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-background/50"
                  >
                    <span className="truncate">{announcement}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-medium underline decoration-background/30 underline-offset-[3px] transition-[text-decoration-color] duration-200 group-hover:decoration-background">
                      Read more
                      <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={dismiss}
                    aria-label="Dismiss announcement"
                    className="absolute right-2 grid size-7 cursor-pointer place-items-center rounded-md text-background/60 transition-colors hover:bg-background/10 hover:text-background focus-visible:ring-2 focus-visible:ring-background/50 focus-visible:outline-none sm:right-4"
                  >
                    <X className="size-3.5" strokeWidth={2.25} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 font-sans text-foreground backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
            <div ref={logoRef} className="flex">
              <Logo name={brand} />
            </div>
            <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
              {links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  aria-current={active === link.href ? "page" : undefined}
                  onClick={(event) => go(event, link.href)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-[13.5px] font-medium transition-colors duration-150 hover:text-foreground",
                    active === link.href ? "text-foreground" : "text-foreground/60",
                    ring,
                  )}
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-1.5">
              <a
                href="#"
                onClick={preventPlaceholder}
                className={cn(
                  "hidden h-9 items-center rounded-lg px-3 text-[13.5px] font-medium text-foreground/70 transition-colors hover:text-foreground sm:inline-flex",
                  ring,
                )}
              >
                Log in
              </a>
              <a
                href="#"
                onClick={preventPlaceholder}
                className={cn(
                  "inline-flex h-9 items-center rounded-lg bg-foreground px-3.5 text-[13.5px] font-medium text-background shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-[transform,opacity] duration-150 hover:opacity-90 active:scale-[0.97]",
                  ring,
                )}
              >
                Sign up
              </a>
              <button
                ref={toggleRef}
                type="button"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
                className={cn(
                  "grid size-9 cursor-pointer place-items-center rounded-lg text-foreground/80 transition-colors hover:bg-foreground/[0.05] md:hidden",
                  ring,
                )}
              >
                <MenuGlyph open={open} />
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {open ? (
              <motion.div
                ref={panelRef}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1, transition: { duration: 0.3, ease: EASE } }}
                exit={{ height: 0, opacity: 0, transition: { duration: 0.18, ease: "easeOut" } }}
                className="overflow-hidden border-t border-border md:hidden"
              >
                <nav aria-label="Mobile" className="px-4 pt-2 pb-5">
                  {links.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={(event) => go(event, link.href)}
                      className={cn("flex h-12 items-center border-b border-border text-[15px] font-medium text-foreground/80 last:border-b-0", ring)}
                    >
                      {link.label}
                    </a>
                  ))}
                  <a
                    href="#"
                    onClick={preventPlaceholder}
                    className={cn("mt-3 flex h-11 items-center justify-center rounded-lg border border-border text-[14px] font-medium sm:hidden", ring)}
                  >
                    Log in
                  </a>
                </nav>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </header>
      </div>
    </MotionConfig>
  );
}

export { NavbarAnnounce, type NavbarAnnounceProps }

export default NavbarAnnounce
