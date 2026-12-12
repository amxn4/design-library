// Notchset card 1.0.0 · https://notchset.dev/changelog
"use client";
import * as React from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "@/lib/notchset/icons";
import { cn } from "@/lib/utils";
import { HIT_AREA } from "@/lib/notchset/hit-area";
import { fill } from "@/lib/notchset/words";
import { ButtonTick } from "@/lib/notchset/button-look";
import { ButtonRoll } from "@/lib/notchset/button-move";
import { QUIET_PILL } from "@/lib/notchset/button-class";
import { Link } from "@/components/ui/notchset/link-parts";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/*
 * Card: a section of a page on the theme's depth surface (--ns-radius-card, one hairline edge, no shadow at rest: W3),
 * a step above the page in both themes. Its header says what it holds, a quiet count (a plain figure, or
 * a node of the host's, such as RollingNumber), and at most one link to the page it summarises, on the title's line. A
 * footer holds facts only and sits at the bottom edge.
 *
 * A piece that is a box of its own content (a calendar, a list, a chart) ships without a frame; to show one on its own,
 * wrap it: `<Card inset><Calendar /></Card>`. A piece drawn on the card's own surface without Card reads cardSurface.
 */
type CardProps = React.ComponentPropsWithoutRef<"section"> & {
  /**
   * Frame a bare piece on its own: pads the content on all sides (20px; "block" for 24px, a block's own gutter). Leave it
   * off when the card holds a CardHeader, rows or a footer that run to its edges.
   */
  inset?: boolean | "block" | undefined;
  /** "brackets": a darker, flat surface with four corner brackets instead of a raised edge. Default "standard". */
  frame?: "standard" | "brackets" | undefined;
};

/** The card's surface: its corner (--ns-radius-card), its fill (--ns-depth-surface), one hairline edge (--ns-bezel) and
 *  its column. It rests flat (W3: only what floats has a shadow). ns-card-surface is the hook a template's own art reads
 *  (the Health template's panel and tile shadow). Card draws it; a piece that draws the card's surface on an element of
 *  its own reads it instead of retyping the corner. */
export const cardSurface =
  "flex min-w-0 flex-col rounded-[var(--ns-radius-card)] bg-[var(--ns-depth-surface)] shadow-[var(--ns-bezel)] ns-card-surface";

/* the pad ladder: inset 20px, "block" 24px (a block's own gutter) */
const PAD = { inset: "p-5", block: "p-6" } as const;
/* the header's and footer's line, a soft rule between them and the card's body */
const LINE = "border-[var(--ns-line-soft)] px-4";

/* the brackets frame: eight short strokes, two at each corner, painted over a surface a step below the panel; square
   corners, so every bracket meets its corner exactly */
const ARM = "14px";
const STROKE = "1.5px";
const INK = "color-mix(in oklab, var(--ns-ink-3) 75%, transparent)";
const BRACKETS: React.CSSProperties = {
  backgroundColor: "color-mix(in oklab, var(--ns-panel) 65%, var(--ns-canvas))",
  backgroundImage: Array(8).fill(`linear-gradient(${INK}, ${INK})`).join(", "),
  backgroundRepeat: "no-repeat",
  backgroundSize: Array(4).fill(`${ARM} ${STROKE}, ${STROKE} ${ARM}`).join(", "),
  backgroundPosition: "left top, left top, right top, right top, left bottom, left bottom, right bottom, right bottom",
};
const BRACKET_LOOK = "rounded-none !shadow-none";

const Card = React.forwardRef<HTMLElement, CardProps>(function Card({ className, children, inset, frame = "standard", style, ...props }, ref) {
  const brackets = frame === "brackets";
  return (
    <section ref={ref}
      data-slot="card"
      data-frame={brackets ? "brackets" : undefined}
      className={cn(cardSurface, inset === "block" ? PAD.block : inset && PAD.inset, className, brackets && BRACKET_LOOK)}
      style={brackets ? { ...BRACKETS, ...style } : style}
      {...props}
    >
      {children}
    </section>
  );
});

