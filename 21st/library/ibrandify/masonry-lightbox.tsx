"use client";

import * as React from "react";

export type GalleryImage = {
  src: string;
  alt: string;
  title: string;
  location?: string;
  credit?: string;
};

export type State = {
  active?: number;
  open?: boolean;
  expanded?: number;
  reveal?: number;
  previous?: number;
  blend?: number;
  selected?: string;
  query?: string;
  notice?: string;
  highlighted?: boolean;
};

export type Props = {
  title?: string;
  subtitle?: string;
  state?: State;
  onStateChange?: (state: State) => void;
  onAction?: (action: string) => void;
  seeking?: boolean;
  className?: string;
  images?: GalleryImage[];
};

const createPlaceholder = (bg1: string, bg2: string, label: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bg1}" />
          <stop offset="100%" stop-color="${bg2}" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#g)" />
      <circle cx="400" cy="240" r="90" fill="white" fill-opacity="0.14" />
      <path d="M0,450 L240,300 L480,460 L640,340 L800,480 L800,600 L0,600 Z" fill="white" fill-opacity="0.18" />
      <path d="M0,510 L320,390 L560,520 L800,420 L800,600 L0,600 Z" fill="white" fill-opacity="0.22" />
      <text x="400" y="565" font-family="system-ui, sans-serif" font-size="18" font-weight="600" fill="white" fill-opacity="0.8" text-anchor="middle" letter-spacing="4">${label}</text>
    </svg>`
  )}`;

const sampleImages: GalleryImage[] = [
  {
    src: createPlaceholder("#1e293b", "#334155", "ALPINE WATERS"),
    alt: "A still alpine lake reflecting mountains and a small lakeside cabin",
    title: "A quieter kind of morning.",
    location: "Alpine waters / 01",
    credit: "Studio Six",
  },
  {
    src: createPlaceholder("#0f172a", "#1e3a8a", "HIGH COUNTRY"),
    alt: "An alpine valley and mountain peaks beneath scattered clouds",
    title: "Above the ordinary.",
    location: "High country / 02",
    credit: "Studio Six",
  },
  {
    src: createPlaceholder("#064e3b", "#0f766e", "OPEN WATER"),
    alt: "Ocean waves flowing toward a rugged coastline",
    title: "Where the land lets go.",
    location: "Open water / 03",
    credit: "Studio Six",
  },
  {
    src: createPlaceholder("#3b0764", "#581c87", "VALLEY LIGHT"),
    alt: "Deer grazing in a meadow beneath a granite mountain",
    title: "A moment, undisturbed.",
    location: "Valley light / 04",
    credit: "Studio Six",
  },
];

function useStateValue(
  initial: State,
  controlled: State | undefined,
  notify: Props["onStateChange"],
) {
  const [local, update] = React.useState(initial);
  const value = controlled ?? local;
  const set = (patch: Partial<State>) => {
    const next = { ...value, ...patch };
    update(next);
    notify?.(next);
  };
  return [value, set] as const;
}

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Number.isFinite(n) ? n : min));

