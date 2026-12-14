"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { Plus, Receipt, Save, Trash2 } from "lucide-react";

type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type InvoiceLine = {
  id: string;
  description: string;
  quantity: number;
  /** Unit price. */
  rate: number;
};

export type InvoiceStatus = "draft" | "sent" | "paid";

export type InvoiceData = {
  number: string;
  customer: string;
  email: string;
  issued: string;
  due: string;
  notes?: string;
  taxPercent: number;
  discountPercent: number;
  lines: InvoiceLine[];
};

export type InvoiceBuilderProps = React.ComponentProps<"div"> & {
  /** Invoice shown on mount. */
  invoice: InvoiceData;
  /** ISO 4217 currency code. @default "USD" */
  currency?: string;
  /** BCP 47 locale. @default "en-US" */
  locale?: string;
  /** Heading. @default "Invoice builder" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Invoice status on mount. @default "draft" */
  defaultStatus?: InvoiceStatus;
  /** Called when the invoice is saved. */
  onSave?: (invoice: InvoiceData & { status: InvoiceStatus }) => void;
};

const STATUS_LABEL: Record<InvoiceStatus, string> = { draft: "Draft", sent: "Sent", paid: "Paid" };
const STATUS_STYLE: Record<InvoiceStatus, string> = {
  draft: "border-border bg-muted text-muted-foreground",
  sent: "border-border bg-secondary text-secondary-foreground",
  paid: "border-primary/30 bg-primary/10 text-primary",
};

function computeTotals(lines: InvoiceLine[], taxPercent: number, discountPercent: number) {
  const subtotal = lines.reduce(
    (sum, line) => sum + Math.max(0, line.quantity) * Math.max(0, line.rate),
    0,
  );
  const discount = subtotal * (Math.min(100, Math.max(0, discountPercent)) / 100);
  const taxable = subtotal - discount;
  const tax = taxable * (Math.min(100, Math.max(0, taxPercent)) / 100);
  return { subtotal, discount, tax, total: taxable + tax };
}

function radioKeys<T extends string>(
  event: React.KeyboardEvent,
  options: readonly T[],
  value: T,
  select: (next: T) => void,
) {
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
  event.preventDefault();
  const last = options.length - 1;
  const index = Math.max(0, options.indexOf(value));
  let nextIndex = index;
  if (event.key === "Home") nextIndex = 0;
  else if (event.key === "End") nextIndex = last;
  else if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = index === last ? 0 : index + 1;
  else nextIndex = index === 0 ? last : index - 1;
  const next = options[nextIndex];
  if (!next) return;
  select(next);
  event.currentTarget.closest('[role="radiogroup"]')?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[nextIndex]?.focus();
}

/**
 * An invoice editor with editable line items, discount and tax, live totals,
 * status switching and save or reset actions.
 *
 * @requires react, lucide-react
 */
