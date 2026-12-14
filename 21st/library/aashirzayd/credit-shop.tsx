"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   Credit Shop — buying credits, staffed by robots.

   An ink-and-paper credit depot. R-07, a tall picker robot, rolls to the
   rack, its inspection drone Q-1 scans the shelf, and R-07 reaches in with
   its arm, pulls your crate and packs it at the bench. Pay and the terminal
   rings it up and prints a slip. The parcel rides the conveyor down the
   chute onto D-2, a four-legged courier, who walks it out of the hatch to
   your workspace. Sign the slip, the box pops, the balance ticks up.
   `onPay` is where your real payment call goes; the scene waits for it.
   ────────────────────────────────────────────────────────────────────────── */

export type CreditPack = { id: string; name: string; credits: number; price: number; tag?: string; color?: string };
export type SavedCard = { id: string; brand: string; last4: string; exp: string };

export type CreditShopProps = {
  packs?: CreditPack[];
  cards?: SavedCard[];
  balance?: number;
  currency?: string;
  unit?: string;
  workspace?: string;
  /** Called when the user pays. Return a promise to make the terminal wait for it. */
  onPay?: (pack: CreditPack, card: SavedCard) => any;
  /** Called after delivery is signed for, with the signature as a PNG data URL. */
  onDelivered?: (pack: CreditPack, signature: string) => void;
  speed?: number;
  watermark?: boolean;
  watermarkHref?: string;
  className?: string;
  style?: React.CSSProperties;
};

export const DEMO_PACKS: CreditPack[] = [
  { id: "starter", name: "Starter", credits: 1000, price: 9, color: "#7cc6b6" },
  { id: "pro", name: "Pro", credits: 5000, price: 39, tag: "Most picked", color: "#f2c14e" },
  { id: "scale", name: "Scale", credits: 20000, price: 129, tag: "Best rate", color: "#ff6a3d" },
];
export const DEMO_CARDS: SavedCard[] = [
  { id: "c1", brand: "Visa", last4: "4242", exp: "08/28" },
  { id: "c2", brand: "Mastercard", last4: "5100", exp: "02/27" },
];

type Phase = "idle" | "checking" | "instock" | "packing" | "ready" | "paying" | "approved" | "shipping" | "arrived" | "delivered";
const ORDER: Phase[] = ["idle", "checking", "instock", "packing", "ready", "paying", "approved", "shipping", "arrived", "delivered"];
const at = (p: Phase, q: Phase) => ORDER.indexOf(p) >= ORDER.indexOf(q);
const STEPS: { id: string; label: string; from: Phase; done: Phase }[] = [
  { id: "inv", label: "Stock", from: "checking", done: "instock" },
  { id: "pack", label: "Pack", from: "packing", done: "ready" },
  { id: "pay", label: "Pay", from: "paying", done: "approved" },
  { id: "ship", label: "Ship", from: "shipping", done: "arrived" },
  { id: "sign", label: "Sign", from: "arrived", done: "delivered" },
];
const short = (n: number) => (n >= 1000 ? n / 1000 + "K" : String(n));

/* ── watermark ─────────────────────────────────────────────────────────── */

const MOUSE_PX = [".2222......2222.", "224422....224422", "244442....244442", "2244223333224422", ".22233333333222.", "..333333333333..", ".33305333305333.", ".33300333300333.", "1133333443333311", ".33333333333333.", "1133331331333311", "..333331133333..", "...3333333333..."];
const MOUSE_COL = ["#141320", "#8e88a8", "#cfcbe3", "#ecebf7", "#ff8cc0", "#ffffff"];
function MouseLogo({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={(size * 13) / 16} viewBox="0 0 16 13" shapeRendering="crispEdges" aria-hidden>
      {MOUSE_PX.flatMap((row, y) => row.split("").map((c, x) => (c === "." ? null : <rect key={x + "-" + y} x={x} y={y} width="1.02" height="1.02" fill={MOUSE_COL[+c]} />)))}
    </svg>
  );
}
function Watermark({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Made with MouseUI — open mouseui.21st.dev"
      className="group absolute left-3 top-3 z-40 flex items-center gap-2 rounded-full border-[1.5px] py-1 pl-1 pr-3 no-underline outline-none transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:pr-2 focus-visible:ring-2"
      style={{ background: "var(--paper)", borderColor: "var(--ink)", color: "var(--ink)", boxShadow: "2px 2px 0 var(--ink)" }}
    >
      <span className="grid h-7 w-7 place-items-center rounded-full transition-transform duration-500 group-hover:rotate-[-8deg]" style={{ background: "linear-gradient(140deg,#3a1f4a,#0d0b16)" }}>
        <MouseLogo />
      </span>
      <span className="text-[13px] font-semibold tracking-[-0.02em]">
        Mouse<span style={{ color: "#c86bff" }}>UI</span>
      </span>
      <span className="grid max-w-0 grid-flow-col items-center gap-1 overflow-hidden whitespace-nowrap font-mono text-[11px] opacity-0 transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:max-w-[180px] group-hover:opacity-100 group-focus-visible:max-w-[180px] group-focus-visible:opacity-100">
        <span className="mx-1 h-3.5 w-px" style={{ background: "var(--ink)" }} />
        mouseui.21st.dev ↗
      </span>
    </a>
  );
}

/* ── robots ────────────────────────────────────────────────────────────── */

type Face = "idle" | "scan" | "focus" | "joy" | "wait";

