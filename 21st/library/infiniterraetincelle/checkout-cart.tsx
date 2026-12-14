"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  Check,
  Loader2,
  Minus,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type CartItem = {
  id: string;
  name: string;
  /** Short variant line, e.g. "Sand · Large". */
  variant?: string;
  /** Unit price. */
  price: number;
  quantity: number;
};

export type ShippingOption = {
  id: string;
  label: string;
  price: number;
  /** Delivery estimate, e.g. "2–3 business days". */
  eta: string;
};

export type CheckoutCartProps = React.ComponentProps<"div"> & {
  /** Cart lines. */
  items: CartItem[];
  /** Delivery options. @default [] */
  shippingOptions?: ShippingOption[];
  /** Heading. @default "Checkout" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Delivery option selected on mount. Defaults to the first option. */
  defaultShippingId?: string;
  /** ISO 4217 currency code. @default "USD" */
  currency?: string;
  /** BCP 47 locale. @default "en-US" */
  locale?: string;
  /** Tax rate in percent. @default 8 */
  taxRate?: number;
  /** Optional reassurance line shown under the payment button. */
  footnote?: string;
  /** Called once the simulated payment succeeds. */
  onCheckout?: (payload: { items: CartItem[]; shippingId: string; total: number }) => void;
};

type Stage = "idle" | "processing" | "complete";

/**
 * A cart and checkout panel with editable quantities, removable lines, a
 * keyboard delivery radio group, a live summary and a simulated payment
 * confirmation. Data comes from props.
 *
 * @requires react, lucide-react
 */
