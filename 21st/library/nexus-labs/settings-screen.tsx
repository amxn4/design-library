"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useIsPresent, useReducedMotion } from "framer-motion";
import { AtSign, Bell, CalendarDays, Camera, Check, ChevronDown, Clock, Contrast, Globe, IdCard, Languages, Mail, Milestone, Receipt, RotateCcw, Settings as Gear, SunMoon, UserRound, type LucideIcon } from "lucide-react";

export type SettingsScreenTheme = "auto" | "light" | "dark";

/** Written out in full so Tailwind sees every class. */
const THEME: Record<SettingsScreenTheme, string> = {
  light: "[--st-card:#ffffff] [--st-text:#18181b] [--st-sub:#5f5f66] [--st-line:#ebebed] [--st-well:#f4f4f5] [--st-track:#e9e9ec] [--st-ring:#b4b4bb] [--st-pill:#ffffff] [--st-lift:0_0_0_1px_rgba(0,0,0,.08),0_1px_1px_rgba(0,0,0,.05),0_3px_4px_-1px_rgba(0,0,0,.05),0_8px_10px_-4px_rgba(0,0,0,.06)] [--st-edge:0_0_0_1px_rgba(0,0,0,.08),0_1px_2px_rgba(0,0,0,.05),0_10px_24px_-6px_rgba(0,0,0,.07),0_30px_60px_-20px_rgba(0,0,0,.12)] [--st-key:linear-gradient(180deg,#3b3b41,#27272b)] [--st-keyink:#ffffff] [--st-press:inset_0_1px_1px_rgba(255,255,255,.26),0_1px_1px_rgba(10,4,20,.16),0_3px_4px_-1px_rgba(10,4,20,.12),0_8px_10px_-4px_rgba(10,4,20,.14)] [--st-desk:#ededee] [--st-paper:#fefefd] [--st-ink:#1b1b1e] [--st-inksub:#65656b] [--st-pen:#1f4fc4] [--st-leaf:0_0_0_1px_rgba(0,0,0,.08),0_1px_2px_rgba(0,0,0,.07),0_5px_8px_-4px_rgba(0,0,0,.12)] [--st-bad:#b3261e] [--st-flying:0_0_0_.5px_rgba(0,0,0,.1),0_3px_6px_rgba(0,0,0,.1),0_16px_28px_-8px_rgba(0,0,0,.22)]",
  dark: "[--st-card:#1d1d1f] [--st-text:#f4f4f5] [--st-sub:#a6a6ad] [--st-line:rgba(255,255,255,.09)] [--st-well:#2a2a2c] [--st-track:#343437] [--st-ring:#6a6a71] [--st-pill:#323235] [--st-lift:inset_0_1px_0_rgba(255,255,255,.09),0_0_0_1px_rgba(255,255,255,.1),0_3px_6px_rgba(0,0,0,.25)] [--st-edge:0_0_0_1px_rgba(255,255,255,.1),0_24px_48px_-12px_rgba(0,0,0,.5)] [--st-key:linear-gradient(180deg,#ffffff,#dcdce0)] [--st-keyink:#18181b] [--st-press:inset_0_1px_0_#ffffff,0_3px_6px_rgba(0,0,0,.35)] [--st-desk:#141415] [--st-paper:#2b2b2c] [--st-ink:#f1f1ef] [--st-inksub:#a9a9aa] [--st-pen:#8fb4ff] [--st-leaf:inset_0_1px_0_rgba(255,255,255,.07),0_0_0_1px_rgba(255,255,255,.09),0_4px_8px_rgba(0,0,0,.3)] [--st-bad:#ff8a80] [--st-flying:inset_0_1px_0_rgba(255,255,255,.09),0_0_0_.5px_rgba(255,255,255,.14),0_16px_32px_-6px_rgba(0,0,0,.75)]",
  auto: "[--st-card:#ffffff] [--st-text:#18181b] [--st-sub:#5f5f66] [--st-line:#ebebed] [--st-well:#f4f4f5] [--st-track:#e9e9ec] [--st-ring:#b4b4bb] [--st-pill:#ffffff] [--st-lift:0_0_0_1px_rgba(0,0,0,.08),0_1px_1px_rgba(0,0,0,.05),0_3px_4px_-1px_rgba(0,0,0,.05),0_8px_10px_-4px_rgba(0,0,0,.06)] [--st-edge:0_0_0_1px_rgba(0,0,0,.08),0_1px_2px_rgba(0,0,0,.05),0_10px_24px_-6px_rgba(0,0,0,.07),0_30px_60px_-20px_rgba(0,0,0,.12)] [--st-key:linear-gradient(180deg,#3b3b41,#27272b)] [--st-keyink:#ffffff] [--st-press:inset_0_1px_1px_rgba(255,255,255,.26),0_1px_1px_rgba(10,4,20,.16),0_3px_4px_-1px_rgba(10,4,20,.12),0_8px_10px_-4px_rgba(10,4,20,.14)] [--st-desk:#ededee] [--st-paper:#fefefd] [--st-ink:#1b1b1e] [--st-inksub:#65656b] [--st-pen:#1f4fc4] [--st-leaf:0_0_0_1px_rgba(0,0,0,.08),0_1px_2px_rgba(0,0,0,.07),0_5px_8px_-4px_rgba(0,0,0,.12)] [--st-bad:#b3261e] [--st-flying:0_0_0_.5px_rgba(0,0,0,.1),0_3px_6px_rgba(0,0,0,.1),0_16px_28px_-8px_rgba(0,0,0,.22)] dark:[--st-card:#1d1d1f] dark:[--st-text:#f4f4f5] dark:[--st-sub:#a6a6ad] dark:[--st-line:rgba(255,255,255,.09)] dark:[--st-well:#2a2a2c] dark:[--st-track:#343437] dark:[--st-ring:#6a6a71] dark:[--st-pill:#323235] dark:[--st-lift:inset_0_1px_0_rgba(255,255,255,.09),0_0_0_1px_rgba(255,255,255,.1),0_3px_6px_rgba(0,0,0,.25)] dark:[--st-edge:0_0_0_1px_rgba(255,255,255,.1),0_24px_48px_-12px_rgba(0,0,0,.5)] dark:[--st-key:linear-gradient(180deg,#ffffff,#dcdce0)] dark:[--st-keyink:#18181b] dark:[--st-press:inset_0_1px_0_#ffffff,0_3px_6px_rgba(0,0,0,.35)] dark:[--st-desk:#141415] dark:[--st-paper:#2b2b2c] dark:[--st-ink:#f1f1ef] dark:[--st-inksub:#a9a9aa] dark:[--st-pen:#8fb4ff] dark:[--st-leaf:inset_0_1px_0_rgba(255,255,255,.07),0_0_0_1px_rgba(255,255,255,.09),0_4px_8px_rgba(0,0,0,.3)] dark:[--st-bad:#ff8a80] dark:[--st-flying:inset_0_1px_0_rgba(255,255,255,.09),0_0_0_.5px_rgba(255,255,255,.14),0_16px_32px_-6px_rgba(0,0,0,.75)]",
};

