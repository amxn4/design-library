"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  CreditCard,
  LifeBuoy,
  LogOut,
  Plus,
  Settings,
  User,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProfileMenuUser {
  name: string;
  email: string;
  avatar: string;
  online?: boolean;
}

export interface ProfileDropdownMenuProps {
  user?: ProfileMenuUser;
  defaultOpen?: boolean;
  onSelect?: (id: string) => void;
  onShare?: () => void;
  className?: string;
}

interface MenuItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: ReactNode;
  danger?: boolean;
  group: 0 | 1;
}

const DEFAULT_USER: ProfileMenuUser = {
  name: "Chloe Bennett",
  email: "chloe@northwind.studio",
  avatar: "https://cdn.21st.dev/assets/mirror/93/93a1ee3f10b9da51ac1432f03a0680fa3016b4a2eb6659aef46c25df091ab930.jpg",
  online: true,
};

const ITEMS: MenuItem[] = [
  { id: "profile", label: "Profile", icon: <User className="h-4 w-4" />, group: 0 },
  { id: "community", label: "Community", icon: <Users className="h-4 w-4" />, group: 0 },
  {
    id: "subscription",
    label: "Subscription",
    icon: <CreditCard className="h-4 w-4" />,
    group: 0,
    badge: (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-orange-400 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white shadow-sm shadow-fuchsia-500/30">
        <Plus className="h-2.5 w-2.5" strokeWidth={3} />
        PRO
      </span>
    ),
  },
  { id: "settings", label: "Settings", icon: <Settings className="h-4 w-4" />, group: 0 },
  { id: "help", label: "Help center", icon: <LifeBuoy className="h-4 w-4" />, group: 1 },
  { id: "signout", label: "Sign out", icon: <LogOut className="h-4 w-4" />, group: 1, danger: true },
];

