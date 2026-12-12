import { useEffect, useId, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { CircleAlert, Info, X } from 'lucide-react';
import { ThemeRootScope, useThemeRoot } from '../lib/theme-root';
import { cn } from '../lib/utils';

export type ToastTone = 'neutral' | 'info' | 'danger';
export interface ToastAction { label: string; onClick: () => void }
interface ToastItem { id: number; title: string; description?: string; tone: ToastTone; action?: ToastAction; duration: number }
export interface ToastOptions {
  description?: string;
  tone?: ToastTone;
  /** One next step, like Undo. */
  action?: ToastAction;
  /** Milliseconds before it goes away (default 5000, or until dismissed when there is an action, so a keyboard user can reach it). 0 keeps it until dismissed. It never leaves while hovered or focused. */
  duration?: number;
}

let items: ToastItem[] = [];
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
let n = 0;

// Only one Toaster renders, so two mounted (a layout and a page) do not show every toast twice.
const owners: string[] = [];
const register = (id: string) => {
  owners.push(id);
  emit();
  return () => {
    owners.splice(owners.indexOf(id), 1);
    emit();
  };
};

export function dismissToast(id: number) {
  items = items.filter((t) => t.id !== id);
  emit();
}
export function clearToasts() {
  items = [];
  emit();
}

/**
 * Show a toast from anywhere (mount one <Toaster /> in the app first). At most three are kept; a toast of the same
 * tone replaces the previous one, unless it has an action. Returns the id for dismissToast.
 */
export function toast(title: string, opts: ToastOptions = {}): number {
  const id = ++n;
  const tone = opts.tone ?? 'neutral';
  const keep = items.filter((t) => t.action || t.tone !== tone);
  items = [...keep.slice(-2), { id, title, description: opts.description, tone, action: opts.action, duration: opts.duration ?? (opts.action ? 0 : 5000) }];
  emit();
  return id;
}

const icons = { neutral: Info, info: Info, danger: CircleAlert };
const iconTone = { neutral: 'text-kh-muted', info: 'text-kh-accent-ink', danger: 'text-kh-danger' };

function Toast({ t, dismissLabel }: { t: ToastItem; dismissLabel: string }) {
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held || !t.duration) return;
    const timer = setTimeout(() => dismissToast(t.id), t.duration);
    return () => clearTimeout(timer);
  }, [held, t.id, t.duration]);
  const Icon = icons[t.tone];
  return (
    <div
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      onKeyDown={(e) => e.key === 'Escape' && dismissToast(t.id)}
      className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-kh-lg border border-kh-line bg-kh-surface p-3 pr-2 text-kh-ink shadow-kh-3"
    >
      <Icon aria-hidden className={cn('mt-0.5 size-5 shrink-0', iconTone[t.tone])} />
      <div className="min-w-0 flex-1 py-0.5">
        <p className="break-words text-kh-small font-medium">{t.title}</p>
        {t.description && <p className="break-words text-kh-small text-kh-muted">{t.description}</p>}
      </div>
      {t.action && (
        <button
          type="button"
          onClick={() => {
            t.action!.onClick();
            dismissToast(t.id);
          }}
          className="relative my-auto shrink-0 rounded-kh-sm px-1 text-kh-small font-medium text-kh-accent-ink underline underline-offset-4 after:absolute after:-inset-2 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)"
        >
          {t.action.label}
        </button>
      )}
      <button
        type="button"
        aria-label={dismissLabel}
        onClick={() => dismissToast(t.id)}
        className="relative flex size-9 shrink-0 items-center justify-center rounded-kh text-kh-muted after:absolute after:-inset-1 after:content-[''] hover:bg-kh-surface-2 hover:text-kh-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--kh-focus)"
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}

function Region({ label, dismissLabel }: { label: string; dismissLabel: string }) {
  const id = useId();
  const root = useThemeRoot();
  useEffect(() => register(id), [id]);
  const list = useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => items,
    () => items,
  );
  const first = useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => owners[0] ?? '',
    () => '',
  );
  if (first !== id) return null;
  // The two live regions exist, empty, before any toast is put in them: that is what makes screen readers announce.
  const view = (
    <div role="region" aria-label={label} className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center gap-2 p-4 text-kh-body">
      <div role="status" className="flex w-full flex-col items-center gap-2">
        {list.filter((t) => t.tone !== 'danger').map((t) => <Toast key={t.id} t={t} dismissLabel={dismissLabel} />)}
      </div>
      <div role="alert" className="flex w-full flex-col items-center gap-2">
        {list.filter((t) => t.tone === 'danger').map((t) => <Toast key={t.id} t={t} dismissLabel={dismissLabel} />)}
      </div>
    </div>
  );
  return root ? createPortal(view, root) : view;
}

/**
 * Mount once near the root of the app (a second one renders nothing). Toasts stack at the bottom, in a labelled region
 * with a polite and an assertive live area. It portals into the theme root, so it keeps the tokens wherever it is mounted.
 */
/** `dismissLabel`: each toast's close button name for screen readers, in the page's language ('Stäng'). */
export function Toaster({ label = 'Notifications', dismissLabel = 'Dismiss' }: { label?: string; dismissLabel?: string }) {
  return (
    <ThemeRootScope>
      <Region label={label} dismissLabel={dismissLabel} />
    </ThemeRootScope>
  );
}