export function CheckoutCart({
  items,
  shippingOptions = [],
  title = "Checkout",
  description,
  defaultShippingId,
  currency = "USD",
  locale = "en-US",
  taxRate = 8,
  footnote,
  onCheckout,
  className,
  ...props
}: CheckoutCartProps) {
  const [lines, setLines] = React.useState<CartItem[]>(items);
  const [shippingId, setShippingId] = React.useState(defaultShippingId ?? shippingOptions[0]?.id ?? "");
  const [stage, setStage] = React.useState<Stage>("idle");
  const [orderNumber, setOrderNumber] = React.useState("");
  const [orderTotal, setOrderTotal] = React.useState(0);
  const shippingRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const processingTimer = React.useRef<number | null>(null);
  const confirmationRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => setLines(items), [items]);

  React.useEffect(() => {
    if (stage === "complete") confirmationRef.current?.focus();
  }, [stage]);

  React.useEffect(() => () => {
    if (processingTimer.current !== null) window.clearTimeout(processingTimer.current);
  }, []);

  const money = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [locale, currency],
  );

  const selectedShipping = shippingOptions.find((option) => option.id === shippingId) ?? shippingOptions[0];
  const itemCount = lines.reduce((total, line) => total + line.quantity, 0);
  const subtotal = lines.reduce((total, line) => total + line.price * line.quantity, 0);
  const shippingPrice = selectedShipping?.price ?? 0;
  const tax = Math.max(0, subtotal * (taxRate / 100));
  const total = Math.max(0, subtotal + shippingPrice + tax);

  const updateQuantity = (id: string, next: number) => {
    const clamped = Math.max(1, Math.min(9, next));
    setLines((current) => current.map((line) => (line.id === id ? { ...line, quantity: clamped } : line)));
  };

  const handleShippingKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const index = shippingOptions.findIndex((option) => option.id === id);
    const offset = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    const next = shippingOptions[(index + offset + shippingOptions.length) % shippingOptions.length];
    if (next) {
      setShippingId(next.id);
      shippingRefs.current.get(next.id)?.focus();
    }
  };

  const placeOrder = () => {
    if (stage !== "idle" || lines.length === 0) return;
    const snapshotTotal = total;
    const snapshotLines = lines.map((line) => ({ ...line }));
    const snapshotShipping = shippingId;
    setStage("processing");
    if (processingTimer.current !== null) window.clearTimeout(processingTimer.current);
    processingTimer.current = window.setTimeout(() => {
      setOrderNumber(`ORD-${Math.floor(10000 + Math.random() * 90000)}`);
      setOrderTotal(snapshotTotal);
      setStage("complete");
      onCheckout?.({ items: snapshotLines, shippingId: snapshotShipping, total: snapshotTotal });
    }, 1200);
  };

  const startNew = () => {
    setLines(items);
    setShippingId(shippingOptions[0]?.id ?? "");
    setOrderNumber("");
    setOrderTotal(0);
    setStage("idle");
  };

  return (
    <div
      data-slot="checkout-cart"
      data-stage={stage}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <ShoppingBag className="size-4" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          {description ? (
            <p className="text-sm leading-5 text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </header>

      {stage === "complete" ? (
        <div
          ref={confirmationRef}
          tabIndex={-1}
          className="flex flex-col items-center gap-4 py-6 text-center outline-none"
        >
          <span className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-7" strokeWidth={3} aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h3 className="text-xl font-semibold tracking-[-0.02em]">Order confirmed</h3>
            <p className="max-w-sm text-sm leading-5 text-muted-foreground">
              {orderNumber} · {money.format(orderTotal)}
              {selectedShipping ? ` · ${selectedShipping.label}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Start a new order
          </button>
          <p className="sr-only" role="status">
            Order {orderNumber} confirmed for {money.format(orderTotal)}.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_290px]">
          <div className="flex flex-col gap-4">
            <section className="overflow-hidden rounded-xl border bg-background">
              <div className="flex items-center justify-between gap-2 border-b px-4 py-3">
                <h3 className="flex items-center gap-2 text-sm font-semibold">
                  Your cart
                  <span className="rounded-full bg-muted px-1.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                    {itemCount} {itemCount === 1 ? "item" : "items"}
                  </span>
                </h3>
                {lines.length > 0 ? <span className="text-xs text-muted-foreground">{money.format(subtotal)}</span> : null}
              </div>

              {lines.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
                  <span className="grid size-11 place-items-center rounded-full bg-muted text-muted-foreground">
                    <ShoppingBag className="size-5" aria-hidden="true" />
                  </span>
                  <p className="text-sm font-medium">Your cart is empty</p>
                  <button
                    type="button"
                    onClick={startNew}
                    className="mt-1 rounded-md border bg-background px-2.5 py-1 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Restore items
                  </button>
                </div>
              ) : (
                <ul className="divide-y">
                  {lines.map((line) => (
                    <li key={line.id} className="flex gap-3 p-4">
                      <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary" aria-hidden="true">
                        <Package className="size-5" />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex min-w-0 flex-col">
                            <p className="truncate text-sm font-medium">{line.name}</p>
                            {line.variant ? <p className="truncate text-xs text-muted-foreground">{line.variant}</p> : null}
                          </div>
                          <span className="shrink-0 text-sm font-semibold tabular-nums">
                            {money.format(line.price * line.quantity)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-md border bg-background">
                            <button
                              type="button"
                              onClick={() => updateQuantity(line.id, line.quantity - 1)}
                              disabled={line.quantity <= 1}
                              aria-label={`Decrease quantity of ${line.name}`}
                              className="grid size-7 place-items-center rounded-l-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Minus className="size-3" aria-hidden="true" />
                            </button>
                            <span className="min-w-6 text-center text-sm font-medium tabular-nums" aria-live="polite">
                              {line.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(line.id, line.quantity + 1)}
                              disabled={line.quantity >= 9}
                              aria-label={`Increase quantity of ${line.name}`}
                              className="grid size-7 place-items-center rounded-r-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              <Plus className="size-3" aria-hidden="true" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => setLines((current) => current.filter((entry) => entry.id !== line.id))}
                            aria-label={`Remove ${line.name} from the cart`}
                            className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {shippingOptions.length > 0 ? (
              <section className="rounded-xl border bg-background p-4">
                <h3 className="text-sm font-semibold">Delivery</h3>
                <div role="radiogroup" aria-label="Delivery method" className="mt-3 grid gap-2">
                  {shippingOptions.map((option) => {
                    const selected = option.id === shippingId;
                    return (
                      <button
                        key={option.id}
                        ref={(element) => {
                          if (element) shippingRefs.current.set(option.id, element);
                          else shippingRefs.current.delete(option.id);
                        }}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => setShippingId(option.id)}
                        onKeyDown={(event) => handleShippingKeyDown(event, option.id)}
                        className={cn(
                          "flex items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                          selected ? "border-primary/40 bg-primary/5" : "bg-background hover:bg-muted/40",
                        )}
                      >
                        <span className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border", selected ? "border-primary" : "border-muted-foreground/40")} aria-hidden="true">
                          {selected ? <span className="size-2 rounded-full bg-primary" /> : null}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium">{option.label}</span>
                            <span className="shrink-0 text-sm font-semibold tabular-nums">
                              {option.price === 0 ? "Free" : money.format(option.price)}
                            </span>
                          </span>
                          <span className="text-xs text-muted-foreground">{option.eta}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : null}
          </div>

          <aside className="flex h-fit flex-col gap-3 rounded-xl border bg-muted/20 p-4 lg:sticky lg:top-4">
            <h3 className="text-sm font-semibold">Order summary</h3>
            <div className="flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between gap-2 text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium tabular-nums text-foreground">{money.format(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-muted-foreground">
                <span>Delivery</span>
                <span className="font-medium tabular-nums text-foreground">
                  {shippingPrice === 0 ? "Free" : money.format(shippingPrice)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-muted-foreground">
                <span>Estimated tax</span>
                <span className="font-medium tabular-nums text-foreground">{money.format(tax)}</span>
              </div>
            </div>
            <div className="flex items-end justify-between gap-2 border-t pt-3">
              <span className="text-sm font-semibold">Total</span>
              <span className="text-xl font-semibold tabular-nums tracking-[-0.02em]">{money.format(total)}</span>
            </div>
            <button
              type="button"
              onClick={placeOrder}
              disabled={lines.length === 0 || stage === "processing"}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {stage === "processing" ? (
                <>
                  <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  Processing…
                </>
              ) : (
                <>
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  Place order
                </>
              )}
            </button>
            {footnote ? (
              <p className="flex items-start gap-1.5 text-xs leading-5 text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
                {footnote}
              </p>
            ) : null}
          </aside>
        </div>
      )}
    </div>
  );
}

export default CheckoutCart;
