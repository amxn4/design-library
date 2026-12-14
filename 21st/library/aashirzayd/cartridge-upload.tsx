"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ═════════════════════════════════════════════════════════════════════
   Cartridge Upload
   A file dropzone shaped like an 8-bit console and its CRT.

   - Every file becomes a game cartridge with a generated label
     (colours hashed from the name, a pixel icon per file type).
   - It drops into the slot, the TV boots, and the upload's real
     progress fills a pixel loading bar on a scanlined CRT.
   - A failed upload glitches the screen. Blow on the cartridge to retry.
   - Queue of carts on a shelf, abortable uploads, keyboard + screen
     reader support, optional chip-sound effects.
   ═════════════════════════════════════════════════════════════════════ */

/* ─────────────────────────── Types ─────────────────────────── */

export type UploadFn = (
  file: File,
  report: (progress: number) => void,
  signal: AbortSignal,
) => Promise<void>;

type Kind = "image" | "video" | "audio" | "doc" | "archive" | "code" | "other";
type Status = "queued" | "loading" | "done" | "error";
type Cart = { id: string; file: File; kind: Kind; status: Status; progress: number; error?: string; hue: number };
type Phase = "idle" | "inserting" | "booting" | "loading" | "ready" | "error" | "blowing" | "ejecting";

/* ─────────────────────────── Helpers ─────────────────────────── */

