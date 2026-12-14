import React, { useState, useRef, useEffect, useCallback, useId } from "react";

export type PaymentMethod = "card" | "paypal" | "bank";
export type BillingInterval = "monthly" | "annual";
export type ExpressProvider = "apple_pay" | "google_pay";

export interface CheckoutPlanOption {
  id: string;
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  currency?: string;
  features: string[];
}

export interface CheckoutReceipt {
  transactionId: string;
  method: PaymentMethod;
  interval: BillingInterval;
  planName: string;
  customerName: string;
  email: string;
  country: string;
  cardLast4?: string;
  cardBrand?: string;
  coupon?: string;
  totalPaid: number;
  paidAt: string;
}

export interface LiquidGlassCheckoutProps {
  plan?: CheckoutPlanOption;
  defaultInterval?: BillingInterval;
  defaultMethod?: PaymentMethod;
  onExpressCheckout?: (provider: ExpressProvider, totalAmount: number) => void;
  onSuccess?: (receipt: CheckoutReceipt) => void;
  className?: string;
}

const DEFAULT_PLAN: CheckoutPlanOption = {
  id: "pro",
  name: "Pro Plan",
  tagline: "Unlimited workspaces, automations, and real-time analytics",
  monthlyPrice: 49,
  annualPrice: 39,
  currency: "$",
  features: [
    "Unlimited projects and team seats",
    "500,000 monthly API events & webhooks",
    "Custom domains, managed SSL, and SAML SSO",
    "Priority support with 4-hour SLA",
  ],
};

const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Canada",
  "Germany",
  "France",
  "Netherlands",
  "Australia",
  "Brazil",
  "Japan",
  "Singapore",
];

const MASK_EXCLUDE = {
  WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
  WebkitMaskComposite: "xor" as const,
  maskComposite: "exclude" as const,
};