/** R-07 — picker. Origin at floor centre. Arm shoulder at (34,-112). */
function Picker({ arm, hold, holdColor, face, flip }: { arm: number; hold: boolean; holdColor: string; face: Face; flip: boolean }) {
  return (
    <g>
      <ellipse cx="0" cy="2" rx="36" ry="4" fill="var(--ink)" opacity=".12" />
      {/* treads */}
      <rect x="-34" y="-20" width="68" height="20" rx="10" fill="var(--ink)" />
      {[-21, 0, 21].map((x) => (
        <g key={x}>
          <circle cx={x} cy="-10" r="6.5" fill="var(--paper2)" />
          <circle cx={x} cy="-10" r="2" fill="var(--ink)" />
        </g>
      ))}
      {/* mast */}
      <rect x="-7" y="-62" width="14" height="44" fill="var(--paper2)" stroke="var(--ink)" strokeWidth="2" />
      {[-52, -42, -32].map((y) => (
        <line key={y} x1="-7" y1={y} x2="7" y2={y} stroke="var(--ink)" strokeWidth="1.2" />
      ))}
      {/* torso */}
      <rect x="-36" y="-134" width="72" height="74" rx="12" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
      <rect x="-36" y="-80" width="72" height="9" fill="var(--or)" stroke="var(--ink)" strokeWidth="2" />
      <rect x="-24" y="-124" width="22" height="16" rx="3" fill="none" stroke="var(--ink)" strokeWidth="1.6" />
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={8 + k * 8} cy="-116" r="2.4" fill={k === 0 ? "var(--or)" : "var(--ink)"} />
      ))}
      <g style={{ transformBox: "fill-box", transformOrigin: "50% 50%", transform: flip ? "scaleX(-1)" : undefined }}>
        <text x="0" y="-91" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="var(--mono)" fill="var(--ink)" letterSpacing="1">
          R-07
        </text>
      </g>
      {/* neck + head */}
      <rect x="-8" y="-144" width="16" height="12" fill="var(--ink)" />
      <rect x="-30" y="-188" width="60" height="46" rx="12" fill="var(--ink)" />
      <rect x="-23" y="-181" width="46" height="32" rx="7" fill="var(--scr)" />
      {face === "scan" && <rect x="-19" y="-168" width="38" height="4" rx="2" fill="var(--scr-ink)" style={{ animation: "cs-scan .7s ease-in-out infinite alternate" }} />}
      {face === "idle" && (
        <g style={{ animation: "cs-blink 4s infinite", transformBox: "fill-box", transformOrigin: "50% 50%" }}>
          <rect x="-14" y="-174" width="7" height="12" rx="3.5" fill="var(--scr-ink)" />
          <rect x="7" y="-174" width="7" height="12" rx="3.5" fill="var(--scr-ink)" />
        </g>
      )}
      {face === "focus" && (
        <>
          <rect x="-15" y="-168" width="10" height="4" rx="2" fill="var(--scr-ink)" />
          <rect x="5" y="-171" width="10" height="9" rx="4.5" fill="var(--scr-ink)" />
        </>
      )}
      {face === "wait" && [-10, 0, 10].map((x, k) => <circle key={x} cx={x} cy="-165" r="2.6" fill="var(--scr-ink)" style={{ animation: `cs-dot 1s ${k * 0.15}s infinite` }} />)}
      {face === "joy" && (
        <>
          <path d="M-16 -163 l5 -6 l5 6" fill="none" stroke="var(--scr-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 -163 l5 -6 l5 6" fill="none" stroke="var(--scr-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {/* antenna */}
      <line x1="10" y1="-188" x2="18" y2="-204" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="18" cy="-206" r="4.5" fill="var(--or)" stroke="var(--ink)" strokeWidth="1.6" style={{ animation: "cs-pulse 1.4s infinite" }} />
      {/* arm */}
      <g transform="translate(34 -112)">
        <g style={{ transform: `rotate(${arm}deg)`, transition: "transform .7s cubic-bezier(.5,0,.25,1)" }}>
          <rect x="-2" y="-7" width="54" height="14" rx="7" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" />
          <rect x="48" y="-5" width="42" height="10" rx="5" fill="var(--ink)" />
          <circle cx="0" cy="0" r="7" fill="var(--or)" stroke="var(--ink)" strokeWidth="2" />
          <circle cx="50" cy="0" r="6" fill="var(--or)" stroke="var(--ink)" strokeWidth="2" />
          <path d={hold ? "M90 -9 L100 -9 L100 -4 M90 9 L100 9 L100 4" : "M90 -6 L100 -12 M90 6 L100 12"} fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
          {hold && (
            <g transform="translate(106 0)">
              <g style={{ transform: `rotate(${-arm}deg)` }}>
                <rect x="-15" y="-12" width="30" height="24" rx="3" fill={holdColor} stroke="var(--ink)" strokeWidth="2" />
                <rect x="-8" y="-4" width="16" height="8" rx="1.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.2" />
              </g>
            </g>
          )}
        </g>
      </g>
    </g>
  );
}

/** D-2 — courier walker. Origin at floor centre. Tray at y=-46. */
function Courier({ walking, flag }: { walking: boolean; flag: boolean }) {
  const legs = [
    [-16, 0],
    [-6, 0.5],
    [6, 0],
    [16, 0.5],
  ];
  return (
    <g>
      <ellipse cx="0" cy="2" rx="26" ry="3.5" fill="var(--ink)" opacity=".12" />
      {legs.map(([x, d], k) => (
        <g key={k} transform={`translate(${x} -26)`}>
          <g style={{ transformBox: "view-box", animation: walking ? `cs-leg .34s ${d * 0.34}s ease-in-out infinite alternate` : undefined }}>
            <path d={`M0 0 L${x < 0 ? -5 : 5} 13 L${x < 0 ? -2 : 2} 26`} fill="none" stroke="var(--ink)" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
            <rect x={x < 0 ? -6 : -2} y="24" width="8" height="3" rx="1.5" fill="var(--ink)" />
          </g>
        </g>
      ))}
      <g style={{ animation: walking ? "cs-bob .34s ease-in-out infinite alternate" : undefined }}>
        <rect x="-26" y="-46" width="52" height="22" rx="11" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
        <rect x="-26" y="-36" width="52" height="5" fill="var(--tl)" stroke="var(--ink)" strokeWidth="1.6" />
        <circle cx="16" cy="-35" r="8" fill="var(--ink)" />
        <circle cx="17.5" cy="-35" r="3.6" fill="var(--or)" />
        <circle cx="19" cy="-36.5" r="1.2" fill="#fff" />
        <text x="-10" y="-39" fontSize="6.5" fontWeight="700" fontFamily="var(--mono)" fill="var(--ink)" textAnchor="middle">
          D-2
        </text>
        <line x1="-20" y1="-46" x2="-24" y2="-62" stroke="var(--ink)" strokeWidth="2" />
        {flag && <path d="M-24 -62 L-12 -58 L-24 -54 Z" fill="var(--or)" stroke="var(--ink)" strokeWidth="1.4" style={{ animation: "cs-flag .5s ease-in-out infinite alternate", transformBox: "fill-box", transformOrigin: "0% 50%" }} />}
      </g>
    </g>
  );
}

/** Q-1 — inspection drone. */
function Drone({ beam }: { beam: number }) {
  return (
    <g>
      {beam > 0 && <polygon points={`-8,8 8,8 ${30},${beam} ${-30},${beam}`} fill="var(--or)" opacity=".14" />}
      {beam > 0 && <line x1="-30" y1={beam} x2="30" y2={beam} stroke="var(--or)" strokeWidth="2" strokeDasharray="3 3" />}
      <g style={{ animation: "cs-hover 1.8s ease-in-out infinite" }}>
        <line x1="-22" y1="-8" x2="22" y2="-8" stroke="var(--ink)" strokeWidth="2.2" />
        {[-22, 22].map((x) => (
          <g key={x} transform={`translate(${x} -11)`}>
            <rect x="-11" y="-1.5" width="22" height="3" rx="1.5" fill="var(--ink)" style={{ animation: "cs-rotor .12s linear infinite alternate", transformBox: "fill-box", transformOrigin: "50% 50%" }} />
          </g>
        ))}
        <rect x="-13" y="-8" width="26" height="16" rx="8" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" />
        <circle cx="0" cy="2" r="5" fill="var(--ink)" />
        <circle cx="0" cy="2" r="2" fill="var(--or)" style={{ animation: "cs-pulse .9s infinite" }} />
      </g>
    </g>
  );
}