export default function MasonryLightbox({
  title = "An eye for the in-between.",
  subtitle = "Four frames. A little room to wander.",
  images = sampleImages,
  state,
  onStateChange,
  onAction,
  seeking = false,
  className = "",
}: Props) {
  const [v, set] = useStateValue({ active: 0, open: false }, state, onStateChange);
  const active = clamp(v.active ?? 0, 0, Math.max(0, images.length - 1));
  const current = images[active];
  const dialog = React.useRef<HTMLDialogElement>(null);
  const trigger = React.useRef<HTMLButtonElement | null>(null);
  const captionId = React.useId();

  React.useEffect(() => {
    const el = dialog.current;
    if (!el || seeking) return;
    if (v.open && !el.open) {
      el.showModal();
    } else if (!v.open && el.open) {
      el.close();
      trigger.current?.focus();
    }
  }, [v.open, seeking]);

  const close = () => set({ open: false });
  const next = (n: number) =>
    set({ active: (n + images.length) % Math.max(1, images.length) });

  const content = (
    <div className="relative flex flex-col w-full h-full p-4 sm:p-6 bg-card text-card-foreground">
      {/* Lightbox Toolbar */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-border text-xs text-muted-foreground font-mono">
        <span>
          {String(active + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </span>
        <button
          type="button"
          aria-label="Close image viewer"
          autoFocus
          onClick={close}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-muted text-foreground transition-colors font-sans text-sm"
        >
          ✕
        </button>
      </div>

      {/* Main Image */}
      <div className="relative flex-1 min-h-[220px] rounded-xl overflow-hidden bg-muted flex items-center justify-center">
        {current && (
          <img
            key={current.src}
            src={current.src}
            alt={current.alt}
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Caption & Navigation */}
      <div className="flex items-center justify-between gap-4 pt-4 mt-2">
        <div className="min-w-0">
          <h3 id={captionId} className="text-sm sm:text-base font-semibold tracking-tight text-foreground truncate">
            {current?.title}
          </h3>
          <p className="text-xs text-muted-foreground truncate">
            {current?.location} · {current?.credit}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            aria-label="Previous photograph"
            disabled={images.length < 2}
            onClick={() => next(active - 1)}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-border bg-background hover:bg-muted text-foreground disabled:opacity-40 transition-colors"
          >
            ←
          </button>
          <button
            type="button"
            aria-label="Next photograph"
            disabled={images.length < 2}
            onClick={() => next(active + 1)}
            className="w-8 h-8 flex items-center justify-center rounded-lg border border-border bg-background hover:bg-muted text-foreground disabled:opacity-40 transition-colors"
          >
            →
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <section
      className={`w-full max-w-[760px] mx-auto rounded-2xl border border-border bg-card text-card-foreground p-6 sm:p-8 shadow-sm transition-colors ${className}`}
      data-seeking={seeking}
    >
      {/* Header */}
      <header className="flex items-start justify-between gap-4 mb-7">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            The visual journal
          </span>
          <h2 className="text-2xl sm:text-[26px] font-semibold tracking-tight text-foreground mt-1 mb-1">
            {title}
          </h2>
          <p className="text-xs text-muted-foreground max-w-[370px] leading-relaxed">
            {subtitle}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 border border-border bg-muted/50 rounded-full px-3 py-1 text-[11px] font-medium text-foreground whitespace-nowrap">
          {images.length} frames
        </span>
      </header>

      {/* 2-Column Masonry Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-7">
        {[0, 1].map((col) => (
          <div className="flex flex-col gap-4 sm:gap-5" key={col}>
            {images.map((im, i) =>
              i % 2 !== col ? null : (
                <button
                  type="button"
                  key={im.title + i}
                  aria-label={`Open ${im.title}`}
                  onClick={(e) => {
                    trigger.current = e.currentTarget;
                    set({ active: i, open: true });
                    onAction?.(im.title);
                  }}
                  className="group block text-left rounded-xl overflow-hidden border border-border bg-muted/20 hover:border-foreground/30 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div
                    className="relative w-full overflow-hidden bg-muted"
                    style={{ aspectRatio: i % 3 === 0 ? "4/5" : "4/3" }}
                  >
                    <img
                      src={im.src}
                      alt={im.alt}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    <span
                      className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-background/80 backdrop-blur-sm border border-border/60 flex items-center justify-center text-xs text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-hidden="true"
                    >
                      ↗
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 text-xs">
                    <span className="font-medium text-foreground truncate pr-2">
                      {im.location?.split(" / ")[0] ?? im.title}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground shrink-0">
                      0{i + 1}
                    </span>
                  </div>
                </button>
              ),
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between gap-4 flex-wrap pt-4 border-t border-border text-[11px] text-muted-foreground">
        <span>Open a frame. Stay a moment.</span>
        <span>Curated collection</span>
      </footer>

      {/* Dialog / Lightbox Modal */}
      {seeking ? (
        v.open && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            role="dialog"
            aria-label="Image preview"
          >
            <div className="w-full max-w-xl rounded-2xl overflow-hidden shadow-2xl border border-border bg-card">
              {content}
            </div>
          </div>
        )
      ) : (
        <dialog
          ref={dialog}
          aria-labelledby={captionId}
          onCancel={(e) => {
            e.preventDefault();
            close();
          }}
          onClose={() => {
            if (v.open) close();
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              next(active + 1);
            }
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              next(active - 1);
            }
          }}
          className="backdrop:bg-black/60 backdrop:backdrop-blur-sm rounded-2xl p-0 border border-border shadow-2xl w-full max-w-xl bg-card text-card-foreground m-auto"
        >
          {content}
        </dialog>
      )}
    </section>
  );
}