export type SettingsChoice = { id: string; name: string };
export type SettingsNotice = { id: string; name: string; about?: string; icon?: ReactNode };
export type SettingsValues = {
  name: string;
  email: string;
  /** A picture's address. Null shows the initials. */
  photo: string | null;
  /** An IANA zone, such as "Europe/Lisbon". */
  timeZone: string;
  /** A language tag, such as "fr". Times on the screen are written in it. */
  language: string;
  /** On or off, by the id of each notice. */
  notify: Record<string, boolean>;
  look: "light" | "dark" | "system";
};
/** One thing that is different from what was saved. */
export type SettingsChange = { field: string; label: string; from: string; to: string };
export interface SettingsScreenProps {
  title?: string;
  /** What is saved now. Giving new values starts again from them. */
  values?: SettingsValues;
  timeZones?: SettingsChoice[];
  languages?: SettingsChoice[];
  notices?: SettingsNotice[];
  /** Every change, and every change put back, before it is saved. */
  onChange?: (values: SettingsValues) => void;
  /** Return a promise to show saving. If it fails, the changes stay. */
  onSave?: (values: SettingsValues, changes: SettingsChange[]) => void | Promise<unknown>;
  /** Upload the picture and give back its address. Without it the picture is only shown here. */
  onPhoto?: (file: File) => string | Promise<string>;
  theme?: SettingsScreenTheme;
  /** Changes a few things and saves them by itself until someone touches it. */
  autoplay?: boolean;
  className?: string;
}

/** A small line icon beside a label. */
const mark = (I: LucideIcon) => <I aria-hidden className="size-4 shrink-0" strokeWidth={1.8} />;

// ---- the sample: the owner of a small architecture studio ----
const VALUES: SettingsValues = {
  name: "Ines Moreau",
  email: "ines@northlight.studio",
  photo: null,
  timeZone: "America/Los_Angeles",
  language: "en-US",
  notify: { mentions: true, stage: true, invoices: true, weekly: false },
  look: "system",
};
const ZONES: SettingsChoice[] = [
  ["America/Los_Angeles", "Seattle"], ["America/Denver", "Denver"], ["America/Chicago", "Chicago"], ["America/New_York", "New York"],
  ["Europe/London", "London"], ["Europe/Lisbon", "Lisbon"], ["Europe/Berlin", "Berlin"], ["Asia/Kolkata", "Mumbai"],
  ["Asia/Singapore", "Singapore"], ["Asia/Tokyo", "Tokyo"], ["Australia/Sydney", "Sydney"],
].map(([id, name]) => ({ id, name }));
const LANGUAGES: SettingsChoice[] = [
  ["en-US", "English (US)"], ["en-GB", "English (UK)"], ["es", "Español"], ["fr", "Français"], ["de", "Deutsch"],
  ["pt-BR", "Português (Brasil)"], ["ja", "日本語"], ["hi", "हिन्दी"],
].map(([id, name]) => ({ id, name }));
const NOTICES: SettingsNotice[] = [
  { id: "mentions", name: "Replies and mentions", about: "When someone answers you or names you in a comment.", icon: mark(AtSign) },
  { id: "stage", name: "Stage changes", about: "When a project you lead moves to its next stage.", icon: mark(Milestone) },
  { id: "invoices", name: "Invoices", about: "When a client pays, or a payment is late.", icon: mark(Receipt) },
  { id: "weekly", name: "Monday summary", about: "What moved last week, every Monday at 8.", icon: mark(CalendarDays) },
];
const LOOKS: { id: SettingsValues["look"]; name: string }[] = [
  { id: "light", name: "Light" },
  { id: "dark", name: "Dark" },
  { id: "system", name: "Match system" },
];
const PARTS = [
  { id: "profile", name: "Profile", about: "How the studio sees you.", icon: UserRound },
  { id: "time", name: "Time and language", about: "Dates and times everywhere are shown this way.", icon: Globe },
  { id: "notifications", name: "Notifications", about: "Sent to your email. Turn off what you don't read.", icon: Bell },
  { id: "appearance", name: "Appearance", about: "Only on this device.", icon: SunMoon },
] as const;
type Part = (typeof PARTS)[number]["id"];
const partOf = (k: string): Part => (k === "timeZone" || k === "language" ? "time" : k === "look" ? "appearance" : k.startsWith("notify.") ? "notifications" : "profile");