type CardHeaderProps = {
  /** what the card holds, a few words (its h2) */
  title: React.ReactNode;
  /** a quiet count on the title's baseline ("12 open") */
  count?: React.ReactNode;
  /** the one page the card summarises: its word and where it goes */
  link?: { label: string; href: string } | undefined;
  /** a quiet note or a View detail beside the link */
  aside?: React.ReactNode;
  className?: string | undefined;
};

/* the title and its count share a baseline (the count drops under a long title); the aside and link sit right, centred on the title */
const CardHeader = React.forwardRef<HTMLElement, CardHeaderProps & Omit<React.HTMLAttributes<HTMLElement>, keyof CardHeaderProps>>(function CardHeader({ title, count, link, aside, className, ...rest }, ref) {
  return (
    <header {...rest} ref={ref} data-slot="card-header" className={cn("flex min-h-11 shrink-0 flex-wrap items-center gap-x-2 gap-y-0.5 border-b py-2", LINE, "font-[number:var(--ns-weight-medium)]", className)}>
      <span className="flex min-w-0 max-w-full flex-wrap items-baseline gap-x-2">
        <h2 className="m-0 min-w-0 max-w-full text-[length:var(--ns-text-body)] leading-tight font-[number:var(--ns-weight-medium)] [overflow-wrap:anywhere]">{title}</h2>
        {count !== undefined && <span data-slot="card-count" className="min-w-0 max-w-full text-[length:var(--ns-text-meta)] leading-tight font-[number:var(--ns-weight-medium)] text-[var(--ns-ink-3)] tabular-nums">{count}</span>}
      </span>
      {(aside || link) && (
        <span className={cn("ms-auto flex min-w-0 items-center gap-2 text-[length:var(--ns-text-small)] font-[number:var(--ns-weight-regular)] text-[var(--ns-ink-3)]")}>
          {aside}
          {link && (
            <Link data-slot="card-link" data-ns-press="" href={link.href} className={QUIET_PILL}>
              {link.label}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          )}
        </span>
      )}
    </header>
  );
});

/* a footer keeps its own 48px on touch: --ns-header is the top bar's band, 56px there */
type CardFooterProps = { className?: string | undefined; children: React.ReactNode };
const CardFooter = React.forwardRef<HTMLElement, CardFooterProps & Omit<React.HTMLAttributes<HTMLElement>, keyof CardFooterProps>>(function CardFooter({ className, children, ...rest }, ref) {
  return <footer {...rest} ref={ref} data-slot="card-footer" className={cn("mt-auto flex min-h-12 shrink-0 flex-wrap items-center gap-x-7 gap-y-1 border-t py-2", LINE, "text-[length:var(--ns-text-small)] text-[var(--ns-ink-3)]", className)}>{children}</footer>;
});

/*
 * Media card: one thing, framed, that you act on, led by its picture (a venue, a route, a kit). Card.tsx's Card is a
 * section of a page; this is the thing you choose by its look. One card, two variants and a showpiece, content by props:
 *   - variant "card" (the default, calm in an app): a raised slab, corner 28, one big soft shadow; the picture inset on an 8px
 *     margin with concentric corners (20), 4:3; under it a bold title, one quiet line, at most two grey lines, up to
 *     two fact chips, then the foot: a value pill (a count, never a price, in a soft tint of the picture's hue) and ONE
 *     action pill in that hue mixed into ink.
 *   - look "showpiece" (how much it plays): the same card and size, the picture filling it; a scrim of the picture's own hue
 *     rises from the foot over a progressive blur, the words go white, chips and value pill glass, the action white.
 *   - variant "row" (a list row): the picture left 45%, the words right, the action on the foot; under 560 wide it stacks into
 *     the plain card.
 * Overlays on the picture, three at most: a glass badge (a fact), a brand's real mark in a white disc (only where the
 * thing has a brand), paging dots. The picture is a small gallery: swipe it, its arrows (a mouse, on hover) or ← → Home
 * End on the focused gallery; the hue follows the scroll (the shortest way round), so scrim, action and value pill
 * travel with the picture, and the dots stretch. The action is a toggle (aria-pressed): it squashes, its label rolls to
 * a drawn tick and the count rolls place by place from the ones (down for fewer, up for more). Only the title opens
 * (stretched over the card in plain, over the words in the showpiece, so the picture stays swipeable). Two looks of one
 * card share one state with useMediaCard: the same picture, swiped in either, and the same held count.
 * Less motion: paging jumps, no squash or rise, counts and labels crossfade.
 */

