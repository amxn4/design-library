"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import * as ToastPrimitive from "@radix-ui/react-toast";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";

/* Layro System · Toaster. Composed from the Layro UI source into one file.
   Themed with shadcn/ui tokens; follows your globals.css in light and dark. */

/* ------------------------------------------------------------ tokens -- */

const SQUIRCLE = "[corner-shape:squircle]";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const LAYER = {
  /** Dropdowns and popovers anchored to a trigger. */
  popover: 60,
  /** Dialog scrim and panel. */
  dialog: 70,
  /** Toasts, which must clear an open dialog. */
  toast: 80,
} as const;

/* ============================================================= toast == */

/* ==========================================================================
   Toast

   News about something the person just did, or that just happened, that does
   not need an answer. Mount one <Toaster /> near the root, then call `toast()`
   from anywhere — an event handler, a mutation callback, outside React:

     toast.success("Invite sent", { description: "maya@northwind.studio" })
     toast("Link copied")
     toast.error("Could not save", { action: { label: "Retry", onClick: save } })

   Radix supplies the hard parts: toasts are announced by screen readers, F8
   jumps to the region, timers pause on hover and focus and while the window is
   in the background, and they swipe away. An error stays until dismissed —
   a failure that disappears on its own is a failure nobody read.
   ========================================================================== */

export type ToastTone = "neutral" | "success" | "warning" | "error" | "info";

export interface ToastOptions {
  description?: React.ReactNode;
  tone?: ToastTone;
  /** Milliseconds. Default 5000; errors default to staying until dismissed. */
  duration?: number;
  /** One follow-up action. Keep the label to a verb: "Undo", "Retry", "View". */
  action?: { label: string; onClick: () => void };
  id?: string;
}

interface ToastRecord extends ToastOptions {
  id: string;
  title: React.ReactNode;
  open: boolean;
}

/* --------------------------------------------------------------- store -- */

let records: ToastRecord[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
let counter = 0;

function push(title: React.ReactNode, opts: ToastOptions = {}) {
  const id = opts.id ?? `t${++counter}`;
  const next: ToastRecord = { ...opts, id, title, open: true };
  records = [...records.filter((r) => r.id !== id), next].slice(-4);
  emit();
  return id;
}

function close(id: string) {
  records = records.map((r) => (r.id === id ? { ...r, open: false } : r));
  emit();
  /* Remove after the exit animation has had time to run. */
  setTimeout(() => {
    records = records.filter((r) => r.id !== id || r.open);
    emit();
  }, 300);
}

export const toast = Object.assign(push, {
  success: (title: React.ReactNode, o?: ToastOptions) => push(title, { ...o, tone: "success" }),
  warning: (title: React.ReactNode, o?: ToastOptions) => push(title, { ...o, tone: "warning" }),
  error: (title: React.ReactNode, o?: ToastOptions) => push(title, { ...o, tone: "error" }),
  info: (title: React.ReactNode, o?: ToastOptions) => push(title, { ...o, tone: "info" }),
  dismiss: close,
});

function useToasts() {
  return React.useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => records,
    () => records,
  );
}

/* ------------------------------------------------------------- toaster -- */

const ICON: Record<ToastTone, React.ReactNode> = {
  neutral: null,
  success: <CheckCircle2 className="size-4 text-emerald-700 dark:text-emerald-400" aria-hidden />,
  warning: <AlertTriangle className="size-4 text-amber-700 dark:text-amber-300" aria-hidden />,
  error: <XCircle className="size-4 text-red-700 dark:text-red-400" aria-hidden />,
  info: <Info className="size-4 text-sky-700 dark:text-sky-400" aria-hidden />,
};

export interface ToasterProps {
  /** Where the stack sits. Default bottom-right; bottom-center on narrow screens. */
  position?: "bottom-right" | "bottom-center" | "top-right" | "top-center";
}

export function Toaster({ position = "bottom-right" }: ToasterProps) {
  const list = useToasts();
  const top = position.startsWith("top");

  return (
    <ToastPrimitive.Provider swipeDirection="right" label="Notifications">
      {list.map((t) => {
        const tone = t.tone ?? "neutral";
        return (
          <ToastPrimitive.Root
            key={t.id}
            open={t.open}
            onOpenChange={(o) => !o && close(t.id)}
            duration={t.duration ?? (tone === "error" ? Infinity : 5000)}
            type={tone === "error" ? "foreground" : "background"}
            className={cn(
              "group pointer-events-auto relative flex w-full items-start gap-2.5 rounded-[14px] bg-popover py-3 pr-9 pl-3.5 text-popover-foreground shadow-lg ring-1 ring-border",
              "motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=open]:slide-in-from-bottom-3 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:slide-out-to-right-6",
              "data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform",
              SQUIRCLE,
            )}
          >
            {ICON[tone] && <span className="mt-px shrink-0">{ICON[tone]}</span>}
            <div className="grid min-w-0 flex-1 gap-0.5">
              <ToastPrimitive.Title className="text-[13px] leading-snug font-medium">{t.title}</ToastPrimitive.Title>
              {t.description && (
                <ToastPrimitive.Description className="text-[12.5px] leading-snug text-muted-foreground">
                  {t.description}
                </ToastPrimitive.Description>
              )}
              {t.action && (
                <ToastPrimitive.Action altText={t.action.label} asChild>
                  <button
                    type="button"
                    onClick={t.action.onClick}
                    className={cn(
                      "mt-1.5 w-fit cursor-pointer rounded-[7px] text-[12.5px] font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground",
                      FOCUS,
                    )}
                  >
                    {t.action.label}
                  </button>
                </ToastPrimitive.Action>
              )}
            </div>
            <ToastPrimitive.Close
              aria-label="Dismiss"
              className={cn(
                "absolute top-2.5 right-2.5 grid size-6 cursor-pointer place-items-center rounded-[7px] text-muted-foreground opacity-70 transition hover:bg-accent hover:text-foreground hover:opacity-100",
                FOCUS,
              )}
            >
              <X className="size-3.5" aria-hidden />
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        );
      })}
      <ToastPrimitive.Viewport
        style={{ zIndex: LAYER.toast }}
        className={cn(
          "pointer-events-none fixed flex w-[calc(100vw-32px)] max-w-[380px] flex-col gap-2 outline-none",
          top ? "top-4" : "bottom-4",
          position.endsWith("center") ? "left-1/2 -translate-x-1/2" : "right-4 max-sm:left-1/2 max-sm:right-auto max-sm:-translate-x-1/2",
          top ? "flex-col-reverse" : "",
        )}
      />
    </ToastPrimitive.Provider>
  );
}

export { Toaster as Component };
