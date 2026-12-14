"use client";

import * as React from "react";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

/* ------------------------------------------ types ------------------------------------------ */

export interface StorageCategory {
  id: string;
  label: string;
  color: string;
  /** Relative weight; the used space is split between categories by this number */
  share: number;
}

export type StorageRole = "viewer" | "editor";

export interface StorageMember {
  id: string;
  name: string;
  /** Emoji shown as the avatar (rendered by the system emoji font) */
  emoji?: string;
  /** Image URL; wins over `emoji` */
  src?: string;
  /** Circle color behind the avatar */
  color?: string;
  role?: StorageRole;
}

export interface StoragePreset {
  label: string;
  /** 0–1 share of the capacity */
  value: number;
}

export interface StorageFolderLabels {
  title: string;
  files: string;
  free: string;
  empty: string;
  plenty: string;
  half: string;
  almost: string;
  full: string;
  freeUp: string;
  access: string;
  edit: string;
  done: string;
  owner: string;
  viewer: string;
  editor: string;
  remove: string;
  invite: string;
  invitePlaceholder: string;
  slider: string;
}

export interface StorageFolderCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Total space, in `unit` */
  capacity?: number;
  unit?: string;
  /** Controlled used space */
  used?: number;
  /** Starting used space when uncontrolled */
  defaultUsed?: number;
  onUsedChange?: (used: number) => void;
  /** Files per unit of space, used for the file counter */
  filesPerUnit?: number;
  categories?: StorageCategory[];
  owner?: StorageMember;
  members?: StorageMember[];
  onMembersChange?: (members: StorageMember[]) => void;
  /** Quick-jump buttons above the folder; pass `false` to hide them */
  presets?: StoragePreset[] | false;
  /** Lets people drag the bar and use the presets */
  interactive?: boolean;
  /** Where "Free up space" lands, 0–1 */
  freeUpTo?: number;
  /** Replaces the built-in "Free up space" behaviour */
  onFreeUp?: () => void;
  /** Number formatting locale, e.g. "en-US" or "tr-TR" */
  locale?: string;
  labels?: Partial<StorageFolderLabels>;
  /** Mark on the folder; pass `null` for none */
  emblem?: React.ReactNode;
  fontFamily?: string;
}

/* ----------------------------------------- defaults ---------------------------------------- */

const DEFAULT_CATEGORIES: StorageCategory[] = [
  { id: "documents", label: "Documents", color: "#f0594b", share: 14 },
  { id: "photos", label: "Photos", color: "#f4a23c", share: 6 },
  { id: "messages", label: "Messages", color: "#f7d748", share: 4 },
  { id: "music", label: "Music", color: "#6dd36a", share: 3 },
  { id: "other", label: "Other", color: "#a6d0ee", share: 56 },
  { id: "archive", label: "Archive", color: "#d3e4f2", share: 17 },
];

const DEFAULT_OWNER: StorageMember = { id: "you", name: "You", emoji: "🧔🏻‍♂️", color: "#f6d9a6" };

const DEFAULT_MEMBERS: StorageMember[] = [
  { id: "maya", name: "Maya", emoji: "👩🏽‍🦱", color: "#f7a8a8", role: "editor" },
  { id: "jonas", name: "Jonas", emoji: "👨🏿", color: "#a9e2a6", role: "editor" },
  { id: "elif", name: "Elif", emoji: "👩🏻", color: "#a9d5f6", role: "viewer" },
  { id: "noor", name: "Noor", emoji: "🧑🏾‍🦱", color: "#cbbaf2", role: "viewer" },
  { id: "kai", name: "Kai", emoji: "👨🏻‍🦰", color: "#fbd38d", role: "viewer" },
  { id: "lena", name: "Lena", emoji: "👩🏼", color: "#f9b8d4", role: "viewer" },
  { id: "omar", name: "Omar", emoji: "🧑🏽", color: "#9fe0d3", role: "editor" },
  { id: "sofia", name: "Sofia", emoji: "👩🏾‍🦰", color: "#b9c7f7", role: "viewer" },
  { id: "deniz", name: "Deniz", emoji: "👨🏽‍🦲", color: "#d8e6a3", role: "viewer" },
];

const DEFAULT_PRESETS: StoragePreset[] = [
  { label: "Empty", value: 0 },
  { label: "Low", value: 0.16 },
  { label: "Half", value: 0.5 },
  { label: "Full", value: 0.8886 },
  { label: "No space", value: 1 },
];

const DEFAULT_LABELS: StorageFolderLabels = {
  title: "Storage",
  files: "Files",
  free: "free",
  empty: "Empty",
  plenty: "Plenty of space",
  half: "Half full",
  almost: "Almost full",
  full: "No space left",
  freeUp: "Free up space",
  access: "Who has access",
  edit: "Edit Access",
  done: "Done",
  owner: "Owner",
  viewer: "Can view",
  editor: "Can edit",
  remove: "Remove",
  invite: "Invite",
  invitePlaceholder: "Add someone by name",
  slider: "Used storage",
};

