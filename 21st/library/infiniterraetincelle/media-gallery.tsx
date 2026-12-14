"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Aperture,
  ChevronLeft,
  ChevronRight,
  Flower2,
  Layers,
  Maximize2,
  Mountain,
  Sun,
  Waves,
  X,
  type LucideIcon,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type MediaTone = "sky" | "violet" | "amber" | "emerald" | "rose";

export type MediaItem = {
  id: string;
  title: string;
  category: string;
  description?: string;
  tone?: MediaTone;
  /** Small secondary label on the artwork. */
  badge?: string;
  /** Two makes the tile wider on larger screens. */
  span?: 1 | 2;
};

export type MediaGalleryProps = React.ComponentProps<"div"> & {
  items: MediaItem[];
  /** Overrides the category list derived from the items. */
  categories?: string[];
  title?: string;
  description?: string;
};

const TONES: Record<MediaTone, { gradient: string; icon: string }> = {
  sky: {
    gradient: "bg-gradient-to-br from-sky-500/35 via-sky-400/10 to-background",
    icon: "text-sky-600 dark:text-sky-300",
  },
  violet: {
    gradient:
      "bg-gradient-to-br from-violet-500/35 via-violet-400/10 to-background",
    icon: "text-violet-600 dark:text-violet-300",
  },
  amber: {
    gradient:
      "bg-gradient-to-br from-amber-500/35 via-amber-400/10 to-background",
    icon: "text-amber-600 dark:text-amber-300",
  },
  emerald: {
    gradient:
      "bg-gradient-to-br from-emerald-500/35 via-emerald-400/10 to-background",
    icon: "text-emerald-600 dark:text-emerald-300",
  },
  rose: {
    gradient: "bg-gradient-to-br from-rose-500/35 via-rose-400/10 to-background",
    icon: "text-rose-600 dark:text-rose-300",
  },
};

const TONE_KEYS: MediaTone[] = ["sky", "violet", "amber", "emerald", "rose"];

const GALLERY_ICONS: LucideIcon[] = [
  Aperture,
  Layers,
  Mountain,
  Sun,
  Flower2,
  Waves,
];

function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) % 9973;
  }
  return hash;
}

function toneFor(item: MediaItem): MediaTone {
  return item.tone ?? TONE_KEYS[hashString(item.id) % TONE_KEYS.length] ?? "sky";
}