function kindOf(f: File): Kind {
  const t = f.type;
  const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
  if (t.startsWith("image/")) return "image";
  if (t.startsWith("video/")) return "video";
  if (t.startsWith("audio/")) return "audio";
  if (["zip", "rar", "7z", "tar", "gz", "tgz"].includes(ext)) return "archive";
  if (["js", "ts", "tsx", "jsx", "py", "rs", "go", "json", "css", "html", "sh", "c", "cpp", "java"].includes(ext)) return "code";
  if (t === "application/pdf" || ["pdf", "doc", "docx", "txt", "md", "rtf", "csv", "xlsx", "pptx"].includes(ext)) return "doc";
  return "other";
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n}B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)}KB`;
  if (n < 1024 ** 3) return `${(n / 1024 / 1024).toFixed(1)}MB`;
  return `${(n / 1024 ** 3).toFixed(2)}GB`;
}

/** Fallback when no onUpload is given: a believable, bursty fake upload. */
const simulateUpload: UploadFn = (file, report, signal) =>
  new Promise((resolve, reject) => {
    let p = 0;
    const total = 1600 + Math.min(3000, file.size / 4000);
    const t0 = performance.now();
    const tick = () => {
      if (signal.aborted) return reject(new Error("Ejected"));
      const k = (performance.now() - t0) / total;
      p = Math.min(1, Math.max(p, k + Math.sin(k * 9) * 0.03));
      report(p);
      if (p >= 1) return resolve();
      setTimeout(tick, 60 + Math.random() * 120);
    };
    tick();
  });

/* ─────────────────────────── Pixel art ─────────────────────────── */

const FONT: { [ch: string]: string[] } = {
  "0": ["###", "#.#", "#.#", "#.#", "###"], "1": [".#.", "##.", ".#.", ".#.", "###"],
  "2": ["###", "..#", "###", "#..", "###"], "3": ["###", "..#", ".##", "..#", "###"],
  "4": ["#.#", "#.#", "###", "..#", "..#"], "5": ["###", "#..", "###", "..#", "###"],
  "6": ["###", "#..", "###", "#.#", "###"], "7": ["###", "..#", ".#.", ".#.", ".#."],
  "8": ["###", "#.#", "###", "#.#", "###"], "9": ["###", "#.#", "###", "..#", "###"],
  A: [".#.", "#.#", "###", "#.#", "#.#"], B: ["##.", "#.#", "##.", "#.#", "##."],
  C: [".##", "#..", "#..", "#..", ".##"], D: ["##.", "#.#", "#.#", "#.#", "##."],
  E: ["###", "#..", "##.", "#..", "###"], F: ["###", "#..", "##.", "#..", "#.."],
  G: [".##", "#..", "#.#", "#.#", ".##"], H: ["#.#", "#.#", "###", "#.#", "#.#"],
  I: ["###", ".#.", ".#.", ".#.", "###"], J: ["..#", "..#", "..#", "#.#", ".#."],
  K: ["#.#", "#.#", "##.", "#.#", "#.#"], L: ["#..", "#..", "#..", "#..", "###"],
  M: ["#.#", "###", "###", "#.#", "#.#"], N: ["##.", "#.#", "#.#", "#.#", "#.#"],
  O: [".#.", "#.#", "#.#", "#.#", ".#."], P: ["##.", "#.#", "##.", "#..", "#.."],
  Q: [".#.", "#.#", "#.#", "##.", ".##"], R: ["##.", "#.#", "##.", "#.#", "#.#"],
  S: [".##", "#..", ".#.", "..#", "##."], T: ["###", ".#.", ".#.", ".#.", ".#."],
  U: ["#.#", "#.#", "#.#", "#.#", "###"], V: ["#.#", "#.#", "#.#", "#.#", ".#."],
  W: ["#.#", "#.#", "###", "###", "#.#"], X: ["#.#", "#.#", ".#.", "#.#", "#.#"],
  Y: ["#.#", "#.#", ".#.", ".#.", ".#."], Z: ["###", "..#", ".#.", "#..", "###"],
  "%": ["#.#", "..#", ".#.", "#..", "#.#"], ".": ["...", "...", "...", "...", ".#."],
  ":": ["...", ".#.", "...", ".#.", "..."], "-": ["...", "...", "###", "...", "..."],
  "/": ["..#", "..#", ".#.", "#..", "#.."], "!": [".#.", ".#.", ".#.", "...", ".#."],
  "?": ["##.", "..#", ".#.", "...", ".#."], "_": ["...", "...", "...", "...", "###"],
  "(": [".#.", "#..", "#..", "#..", ".#."], ")": [".#.", "..#", "..#", "..#", ".#."],
  "'": [".#.", ".#.", "...", "...", "..."], " ": ["...", "...", "...", "...", "..."],
};

const ICONS: { [k: string]: string[] } = {
  image: ["#######", "#.....#", "#.##..#", "#.##..#", "#...#.#", "#..####", "#######"],
  video: ["#######", "#.#.#.#", "#######", "#.....#", "#######", "#.#.#.#", "#######"],
  audio: ["...###.", "...#.#.", "...#...", "...#...", ".###...", "####...", ".##...."],
  doc: ["#####..", "#...##.", "#.....#", "#.###.#", "#.....#", "#.###.#", "#######"],
  archive: ["#######", "#..#..#", "#######", "#..#..#", "#.###.#", "#.#.#.#", "#######"],
  code: ["..#.#..", ".#...#.", ".#...#.", "#.....#", ".#...#.", ".#...#.", "..#.#.."],
  other: ["..###..", ".#...#.", "....#..", "...#...", "...#...", ".......", "...#..."],
};
const CHECK = ["......#", ".....##", "#...##.", "##.##..", ".###...", "..#...."];

/* ─────────────────────────── Cartridge art ─────────────────────────── */

function CartArt({ cart, uid }: { cart: Cart; uid: string }) {
  const h = cart.hue;
  const name = cart.file.name.replace(/\.[^.]+$/, "").toUpperCase();
  const l1 = name.slice(0, 13);
  const l2 = name.length > 13 ? (name.length > 26 ? name.slice(13, 25) + "…" : name.slice(13, 26)) : "";
  const icon = ICONS[cart.kind];
  const gid = `${uid}-${cart.id}`;
  return (
    <svg viewBox="0 0 136 150" className="block h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`p-${gid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#35383f" />
          <stop offset=".5" stopColor="#4a4e57" />
          <stop offset="1" stopColor="#2e3137" />
        </linearGradient>
        <linearGradient id={`l-${gid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={`hsl(${h} 85% 62%)`} />
          <stop offset="1" stopColor={`hsl(${(h + 48) % 360} 80% 45%)`} />
        </linearGradient>
        <linearGradient id={`g-${gid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="1" stopColor="#b8862b" />
        </linearGradient>
      </defs>
      {/* shell */}
      <path d="M8 0 H128 Q136 0 136 8 V134 H0 V8 Q0 0 8 0 Z" fill={`url(#p-${gid})`} />
      <path d="M8 .75 H128 Q135.25 .75 135.25 8" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="1.5" />
      {/* grip ridges */}
      {Array.from({ length: 5 }, (_, i) => (
        <g key={i}>
          <rect x="16" y={7 + i * 4.2} width="104" height="1.6" rx=".8" fill="#000" opacity=".35" />
          <rect x="16" y={8.6 + i * 4.2} width="104" height=".7" fill="#fff" opacity=".12" />
        </g>
      ))}
      {/* label */}
      <rect x="12" y="32" width="112" height="92" rx="4" fill={`url(#l-${gid})`} />
      <rect x="12" y="32" width="112" height="92" rx="4" fill="none" stroke="#000" strokeOpacity=".3" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x="12" y={40 + i * 7} width="112" height="3" fill="#fff" opacity={0.28 - i * 0.07} />
      ))}
      {/* icon */}
      <g transform="translate(20 62)">
        <rect x="-3" y="-3" width="34" height="34" rx="3" fill="#000" opacity=".22" />
        {icon.flatMap((row, y) => Array.from(row).map((c, x) => (c === "#" ? <rect key={`${x}-${y}`} x={x * 4} y={y * 4} width="4" height="4" fill="#fff" /> : null)))}
      </g>
      <text x="58" y="72" fontFamily="var(--font-mono, ui-monospace), monospace" fontSize="7" fontWeight="700" fill="#fff" fillOpacity=".75" letterSpacing="1.2">
        {cart.kind.toUpperCase()}
      </text>
      <text x="58" y="84" fontFamily="var(--font-mono, ui-monospace), monospace" fontSize="7" fill="#fff" fillOpacity=".75">
        {formatBytes(cart.file.size)}
      </text>
      <text x="20" y={l2 ? 106 : 112} fontFamily="var(--font-mono, ui-monospace), monospace" fontSize="10" fontWeight="800" fill="#fff" letterSpacing=".4">{l1}</text>
      {l2 && <text x="20" y="117" fontFamily="var(--font-mono, ui-monospace), monospace" fontSize="10" fontWeight="800" fill="#fff" letterSpacing=".4">{l2}</text>}
      {/* contacts */}
      <rect x="0" y="134" width="136" height="16" fill="#1b1d22" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={10 + i * 8.5} y="137" width="5" height="11" rx="1" fill={`url(#g-${gid})`} />
      ))}
    </svg>
  );
}