const AVATAR_COLORS = ["#f7a8a8", "#a9e2a6", "#a9d5f6", "#cbbaf2", "#fbd38d", "#9fe0d3"];
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
const FONT =
  '"SF Pro Display","SF Pro Text",-apple-system,BlinkMacSystemFont,"Inter","Helvetica Neue",Arial,sans-serif';

/* ------------------------------------------ folder ----------------------------------------- */

// Front flap outline, drawn in a 400 × 300 box: tab on the left, slightly narrower at the bottom.
const FRONT_PATH =
  "M26 0H160C186 0 192 46 222 46H372Q400 46 399 74L388 272Q386 300 358 300H42Q14 300 12 272L1 28Q0 0 26 0Z";
const FRONT_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300' preserveAspectRatio='none'><path d='${FRONT_PATH}'/></svg>`,
)}")`;

// Resting pose of every sheet in the pile, back to front (percent of the sheet's own size).
const SHEETS = [
  { x: -4, y: -5, r: -2.2 },
  { x: 5, y: 2, r: 1.6 },
  { x: -7, y: -1, r: -3.4 },
  { x: 1, y: 7, r: 2.4 },
  { x: 7, y: 3, r: 3.8 },
  { x: -5, y: 10, r: -1.6 },
  { x: 3, y: 7, r: 1.1 },
  { x: -1, y: 13, r: -0.6 },
];
// Two more that only show up when there is no room left.
const SPILL = [
  { x: -8, y: -10, r: -11 },
  { x: 8, y: -8, r: 10.5 },
];

/** Hands out `count` sheets so every category shows up and bigger ones get more. */
function allotSheets(categories: StorageCategory[], count: number) {
  const live = categories.filter((c) => c.share > 0);
  if (!live.length) return [] as StorageCategory[];
  const total = live.reduce((sum, c) => sum + c.share, 0);
  const base = count >= live.length ? 1 : 0;
  const spare = count - base * live.length;
  const quota = live.map((c) => (c.share / total) * spare);
  const counts = quota.map((q) => base + Math.floor(q));
  let left = count - counts.reduce((a, b) => a + b, 0);
  const byRemainder = quota.map((q, i) => ({ i, rest: q - Math.floor(q) })).sort((a, b) => b.rest - a.rest);
  for (let k = 0; left > 0; k++, left--) counts[byRemainder[k % byRemainder.length].i]++;
  const out: StorageCategory[] = [];
  while (out.length < count) {
    let added = false;
    live.forEach((c, i) => {
      if (counts[i] > 0 && out.length < count) {
        counts[i]--;
        out.push(c);
        added = true;
      }
    });
    if (!added) break;
  }
  return out;
}