function rubberBandClamp(val: number, min: number, max: number, limit = 10): number {
  if (val < min) return min - limit * (1 - Math.exp(-(min - val) / 36));
  if (val > max) return max + limit * (1 - Math.exp(-(val - max) / 36));
  return val;
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

type CardBrand = "visa" | "mastercard" | "amex" | "discover" | "unknown";

function detectCardBrand(digits: string): CardBrand {
  if (/^4/.test(digits)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "mastercard";
  if (/^3[47]/.test(digits)) return "amex";
  if (/^6(?:011|5)/.test(digits)) return "discover";
  return "unknown";
}

function formatCurrency(value: number, currency = "$"): string {
  return `${currency}${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/* Minimalist vector icons */
const ChevronGlyph = ({ open }: { open: boolean }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    aria-hidden="true"
    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
  >
    <path d="M5.5 7.75L10 12.25l4.5-4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CardGlyph = () => (
  <svg viewBox="0 0 20 20" fill="none" className="h-[15px] w-[15px] shrink-0" aria-hidden="true">
    <rect x="2.25" y="4.25" width="15.5" height="11.5" rx="2.25" stroke="currentColor" strokeWidth="1.7" />
    <path d="M2.5 8h15M5.5 12.25h3.25" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

const PayPalGlyph = () => (
  <svg viewBox="0 0 20 20" fill="none" className="h-[15px] w-[15px] shrink-0" aria-hidden="true">
    <path
      d="M6.4 16.25l.8-4.8h2.6c2.7 0 4.6-1.45 5.05-4.1.3-1.8-.8-3.1-3.1-3.1H6.85a.85.85 0 0 0-.84.71L4.25 16.25h2.15Z"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
    />
  </svg>
);

const BankGlyph = () => (
  <svg viewBox="0 0 20 20" fill="none" className="h-[15px] w-[15px] shrink-0" aria-hidden="true">
    <path d="M3 7.5L10 3.5L17 7.5H3Z" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
    <path d="M5 10v4.5M8.33 10v4.5M11.67 10v4.5M15 10v4.5M3 16.5h14" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
  </svg>
);

function CardBrandBadge({ brand }: { brand: CardBrand }) {
  if (brand === "visa") {
    return (
      <span className="inline-flex h-6 items-center rounded border border-[var(--ck-border)] bg-[var(--ck-surface)] px-1.5 text-[10px] font-extrabold tracking-wider text-[#1A1F71] dark:text-[#60A5FA]">
        VISA
      </span>
    );
  }
  if (brand === "mastercard") {
    return (
      <span
        aria-label="Mastercard"
        className="inline-flex h-6 items-center rounded border border-[var(--ck-border)] bg-[var(--ck-surface)] px-1.5"
      >
        <span className="h-3.5 w-3.5 rounded-full bg-[#EB001B]" />
        <span className="-ml-1.5 h-3.5 w-3.5 rounded-full bg-[#F79E1B]/90" />
      </span>
    );
  }
  if (brand === "amex") {
    return (
      <span className="inline-flex h-6 items-center rounded border border-[var(--ck-border)] bg-[#016FD0] px-1.5 text-[9px] font-bold tracking-wider text-white">
        AMEX
      </span>
    );
  }
  if (brand === "discover") {
    return (
      <span className="inline-flex h-6 items-center rounded border border-[var(--ck-border)] bg-[var(--ck-surface)] px-1.5 text-[9px] font-extrabold tracking-wider text-orange-600 dark:text-orange-400">
        DISCOVER
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[var(--ck-text-3)]">
      <span className="inline-flex h-5 w-7 items-center justify-center rounded border border-[var(--ck-border)] bg-[var(--ck-surface)] text-[8px] font-bold tracking-tight">
        VISA
      </span>
      <span className="inline-flex h-5 w-7 items-center justify-center rounded border border-[var(--ck-border)] bg-[var(--ck-surface)]">
        <span className="h-2.5 w-2.5 rounded-full bg-zinc-400/70" />
        <span className="-ml-1 h-2.5 w-2.5 rounded-full bg-zinc-500/70" />
      </span>
    </span>
  );
}

/* Sub-pixel aligned Liquid Glass segmented control */
function LiquidGlassMethodSegmented({
  value,
  onChange,
}: {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}) {
  const options: { id: PaymentMethod; label: string; icon: React.ReactNode }[] = [
    { id: "card", label: "Card", icon: <CardGlyph /> },
    { id: "paypal", label: "PayPal", icon: <PayPalGlyph /> },
    { id: "bank", label: "Bank", icon: <BankGlyph /> },
  ];

  const activeIndex = Math.max(
    0,
    options.findIndex((o) => o.id === value)
  );

  const trackRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const restRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const accentRef = useRef<HTMLDivElement>(null);

  const gesture = useRef({ downX: 0, downTime: 0, didDrag: false, startX: 0 });
  const phys = useRef({
    x: 0,
    vx: 0,
    targetX: 0,
    lift: 0,
    vLift: 0,
    targetLift: 0,
    dragging: false,
    init: false,
    w: 0,
    h: 48,
    pad: 4,
    slotW: 0,
    reduced: false,
  });

  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    phys.current.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const slotCenter = (idx: number, slotW: number, pad: number) => pad + (idx + 0.5) * slotW;

  const applyDOM = useCallback((cx: number, vx: number, lift: number) => {
    const p = phys.current;
    if (!p.slotW || !p.w || !lensRef.current) return;

    const cLift = Math.max(0, Math.min(1.14, lift));
    const vLift = Math.max(0, Math.min(1, lift));

    const restW = p.slotW;
    const restH = p.h - p.pad * 2;

    const speed = p.reduced ? 0 : Math.abs(vx);
    const vel = Math.min(1, speed / 1050);
    const w = (restW + 14 * cLift) * (1 + vel * 0.2 * vLift);
    const h = Math.max(restH, (restH + 14 * cLift) * (1 - vel * 0.1 * vLift));

    const bx = cx - w / 2;
    const by = p.h / 2 - h / 2;

    lensRef.current.style.opacity = "1";
    lensRef.current.style.width = `${w.toFixed(2)}px`;
    lensRef.current.style.height = `${h.toFixed(2)}px`;
    lensRef.current.style.transform = `translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, 0)`;

    if (restRef.current) {
      restRef.current.style.opacity = `${Math.max(0, 1 - vLift * 1.9).toFixed(3)}`;
    }
    if (glassRef.current) {
      glassRef.current.style.opacity = `${Math.min(1, vLift * 1.25).toFixed(3)}`;
    }

    if (accentRef.current) {
      const mag = p.reduced ? 1 : 1 + 0.08 * vLift;
      const tx = w / 2 - cx * mag;
      const ty = h / 2 - (p.h / 2) * mag;
      accentRef.current.style.width = `${p.w.toFixed(2)}px`;
      accentRef.current.style.height = `${p.h.toFixed(2)}px`;
      accentRef.current.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(
        2
      )}px, 0) scale(${mag.toFixed(4)})`;
    }

    if (baseRef.current) {
      const r = Math.max(0, Math.min(w, h) / 2 - 0.05);
      const x1 = bx + r;
      const x2 = Math.max(x1, bx + w - r);
      baseRef.current.style.clipPath = `path(evenodd, "M -80 -80 H ${(p.w + 80).toFixed(1)} V ${(
        p.h + 80
      ).toFixed(1)} H -80 Z M ${x1.toFixed(2)} ${by.toFixed(2)} H ${x2.toFixed(2)} A ${r.toFixed(
        2
      )} ${r.toFixed(2)} 0 0 1 ${x2.toFixed(2)} ${(by + h).toFixed(2)} H ${x1.toFixed(2)} A ${r.toFixed(
        2
      )} ${r.toFixed(2)} 0 0 1 ${x1.toFixed(2)} ${by.toFixed(2)} Z")`;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - (lastTimeRef.current ?? now)) / 1000));
      lastTimeRef.current = now;
      const p = phys.current;

      const k = p.dragging ? 540 : 300;
      const d = p.dragging ? 31 : 21;
      p.vx += ((p.targetX - p.x) * k - p.vx * d) * dt;
      p.x += p.vx * dt;

      const lk = p.targetLift > p.lift ? 440 : 290;
      const ld = p.targetLift > p.lift ? 24 : 22;
      p.vLift += ((p.targetLift - p.lift) * lk - p.vLift * ld) * dt;
      p.lift = Math.max(0, p.lift + p.vLift * dt);

      applyDOM(p.x, p.vx, p.lift);

      if (
        !p.dragging &&
        Math.abs(p.targetX - p.x) < 0.05 &&
        Math.abs(p.vx) < 0.3 &&
        Math.abs(p.targetLift - p.lift) < 0.002 &&
        Math.abs(p.vLift) < 0.015
      ) {
        p.x = p.targetX;
        p.vx = 0;
        p.lift = p.targetLift;
        p.vLift = 0;
        applyDOM(p.x, 0, p.lift);
        rafRef.current = null;
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }, [applyDOM]);

  useEffect(() => {
    const sync = () => {
      const el = trackRef.current;
      if (!el) return;
      const p = phys.current;
      p.w = el.clientWidth;
      p.h = el.clientHeight || 48;
      p.slotW = Math.max(0, p.w - p.pad * 2) / options.length;
      if (!p.slotW) return;

      const cx = slotCenter(activeIndex, p.slotW, p.pad);
      if (!p.init) {
        p.x = p.targetX = cx;
        p.init = true;
        applyDOM(cx, 0, p.lift);
      } else if (!p.dragging) {
        p.targetX = cx;
        startLoop();
      }
    };
    sync();
    const ro = new ResizeObserver(sync);
    if (trackRef.current) ro.observe(trackRef.current);
    return () => ro.disconnect();
  }, [activeIndex, applyDOM, options.length, startLoop]);

  const commit = (idx: number, flight = false) => {
    const clamped = Math.max(0, Math.min(options.length - 1, idx));
    const p = phys.current;
    p.targetX = slotCenter(clamped, p.slotW, p.pad);

    if (flight) {
      p.targetLift = 1;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        if (!phys.current.dragging) {
          phys.current.targetLift = 0;
          startLoop();
        }
      }, 190);
    }
    onChange(options[clamped].id);
    startLoop();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    el.setPointerCapture(e.pointerId);
    if (timerRef.current) clearTimeout(timerRef.current);

    const p = phys.current;
    const localX = e.clientX - el.getBoundingClientRect().left - p.pad;
    const touched = Math.max(
      0,
      Math.min(options.length - 1, Math.floor(localX / Math.max(1, p.slotW)))
    );
    const cx = slotCenter(touched, p.slotW, p.pad);

    p.dragging = true;
    p.targetLift = 1;
    p.targetX = cx;
    gesture.current = { downX: e.clientX, downTime: performance.now(), didDrag: false, startX: cx };
    startLoop();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = phys.current;
    if (!p.dragging) return;
    const dx = e.clientX - gesture.current.downX;
    if (!gesture.current.didDrag) {
      if (Math.abs(dx) <= 3) return;
      gesture.current.didDrag = true;
    }
    p.targetX = rubberBandClamp(
      gesture.current.startX + dx,
      slotCenter(0, p.slotW, p.pad),
      slotCenter(options.length - 1, p.slotW, p.pad)
    );
    startLoop();
  };

  const onPointerUp = () => {
    const p = phys.current;
    if (!p.dragging) return;
    p.dragging = false;

    const quickTap = !gesture.current.didDrag && performance.now() - gesture.current.downTime < 240;
    const projX = gesture.current.didDrag ? p.targetX + p.vx * 0.03 : p.targetX;
    const targetIdx = Math.max(
      0,
      Math.min(options.length - 1, Math.round((projX - p.pad) / Math.max(1, p.slotW) - 0.5))
    );

    if (quickTap) {
      commit(targetIdx, true);
    } else {
      p.targetLift = 0;
      commit(targetIdx, false);
    }
  };

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label="Payment method"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          commit((activeIndex + 1) % options.length, true);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          commit((activeIndex - 1 + options.length) % options.length, true);
        }
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onContextMenu={(e) => e.preventDefault()}
      className="relative flex h-[48px] w-full cursor-grab touch-none items-center rounded-full p-[4px] select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ck-accent)] active:cursor-grabbing"
      style={{
        backgroundColor: "var(--ck-surface-2)",
        boxShadow: "inset 0 1px 2px rgba(0, 0, 0, 0.06), 0 0 0 1px var(--ck-border)",
      }}
    >
      {/* Layer 1: Base labels */}
      <div
        ref={baseRef}
        className="pointer-events-none absolute inset-0 z-10 grid grid-cols-3 items-center px-[4px]"
      >
        {options.map((opt, idx) => (
          <div
            key={opt.id}
            role="tab"
            aria-selected={idx === activeIndex}
            className="flex h-full items-center justify-center gap-1.5 text-[13px] leading-none font-semibold tracking-[-0.01em] text-[var(--ck-text-2)]"
          >
            {opt.icon}
            <span>{opt.label}</span>
          </div>
        ))}
      </div>

      {/* Layer 2: Liquid Glass Capsule */}
      <div
        ref={lensRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute top-0 left-0 z-20 overflow-hidden rounded-full will-change-transform"
      >
        {/* Solid resting fill */}
        <div
          ref={restRef}
          className="absolute inset-0 rounded-full bg-[var(--ck-surface)]"
          style={{
            boxShadow:
              "0 2px 8px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.6), 0 0 0 1px var(--ck-border)",
          }}
        />

        {/* Crisp magnified accent layer */}
        <div
          ref={accentRef}
          style={{ transformOrigin: "0 0" }}
          className="absolute top-0 left-0 grid grid-cols-3 items-center px-[4px] will-change-transform"
        >
          {options.map((opt) => (
            <div
              key={opt.id}
              className="flex h-full items-center justify-center gap-1.5 text-[13px] leading-none font-semibold tracking-[-0.01em] text-[var(--ck-accent)]"
            >
              {opt.icon}
              <span>{opt.label}</span>
            </div>
          ))}
        </div>

        {/* Crystal clear optical shell (zero blur) */}
        <div
          ref={glassRef}
          className="absolute inset-0 rounded-full opacity-0"
          style={{
            backdropFilter: "saturate(1.65) contrast(1.04) brightness(1.03)",
            WebkitBackdropFilter: "saturate(1.65) contrast(1.04) brightness(1.03)",
            background:
              "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.02) 45%, rgba(255,255,255,0.14) 86%, rgba(255,255,255,0.26) 100%)",
            boxShadow: [
              "0 8px 20px rgba(0, 0, 0, 0.14)",
              "0 0 0 0.75px rgba(0, 0, 0, 0.08)",
              "inset 0 1.5px 2px rgba(255, 255, 255, 0.96)",
              "inset 0 -1.5px 2px rgba(255, 255, 255, 0.8)",
            ].join(", "),
          }}
        >
          <div
            className="absolute inset-0 rounded-full"
            style={{
              padding: "1.5px",
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.26) 50%, rgba(255,255,255,0.88) 100%)",
              ...MASK_EXCLUDE,
            }}
          />
          <div
            className="absolute inset-0 rounded-full opacity-55"
            style={{
              padding: "1.5px",
              background:
                "linear-gradient(90deg, rgba(56,189,248,0.5) 0%, transparent 22%, transparent 78%, rgba(251,146,60,0.4) 100%)",
              ...MASK_EXCLUDE,
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function LiquidGlassCheckout({
  plan = DEFAULT_PLAN,
  defaultInterval = "annual",
  defaultMethod = "card",
  onExpressCheckout,
  onSuccess,
  className = "",
}: LiquidGlassCheckoutProps) {
  const uid = useId().replace(/:/g, "");
  const currency = plan.currency ?? "$";

  const [interval, setIntervalCycle] = useState<BillingInterval>(defaultInterval);
  const [method, setMethod] = useState<PaymentMethod>(defaultMethod);
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);

  // Customer & Billing fields
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [country, setCountry] = useState("United States");
  const [postalCode, setPostalCode] = useState("");

  // Card fields
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [saveCard, setSaveCard] = useState(true);

  // Bank (IBAN / Routing) fields
  const [bankAccountName, setBankAccountName] = useState("");
  const [ibanOrRouting, setIbanOrRouting] = useState("");

  // Promo & UI states
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [expressLoading, setExpressLoading] = useState<ExpressProvider | null>(null);
  const [status, setStatus] = useState<"idle" | "processing" | "receipt">("idle");
  const [receipt, setReceipt] = useState<CheckoutReceipt | null>(null);

  const baseMonthlyRate =
    interval === "annual" ? plan.annualPrice : plan.monthlyPrice;
  const billedSubtotal =
    interval === "annual" ? plan.annualPrice * 12 : plan.monthlyPrice;
  const annualSaving =
    interval === "annual" ? (plan.monthlyPrice - plan.annualPrice) * 12 : 0;
  const couponDiscount = appliedCoupon ? billedSubtotal * 0.1 : 0;
  const totalDue = Math.max(0, billedSubtotal - couponDiscount);

  const cardDigits = cardNumber.replace(/\D/g, "");
  const cardBrand = detectCardBrand(cardDigits);

  const handleApplyCoupon = () => {
    const clean = couponCode.trim().toUpperCase();
    if (!clean) return;
    if (clean === "SAVE10" || clean === "PRO10") {
      setAppliedCoupon(clean);
      setCouponFeedback("10% discount applied.");
    } else {
      setAppliedCoupon(null);
      setCouponFeedback("Invalid code. Try SAVE10.");
    }
  };

  const validateField = (key: string): string => {
    if (key === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "Enter a valid email address for your receipt.";
    }
    if (key === "fullName" && fullName.trim().length < 2) {
      return "Enter your full name or company name.";
    }
    if (method === "card") {
      if (key === "cardNumber" && cardDigits.length < 15) {
        return "Your card number is incomplete.";
      }
      if (key === "expiry") {
        const clean = expiry.replace(/\D/g, "");
        const month = Number(clean.slice(0, 2));
        if (clean.length < 4 || month < 1 || month > 12) {
          return "Enter a valid expiration date.";
        }
      }
      if (key === "cvc" && cvc.replace(/\D/g, "").length < 3) {
        return "Enter a valid security code.";
      }
      if (key === "cardHolder" && cardHolder.trim().length < 2) {
        return "Enter the name on your card.";
      }
    }
    if (method === "bank") {
      if (key === "ibanOrRouting" && ibanOrRouting.trim().length < 8) {
        return "Enter a valid IBAN or routing number.";
      }
    }
    return "";
  };

  const handleBlur = (key: string) => {
    const msg = validateField(key);
    setErrors((prev) => {
      const next = { ...prev };
      if (msg) next[key] = msg;
      else delete next[key];
      return next;
    });
  };

  const handleExpressClick = (provider: ExpressProvider) => {
    if (expressLoading) return;
    setExpressLoading(provider);
    onExpressCheckout?.(provider, totalDue);
    window.setTimeout(() => {
      setExpressLoading(null);
    }, 800);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const keys = ["email", "fullName"];
    if (method === "card") {
      keys.push("cardNumber", "expiry", "cvc", "cardHolder");
    } else if (method === "bank") {
      keys.push("ibanOrRouting");
    }

    const nextErrors: Record<string, string> = {};
    for (const k of keys) {
      const err = validateField(k);
      if (err) nextErrors[k] = err;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("processing");
    window.setTimeout(() => {
      const createdReceipt: CheckoutReceipt = {
        transactionId: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
        method,
        interval,
        planName: plan.name,
        customerName: fullName.trim(),
        email: email.trim(),
        country,
        cardLast4: method === "card" ? cardDigits.slice(-4) || "4242" : undefined,
        cardBrand: method === "card" ? cardBrand.toUpperCase() : undefined,
        coupon: appliedCoupon ?? undefined,
        totalPaid: totalDue,
        paidAt: new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
      };
      setReceipt(createdReceipt);
      setStatus("receipt");
      onSuccess?.(createdReceipt);
    }, 850);
  };

  return (
    <div className={`ck-scope-${uid} min-h-screen w-full antialiased ${className}`}>
      {/* Semantic Design Tokens */}
      <style>{`
        .ck-scope-${uid} {
          --ck-bg: #F6F7F9;
          --ck-surface: #FFFFFF;
          --ck-surface-2: #F1F2F4;
          --ck-border: #E4E4E7;
          --ck-border-strong: #D4D4D8;
          --ck-text: #09090B;
          --ck-text-2: #52525B;
          --ck-text-3: #71717A;
          --ck-accent: #007AFF;
          --ck-accent-soft: rgba(0, 122, 255, 0.10);
          --ck-cta-bg: #09090B;
          --ck-cta-hover: #18181B;
          --ck-cta-text: #FFFFFF;
          --ck-cta-shadow: 0 1px 2px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.14);
          --ck-success: #15803D;
          --ck-success-soft: rgba(22, 163, 74, 0.12);
          --ck-danger: #DC2626;
          --ck-shadow-panel: 0 1px 2px rgba(0, 0, 0, 0.04), 0 12px 32px -12px rgba(0, 0, 0, 0.07);
          background-color: var(--ck-bg);
          color: var(--ck-text);
        }

        .dark .ck-scope-${uid},
        [data-theme="dark"] .ck-scope-${uid} {
          --ck-bg: #09090B;
          --ck-surface: #111113;
          --ck-surface-2: #18181B;
          --ck-border: rgba(255, 255, 255, 0.09);
          --ck-border-strong: rgba(255, 255, 255, 0.16);
          --ck-text: #FAFAFA;
          --ck-text-2: #A1A1AA;
          --ck-text-3: #71717A;
          --ck-accent: #38BDF8;
          --ck-accent-soft: rgba(56, 189, 248, 0.14);
          --ck-cta-bg: #FAFAFA;
          --ck-cta-hover: #E4E4E7;
          --ck-cta-text: #09090B;
          --ck-cta-shadow: 0 1px 2px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.9);
          --ck-success: #4ADE80;
          --ck-success-soft: rgba(34, 197, 94, 0.14);
          --ck-danger: #F87171;
          --ck-shadow-panel: 0 1px 0 rgba(255, 255, 255, 0.05) inset, 0 20px 44px -16px rgba(0, 0, 0, 0.7);
        }

        .ck-primary-btn-${uid} {
          background-color: var(--ck-cta-bg);
          color: var(--ck-cta-text);
          box-shadow: var(--ck-cta-shadow);
        }
        .ck-primary-btn-${uid}:hover:not(:disabled) {
          background-color: var(--ck-cta-hover);
        }
      `}</style>

      {/* Clean Minimal Topbar */}
      <header className="border-b border-[var(--ck-border)] bg-[var(--ck-surface)]">
        <div className="mx-auto flex h-14 max-w-6xl items-center px-4 sm:px-6 lg:px-8">
          <span className="text-sm font-semibold tracking-[-0.01em] text-[var(--ck-text)]">
            Checkout
          </span>
        </div>
      </header>

      {/* Receipt View */}
      {status === "receipt" && receipt ? (
        <main className="mx-auto max-w-lg px-4 py-14 sm:py-20" aria-live="polite">
          <div
            className="rounded-2xl border border-[var(--ck-border)] bg-[var(--ck-surface)] p-7 sm:p-8"
            style={{ boxShadow: "var(--ck-shadow-panel)" }}
          >
            <div className="flex items-center justify-between border-b border-[var(--ck-border)] pb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--ck-success-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--ck-success)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {receipt.method === "bank" ? "Mandate confirmed" : "Payment succeeded"}
                </span>
                <h1 className="mt-2.5 text-xl font-bold tracking-[-0.02em]">
                  {receipt.planName}
                </h1>
              </div>
              <span className="font-mono text-xs text-[var(--ck-text-3)]">
                {receipt.transactionId}
              </span>
            </div>

            <dl
              className="mt-5 space-y-3 text-sm"
              style={{ fontVariantNumeric: "tabular-nums" }}
            >
              <div className="flex justify-between">
                <dt className="text-[var(--ck-text-2)]">Customer</dt>
                <dd className="font-medium">{receipt.customerName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ck-text-2)]">Email</dt>
                <dd className="font-medium">{receipt.email}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ck-text-2)]">Billing cycle</dt>
                <dd className="font-medium">
                  {receipt.interval === "annual" ? "Annual (12 months)" : "Monthly"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ck-text-2)]">Payment method</dt>
                <dd className="font-medium">
                  {receipt.method === "card"
                    ? `${receipt.cardBrand} •••• ${receipt.cardLast4}`
                    : receipt.method === "paypal"
                    ? "PayPal"
                    : "Bank Debit (ACH / SEPA)"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--ck-text-2)]">Date</dt>
                <dd className="font-medium">{receipt.paidAt}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-[var(--ck-border)] pt-3.5 text-base font-bold">
                <dt>Total paid</dt>
                <dd className="text-lg">{formatCurrency(receipt.totalPaid, currency)}</dd>
              </div>
            </dl>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-xl border border-[var(--ck-border-strong)] bg-[var(--ck-surface)] px-4 text-xs font-semibold text-[var(--ck-text)] transition hover:bg-[var(--ck-surface-2)]"
              >
                Back to checkout
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className={`ck-primary-btn-${uid} inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-xl px-4 text-xs font-semibold transition`}
              >
                Download receipt
              </button>
            </div>
          </div>
        </main>
      ) : (
        /* Main Checkout Grid (Summary first on mobile, sticky right column on desktop) */
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-12 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-12">
            {/* Order Summary: First on mobile (order-1), Right column on desktop (lg:order-2) */}
            <aside className="order-1 lg:order-2 lg:sticky lg:top-8 lg:col-span-5">
              {/* Mobile Compact Header + Collapsible Trigger */}
              <div
                className="rounded-2xl border border-[var(--ck-border)] bg-[var(--ck-surface)] p-4 lg:hidden"
                style={{ boxShadow: "var(--ck-shadow-panel)" }}
              >
                <button
                  type="button"
                  aria-expanded={mobileDetailsOpen}
                  aria-controls={`summary-details-${uid}`}
                  onClick={() => setMobileDetailsOpen((open) => !open)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 text-left"
                >
                  <div className="min-w-0">
                    <span className="block text-xs font-medium text-[var(--ck-text-2)]">
                      {plan.name} • {interval === "annual" ? "Annual" : "Monthly"}
                    </span>
                    <span
                      className="mt-0.5 block text-xl font-bold tracking-[-0.03em] text-[var(--ck-text)]"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {formatCurrency(totalDue, currency)}
                    </span>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--ck-border)] bg-[var(--ck-bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--ck-text-2)]">
                    <span>{mobileDetailsOpen ? "Hide" : "Details"}</span>
                    <ChevronGlyph open={mobileDetailsOpen} />
                  </span>
                </button>
              </div>

              {/* Full Order Summary (Collapsible on mobile, always visible on desktop) */}
              <div
                id={`summary-details-${uid}`}
                className={`${mobileDetailsOpen ? "mt-4 block" : "hidden"} space-y-6 lg:mt-0 lg:block lg:pt-2`}
              >
                {/* Hero Price Header (Desktop only) */}
                <div className="hidden lg:block">
                  <span className="text-xs font-medium text-[var(--ck-text-2)]">
                    Subscribe to {plan.name}
                  </span>

                  <div
                    className="mt-1.5 flex items-baseline gap-2"
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    <span className="text-4xl font-bold tracking-[-0.04em] text-[var(--ck-text)]">
                      {formatCurrency(baseMonthlyRate, currency)}
                    </span>
                    <span className="text-sm font-medium text-[var(--ck-text-3)]">
                      / month
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs text-[var(--ck-text-2)]">
                    {interval === "annual"
                      ? `Billed annually (${formatCurrency(billedSubtotal, currency)}/year)`
                      : "Billed monthly • Cancel anytime"}
                  </p>
                </div>

                {/* Line Item Card + Billing Toggle */}
                <div className="rounded-2xl border border-[var(--ck-border)] bg-[var(--ck-surface)] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-[var(--ck-text)]">
                        {plan.name}
                      </h2>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--ck-text-2)]">
                        {plan.tagline}
                      </p>
                    </div>
                    <span
                      className="shrink-0 text-sm font-semibold text-[var(--ck-text)]"
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {formatCurrency(billedSubtotal, currency)}
                    </span>
                  </div>

                  {/* Annual Billing Switch */}
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[var(--ck-border)] bg-[var(--ck-bg)] px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={interval === "annual"}
                        aria-label="Toggle annual billing"
                        onClick={() =>
                          setIntervalCycle((prev) =>
                            prev === "annual" ? "monthly" : "annual"
                          )
                        }
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ck-accent)] ${
                          interval === "annual"
                            ? "bg-[var(--ck-accent)]"
                            : "bg-zinc-300 dark:bg-zinc-700"
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                            interval === "annual" ? "translate-x-[19px]" : "translate-x-[3px]"
                          }`}
                        />
                      </button>
                      <span className="text-xs font-medium text-[var(--ck-text)]">
                        Annual billing
                      </span>
                    </div>

                    <span className="rounded-full bg-[var(--ck-success-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ck-success)]">
                      Save 20%
                    </span>
                  </div>

                  {/* Included Features */}
                  <ul className="mt-4 space-y-2 border-t border-[var(--ck-border)] pt-4 text-xs text-[var(--ck-text-2)]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ck-text-3)]"
                          aria-hidden="true"
                        >
                          <path
                            d="M3.5 8.2l2.8 2.8 6.2-6.2"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Financial Breakdown */}
                <div
                  className="space-y-3 px-1 text-xs"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                >
                  <div className="flex justify-between text-[var(--ck-text-2)]">
                    <span>Subtotal</span>
                    <span className="font-medium text-[var(--ck-text)]">
                      {formatCurrency(billedSubtotal, currency)}
                    </span>
                  </div>

                  {/* Inline Promo Code */}
                  <div>
                    {!showCouponInput && !appliedCoupon ? (
                      <button
                        type="button"
                        onClick={() => setShowCouponInput(true)}
                        className="cursor-pointer font-medium text-[var(--ck-accent)] transition hover:underline"
                      >
                        + Add promotion code
                      </button>
                    ) : (
                      <div className="space-y-1.5 pt-0.5">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            aria-label="Promotion code"
                            placeholder="Code (e.g. SAVE10)"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            className="h-9 flex-1 rounded-lg border border-[var(--ck-border)] bg-[var(--ck-surface)] px-3 text-xs uppercase placeholder:normal-case focus-visible:border-[var(--ck-accent)] focus-visible:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleApplyCoupon}
                            className="h-9 cursor-pointer rounded-lg border border-[var(--ck-border-strong)] bg-[var(--ck-surface)] px-3 text-xs font-semibold text-[var(--ck-text)] transition hover:bg-[var(--ck-surface-2)]"
                          >
                            Apply
                          </button>
                        </div>
                        {couponFeedback && (
                          <p
                            className={`text-[11px] ${
                              appliedCoupon
                                ? "text-[var(--ck-success)]"
                                : "text-[var(--ck-text-3)]"
                            }`}
                          >
                            {couponFeedback}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {annualSaving > 0 && (
                    <div className="flex justify-between text-[var(--ck-success)]">
                      <span>Annual savings (20%)</span>
                      <span>-{formatCurrency(annualSaving, currency)}</span>
                    </div>
                  )}

                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-[var(--ck-success)]">
                      <span>Promo ({appliedCoupon})</span>
                      <span>-{formatCurrency(couponDiscount, currency)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-[var(--ck-text-2)]">
                    <span>Tax</span>
                    <span>Calculated at billing</span>
                  </div>

                  <div className="flex items-baseline justify-between border-t border-[var(--ck-border)] pt-4">
                    <span className="text-sm font-semibold text-[var(--ck-text)]">
                      Total due today
                    </span>
                    <span className="text-xl font-bold tracking-[-0.03em] text-[var(--ck-text)]">
                      {formatCurrency(totalDue, currency)}
                    </span>
                  </div>
                </div>

                {/* Legal Footnote */}
                <p className="border-t border-[var(--ck-border)] px-1 pt-4 text-[11px] leading-relaxed text-[var(--ck-text-3)]">
                  30-day money-back guarantee. By confirming your subscription, you allow automatic
                  renewals according to your selected billing cycle. Cancel anytime in one click.
                </p>
              </div>
            </aside>

            {/* Payment Form: Second on mobile (order-2), Left column on desktop (lg:order-1) */}
            <div className="order-2 lg:order-1 lg:col-span-7">
              <div
                className="rounded-2xl border border-[var(--ck-border)] bg-[var(--ck-surface)] p-6 sm:p-8"
                style={{ boxShadow: "var(--ck-shadow-panel)" }}
              >
                {/* Express Checkout */}
                <div>
                  <span className="block text-[11px] font-semibold tracking-[0.06em] text-[var(--ck-text-3)] uppercase">
                    Express checkout
                  </span>
                  <div className="mt-2.5 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={expressLoading !== null}
                      onClick={() => handleExpressClick("apple_pay")}
                      className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-70 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                    >
                      {expressLoading === "apple_pay" ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      ) : (
                        <>
                          <svg viewBox="0 0 18 22" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                            <path d="M14.7 11.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.9-1.4-.1-2.8.8-3.5.8-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 6.9 1.1 9.2.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7 1.4 0 1.8.7 3 .7 1.3 0 2.1-1.1 2.8-2.2.9-1.3 1.3-2.6 1.3-2.6-.1-.1-2.4-.9-2.4-3.6ZM12.3 4.6c.6-.8 1.1-1.9.9-3-.9 0-2 .6-2.7 1.4-.6.7-1.1 1.8-.9 2.9 1 .1 2.1-.5 2.7-1.3Z" />
                          </svg>
                          <span>Pay</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={expressLoading !== null}
                      onClick={() => handleExpressClick("google_pay")}
                      className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--ck-border-strong)] bg-[var(--ck-surface)] px-4 text-sm font-semibold text-[var(--ck-text)] transition hover:bg-[var(--ck-surface-2)] active:scale-[0.99] disabled:opacity-70"
                    >
                      {expressLoading === "google_pay" ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      ) : (
                        <>
                          <span className="font-bold tracking-tight">G</span>
                          <span>Pay</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="relative my-6 flex items-center">
                  <div className="w-full border-t border-[var(--ck-border)]" />
                  <span className="shrink-0 bg-[var(--ck-surface)] px-3 text-xs text-[var(--ck-text-3)]">
                    or pay with details below
                  </span>
                  <div className="w-full border-t border-[var(--ck-border)]" />
                </div>

                <form onSubmit={handleFormSubmit} noValidate className="space-y-6">
                  {/* Contact & Billing */}
                  <div className="space-y-4">
                    <h2 className="text-sm font-semibold tracking-[-0.01em]">
                      Billing information
                    </h2>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`email-${uid}`}
                          className="mb-1.5 block text-xs font-medium text-[var(--ck-text-2)]"
                        >
                          Email address
                        </label>
                        <input
                          id={`email-${uid}`}
                          type="email"
                          autoComplete="email"
                          placeholder="name@company.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          onBlur={() => handleBlur("email")}
                          aria-invalid={Boolean(errors.email)}
                          className={`h-10 w-full rounded-xl border bg-[var(--ck-surface)] px-3.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 ${
                            errors.email
                              ? "border-[var(--ck-danger)] focus-visible:ring-red-500/25"
                              : "border-[var(--ck-border)] hover:border-[var(--ck-border-strong)] focus-visible:border-[var(--ck-accent)] focus-visible:ring-[var(--ck-accent-soft)]"
                          }`}
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs text-[var(--ck-danger)]">{errors.email}</p>
                        )}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor={`name-${uid}`}
                          className="mb-1.5 block text-xs font-medium text-[var(--ck-text-2)]"
                        >
                          Full name or company
                        </label>
                        <input
                          id={`name-${uid}`}
                          type="text"
                          autoComplete="name"
                          placeholder="Alex Morgan"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          onBlur={() => handleBlur("fullName")}
                          aria-invalid={Boolean(errors.fullName)}
                          className={`h-10 w-full rounded-xl border bg-[var(--ck-surface)] px-3.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 ${
                            errors.fullName
                              ? "border-[var(--ck-danger)] focus-visible:ring-red-500/25"
                              : "border-[var(--ck-border)] hover:border-[var(--ck-border-strong)] focus-visible:border-[var(--ck-accent)] focus-visible:ring-[var(--ck-accent-soft)]"
                          }`}
                        />
                        {errors.fullName && (
                          <p className="mt-1 text-xs text-[var(--ck-danger)]">{errors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`country-${uid}`}
                          className="mb-1.5 block text-xs font-medium text-[var(--ck-text-2)]"
                        >
                          Country or region
                        </label>
                        <select
                          id={`country-${uid}`}
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="h-10 w-full rounded-xl border border-[var(--ck-border)] bg-[var(--ck-surface)] px-3.5 text-sm transition hover:border-[var(--ck-border-strong)] focus-visible:border-[var(--ck-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ck-accent-soft)]"
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`zip-${uid}`}
                          className="mb-1.5 block text-xs font-medium text-[var(--ck-text-2)]"
                        >
                          ZIP / Postal code
                        </label>
                        <input
                          id={`zip-${uid}`}
                          type="text"
                          autoComplete="postal-code"
                          placeholder="94103"
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          className="h-10 w-full rounded-xl border border-[var(--ck-border)] bg-[var(--ck-surface)] px-3.5 text-sm transition hover:border-[var(--ck-border-strong)] focus-visible:border-[var(--ck-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ck-accent-soft)]"
                          style={{ fontVariantNumeric: "tabular-nums" }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Liquid Glass Payment Method Switcher */}
                  <div className="space-y-4 pt-1">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold tracking-[-0.01em]">
                        Payment method
                      </h2>
                      <span className="text-[11px] text-[var(--ck-text-3)]">
                        Drag or tap
                      </span>
                    </div>

                    <LiquidGlassMethodSegmented value={method} onChange={setMethod} />

                    {/* Panel 1: Credit / Debit Card */}
                    {method === "card" && (
                      <div className="space-y-4 pt-1">
                        <div>
                          <span className="mb-1.5 block text-xs font-medium text-[var(--ck-text-2)]">
                            Card information
                          </span>

                          <div
                            className={`overflow-hidden rounded-xl border bg-[var(--ck-surface)] transition-shadow focus-within:ring-2 ${
                              errors.cardNumber || errors.expiry || errors.cvc
                                ? "border-[var(--ck-danger)] focus-within:ring-red-500/20"
                                : "border-[var(--ck-border)] focus-within:border-[var(--ck-accent)] focus-within:ring-[var(--ck-accent-soft)]"
                            }`}
                          >
                            <div className="relative flex items-center border-b border-[var(--ck-border)]">
                              <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="cc-number"
                                aria-label="Card number"
                                placeholder="1234 1234 1234 1234"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                onBlur={() => handleBlur("cardNumber")}
                                className="h-11 w-full bg-transparent pr-24 pl-3.5 font-mono text-sm placeholder:text-[var(--ck-text-3)] focus:outline-none"
                                style={{ fontVariantNumeric: "tabular-nums" }}
                              />
                              <div className="pointer-events-none absolute right-3 flex items-center">
                                <CardBrandBadge brand={cardBrand} />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 divide-x divide-[var(--ck-border)]">
                              <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="cc-exp"
                                aria-label="Expiration date MM/YY"
                                placeholder="MM / YY"
                                value={expiry}
                                onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                                onBlur={() => handleBlur("expiry")}
                                className="h-11 w-full bg-transparent px-3.5 font-mono text-sm placeholder:text-[var(--ck-text-3)] focus:outline-none"
                                style={{ fontVariantNumeric: "tabular-nums" }}
                              />
                              <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="cc-csc"
                                aria-label="Security code CVC"
                                placeholder="CVC"
                                maxLength={4}
                                value={cvc}
                                onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                                onBlur={() => handleBlur("cvc")}
                                className="h-11 w-full bg-transparent px-3.5 font-mono text-sm placeholder:text-[var(--ck-text-3)] focus:outline-none"
                                style={{ fontVariantNumeric: "tabular-nums" }}
                              />
                            </div>
                          </div>

                          {(errors.cardNumber || errors.expiry || errors.cvc) && (
                            <p className="mt-1 text-xs text-[var(--ck-danger)]">
                              {errors.cardNumber || errors.expiry || errors.cvc}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor={`holder-${uid}`}
                            className="mb-1.5 block text-xs font-medium text-[var(--ck-text-2)]"
                          >
                            Cardholder name
                          </label>
                          <input
                            id={`holder-${uid}`}
                            type="text"
                            autoComplete="cc-name"
                            placeholder="Full name on card"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value)}
                            onBlur={() => handleBlur("cardHolder")}
                            className={`h-10 w-full rounded-xl border bg-[var(--ck-surface)] px-3.5 text-sm transition focus-visible:outline-none focus-visible:ring-2 ${
                              errors.cardHolder
                                ? "border-[var(--ck-danger)] focus-visible:ring-red-500/25"
                                : "border-[var(--ck-border)] hover:border-[var(--ck-border-strong)] focus-visible:border-[var(--ck-accent)] focus-visible:ring-[var(--ck-accent-soft)]"
                            }`}
                          />
                          {errors.cardHolder && (
                            <p className="mt-1 text-xs text-[var(--ck-danger)]">
                              {errors.cardHolder}
                            </p>
                          )}
                        </div>

                        <label className="flex cursor-pointer items-center gap-2.5 pt-0.5 text-xs text-[var(--ck-text-2)]">
                          <input
                            type="checkbox"
                            checked={saveCard}
                            onChange={(e) => setSaveCard(e.target.checked)}
                            className="h-4 w-4 rounded border-[var(--ck-border-strong)] accent-[var(--ck-accent)]"
                          />
                          <span>Securely save this card for faster future checkouts</span>
                        </label>
                      </div>
                    )}

                    {/* Panel 2: PayPal */}
                    {method === "paypal" && (
                      <div className="rounded-2xl border border-[var(--ck-border)] bg-[var(--ck-bg)] p-5">
                        <div className="flex items-center justify-between border-b border-[var(--ck-border)] pb-3">
                          <span className="text-xs font-semibold text-[var(--ck-text)]">
                            PayPal Express Authorization
                          </span>
                          <span className="rounded-md bg-[var(--ck-surface-2)] px-2 py-0.5 text-[11px] font-medium text-[var(--ck-text-2)]">
                            Instant approval
                          </span>
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-[var(--ck-text-2)]">
                          You will be redirected to PayPal to securely authorize your subscription.
                          Your workspace unlocks automatically once confirmed.
                        </p>
                      </div>
                    )}

                    {/* Panel 3: International Bank Debit (ACH / SEPA) */}
                    {method === "bank" && (
                      <div className="space-y-3.5 rounded-2xl border border-[var(--ck-border)] bg-[var(--ck-bg)] p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[var(--ck-text)]">
                            Direct Debit (ACH / SEPA)
                          </span>
                          <span className="rounded-md bg-[var(--ck-surface-2)] px-2 py-0.5 text-[11px] font-medium text-[var(--ck-text-2)]">
                            0% processing fee
                          </span>
                        </div>

                        <div>
                          <label
                            htmlFor={`bank-name-${uid}`}
                            className="mb-1.5 block text-xs font-medium text-[var(--ck-text-2)]"
                          >
                            Account holder name
                          </label>
                          <input
                            id={`bank-name-${uid}`}
                            type="text"
                            placeholder="Alex Morgan"
                            value={bankAccountName}
                            onChange={(e) => setBankAccountName(e.target.value)}
                            className="h-10 w-full rounded-xl border border-[var(--ck-border)] bg-[var(--ck-surface)] px-3.5 text-sm transition hover:border-[var(--ck-border-strong)] focus-visible:border-[var(--ck-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ck-accent-soft)]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`iban-${uid}`}
                            className="mb-1.5 block text-xs font-medium text-[var(--ck-text-2)]"
                          >
                            IBAN or Routing / Account number
                          </label>
                          <input
                            id={`iban-${uid}`}
                            type="text"
                            placeholder="DE89 3704 0044 0532 0130 00"
                            value={ibanOrRouting}
                            onChange={(e) => setIbanOrRouting(e.target.value.toUpperCase())}
                            onBlur={() => handleBlur("ibanOrRouting")}
                            aria-invalid={Boolean(errors.ibanOrRouting)}
                            className={`h-10 w-full rounded-xl border bg-[var(--ck-surface)] px-3.5 font-mono text-sm transition focus-visible:outline-none focus-visible:ring-2 ${
                              errors.ibanOrRouting
                                ? "border-[var(--ck-danger)] focus-visible:ring-red-500/25"
                                : "border-[var(--ck-border)] hover:border-[var(--ck-border-strong)] focus-visible:border-[var(--ck-accent)] focus-visible:ring-[var(--ck-accent-soft)]"
                            }`}
                          />
                          {errors.ibanOrRouting && (
                            <p className="mt-1 text-xs text-[var(--ck-danger)]">
                              {errors.ibanOrRouting}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Primary Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={status === "processing"}
                      aria-busy={status === "processing"}
                      className={`ck-primary-btn-${uid} inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold tracking-[-0.01em] transition-all duration-150 active:scale-[0.992] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ck-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ck-surface)] disabled:cursor-not-allowed disabled:opacity-60`}
                      style={{ fontVariantNumeric: "tabular-nums" }}
                    >
                      {status === "processing" ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <span>
                          {method === "card"
                            ? `Pay ${formatCurrency(totalDue, currency)}`
                            : method === "paypal"
                            ? `Continue with PayPal • ${formatCurrency(totalDue, currency)}`
                            : `Authorize ${formatCurrency(totalDue, currency)}`}
                        </span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}

export const Component = LiquidGlassCheckout;
export default LiquidGlassCheckout;