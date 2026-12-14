"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export type Billing = "monthly" | "yearly";

export type Plan = {
    name: string;
    description: string;
    /** Price per person, in whole currency units. Leave out for a "Custom" plan. */
    price?: { monthly: number; yearly: number };
    /** Shown instead of a price, e.g. "Custom". */
    priceLabel?: string;
    /** For a custom plan: the lowest price per person, shown as "From $X". */
    priceFrom?: number;
    /** Largest team the plan allows. Bigger teams see why it no longer fits. */
    maxSeats?: number;
    cta: string;
    /** One line under the button that lowers the risk of clicking, e.g. "No credit card required". */
    note?: string;
    /** The one plan to highlight. Mark at most one. */
    featured?: boolean;
    /** Line above the list, e.g. "Everything in Starter, plus:". */
    featuresIntro?: string;
    features: string[];
};

export type PricingSectionProps = {
    title?: string;
    description?: string;
    plans?: Plan[];
    currency?: string;
    defaultBilling?: Billing;
    seats?: { min: number; max: number; default: number };
    footnote?: string;
    featuredLabel?: string;
    onSelect?: (plan: Plan, billing: Billing, seats: number) => void;
};

// Scoped by the ps- prefix. Prices slide in only when the billing period changes; dragging the
// slider updates them instantly, because an interaction you repeat that often should not animate.
// The range input is drawn by hand so it looks the same in every browser: a thin track, a fill up to
// the thumb (set by --ps-p, 0 to 1) and a thumb that grows a little while held. Colours follow the
// input's text colour, so the slider takes the theme's primary colour in light and dark mode.
const STYLES = `
.ps-in { animation: ps-in .2s cubic-bezier(.23, 1, .32, 1); }
@keyframes ps-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
.ps-range { -webkit-appearance: none; appearance: none; background: none; }
.ps-range::-webkit-slider-runnable-track { height: 6px; border-radius: 999px; background: linear-gradient(to right, currentColor calc(9px + (100% - 18px) * var(--ps-p)), color-mix(in srgb, currentColor 16%, transparent) 0); }
.ps-range::-moz-range-track { height: 6px; border-radius: 999px; background: linear-gradient(to right, currentColor calc(9px + (100% - 18px) * var(--ps-p)), color-mix(in srgb, currentColor 16%, transparent) 0); }
.ps-range::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; margin-top: -6px; border: 0; border-radius: 999px; background: currentColor; box-shadow: 0 1px 3px rgb(0 0 0 / .3); transition: transform .15s cubic-bezier(.23, 1, .32, 1); }
.ps-range::-moz-range-thumb { width: 18px; height: 18px; border: 0; border-radius: 999px; background: currentColor; box-shadow: 0 1px 3px rgb(0 0 0 / .3); transition: transform .15s cubic-bezier(.23, 1, .32, 1); }
.ps-range:active::-webkit-slider-thumb { transform: scale(1.2); }
.ps-range:active::-moz-range-thumb { transform: scale(1.2); }
@media (prefers-reduced-motion: reduce) {
  .ps-in { animation: none; }
  .ps-range::-webkit-slider-thumb { transition: none; }
  .ps-range::-moz-range-thumb { transition: none; }
}
`;

const DEFAULT_PLANS: Plan[] = [
    {
        name: "Starter",
        description: "For solo work and side projects.",
        price: { monthly: 0, yearly: 0 },
        maxSeats: 3,
        cta: "Start for free",
        note: "No credit card required",
        featuresIntro: "Includes:",
        features: ["3 projects", "1 GB storage", "Community support"],
    },
    {
        name: "Pro",
        description: "For small teams shipping every week.",
        price: { monthly: 12, yearly: 120 },
        cta: "Start 14-day trial",
        note: "14 days free, cancel any time",
        featured: true,
        featuresIntro: "Everything in Starter, plus:",
        features: ["Unlimited projects", "100 GB storage", "Custom domains", "Priority email support"],
    },
    {
        name: "Enterprise",
        description: "For organisations with security and scale needs.",
        priceLabel: "Custom",
        priceFrom: 25,
        cta: "Contact sales",
        note: "We reply within one business day",
        featuresIntro: "Everything in Pro, plus:",
        features: ["SSO and SCIM", "Audit logs", "99.99% uptime SLA", "A dedicated support engineer"],
    },
];

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