/** a photo: its file (and night file, for a screenshot), what it shows, its hue and chroma (oklch, sampled from its
 *  lower half where the words sit), and where to look (`position`, and `zoom` into that point on the inset picture) */
export type MediaCardPhoto = { src: string; dark?: string | undefined; alt: string; hue: number; chroma: number; position?: string | undefined; zoom?: number | undefined };

/** what a media card says: `count` is the value pill's figure at rest, `unit` its words; the action moves it by `step` */
export type MediaCardContent = {
  title: string;
  line: string;
  about: string;
  chips?: string[] | undefined;
  badge?: string | undefined;
  /** a brand's mark for the top-right disc: its name (the label), colour and 24x24 glyph path */
  mark?: { name: string; color: string; glyph: string } | undefined;
  photos: MediaCardPhoto[];
  count: number;
  step: 1 | -1;
  unit: (n: number) => string;
  action: string;
  done: string;
  /** what a reader hears once after the action ("Room held. 2 left") */
  said?: ((on: boolean, n: number) => string) | undefined;
};

/** the picture in view, shared by two looks: `p` the progress in photos, `by` which gallery moved it */
export type MediaCardPage = { p: number; by: string; set: (p: number, by: string) => void };

export type MediaCardProps = {
  content: MediaCardContent;
  /** "card" (default) or "row" (a list row; under 560 wide it stacks into the card) */
  variant?: "card" | "row" | undefined;
  /** how much it plays: "plain" (default) or "showpiece" (the picture fills the card under its own hue's scrim) */
  look?: "plain" | "showpiece" | undefined;
  /** the action's state, controlled (two looks share it); leave out and the card holds its own */
  on?: boolean | undefined;
  onOnChange?: ((on: boolean) => void) | undefined;
  /** the title, the card's one open */
  onOpen?: (() => void) | undefined;
  /** the shared picture (useMediaCard) */
  page?: MediaCardPage | undefined;
  className?: string | undefined;
};

const fmt = (n: number) => n.toLocaleString("en-US");
const less = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* the hue between two photos, the short way round the circle */
export function hueAt(photos: MediaCardPhoto[], p: number) {
  const last = photos.length - 1;
  const i = Math.max(0, Math.min(last, Math.floor(p)));
  const j = Math.min(last, i + 1);
  const f = Math.max(0, Math.min(1, p - i));
  const a = photos[i]!;
  const b = photos[j]!;
  const dh = ((b.hue - a.hue + 540) % 360) - 180;
  return { h: (a.hue + dh * f + 360) % 360, c: a.chroma + (b.chroma - a.chroma) * f };
}

/** one card's state for two looks side by side: the action and the picture in view */
export function useMediaCard() {
  const [on, setOn] = React.useState(false);
  const [at, setAt] = React.useState({ p: 0, by: "" });
  const page: MediaCardPage = { ...at, set: (p, by) => setAt((x) => (x.p === p && x.by === by ? x : { p, by })) };
  return { on, onOnChange: setOn, page };
}