const STYLES = `
.sfc-root { --sfc-tone: #74b4ec; }
.sfc-scene { --sfc-rx: 0deg; --sfc-ry: 0deg; --sfc-px: 0; }
.sfc-float { animation: sfc-float 7s ease-in-out infinite; }
@keyframes sfc-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-2.4%); } }
.sfc-tilt {
  transform: perspective(1100px) rotateX(var(--sfc-rx)) rotateY(var(--sfc-ry));
  transition: transform .6s cubic-bezier(.2, .8, .2, 1);
}
.sfc-shake { animation: sfc-shake .75s cubic-bezier(.36, .07, .19, .97) both; }
@keyframes sfc-shake {
  10%, 90% { transform: translateX(-1px) rotate(-.4deg); }
  20%, 80% { transform: translateX(2px) rotate(.7deg); }
  30%, 50%, 70% { transform: translateX(-4px) rotate(-1.1deg); }
  40%, 60% { transform: translateX(4px) rotate(1.1deg); }
}
.sfc-front {
  transform-origin: 50% 100%;
  transform: perspective(820px) rotateX(calc(var(--sfc-open, 0) * -1deg));
  transition: transform .85s cubic-bezier(.3, 1.4, .4, 1);
}
.sfc-glass {
  -webkit-mask: var(--sfc-mask) center / 100% 100% no-repeat;
  mask: var(--sfc-mask) center / 100% 100% no-repeat;
  background:
    radial-gradient(120% 90% at 20% 0%, color-mix(in srgb, var(--sfc-tone) 20%, transparent), transparent 70%),
    linear-gradient(180deg, color-mix(in srgb, color-mix(in srgb, var(--sfc-tone) 18%, currentColor) 90%, transparent), color-mix(in srgb, color-mix(in srgb, var(--sfc-tone) 12%, currentColor) 96%, transparent));
}
@supports ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
  .sfc-glass {
    -webkit-backdrop-filter: blur(10px) saturate(1.6);
    backdrop-filter: blur(10px) saturate(1.6);
    background:
      radial-gradient(120% 90% at 20% 0%, color-mix(in srgb, var(--sfc-tone) 14%, transparent), transparent 70%),
      linear-gradient(
        180deg,
        color-mix(in srgb, color-mix(in srgb, var(--sfc-tone) 20%, currentColor) 46%, transparent) 0%,
        color-mix(in srgb, color-mix(in srgb, var(--sfc-tone) 13%, currentColor) 93%, transparent) 72%
      );
  }
}
.sfc-sheet {
  transform-origin: 50% 100%;
  transition: transform .9s cubic-bezier(.3, 1.35, .4, 1), opacity .4s ease;
}
.sfc-paper { animation: sfc-breathe 5.5s ease-in-out infinite; }
@keyframes sfc-breathe { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.1%); } }
.sfc-cloud {
  background:
    radial-gradient(closest-side, rgba(255,255,255,.95) 0 52%, rgba(255,255,255,0) 100%) 6% 82% / 46% 60% no-repeat,
    radial-gradient(closest-side, #fff 0 58%, rgba(255,255,255,0) 100%) 32% 28% / 46% 94% no-repeat,
    radial-gradient(closest-side, #fff 0 58%, rgba(255,255,255,0) 100%) 68% 50% / 48% 82% no-repeat,
    radial-gradient(closest-side, rgba(255,255,255,.9) 0 48%, rgba(255,255,255,0) 100%) 98% 88% / 38% 52% no-repeat;
  filter: blur(5px) drop-shadow(0 7px 7px rgba(98, 150, 210, .5));
}
.sfc-drift-a { animation: sfc-drift-a 21s ease-in-out infinite alternate; }
.sfc-drift-b { animation: sfc-drift-b 29s ease-in-out infinite alternate; }
.sfc-drift-c { animation: sfc-drift-c 34s linear infinite; }
@keyframes sfc-drift-a { from { transform: translateX(-22%); } to { transform: translateX(86%); } }
@keyframes sfc-drift-b { from { transform: translateX(120%); } to { transform: translateX(-30%); } }
@keyframes sfc-drift-c { from { transform: translateX(-70%); } to { transform: translateX(260%); } }
.sfc-parallax { transform: translateX(calc(var(--sfc-px) * -7px)); transition: transform .7s cubic-bezier(.2, .8, .2, 1); }
.sfc-badge { animation: sfc-pop .5s cubic-bezier(.3, 1.6, .4, 1) both; }
.sfc-badge::after {
  content: ""; position: absolute; inset: 0; border-radius: 999px;
  border: 2px solid #ff453a; animation: sfc-ping 1.8s ease-out infinite;
}
@keyframes sfc-pop { from { transform: scale(0); } to { transform: scale(1); } }
@keyframes sfc-ping { from { transform: scale(1); opacity: .7; } to { transform: scale(2.1); opacity: 0; } }
.sfc-fill { transition: width .8s cubic-bezier(.3, 1.2, .4, 1); }
.sfc-thumb { transition: left .8s cubic-bezier(.3, 1.2, .4, 1), transform .25s ease, box-shadow .25s ease; }
.sfc-drag .sfc-fill, .sfc-drag .sfc-thumb { transition: transform .25s ease, box-shadow .25s ease; }
.sfc-bar:hover .sfc-thumb, .sfc-bar:focus-visible .sfc-thumb, .sfc-drag .sfc-thumb { transform: translate(-50%, -50%) scale(1); }
.sfc-nudge { animation: sfc-nudge 1.5s 1.3s ease-in-out 1 both; }
@keyframes sfc-nudge {
  0%, 100% { margin-left: 0; }
  30% { margin-left: 8px; }
  62% { margin-left: -6px; }
}
.sfc-root[data-live="false"] *, .sfc-root[data-live="false"] *::after { animation-play-state: paused !important; }
.sfc-scroll { scrollbar-width: thin; }
@media (prefers-reduced-motion: reduce) {
  .sfc-root *, .sfc-root *::after { animation: none !important; transition: none !important; }
}
`;

/** Eases a number toward its target every frame, then stops. */
function useSmooth(target: number, speed = 9) {
  const [value, setValue] = React.useState(target);
  const current = React.useRef(target);
  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = target;
      setValue(target);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const diff = target - current.current;
      if (Math.abs(diff) < 0.004) {
        current.current = target;
        setValue(target);
        return;
      }
      current.current += diff * (1 - Math.exp(-dt * speed));
      setValue(current.current);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, speed]);
  return value;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/* ------------------------------------------ pieces ----------------------------------------- */

function CloudMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden>
      <path
        fill="currentColor"
        d="M7.2 18.5a4.7 4.7 0 0 1-.7-9.35 6.2 6.2 0 0 1 11.9 1.3 4.1 4.1 0 0 1-.6 8.05H7.2Z"
      />
    </svg>
  );
}

function FileGlyph({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 16 16" className="h-[15px] w-[15px] shrink-0" aria-hidden>
      <path
        fill={color}
        d="M2.5 3.6C2.5 2.2 3.6 1 5 1h4.1c.5 0 1 .2 1.4.6l2.4 2.5c.4.4.6.9.6 1.4v6.9c0 1.4-1.1 2.6-2.5 2.6H5a2.5 2.5 0 0 1-2.5-2.6V3.6Z"
      />
    </svg>
  );
}