const Check = () => (
    <svg className="mt-0.5 h-4 w-4 shrink-0 text-foreground" fill="none" stroke="currentColor" strokeWidth={2.25} viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
    </svg>
);

const people = (n: number) => `${n} ${n === 1 ? "person" : "people"}`;

export default function PricingSection({
    title = "Pay for the people who use it",
    description = "Start free. Add people when your team grows.",
    plans = DEFAULT_PLANS,
    currency = "USD",
    defaultBilling = "yearly",
    seats: seatRange = { min: 1, max: 50, default: 8 },
    footnote = "Prices in USD, per person. Taxes may apply.",
    featuredLabel = "Most popular",
    onSelect,
}: PricingSectionProps) {
    const id = useId();
    const [billing, setBilling] = useState<Billing>(defaultBilling);
    const [seats, setSeats] = useState(seatRange.default);
    const [draft, setDraft] = useState(String(seatRange.default));
    const typed = Number(draft);
    const tooFew = draft.trim() === "" || typed < seatRange.min;
    const tooMany = typed > seatRange.max;
    // Bigger teams are sent to the custom-priced plan, through the same handler as its own button.
    const sales = plans.find((p) => !p.price);

    // On phones the cards stack far below the team size control. While the cards are on screen and the
    // control is not, a bar at the bottom shows the current choice and takes you back to change it.
    const controlsRef = useRef<HTMLDivElement>(null);
    const cardsRef = useRef<HTMLUListElement>(null);
    const sliderRef = useRef<HTMLInputElement>(null);
    const [showBar, setShowBar] = useState(false);
    useEffect(() => {
        const controls = controlsRef.current, cards = cardsRef.current;
        if (!controls || !cards) return;
        const seen = new Map<Element, boolean>();
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => seen.set(e.target, e.isIntersecting));
            setShowBar(!seen.get(controls) && !!seen.get(cards));
        });
        io.observe(controls);
        io.observe(cards);
        return () => io.disconnect();
    }, []);
    const backToControls = () => {
        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        controlsRef.current?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
        sliderRef.current?.focus({ preventScroll: true });
    };

    // The slider and the number box are one control: changing either updates the other at once.
    const fromSlider = (n: number) => { setSeats(n); setDraft(String(n)); };
    const fromBox = (v: string) => {
        const digits = v.replace(/\D/g, "").slice(0, 4);
        setDraft(digits);
        const n = Number(digits);
        if (digits && n >= seatRange.min) setSeats(Math.min(n, seatRange.max));
    };
    const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);

    // The switch shows the best real saving across plans, so the number is never made up.
    const saving = Math.max(0, ...plans.map((p) => (p.price && p.price.monthly > 0 ? Math.round((1 - p.price.yearly / (p.price.monthly * 12)) * 100) : 0)));

    return (
        <section aria-labelledby={`${id}-title`} className="mx-auto w-full max-w-5xl px-4 py-16 max-md:pb-28 sm:px-6">
            <style>{STYLES}</style>
            <div className="mx-auto max-w-2xl text-center">
                <h2 id={`${id}-title`} className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{title}</h2>
                <p className="mt-3 text-pretty text-base text-muted-foreground">{description}</p>
            </div>

            {/* Team size first: per-seat buyers answer "how many of us?" before "how do we pay?". */}
            <div ref={controlsRef} className="mx-auto mt-8 flex max-w-md scroll-mt-6 flex-col items-center gap-6">
                <div className="w-full">
                    <p className="text-center text-base text-foreground">
                        We&apos;re a team of{" "}
                        <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            aria-label="Team size, number of people"
                            aria-describedby={`${id}-hint`}
                            aria-invalid={tooFew || undefined}
                            value={draft}
                            onChange={(e) => fromBox(e.target.value)}
                            onBlur={() => setDraft(String(seats))}
                            className={`mx-1 w-14 rounded-lg border border-input bg-background px-2 py-1 text-center text-base font-semibold tabular-nums text-foreground ${focus} [@media(pointer:coarse)]:min-h-11`}
                        />{" "}
                        {seats === 1 && draft === "1" ? "person" : "people"}
                    </p>
                    <input
                        ref={sliderRef}
                        type="range"
                        min={seatRange.min}
                        max={seatRange.max}
                        value={seats}
                        onChange={(e) => fromSlider(Number(e.target.value))}
                        aria-label="Team size"
                        aria-valuetext={people(seats)}
                        style={{ "--ps-p": (seats - seatRange.min) / (seatRange.max - seatRange.min || 1) } as CSSProperties}
                        className={`ps-range mt-4 block h-5 w-full cursor-pointer rounded-full text-primary ${focus} [@media(pointer:coarse)]:h-11`}
                    />
                    <p id={`${id}-hint`} aria-live="polite" className={`mt-1.5 text-center text-xs [@media(pointer:coarse)]:mt-4 ${tooFew || tooMany ? "font-medium text-foreground" : "text-muted-foreground"}`}>
                        {tooFew ? `Enter at least ${people(seatRange.min)}.` : <>
                            {tooMany ? `Over ${seatRange.max} people? ${sales?.name ?? "Enterprise"} is priced for your team. ` : `More than ${seatRange.max} people? `}
                            {sales ? (
                                <button type="button" onClick={() => onSelect?.(sales, billing, tooMany ? typed : seats)} className={`rounded font-medium text-foreground underline underline-offset-2 hover:decoration-2 ${focus} [@media(pointer:coarse)]:py-3.5`}>
                                    {sales.cta}
                                </button>
                            ) : "Contact sales."}
                        </>}
                    </p>
                </div>

                <fieldset>
                    <legend className="sr-only">Billing period</legend>
                    {/* Two equal columns let one indicator slide between them instead of snapping. */}
                    <div className="relative grid grid-cols-2 rounded-full bg-muted p-1">
                        <span
                            className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-background shadow-sm transition-transform duration-200 [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${billing === "yearly" ? "translate-x-full" : ""}`}
                            aria-hidden="true"
                        />
                        {(["monthly", "yearly"] as const).map((b) => (
                            <label key={b} className="relative">
                                <input type="radio" name={`${id}-billing`} value={b} checked={billing === b} onChange={() => setBilling(b)} className="peer sr-only" />
                                <span className="flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors duration-200 peer-checked:text-foreground peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground [@media(pointer:coarse)]:min-h-11">
                                    {b === "monthly" ? "Monthly" : "Yearly"}
                                    {b === "yearly" && saving > 0 && <span className="text-xs font-semibold text-foreground">Save {saving}%</span>}
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>
            </div>
            <p className="sr-only" aria-live="polite">{`Prices for ${people(seats)}, billed ${billing}.`}</p>

            {/* Subgrid rows keep each card's name, price, button and features level with its neighbours.
                On phones the featured plan comes first, so the first card you see is one that fits. */}
            <ul ref={cardsRef} className="mt-10 grid gap-6 md:grid-cols-3 md:gap-5">
                {plans.map((p) => {
                    const perSeat = p.price ? (billing === "yearly" ? p.price.yearly / 12 : p.price.monthly) : null;
                    const tooSmall = p.maxSeats !== undefined && seats > p.maxSeats;
                    const yearlySaving = p.price ? (p.price.monthly * 12 - p.price.yearly) * seats : 0;
                    // The big number is always per person, as on every per-seat pricing page; the team total gets its own labelled line.
                    // At one person the total would repeat the price, so it only shows for teams.
                    const total =
                        perSeat === null ? "Volume pricing for your team"
                        : tooSmall ? `Fits teams of up to ${p.maxSeats}, you have ${seats}`
                        : perSeat === 0 ? `For up to ${people(p.maxSeats ?? seats)}`
                        : seats > 1 ? `${money(perSeat * seats)} a month for ${people(seats)}`
                        : null;
                    const billed = perSeat && !tooSmall ? (billing === "yearly" ? `Billed ${money(p.price!.yearly * seats)} a year` : "Billed monthly") : null;

                    return (
                        <li
                            key={p.name}
                            className={`relative grid grid-rows-subgrid row-span-4 gap-5 rounded-2xl border bg-card p-6 text-card-foreground transition-opacity ${p.featured ? "max-md:order-first border-foreground" : "border-border"} ${tooSmall ? "opacity-60" : ""}`}
                        >
                            <div>
                                <div className="flex items-center justify-between gap-3">
                                    <h3 className="text-base font-semibold text-foreground">{p.name}</h3>
                                    {p.featured && <span className="rounded-full bg-foreground px-2.5 py-0.5 text-xs font-medium text-background">{featuredLabel}</span>}
                                </div>
                                <p className="mt-1.5 text-sm text-muted-foreground">{p.description}</p>
                            </div>

                            <div>
                                <p key={`p-${billing}`} className="ps-in flex items-baseline gap-1.5">
                                    <span className="text-4xl font-semibold tracking-tight tabular-nums text-foreground">
                                        {perSeat === null ? (p.priceFrom !== undefined ? <><span className="mr-1.5 text-base font-medium text-muted-foreground">From</span>{money(p.priceFrom)}</> : p.priceLabel ?? "Custom") : perSeat === 0 || tooSmall ? "Free" : money(perSeat)}
                                    </span>
                                    {((!!perSeat && !tooSmall) || (perSeat === null && p.priceFrom !== undefined)) && <span className="text-sm text-muted-foreground">per person, per month</span>}
                                </p>
                                {total && <p key={`t-${billing}`} className={`ps-in mt-2 text-sm ${perSeat ? "font-medium text-foreground" : "text-muted-foreground"}`}>{total}</p>}
                                {billed && (
                                    <p key={`b-${billing}`} className="ps-in mt-1 text-sm text-muted-foreground">
                                        {billed}
                                        {billing === "yearly" && yearlySaving > 0 && <> · <span className="font-medium text-foreground">You save {money(yearlySaving)}</span></>}
                                    </p>
                                )}
                            </div>

                            <div>
                                <button
                                    type="button"
                                    onClick={() => onSelect?.(p, billing, seats)}
                                    className={`w-full rounded-xl py-2.5 text-sm font-semibold transition active:scale-[0.98] motion-reduce:active:scale-100 ${focus} [@media(pointer:coarse)]:min-h-11 ${p.featured ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-input bg-background text-foreground hover:bg-muted"}`}
                                >
                                    {p.cta}
                                    <span className="sr-only"> on the {p.name} plan</span>
                                </button>
                                {p.note && <p className="mt-2 text-center text-xs text-muted-foreground">{p.note}</p>}
                            </div>

                            <div className="border-t border-border pt-5">
                                {p.featuresIntro && <p className="mb-3 text-sm font-medium text-foreground">{p.featuresIntro}</p>}
                                <ul className="space-y-2.5 text-sm text-muted-foreground" aria-label={`${p.name} features`}>
                                    {p.features.map((f) => (
                                        <li key={f} className="flex gap-2.5"><Check />{f}</li>
                                    ))}
                                </ul>
                            </div>
                        </li>
                    );
                })}
            </ul>

            {footnote && <p className="mt-8 text-center text-xs text-muted-foreground">{footnote}</p>}

            <div
                className={`fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-[transform,visibility] duration-200 [transition-timing-function:cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none md:hidden ${showBar ? "visible translate-y-0" : "invisible translate-y-full"}`}
            >
                <button
                    type="button"
                    onClick={backToControls}
                    className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-input bg-background px-4 text-sm text-foreground active:scale-[0.98] motion-reduce:active:scale-100 ${focus}`}
                >
                    <span className="font-medium tabular-nums">{people(seats)} · Billed {billing}</span>
                    <span className="text-muted-foreground underline underline-offset-2">Change</span>
                </button>
            </div>
        </section>
    );
}

export { PricingSection };