export function InvoiceBuilder({
  invoice,
  currency = "USD",
  locale = "en-US",
  title = "Invoice builder",
  description,
  defaultStatus = "draft",
  onSave,
  className,
  ...props
}: InvoiceBuilderProps) {
  const formatter = React.useMemo(() => {
    const format = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    });
    return (amount: number) => format.format(amount);
  }, [currency, locale]);

  const [lines, setLines] = React.useState<InvoiceLine[]>(invoice.lines);
  const [taxPercent, setTaxPercent] = React.useState(invoice.taxPercent);
  const [discountPercent, setDiscountPercent] = React.useState(invoice.discountPercent);
  const [notes, setNotes] = React.useState(invoice.notes ?? "");
  const [status, setStatus] = React.useState<InvoiceStatus>(defaultStatus);
  const [notice, setNotice] = React.useState("");
  const noticeTimer = React.useRef<number | null>(null);

  const totals = computeTotals(lines, taxPercent, discountPercent);

  React.useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  const announce = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3200);
  };

  const patchLine = (id: string, patch: Partial<InvoiceLine>) => {
    setLines((current) => current.map((line) => (line.id === id ? { ...line, ...patch } : line)));
  };

  const addLine = () => {
    setLines((current) => [...current, { id: `line-${Date.now()}`, description: "", quantity: 1, rate: 0 }]);
    announce("Line item added.");
  };

  const removeLine = (id: string) => {
    if (lines.length === 1) return;
    setLines((current) => current.filter((line) => line.id !== id));
    announce("Line item removed.");
  };

  return (
    <div
      data-slot="invoice-builder"
      data-total={totals.total.toFixed(2)}
      data-line-count={lines.length}
      data-status={status}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <Receipt className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
            {description ? (
              <p className="text-sm leading-5 text-muted-foreground">{description}</p>
            ) : null}
          </div>
        </div>
        <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium", STATUS_STYLE[status])}>
          <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
          {STATUS_LABEL[status]}
        </span>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-background p-1.5">
        <div role="radiogroup" aria-label="Invoice status" className="flex items-center gap-1">
          {(["draft", "sent", "paid"] as const).map((entry) => (
            <button
              key={entry}
              type="button"
              role="radio"
              aria-checked={status === entry}
              tabIndex={status === entry ? 0 : -1}
              onClick={() => setStatus(entry)}
              onKeyDown={(event) => radioKeys(event, ["draft", "sent", "paid"] as const, status, setStatus)}
              className={cn(
                "rounded-md px-2 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                status === entry ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {STATUS_LABEL[entry]}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="tabular-nums">
            {invoice.number} · {invoice.customer}
          </span>
          <span>
            Issued {invoice.issued} · Due {invoice.due}
          </span>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_270px] lg:items-start">
        <div className="min-w-0 rounded-xl border bg-background">
          <div className="flex items-center justify-between gap-2 border-b px-3.5 py-2.5">
            <h3 className="text-sm font-semibold">Line items</h3>
            <button
              type="button"
              onClick={addLine}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border bg-background px-2 py-1 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="size-3" aria-hidden="true" />
              Add line
            </button>
          </div>

          <div className="space-y-2 p-3.5">
            <div className="hidden grid-cols-[minmax(0,1fr)_66px_92px_92px_36px] gap-2 px-1 text-xs font-medium text-muted-foreground sm:grid">
              <span>Description</span>
              <span className="text-right">Qty</span>
              <span className="text-right">Rate</span>
              <span className="text-right">Amount</span>
              <span className="sr-only">Actions</span>
            </div>
            {lines.map((line, index) => (
              <div
                key={line.id}
                className="grid grid-cols-2 items-center gap-2 rounded-lg border bg-background p-1.5 sm:grid-cols-[minmax(0,1fr)_66px_92px_92px_36px]"
              >
                <input
                  value={line.description}
                  onChange={(event) => patchLine(line.id, { description: event.target.value })}
                  aria-label={`Description for line ${index + 1}`}
                  placeholder="Describe the work"
                  className="col-span-2 h-8 rounded-md border border-transparent bg-transparent px-2 text-sm font-medium outline-none placeholder:text-muted-foreground/60 hover:border-border focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/30 sm:col-span-1"
                />
                <input
                  type="number"
                  min={1}
                  value={line.quantity}
                  onChange={(event) => patchLine(line.id, { quantity: Math.max(1, Number(event.target.value) || 1) })}
                  aria-label={`Quantity for ${line.description || `line ${index + 1}`}`}
                  className="h-8 w-full rounded-md border bg-background px-2 text-right text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={line.rate}
                  onChange={(event) => patchLine(line.id, { rate: Math.max(0, Number(event.target.value) || 0) })}
                  aria-label={`Rate for ${line.description || `line ${index + 1}`}`}
                  className="h-8 w-full rounded-md border bg-background px-2 text-right text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <span className="px-1 text-right text-sm font-semibold tabular-nums">
                  {formatter(Math.max(0, line.quantity) * Math.max(0, line.rate))}
                </span>
                <button
                  type="button"
                  onClick={() => removeLine(line.id)}
                  disabled={lines.length === 1}
                  aria-label={`Remove ${line.description || `line ${index + 1}`}`}
                  className="grid size-7 place-items-center justify-self-end rounded text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Trash2 className="size-3" aria-hidden="true" />
                </button>
              </div>
            ))}

            <div className="grid gap-2 pt-1 sm:grid-cols-2">
              <label className="flex items-center justify-between gap-2 rounded-lg border bg-background px-2.5 py-1.5 text-sm">
                <span className="font-medium text-muted-foreground">Discount</span>
                <span className="flex items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={discountPercent}
                    onChange={(event) => setDiscountPercent(Math.min(100, Math.max(0, Number(event.target.value) || 0)))}
                    aria-label="Discount percent"
                    className="h-6 w-12 rounded border bg-background px-1 text-right text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <span className="text-muted-foreground">%</span>
                </span>
              </label>
              <label className="flex items-center justify-between gap-2 rounded-lg border bg-background px-2.5 py-1.5 text-sm">
                <span className="font-medium text-muted-foreground">Tax</span>
                <span className="flex items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={taxPercent}
                    onChange={(event) => setTaxPercent(Math.min(100, Math.max(0, Number(event.target.value) || 0)))}
                    aria-label="Tax percent"
                    className="h-6 w-12 rounded border bg-background px-1 text-right text-sm tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <span className="text-muted-foreground">%</span>
                </span>
              </label>
            </div>

            <label className="block">
              <span className="mb-1 block text-sm font-medium text-muted-foreground">Notes</span>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={3}
                aria-label="Invoice notes"
                placeholder="Payment terms or a short note"
                className="w-full resize-none rounded-lg border bg-background px-2.5 py-2 text-sm leading-5 outline-none placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
          </div>
        </div>

        <aside className="space-y-3 rounded-xl border bg-background p-3.5">
          <h3 className="text-sm font-semibold">Summary</h3>
          <dl className="space-y-1.5 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="tabular-nums">{formatter(totals.subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Discount</dt>
              <dd className="tabular-nums text-primary">−{formatter(totals.discount)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Tax</dt>
              <dd className="tabular-nums">{formatter(totals.tax)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t pt-2 text-sm font-semibold">
              <dt>Total due</dt>
              <dd className="tabular-nums">{formatter(totals.total)}</dd>
            </div>
          </dl>

          <div className="rounded-lg border bg-muted/40 px-2.5 py-2 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">
              {lines.length} {lines.length === 1 ? "line item" : "line items"}
            </p>
            <p className="mt-0.5">Totals update as you type.</p>
          </div>

          <button
            type="button"
            onClick={() => {
              onSave?.({ ...invoice, lines, taxPercent, discountPercent, notes, status });
              announce(`${invoice.number} saved as ${STATUS_LABEL[status].toLowerCase()}.`);
            }}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Save className="size-3.5" aria-hidden="true" />
            Save invoice
          </button>
        </aside>
      </div>

      <p className="sr-only" aria-live="polite">{notice}</p>
    </div>
  );
}

export default InvoiceBuilder;