function GalleryArt({ item, large = false }: { item: MediaItem; large?: boolean }) {
  const tone = TONES[toneFor(item)];
  const Icon = GALLERY_ICONS[hashString(`icon:${item.id}`) % GALLERY_ICONS.length] ?? Aperture;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative w-full overflow-hidden",
        tone.gradient,
        large ? "aspect-[16/10]" : "aspect-[4/3]",
      )}
    >
      <div
        className={cn(
          "absolute -right-10 -top-12 rounded-full border border-white/30 bg-white/10",
          large ? "size-56" : "size-40",
        )}
      />
      <div
        className={cn(
          "absolute -bottom-16 -left-10 rounded-full border border-white/20 bg-white/10 blur-sm",
          large ? "size-52" : "size-36",
        )}
      />
      <div
        className={cn(
          "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20",
          large ? "size-40" : "size-24",
        )}
      />
      <Icon
        className={cn(
          "absolute right-4 top-4 opacity-50",
          tone.icon,
          large ? "size-20" : "size-10",
        )}
      />
      <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
        <span className="rounded-full bg-background/75 px-2 py-0.5 text-[10px] font-medium text-foreground backdrop-blur-sm">
          {item.category}
        </span>
        {item.badge ? (
          <span className="rounded-full bg-background/55 px-2 py-0.5 text-[10px] font-medium text-muted-foreground backdrop-blur-sm">
            {item.badge}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/**
 * A filterable media gallery with animated tiles, a shared lightbox, previous
 * and next navigation, keyboard browsing, a focus trap and a scroll lock.
 * Artwork is generated from tokens and icons, so the component ships without
 * external image assets.
 *
 * @requires react, motion/react, lucide-react
 */
export function MediaGallery({
  items,
  categories: categoriesProp,
  title = "Gallery",
  description = "A selection of recent visual work, grouped by collection.",
  className,
  ...props
}: MediaGalleryProps) {
  const reduce = useHydratedReducedMotion();
  const [filter, setFilter] = React.useState("all");
  const [openId, setOpenId] = React.useState<string | null>(null);
  const triggerRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const chipRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const panelRef = React.useRef<HTMLDivElement | null>(null);
  const closeRef = React.useRef<HTMLButtonElement | null>(null);
  const lastOpenRef = React.useRef<string | null>(null);

  const categories = React.useMemo(() => {
    if (categoriesProp && categoriesProp.length > 0) return categoriesProp;
    return Array.from(new Set(items.map((item) => item.category)));
  }, [categoriesProp, items]);

  const counts = React.useMemo(() => {
    const result: Record<string, number> = { all: items.length };
    categories.forEach((category) => {
      result[category] = items.filter((item) => item.category === category).length;
    });
    return result;
  }, [items, categories]);

  const filtered =
    filter === "all"
      ? items
      : items.filter((item) => item.category === filter);

  const activeIndex = openId
    ? filtered.findIndex((item) => item.id === openId)
    : -1;
  const active = openId
    ? (filtered[activeIndex] ?? items.find((item) => item.id === openId) ?? null)
    : null;
  const isOpen = active !== null;

  React.useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  React.useEffect(() => {
    if (openId) {
      closeRef.current?.focus();
      return;
    }
    if (lastOpenRef.current) {
      const trigger = triggerRefs.current.get(lastOpenRef.current);
      lastOpenRef.current = null;
      if (trigger) trigger.focus();
    }
  }, [openId]);

  const chips: { id: string; label: string }[] = [
    { id: "all", label: "All" },
    ...categories.map((category) => ({ id: category, label: category })),
  ];

  const handleChipKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    id: string,
  ) => {
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight" &&
      event.key !== "ArrowUp" &&
      event.key !== "ArrowDown"
    ) {
      return;
    }
    event.preventDefault();
    const index = chips.findIndex((chip) => chip.id === id);
    const offset =
      event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    const next = chips[(index + offset + chips.length) % chips.length];
    if (next) {
      setFilter(next.id);
      chipRefs.current.get(next.id)?.focus();
    }
  };

  const openItem = (id: string) => {
    lastOpenRef.current = id;
    setOpenId(id);
  };

  const closeLightbox = () => {
    setOpenId(null);
  };

  const showRelative = (offset: number) => {
    if (filtered.length === 0) return;
    const base = activeIndex >= 0 ? activeIndex : 0;
    const next = filtered[(base + offset + filtered.length) % filtered.length];
    if (next) setOpenId(next.id);
  };

  const trapFocus = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showRelative(-1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      showRelative(1);
      return;
    }
    if (event.key !== "Tab" || !panelRef.current) return;
    const focusable = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => !element.hasAttribute("disabled"));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      data-slot="media-gallery"
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-4 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="text-lg font-semibold tracking-[-0.01em]">{title}</h3>
          <p className="text-sm leading-5 text-muted-foreground">{description}</p>
        </div>
        <span className="shrink-0 rounded-full border border-border bg-background px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          {filtered.length} of {items.length} pieces
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Filter gallery by collection"
        className="flex flex-wrap items-center gap-1"
      >
        {chips.map((chip) => {
          const selected = filter === chip.id;
          return (
            <button
              key={chip.id}
              ref={(element) => {
                if (element) chipRefs.current.set(chip.id, element);
                else chipRefs.current.delete(chip.id);
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => setFilter(chip.id)}
              onKeyDown={(event) => handleChipKeyDown(event, chip.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                selected
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:text-foreground",
              )}
            >
              {chip.label}
              <span
                className={cn(
                  "rounded-full px-1 text-[10px] tabular-nums",
                  selected ? "bg-primary/15" : "bg-muted",
                )}
              >
                {counts[chip.id] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-12 text-center text-sm text-muted-foreground">
          Nothing in this collection yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false}>
            {filtered.map((item) => (
              <motion.button
                key={item.id}
                ref={(element) => {
                  if (element) triggerRefs.current.set(item.id, element);
                  else triggerRefs.current.delete(item.id);
                }}
                type="button"
                layout={reduce ? false : true}
                initial={reduce ? false : { opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={
                  reduce
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.97, transition: { duration: 0.16 } }
                }
                whileHover={reduce ? undefined : { y: -2 }}
                transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
                onClick={() => openItem(item.id)}
                aria-label={`Preview ${item.title}, ${item.category}`}
                className={cn(
                  "group flex flex-col overflow-hidden rounded-xl border border-border bg-background text-left transition-colors hover:border-primary/30",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  item.span === 2 ? "sm:col-span-2" : "",
                )}
              >
                <div className="overflow-hidden">
                  <div className="transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transform-none">
                    <GalleryArt item={item} />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border/60 p-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-sm font-medium">{item.title}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {item.category}
                    </span>
                  </div>
                  <span className="grid size-6 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 className="size-3" aria-hidden="true" />
                  </span>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      )}

      <AnimatePresence>
        {active ? (
          <motion.div
            key="lightbox"
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={(event) => {
              if (event.target === event.currentTarget) closeLightbox();
            }}
            onKeyDown={trapFocus}
          >
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`media-title-${active.id}`}
              aria-describedby={
                active.description ? `media-description-${active.id}` : undefined
              }
              tabIndex={-1}
              initial={reduce ? false : { opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
              className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl focus:outline-none"
            >
              <button
                ref={closeRef}
                type="button"
                onClick={closeLightbox}
                aria-label="Close preview"
                className="absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-full border border-border bg-background/85 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-4" aria-hidden="true" />
              </button>

              <GalleryArt item={active} large />

              <div className="flex flex-col gap-3 p-4 sm:p-5">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    {active.category}
                  </span>
                  <h4
                    id={`media-title-${active.id}`}
                    className="text-lg font-semibold tracking-[-0.01em]"
                  >
                    {active.title}
                  </h4>
                  {active.description ? (
                    <p
                      id={`media-description-${active.id}`}
                      className="text-sm leading-6 text-muted-foreground"
                    >
                      {active.description}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="hidden text-[10px] text-muted-foreground sm:block">
                    Use the arrow keys to browse, Esc to close.
                  </span>
                  <div className="ml-auto flex items-center gap-1.5">
                    <span className="mr-1 text-xs tabular-nums text-muted-foreground">
                      {activeIndex + 1} / {filtered.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => showRelative(-1)}
                      aria-label="Previous item"
                      className="grid size-8 place-items-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ChevronLeft className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => showRelative(1)}
                      aria-label="Next item"
                      className="grid size-8 place-items-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default MediaGallery;