/* the gallery's scroll: progress in photos, paging by index; given `shared`, it follows the other */
function useGallery(n: number, shared?: MediaCardPage) {
  const me = React.useId();
  const track = React.useRef<HTMLDivElement>(null);
  const [own, setOwn] = React.useState(0);
  const p = shared ? shared.p : own;
  const setP = (v: number) => (shared ? shared.set(v, me) : setOwn(v));
  const frame = React.useRef(0);
  // while following, this gallery's scroll events echo the other's, not a swipe
  const quiet = React.useRef(0);
  React.useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const clamp = (v: number) => Math.max(0, Math.min(n - 1, v));
  const onScroll = () => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const el = track.current;
      if (!el || !el.clientWidth || performance.now() < quiet.current) return;
      setP(clamp(Math.abs(el.scrollLeft) / el.clientWidth));
    });
  };
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    quiet.current = 0;
    el.style.scrollSnapType = "";
    el.scrollTo({ left: clamp(i) * el.clientWidth, behavior: less() ? "auto" : "smooth" });
  };
  // a cut-short scroll never rests between photos; one that lands says its whole index
  const onScrollEnd = () => {
    const el = track.current;
    if (!el || !el.clientWidth || el.style.scrollSnapType === "none") return;
    const at = Math.round(el.scrollLeft / el.clientWidth);
    if (Math.abs(el.scrollLeft - at * el.clientWidth) > 1) go(at);
    else if (performance.now() >= quiet.current) setP(clamp(at));
  };
  // React 18: no scroll-end prop
  React.useEffect(() => {
    const el = track.current;
    el?.addEventListener("scrollend", onScrollEnd);
    return () => el?.removeEventListener("scrollend", onScrollEnd);
  });
  // following: mirror the other look's scroll, snapping off, and on again at a whole picture
  const sp = shared?.p;
  const sby = shared?.by;
  useIsomorphicLayoutEffect(() => {
    if (sp === undefined || !sby || sby === me) return;
    const el = track.current;
    if (!el || !el.clientWidth) return;
    el.style.scrollSnapType = "none";
    quiet.current = performance.now() + 160;
    el.scrollLeft = sp * el.clientWidth;
    if (Math.abs(sp - Math.round(sp)) < 0.002) el.style.scrollSnapType = "";
  }, [sp, sby, me]);
  // a window resize keeps the picture in view, never back to the first
  const rest = React.useRef(0);
  React.useEffect(() => {
    if (Math.abs(p - Math.round(p)) < 0.002) rest.current = Math.round(p);
  }, [p]);
  React.useEffect(() => {
    let f = 0;
    const keep = () => {
      cancelAnimationFrame(f);
      f = requestAnimationFrame(() => {
        const el = track.current;
        const to = rest.current * (el?.clientWidth ?? 0);
        if (el?.clientWidth && Math.abs(el.scrollLeft - to) > 1) el.scrollTo({ left: to, behavior: "auto" });
      });
    };
    window.addEventListener("resize", keep);
    return () => {
      window.removeEventListener("resize", keep);
      cancelAnimationFrame(f);
    };
  }, []);
  const onKeyDown = (e: React.KeyboardEvent) => {
    const at = Math.round(p);
    const next = e.key === "ArrowRight" ? at + 1 : e.key === "ArrowLeft" ? at - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (next === null) return;
    e.preventDefault();
    go(next);
  };
  return { track, p, go, onScroll, onKeyDown };
}

/* one photo; a screenshot carries a night file, shown in the dark theme */
function Slide({ photo, first, fill }: { photo: MediaCardPhoto; first: boolean; fill: boolean }) {
  const img = "absolute inset-0 size-full object-cover select-none";
  const look: React.CSSProperties = { objectPosition: photo.position, scale: fill ? undefined : photo.zoom, transformOrigin: photo.position };
  return (
    <div className="relative h-full w-full shrink-0 snap-center snap-always overflow-hidden">
      <img src={photo.src} alt={photo.alt} draggable={false} loading={first ? "eager" : "lazy"} className={cn(img, photo.dark && "[[data-theme=dark]_&]:hidden")} style={look} />
      {photo.dark ? (
        <img src={photo.dark} alt={photo.alt} draggable={false} loading="lazy" className={cn(img, "hidden [[data-theme=dark]_&]:block")} style={look} />
      ) : null}
    </div>
  );
}