/* ─────────────────────────── Audio ─────────────────────────── */

function tone(c: AudioContext, at: number, f0: number, f1: number, dur: number, g = 0.06, type: OscillatorType = "square") {
  const o = c.createOscillator();
  const gn = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, at);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, at + dur);
  gn.gain.setValueAtTime(g, at);
  gn.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(gn).connect(c.destination);
  o.start(at);
  o.stop(at + dur + 0.02);
}
function noise(c: AudioContext, at: number, dur: number, g: number, freq: number, type: BiquadFilterType = "lowpass") {
  const b = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource();
  s.buffer = b;
  const f = c.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const gn = c.createGain();
  gn.gain.value = g;
  s.connect(f).connect(gn).connect(c.destination);
  s.start(at);
}

/* ─────────────────────────── Component ─────────────────────────── */

export interface CartridgeUploadProps {
  /** Your upload. Call report(0..1) as bytes go out; honour the AbortSignal. Simulated if omitted. */
  onUpload?: UploadFn;
  /** Fires once per file that finished uploading. */
  onComplete?: (file: File) => void;
  accept?: string;
  multiple?: boolean;
  /** Max file size in bytes. Bigger files are rejected before upload. */
  maxSize?: number;
  sound?: boolean;
  haptics?: boolean;
  /** Brand on the console. */
  brand?: string;
  className?: string;
}

const TV_W = 96;
const TV_H = 72;