export function ProfileDropdownMenu({
  user = DEFAULT_USER,
  defaultOpen = true,
  onSelect,
  onShare,
  className,
}: ProfileDropdownMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [active, setActive] = useState<number>(-1);
  const [last, setLast] = useState<string | null>(null);
  const [shared, setShared] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();
  const layoutGroup = useId();

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  useEffect(() => {
    if (!shared) return;
    const t = setTimeout(() => setShared(false), 1600);
    return () => clearTimeout(t);
  }, [shared]);

  const focusItem = (i: number) => {
    const n = (i + ITEMS.length) % ITEMS.length;
    setActive(n);
    itemRefs.current[n]?.focus();
  };

  const openMenu = (focusIndex?: number) => {
    setOpen(true);
    if (focusIndex !== undefined) {
      setActive(focusIndex);
      requestAnimationFrame(() => itemRefs.current[focusIndex]?.focus());
    }
  };

  const closeMenu = () => {
    setOpen(false);
    setActive(-1);
    triggerRef.current?.focus();
  };

  const choose = (item: MenuItem) => {
    setLast(item.label);
    onSelect?.(item.id);
    setOpen(false);
    setActive(-1);
  };

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        focusItem(active + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        focusItem(active < 0 ? ITEMS.length - 1 : active - 1);
        break;
      case "Home":
        e.preventDefault();
        focusItem(0);
        break;
      case "End":
        e.preventDefault();
        focusItem(ITEMS.length - 1);
        break;
      case "Escape":
        e.preventDefault();
        closeMenu();
        break;
      case "Tab":
        setOpen(false);
        setActive(-1);
        break;
    }
  };

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openMenu(0);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      openMenu(ITEMS.length - 1);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      closeMenu();
    }
  };

  return (
    <div
      ref={wrapRef}
      className={cn(
        "relative w-full max-w-sm font-sans",
        className,
      )}
    >
      <div className="flex items-center justify-between rounded-2xl border border-zinc-200/80 bg-white px-3 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.08)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-[0_1px_2px_rgba(0,0,0,0.4)]">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-zinc-900 text-[11px] font-bold text-white dark:bg-zinc-100 dark:text-zinc-900">
            N
          </span>
          <div className="leading-tight">
            <p className="text-[13px] font-semibold text-zinc-800 dark:text-zinc-100">Northwind</p>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
              {last ? `Opened ${last}` : "Brand refresh"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setShared(true);
              onShare?.();
            }}
            className="inline-flex h-8 items-center gap-1 rounded-full border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={shared ? "s" : "n"}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="inline-flex items-center gap-1"
              >
                {shared ? "Invite sent" : "Share"}
                {!shared && <Plus className="h-3.5 w-3.5" />}
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <button
            ref={triggerRef}
            type="button"
            aria-label={`Account menu for ${user.name}`}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => (open ? setOpen(false) : openMenu())}
            onKeyDown={onTriggerKey}
            className={cn(
              "relative rounded-full ring-offset-2 ring-offset-white transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70 dark:ring-offset-zinc-900",
              open && "ring-2 ring-zinc-200 dark:ring-zinc-700",
            )}
          >
            <img src={user.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
            {user.online && (
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-zinc-900" />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            aria-label="Account"
            onKeyDown={onMenuKey}
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            style={{ transformOrigin: "top right" }}
            className="absolute right-0 top-full z-20 mt-2 w-64 rounded-3xl border border-zinc-200/80 bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-8px_rgba(0,0,0,0.12)] dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.6)]"
          >
            <div className="flex items-center gap-3 rounded-2xl bg-zinc-50 px-3 py-2.5 dark:bg-zinc-800/60">
              <div className="relative">
                <img src={user.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />
                {user.online && (
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-zinc-50 bg-emerald-500 dark:border-zinc-800" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-zinc-800 dark:text-zinc-100">{user.name}</p>
                <p className="truncate text-xs text-zinc-400 dark:text-zinc-500">{user.email}</p>
              </div>
            </div>

            <div className="relative mt-1" onMouseLeave={() => setActive(-1)}>
              {ITEMS.map((item, i) => (
                <div key={item.id}>
                  {i > 0 && ITEMS[i - 1].group !== item.group && (
                    <div role="separator" className="mx-2 my-1 h-px bg-zinc-100 dark:bg-zinc-800" />
                  )}
                  <button
                    ref={(el) => {
                      itemRefs.current[i] = el;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={(active < 0 ? 0 : active) === i ? 0 : -1}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => choose(item)}
                    className={cn(
                      "relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium outline-none transition-colors",
                      item.danger
                        ? "text-rose-500 dark:text-rose-400"
                        : "text-zinc-600 dark:text-zinc-300",
                      active === i && !item.danger && "text-zinc-900 dark:text-zinc-50",
                    )}
                  >
                    {active === i && (
                      <motion.span
                        layoutId={`${layoutGroup}-hl`}
                        transition={{ type: "spring", stiffness: 500, damping: 38 }}
                        className={cn(
                          "absolute inset-0 rounded-xl",
                          item.danger
                            ? "bg-rose-50 dark:bg-rose-500/10"
                            : "bg-zinc-100 dark:bg-zinc-800",
                        )}
                      />
                    )}
                    <span
                      className={cn(
                        "relative",
                        item.danger ? "text-rose-400" : "text-zinc-400 dark:text-zinc-500",
                        active === i && !item.danger && "text-zinc-700 dark:text-zinc-200",
                      )}
                    >
                      {item.icon}
                    </span>
                    <span className="relative flex-1">{item.label}</span>
                    {item.badge && <span className="relative">{item.badge}</span>}
                    {!item.badge && !item.danger && (
                      <ChevronRight
                        className={cn(
                          "relative h-3.5 w-3.5 text-zinc-300 transition-all dark:text-zinc-600",
                          active === i ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0",
                        )}
                      />
                    )}
                  </button>
                </div>
              ))}
            </div>
            <p className="px-3 pb-1 pt-2 text-[10px] text-zinc-400 dark:text-zinc-500">
              v2.4.1 · <kbd className="font-sans">↑</kbd> <kbd className="font-sans">↓</kbd> to navigate, Esc to close
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ProfileDropdownMenu;