function Avatar({
  member,
  size,
  className,
  style,
}: {
  member: StorageMember;
  size: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const fallback = member.name.trim().charAt(0).toUpperCase() || "?";
  return (
    <span
      className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full", className)}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 50% 28%, color-mix(in srgb, ${member.color ?? "#d9dee6"} 62%, #fff), ${member.color ?? "#d9dee6"} 78%)`,
        ...style,
      }}
    >
      {member.src ? (
        <img src={member.src} alt="" className="h-full w-full object-cover" draggable={false} />
      ) : member.emoji ? (
        <span aria-hidden style={{ fontFamily: EMOJI_FONT, fontSize: size * 0.66, lineHeight: 1, marginTop: size * 0.06 }}>
          {member.emoji}
        </span>
      ) : (
        <span aria-hidden className="font-semibold text-black/60" style={{ fontSize: size * 0.42 }}>
          {fallback}
        </span>
      )}
    </span>
  );
}

/* ---------------------------------------- component ---------------------------------------- */

export function StorageFolderCard({
  capacity = 64,
  unit = "GB",
  used: usedProp,
  defaultUsed = 56.87,
  onUsedChange,
  filesPerUnit = 1.3012,
  categories = DEFAULT_CATEGORIES,
  owner = DEFAULT_OWNER,
  members = DEFAULT_MEMBERS,
  onMembersChange,
  presets = DEFAULT_PRESETS,
  interactive = true,
  freeUpTo = 0.6,
  onFreeUp,
  locale = "en-US",
  labels: labelsProp,
  emblem,
  fontFamily = FONT,
  className,
  style,
  ...props
}: StorageFolderCardProps) {
  const t = { ...DEFAULT_LABELS, ...labelsProp };
  const root = React.useRef<HTMLDivElement>(null);
  const scene = React.useRef<HTMLDivElement>(null);
  const bar = React.useRef<HTMLDivElement>(null);
  const uid = React.useId().replace(/:/g, "");
  const rimId = `sfc-rim-${uid}`;
  const sheenId = `sfc-sheen-${uid}`;

  const [usedState, setUsedState] = React.useState(defaultUsed);
  const used = Math.min(capacity, Math.max(0, usedProp ?? usedState));
  const [seen, setSeen] = React.useState(false);
  const [live, setLive] = React.useState(true);
  const [dragging, setDragging] = React.useState(false);
  const [hoverCat, setHoverCat] = React.useState<string | null>(null);
  const [hoverFolder, setHoverFolder] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const [people, setPeople] = React.useState(members);
  const [draft, setDraft] = React.useState("");
  const [shakeKey, setShakeKey] = React.useState(0);

  React.useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        setLive(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Everything visual follows `ratio`; it starts at 0 so the card fills up on first view.
  const ratio = seen && capacity > 0 ? clamp01(used / capacity) : 0;
  const isEmpty = ratio <= 0;
  const isFull = ratio >= 1;

  React.useEffect(() => {
    if (isFull) setShakeKey((k) => k + 1);
  }, [isFull]);

  const smoothUsed = useSmooth(ratio * capacity, dragging ? 22 : 7);
  const number = React.useMemo(
    () => new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    [locale],
  );
  const size = (value: number) => (value < 0.005 ? "0" : number.format(value));
  const shareTotal = categories.reduce((sum, c) => sum + Math.max(0, c.share), 0) || 1;
  const hovered = categories.find((c) => c.id === hoverCat) ?? null;

  const sheetCats = React.useMemo(() => allotSheets(categories, SHEETS.length), [categories]);
  const spillCats = React.useMemo(() => categories.filter((c) => c.share > 0).slice(0, SPILL.length), [categories]);

  const status = isEmpty
    ? { label: t.empty, color: "#8e8e93" }
    : ratio < 0.35
      ? { label: t.plenty, color: "#34c759" }
      : ratio < 0.7
        ? { label: t.half, color: "#3d9df2" }
        : isFull
          ? { label: t.full, color: "#ff453a" }
          : { label: t.almost, color: "#ff9f0a" };

  const commit = (nextRatio: number) => {
    let r = clamp01(nextRatio);
    if (r < 0.015) r = 0;
    if (r > 0.985) r = 1;
    const next = Math.round(r * capacity * 100) / 100;
    if (usedProp === undefined) setUsedState(next);
    onUsedChange?.(next);
  };

  const fromPointer = (e: React.PointerEvent) => {
    const rect = bar.current?.getBoundingClientRect();
    if (rect && rect.width > 0) commit((e.clientX - rect.left) / rect.width);
  };

  const onBarDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    fromPointer(e);
  };
  const onBarMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) fromPointer(e);
  };
  const onBarUp = () => setDragging(false);
  const onBarKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const step = e.shiftKey ? 0.1 : 0.02;
    const now = capacity > 0 ? used / capacity : 0;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = now + step;
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = now - step;
    else if (e.key === "PageUp") next = now + 0.1;
    else if (e.key === "PageDown") next = now - 0.1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = 1;
    if (next === null) return;
    e.preventDefault();
    commit(next);
  };

  const onSceneMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = scene.current;
    if (!el || e.pointerType === "touch") return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--sfc-ry", `${(px * 14).toFixed(2)}deg`);
    el.style.setProperty("--sfc-rx", `${(-py * 10).toFixed(2)}deg`);
    el.style.setProperty("--sfc-px", (px * 2).toFixed(3));
  };
  const onSceneLeave = () => {
    const el = scene.current;
    if (!el) return;
    el.style.setProperty("--sfc-ry", "0deg");
    el.style.setProperty("--sfc-rx", "0deg");
    el.style.setProperty("--sfc-px", "0");
    setHoverFolder(false);
  };

  const updatePeople = (next: StorageMember[]) => {
    setPeople(next);
    onMembersChange?.(next);
  };
  const invite = () => {
    const name = draft.trim();
    if (!name) return;
    updatePeople([
      ...people,
      {
        id: `${name.toLowerCase().replace(/\s+/g, "-")}-${people.length + 1}`,
        name,
        color: AVATAR_COLORS[people.length % AVATAR_COLORS.length],
        role: "viewer",
      },
    ]);
    setDraft("");
  };

  const presetList = presets === false ? [] : presets;
  const nowRatio = capacity > 0 ? used / capacity : 0;
  const activePreset = presetList.reduce(
    (best, p, i) => (Math.abs(p.value - nowRatio) < Math.abs(presetList[best].value - nowRatio) ? i : best),
    0,
  );

  const open = isEmpty ? 0 : 5 + ratio * 9 + (hoverFolder ? 7 : 0);
  const lift = ratio * 5 + (hoverFolder ? 2.5 : 0);
  const visible = people.slice(0, 4);
  const extra = people.length - visible.length;
  const freeSpace = Math.max(0, capacity - smoothUsed);

  return (
    <div
      ref={root}
      data-live={live}
      className={cn("sfc-root flex w-full justify-center px-3 py-6 text-foreground min-[400px]:px-4", className)}
      style={{ fontFamily, ...style }}
      {...props}
    >
      <style>{STYLES}</style>
      <div
        className="w-full max-w-[400px] rounded-[40px] border border-border/70 bg-card p-5 shadow-[0_30px_60px_-30px_rgba(15,23,42,.28),0_2px_6px_rgba(15,23,42,.05)] min-[400px]:p-8"
        style={{
          opacity: seen ? 1 : 0,
          transform: seen ? "none" : "translateY(14px)",
          transition: "opacity .7s ease, transform .9s cubic-bezier(.2,.8,.2,1)",
        }}
      >
        {/* quick states */}
        {presetList.length > 0 && (
          <div
            role="group"
            aria-label={t.slider}
            className="relative mx-auto grid rounded-full bg-muted p-1 text-[11px] font-medium tracking-[-0.01em] min-[400px]:text-[12.5px]"
            style={{ gridTemplateColumns: `repeat(${presetList.length}, minmax(0, 1fr))` }}
          >
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-1 top-1 rounded-full bg-card shadow-[0_1px_3px_rgba(15,23,42,.16)]"
              style={{
                left: 4,
                width: `calc((100% - 8px) / ${presetList.length})`,
                transform: `translateX(${activePreset * 100}%)`,
                transition: "transform .5s cubic-bezier(.3,1.3,.4,1)",
              }}
            />
            {presetList.map((preset, i) => (
              <button
                key={preset.label}
                type="button"
                disabled={!interactive}
                aria-pressed={i === activePreset}
                onClick={() => commit(preset.value)}
                className={cn(
                  "relative z-10 h-7 whitespace-nowrap rounded-full outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring",
                  i === activePreset ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}

        {/* folder */}
        <div
          ref={scene}
          onPointerMove={onSceneMove}
          onPointerLeave={onSceneLeave}
          className="sfc-scene relative mx-auto w-full select-none"
          style={{ aspectRatio: "100 / 90", ["--sfc-tone" as string]: isFull ? "#ff6b5e" : "#74b4ec" }}
        >
          {/* glow on the "floor" */}
          <div
            aria-hidden
            className="absolute left-[14%] right-[14%] top-[66%] h-[20%] rounded-[50%]"
            style={{
              background: "radial-gradient(closest-side, color-mix(in srgb, var(--sfc-tone) 62%, transparent), transparent)",
              filter: "blur(14px)",
              opacity: isEmpty ? 0.5 : 0.95,
              transition: "opacity .6s ease",
            }}
          />

          <div className="sfc-float absolute left-[12%] top-[11%] w-[76%]" style={{ aspectRatio: "400 / 353" }}>
            <div
              className="sfc-tilt absolute inset-0"
              onPointerEnter={() => setHoverFolder(true)}
              onPointerLeave={() => setHoverFolder(false)}
            >
              <div key={shakeKey} className={cn("absolute inset-0", isFull && "sfc-shake")}>
                {/* back wall: a piece of sky */}
                <div
                  aria-hidden
                  className="absolute left-[6%] right-[5%] top-0 h-[80%] overflow-hidden text-background"
                  style={{
                    borderRadius: "9% / 11%",
                    background:
                      "linear-gradient(180deg, color-mix(in srgb, #7fb9ee 64%, currentColor) 0%, color-mix(in srgb, #b9dbf6 62%, currentColor) 70%)",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,.55), inset 0 0 0 1px rgba(255,255,255,.18)",
                  }}
                >
                  <div className="sfc-cloud sfc-drift-b absolute left-0 top-[4%] h-[30%] w-[58%] opacity-90" />
                  <div className="sfc-cloud sfc-drift-c absolute left-0 top-[20%] h-[18%] w-[34%] opacity-60" />
                </div>

                {/* the pile */}
                <div aria-hidden className="absolute bottom-[5%] left-[18%] right-[18%] top-[6%]">
                  {[...spillCats, ...sheetCats].map((cat, n) => {
                    // the two "spill" sheets sit at the very back and fan out when there is no room left
                    const spill = n < spillCats.length;
                    const i = spill ? n : n - spillCats.length;
                    const pose = spill ? SPILL[i] : SHEETS[i];
                    const on = spill ? isFull : ratio > i / SHEETS.length;
                    const focus = hoverCat === cat.id;
                    const dim = hoverCat !== null && !focus;
                    const spread = isFull && !spill ? 1.85 : 1;
                    const transform = on
                      ? `translate(${pose.x}%, ${pose.y - lift - (focus ? 6 : 0)}%) rotate(${pose.r * spread}deg)`
                      : `translate(${pose.x * 0.3}%, 38%) rotate(0deg)`;
                    return (
                      <div
                        key={n}
                        className="sfc-sheet absolute inset-0"
                        style={{
                          transform,
                          opacity: on ? (dim ? 0.5 : 1) : 0,
                          transitionDelay: dragging ? "0ms" : `${(on ? i : SHEETS.length - i) * 38}ms`,
                        }}
                      >
                        <div
                          className="sfc-paper h-full w-full overflow-hidden text-background"
                          style={{
                            borderRadius: "8% / 5.6%",
                            background:
                              "linear-gradient(180deg, color-mix(in srgb, #ffffff 90%, currentColor), color-mix(in srgb, #eef3f8 88%, currentColor))",
                            boxShadow:
                              "0 -1px 0 rgba(255,255,255,.9) inset, 0 0 0 1px rgba(71,105,145,.16), 0 -3px 10px -4px rgba(40,80,130,.28)",
                            animationDelay: `${i * -0.7}s`,
                          }}
                        >
                          <div style={{ height: "5.5%", background: cat.color }} />
                          <div className="mx-[10%] mt-[6%] h-[1.5%] w-[48%] rounded-full bg-slate-400/30" />
                          <div className="mx-[10%] mt-[3.5%] h-[1.5%] w-[30%] rounded-full bg-slate-400/20" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* front flap: frosted glass */}
                <div
                  className="sfc-front absolute inset-x-0 bottom-0 top-[15%]"
                  style={{ ["--sfc-open" as string]: open.toFixed(2) }}
                >
                  <div className="sfc-glass absolute inset-0 text-card" style={{ ["--sfc-mask" as string]: FRONT_MASK }} />
                  <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full overflow-visible text-card" aria-hidden>
                    <defs>
                      <linearGradient id={rimId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#fff" stopOpacity=".95" />
                        <stop offset=".45" stopColor="#fff" stopOpacity=".35" />
                        <stop offset="1" stopColor="#fff" stopOpacity=".7" />
                      </linearGradient>
                      <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#fff" stopOpacity=".5" />
                        <stop offset=".45" stopColor="#fff" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path d={FRONT_PATH} fill={`url(#${sheenId})`} opacity=".7" />
                    <path
                      d={FRONT_PATH}
                      fill="none"
                      strokeWidth="2.2"
                      style={{ stroke: "color-mix(in srgb, var(--sfc-tone) 34%, transparent)" }}
                      transform="translate(0 1.5)"
                    />
                    <path d={FRONT_PATH} fill="none" stroke={`url(#${rimId})`} strokeWidth="2" style={{ opacity: 0.85 }} />
                    <path d="M52 232H348" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M52 252H348" stroke="currentColor" strokeOpacity=".35" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  {emblem !== null && (
                    <div
                      className="absolute left-1/2 top-[46%] w-[21%] -translate-x-1/2 -translate-y-1/2"
                      style={{
                        aspectRatio: "1",
                        color: "color-mix(in srgb, var(--sfc-tone) 52%, transparent)",
                        filter: "drop-shadow(0 1px 0 rgba(255,255,255,.55))",
                        transition: "color .5s ease",
                      }}
                    >
                      {emblem ?? <CloudMark />}
                    </div>
                  )}
                </div>

                {/* out of space */}
                {isFull && (
                  <div
                    className="sfc-badge absolute right-[1%] top-[19%] grid h-7 w-7 place-items-center rounded-full bg-[#ff453a] text-[15px] font-bold text-white shadow-[0_6px_14px_-4px_rgba(255,69,58,.7)]"
                    aria-hidden
                  >
                    !
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* the cloud that wanders in front of the folder */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-[6%] right-[6%] top-[14%] h-[62%]"
            style={{
              WebkitMaskImage: "radial-gradient(closest-side, #000 58%, transparent 100%)",
              maskImage: "radial-gradient(closest-side, #000 58%, transparent 100%)",
            }}
          >
            <div className="sfc-parallax absolute inset-0">
              <div className="sfc-cloud sfc-drift-a absolute left-0 top-[24%] h-[32%] w-[54%] opacity-95" />
            </div>
          </div>

          {/* status */}
          <div className="absolute inset-x-0 bottom-0 flex justify-center">
            {isFull && interactive ? (
              <button
                type="button"
                onClick={() => (onFreeUp ? onFreeUp() : commit(freeUpTo))}
                className="flex h-8 items-center gap-2 rounded-full bg-[#ff453a] pl-3 pr-3.5 text-[12.5px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(255,69,58,.8)] outline-none transition-transform duration-200 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
              >
                <span className="grid h-4 w-4 place-items-center rounded-full bg-white/25 text-[11px] leading-none">!</span>
                {t.full} · {t.freeUp}
              </button>
            ) : (
              <div
                role="status"
                className="flex h-8 items-center gap-2 rounded-full border border-border/70 bg-card pl-3 pr-3.5 text-[12.5px] font-medium text-muted-foreground shadow-[0_6px_14px_-10px_rgba(15,23,42,.35)]"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: status.color, transition: "background .4s ease" }}
                />
                <span className="text-foreground">{status.label}</span>
                {!isFull && (
                  <span className="tabular-nums">
                    {size(freeSpace)} {unit} {t.free}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* numbers */}
        <div className="mt-5 flex items-baseline gap-2 whitespace-nowrap min-[400px]:gap-3">
          <h3 className="text-[20px] font-medium leading-none tracking-[-0.01em] min-[400px]:text-[22px]">{t.title}</h3>
          <span className="text-[16px] leading-none tabular-nums text-muted-foreground min-[400px]:text-[18px]">
            {Math.round(smoothUsed * filesPerUnit)} {t.files}
          </span>
          <span
            className={cn(
              "ml-auto text-[16px] leading-none tabular-nums transition-colors duration-300 min-[400px]:text-[18px]",
              hovered ? "text-foreground" : "text-muted-foreground",
            )}
            style={isFull && !hovered ? { color: "#ff453a" } : undefined}
          >
            {hovered ? size((Math.max(0, hovered.share) / shareTotal) * smoothUsed) : size(smoothUsed)} {unit}
          </span>
        </div>

        {/* draggable bar */}
        <div
          ref={bar}
          role="slider"
          tabIndex={interactive ? 0 : -1}
          aria-label={t.slider}
          aria-valuemin={0}
          aria-valuemax={capacity}
          aria-valuenow={Math.round(used * 100) / 100}
          aria-valuetext={`${size(used)} ${unit}, ${status.label}`}
          aria-disabled={!interactive}
          onPointerDown={onBarDown}
          onPointerMove={onBarMove}
          onPointerUp={onBarUp}
          onPointerCancel={onBarUp}
          onKeyDown={onBarKey}
          className={cn(
            "sfc-bar group relative mt-2 h-8 touch-none rounded-full outline-none",
            interactive && "cursor-ew-resize",
            dragging && "sfc-drag",
          )}
        >
          <div className="absolute inset-x-0 top-1/2 h-[7px] -translate-y-1/2 overflow-hidden rounded-full bg-muted transition-[height] duration-200 group-hover:h-[9px] group-focus-visible:h-[9px]">
            <div className="sfc-fill flex h-full" style={{ width: `${ratio * 100}%` }}>
              {categories.map((cat) => (
                <span
                  key={cat.id}
                  className="h-full min-w-0 transition-opacity duration-300"
                  style={{
                    flexGrow: Math.max(0, cat.share),
                    flexBasis: 0,
                    background: cat.color,
                    opacity: hoverCat && hoverCat !== cat.id ? 0.28 : 1,
                  }}
                />
              ))}
            </div>
          </div>
          {interactive && (
            <span
              aria-hidden
              className={cn(
                "sfc-thumb pointer-events-none absolute top-1/2 h-[20px] w-[20px] rounded-full border border-black/[0.06] bg-white shadow-[0_2px_8px_rgba(15,23,42,.28)] group-focus-visible:ring-2 group-focus-visible:ring-ring",
                seen && "sfc-nudge",
              )}
              style={{ left: `${ratio * 100}%`, transform: "translate(-50%, -50%) scale(.72)" }}
            />
          )}
        </div>

        {/* legend */}
        <div
          className="mt-1 grid justify-between gap-y-2.5 transition-opacity duration-500"
          style={{ gridTemplateColumns: "repeat(3, auto)", opacity: isEmpty ? 0.5 : 1 }}
          onPointerLeave={() => setHoverCat(null)}
        >
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onPointerEnter={() => setHoverCat(cat.id)}
              onFocus={() => setHoverCat(cat.id)}
              onBlur={() => setHoverCat(null)}
              className={cn(
                "flex min-w-0 items-center gap-1.5 rounded-md text-left text-[13.5px] leading-6 outline-none min-[400px]:gap-2 min-[400px]:text-[15.5px] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring",
                hoverCat === cat.id ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <FileGlyph color={cat.color} />
              <span className="truncate">{cat.label}</span>
            </button>
          ))}
        </div>

        <div className="my-6 h-px bg-border" />

        {/* access */}
        <h3 className="text-[20px] font-medium leading-none tracking-[-0.01em] min-[400px]:text-[22px]">{t.access}</h3>
        <div className="mt-5 flex flex-wrap items-center gap-y-3">
          <div className="group/owner relative">
            <Avatar member={owner} size={38} />
            <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-foreground px-2 py-0.5 text-[11px] font-medium text-background opacity-0 transition-opacity duration-200 group-hover/owner:opacity-100">
              {owner.name} · {t.owner}
            </span>
          </div>
          <span className="mx-2.5 h-7 w-px bg-border" />
          <div className="group/stack flex items-center">
            {visible.map((member, i) => (
              <div
                key={member.id}
                className={cn(
                  "group/one relative transition-[margin] duration-300 ease-out",
                  i > 0 && "-ml-3 group-hover/stack:-ml-1",
                )}
                style={{ zIndex: i }}
              >
                <Avatar member={member} size={38} className="ring-[2.5px] ring-card" />
                <span className="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-foreground px-2 py-0.5 text-[11px] font-medium text-background opacity-0 transition-opacity duration-200 group-hover/one:opacity-100">
                  {member.name}
                </span>
              </div>
            ))}
            {extra > 0 && (
              <span
                className="-ml-3 grid h-[38px] w-[38px] place-items-center rounded-full border border-border bg-card text-[13px] font-medium tabular-nums text-muted-foreground ring-[2.5px] ring-card transition-[margin] duration-300 ease-out group-hover/stack:-ml-1"
                style={{ zIndex: visible.length }}
              >
                +{extra}
              </span>
            )}
          </div>
          <button
            type="button"
            aria-expanded={editing}
            onClick={() => setEditing((v) => !v)}
            className="ml-auto h-11 shrink-0 rounded-full border border-border/80 bg-card px-5 text-[15px] font-medium shadow-[0_8px_18px_-8px_rgba(15,23,42,.22),0_1px_2px_rgba(15,23,42,.06)] outline-none transition-transform duration-200 hover:-translate-y-px focus-visible:ring-2 focus-visible:ring-ring active:translate-y-0 active:scale-[.97]"
          >
            {editing ? t.done : t.edit}
          </button>
        </div>

        {/* access editor */}
        <div
          className="grid"
          aria-hidden={!editing}
          style={{
            gridTemplateRows: editing ? "1fr" : "0fr",
            opacity: editing ? 1 : 0,
            visibility: editing ? "visible" : "hidden",
            transition: `grid-template-rows .5s cubic-bezier(.2,.8,.2,1), opacity .4s ease, visibility 0s linear ${editing ? "0s" : ".5s"}`,
          }}
        >
          <div className="overflow-hidden">
            <ul className="sfc-scroll mt-5 max-h-[216px] space-y-1 overflow-y-auto pr-1">
              <li className="flex items-center gap-3 py-1">
                <Avatar member={owner} size={34} />
                <span className="min-w-0 flex-1 truncate text-[15px]">{owner.name}</span>
                <span className="text-[13px] text-muted-foreground">{t.owner}</span>
              </li>
              {people.map((member) => (
                <li key={member.id} className="flex items-center gap-3 py-1">
                  <Avatar member={member} size={34} />
                  <span className="min-w-0 flex-1 truncate text-[15px]">{member.name}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updatePeople(
                        people.map((p) =>
                          p.id === member.id ? { ...p, role: p.role === "editor" ? "viewer" : "editor" } : p,
                        ),
                      )
                    }
                    className="rounded-full bg-muted px-2.5 py-1 text-[12.5px] font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {member.role === "editor" ? t.editor : t.viewer}
                  </button>
                  <button
                    type="button"
                    aria-label={`${t.remove} ${member.name}`}
                    onClick={() => updatePeople(people.filter((p) => p.id !== member.id))}
                    className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
                      <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
            <form
              className="mt-3 flex items-center gap-2 p-px"
              onSubmit={(e) => {
                e.preventDefault();
                invite();
              }}
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t.invitePlaceholder}
                aria-label={t.invitePlaceholder}
                className="h-10 min-w-0 flex-1 rounded-full border border-border bg-transparent px-4 text-[14px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="h-10 rounded-full bg-foreground px-4 text-[14px] font-medium text-background outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
              >
                {t.invite}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StorageFolderCard;
