"use client";

import { useId, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, Eye, EyeOff, Nfc, RotateCcw, Snowflake, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WalletCardTheme {
  id: string;
  name: string;
  /** Tailwind gradient classes for the card face */
  gradient: string;
  /** Tailwind bg class for the theme dot */
  dot: string;
}

export interface WalletCardFlipProps {
  holder?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
  balance?: number;
  currency?: string;
  monthlyChange?: number;
  themes?: WalletCardTheme[];
  defaultThemeId?: string;
  className?: string;
}

const DEFAULT_THEMES: WalletCardTheme[] = [
  {
    id: "midnight",
    name: "Midnight",
    gradient: "from-zinc-900 via-zinc-800 to-zinc-700",
    dot: "bg-zinc-900 dark:bg-zinc-600",
  },
  {
    id: "aurora",
    name: "Aurora",
    gradient: "from-indigo-600 via-violet-500 to-sky-400",
    dot: "bg-violet-500",
  },
  {
    id: "sunset",
    name: "Sunset",
    gradient: "from-rose-500 via-orange-400 to-amber-300",
    dot: "bg-orange-400",
  },
  {
    id: "mint",
    name: "Mint",
    gradient: "from-emerald-600 via-teal-500 to-cyan-400",
    dot: "bg-teal-500",
  },
];

function Chip() {
  return (
    <div className="relative h-8 w-11 overflow-hidden rounded-md bg-gradient-to-br from-amber-100 via-amber-300 to-amber-500 shadow-inner ring-1 ring-black/10">
      <span className="absolute inset-y-0 left-1/3 w-px bg-amber-700/30" />
      <span className="absolute inset-y-0 right-1/3 w-px bg-amber-700/30" />
      <span className="absolute inset-x-0 top-1/2 h-px bg-amber-700/30" />
      <span className="absolute left-1/2 top-1/2 h-3.5 w-3 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-amber-700/30" />
    </div>
  );
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-zinc-500 dark:focus-visible:ring-offset-zinc-900";

export function WalletCardFlip({
  holder = "Amelia Hart",
  cardNumber = "5284 9170 3362 4829",
  expiry = "09/29",
  cvv = "382",
  balance = 12480.5,
  currency = "USD",
  monthlyChange = 2.4,
  themes = DEFAULT_THEMES,
  defaultThemeId,
  className,
}: WalletCardFlipProps) {
  const uid = useId();
  const [themeId, setThemeId] = useState(defaultThemeId ?? themes[0]?.id);
  const [flipped, setFlipped] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [showNumber, setShowNumber] = useState(false);
  const [showBalance, setShowBalance] = useState(true);
  const [cvvVisible, setCvvVisible] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const theme = themes.find((t) => t.id === themeId) ?? themes[0];

  // Tilt + shine
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [10, -10]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-12, 12]), { stiffness: 200, damping: 20 });
  const shineX = useTransform(mx, (v) => `${v * 100}%`);
  const shineY = useTransform(my, (v) => `${v * 100}%`);
  const shine = useMotionTemplate`radial-gradient(circle at ${shineX} ${shineY}, rgba(255,255,255,0.38), rgba(255,255,255,0) 55%)`;

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((t) => (t === msg ? null : t)), 1600);
  };

  const last4 = cardNumber.replace(/\s/g, "").slice(-4);
  const masked = `•••• •••• •••• ${last4}`;
  const formattedBalance = new Intl.NumberFormat("en-US", { style: "currency", currency }).format(balance);

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      {/* Card stage */}
      <div className="[perspective:1200px]" onMouseMove={onMove} onMouseLeave={onLeave}>
        <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="relative">
          <motion.div
            className="relative aspect-[1.586] w-full cursor-pointer"
            style={{ transformStyle: "preserve-3d" }}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 120, damping: 18 }}
            onClick={() => setFlipped((f) => !f)}
          >
            {/* Front */}
            <div
              className={cn(
                "absolute inset-0 overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-[0_18px_40px_-16px_rgba(0,0,0,0.55)] ring-1 ring-black/5 transition-[filter] duration-500 [backface-visibility:hidden] dark:ring-white/10",
                theme?.gradient,
                frozen && "grayscale-[0.85] brightness-90",
              )}
            >
              <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-white/10" />
              <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-black/10" />
              <motion.div className="pointer-events-none absolute inset-0" style={{ background: shine }} />

              <div className="relative flex h-full flex-col justify-between">
                <div className="flex items-start justify-between">
                  <span className="text-lg font-bold italic tracking-[0.2em]">NOVA</span>
                  <Nfc className="h-6 w-6 text-white/80" />
                </div>
                <div className="flex items-center gap-3">
                  <Chip />
                </div>
                <div>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={showNumber ? "full" : "masked"}
                      initial={{ opacity: 0, filter: "blur(4px)" }}
                      animate={{ opacity: 1, filter: "blur(0px)" }}
                      exit={{ opacity: 0, filter: "blur(4px)" }}
                      transition={{ duration: 0.2 }}
                      className="font-mono text-[17px] tracking-[0.14em] [text-shadow:0_1px_2px_rgba(0,0,0,0.25)]"
                    >
                      {showNumber ? cardNumber : masked}
                    </motion.p>
                  </AnimatePresence>
                  <div className="mt-2.5 flex items-end justify-between">
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-white/60">Card holder</p>
                      <p className="text-sm font-medium tracking-wide">{holder}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] uppercase tracking-widest text-white/60">Expires</p>
                      <p className="font-mono text-sm">{expiry}</p>
                    </div>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {frozen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 grid place-items-center bg-white/10 backdrop-blur-[2px]"
                  >
                    <motion.span
                      initial={{ scale: 0.7, y: 6 }}
                      animate={{ scale: 1, y: 0 }}
                      className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-sky-700 shadow-lg"
                    >
                      <Snowflake className="h-3.5 w-3.5" /> Card frozen
                    </motion.span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Back */}
            <div
              className={cn(
                "absolute inset-0 overflow-hidden rounded-2xl bg-gradient-to-br text-white shadow-[0_18px_40px_-16px_rgba(0,0,0,0.55)] ring-1 ring-black/5 [backface-visibility:hidden] [transform:rotateY(180deg)] dark:ring-white/10",
                theme?.gradient,
                frozen && "grayscale-[0.85] brightness-90",
              )}
            >
              <motion.div className="pointer-events-none absolute inset-0" style={{ background: shine }} />
              <div className="mt-5 h-10 w-full bg-zinc-950/85" />
              <div className="relative mt-4 flex items-center gap-3 px-5">
                <div className="h-8 flex-1 rounded bg-[repeating-linear-gradient(45deg,rgba(255,255,255,0.9)_0_6px,rgba(255,255,255,0.75)_6px_12px)]" />
                <button
                  type="button"
                  aria-label={cvvVisible ? "Hide security code" : "Reveal security code"}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCvvVisible((v) => !v);
                  }}
                  onMouseEnter={() => setCvvVisible(true)}
                  onMouseLeave={() => setCvvVisible(false)}
                  className={cn(
                    "flex h-8 w-16 items-center justify-center rounded bg-white font-mono text-sm font-semibold text-zinc-900",
                    focusRing,
                  )}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={cvvVisible ? "v" : "h"}
                      initial={{ rotateX: 90, opacity: 0 }}
                      animate={{ rotateX: 0, opacity: 1 }}
                      exit={{ rotateX: -90, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      {cvvVisible ? cvv : "•••"}
                    </motion.span>
                  </AnimatePresence>
                </button>
              </div>
              <p className="mt-1.5 px-5 text-right text-[9px] uppercase tracking-widest text-white/60">
                Hover or tap to reveal CVV
              </p>
              <div className="absolute inset-x-5 bottom-4 flex items-end justify-between">
                <p className="max-w-[70%] text-[8px] leading-snug text-white/60">
                  This card is issued by Nova Financial and remains its property. If found, please return to any
                  Nova branch.
                </p>
                <span className="text-sm font-bold italic tracking-[0.2em]">NOVA</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Controls row */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Card theme">
          {themes.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={t.id === theme?.id}
              aria-label={`${t.name} theme`}
              onClick={() => setThemeId(t.id)}
              className={cn("relative grid h-6 w-6 place-items-center rounded-full", focusRing)}
            >
              {t.id === theme?.id && (
                <motion.span
                  layoutId={`${uid}-theme`}
                  className="absolute inset-0 rounded-full border-2 border-zinc-900 dark:border-zinc-100"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className={cn("h-4 w-4 rounded-full ring-1 ring-black/10 dark:ring-white/10", t.dot)} />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={showNumber ? "Hide card number" : "Show card number"}
            aria-pressed={showNumber}
            onClick={() => setShowNumber((s) => !s)}
            className={cn(
              "grid h-8 w-8 place-items-center rounded-lg border border-zinc-200 text-zinc-500 transition-colors hover:bg-zinc-50 hover:text-zinc-800 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100",
              focusRing,
            )}
          >
            {showNumber ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <button
            type="button"
            aria-label={flipped ? "Show front of card" : "Show back of card"}
            onClick={() => setFlipped((f) => !f)}
            className={cn(
              "flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50",
              focusRing,
            )}
          >
            <motion.span animate={{ rotate: flipped ? -180 : 0 }} transition={{ duration: 0.4 }}>
              <RotateCcw className="h-3.5 w-3.5" />
            </motion.span>
            Flip
          </button>
        </div>
      </div>

      {/* Balance */}
      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Available balance
          </p>
          <div className="mt-0.5 flex items-center gap-2">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={showBalance ? "shown" : "hidden"}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="text-2xl font-semibold tracking-tight tabular-nums text-zinc-900 dark:text-zinc-50"
              >
                {showBalance ? formattedBalance : "••••••"}
              </motion.p>
            </AnimatePresence>
            <button
              type="button"
              aria-label={showBalance ? "Hide balance" : "Show balance"}
              onClick={() => setShowBalance((s) => !s)}
              className={cn(
                "grid h-6 w-6 place-items-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200",
                focusRing,
              )}
            >
              {showBalance ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          {toast ? (
            <motion.span
              key="toast"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="rounded-full bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
            >
              {toast}
            </motion.span>
          ) : (
            <motion.span
              key="trend"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
            >
              <TrendingUp className="h-3 w-3" />+{monthlyChange}% this month
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Actions */}
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[
          { id: "send", label: "Send", icon: ArrowUpRight, onClick: () => flash("Send money opened") },
          { id: "request", label: "Request", icon: ArrowDownLeft, onClick: () => flash("Request link created") },
        ].map(({ id, label, icon: Icon, onClick }) => (
          <motion.button
            key={id}
            type="button"
            whileTap={{ scale: frozen ? 1 : 0.96 }}
            disabled={frozen}
            onClick={onClick}
            className={cn(
              "flex flex-col items-center gap-1 rounded-2xl border border-zinc-200 bg-zinc-50/60 py-2.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-zinc-50/60",
              "dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:disabled:hover:bg-zinc-950/40",
              focusRing,
            )}
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-white shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-800 dark:ring-zinc-700">
              <Icon className="h-3.5 w-3.5" />
            </span>
            {label}
          </motion.button>
        ))}
        <motion.button
          type="button"
          role="switch"
          aria-checked={frozen}
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            setFrozen((f) => !f);
            flash(frozen ? "Card unfrozen" : "Card frozen");
          }}
          className={cn(
            "flex flex-col items-center gap-1 rounded-2xl border py-2.5 text-xs font-medium transition-colors",
            frozen
              ? "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300"
              : "border-zinc-200 bg-zinc-50/60 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950/40 dark:text-zinc-200 dark:hover:bg-zinc-800",
            focusRing,
          )}
        >
          <span
            className={cn(
              "grid h-7 w-7 place-items-center rounded-full shadow-sm ring-1 transition-colors",
              frozen
                ? "bg-sky-500 text-white ring-sky-500"
                : "bg-white ring-zinc-200 dark:bg-zinc-800 dark:ring-zinc-700",
            )}
          >
            <motion.span animate={{ rotate: frozen ? 180 : 0 }} transition={{ type: "spring", stiffness: 200, damping: 14 }}>
              <Snowflake className="h-3.5 w-3.5" />
            </motion.span>
          </span>
          {frozen ? "Unfreeze" : "Freeze"}
        </motion.button>
      </div>
    </div>
  );
}

export default WalletCardFlip;