/* ══════════════════════════════════════════════════════════════════════════ */

export function CreditShop({
  packs = DEMO_PACKS,
  cards = DEMO_CARDS,
  balance = 2340,
  currency = "$",
  unit = "credits",
  workspace = "Your workspace",
  onPay,
  onDelivered,
  speed = 1,
  watermark = true,
  watermarkHref = "https://mouseui.21st.dev",
  className,
  style,
}: CreditShopProps) {
  const sc = "cs" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const [packId, setPackId] = React.useState(packs[1]?.id ?? packs[0].id);
  const [cardId, setCardId] = React.useState(cards[0]?.id ?? "");
  const [phase, setPhase] = React.useState("idle" as Phase);
  const [stamps, setStamps] = React.useState({} as { [k: string]: string });
  const [bal, setBal] = React.useState(balance);
  const [shown, setShown] = React.useState(balance);
  const [inked, setInked] = React.useState(0);
  const [orderNo, setOrderNo] = React.useState("0000");
  const [err, setErr] = React.useState("");
  const [held, setHeld] = React.useState(false);
  const [pkg, setPkg] = React.useState("none" as "none" | "table" | "end" | "bot");
  const timers = React.useRef([] as any[]);
  const pad = React.useRef(null as HTMLCanvasElement | null);

  const pack = packs.find((p) => p.id === packId) ?? packs[0];
  const card = cards.find((c) => c.id === cardId) ?? cards[0];
  const color = pack.color ?? "#f2c14e";
  const row = Math.max(0, Math.min(2, packs.findIndex((p) => p.id === pack.id)));
  const busy = !["idle", "ready", "arrived", "delivered"].includes(phase);
  const T = (ms: number) => ms / Math.max(0.2, speed);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  React.useEffect(() => clear, []);
  const later = (ms: number, f: () => void) => timers.current.push(setTimeout(f, T(ms)));
  const stamp = (k: string) => setStamps((s) => ({ ...s, [k]: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) }));

  React.useEffect(() => {
    if (shown === bal) return;
    let raf = 0;
    const from = shown, t0 = performance.now();
    const f = (t: number) => {
      const p = Math.min(1, (t - t0) / 1300);
      setShown(Math.round(from + (bal - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bal]);

  const buy = () => {
    clear();
    setErr("");
    setStamps({});
    setInked(0);
    setHeld(false);
    setPkg("none");
    setOrderNo(String(Math.floor(1000 + Math.random() * 9000)));
    setPhase("checking");
    later(1500, () => setHeld(true));
    later(2100, () => {
      setPhase("instock");
      stamp("inv");
    });
    later(3000, () => setPhase("packing"));
    later(4000, () => {
      setHeld(false);
      setPkg("table");
    });
    later(5300, () => {
      setPhase("ready");
      stamp("pack");
    });
  };
  const pay = async () => {
    setErr("");
    setPhase("paying");
    const t0 = performance.now();
    try {
      await onPay?.(pack, card);
    } catch (e) {
      setErr("Card declined. Try another one.");
      setPhase("ready");
      return;
    }
    const wait = Math.max(0, T(1500) - (performance.now() - t0));
    timers.current.push(
      setTimeout(() => {
        setPhase("approved");
        stamp("pay");
        later(1000, () => setPkg("end"));
        later(1800, () => setPkg("bot"));
        later(2500, () => setPhase("shipping"));
        later(5300, () => {
          setPhase("arrived");
          stamp("ship");
        });
      }, wait)
    );
  };
  const sign = () => {
    const sig = pad.current?.toDataURL("image/png") ?? "";
    setPhase("delivered");
    stamp("sign");
    later(500, () => setBal((b) => b + pack.credits));
    onDelivered?.(pack, sig);
  };
  const reset = () => {
    clear();
    setPhase("idle");
    setStamps({});
    setInked(0);
    setHeld(false);
    setPkg("none");
  };

  /* signature pad */
  React.useEffect(() => {
    const cv = pad.current;
    if (!cv || phase !== "arrived") return;
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = getComputedStyle(cv).color || "#1b1a17";
    let down = false, lx = 0, ly = 0, lw = 2.4, lt = 0, total = 0;
    const pos = (e: PointerEvent) => {
      const b = cv.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    };
    const dn = (e: PointerEvent) => {
      down = true;
      cv.setPointerCapture(e.pointerId);
      [lx, ly] = pos(e);
      lt = performance.now();
    };
    const mv = (e: PointerEvent) => {
      if (!down) return;
      const [x, y] = pos(e);
      const now = performance.now();
      const d = Math.hypot(x - lx, y - ly);
      const w = Math.max(1, Math.min(3.4, 3.6 - (d / Math.max(1, now - lt)) * 1.6));
      lw = lw * 0.6 + w * 0.4;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(x, y);
      ctx.stroke();
      total += d;
      lx = x;
      ly = y;
      lt = now;
      setInked(total);
    };
    const up = () => (down = false);
    cv.addEventListener("pointerdown", dn);
    cv.addEventListener("pointermove", mv);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    return () => {
      cv.removeEventListener("pointerdown", dn);
      cv.removeEventListener("pointermove", mv);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
    };
  }, [phase]);
  const clearPad = () => {
    const cv = pad.current;
    const ctx = cv?.getContext("2d");
    if (cv && ctx) ctx.clearRect(0, 0, cv.width, cv.height);
    setInked(0);
  };

  /* ── scene layout ── */
  const FLOOR = 360;
  const shelfY = [190, 265, 340];
  const binCy = shelfY.map((y) => y - 22);
  const atRack = phase === "checking" || (phase === "instock" && held);
  const robotX = atRack ? 262 : 325;
  const flip = atRack;
  let arm = 70;
  if (phase === "checking") arm = held ? (Math.atan2(binCy[row] - 248, 60) * 180) / Math.PI : -25;
  if (phase === "instock") arm = -32;
  if (phase === "packing") arm = held ? 14 : 55;
  if (phase === "paying") arm = 30;
  if (phase === "delivered") arm = -60;
  const face: Face = phase === "checking" ? "scan" : phase === "packing" ? "focus" : phase === "paying" ? "wait" : phase === "approved" || phase === "delivered" ? "joy" : "idle";
  const courierX = phase === "shipping" || at(phase, "arrived") ? 738 : 592;
  const walking = phase === "shipping";
  const pkgPos = pkg === "table" ? [448, 282] : pkg === "end" ? [528, 282] : pkg === "bot" ? [courierX, FLOOR - 46] : [448, 282];
  const pkgDur = pkg === "bot" && phase === "shipping" ? T(2800) : T(650);
  const droneX = ({ idle: 300, checking: 120, instock: 140, packing: 448, ready: 420, paying: 398, approved: 470, shipping: 690, arrived: 740, delivered: 740 } as { [k: string]: number })[phase];
  const droneY = phase === "checking" ? 82 : 70;
  const beam = phase === "checking" ? binCy[row] - droneY : 0;
  const paid = at(phase, "approved");

  const note: { [k: string]: string } = {
    idle: "Bay idle · awaiting order",
    checking: `Q-1 scanning row ${"ABC"[row]}`,
    instock: `Row ${"ABC"[row]} · ${pack.credits.toLocaleString()} cr in stock`,
    packing: "R-07 packing at bench",
    ready: "Packed · awaiting payment",
    paying: "Terminal authorising…",
    approved: "Paid · slip printed",
    shipping: `D-2 walking to ${workspace}`,
    arrived: "D-2 at door · signature needed",
    delivered: `Delivered · +${pack.credits.toLocaleString()} ${unit}`,
  };

  const css = `
@import url('https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;700&family=Instrument+Serif&display=swap');
.${sc}{--paper:#f3eee4;--paper2:#e8e1d3;--ink:#1b1a17;--ink2:rgba(27,26,23,.62);--ink3:rgba(27,26,23,.4);--line:rgba(27,26,23,.12);--or:#ff5a1f;--tl:#7cc6b6;--yl:#f2c14e;--scr:#17251d;--scr-ink:#9ff2c3;--good:#1f8a4c;--bad:#c62828;--mono:"Geist Mono",ui-monospace,SFMono-Regular,Menlo,monospace;--serif:"Instrument Serif",Georgia,serif;color:var(--ink)}
.dark .${sc},.${sc}.dark{--paper:#171613;--paper2:#22201b;--ink:#ece5d6;--ink2:rgba(236,229,214,.66);--ink3:rgba(236,229,214,.4);--line:rgba(236,229,214,.12);--scr:#0c140f;--good:#5fd38d;--bad:#ff7a6b}
@keyframes cs-scan{from{transform:translateY(-9px)}to{transform:translateY(9px)}}
@keyframes cs-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes cs-dot{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes cs-pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes cs-hover{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes cs-rotor{from{transform:scaleX(1)}to{transform:scaleX(.25)}}
@keyframes cs-leg{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
@keyframes cs-bob{from{transform:translateY(0)}to{transform:translateY(-2.5px)}}
@keyframes cs-flag{from{transform:scaleX(1)}to{transform:scaleX(.7)}}
@keyframes cs-belt{to{stroke-dashoffset:-16}}
@keyframes cs-drop{0%{transform:translateY(-46px);opacity:0}20%{opacity:1}100%{transform:translateY(0);opacity:0}}
@keyframes cs-print{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes cs-pop{0%{opacity:0;transform:scale(.5) rotate(-14deg)}60%{opacity:1;transform:scale(1.08) rotate(-9deg)}100%{opacity:1;transform:scale(1) rotate(-10deg)}}
@keyframes cs-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes cs-burst{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--r));opacity:0}}
@keyframes cs-lid{to{transform:rotate(-38deg)}}
@keyframes cs-caret{0%,49%{opacity:1}50%,100%{opacity:0}}
.${sc} .cs-mv{transition-property:transform;transition-timing-function:cubic-bezier(.5,0,.25,1)}
.${sc} .cs-in{animation:cs-in .35s cubic-bezier(.2,.8,.2,1) both}
.${sc} .cs-btn{border:1.5px solid var(--ink);box-shadow:3px 3px 0 var(--ink);transition:transform .08s,box-shadow .08s}
.${sc} .cs-btn:not(:disabled):active{transform:translate(3px,3px);box-shadow:0 0 0 var(--ink)}
.${sc} .cs-btn:disabled{opacity:.45;cursor:not-allowed}
.${sc} .cs-scroll::-webkit-scrollbar{width:6px}.${sc} .cs-scroll::-webkit-scrollbar-thumb{background:var(--line);border-radius:6px}
@media (prefers-reduced-motion: reduce){.${sc} *{animation-duration:1ms!important;transition-duration:1ms!important}}
`;

  const mono = { fontFamily: "var(--mono)" } as React.CSSProperties;

  return (
    <div className={cn(sc, "relative w-full overflow-clip rounded-[18px] border-[1.5px]", className)} style={{ background: "var(--paper)", borderColor: "var(--ink)", fontFamily: 'Geist, Inter, ui-sans-serif, system-ui, sans-serif', ...style }}>
      <style>{css}</style>
      {watermark && <Watermark href={watermarkHref} />}

      <div className="relative grid lg:grid-cols-[minmax(0,1fr)_350px]">
        {/* ── scene ── */}
        <div className="relative flex flex-col lg:h-[540px]">
          {/* balance tag */}
          <div className="absolute right-3 top-3 z-30 flex items-stretch border-[1.5px] text-[11px]" style={{ ...mono, borderColor: "var(--ink)", background: "var(--paper)", boxShadow: "2px 2px 0 var(--ink)" }}>
            <span className="grid place-items-center px-2 font-bold" style={{ background: "var(--ink)", color: "var(--paper)" }}>BAL</span>
            <span className="px-2.5 py-1.5 font-bold tabular-nums" style={{ color: phase === "delivered" && shown !== bal ? "var(--good)" : "var(--ink)" }}>
              {shown.toLocaleString()} <span style={{ color: "var(--ink3)" }}>CR</span>
            </span>
          </div>

          <div className="relative aspect-[800/510] w-full lg:aspect-auto lg:min-h-0 lg:flex-1">
            <svg viewBox="0 -80 800 510" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMax meet" role="img" aria-label={note[phase]}>
              <defs>
                <pattern id={sc + "dots"} width="16" height="16" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="1" fill="var(--ink)" opacity=".13" />
                </pattern>
                <pattern id={sc + "hatch"} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <line x1="0" y1="0" x2="0" y2="8" stroke="var(--ink)" strokeWidth="1.2" opacity=".22" />
                </pattern>
                <pattern id={sc + "chev"} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="7" height="14" fill="var(--yl)" />
                  <rect x="7" width="7" height="14" fill="var(--ink)" />
                </pattern>
              </defs>

              <rect x="0" y="-80" width="800" height="510" fill={`url(#${sc}dots)`} />
              <text x="400" y="-4" textAnchor="middle" fontSize="9" fontFamily="var(--mono)" fill="var(--ink3)" letterSpacing="2">FIG. 01 — CREDIT FULFILMENT, BAY 04 · NOT TO SCALE</text>
              {/* ceiling + lamps */}
              <line x1="0" y1="28" x2="800" y2="28" stroke="var(--ink)" strokeWidth="2" />
              {[150, 450].map((x) => (
                <g key={x}>
                  <line x1={x} y1="28" x2={x} y2="52" stroke="var(--ink)" strokeWidth="1.6" />
                  <path d={`M${x - 16} 64 L${x - 8} 52 L${x + 8} 52 L${x + 16} 64 Z`} fill="var(--ink)" />
                  <path d={`M${x - 16} 64 L${x - 70} 340 L${x + 70} 340 L${x + 16} 64 Z`} fill="var(--yl)" opacity=".1" />
                </g>
              ))}
              {/* sign */}
              <g transform="translate(300 84)">
                <rect x="0" y="0" width="190" height="34" fill="var(--ink)" />
                <text x="14" y="22" fontSize="14" fontWeight="700" fontFamily="var(--mono)" fill="var(--paper)" letterSpacing="2">CREDIT DEPOT</text>
                <rect x="146" y="7" width="36" height="20" fill="var(--or)" />
                <text x="164" y="21" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="var(--mono)" fill="var(--ink)">B04</text>
              </g>

              {/* floor */}
              <rect x="0" y={FLOOR} width="800" height="70" fill="var(--paper2)" />
              <rect x="0" y={FLOOR} width="800" height="70" fill={`url(#${sc}hatch)`} />
              <line x1="0" y1={FLOOR} x2="800" y2={FLOOR} stroke="var(--ink)" strokeWidth="2.4" />
              <line x1="225" y1={FLOOR + 6} x2="360" y2={FLOOR + 6} stroke="var(--ink)" strokeWidth="2" strokeDasharray="2 5" />
              <text x="228" y={FLOOR + 22} fontSize="8" fontFamily="var(--mono)" fill="var(--ink3)" letterSpacing="1">RAIL 01</text>

              {/* rack */}
              <rect x="30" y="110" width="174" height="250" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
              <text x="34" y="104" fontSize="8.5" fontFamily="var(--mono)" fill="var(--ink2)" letterSpacing="1">RACK A · CREDITS</text>
              {shelfY.map((y, r) => {
                const p = packs[r];
                return (
                  <g key={y}>
                    <line x1="30" y1={y} x2="204" y2={y} stroke="var(--ink)" strokeWidth="3" />
                    {[0, 1, 2].map((c) => {
                      const picked = r === row && c === 2 && (held || at(phase, "instock"));
                      if (picked) return <rect key={c} x={142} y={y - 42} width="52" height="42" fill={`url(#${sc}hatch)`} stroke="var(--ink)" strokeWidth="1.4" strokeDasharray="3 3" />;
                      const lit = r === row && (phase === "checking");
                      return (
                        <g key={c}>
                          <rect x={40 + c * 51} y={y - 42} width="48" height="42" fill={p?.color ?? "var(--paper2)"} stroke="var(--ink)" strokeWidth="2" />
                          <rect x={50 + c * 51} y={y - 30} width="28" height="14" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.4" />
                          <text x={64 + c * 51} y={y - 20} textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="var(--mono)" fill="var(--ink)">
                            {c === 0 && p ? short(p.credits) : "ABC"[r] + (c + 1)}
                          </text>
                          {lit && <rect x={40 + c * 51} y={y - 42} width="48" height="42" fill="none" stroke="var(--or)" strokeWidth="3" style={{ animation: "cs-pulse .5s infinite" }} />}
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              {/* bench + conveyor */}
              <rect x="370" y="282" width="166" height="12" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.2" />
              <line x1="372" y1="288" x2="534" y2="288" stroke="var(--ink)" strokeWidth="1.6" strokeDasharray="6 10" style={{ animation: pkg === "end" || phase === "approved" ? "cs-belt .3s linear infinite" : undefined }} />
              {[384, 520].map((x) => (
                <rect key={x} x={x} y="294" width="8" height="66" fill="var(--ink)" />
              ))}
              <path d="M536 282 L578 314 L578 322 L536 294 Z" fill="var(--paper2)" stroke="var(--ink)" strokeWidth="2" />
              <text x="440" y="312" fontSize="8" fontFamily="var(--mono)" fill="var(--ink3)" letterSpacing="1">PACK BENCH</text>

              {/* terminal */}
              <g transform="translate(374 232)">
                <rect x="0" y="12" width="44" height="38" rx="4" fill="var(--ink)" />
                <rect x="5" y="17" width="34" height="16" rx="2" fill="var(--scr)" />
                <text x="22" y="29" textAnchor="middle" fontSize="8.5" fontWeight="700" fontFamily="var(--mono)" fill={paid ? "var(--scr-ink)" : phase === "paying" ? "var(--yl)" : "var(--scr-ink)"}>
                  {phase === "paying" ? "···" : paid ? "PAID" : phase === "ready" ? currency + pack.price : "-- --"}
                </text>
                {[0, 1, 2].map((c) => (
                  <rect key={c} x={7 + c * 11} y="38" width="8" height="6" rx="1" fill="var(--paper2)" opacity=".7" />
                ))}
                {paid && (
                  <g style={{ transformBox: "fill-box", transformOrigin: "50% 100%", animation: "cs-print .9s steps(8) both" }}>
                    <path d="M8 12 L8 -26 L12 -29 L16 -26 L20 -29 L24 -26 L28 -29 L32 -26 L36 -29 L36 12 Z" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.4" />
                    {[0, 1, 2, 3].map((k) => (
                      <line key={k} x1="12" y1={-20 + k * 7} x2={k === 3 ? 32 : 26} y2={-20 + k * 7} stroke="var(--ink)" strokeWidth="1.4" />
                    ))}
                  </g>
                )}
              </g>

              {/* hatch + outside */}
              <rect x="604" y="226" width="56" height="134" fill="var(--paper2)" stroke="var(--ink)" strokeWidth="2.4" />
              <rect x="604" y="226" width="56" height="12" fill={`url(#${sc}chev)`} stroke="var(--ink)" strokeWidth="2" />
              <text x="632" y="252" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="var(--mono)" fill="var(--ink2)">EXIT</text>
              <g transform="translate(704 214)">
                <rect x="0" y="0" width="84" height="146" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2.4" />
                {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={r + "" + c} x={12 + c * 36} y={14 + r * 28} width="24" height="16" fill={(r + c) % 2 ? "var(--yl)" : "var(--paper2)"} stroke="var(--ink)" strokeWidth="1.6" />))}
                <rect x="28" y="104" width="28" height="42" fill="var(--ink)" />
                <circle cx="50" cy="126" r="2" fill="var(--yl)" />
                <line x1="84" y1="0" x2="84" y2="-30" stroke="var(--ink)" strokeWidth="2" />
                <path d="M84 -30 L104 -24 L84 -18 Z" fill="var(--or)" stroke="var(--ink)" strokeWidth="1.6" />
              </g>
              <g transform="translate(746 196)">
                <rect x={-(workspace.length * 3.2 + 10)} y="-11" width={workspace.length * 6.4 + 20} height="18" fill="var(--ink)" />
                <text x="0" y="2" textAnchor="middle" fontSize="9" fontWeight="700" fontFamily="var(--mono)" fill="var(--paper)">{workspace.toUpperCase()}</text>
              </g>

              {/* parcel */}
              {pkg !== "none" && (
                <g className="cs-mv" style={{ transform: `translate(${pkgPos[0]}px, ${pkgPos[1]}px)`, transitionDuration: pkgDur + "ms", transitionTimingFunction: phase === "shipping" ? "linear" : undefined }}>
                  <g style={{ animation: walking ? "cs-bob .34s ease-in-out infinite alternate" : undefined }}>
                    <rect x="-19" y="-28" width="38" height="28" fill="#c8955c" stroke="var(--ink)" strokeWidth="2" />
                    <rect x="-3" y="-28" width="6" height="28" fill={color} stroke="var(--ink)" strokeWidth="1.2" />
                    <g style={{ transformBox: "fill-box", transformOrigin: "0% 100%", animation: phase === "delivered" ? "cs-lid .5s cubic-bezier(.3,1.5,.5,1) forwards" : undefined }}>
                      <rect x="-21" y="-33" width="42" height="6" fill="#b37f48" stroke="var(--ink)" strokeWidth="2" />
                    </g>
                    {phase !== "packing" && <rect x="6" y="-20" width="10" height="7" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1" />}
                  </g>
                  {phase === "packing" &&
                    [0, 1, 2, 3, 4].map((k) => (
                      <g key={k} transform={`translate(${(k % 3) * 9 - 9} -36)`}>
                        <rect x="-4" y="-4" width="8" height="8" fill={color} stroke="var(--ink)" strokeWidth="1.2" style={{ animation: `cs-drop .55s ${k * 0.17}s ease-in infinite` }} />
                      </g>
                    ))}
                  {phase === "delivered" &&
                    Array.from({ length: 16 }, (_, k) => {
                      const a = -Math.PI / 2 + (k - 7.5) * 0.17;
                      const r = 50 + (k % 4) * 16;
                      return <rect key={k} x="-4" y="-38" width="8" height="8" fill={k % 3 ? color : "var(--or)"} stroke="var(--ink)" strokeWidth="1.2" style={{ ["--dx" as any]: Math.cos(a) * r + "px", ["--dy" as any]: Math.sin(a) * r + "px", ["--r" as any]: k * 40 + "deg", animation: `cs-burst 1.1s ${k * 0.03}s cubic-bezier(.2,.8,.3,1) both` } as React.CSSProperties} />;
                    })}
                </g>
              )}

              {/* D-2 courier */}
              <g className="cs-mv" style={{ transform: `translate(${courierX}px, ${FLOOR}px)`, transitionDuration: (walking ? T(2800) : T(600)) + "ms", transitionTimingFunction: walking ? "linear" : undefined }}>
                <Courier walking={walking} flag={at(phase, "approved")} />
              </g>
              {phase === "arrived" && (
                <g transform={`translate(${courierX - 64} ${FLOOR - 108})`}>
                  <g style={{ animation: "cs-in .35s both" }}>
                    <rect x="0" y="0" width="78" height="24" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
                    <path d="M56 24 L64 34 L66 24" fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />
                    <text x="39" y="16" textAnchor="middle" fontSize="9" fontWeight="700" fontFamily="var(--mono)" fill="var(--ink)">SIGN PLS ✎</text>
                  </g>
                </g>
              )}

              {/* R-07 picker */}
              <g className="cs-mv" style={{ transform: `translate(${robotX}px, ${FLOOR}px)`, transitionDuration: T(800) + "ms" }}>
                <g style={{ transform: flip ? "scaleX(-1)" : "scaleX(1)", transition: "transform .35s" }}>
                  <Picker arm={arm} hold={held} holdColor={color} face={face} flip={flip} />
                </g>
              </g>

              {/* Q-1 drone */}
              <g className="cs-mv" style={{ transform: `translate(${droneX}px, ${droneY}px)`, transitionDuration: T(900) + "ms" }}>
                <Drone beam={beam} />
                <g transform="translate(18 -26)">
                  <line x1="-6" y1="14" x2="0" y2="4" stroke="var(--ink)" strokeWidth="1" />
                  <text x="2" y="2" fontSize="8" fontFamily="var(--mono)" fill="var(--ink2)">Q-1</text>
                </g>
              </g>

              {/* stamp */}
              {phase === "delivered" && (
                <g transform="translate(650 150)">
                  <g style={{ transformBox: "fill-box", transformOrigin: "50% 50%", animation: "cs-pop .45s .25s cubic-bezier(.2,.9,.3,1.3) both" }}>
                    <rect x="-70" y="-20" width="140" height="40" fill="none" stroke="var(--or)" strokeWidth="3" />
                    <rect x="-64" y="-14" width="128" height="28" fill="none" stroke="var(--or)" strokeWidth="1.2" />
                    <text x="0" y="6" textAnchor="middle" fontSize="16" fontWeight="700" fontFamily="var(--mono)" fill="var(--or)" letterSpacing="3">DELIVERED</text>
                  </g>
                </g>
              )}

              {/* registration marks */}
              {[
                [10, -66, 1, 1],
                [790, -66, -1, 1],
              ].map(([x, y, sx, sy], k) => (
                <path key={k} d={`M${x} ${y + 14 * sy} L${x} ${y} L${x + 14 * sx} ${y}`} fill="none" stroke="var(--ink)" strokeWidth="1.4" opacity=".5" />
              ))}
            </svg>
          </div>

          {/* status strip */}
          <div className="relative flex items-center gap-3 border-t-[1.5px] px-4 py-2.5 text-[11.5px] lg:absolute lg:inset-x-0 lg:bottom-0" style={{ ...mono, borderColor: "var(--ink)", background: "var(--paper)" }}>
            <span className="h-2.5 w-2.5 shrink-0" style={{ background: phase === "delivered" ? "var(--good)" : busy ? "var(--or)" : "var(--ink3)", animation: busy ? "cs-pulse .8s infinite" : undefined }} />
            <span key={phase} className="cs-in truncate uppercase tracking-[0.06em]">{note[phase]}</span>
            <span className="ml-auto shrink-0" style={{ color: "var(--ink3)" }}>
              ORD №{orderNo}
            </span>
          </div>
        </div>

        {/* ── slip ── */}
        <aside className="cs-scroll relative flex flex-col border-t-[1.5px] lg:h-[540px] lg:overflow-y-auto lg:border-l-[1.5px] lg:border-t-0" style={{ borderColor: "var(--ink)", background: "var(--paper)" }}>
          <div className="flex items-baseline justify-between border-b-[1.5px] px-5 py-3 text-[10.5px] uppercase tracking-[0.12em]" style={{ ...mono, borderColor: "var(--ink)" }}>
            <span className="font-bold">Order slip</span>
            <span style={{ color: "var(--ink3)" }}>№ {orderNo}</span>
          </div>
          {/* checklist */}
          <ol className="grid grid-cols-5 border-b-[1.5px]" style={{ borderColor: "var(--ink)" }}>
            {STEPS.map((s, i) => {
              const done = at(phase, s.done) && !!stamps[s.id];
              const active = at(phase, s.from) && !done;
              return (
                <li key={s.id} className="flex flex-col gap-1 px-2 py-2.5" style={{ borderLeft: i ? "1.5px solid var(--ink)" : undefined, background: active ? "var(--yl)" : undefined, color: active ? "#1b1a17" : undefined }}>
                  <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase" style={mono}>
                    <span className="grid h-3.5 w-3.5 place-items-center border-[1.5px] text-[9px] leading-none" style={{ borderColor: "currentColor", background: done ? "var(--ink)" : undefined, color: done ? "var(--paper)" : undefined }}>
                      {done ? "✓" : ""}
                    </span>
                    {s.label}
                  </span>
                  <span className="text-[8.5px] tabular-nums" style={{ ...mono, opacity: 0.55 }}>
                    {stamps[s.id] ?? (active ? <span style={{ animation: "cs-caret 1s infinite" }}>▍</span> : "--:--:--")}
                  </span>
                </li>
              );
            })}
          </ol>

          <div className="flex flex-1 flex-col p-5">
            {(phase === "idle" || phase === "checking" || phase === "instock" || phase === "packing") && (
              <div className="cs-in flex flex-1 flex-col">
                <div className="text-[30px] leading-none" style={{ fontFamily: "var(--serif)" }}>
                  Top up {unit}
                </div>
                <div className="mt-1.5 text-[12px]" style={{ color: "var(--ink2)" }}>
                  Packed by R-07. Walked over by D-2. Never expire.
                </div>
                <div className="mt-4 flex flex-col">
                  {packs.map((p, i) => {
                    const on = p.id === packId;
                    return (
                      <button key={p.id} type="button" disabled={phase !== "idle"} onClick={() => setPackId(p.id)} aria-pressed={on} className="group relative flex items-center gap-3 py-3 text-left outline-none focus-visible:ring-2 disabled:cursor-default" style={{ borderTop: i ? "1px dashed var(--ink3)" : undefined, opacity: phase !== "idle" && !on ? 0.35 : 1 }}>
                        <span className="grid h-5 w-5 shrink-0 place-items-center border-[1.5px]" style={{ borderColor: "var(--ink)", background: on ? "var(--ink)" : "var(--paper)" }}>
                          {on && <span className="h-2 w-2" style={{ background: "var(--or)" }} />}
                        </span>
                        <span className="h-8 w-2 shrink-0 border-[1.5px]" style={{ background: p.color, borderColor: "var(--ink)" }} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="text-[17px] font-semibold tabular-nums tracking-[-0.02em]">{p.credits.toLocaleString()}</span>
                            {p.tag && (
                              <span className="border-[1.5px] px-1 py-px text-[8.5px] font-bold uppercase tracking-[0.08em]" style={{ ...mono, borderColor: "var(--or)", color: "var(--or)", transform: "rotate(-3deg)" }}>
                                {p.tag}
                              </span>
                            )}
                          </span>
                          <span className="block text-[10.5px] uppercase tracking-[0.08em]" style={{ ...mono, color: "var(--ink3)" }}>
                            {p.name} · {currency}
                            {((p.price / p.credits) * 1000).toFixed(2)}/1K
                          </span>
                        </span>
                        <span className="text-[18px] font-semibold tabular-nums">
                          {currency}
                          {p.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-auto pt-4">
                  <button type="button" onClick={buy} disabled={phase !== "idle"} className="cs-btn flex h-12 w-full items-center justify-between px-4 text-[13px] font-bold uppercase tracking-[0.1em] outline-none focus-visible:ring-2" style={{ ...mono, background: "var(--or)", color: "#1b1a17" }}>
                    <span>{phase === "idle" ? "Place order" : "Robots working…"}</span>
                    <span>
                      {currency}
                      {pack.price} →
                    </span>
                  </button>
                </div>
              </div>
            )}

            {(phase === "ready" || phase === "paying") && (
              <div className="cs-in flex flex-1 flex-col">
                <div className="text-[30px] leading-none" style={{ fontFamily: "var(--serif)" }}>
                  Checkout
                </div>
                <div className="mt-4 border-[1.5px] p-3.5" style={{ borderColor: "var(--ink)" }}>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[13px] font-semibold">{pack.credits.toLocaleString()} {unit}</span>
                    <span className="text-[13px] font-semibold tabular-nums">{currency}{pack.price.toFixed(2)}</span>
                  </div>
                  <div className="mt-1 flex justify-between text-[10.5px] uppercase tracking-[0.08em]" style={{ ...mono, color: "var(--ink3)" }}>
                    <span>Courier D-2</span>
                    <span>Free</span>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between border-t-[1.5px] pt-2" style={{ borderColor: "var(--ink)" }}>
                    <span className="text-[11px] font-bold uppercase tracking-[0.1em]" style={mono}>Total</span>
                    <span className="text-[22px] font-semibold tabular-nums tracking-[-0.02em]">{currency}{pack.price.toFixed(2)}</span>
                  </div>
                </div>
                <div className="mt-4 text-[10.5px] font-bold uppercase tracking-[0.12em]" style={mono}>Pay with</div>
                <div className="mt-2 flex flex-col gap-2">
                  {cards.map((c) => {
                    const on = c.id === cardId;
                    return (
                      <button key={c.id} type="button" disabled={phase === "paying"} onClick={() => setCardId(c.id)} aria-pressed={on} className="flex items-center gap-3 border-[1.5px] px-3 py-2.5 text-left outline-none focus-visible:ring-2" style={{ borderColor: "var(--ink)", background: on ? "var(--paper2)" : "var(--paper)", boxShadow: on ? "3px 3px 0 var(--ink)" : undefined }}>
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-[1.5px]" style={{ borderColor: "var(--ink)" }}>
                          {on && <span className="h-2.5 w-2.5 rounded-full" style={{ background: "var(--or)" }} />}
                        </span>
                        <span className="flex-1 text-[13px] font-medium">{c.brand}</span>
                        <span className="text-[12px] tabular-nums" style={mono}>•••• {c.last4}</span>
                        <span className="text-[10.5px]" style={{ ...mono, color: "var(--ink3)" }}>{c.exp}</span>
                      </button>
                    );
                  })}
                </div>
                {err && <div className="mt-2 text-[12px]" style={{ ...mono, color: "var(--bad)" }}>{err}</div>}
                <div className="mt-auto flex flex-col gap-2 pt-4">
                  <button type="button" onClick={pay} disabled={phase === "paying"} className="cs-btn flex h-12 w-full items-center justify-between px-4 text-[13px] font-bold uppercase tracking-[0.1em] outline-none focus-visible:ring-2" style={{ ...mono, background: "var(--or)", color: "#1b1a17" }}>
                    <span>{phase === "paying" ? "Authorising…" : "Pay now"}</span>
                    <span>
                      {currency}
                      {pack.price.toFixed(2)} →
                    </span>
                  </button>
                  <button type="button" onClick={reset} disabled={phase === "paying"} className="h-8 text-[11px] uppercase tracking-[0.1em] underline-offset-4 hover:underline disabled:opacity-40" style={{ ...mono, color: "var(--ink2)" }}>
                    Cancel order
                  </button>
                </div>
              </div>
            )}

            {(phase === "approved" || phase === "shipping") && (
              <div className="cs-in flex flex-1 flex-col">
                <div className="text-[30px] leading-none" style={{ fontFamily: "var(--serif)" }}>
                  Paid, thank you.
                </div>
                <div className="relative mt-4 border-[1.5px] px-4 pb-5 pt-3 text-[11.5px] leading-[1.75]" style={{ ...mono, borderColor: "var(--ink)", background: "var(--paper2)" }}>
                  <div className="text-center font-bold tracking-[0.2em]">CREDIT DEPOT B04</div>
                  <div className="text-center" style={{ color: "var(--ink3)" }}>{new Date().toLocaleString()}</div>
                  <div className="my-1.5 border-t border-dashed" style={{ borderColor: "var(--ink3)" }} />
                  <div className="flex justify-between"><span>{pack.name.toUpperCase()} ×1</span><span>{currency}{pack.price.toFixed(2)}</span></div>
                  <div className="flex justify-between" style={{ color: "var(--ink3)" }}><span>{pack.credits.toLocaleString()} CR</span><span>{card.brand.toUpperCase()} {card.last4}</span></div>
                  <div className="my-1.5 border-t border-dashed" style={{ borderColor: "var(--ink3)" }} />
                  <div className="flex justify-between font-bold"><span>TOTAL</span><span>{currency}{pack.price.toFixed(2)}</span></div>
                  <span className="absolute -bottom-[7px] left-0 right-0 h-3" style={{ background: "linear-gradient(-45deg, var(--paper) 5px, transparent 0), linear-gradient(45deg, var(--paper) 5px, transparent 0)", backgroundSize: "10px 10px", backgroundPosition: "0 4px" }} />
                </div>
                <div className="mt-5 text-[10.5px] font-bold uppercase tracking-[0.12em]" style={mono}>Courier</div>
                <div className="mt-2 border-[1.5px] p-3" style={{ borderColor: "var(--ink)" }}>
                  <div className="flex justify-between text-[11px] uppercase" style={mono}>
                    <span>D-2 · walker</span>
                    <span style={{ color: "var(--or)" }}>{phase === "shipping" ? "En route" : "Loading"}</span>
                  </div>
                  <div className="relative mt-2.5 h-3 border-[1.5px]" style={{ borderColor: "var(--ink)" }}>
                    <div className="absolute inset-y-0 left-0" style={{ width: phase === "shipping" ? "100%" : "6%", transition: `width ${T(2800)}ms linear`, background: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8'><path d='M0 8L8 0' stroke='black' stroke-width='2'/></svg>"), var(--or)` }} />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[9.5px] uppercase" style={{ ...mono, color: "var(--ink3)" }}>
                    <span>Bay 04</span>
                    <span>{workspace}</span>
                  </div>
                </div>
              </div>
            )}

            {phase === "arrived" && (
              <div className="cs-in flex flex-1 flex-col">
                <div className="text-[30px] leading-none" style={{ fontFamily: "var(--serif)" }}>
                  Sign here, please.
                </div>
                <div className="mt-1.5 text-[12px]" style={{ color: "var(--ink2)" }}>
                  D-2 is at the door of {workspace} with {pack.credits.toLocaleString()} {unit}.
                </div>
                <div className="relative mt-4 h-[150px] border-[1.5px]" style={{ borderColor: "var(--ink)", background: "var(--paper2)" }}>
                  <canvas ref={pad} className="absolute inset-0 h-full w-full touch-none" style={{ color: "var(--ink)", cursor: "crosshair" }} aria-label="Signature pad" />
                  <span className="pointer-events-none absolute bottom-7 left-4 text-[22px] font-bold" style={{ fontFamily: "var(--serif)" }}>✕</span>
                  <div className="pointer-events-none absolute bottom-8 left-10 right-4 border-b-[1.5px]" style={{ borderColor: "var(--ink)" }} />
                  <span className="pointer-events-none absolute bottom-2 left-10 text-[9.5px] uppercase tracking-[0.12em]" style={{ ...mono, color: "var(--ink3)" }}>Recipient signature</span>
                  <button type="button" onClick={clearPad} className="absolute right-2 top-2 border-[1.5px] px-2 py-0.5 text-[10px] uppercase" style={{ ...mono, borderColor: "var(--ink)", background: "var(--paper)" }}>
                    Clear
                  </button>
                </div>
                <div className="mt-auto pt-4">
                  <button type="button" onClick={sign} disabled={inked < 60} className="cs-btn flex h-12 w-full items-center justify-between px-4 text-[13px] font-bold uppercase tracking-[0.1em] outline-none focus-visible:ring-2" style={{ ...mono, background: "var(--ink)", color: "var(--paper)" }}>
                    <span>Accept delivery</span>
                    <span>✓</span>
                  </button>
                </div>
              </div>
            )}

            {phase === "delivered" && (
              <div className="cs-in flex flex-1 flex-col">
                <div className="text-[30px] leading-none" style={{ fontFamily: "var(--serif)" }}>
                  All yours.
                </div>
                <div className="mt-1.5 text-[12px]" style={{ color: "var(--ink2)" }}>
                  Signed, delivered and added to {workspace}.
                </div>
                <div className="relative mt-6 border-[1.5px] p-4" style={{ borderColor: "var(--ink)" }}>
                  <div className="text-[10.5px] font-bold uppercase tracking-[0.12em]" style={mono}>Balance</div>
                  <div className="mt-1 text-[46px] font-semibold leading-none tabular-nums tracking-[-0.04em]">{shown.toLocaleString()}</div>
                  <div className="mt-1 text-[11px] uppercase" style={{ ...mono, color: "var(--good)" }}>+{pack.credits.toLocaleString()} {unit}</div>
                  <span className="absolute -right-2 -top-4 border-[2.5px] px-2 py-1 text-[11px] font-bold uppercase tracking-[0.16em]" style={{ ...mono, borderColor: "var(--or)", color: "var(--or)", background: "var(--paper)", transform: "rotate(8deg)" }}>
                    Received
                  </span>
                </div>
                <div className="mt-auto pt-4">
                  <button type="button" onClick={reset} className="cs-btn flex h-12 w-full items-center justify-between px-4 text-[13px] font-bold uppercase tracking-[0.1em] outline-none focus-visible:ring-2" style={{ ...mono, background: "var(--paper)", color: "var(--ink)" }}>
                    <span>New order</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default CreditShop;