const SPRING = { type: "spring" as const, stiffness: 300, damping: 30 };
const QUICK = { type: "spring" as const, stiffness: 520, damping: 40 };
const H = 52;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const get = (v: SettingsValues, k: string): string | boolean | null => (k.startsWith("notify.") ? !!v.notify[k.slice(7)] : (v[k as keyof SettingsValues] as string | null));
const put = (v: SettingsValues, k: string, x: string | boolean | null): SettingsValues => (k.startsWith("notify.") ? { ...v, notify: { ...v.notify, [k.slice(7)]: !!x } } : { ...v, [k]: x });
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => [...w][0]?.toUpperCase()).join("") || "?";
/** Each slip lies at its own small angle, the same every time. */
const tilt = (k: string) => (([...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 7) - 3) * 0.55;

function Face({ photo, name, size }: { photo: string | null; name: string; size: number }) {
  return (
    <span aria-hidden className="relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--st-well)] font-semibold tracking-[-.02em] text-[var(--st-sub)] [box-shadow:inset_0_0_0_1px_var(--st-line)]" style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {photo ? <img src={photo} alt="" className="absolute inset-0 size-full object-cover" /> : initials(name)}
    </span>
  );
}

type Face_ = { label: string; from: string; to: string; photos?: [string | null, string | null]; name: string };
/** A slip of paper: what it was, struck out, and what it is now, in pen. */
function SlipFace({ f, width }: { f: Face_; width: number }) {
  return (
    <span className="flex h-[52px] flex-col justify-center rounded-[5px] bg-[var(--st-paper)] pl-3.5 pr-3 text-left [box-shadow:var(--st-leaf)]" style={{ width }}>
      <span className="truncate text-[11.5px] font-medium leading-4 text-[var(--st-inksub)]">{f.label}</span>
      {f.photos ? (
        <span className="mt-0.5 flex items-center gap-1.5">
          <span className="opacity-45"><Face photo={f.photos[0]} name={f.name} size={20} /></span>
          <span aria-hidden className="text-[12px] text-[var(--st-inksub)]">›</span>
          <span className="rounded-full [box-shadow:0_0_0_1.5px_var(--st-pen)]"><Face photo={f.photos[1]} name={f.name} size={20} /></span>
        </span>
      ) : (
        <span className="mt-0.5 flex min-w-0 items-baseline gap-1.5 text-[13.5px] leading-[18px]">
          <s className="min-w-0 shrink truncate text-[var(--st-inksub)] decoration-[var(--st-inksub)]">{f.from}</s>
          <span className="min-w-0 shrink-[.5] truncate font-medium text-[var(--st-pen)] [font-feature-settings:'ss01']">{f.to}</span>
        </span>
      )}
    </span>
  );
}

function Switch({ on, label, onFlip }: { on: boolean; label: string; onFlip: (on: boolean, el: HTMLElement) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={(e) => onFlip(!on, e.currentTarget)}
      className={`relative h-[26px] w-[44px] shrink-0 rounded-full transition-colors duration-200 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--st-text)] ${on ? "bg-[var(--st-text)]" : "bg-[var(--st-track)]"}`}
    >
      <span aria-hidden className={`absolute left-[3px] top-[3px] size-5 rounded-full transition-[transform,background-color] duration-200 ease-[cubic-bezier(.3,1.4,.5,1)] ${on ? "translate-x-[18px] bg-[var(--st-keyink)]" : "bg-[var(--st-pill)] [box-shadow:var(--st-lift)]"}`} />
    </button>
  );
}

/** The screen itself, very small, in each of the three looks. */
function Mini({ look }: { look: SettingsValues["look"] }) {
  const day = { bg: "#ececee", card: "#ffffff", line: "#dedee2", ink: "#3a3a40", slip: "#ffffff", side: "#f6f6f7" };
  const night = { bg: "#141415", card: "#232325", line: "#3a3a3d", ink: "#d3d3d8", slip: "#3a3a3c", side: "#1c1c1e" };
  const draw = (c: typeof day, clip?: string) => (
    <g clipPath={clip}>
      <rect width="120" height="76" fill={c.bg} />
      <rect x="10" y="9" width="110" height="67" rx="5" fill={c.card} />
      <rect x="10" y="9" width="30" height="67" rx="5" fill={c.side} />
      <rect x="16" y="17" width="16" height="3" rx="1.5" fill={c.ink} />
      {[25, 31, 37].map((y) => <rect key={y} x="16" y={y} width="12" height="2" rx="1" fill={c.line} />)}
      <circle cx="53" cy="22" r="5" fill={c.line} />
      <rect x="62" y="19" width="28" height="3" rx="1.5" fill={c.ink} />
      {[34, 42].map((y) => <rect key={y} x="48" y={y} width="62" height="5" rx="2.5" fill={c.line} />)}
      <rect x="10" y="60" width="110" height="16" fill={c.bg} />
      <rect x="16" y="64" width="20" height="9" rx="1.5" fill={c.slip} transform="rotate(-3 26 68)" />
      <rect x="30" y="64" width="20" height="9" rx="1.5" fill={c.slip} transform="rotate(2 40 68)" />
    </g>
  );
  const id = useId();
  return (
    <svg viewBox="0 0 120 76" className="block h-auto w-full" aria-hidden>
      <defs><clipPath id={`${id}h`}><path d="M0 0H120L0 76Z" /></clipPath></defs>
      {draw(look === "dark" ? night : day)}
      {look === "system" ? draw(night, `url(#${id}h)`) : null}
    </svg>
  );
}

/** A line of the form, with a quick wash of pen when a slip comes home to it. */
function Row({ icon, label, about, children, flash, still, tall = false }: { icon?: ReactNode; label: string; about?: ReactNode; children: ReactNode; flash: number; still: boolean; tall?: boolean }) {
  return (
    <div className={`relative grid gap-x-8 gap-y-2.5 border-t border-[var(--st-line)] py-5 first:border-t-0 @min-[600px]:grid-cols-[200px_1fr] ${tall ? "" : "@min-[600px]:items-center"}`}>
      {flash ? <motion.span key={flash} aria-hidden className="pointer-events-none absolute -inset-x-3 inset-y-1 rounded-[14px] bg-[var(--st-pen)]" initial={{ opacity: still ? 0 : 0.1 }} animate={{ opacity: 0 }} transition={{ duration: 1.1, delay: still ? 0 : 0.4, ease: "easeOut" }} /> : null}
      <div className="relative min-w-0">
        <p className="flex items-center gap-2 text-[14.5px] font-medium leading-5">{icon ? <span className="text-[var(--st-sub)]">{icon}</span> : null}{label}</p>
        {about ? <p className={`mt-0.5 text-[13px] leading-[18px] text-[var(--st-sub)] ${icon ? "pl-6" : ""}`}>{about}</p> : null}
      </div>
      <div className="relative min-w-0">{children}</div>
    </div>
  );
}

/** A slip in the tray. On its way out it can no longer be pressed. */
function Slip({ k, f, x, rotate, y, z, width, still, gone, hidden, folding, onPress }: { k: string; f: Face_; x: number; rotate: number; y: number; z: number; width: number; still: boolean; gone: boolean; hidden: boolean; folding: boolean; onPress: (el: HTMLElement) => void }) {
  const present = useIsPresent();
  return (
    <motion.div
      className="group/s absolute left-0 top-1 hover:!z-50 has-[:focus-visible]:!z-50"
      style={{ zIndex: z, pointerEvents: present ? undefined : "none" }}
      initial={still ? false : { x, opacity: 0 }}
      animate={{ x, rotate, y, opacity: hidden ? 0 : 1, transition: still ? { duration: 0 } : { ...SPRING, opacity: { duration: hidden ? 0 : 0.08 } } }}
      exit={gone ? { scaleY: 0.12, opacity: [1, 1, 0], transition: { duration: still ? 0 : 0.2, ease: [0.55, 0, 0.8, 0.3] } } : { opacity: 0, y: 14, transition: { duration: still ? 0 : 0.16 } }}
      transition={still ? { duration: 0 } : SPRING}
    >
      <button type="button" data-slip={k} disabled={folding || !present} onClick={(e) => onPress(e.currentTarget)} aria-label={`Put back ${f.label}. It was ${f.from}, now ${f.to}.`} title={`Put back ${f.label}`} className="relative block rounded-[5px] outline-none transition-transform duration-200 ease-[cubic-bezier(.3,1.3,.5,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--st-text)] group-hover/s:-translate-y-1.5">
        <SlipFace f={f} width={width} />
        <span aria-hidden className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-[var(--st-paper)] text-[var(--st-pen)] opacity-0 transition-opacity group-hover/s:opacity-100"><RotateCcw className="size-3" strokeWidth={2.4} /></span>
      </button>
    </motion.div>
  );
}

type Ghost = { id: number; key: string; f: Face_; from: { x: number; y: number }; to: { x: number; y: number }; back: boolean };

/**
 * Settings where nothing is lost by accident. Every change drops a slip of paper into the tray at the bottom, with what it was and what it
 * is now. Press a slip and only that one goes back. Save folds them all into a single tick.
 */
export function SettingsScreen({ title = "Settings", values: given = VALUES, timeZones = ZONES, languages = LANGUAGES, notices = NOTICES, onChange, onSave, onPhoto, theme = "auto", autoplay = false, className = "" }: SettingsScreenProps) {
  const still = !!useReducedMotion();
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pile = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const visible = useInView(root, { amount: 0.4 });
  const [touched, setTouched] = useState(false);
  const demo = autoplay && !touched;

  const [saved, setSaved] = useState(given);
  const [draft, setDraft] = useState(given);
  /** What is different, in the order it first changed. */
  const [order, setOrder] = useState<string[]>([]);
  const [was, setWas] = useState(given);
  if (was !== given) { setWas(given); setSaved(given); setDraft(given); setOrder([]); }
  const [typing, setTyping] = useState<{ name?: string; email?: string }>({});
  const [wrong, setWrong] = useState<{ name?: string; email?: string; photo?: string }>({});
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const [saving, setSaving] = useState<"folding" | "failed" | null>(null);
  const [tick, setTick] = useState<{ n: number; at: number } | null>(null);
  const [landed, setLanded] = useState<{ key: string; n: number } | null>(null);
  const [here, setHere] = useState<Part>("profile");
  const [said, setSaid] = useState("");
  const [now, setNow] = useState<number | null>(null);

  // ---- sizes ----
  const [width, setWidth] = useState(1040);
  const [room, setRoom] = useState(600);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => { setWidth(root.current?.offsetWidth ?? 1040); setRoom(pile.current?.offsetWidth ?? 600); });
    if (root.current) ro.observe(root.current);
    if (pile.current) ro.observe(pile.current);
    return () => ro.disconnect();
  }, []);
  const small = width < 620;
  const side = width >= 760;
  const W = small ? 136 : 176;
  /** Slips lie side by side while there is room, then overlap like a hand of cards. */
  const step = (n: number) => (n <= 1 ? 0 : Math.max(0, Math.min(W + 8, (room - W) / (n - 1))));

  // ---- the clock in the chosen place ----
  useEffect(() => {
    const t0 = setTimeout(() => setNow(Date.now()), 0);
    const t = setInterval(() => setNow(Date.now()), 20000);
    return () => { clearTimeout(t0); clearInterval(t); };
  }, []);
  const time = (zone: string, lang: string) => {
    if (now === null) return "";
    try { return new Intl.DateTimeFormat(lang, { timeZone: zone, weekday: "short", hour: "numeric", minute: "2-digit" }).format(now); } catch { return ""; }
  };
  const offset = (zone: string) => {
    if (now === null) return "";
    try { return new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "shortOffset" }).formatToParts(now).find((p) => p.type === "timeZoneName")?.value ?? ""; } catch { return ""; }
  };

  // ---- saying a value ----
  const labelOf = useCallback((k: string) => (k === "photo" ? "Photo" : k === "name" ? "Name" : k === "email" ? "Email" : k === "timeZone" ? "Time zone" : k === "language" ? "Language" : k === "look" ? "Theme" : notices.find((n) => `notify.${n.id}` === k)?.name ?? k), [notices]);
  const say = useCallback((k: string, v: SettingsValues): string => {
    const x = get(v, k);
    if (k === "photo") return x ? "Photo" : "Initials";
    if (k === "timeZone") return timeZones.find((z) => z.id === x)?.name ?? String(x);
    if (k === "language") return languages.find((z) => z.id === x)?.name ?? String(x);
    if (k === "look") return LOOKS.find((z) => z.id === x)?.name ?? String(x);
    if (typeof x === "boolean") return x ? "On" : "Off";
    return String(x ?? "");
  }, [timeZones, languages]);
  const faceOf = (k: string, d = draft): Face_ => ({ label: labelOf(k), from: say(k, saved), to: say(k, d), photos: k === "photo" ? [saved.photo, d.photo] : undefined, name: d.name });

  // ---- where things are, measured from the card ----
  const spot = (el: Element | null | undefined) => {
    const box = root.current?.getBoundingClientRect();
    const r = el?.getBoundingClientRect();
    return box && r ? { x: r.left - box.left + r.width / 2 - W / 2, y: r.top - box.top + r.height / 2 - H / 2, r } : null;
  };
  const slot = (i: number, n: number) => {
    const box = root.current?.getBoundingClientRect();
    const p = pile.current?.getBoundingClientRect();
    return box && p ? { x: p.left - box.left + i * step(n), y: p.top - box.top + (p.height - H) / 2 } : null;
  };
  const seen = (el: Element | null | undefined) => {
    const a = el?.getBoundingClientRect();
    const b = panel.current?.getBoundingClientRect();
    return !!a && !!b && a.height > 0 && a.top >= b.top - 4 && a.bottom <= b.bottom + 4;
  };
  const field = (k: string) => root.current?.querySelector(`[data-field="${k}"]`);
  const fly = (g: Omit<Ghost, "id">) => { if (!still) setGhosts((all) => [...all.filter((x) => x.key !== g.key), { ...g, id: Math.random() }]); };

  // ---- changing things ----
  const told = (v: SettingsValues) => { if (!demo) onChange?.(v); };
  /** Works on what it is given, so that several can be put together before anything is drawn. */
  const apply = (d: SettingsValues, o: string[], k: string, x: string | boolean | null): [SettingsValues, string[]] => {
    const next = put(d, k, x);
    const back = get(next, k) === get(saved, k);
    return [next, back ? o.filter((y) => y !== k) : o.includes(k) ? o : [...o, k]];
  };
  const set = (k: string, x: string | boolean | null, from?: Element | null) => {
    if (get(draft, k) === x) return;
    const [d, o] = apply(draft, order, k, x);
    setDraft(d);
    setOrder(o);
    setTick(null);
    if (saving === "failed") setSaving(null);
    const fresh = o.includes(k) && !order.includes(k);
    if (fresh) {
      const a = spot(from ?? field(k));
      const b = slot(o.length - 1, o.length);
      if (a && b) fly({ key: k, f: faceOf(k, d), from: a, to: b, back: false });
    }
    setSaid(o.includes(k) ? `${labelOf(k)}: ${say(k, d)}. ${o.length} not saved.` : `${labelOf(k)} is back to ${say(k, d)}.`);
    told(d);
  };
  /** A slip pressed: it goes home, to its field if that can be seen, or else to its place in the index. */
  const putBack = (k: string, from?: Element | null) => {
    if (!order.includes(k) || saving === "folding") return;
    const f = faceOf(k);
    const a = spot(from) ?? slot(order.indexOf(k), order.length);
    const there = seen(field(k)) ? field(k) : root.current?.querySelector(`[data-index="${partOf(k)}"]`);
    const b = spot(there);
    if (a && b) fly({ key: k, f, from: { x: a.x, y: a.y }, to: { x: b.x, y: b.y }, back: true });
    const [d, o] = apply(draft, order, k, get(saved, k));
    setDraft(d);
    setOrder(o);
    if (k === "name" || k === "email") setTyping((t) => ({ ...t, [k]: undefined }));
    setLanded((l) => ({ key: k, n: (l?.n ?? 0) + 1 }));
    setSaid(`${labelOf(k)} is back to ${say(k, d)}.`);
    told(d);
    if (from) setTimeout(() => (root.current?.querySelector<HTMLElement>(`[data-slip]:not([data-slip="${k}"]):not(:disabled)`) ?? root.current?.querySelector<HTMLElement>(`[data-field="${k}"]:is(input,select), [data-field="${k}"] :is(button,input):not([type=file])`))?.focus({ preventScroll: true }), 0);
  };
  const discard = () => {
    setDraft(saved);
    setOrder([]);
    setTyping({});
    setWrong({});
    setSaving(null);
    setSaid("Every change put back.");
    told(saved);
  };

  // ---- typing ----
  const check = (k: "name" | "email", x: string) => (k === "name" ? (x ? "" : "Your name can't be empty.") : EMAIL.test(x) ? "" : "Enter an email like name@studio.com.");
  /** What is still being typed counts as soon as it is let go of, or saved. */
  const settle = (d = draft, o = order): [SettingsValues, string[], boolean] => {
    let ok = true;
    for (const k of ["name", "email"] as const) {
      const x = typing[k]?.trim();
      if (x === undefined) continue;
      const bad = check(k, x);
      setWrong((w) => ({ ...w, [k]: bad || undefined }));
      if (bad) { ok = false; continue; }
      [d, o] = apply(d, o, k, x);
    }
    return [d, o, ok];
  };
  const commit = (k: "name" | "email", el: HTMLElement) => {
    const x = typing[k]?.trim();
    if (x === undefined) return;
    const bad = check(k, x);
    setWrong((w) => ({ ...w, [k]: bad || undefined }));
    if (bad) return;
    setTyping((t) => ({ ...t, [k]: undefined }));
    set(k, x, el);
  };

  // ---- the picture ----
  const pickPhoto = async (f: File | undefined, el: HTMLElement | null) => {
    if (!f) return;
    setWrong((w) => ({ ...w, photo: undefined }));
    try {
      const url = onPhoto ? await onPhoto(f) : URL.createObjectURL(f);
      set("photo", url, el);
    } catch {
      setWrong((w) => ({ ...w, photo: "That picture didn't upload. Try another one." }));
    }
  };

  // ---- saving ----
  const save = async () => {
    if (saving === "folding") return;
    const [d, o, ok] = settle();
    if (!ok) { setSaid("Something needs fixing before it can be saved."); return; }
    if (!o.length) return;
    setTyping({});
    setDraft(d);
    setOrder(o);
    const changes = o.map((k) => ({ field: k, label: labelOf(k), from: say(k, saved), to: say(k, d) }));
    setSaving("folding");
    try {
      await Promise.all([new Promise((r) => setTimeout(r, still ? 0 : 520)), demo ? undefined : onSave?.(d, changes)]);
      setSaved(d);
      setOrder([]);
      setSaving(null);
      setTick((t) => ({ n: changes.length, at: (t?.at ?? 0) + 1 }));
      setSaid(`${changes.length === 1 ? "1 change" : `${changes.length} changes`} saved.`);
    } catch {
      setSaving("failed");
      setSaid("Couldn't save. Your changes are still here.");
    }
  };
  useEffect(() => {
    if (!tick) return;
    const t = setTimeout(() => setTick(null), 2600);
    return () => clearTimeout(t);
  }, [tick]);

  // ---- the index ----
  const goTo = (p: Part, focus = false) => {
    const el = panel.current?.querySelector<HTMLElement>(`[data-part="${p}"]`);
    if (!el || !panel.current) return;
    panel.current.scrollTo({ top: el.offsetTop - 8, behavior: still ? "auto" : "smooth" });
    setHere(p);
    if (focus) el.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
  };
  const follow = () => {
    const box = panel.current;
    if (!box) return;
    const parts = [...box.querySelectorAll<HTMLElement>("[data-part]")];
    const end = box.scrollTop + box.clientHeight >= box.scrollHeight - 4;
    const at = end ? parts.at(-1) : parts.filter((p) => p.offsetTop - 90 <= box.scrollTop).at(-1);
    setHere(((at ?? parts[0])?.dataset.part as Part) ?? "profile");
  };
  /** On a narrow screen the chips scroll sideways, so the one you are in stays in sight. */
  useEffect(() => {
    if (side) return;
    const b = root.current?.querySelector<HTMLElement>(`[data-index="${here}"]`);
    const row = b?.closest<HTMLElement>("[role=list]");
    if (b && row) row.scrollTo({ left: b.parentElement!.offsetLeft - 12, behavior: still ? "auto" : "smooth" });
  }, [here, side, still]);
  const count = (p: Part) => order.filter((k) => partOf(k) === p).length;
  const indexKeys = (e: KeyboardEvent<HTMLElement>) => {
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>("button")];
    const i = all.indexOf(document.activeElement as HTMLElement);
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1 }[e.key];
    if (to !== undefined && i >= 0) { e.preventDefault(); all[(to + all.length) % all.length]?.focus(); }
  };

  // ---- plays by itself ----
  const play = useRef({ set, putBack, save, goTo });
  useEffect(() => { play.current = { set, putBack, save, goTo }; });
  useEffect(() => {
    if (!autoplay || touched || still || !visible) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>((r) => setTimeout(() => r(alive), ms));
    const zone = (timeZones.find((z) => z.id === "Europe/Lisbon") ?? timeZones.find((z) => z.id !== given.timeZone))?.id;
    const [on, off] = [notices.find((n) => !given.notify[n.id]), notices.find((n) => given.notify[n.id])];
    const look = given.look === "dark" ? "light" : "dark";
    void (async () => {
      while (alive) {
        if (!(await wait(1100))) return;
        play.current.goTo("time");
        if (!(await wait(800))) return;
        if (zone) { play.current.set("timeZone", zone); if (!(await wait(1500))) return; }
        play.current.goTo("notifications");
        if (!(await wait(850))) return;
        if (on) { play.current.set(`notify.${on.id}`, true); if (!(await wait(1000))) return; }
        if (off) { play.current.set(`notify.${off.id}`, false); if (!(await wait(1300))) return; }
        play.current.goTo("appearance");
        if (!(await wait(850))) return;
        play.current.set("look", look);
        if (!(await wait(1900))) return;
        if (zone) { play.current.putBack("timeZone", root.current?.querySelector('[data-slip="timeZone"]')); if (!(await wait(1700))) return; }
        void play.current.save();
        if (!(await wait(3300))) return;
        setSaved(given);
        setDraft(given);
        setOrder([]);
        play.current.goTo("profile");
        if (!(await wait(900))) return;
      }
    })();
    return () => { alive = false; };
  }, [autoplay, touched, still, visible, given, timeZones, notices]);
  const touch = () => {
    if (demo) { setSaved(given); setDraft(given); setOrder([]); setGhosts([]); setTick(null); setSaving(null); setTyping({}); }
    setTouched(true);
  };

  const focus = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--st-text)]";
  const pill = `rounded-full bg-[var(--st-pill)] font-medium [box-shadow:var(--st-lift)] transition-transform active:scale-[.97] ${focus}`;
  const box = "h-10 w-full rounded-[12px] bg-[var(--st-well)] px-3.5 text-[15px] outline-none transition-[box-shadow] placeholder:text-[var(--st-sub)] focus-visible:[box-shadow:0_0_0_2px_var(--st-text)] @max-[480px]:text-[16px]";
  const flying = new Set(ghosts.filter((g) => !g.back).map((g) => g.key));

  return (
    <div className={`@container w-full ${THEME[theme]} ${className}`}>
      <section
        ref={root}
        aria-labelledby={`${id}t`}
        onPointerDownCapture={touch}
        onKeyDownCapture={touch}
        onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") { e.preventDefault(); void save(); } }}
        className="relative mx-auto flex h-[762px] w-full max-w-[1040px] flex-col overflow-hidden rounded-[26px] bg-[var(--st-card)] text-left text-[15px] leading-5 tracking-[-.006em] text-[var(--st-text)] [box-shadow:var(--st-edge)]"
      >
        <div className={`flex min-h-0 flex-1 ${side ? "" : "flex-col"}`}>
          {/* ---- the index ---- */}
          <nav aria-label={`${title} sections`} className={side ? "flex w-[236px] shrink-0 flex-col border-r border-[var(--st-line)] px-4 pt-6" : "shrink-0 border-b border-[var(--st-line)] pt-5"}>
            <div className={side ? "px-3" : "px-5"}>
              <h2 id={`${id}t`} className="flex items-center gap-3 text-[22px] font-semibold leading-7 tracking-[-.022em]"><span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-[var(--st-pill)] text-[var(--st-text)] [box-shadow:var(--st-lift)]"><Gear className="size-[17px]" strokeWidth={1.8} /></span>{title}</h2>
              {side ? (
                <div className="mt-4 flex items-center gap-2.5">
                  <Face photo={draft.photo} name={draft.name} size={30} />
                  <div className="min-w-0"><p className="truncate text-[13.5px] font-medium leading-[18px]">{draft.name}</p><p className="truncate text-[12.5px] leading-4 text-[var(--st-sub)]">{draft.email}</p></div>
                </div>
              ) : null}
            </div>
            <div role="list" onKeyDown={indexKeys} className={side ? "mt-6 flex flex-col gap-0.5" : "mt-3 flex gap-1 overflow-x-auto px-3 pb-2.5 [scrollbar-width:none]"}>
              {PARTS.map((p) => {
                const n = count(p.id);
                return (
                  <div role="listitem" key={p.id} className="shrink-0">
                    <button type="button" data-index={p.id} aria-current={here === p.id ? "true" : undefined} onClick={() => goTo(p.id, true)} className={`relative flex items-center gap-2 rounded-[10px] text-left text-[14px] font-medium transition-colors ${side ? "h-9 w-full px-3" : "h-8 whitespace-nowrap px-3"} ${here === p.id ? "text-[var(--st-text)]" : "text-[var(--st-sub)] hover:text-[var(--st-text)]"} ${focus} !outline-offset-0`}>
                      {here === p.id ? <motion.span layoutId={`${id}here`} aria-hidden className="absolute inset-0 rounded-[10px] bg-[var(--st-well)]" transition={still ? { duration: 0 } : QUICK} /> : null}
                      <p.icon aria-hidden className="relative size-4 shrink-0" strokeWidth={1.8} />
                      <span className="relative">{p.name}</span>
                      <AnimatePresence initial={false}>
                        {n ? (
                          <motion.span key="n" initial={still ? false : { scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={QUICK} className={`relative grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[11.5px] font-semibold tabular-nums text-[var(--st-pen)] [box-shadow:inset_0_0_0_1.25px_var(--st-pen)] ${side ? "ml-auto" : ""}`}>
                            <span className="sr-only">, not saved: </span>{n}
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                    </button>
                  </div>
                );
              })}
            </div>
            {side ? <p className="mt-auto px-3 pb-6 text-[12.5px] leading-[18px] text-[var(--st-sub)]">Nothing changes for the studio until you save.</p> : null}
          </nav>

          {/* ---- the form ---- */}
          <div ref={panel} onScroll={follow} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:thin]">
            <div className={`mx-auto max-w-[680px] pb-10 ${small ? "px-5" : "px-10"}`}>
              {PARTS.map((p) => (
                <section key={p.id} data-part={p.id} aria-labelledby={`${id}${p.id}`} className="pt-7">
                  <h3 id={`${id}${p.id}`} tabIndex={-1} className="flex items-center gap-2 text-[17px] font-semibold leading-6 tracking-[-.016em] outline-none"><p.icon aria-hidden className="size-[18px] shrink-0" strokeWidth={1.8} />{p.name}</h3>
                  <p className="pl-[26px] text-[13.5px] text-[var(--st-sub)]">{p.about}</p>
                  <div className="mt-2">
                    {p.id === "profile" ? (
                      <>
                        <Row icon={mark(Camera)} flash={landed?.key === "photo" ? landed.n : 0} still={still} label="Photo" about="Square works best.">
                          <div data-field="photo" className="flex items-center gap-4">
                            <Face photo={draft.photo} name={(typing.name ?? draft.name).trim() || draft.name} size={56} />
                            <input ref={file} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => { void pickPhoto(e.target.files?.[0], e.currentTarget.parentElement); e.currentTarget.value = ""; }} />
                            <button type="button" onClick={() => file.current?.click()} className={`h-9 px-4 text-[14px] ${pill}`}>{draft.photo ? "Replace" : "Upload"}</button>
                            {draft.photo ? <button type="button" onClick={(e) => set("photo", null, e.currentTarget.parentElement)} className={`h-9 rounded-full px-2 text-[14px] font-medium text-[var(--st-sub)] hover:text-[var(--st-text)] ${focus}`}>Remove</button> : null}
                          </div>
                          {wrong.photo ? <p role="alert" className="mt-2 text-[13px] text-[var(--st-bad)]">{wrong.photo}</p> : null}
                        </Row>
                        {(["name", "email"] as const).map((k) => (
                          <Row key={k} icon={mark(k === "name" ? IdCard : Mail)} flash={landed?.key === k ? landed.n : 0} still={still} label={k === "name" ? "Name" : "Email"} about={k === "email" ? "Invoices and notices go here." : undefined}>
                            <input
                              data-field={k}
                              type={k === "email" ? "email" : "text"}
                              autoComplete={k === "email" ? "email" : "name"}
                              aria-label={k === "name" ? "Name" : "Email"}
                              aria-invalid={!!wrong[k]}
                              aria-describedby={wrong[k] ? `${id}${k}e` : undefined}
                              value={typing[k] ?? draft[k]}
                              onChange={(e) => { const v = e.target.value; setTyping((t) => ({ ...t, [k]: v })); if (wrong[k]) setWrong((w) => ({ ...w, [k]: undefined })); }}
                              onBlur={(e) => commit(k, e.currentTarget)}
                              onKeyDown={(e) => { if (e.key === "Enter") commit(k, e.currentTarget); if (e.key === "Escape" && typing[k] !== undefined) { e.stopPropagation(); setTyping((t) => ({ ...t, [k]: undefined })); setWrong((w) => ({ ...w, [k]: undefined })); } }}
                              className={`${box} ${wrong[k] ? "[box-shadow:0_0_0_1.5px_var(--st-bad)]" : ""}`}
                            />
                            {wrong[k] ? <p id={`${id}${k}e`} role="alert" className="mt-2 text-[13px] text-[var(--st-bad)]">{wrong[k]}</p> : null}
                          </Row>
                        ))}
                      </>
                    ) : p.id === "time" ? (
                      <>
                        {([["timeZone", "Time zone", timeZones], ["language", "Language", languages]] as const).map(([k, label, list]) => (
                          <Row key={k} icon={mark(k === "timeZone" ? Clock : Languages)} flash={landed?.key === k ? landed.n : 0} still={still} label={label} about={k === "timeZone" ? (now === null ? " " : <>Now there: <span className="tabular-nums text-[var(--st-text)]">{time(draft.timeZone, draft.language)}</span></>) : "Menus, dates and emails."}>
                            <div className="relative">
                              <select data-field={k} aria-label={label} value={draft[k]} onChange={(e) => set(k, e.target.value, e.currentTarget)} className={`${box} cursor-pointer appearance-none pr-10`}>
                                {list.map((z) => <option key={z.id} value={z.id}>{k === "timeZone" && offset(z.id) ? `${z.name} (${offset(z.id)})` : z.name}</option>)}
                              </select>
                              <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--st-sub)]" strokeWidth={2} />
                            </div>
                          </Row>
                        ))}
                      </>
                    ) : p.id === "notifications" ? (
                      notices.map((n) => (
                        <Row key={n.id} icon={n.icon} flash={landed?.key === `notify.${n.id}` ? landed.n : 0} still={still} label={n.name} about={n.about}>
                          <div data-field={`notify.${n.id}`} className="flex @min-[600px]:justify-end">
                            <Switch on={!!draft.notify[n.id]} label={n.name} onFlip={(v, el) => set(`notify.${n.id}`, v, el)} />
                          </div>
                        </Row>
                      ))
                    ) : (
                      <Row icon={mark(Contrast)} flash={landed?.key === "look" ? landed.n : 0} still={still} label="Theme" about="Match system follows your computer." tall>
                        <div
                          data-field="look"
                          role="radiogroup"
                          aria-label="Theme"
                          className="grid grid-cols-3 gap-3 @max-[400px]:gap-2"
                          onKeyDown={(e) => {
                            const i = LOOKS.findIndex((l) => l.id === draft.look);
                            const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1 }[e.key];
                            if (to === undefined) return;
                            e.preventDefault();
                            const l = LOOKS[(to + LOOKS.length) % LOOKS.length];
                            const group = e.currentTarget;
                            set("look", l.id, group);
                            setTimeout(() => group.querySelector<HTMLElement>(`[data-look="${l.id}"]`)?.focus(), 0);
                          }}
                        >
                          {LOOKS.map((l) => {
                            const on = draft.look === l.id;
                            return (
                              <button key={l.id} type="button" role="radio" data-look={l.id} aria-checked={on} tabIndex={on ? 0 : -1} onClick={(e) => set("look", l.id, e.currentTarget.parentElement)} className={`group/l text-left ${focus} rounded-[12px]`}>
                                <span className={`relative block overflow-hidden rounded-[10px] transition-[box-shadow] duration-200 ${on ? "[box-shadow:0_0_0_2px_var(--st-text)]" : "[box-shadow:0_0_0_1px_var(--st-line)] group-hover/l:[box-shadow:0_0_0_1px_var(--st-ring)]"}`}>
                                  <Mini look={l.id} />
                                </span>
                                <span className="mt-2 flex items-center gap-1.5 text-[13.5px] font-medium">
                                  <span className={`grid size-4 shrink-0 place-items-center rounded-full transition-colors ${on ? "bg-[var(--st-text)] text-[var(--st-card)]" : "[box-shadow:inset_0_0_0_1.5px_var(--st-ring)]"}`}>{on ? <Check className="size-2.5" strokeWidth={3.4} /> : null}</span>
                                  <span className="truncate">{l.name}</span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </Row>
                    )}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>

        {/* ---- the tray where changes land ---- */}
        <div role="region" aria-label="Changes not saved" className={`relative z-10 flex h-[84px] shrink-0 items-center gap-3 bg-[var(--st-desk)] [box-shadow:inset_0_1px_0_var(--st-line)] ${small ? "px-4" : "px-7"}`}>
          <div ref={pile} className="relative h-[60px] min-w-0 flex-1">
            <AnimatePresence initial={false}>
              {order.map((k, i) => {
                const folding = saving === "folding";
                return <Slip key={k} k={k} f={faceOf(k)} x={folding ? i * 1.5 : i * step(order.length)} rotate={folding ? tilt(k) * 0.4 : tilt(k)} y={folding ? -i * 0.6 : 0} z={i + 1} width={W} still={still} gone={!!saving} hidden={flying.has(k)} folding={folding} onPress={(el) => putBack(k, el)} />;
              })}
              {tick ? (
                <motion.div key={`tick${tick.at}`} initial={still ? false : { opacity: 0, scaleY: 0.12 }} animate={{ opacity: 1, scaleY: 1 }} exit={{ opacity: 0, transition: { duration: still ? 0 : 0.3 } }} transition={still ? { duration: 0 } : { ...QUICK, delay: 0.17, opacity: { duration: 0.05, delay: 0.17 } }} className="absolute left-0 top-1 flex h-[52px] items-center gap-3 rounded-[5px] bg-[var(--st-paper)] pl-3 pr-5 text-[var(--st-ink)] [box-shadow:var(--st-leaf)]">
                  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <circle cx="12" cy="12" r="10" strokeOpacity=".22" />
                    <motion.path d="M7.6 12.4 10.6 15.3 16.6 9" initial={still ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.36, delay: 0.12, ease: "easeOut" }} />
                  </svg>
                  <span className="whitespace-nowrap text-[14px] font-medium">{tick.n === 1 ? "1 change saved" : `${tick.n} changes saved`}</span>
                </motion.div>
              ) : null}
            </AnimatePresence>
            {!order.length && !tick ? <p className="pointer-events-none absolute inset-y-0 left-0 flex items-center text-[13.5px] text-[var(--st-sub)]">{small ? "Changes land here." : "Changes land here. Press one to put it back."}</p> : null}
          </div>
          {saving === "failed" ? <p role="alert" className="shrink-0 text-[13px] text-[var(--st-bad)] @max-[560px]:hidden">Couldn&apos;t save. Try again.</p> : null}
          {order.length && saving !== "folding" && !small ? <button type="button" onClick={discard} className={`h-10 shrink-0 rounded-full px-3 text-[14px] font-medium text-[var(--st-sub)] hover:text-[var(--st-text)] ${focus}`}>Discard</button> : null}
          <button
            type="button"
            data-save
            onClick={() => void save()}
            disabled={!order.length && typing.name === undefined && typing.email === undefined}
            aria-keyshortcuts="Meta+S Control+S"
            className={`flex h-10 shrink-0 items-center gap-2 rounded-full bg-[image:var(--st-key)] px-5 text-[14px] font-medium text-[var(--st-keyink)] [box-shadow:var(--st-press)] transition-[transform,opacity] active:scale-[.97] disabled:opacity-35 disabled:active:scale-100 ${focus}`}
          >
            {saving === "folding" ? "Saving" : saving === "failed" ? "Try again" : "Save"}
            {order.length && !saving ? <span className="grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11.5px] font-semibold tabular-nums text-[var(--st-keyink)] [box-shadow:inset_0_0_0_1.25px_currentColor]">{order.length}</span> : null}
          </button>
        </div>

        {/* ---- slips in the air ---- */}
        {ghosts.map((g) => (
          <motion.div
            key={g.id}
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-50"
            initial={{ x: g.from.x, y: g.from.y, rotate: g.back ? tilt(g.key) : -7, scale: g.back ? 1 : 0.72, opacity: g.back ? 1 : 0 }}
            animate={{
              x: [g.from.x, (g.from.x + g.to.x) / 2, g.to.x],
              y: [g.from.y, Math.min(g.from.y, g.to.y) - (g.back ? 36 : 28), g.to.y],
              rotate: g.back ? [tilt(g.key), -5, 0] : [-7, 5, tilt(g.key)],
              scale: g.back ? [1, 0.96, 0.62] : [0.72, 1.04, 1],
              opacity: g.back ? [1, 1, 0] : [0, 1, 1],
            }}
            transition={{ duration: g.back ? 0.56 : 0.66, ease: [0.32, 0, 0.24, 1], times: [0, g.back ? 0.45 : 0.32, 1] }}
            onAnimationComplete={() => setGhosts((all) => all.filter((x) => x.id !== g.id))}
          >
            <span className="block [&>span]:![box-shadow:var(--st-flying)]"><SlipFace f={g.f} width={W} /></span>
          </motion.div>
        ))}
        <p role="status" className="sr-only">{touched ? said : ""}</p>
      </section>
    </div>
  );
}