type CountRollProps = { value: number; className?: string | undefined };
/**
 * A count that rolls in place, place by place from the ones: each changed digit leaves and the new one arrives in the
 * direction of the change (down for fewer, up for more), --ns-stagger apart. A reader hears the plain value.
 */
export const CountRoll = React.forwardRef<HTMLSpanElement, CountRollProps & Omit<React.HTMLAttributes<HTMLSpanElement>, keyof CountRollProps>>(function CountRoll({ value, className, ...rest }, ref) {
  const text = fmt(value);
  const [roll, setRoll] = React.useState<{ text: string; value: number; from: string; up: boolean; k: number } | null>(null);
  const [last, setLast] = React.useState({ text, value });
  if (last.text !== text) {
    setLast({ text, value });
    setRoll({ text, value, from: last.text, up: value > last.value, k: (roll?.k ?? 0) + 1 });
  }
  React.useEffect(() => {
    if (!roll) return;
    const t = setTimeout(() => setRoll(null), 380 + 50 * roll.text.length + 40);
    return () => clearTimeout(t);
  }, [roll]);
  const chars = [...text];
  const from = roll ? [...roll.from] : [];
  return (
    <span {...rest} ref={ref} className={cn("relative inline-flex tabular-nums", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {chars.map((ch, i) => {
          const place = chars.length - 1 - i;
          const old = from[from.length - 1 - place];
          if (!roll || old === ch) return <span key={`${place}`}>{ch}</span>;
          const way = roll.up ? "up" : "down";
          const delay = { "--ns-mc-at": place } as React.CSSProperties;
          return (
            <span key={`${place}-${roll.k}`} className="relative inline-block overflow-hidden [mask-image:linear-gradient(transparent,#000_20%,#000_80%,transparent)]">
              <span className="inline-block" data-ns-mc-in={way} style={delay}>
                {ch}
              </span>
              {old ? (
                <span className="absolute inset-0 inline-block" data-ns-mc-out={way} style={delay}>
                  {old}
                </span>
              ) : null}
            </span>
          );
        })}
      </span>
    </span>
  );
});

/* the hue as the colours each look draws with (a CSS var pair on the card) */
const HUE = (l: number, k = 1) => `oklch(${l} calc(var(--ns-mc-c) * ${k}) var(--ns-mc-h))`;
const TONE = {
  plain: {
    value: { background: `color-mix(in oklch, ${HUE(0.62)} 14%, var(--ns-raised))`, color: `color-mix(in oklch, ${HUE(0.5)} 58%, var(--ns-ink))` },
    act: { background: `color-mix(in oklch, ${HUE(0.56)} 60%, var(--ns-ink))`, color: "var(--ns-panel)" },
    chip: "bg-[color-mix(in_oklab,var(--ns-ink)_5%,transparent)] text-[var(--ns-ink-2)]",
  },
  immersive: {
    value: { background: "rgb(255 255 255 / 0.16)", color: "#fff", boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.2)" },
    act: { background: "#fff", color: HUE(0.3, 1.1) },
    chip: "bg-[rgb(255_255_255/0.14)] text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)] backdrop-blur-md",
  },
} as const;

/* one big soft shadow, a step deeper under a mouse */
const SHADOW = {
  rest: "0 0 0 1px color-mix(in oklab, var(--ns-ink) 6%, transparent), 0 1px 2px rgb(0 0 0 / 0.04), 0 22px 44px -18px rgb(0 0 0 / 0.22)",
  hover: "0 0 0 1px color-mix(in oklab, var(--ns-ink) 8%, transparent), 0 2px 4px rgb(0 0 0 / 0.05), 0 30px 56px -18px rgb(0 0 0 / 0.3)",
};
/** the media card's words: the photo arrows, the gallery's name ({title}, {at}, {of}), the facts list */
const MEDIA_CARD_LABELS = { previous: "Previous photo", next: "Next photo", gallery: "gallery", photos: "{title} photos, {at} of {of}", facts: "Facts" };

const ARROW =
  "pointer-events-auto absolute top-1/2 inline-grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-[rgb(255_255_255/0.9)] text-[#111] shadow-[0_2px_8px_rgb(0_0_0/0.18)] backdrop-blur-md transition-[opacity,scale] duration-200 active:scale-90 less-motion:active:scale-none [&_svg]:size-4 opacity-0 [@media(hover:hover)]:group-hover/mc:opacity-100";

/* on the picture: the badge, the mark, the dots, and the arrows a mouse gets on hover */
function Overlays({ p, go, content }: { p: number; go: (i: number) => void; content: MediaCardContent }) {
  const { photos, badge, mark } = content;
  const at = Math.round(p);
  return (
    <>
      {badge ? (
        <span className="absolute top-2.5 start-2.5 inline-flex h-6 items-center rounded-full bg-[rgb(18_18_18/0.6)] px-2.5 text-[length:var(--ns-text-meta)] leading-none font-medium text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18)] backdrop-blur-md">
          {badge}
        </span>
      ) : null}
      {mark ? (
        <span role="img" aria-label={mark.name} className="absolute top-2.5 end-2.5 inline-grid size-8 place-items-center rounded-full bg-white shadow-[0_1px_4px_rgb(0_0_0/0.16)] forced-colors:[&_svg]:fill-[CanvasText]">
          <svg viewBox="0 0 24 24" aria-hidden className="size-4" style={{ fill: mark.color }}>
            <path d={mark.glyph} />
          </svg>
        </span>
      ) : null}
      {photos.length > 1 ? (
        <>
          <span aria-hidden className="absolute bottom-2.5 start-1/2 flex h-4 -translate-x-1/2 rtl:translate-x-1/2 items-center gap-1 rounded-full bg-[rgb(18_18_18/0.26)] px-1.5 backdrop-blur-md">
            {photos.map((ph, i) => {
              const near = Math.max(0, 1 - Math.abs(p - i));
              return <span key={ph.src} data-ns-mc-dot="" className="h-1.5 rounded-full bg-white" style={{ width: 6 + 10 * near, opacity: 0.55 + 0.45 * near }} />;
            })}
          </span>
          {at > 0 ? (
            <button type="button" tabIndex={-1} aria-label={MEDIA_CARD_LABELS.previous} onClick={() => go(at - 1)} className={cn(HIT_AREA, ARROW, "start-2.5")}>
              <ChevronLeft aria-hidden />
            </button>
          ) : null}
          {at < photos.length - 1 ? (
            <button type="button" tabIndex={-1} aria-label={MEDIA_CARD_LABELS.next} onClick={() => go(at + 1)} className={cn(HIT_AREA, ARROW, "end-2.5")}>
              <ChevronRight aria-hidden />
            </button>
          ) : null}
        </>
      ) : null}
    </>
  );
}

const MediaCard = React.forwardRef<HTMLElement, MediaCardProps & Omit<React.HTMLAttributes<HTMLElement>, keyof MediaCardProps>>(function MediaCard({ content, variant = "card", look = "plain", on: onProp, onOnChange, onOpen, page, className, ...restProps }, ref) {
  const { track, p, go, onScroll, onKeyDown } = useGallery(content.photos.length, page);
  const [own, setOwn] = React.useState(false);
  const on = onProp ?? own;
  const [said, setSaid] = React.useState("");
  const [hover, setHover] = React.useState(false);
  const t = hueAt(content.photos, p);
  const n = content.count + (on ? content.step : 0);
  const imm = look === "showpiece";
  const wide = variant === "row";
  const tone = imm ? TONE.immersive : TONE.plain;
  const vars = { "--ns-mc-h": t.h.toFixed(1), "--ns-mc-c": Math.max(0.01, Math.min(0.11, t.c)).toFixed(3) } as React.CSSProperties;
  const act = () => {
    const next = !on;
    if (onProp === undefined) setOwn(next);
    onOnChange?.(next);
    setSaid(content.said?.(next, content.count + (next ? content.step : 0)) ?? "");
  };
  const at = Math.round(p);

  const gallery = (
    <div
      ref={track}
      data-ns-mc-track=""
      tabIndex={0}
      role="group"
      aria-roledescription={MEDIA_CARD_LABELS.gallery}
      aria-label={fill(MEDIA_CARD_LABELS.photos, { title: content.title, at: at + 1, of: content.photos.length })}
      onScroll={onScroll}
      onKeyDown={onKeyDown}
      className={cn("absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain outline-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", imm && "z-0")}
    >
      {content.photos.map((ph, i) => (
        <Slide key={ph.src} photo={ph} first={i === 0} fill={imm} />
      ))}
    </div>
  );
  const ring = "has-[[data-ns-mc-track]:focus-visible]:outline-2 has-[[data-ns-mc-track]:focus-visible]:outline-offset-2 has-[[data-ns-mc-track]:focus-visible]:outline-[var(--ns-signal)]";

  const words = (
    <div className={cn("flex min-w-0 flex-1 flex-col px-3 pt-4 pb-1", imm && "relative z-[2]", wide && "@[560px]:px-5 @[560px]:pt-3")}>
      <h3 className="m-0 text-[length:var(--ns-text-heading)] leading-6 font-semibold tracking-[-0.02em] [overflow-wrap:anywhere]">
        <button
          type="button"
          data-ns-mc-open=""
          onClick={onOpen}
          className={cn(
            "cursor-pointer rounded-[var(--ns-radius-xs)] text-start outline-hidden after:absolute after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--ns-signal)]",
            imm ? "after:-inset-x-2 after:-top-1 after:bottom-[-12px] after:rounded-[var(--ns-radius-modal)]" : "after:inset-0 after:rounded-[var(--ns-radius-2xl)]",
          )}
        >
          {content.title}
        </button>
      </h3>
      <p className={cn("m-0 mt-0.5 text-[length:var(--ns-text-small)] leading-5 [overflow-wrap:anywhere]", imm ? "text-[rgb(255_255_255/0.82)]" : "text-[var(--ns-ink-2)]")}>{content.line}</p>
      <p data-truncate="" title={content.about} className={cn("m-0 mt-2 line-clamp-2 text-[length:var(--ns-text-small)] leading-4.5 text-pretty [overflow-wrap:anywhere]", imm ? "text-[rgb(255_255_255/0.66)]" : "text-[var(--ns-ink-3)]")}>{content.about}</p>
      {content.chips?.length ? (
        <ul className="m-0 mt-3 flex list-none flex-wrap gap-1.5 p-0" aria-label={MEDIA_CARD_LABELS.facts}>
          {content.chips.slice(0, 2).map((c) => (
            <li key={c} className={cn("inline-flex h-6 max-w-full items-center truncate rounded-full px-2.5 text-[length:var(--ns-text-meta)] leading-none font-medium", tone.chip)}>
              {c}
            </li>
          ))}
        </ul>
      ) : null}
      <div className={cn("flex items-center justify-between gap-3", wide ? "mt-auto pt-4" : "mt-4")}>
        <span data-ns-mc-value="" className="relative z-[1] inline-flex h-9 min-w-0 items-center gap-1 rounded-full px-3.5 text-[length:var(--ns-text-body)] leading-none font-medium whitespace-nowrap transition-[background-color,color] duration-200" style={tone.value}>
          <CountRoll value={n} />
          <span data-truncate="" title={content.unit(n)} className="truncate">{content.unit(n)}</span>
        </span>
        <button
          type="button"
          aria-pressed={on}
          data-ns-mc-action=""
          onClick={act}
          className="relative z-[1] inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full px-4 text-[length:var(--ns-text-body)] leading-none font-medium whitespace-nowrap outline-hidden transition-[scale,filter] duration-[var(--ns-time-slow)] ease-[var(--ns-ease-out)] select-none [-webkit-tap-highlight-color:transparent] hover:brightness-[1.08] ns-focus active:scale-[.93] active:duration-[var(--ns-time-fast)] active:ease-out less-motion:active:scale-none [&_svg]:size-4 [@media(pointer:coarse)]:h-11"
          style={tone.act}
        >
          <ButtonRoll k={on ? "on" : "off"} className="inline-flex items-center gap-1.5">
            {on ? (
              <>
                <ButtonTick />
                {content.done}
              </>
            ) : (
              content.action
            )}
          </ButtonRoll>
        </button>
      </div>
      <span aria-live="polite" className="sr-only">
        {said}
      </span>
    </div>
  );

  const card = cn(
    "group/mc relative rounded-[var(--ns-radius-2xl)] p-2 transition-[translate,scale,box-shadow] duration-[var(--ns-time-slow)] ease-[var(--ns-ease-out)] has-[h3_button:active]:scale-[.985] has-[h3_button:active]:duration-[var(--ns-time-fast)] less-motion:has-[h3_button:active]:scale-100",
    hover && "motion-safe:-translate-y-0.5",
  );
  const shadow = { boxShadow: hover ? SHADOW.hover : SHADOW.rest };
  const hoverOn = { onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setHover(true), onPointerLeave: () => setHover(false) };

  if (imm)
    return (
      <article {...restProps} ref={ref} data-slot="media-card" data-look="immersive" className={cn(card, "isolate flex w-full flex-col overflow-hidden bg-[#222] text-white", ring, className)} style={{ ...vars, ...shadow }} {...hoverOn}>
        {gallery}
        {/* the scrim: a blur that fades up, under the picture's own hue rising from the foot */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[60%] backdrop-blur-[18px] [mask-image:linear-gradient(to_top,#000_45%,transparent)]" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[64%]"
          style={{ background: `linear-gradient(to top, ${HUE(0.3, 0.9)} 0%, oklch(0.3 calc(var(--ns-mc-c) * 0.9) var(--ns-mc-h) / 0.9) 45%, oklch(0.3 calc(var(--ns-mc-c) * 0.9) var(--ns-mc-h) / 0) 100%)` }}
        />
        <div className="pointer-events-none relative z-[2] aspect-[4/3] w-full">
          <Overlays p={p} go={go} content={content} />
        </div>
        {words}
      </article>
    );

  return (
    <div {...restProps} ref={ref as React.Ref<HTMLDivElement>} className={cn(wide && "@container", "w-full", className)}>
      <article data-slot="media-card" data-look={wide ? "wide" : "plain"} className={cn(card, "flex flex-col bg-[var(--ns-raised)] text-[var(--ns-ink)]", wide && "@[560px]:flex-row @[560px]:items-stretch")} style={{ ...vars, ...shadow }} {...hoverOn}>
        <div className={cn("relative z-[1] isolate overflow-hidden rounded-[calc(var(--ns-radius-2xl)-8px)] bg-[var(--ns-well)]", ring, wide ? "aspect-[4/3] w-full @[560px]:aspect-auto @[560px]:min-h-[208px] @[560px]:w-[45%] @[560px]:shrink-0" : "aspect-[4/3] w-full")}>
          {gallery}
          <div className="pointer-events-none absolute inset-0">
            <Overlays p={p} go={go} content={content} />
          </div>
        </div>
        {words}
      </article>
    </div>
  );
});


export { Card, CardFooter, CardHeader, MediaCard, type CardProps };
