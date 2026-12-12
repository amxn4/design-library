"use client";

import { cn } from "cn";

export interface PriceTier {
  /** Smallest quantity this tier applies to. Order tiers from the smallest up. */
  minQuantity: number;
  /** Short label such as "1", "2–3" or "4+". */
  label: string;
  unitPrice: number;
}

export interface TierPricingProps {
  tiers: PriceTier[];
  /** The quantity in the cart. The matching tier is highlighted. */
  quantity: number;
  /** ISO currency code. */
  currency?: string;
  locale?: string;
  /** Text before each tier label. */
  prefix?: string;
  /** Text after each unit price. */
  suffix?: string;
  /** Let people pick a tier; called with the tier's `minQuantity`. */
  onSelect?: (quantity: number) => void;
  className?: string;
}

const money = (value: number, currency: string, locale: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency }).format(value);

/** Index of the tier a quantity falls into. */
export const getTierIndex = (tiers: PriceTier[], quantity: number) =>
  tiers.reduce(
    (found, tier, index) => (quantity >= tier.minQuantity ? index : found),
    0,
  );

/** Total for a quantity at its tier price, and the saving against the first tier. */
export const getTierTotal = (tiers: PriceTier[], quantity: number) => {
  const unitPrice = tiers[getTierIndex(tiers, quantity)]?.unitPrice ?? 0;
  const total = unitPrice * quantity;
  const full = (tiers[0]?.unitPrice ?? 0) * quantity;
  return { unitPrice, total, full, saving: full - total };
};

/**
 * Volume price breaks in a segmented strip. A sliding highlight sits on the
 * tier the current quantity falls into. Pass `onSelect` to make the tiers
 * clickable.
 */
export const TierPricing = ({
  tiers,
  quantity,
  currency = "USD",
  locale = "en-US",
  prefix = "Buy ",
  suffix = " each",
  onSelect,
  className,
}: TierPricingProps) => {
  const active = getTierIndex(tiers, quantity);
  const Item = onSelect ? "button" : "div";

  return (
    <div
      role={onSelect ? "radiogroup" : "list"}
      aria-label="Volume pricing"
      className={cn("relative grid rounded-xl bg-muted p-1", className)}
      style={{ gridTemplateColumns: `repeat(${tiers.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 rounded-lg bg-background shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{
          width: `calc((100% - 0.5rem) / ${tiers.length})`,
          transform: `translateX(${active * 100}%)`,
        }}
      />
      {tiers.map((tier, index) => (
        <Item
          key={tier.label}
          {...(onSelect
            ? {
                type: "button" as const,
                role: "radio",
                "aria-checked": index === active,
                onClick: () => onSelect(tier.minQuantity),
              }
            : {
                role: "listitem",
                "aria-current": index === active ? ("true" as const) : undefined,
              })}
          className={cn(
            "relative flex flex-col items-center rounded-lg py-1.5 text-center transition-colors duration-300 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none",
            index === active ? "text-foreground" : "text-muted-foreground",
            onSelect && "cursor-pointer hover:text-foreground",
          )}
        >
          <span className="text-xs">
            {prefix}
            {tier.label}
          </span>
          <span className="text-sm font-medium tabular-nums">
            {money(tier.unitPrice, currency, locale)}
            {suffix}
          </span>
        </Item>
      ))}
    </div>
  );
};
