"use client";

/**
 * GlassWalletCard
 *
 * An animated wallet card: a rolling odometer balance, a row of contacts,
 * the latest transaction with an expandable history, and Send / Receive
 * actions. Sending opens an in-card sheet with quick amounts and a success
 * state. Colours come from the shadcn theme (light and dark), plus one accent.
 *
 * Dependencies: framer-motion, lucide-react, and the `cn` helper from "@/lib/utils".
 *
 * @example
 * <GlassWalletCard
 *   owner={{ name: "Mira", avatar: "👩🏻‍🦰" }}
 *   balance={52002.5}
 *   contacts={[{ id: "leo", name: "Leo", avatar: "🧑🏿‍🦱" }]}
 *   transactions={[{ id: "t1", title: "Studio Pro", amount: -60, date: new Date() }]}
 *   onSend={async ({ contact, amount }) => api.send(contact.id, amount)}
 *   onReceive={() => openRequestFlow()}
 * />
 */

import * as React from "react";
import { AnimatePresence, MotionConfig, motion, type MotionStyle } from "framer-motion";
import { ArrowDown, ArrowDownUp, ArrowUp, EyeOff, Eye, Info, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* ----------------------------------------------------------------------------
 * Types
 * ------------------------------------------------------------------------- */

export interface WalletPerson {
  /** Display name. */
  name: string;
  /** Avatar content: an emoji, an <img>, initials or any node. */
  avatar: React.ReactNode;
  /** Background colour behind the avatar (any CSS colour). Defaults to the muted theme colour. */
  color?: string;
}

export interface WalletContact extends WalletPerson {
  /** Stable id, used for selection and passed back in `onSend`. */
  id: string;
}

export interface WalletTransaction {
  id: string;
  /** Merchant or person name. */
  title: string;
  /** Signed amount in the base currency: negative for money out, positive for money in. */
  amount: number;
  /** When it happened. */
  date: Date | string | number;
  /** Icon or avatar shown in the round badge. */
  icon?: React.ReactNode;
  /** Badge background colour (any CSS colour). */
  color?: string;
}

export interface WalletCurrency {
  /** ISO 4217 code, for example "USD" or "EUR". */
  code: string;
  /** Multiplier from the base currency. The first currency should be 1. */
  rate: number;
}

export interface WalletLabels {
  balance: string;
  balanceInfo: string;
  lastTransaction: string;
  viewAll: string;
  showLess: string;
  send: string;
  receive: string;
  sendingTo: string;
  close: string;
  hideBalance: string;
  showBalance: string;
  switchCurrency: string;
  chooseRecipient: string;
  sendError: string;
  leftAfter: (formatted: string) => string;
  sendAmount: (formatted: string) => string;
  sent: (formatted: string, name: string) => string;
  received: (name: string, formatted: string) => string;
}

export interface GlassWalletCardProps {
  /** The account holder shown at the top. */
  owner: WalletPerson;
  /** Current balance in the base currency. Controlled by the parent. */
  balance: number;
  /** People you can send to. The first is used when nobody is selected. */
  contacts: WalletContact[];
  /** Newest first. The first item is the "last transaction"; up to `historyLength` more show when expanded. */
  transactions: WalletTransaction[];
  /** Currencies the switch button cycles through. Defaults to USD only (the switch is hidden). */
  currencies?: WalletCurrency[];
  /** Locale for number and date formatting. */
  locale?: string;
  /** Quick amounts offered in the send sheet, in the base currency. */
  quickAmounts?: number[];
  /** How many older transactions to show when the history is expanded. */
  historyLength?: number;
  /** Accent colour as an HSL triple without `hsl()`, for example "262 83% 58%". */
  accent?: string;
  /** Start with the balance blurred. */
  defaultHidden?: boolean;
  /** Roll the balance up from zero when the card mounts. */
  animateOnMount?: boolean;
  /** Called when the user confirms a payment. Return a promise to show a loading state; throw to show an error. */
  onSend?: (payment: { contact: WalletContact; amount: number }) => void | Promise<void>;
  /** Called when the user presses Receive. The button is hidden without it. */
  onReceive?: () => void;
  /** Override any text, for example to translate the card. */
  labels?: Partial<WalletLabels>;
  className?: string;
}

const DEFAULT_LABELS: WalletLabels = {
  balance: "Your balance",
  balanceInfo: "Available to send right now. Pending payments are not included.",
  lastTransaction: "Last transaction",
  viewAll: "View all",
  showLess: "Show less",
  send: "Send",
  receive: "Receive",
  sendingTo: "Sending to",
  close: "Close",
  hideBalance: "Hide balance",
  showBalance: "Show balance",
  switchCurrency: "Switch currency",
  chooseRecipient: "Choose who to pay",
  sendError: "That didn't go through. Try again.",
  leftAfter: (v) => `${v} left after this`,
  sendAmount: (v) => `Send ${v}`,
  sent: (v, name) => `${v} sent to ${name}`,
  received: (name, v) => `${name} sent you ${v}`,
};

const EASE = [0.22, 1, 0.36, 1] as const;

/* ----------------------------------------------------------------------------
 * Small pieces
 * ------------------------------------------------------------------------- */

/** Round avatar or icon badge. Pass `size` in px, or size it with `className` (for responsive sizes). */
/**
 * Fine engraved line work, like the guilloche on a banknote. Drawn once from a few
 * rose curves, so it scales crisply and costs nothing at runtime.
 */
function Guilloche() {
  const paths = React.useMemo(() => {
    const out: string[] = [];
    const rose = (cx: number, cy: number, r: number, amp: number, petals: number, phase: number) => {
      let d = "";
      for (let i = 0; i <= 360; i++) {
        const a = (i / 360) * Math.PI * 2;
        const rr = r + amp * Math.sin(petals * a + phase);
        d += `${i ? "L" : "M"}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
      }
      return d + "Z";
    };
    for (let k = 0; k < 14; k++) out.push(rose(330, 40, 70 + k * 7, 9, 18, k * 0.45));
    for (let k = 0; k < 9; k++) {
      let d = "";
      for (let x = -10; x <= 410; x += 4) d += `${x === -10 ? "M" : "L"}${x} ${(150 + k * 6 + Math.sin(x / 22 + k * 0.6) * 7).toFixed(1)}`;
      out.push(d);
    }
    return out;
  }, []);
  return (
    <svg aria-hidden="true" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full">
      <g fill="none" stroke="white" strokeOpacity=".13" strokeWidth=".7">
        {paths.map((d, i) => <path key={i} d={d} />)}
      </g>
    </svg>
  );
}

function Badge({ children, color, size, className }: { children: React.ReactNode; color?: string; size?: number; className?: string }) {
  return (
    <span
      className={cn("relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-foreground [container-type:size]", className)}
      style={{ ...(size ? { width: size, height: size } : {}), background: color ? `radial-gradient(circle at 35% 25%, rgb(255 255 255 / .55), transparent 55%), ${color}` : undefined }}
    >
      <span className="text-[60cqw] leading-none" aria-hidden="true">{children}</span>
    </span>
  );
}

/** One rolling digit. The column holds 0–9 and slides to the current digit. */
function Digit({ value, delay }: { value: number; delay: number }) {
  return (
    <span className="relative inline-block h-[1.1em] overflow-hidden [mask-image:linear-gradient(transparent,#000_18%,#000_82%,transparent)]">
      <motion.span
        className="flex flex-col"
        initial={false}
        animate={{ y: `${-value * 10}%` }}
        transition={{ type: "spring", stiffness: 110, damping: 19, mass: 0.9, delay }}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="block h-[1.1em] text-center leading-[1.1em]">{i}</span>
        ))}
      </motion.span>
    </span>
  );
}

/** Renders a formatted amount, rolling each digit. Separators and symbols stay still. */
function Odometer({ parts }: { parts: Intl.NumberFormatPart[] }) {
  const chars: { ch: string; digit: boolean }[] = [];
  parts.forEach((p) => {
    if (p.type === "currency") return;
    [...p.value].forEach((ch) => chars.push({ ch, digit: /\d/.test(ch) }));
  });
  return (
    <>
      {chars.map((c, i) => {
        const key = chars.length - i; // key from the right so digits keep their place when the length changes
        return c.digit ? (
          <Digit key={"d" + key} value={Number(c.ch)} delay={(chars.length - i) * 0.03} />
        ) : (
          <span key={"s" + key} className="inline-block min-w-[0.25em] text-center">{c.ch}</span>
        );
      })}
    </>
  );
}

/* ----------------------------------------------------------------------------
 * Component
 * ------------------------------------------------------------------------- */

export function GlassWalletCard({
  owner,
  balance,
  contacts,
  transactions,
  currencies = [{ code: "USD", rate: 1 }],
  locale = "en-US",
  quickAmounts = [20, 50, 100, 250],
  historyLength = 4,
  accent = "160 62% 26%",
  defaultHidden = false,
  animateOnMount = true,
  onSend,
  onReceive,
  labels: labelOverrides,
  className,
}: GlassWalletCardProps) {
  const L = { ...DEFAULT_LABELS, ...labelOverrides };
  const uid = React.useId();
  const [currencyIndex, setCurrencyIndex] = React.useState(0);
  const currency = currencies[currencyIndex] ?? currencies[0];
  const [shown, setShown] = React.useState(animateOnMount ? 0 : balance);
  const [hidden, setHidden] = React.useState(defaultHidden);
  const [selected, setSelected] = React.useState<string | null>(null);
  const [expanded, setExpanded] = React.useState(false);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [amount, setAmount] = React.useState(quickAmounts[1] ?? quickAmounts[0] ?? 0);
  const [phase, setPhase] = React.useState<"idle" | "busy" | "done" | "error">("idle");
  const [flash, setFlash] = React.useState<{ text: string; positive: boolean; key: number } | null>(null);
  const [toast, setToast] = React.useState<{ tx: WalletTransaction; key: number } | null>(null);
  const [infoOpen, setInfoOpen] = React.useState(false);

  const sendBtn = React.useRef<HTMLButtonElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const mainRef = React.useRef<HTMLDivElement>(null);
  const contactRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const prevBalance = React.useRef(balance);
  const prevTopTx = React.useRef(transactions[0]?.id);
  const mounted = React.useRef(false);

  const fmt = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency: currency.code, minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    [locale, currency.code],
  );
  const fmtShort = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency: currency.code, minimumFractionDigits: 0, maximumFractionDigits: 2 }),
    [locale, currency.code],
  );
  const money = (v: number) => fmt.format(v * currency.rate);
  const signed = (v: number) => (v > 0 ? "+" : "−") + fmt.format(Math.abs(v) * currency.rate);
  const when = (d: WalletTransaction["date"]) => {
    const date = new Date(d);
    return `${date.toLocaleDateString(locale, { month: "short", day: "numeric" })}, ${date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}`;
  };

  const recipient = contacts.find((c) => c.id === selected) ?? contacts[0];
  const balanceParts = fmt.formatToParts(shown * currency.rate);
  const symbol = balanceParts.find((p) => p.type === "currency")?.value ?? "";

  // Roll up from zero on mount, then follow the balance prop.
  React.useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      if (animateOnMount) {
        const t = setTimeout(() => setShown(balance), 450);
        return () => clearTimeout(t);
      }
      return;
    }
    setShown(balance);
  }, [balance, animateOnMount]);

  // Flash the change in the balance label.
  React.useEffect(() => {
    const diff = balance - prevBalance.current;
    prevBalance.current = balance;
    if (Math.abs(diff) < 0.005) return;
    setFlash({ text: signed(diff), positive: diff > 0, key: Date.now() });
    const t = setTimeout(() => setFlash(null), 2200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [balance]);

  // Announce a new incoming transaction.
  React.useEffect(() => {
    const top = transactions[0];
    if (!top || top.id === prevTopTx.current) return;
    prevTopTx.current = top.id;
    if (top.amount <= 0) return;
    setToast({ tx: top, key: Date.now() });
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [transactions]);

  // Keep the card body out of the tab order while the sheet is open.
  React.useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    if (sheetOpen) el.setAttribute("inert", "");
    else el.removeAttribute("inert");
  }, [sheetOpen]);

  // Sheet: focus the main action on open, trap Tab, close on Escape, return focus.
  React.useEffect(() => {
    if (!sheetOpen) return;
    const node = sheetRef.current;
    const first = node?.querySelector<HTMLElement>("[data-autofocus]");
    const raf = requestAnimationFrame(() => first?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && phase !== "busy") {
        e.preventDefault();
        closeSheet();
      }
      if (e.key === "Tab" && node) {
        const f = [...node.querySelectorAll<HTMLElement>("button:not([disabled])")];
        if (!f.length) return;
        const a = f[0], b = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
        else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheetOpen, phase]);

  function openSheet() {
    if (!recipient) return;
    setPhase("idle");
    setSheetOpen(true);
  }
  function closeSheet() {
    setSheetOpen(false);
    requestAnimationFrame(() => sendBtn.current?.focus());
  }
  async function confirmSend() {
    if (!recipient || phase === "busy") return;
    setPhase("busy");
    try {
      await onSend?.({ contact: recipient, amount });
      setPhase("done");
      setTimeout(closeSheet, 1300);
    } catch {
      setPhase("error");
    }
  }

  // Roving focus for the recipient radio group.
  function onContactKey(e: React.KeyboardEvent, index: number) {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (index + dir + contacts.length) % contacts.length;
    setSelected(contacts[next].id);
    contactRefs.current[next]?.focus();
  }

  const accentStyle = { "--wallet-accent": accent } as unknown as MotionStyle;
  const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
  const roundBtn = cn("grid size-12 min-[360px]:size-14 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground shadow-sm transition-colors hover:bg-secondary/80 sm:size-16", focusRing);
  const latest = transactions[0];
  const history = transactions.slice(1, 1 + historyLength);
  const activeIndex = Math.max(0, contacts.findIndex((c) => c.id === (selected ?? contacts[0]?.id)));

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        style={accentStyle}
        initial={{ opacity: 0, y: 28, scale: 0.97, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.9, ease: EASE }}
        className={cn(
          "relative w-full max-w-[400px] overflow-hidden rounded-[2.75rem] border border-border bg-card/80 p-2.5 pb-3.5 text-card-foreground shadow-2xl shadow-black/10 backdrop-blur-xl dark:shadow-black/50",
          className,
        )}
      >
        {/* Accent header */}
        <section
          className="relative overflow-hidden px-4 pb-16 pt-4 text-white [border-radius:2.25rem_2.25rem_2.75rem_2.75rem/2.25rem_2.25rem_3.75rem_3.75rem]"
          style={{
            background:
              "radial-gradient(70% 60% at 50% 0%, rgb(255 255 255 / .16), transparent 70%), linear-gradient(180deg, hsl(var(--wallet-accent)), color-mix(in oklab, hsl(var(--wallet-accent)), black 32%))",
            boxShadow: "inset 0 1px 0 rgb(255 255 255 / .45), inset 0 -24px 40px -20px rgb(0 0 0 / .35)",
          }}
        >
          <Guilloche />
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2.5 font-medium">
              <Badge color={owner.color} size={34} className="ring-2 ring-white/40">{owner.avatar}</Badge>
              <span>{owner.name}</span>
            </div>
            <div className="relative">
              <button
                type="button"
                aria-label={L.balanceInfo}
                aria-describedby={`${uid}-info`}
                aria-expanded={infoOpen}
                onClick={() => setInfoOpen((v) => !v)}
                onBlur={() => setInfoOpen(false)}
                onMouseEnter={() => setInfoOpen(true)}
                onMouseLeave={() => setInfoOpen(false)}
                className="grid size-9 place-items-center rounded-full bg-black/20 ring-1 ring-white/25 transition-colors hover:bg-black/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Info className="size-4" aria-hidden="true" />
              </button>
              <AnimatePresence>
                {infoOpen && (
                  <motion.span
                    id={`${uid}-info`}
                    role="tooltip"
                    initial={{ opacity: 0, y: -6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.96 }}
                    transition={{ duration: 0.2, ease: EASE }}
                    className="absolute right-0 top-11 z-30 w-52 origin-top-right rounded-xl border border-border bg-popover p-3 text-left text-xs text-popover-foreground shadow-lg"
                  >
                    {L.balanceInfo}
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="relative z-10 mx-auto mt-3.5 w-max min-w-36 rounded-full bg-white/15 px-3.5 py-1.5 text-center text-[11px] font-medium uppercase tracking-[0.08em] ring-1 ring-inset ring-white/25" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={flash ? flash.key : "label"}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="inline-block"
              >
                {flash ? flash.text : L.balance}
              </motion.span>
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => setHidden((h) => !h)}
            aria-pressed={hidden}
            aria-label={hidden ? `${L.showBalance}` : `${L.balance}: ${money(balance)}. ${L.hideBalance}`}
            className="relative z-10 mx-auto mt-3 flex h-[1.1em] items-baseline justify-center rounded-2xl text-[clamp(2.5rem,11vw,3.4rem)] font-semibold leading-none tracking-tight tabular-nums [text-shadow:0_2px_20px_rgb(0_0_0/.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={symbol}
                initial={{ y: "60%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "-60%", opacity: 0 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="mr-1.5 inline-block"
                aria-hidden="true"
              >
                {symbol}
              </motion.span>
            </AnimatePresence>
            <motion.span
              aria-hidden="true"
              className="inline-flex"
              animate={{ filter: hidden ? "blur(12px)" : "blur(0px)", opacity: hidden ? 0.6 : 1 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <Odometer parts={balanceParts} />
            </motion.span>
          </button>
        </section>

        <motion.div
          animate={sheetOpen ? { filter: "blur(6px)", scale: 0.97, opacity: 0.6 } : { filter: "blur(0px)", scale: 1, opacity: 1 }}
          transition={{ duration: 0.45, ease: EASE }}
          ref={mainRef}
          aria-hidden={sheetOpen || undefined}
        >
          {/* Recipients */}
          <div role="radiogroup" aria-label={L.chooseRecipient} className="relative z-10 -mt-10 flex justify-center gap-1.5 min-[400px]:gap-2.5">
            {contacts.map((c, i) => {
              const isSel = selected === c.id;
              return (
                <motion.button
                  key={c.id}
                  ref={(el) => { contactRefs.current[i] = el; }}
                  type="button"
                  role="radio"
                  aria-checked={isSel}
                  aria-label={c.name}
                  tabIndex={i === activeIndex ? 0 : -1}
                  onClick={() => setSelected(isSel ? null : c.id)}
                  onKeyDown={(e) => onContactKey(e, i)}
                  initial={{ opacity: 0, y: 18, scale: 0.6 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  whileHover={{ y: -5, scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  transition={{ type: "spring", stiffness: 380, damping: 18, delay: 0.35 + i * 0.06 }}
                  className="group relative rounded-full bg-card p-[3px] shadow-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Badge color={c.color} className="size-10 min-[360px]:size-11 min-[400px]:size-14">{c.avatar}</Badge>
                  <AnimatePresence>
                    {isSel && (
                      <motion.span
                        layoutId={`${uid}-ring`}
                        className="pointer-events-none absolute -inset-[3px] rounded-full border-2"
                        style={{ borderColor: "hsl(var(--wallet-accent))" }}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        transition={{ type: "spring", stiffness: 420, damping: 26 }}
                      />
                    )}
                  </AnimatePresence>
                  <span
                    className={cn(
                      "pointer-events-none absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap text-xs text-muted-foreground transition-all duration-300",
                      isSel ? "opacity-100" : "translate-y-[-4px] opacity-0 group-hover:translate-y-0 group-hover:opacity-100",
                    )}
                  >
                    {c.name}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Transactions */}
          <div className="mx-1.5 mt-8 overflow-hidden rounded-[1.75rem] border border-border bg-muted/50 px-4 py-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span id={`${uid}-tx`}>{L.lastTransaction}</span>
              {history.length > 0 && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`${uid}-history`}
                  onClick={() => setExpanded((v) => !v)}
                  className={cn("rounded text-xs font-medium text-foreground underline underline-offset-4 hover:text-foreground/80", focusRing)}
                >
                  {expanded ? L.showLess : L.viewAll}
                </button>
              )}
            </div>
            <ul aria-labelledby={`${uid}-tx`} className="mt-3 space-y-3.5">
              <AnimatePresence mode="popLayout" initial={false}>
                {latest && (
                  <motion.li
                    key={latest.id}
                    layout
                    initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="flex items-center gap-3.5"
                  >
                    <Badge color={latest.color} size={46}>{latest.icon}</Badge>
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold">{latest.title}</p>
                      <p className="text-xs text-muted-foreground">{when(latest.date)}</p>
                    </div>
                    <span className={cn("ml-auto whitespace-nowrap text-xl font-semibold tabular-nums tracking-tight", latest.amount > 0 && "text-emerald-600 dark:text-emerald-400")}>
                      {signed(latest.amount)}
                    </span>
                  </motion.li>
                )}
              </AnimatePresence>
            </ul>
            <AnimatePresence initial={false}>
              {expanded && (
                <motion.ul
                  id={`${uid}-history`}
                  key="history"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="overflow-hidden"
                >
                  {history.map((t, i) => (
                    <motion.li
                      key={t.id}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 + i * 0.05, duration: 0.35, ease: EASE }}
                      className="flex items-center gap-3.5 pt-3.5"
                    >
                      <Badge color={t.color} size={38}>{t.icon}</Badge>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{t.title}</p>
                        <p className="text-xs text-muted-foreground">{when(t.date)}</p>
                      </div>
                      <span className={cn("ml-auto whitespace-nowrap text-base font-semibold tabular-nums", t.amount > 0 && "text-emerald-600 dark:text-emerald-400")}>
                        {signed(t.amount)}
                      </span>
                    </motion.li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          {/* Actions */}
          <div className="mx-1 mt-3 flex items-center gap-1.5 min-[360px]:mx-1.5 min-[360px]:gap-2">
            <button type="button" className={roundBtn} aria-pressed={hidden} aria-label={hidden ? L.showBalance : L.hideBalance} onClick={() => setHidden((h) => !h)}>
              {hidden ? <Eye className="size-5" aria-hidden="true" /> : <EyeOff className="size-5" aria-hidden="true" />}
            </button>
            {currencies.length > 1 && (
              <button
                type="button"
                className={roundBtn}
                aria-label={`${L.switchCurrency} (${currency.code})`}
                onClick={() => setCurrencyIndex((i) => (i + 1) % currencies.length)}
              >
                <motion.span animate={{ rotate: currencyIndex * 180 }} transition={{ type: "spring", stiffness: 200, damping: 16 }} className="grid">
                  <ArrowDownUp className="size-5" aria-hidden="true" />
                </motion.span>
              </button>
            )}
            {onReceive && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={onReceive}
                className={cn("group flex h-12 min-[360px]:h-14 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-secondary text-sm min-[360px]:text-base font-medium text-secondary-foreground shadow-sm transition-colors hover:bg-secondary/80 sm:h-16 sm:text-lg", focusRing)}
              >
                {L.receive}
                <ArrowDown className="size-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
              </motion.button>
            )}
            <div className="relative flex min-w-0 flex-1">
              <motion.button
                ref={sendBtn}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={openSheet}
                disabled={!recipient}
                aria-haspopup="dialog"
                aria-label={recipient ? `${L.send}, ${recipient.name}` : L.send}
                className={cn("group relative flex h-12 min-[360px]:h-14 w-full items-center justify-center gap-1.5 overflow-hidden rounded-full text-sm min-[360px]:text-base font-medium text-white shadow-lg transition-[filter] hover:brightness-110 disabled:opacity-50 sm:h-16 sm:text-lg", focusRing)}
                style={{
                  background: "radial-gradient(130% 150% at 50% -10%, rgb(255 255 255 / .35), transparent 55%), hsl(var(--wallet-accent))",
                  boxShadow: "inset 0 1px 0 rgb(255 255 255 / .45), 0 12px 28px -12px hsl(var(--wallet-accent) / .8)",
                }}
              >
                {L.send}
                <ArrowUp className="size-4 transition-transform group-hover:-translate-y-0.5" aria-hidden="true" />
              </motion.button>
              <AnimatePresence>
                {selected && recipient && (
                  <motion.span
                    key={recipient.id}
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.4 }}
                    transition={{ type: "spring", stiffness: 420, damping: 20 }}
                    className="pointer-events-none absolute -right-0.5 -top-2 rounded-full bg-card p-0.5 shadow"
                    aria-hidden="true"
                  >
                    <Badge color={recipient.color} size={26}>{recipient.avatar}</Badge>
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* Incoming payment toast */}
        <div className="pointer-events-none absolute inset-x-0 top-3 z-30 flex justify-center px-3" role="status" aria-live="polite">
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.key}
                initial={{ opacity: 0, y: -16, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 380, damping: 26 }}
                className="flex max-w-full items-center gap-2.5 rounded-full border border-border bg-popover/95 py-1.5 pl-1.5 pr-4 text-sm text-popover-foreground shadow-xl backdrop-blur"
              >
                <Badge color={toast.tx.color} size={28}>{toast.tx.icon}</Badge>
                <span className="truncate">{L.received(toast.tx.title, fmt.format(toast.tx.amount * currency.rate))}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Send sheet */}
        <AnimatePresence>
          {sheetOpen && recipient && (
            <motion.div
              ref={sheetRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${uid}-sheet`}
              initial={{ y: "105%", opacity: 0.6 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "105%", opacity: 0.6 }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
              className="absolute inset-x-2.5 bottom-2.5 z-20 overflow-hidden rounded-[2.25rem] border border-border bg-popover p-5 text-popover-foreground shadow-2xl"
            >
              <div className="flex items-center gap-3">
                <Badge color={recipient.color} size={44}>{recipient.avatar}</Badge>
                <div>
                  <p className="text-xs text-muted-foreground">{L.sendingTo}</p>
                  <p id={`${uid}-sheet`} className="font-semibold">{recipient.name}</p>
                </div>
                <button
                  type="button"
                  onClick={closeSheet}
                  disabled={phase === "busy"}
                  aria-label={L.close}
                  className={cn("ml-auto grid size-9 place-items-center rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80", focusRing)}
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>

              <p className="mt-5 text-center text-5xl font-semibold tabular-nums tracking-tight">
                <motion.span key={amount + currency.code} initial={{ scale: 0.9, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 18 }} className="inline-block">
                  {fmtShort.format(amount * currency.rate)}
                </motion.span>
              </p>
              <p className={cn("mt-1 min-h-5 text-center text-xs", phase === "error" ? "text-destructive" : "text-muted-foreground")} aria-live="polite">
                {phase === "error" ? L.sendError : L.leftAfter(money(balance - amount))}
              </p>

              <div role="radiogroup" aria-label="Amount" className="mt-4 grid grid-cols-4 gap-2">
                {quickAmounts.map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={v === amount}
                    onClick={() => setAmount(v)}
                    className={cn(
                      "h-11 rounded-full border text-sm font-medium tabular-nums transition-colors",
                      v === amount ? "border-foreground bg-foreground text-background" : "border-border bg-secondary text-secondary-foreground hover:bg-secondary/70",
                      focusRing,
                    )}
                  >
                    {fmtShort.format(v * currency.rate)}
                  </button>
                ))}
              </div>

              <button
                type="button"
                data-autofocus
                onClick={confirmSend}
                disabled={phase === "busy" || phase === "done"}
                className={cn("mt-4 flex h-14 w-full items-center justify-center gap-2 rounded-full text-base font-medium text-white shadow-lg disabled:cursor-default", focusRing)}
                style={{ background: "radial-gradient(130% 150% at 50% -10%, rgb(255 255 255 / .35), transparent 55%), hsl(var(--wallet-accent))" }}
              >
                {phase === "busy" ? (
                  <Loader2 className="size-5 animate-spin" aria-label="Sending" />
                ) : (
                  <>
                    {L.sendAmount(fmtShort.format(amount * currency.rate))}
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </>
                )}
              </button>

              <AnimatePresence>
                {phase === "done" && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 grid place-content-center justify-items-center gap-3 bg-popover"
                    role="status"
                  >
                    <motion.span
                      initial={{ scale: 0.4 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 14 }}
                      className="grid size-16 place-items-center rounded-full text-white"
                      style={{ background: "hsl(var(--wallet-accent))" }}
                    >
                      <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <motion.path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray={24} initial={{ strokeDashoffset: 24 }} animate={{ strokeDashoffset: 0 }} transition={{ duration: 0.45, delay: 0.15, ease: EASE }} />
                      </svg>
                    </motion.span>
                    <p className="font-medium">{L.sent(fmtShort.format(amount * currency.rate), recipient.name)}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </MotionConfig>
  );
}

export default GlassWalletCard;