export function CartridgeUpload({
  onUpload,
  onComplete,
  accept,
  multiple = true,
  maxSize,
  sound = false,
  haptics = true,
  brand = "CART·LOADER",
  className,
}: CartridgeUploadProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const u = (s: string) => `${s}-${uid}`;
  const [carts, setCarts] = React.useState([] as Cart[]);
  const [activeId, setActiveId] = React.useState(null as string | null);
  const [phase, setPhase] = React.useState("idle" as Phase);
  const [drag, setDrag] = React.useState(false);
  const [announce, setAnnounce] = React.useState("");
  const inputRef = React.useRef(null as HTMLInputElement | null);
  const canvasRef = React.useRef(null as HTMLCanvasElement | null);
  const abortRef = React.useRef(null as AbortController | null);
  const reduced = React.useRef(false);
  const phaseAt = React.useRef(0);
  const live = React.useRef({ phase, carts, activeId, drag });
  live.current = { phase, carts, activeId, drag };
  const uploadRef = React.useRef(onUpload ?? simulateUpload);
  uploadRef.current = onUpload ?? simulateUpload;
  const completeRef = React.useRef(onComplete);
  completeRef.current = onComplete;

  const active = carts.find((c) => c.id === activeId) ?? null;

  /* ── audio ── */
  const soundRef = React.useRef(sound);
  soundRef.current = sound;
  const actx = React.useRef(null as AudioContext | null);
  const ac = () => {
    if (!soundRef.current || typeof window === "undefined") return null;
    if (!actx.current) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      actx.current = new AC();
    }
    if (actx.current.state === "suspended") void actx.current.resume();
    return actx.current;
  };
  const sfx = {
    insert: () => { const c = ac(); if (c) { const t = c.currentTime; noise(c, t, 0.08, 0.5, 900); tone(c, t + 0.02, 120, 60, 0.12, 0.2, "sine"); } },
    power: () => { const c = ac(); if (c) { const t = c.currentTime; noise(c, t, 0.35, 0.12, 4000, "highpass"); tone(c, t, 60, 30, 0.4, 0.18, "sine"); } },
    boot: () => { const c = ac(); if (c) { const t = c.currentTime; [523, 659, 784, 1046, 1318].forEach((f, i) => tone(c, t + i * 0.07, f, f, 0.09, 0.05)); } },
    tick: () => { const c = ac(); if (c) tone(c, c.currentTime, 1600, 1600, 0.02, 0.025); },
    ready: () => { const c = ac(); if (c) { const t = c.currentTime; [784, 988, 1175, 1568].forEach((f, i) => tone(c, t + i * 0.09, f, f, 0.14, 0.05, "triangle")); } },
    error: () => { const c = ac(); if (c) { const t = c.currentTime; tone(c, t, 220, 110, 0.35, 0.08, "sawtooth"); noise(c, t, 0.4, 0.15, 2500); } },
    blow: () => { const c = ac(); if (c) noise(c, c.currentTime, 0.55, 0.35, 700); },
    eject: () => { const c = ac(); if (c) { const t = c.currentTime; tone(c, t, 300, 900, 0.12, 0.05, "triangle"); noise(c, t, 0.06, 0.3, 1200); } },
  };
  const buzz = (p: number | number[]) => {
    if (!haptics || typeof navigator === "undefined" || !("vibrate" in navigator)) return;
    try { navigator.vibrate(p); } catch { /* unsupported */ }
  };

  const go = (p: Phase) => { phaseAt.current = performance.now(); setPhase(p); };
  const patch = (id: string, v: { status?: Status; progress?: number; error?: string }) =>
    setCarts((cs) => cs.map((c) => (c.id === id ? { ...c, ...v } : c)));
  const wait = (ms: number) => new Promise((r) => setTimeout(r, reduced.current ? Math.min(ms, 60) : ms));

  /* ── the run: insert → boot → load → ready/eject or error ── */
  const run = React.useCallback(async (cart: Cart, warm = false) => {
    setActiveId(cart.id);
    patch(cart.id, { status: "loading", progress: 0, error: undefined });
    go("inserting");
    await wait(30);
    sfx.insert();
    buzz(12);
    await wait(520);
    if (!warm) {
      go("booting");
      sfx.power();
      await wait(420);
      sfx.boot();
      await wait(650);
    }
    go("loading");
    setAnnounce(`Loading ${cart.file.name}`);
    if (maxSize && cart.file.size > maxSize) {
      await wait(300);
      fail(cart, `TOO BIG (MAX ${formatBytes(maxSize)})`);
      return;
    }
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    let lastTick = 0;
    try {
      await uploadRef.current(cart.file, (p) => {
        const v = Math.max(0, Math.min(1, p));
        patch(cart.id, { progress: v });
        if (Math.floor(v * 10) > lastTick) { lastTick = Math.floor(v * 10); sfx.tick(); }
      }, ctrl.signal);
      if (ctrl.signal.aborted) return;
      patch(cart.id, { progress: 1, status: "done" });
      go("ready");
      sfx.ready();
      buzz([10, 50, 10]);
      setAnnounce(`${cart.file.name} uploaded`);
      completeRef.current?.(cart.file);
      await wait(1100);
      go("ejecting");
      sfx.eject();
      await wait(420);
      setActiveId(null);
      go("idle");
    } catch (e) {
      if (ctrl.signal.aborted) return;
      fail(cart, e instanceof Error ? e.message.toUpperCase().slice(0, 22) : "LOAD FAILED");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [maxSize]);

  const fail = (cart: Cart, msg: string) => {
    patch(cart.id, { status: "error", error: msg });
    go("error");
    sfx.error();
    buzz([40, 40, 40]);
    setAnnounce(`Upload failed for ${cart.file.name}: ${msg}. Blow on the cartridge to retry.`);
  };

  /* next in queue */
  React.useEffect(() => {
    if (phase !== "idle" || activeId) return;
    const next = carts.find((c) => c.status === "queued");
    if (next) void run(next);
  }, [phase, activeId, carts, run]);

  const addFiles = (list: FileList | File[] | null) => {
    if (!list) return;
    const files = Array.from(list).slice(0, multiple ? 12 : 1);
    if (!files.length) return;
    setCarts((cs) => [
      ...cs,
      ...files.map((f) => ({
        id: `${hash(f.name + f.size + f.lastModified)}-${Math.random().toString(36).slice(2, 6)}`,
        file: f, kind: kindOf(f), status: "queued" as Status, progress: 0, hue: hash(f.name) % 360,
      })),
    ]);
  };

  const blow = async () => {
    if (!active || phase !== "error") return;
    go("blowing");
    sfx.blow();
    buzz([20, 20, 60]);
    await wait(900);
    void run(active, true);
  };

  const eject = async () => {
    if (!active) return;
    abortRef.current?.abort();
    const wasErr = phase === "error";
    go("ejecting");
    sfx.eject();
    if (!wasErr) patch(active.id, { status: "error", error: "EJECTED" });
    await wait(420);
    setActiveId(null);
    go("idle");
  };

  const retry = (id: string) => patch(id, { status: "queued", progress: 0, error: undefined });
  const removeCart = (id: string) => setCarts((cs) => cs.filter((c) => c.id !== id));

  /* ── CRT renderer ── */
  React.useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cv = canvasRef.current;
    if (!cv) return;
    const small = document.createElement("canvas");
    small.width = TV_W;
    small.height = TV_H;
    const s = small.getContext("2d");
    const g = cv.getContext("2d");
    if (!s || !g) return;
    cv.width = TV_W * 4;
    cv.height = TV_H * 4;

    const px = (x: number, y: number, w = 1, h = 1) => s.fillRect(Math.round(x), Math.round(y), w, h);
    const bm = (rows: string[], x: number, y: number, k = 1) => {
      rows.forEach((row, r) => Array.from(row).forEach((c, i) => { if (c === "#") px(x + i * k, y + r * k, k, k); }));
    };
    const text = (str: string, x: number, y: number, k = 1) => {
      let cx = x;
      for (const ch of str.toUpperCase()) { bm(FONT[ch] ?? FONT[" "], cx, y, k); cx += 4 * k; }
    };
    const center = (str: string, y: number, k = 1) => text(str, Math.round((TV_W - (str.length * 4 - 1) * k) / 2), y, k);

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!visible) return;
      const L = live.current;
      const c = L.carts.find((q) => q.id === L.activeId);
      const t = now - phaseAt.current;
      const blink = Math.floor(now / 450) % 2 === 0;
      const ph = L.phase;

      // background
      const bg = ph === "error" ? (Math.floor(now / 120) % 2 ? "#a3151c" : "#7a0d12") : ph === "booting" && t < 420 ? "#000" : ph === "idle" && !L.drag ? "#0b1238" : "#1e2fb8";
      s.fillStyle = bg;
      s.fillRect(0, 0, TV_W, TV_H);
      s.fillStyle = "#fff";

      if (ph === "booting" && t < 420) {
        // power-on static
        const img = s.getImageData(0, 0, TV_W, TV_H);
        for (let i = 0; i < img.data.length; i += 4) {
          const v = Math.random() * 255 * (t / 420);
          img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        }
        s.putImageData(img, 0, 0);
      } else if (ph === "booting") {
        s.fillStyle = "#ffd84d";
        center("CART-OS", 22, 2);
        s.fillStyle = "#fff";
        center("(C) 1987", 40);
        const n = Math.min(14, Math.floor((t - 420) / 40));
        for (let i = 0; i < n; i++) px(20 + i * 4, 52, 3, 3);
      } else if (ph === "idle" || ph === "ejecting") {
        if (L.drag) {
          s.fillStyle = "#ffd84d";
          center("DROP TO LOAD", 18);
          s.fillStyle = "#fff";
          const b = Math.round(Math.sin(now / 140) * 2);
          bm(["..#..", "..#..", "..#..", "#####", ".###.", "..#.."], 46, 32 + b, 1);
          center("RELEASE CART", 52);
        } else {
          s.fillStyle = "#4a5be0";
          text("CART-OS 1.0", 4, 4);
          s.fillStyle = "#fff";
          if (blink) center("INSERT CART", 30);
          s.fillStyle = "#6f7cf0";
          center("OR PRESS ENTER", 44);
          bm(["#####", ".###.", "..#.."], 46, 56);
        }
      } else if (ph === "inserting") {
        center("READING...", 32);
      } else if ((ph === "loading" || ph === "ready") && c) {
        s.fillStyle = "#9fb0ff";
        text(ph === "ready" ? "LOADED" : "LOADING", 4, 4);
        if (ph === "loading" && blink) text("...", 4 + 7 * 4, 4);
        s.fillStyle = "#fff";
        const nm = c.file.name.toUpperCase().replace(/[^A-Z0-9 .\-_()/!?%:']/g, "?");
        text(nm.length > 23 ? nm.slice(0, 22) + "." : nm, 4, 14);
        s.fillStyle = "#9fb0ff";
        text(`${c.kind}`, 4, 22);
        s.fillStyle = "#fff";
        if (ph === "ready") {
          s.fillStyle = "#7dffa1";
          bm(CHECK, 42, 34, 2);
          center("READY!", 52);
        } else {
          // segmented bar
          s.fillRect(4, 38, 88, 1); s.fillRect(4, 47, 88, 1); s.fillRect(4, 38, 1, 10); s.fillRect(91, 38, 1, 10);
          const segs = Math.floor(c.progress * 21);
          s.fillStyle = "#ffd84d";
          for (let i = 0; i < segs; i++) s.fillRect(6 + i * 4, 40, 3, 6);
          s.fillStyle = "#fff";
          const pct = `${Math.floor(c.progress * 100)}%`;
          text(pct, 92 - (pct.length * 4 - 1), 52);
          text(`${formatBytes(Math.round(c.file.size * c.progress))}/${formatBytes(c.file.size)}`, 4, 52);
        }
        s.fillStyle = "#4a5be0";
        text("ESC:EJECT", 4, 64);
      } else if ((ph === "error" || ph === "blowing") && c) {
        if (ph === "blowing") {
          s.fillStyle = "#1e2fb8"; s.fillRect(0, 0, TV_W, TV_H); s.fillStyle = "#fff";
          center("FHHHHH...", 30);
          for (let i = 0; i < 18; i++) px(10 + ((i * 37 + now / 6) % 76), 44 + ((i * 13) % 14), 1, 1);
        } else {
          s.fillStyle = "#fff";
          center("CARTRIDGE ERROR", 10);
          s.fillStyle = "#ffb3b3";
          center((c.error ?? "LOAD FAILED").slice(0, 23), 22);
          s.fillStyle = "#fff";
          if (blink) center("BLOW ON IT?", 40);
          s.fillStyle = "#ffb3b3";
          center("B:BLOW  ESC:EJECT", 56);
        }
      }

      // composite to the CRT, with glitch rows on error
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, cv.width, cv.height);
      if (ph === "error" && !reduced.current) {
        for (let y = 0; y < TV_H; y++) {
          const jitter = Math.random() < 0.08 ? (Math.random() - 0.5) * 10 : 0;
          g.drawImage(small, 0, y, TV_W, 1, jitter * 4, y * 4, TV_W * 4, 4);
        }
      } else {
        g.drawImage(small, 0, 0, TV_W * 4, TV_H * 4);
      }
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  /* ── cart position in the slot ── */
  const cartY =
    phase === "inserting" || phase === "booting" || phase === "loading" || phase === "ready" || phase === "error" ? 0
    : phase === "blowing" ? -72
    : -170;
  const cartVisible = !!active && phase !== "idle";
  const powered = phase !== "idle" && phase !== "ejecting";
  const led = phase === "error" ? "#ff3b30" : phase === "ready" ? "#3ddc6f" : powered ? "#ffb020" : "#3a2a2a";

  const doneCount = carts.filter((c) => c.status === "done").length;

  return (
    <div className={cn("w-full max-w-[720px]", className)}>
      <style>{`
        @keyframes ${u("puff")}{0%{transform:translate(0,0) scale(.4);opacity:.9}100%{transform:translate(var(--dx),var(--dy)) scale(1.6);opacity:0}}
        .${u("puff")}{animation:${u("puff")} 800ms cubic-bezier(.2,.7,.3,1) both}
        @keyframes ${u("shake")}{0%,100%{transform:translateX(0)}20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-2px)}80%{transform:translateX(2px)}}
        .${u("shake")}{animation:${u("shake")} 360ms ease-out}
        @keyframes ${u("hover")}{0%,100%{transform:translateY(-12px)}50%{transform:translateY(-18px)}}
        @keyframes ${u("roll")}{from{background-position:0 0}to{background-position:0 100%}}
        @media (prefers-reduced-motion: reduce){.${u("puff")},.${u("shake")}{animation:none}}
      `}</style>

      {/* ═════════ Dropzone stage ═════════ */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload files. Drop files here, or press Enter to choose."
        onClick={(e) => { if (!(e.target as HTMLElement).closest("button")) inputRef.current?.click(); }}
        onKeyDown={(e) => {
          const k = e.key.toLowerCase();
          if ((k === "enter" || k === " ") && !(e.target as HTMLElement).closest("button")) { e.preventDefault(); inputRef.current?.click(); }
          else if (k === "b") { e.preventDefault(); void blow(); }
          else if (k === "escape") { e.preventDefault(); void eject(); }
        }}
        onDragEnter={(e) => { e.preventDefault(); setDrag(true); }}
        onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; if (!drag) setDrag(true); }}
        onDragLeave={(e) => { if (e.currentTarget.contains(e.relatedTarget as Node)) return; setDrag(false); }}
        onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
        className={cn(
          "relative cursor-pointer rounded-[28px] border-2 border-dashed px-5 pb-6 pt-10 outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
          drag ? "border-amber-400/80 bg-amber-400/[0.06]" : "border-transparent hover:border-border",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }}
        />

        <div className="flex flex-col items-center justify-center gap-8 sm:flex-row sm:items-end">
          {/* ── CRT TV ── */}
          <div className="relative w-[300px] shrink-0 select-none">
            <div
              className="rounded-[26px] p-3.5 pr-[54px]"
              style={{
                background: "linear-gradient(160deg,#4a4540 0%,#2b2724 60%,#1f1c1a 100%)",
                boxShadow: "inset 0 1.5px 0 rgba(255,255,255,.18), inset 0 -3px 6px rgba(0,0,0,.4), 0 0 0 1px #0f0d0c, 0 24px 40px -16px rgba(0,0,0,.6)",
              }}
            >
              <div className="rounded-[18px] p-2" style={{ background: "#0d0c0b", boxShadow: "inset 0 2px 8px rgba(0,0,0,.9), 0 1px 0 rgba(255,255,255,.12)" }}>
                <div className={cn("relative overflow-hidden", phase === "error" && u("shake"))} style={{ borderRadius: "22% / 16%", background: "#000" }}>
                  <canvas
                    ref={canvasRef}
                    role="img"
                    aria-label={phase === "loading" && active ? `Loading ${active.file.name}, ${Math.round(active.progress * 100)} percent` : "Screen"}
                    className="block aspect-[4/3] w-full [image-rendering:pixelated]"
                    style={{
                      filter: powered || drag ? "saturate(1.15) contrast(1.08) brightness(1.08)" : "brightness(.7) saturate(.8)",
                      transition: "filter 400ms",
                    }}
                  />
                  {/* scanlines + rolling bar + curvature shading + glass */}
                  <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "repeating-linear-gradient(to bottom, rgba(0,0,0,.28) 0 1px, transparent 1px 3px)" }} />
                  <div aria-hidden className="pointer-events-none absolute inset-0 opacity-40" style={{ background: "linear-gradient(to bottom, transparent 0%, rgba(255,255,255,.06) 48%, transparent 56%)", backgroundSize: "100% 300%", animation: reduced.current ? undefined : `${u("roll")} 6s linear infinite` }} />
                  <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(120% 110% at 50% 50%, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
                  <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(130deg, rgba(255,255,255,.16) 0%, rgba(255,255,255,0) 32%)" }} />
                  <div aria-hidden className="pointer-events-none absolute inset-0" style={{ boxShadow: "inset 0 0 40px rgba(80,110,255,.18)" }} />
                </div>
              </div>
              {/* side panel: knobs + speaker */}
              <div aria-hidden className="absolute bottom-3.5 right-3 top-3.5 flex w-[34px] flex-col items-center gap-2.5 pt-2">
                {[0, 1].map((k) => (
                  <span key={k} className="size-[22px] rounded-full" style={{ background: "conic-gradient(from 40deg,#2a2725,#5c5650,#2a2725,#5c5650,#2a2725)", boxShadow: "0 2px 3px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.2)" }} />
                ))}
                <div className="mt-1 grid grid-cols-2 gap-[3px]">
                  {Array.from({ length: 10 }, (_, i) => <span key={i} className="h-[3px] w-[10px] rounded-full bg-black/60" />)}
                </div>
                <span className="mt-auto size-[7px] rounded-full" style={{ background: powered ? "#ff4d3d" : "#3a2725", boxShadow: powered ? "0 0 6px #ff4d3d" : "none" }} />
              </div>
            </div>
            {/* feet */}
            <div aria-hidden className="mx-auto flex w-[220px] justify-between">
              <span className="h-2 w-10 rounded-b-md bg-[#1a1816]" /><span className="h-2 w-10 rounded-b-md bg-[#1a1816]" />
            </div>
          </div>

          {/* ── Console ── */}
          <div className="relative h-[250px] w-[300px] shrink-0 select-none">
            {/* top surface */}
            <div
              className="absolute inset-x-0 top-[100px] h-[78px] rounded-t-[20px]"
              style={{ background: "linear-gradient(180deg,#dad6cc,#c6c1b4)", boxShadow: "inset 0 1.5px 0 rgba(255,255,255,.7), 0 0 0 1px rgba(0,0,0,.25)" }}
            >
              {/* slot well */}
              <div className="absolute left-1/2 top-[16px] h-[22px] w-[164px] -translate-x-1/2 rounded-[6px]" style={{ background: "linear-gradient(180deg,#0e0e10,#26262a)", boxShadow: drag ? "inset 0 2px 5px rgba(0,0,0,.8), 0 0 0 2px rgba(251,191,36,.7), 0 0 18px rgba(251,191,36,.45)" : "inset 0 2px 5px rgba(0,0,0,.8), 0 1px 0 rgba(255,255,255,.7)", transition: "box-shadow 200ms" }} />
            </div>

            {/* cart layer, clipped at the slot mouth */}
            <div className="absolute inset-x-0 top-0 h-[127px] overflow-hidden">
              {/* ghost cart while dragging */}
              {drag && !cartVisible && (
                <div className="absolute left-1/2 top-[4px] h-[150px] w-[136px] -translate-x-1/2 rounded-lg border-2 border-dashed border-amber-400/70 bg-amber-400/10" style={{ animation: reduced.current ? undefined : `${u("hover")} 1.2s ease-in-out infinite` }} />
              )}
              {active && (
                <div
                  className="absolute left-1/2 top-[4px] h-[150px] w-[136px]"
                  style={{
                    transform: `translateX(-50%) translateY(${cartY}px)`,
                    opacity: cartVisible ? 1 : 0,
                    transition: reduced.current ? undefined
                      : phase === "inserting" ? "transform 520ms cubic-bezier(.5,0,.75,0), opacity 120ms"
                      : phase === "blowing" ? "transform 300ms cubic-bezier(.22,1,.36,1)"
                      : "transform 420ms cubic-bezier(.34,1.56,.64,1), opacity 300ms",
                    filter: "drop-shadow(0 6px 8px rgba(0,0,0,.4))",
                  }}
                >
                  <CartArt cart={active} uid={uid} />
                </div>
              )}
            </div>
            {/* dust when blowing (outside the clip) */}
            {phase === "blowing" && (
              <div aria-hidden className="pointer-events-none absolute left-1/2 top-[60px]">
                {Array.from({ length: 14 }, (_, i) => (
                  <span
                    key={i}
                    className={cn("absolute size-3 rounded-full bg-stone-300/70 blur-[1px]", u("puff"))}
                    style={{ ["--dx" as string]: `${(i - 7) * 11}px`, ["--dy" as string]: `${20 + (i % 4) * 12}px`, animationDelay: `${(i % 5) * 50}ms` } as React.CSSProperties}
                  />
                ))}
              </div>
            )}
            {/* slot lip over the cart */}
            <div className="pointer-events-none absolute left-1/2 top-[124px] h-[8px] w-[172px] -translate-x-1/2 rounded-b-[5px]" style={{ background: "linear-gradient(180deg,#bcb6a8,#a59f90)", boxShadow: "0 1px 0 rgba(255,255,255,.5)" }} />

            {/* front face */}
            <div
              className="absolute inset-x-0 bottom-0 top-[168px] rounded-b-[22px] rounded-t-[6px] px-4"
              style={{ background: "linear-gradient(180deg,#e2ded4,#c9c3b5)", boxShadow: "inset 0 1.5px 0 rgba(255,255,255,.8), inset 0 -3px 5px rgba(0,0,0,.15), 0 0 0 1px rgba(0,0,0,.25), 0 22px 34px -16px rgba(0,0,0,.55)" }}
            >
              <div className="mt-2 h-[10px] rounded-sm" style={{ background: "linear-gradient(90deg,#1d1d20 0 62%,#c8322a 62% 70%,#1d1d20 70%)" }} />
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="size-[8px] rounded-full" style={{ background: led, boxShadow: powered ? `0 0 8px ${led}` : "none", transition: "all 200ms" }} />
                  <span className="font-mono text-[8.5px] font-bold uppercase tracking-[0.2em] text-[#6b6455]">Power</span>
                </div>
                <span className="font-mono text-[10px] font-black uppercase tracking-[0.24em] text-[#3d382f]">{brand}</span>
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void blow()}
                  disabled={phase !== "error"}
                  className="h-[22px] rounded-full px-3 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_2px_0_#7a1c16] transition-transform active:translate-y-[2px] active:shadow-none disabled:opacity-35"
                  style={{ background: "#c8322a" }}
                >
                  Blow
                </button>
                <button
                  type="button"
                  onClick={() => void eject()}
                  disabled={!active || phase === "ejecting" || phase === "inserting"}
                  className="h-[22px] rounded-full px-3 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#2b2925] shadow-[0_2px_0_#8a8474] transition-transform active:translate-y-[2px] active:shadow-none disabled:opacity-35"
                  style={{ background: "#b9b3a4" }}
                >
                  Eject
                </button>
                <span className="ml-auto font-mono text-[8.5px] uppercase tracking-[0.16em] text-[#7a7262]">
                  {drag ? "Drop!" : "Drop file"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═════════ Shelf ═════════ */}
      <div className="mt-5 flex items-center justify-between gap-3 px-1">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted-foreground">
          Library · {doneCount}/{carts.length}
        </span>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="h-8 rounded-lg border px-3 text-[12.5px] font-medium text-foreground transition-colors hover:bg-muted"
        >
          Choose files
        </button>
      </div>
      {carts.length > 0 ? (
        <ul className="mt-3 flex gap-3 overflow-x-auto px-1 pb-2">
          {carts.map((c) => (
            <li key={c.id} className="group relative w-[92px] shrink-0">
              <div className={cn("relative h-[101px] w-[92px] transition-opacity", c.id === activeId && phase !== "idle" ? "opacity-25" : "")}>
                <CartArt cart={c} uid={uid} />
                {c.status !== "done" && c.status !== "error" && c.id !== activeId && (
                  <span className="absolute inset-0 rounded-md bg-background/55" />
                )}
                <span
                  className={cn(
                    "absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full border-2 border-background font-mono text-[10px] font-bold",
                    c.status === "done" ? "bg-emerald-500 text-white" : c.status === "error" ? "bg-red-500 text-white" : c.status === "loading" ? "bg-amber-400 text-black" : "bg-muted text-muted-foreground",
                  )}
                  aria-hidden
                >
                  {c.status === "done" ? "✓" : c.status === "error" ? "!" : c.status === "loading" ? "↻" : "·"}
                </span>
              </div>
              <p className="mt-1.5 truncate text-[11.5px] text-foreground" title={c.file.name}>{c.file.name}</p>
              <p className={cn("truncate font-mono text-[10px] uppercase tracking-[0.08em]", c.status === "error" ? "text-red-500" : "text-muted-foreground")}>
                {c.status === "error" ? c.error : c.status === "loading" ? `${Math.round(c.progress * 100)}%` : c.status === "done" ? formatBytes(c.file.size) : "Queued"}
              </p>
              <div className="mt-1 flex gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                {c.status === "error" && c.id !== activeId && (
                  <button type="button" onClick={() => retry(c.id)} className="rounded px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted-foreground hover:bg-muted hover:text-foreground">Retry</button>
                )}
                {c.id !== activeId && (
                  <button type="button" onClick={() => removeCart(c.id)} className="rounded px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em] text-muted-foreground hover:bg-muted hover:text-foreground">Remove</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 px-1 text-[12.5px] text-muted-foreground">No carts yet. Drop any file on the console.</p>
      )}
      <span className="sr-only" aria-live="polite">{announce}</span>
    </div>
  );
}

export default CartridgeUpload;
