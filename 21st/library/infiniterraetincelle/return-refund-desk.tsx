"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ClipboardCheck,
  PackageOpen,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};
function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type ReturnItem = {
  id: string;
  name: string;
  variant: string;
  price: number;
  /** Items that cannot be returned are shown but locked. */
  eligible?: boolean;
};

export type ReturnReason = {
  id: string;
  label: string;
  noteRequired?: boolean;
};

export type RefundMethod = {
  id: string;
  label: string;
  detail: string;
  eta: string;
};

type Condition = "unused" | "opened" | "damaged";

const CONDITIONS: { id: Condition; label: string }[] = [
  { id: "unused", label: "Unused" },
  { id: "opened", label: "Opened" },
  { id: "damaged", label: "Damaged" },
];

export type ReturnRefundDeskProps = React.ComponentProps<"div"> & {
  orderId: string;
  placedOn: string;
  items: ReturnItem[];
  reasons: ReturnReason[];
  methods: RefundMethod[];
  policyDays?: number;
  currency?: string;
  title?: string;
  onRequest?: (payload: { orderId: string; itemIds: string[]; method: string }) => void;
};

function CountUp({ value, reduce, currency }: { value: number; reduce: boolean; currency: string }) {
  const motionValue = useMotionValue(value);
  const text = useTransform(
    motionValue,
    (latest) => `${currency}${Math.round(latest).toLocaleString("en-US")}`,
  );
  React.useEffect(() => {
    if (reduce) {
      motionValue.jump(value);
      return;
    }
    const controls = animate(motionValue, value, { duration: 0.5, ease: EASE });
    return () => controls.stop();
  }, [motionValue, reduce, value]);
  return <motion.span className="tabular-nums">{text}</motion.span>;
}

export function ReturnRefundDesk({
  orderId,
  placedOn,
  items,
  reasons,
  methods,
  policyDays = 30,
  currency = "$",
  title = "Start a return",
  onRequest,
  className,
  ...props
}: ReturnRefundDeskProps) {
  const reduce = useHydratedReducedMotion();
  const [step, setStep] = React.useState<"select" | "review" | "done">("select");
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [reasonByItem, setReasonByItem] = React.useState<Record<string, string>>({});
  const [noteByItem, setNoteByItem] = React.useState<Record<string, string>>({});
  const [conditionByItem, setConditionByItem] = React.useState<Record<string, Condition>>({});
  const [method, setMethod] = React.useState(methods[0]?.id ?? "");
  const [note, setNote] = React.useState("");
  const [error, setError] = React.useState("");
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const firstStepRef = React.useRef(true);
  const [rma, setRma] = React.useState("");

  const chosen = items.filter((item) => selected.has(item.id));
  const total = chosen.reduce((sum, item) => sum + item.price, 0);
  const requiresNote = (itemId: string) =>
    reasons.find((reason) => reason.id === reasonByItem[itemId])?.noteRequired === true;
  const missing = chosen.filter((item) => !reasonByItem[item.id]);
  const missingNotes = chosen.filter(
    (item) => requiresNote(item.id) && !(noteByItem[item.id] ?? "").trim(),
  );

  React.useEffect(() => {
    if (firstStepRef.current) {
      firstStepRef.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  const toggleItem = (item: ReturnItem) => {
    if (item.eligible === false) return;
    setError("");
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
  };

  const goReview = () => {
    if (chosen.length === 0) {
      setError("Select at least one item to return.");
      return;
    }
    if (missing.length > 0) {
      setError("Choose a reason for every selected item.");
      return;
    }
    if (missingNotes.length > 0) {
      setError("Add a short note for the selected reasons that ask for one.");
      return;
    }
    setError("");
    setStep("review");
  };

  const submit = () => {
    const id = `RMA-${orderId.replace(/[^0-9A-Z]/gi, "").slice(-4)}-${Math.floor(
      1000 + Math.random() * 9000,
    )}`;
    setRma(id);
    setStep("done");
    onRequest?.({ orderId, itemIds: chosen.map((item) => item.id), method });
  };

  const reset = () => {
    setStep("select");
    setSelected(new Set());
    setReasonByItem({});
    setNoteByItem({});
    setConditionByItem({});
    setMethod(methods[0]?.id ?? "");
    setNote("");
    setError("");
    setRma("");
  };

  const methodLabel = methods.find((entry) => entry.id === method)?.label ?? "";

  return (
    <div
      data-slot="return-refund-desk"
      data-step={step}
      data-selected={selected.size}
      className={cn(
        "relative flex w-full max-w-3xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            <ShieldCheck className="size-3" aria-hidden="true" />
            Order {orderId} · placed {placedOn}
          </span>
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          <p className="text-sm text-muted-foreground">
            {policyDays}-day returns. Keep the packaging until the refund clears.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          <Check className="size-3.5" aria-hidden="true" />
          Eligible order
        </span>
      </div>

      <div className="flex items-center gap-2" aria-hidden="true">
        {["Select items", "Review", "Done"].map((label, index) => {
          const order = index === 0 ? "select" : index === 1 ? "review" : "done";
          const current =
            step === order ||
            (step === "review" && index === 0) ||
            (step === "done" && index < 2);
          return (
            <React.Fragment key={label}>
              <span
                className={cn(
                  "flex items-center gap-2 text-[11px] font-medium",
                  current ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid size-5 place-items-center rounded-full border text-[10px]",
                    current
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border",
                  )}
                >
                  {step === "done" || (step === "review" && index === 0) ? (
                    <Check className="size-3" />
                  ) : (
                    index + 1
                  )}
                </span>
                {label}
              </span>
              {index < 2 ? (
                <span className="h-px flex-1 bg-border">
                  <motion.span
                    className="block h-px bg-primary"
                    initial={false}
                    animate={{
                      width:
                        step === "select"
                          ? index === 0
                            ? "0%"
                            : "0%"
                          : step === "review"
                            ? index === 0
                              ? "100%"
                              : "0%"
                            : "100%",
                    }}
                    transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                  />
                </span>
              ) : null}
            </React.Fragment>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {step === "select" ? (
          <motion.div
            key="select"
            initial={reduce ? false : { opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: -12 }}
            transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
            className="flex flex-col gap-4"
          >
            <div role="group" aria-label="Items in the order" className="flex flex-col gap-2">
              {items.map((item) => {
                const isOn = selected.has(item.id);
                const locked = item.eligible === false;
                const detailId = `return-detail-${item.id}`;
                return (
                  <div
                    key={item.id}
                    className={cn(
                      "rounded-xl border transition-colors",
                      isOn ? "border-primary/50 bg-primary/[0.04]" : "border-border",
                      locked && "opacity-60",
                    )}
                  >
                    <label
                      className={cn(
                        "flex items-start gap-3 p-3",
                        locked ? "cursor-not-allowed" : "cursor-pointer",
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={isOn}
                        disabled={locked}
                        onChange={() => toggleItem(item)}
                        aria-describedby={locked ? `${detailId}-locked` : undefined}
                        className="mt-0.5 size-4 shrink-0 accent-[var(--primary)] dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />
                      <span className="flex min-w-0 flex-1 items-start justify-between gap-3">
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-sm font-medium">{item.name}</span>
                          <span className="text-xs text-muted-foreground">{item.variant}</span>
                          {locked ? (
                            <span id={`${detailId}-locked`} className="text-[11px] text-muted-foreground">
                              Final sale — this item cannot be returned.
                            </span>
                          ) : null}
                        </span>
                        <span className="text-sm font-semibold tabular-nums">
                          {currency}
                          {item.price.toLocaleString("en-US")}
                        </span>
                      </span>
                    </label>

                    <AnimatePresence initial={false}>
                      {isOn ? (
                        <motion.div
                          id={detailId}
                          key="detail"
                          initial={reduce ? false : { height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div className="grid gap-3 border-t px-3 pb-3 pt-3 sm:grid-cols-2">
                            <label className="flex flex-col gap-1 text-xs font-medium">
                              Reason
                              <span className="relative">
                                <select
                                  value={reasonByItem[item.id] ?? ""}
                                  onChange={(event) => {
                                    setError("");
                                    setReasonByItem((current) => ({
                                      ...current,
                                      [item.id]: event.target.value,
                                    }));
                                  }}
                                  aria-label={`Reason for returning ${item.name}`}
                                  className="w-full appearance-none rounded-lg border bg-background px-2.5 py-1.5 pr-7 text-xs dark:[color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  <option value="">Choose a reason</option>
                                  {reasons.map((reason) => (
                                    <option key={reason.id} value={reason.id}>
                                      {reason.label}
                                    </option>
                                  ))}
                                </select>
                                <ChevronDown
                                  className="pointer-events-none absolute right-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                                  aria-hidden="true"
                                />
                              </span>
                            </label>
                            <fieldset className="flex flex-col gap-1">
                              <legend className="mb-1 text-xs font-medium">Condition</legend>
                              <div className="flex flex-wrap gap-1.5">
                                {CONDITIONS.map((condition) => (
                                  <label
                                    key={condition.id}
                                    className={cn(
                                      "cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                                      (conditionByItem[item.id] ?? "unused") === condition.id
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "bg-background text-muted-foreground hover:bg-muted",
                                    )}
                                  >
                                    <input
                                      type="radio"
                                      name={`condition-${item.id}`}
                                      className="sr-only"
                                      checked={(conditionByItem[item.id] ?? "unused") === condition.id}
                                      onChange={() =>
                                        setConditionByItem((current) => ({
                                          ...current,
                                          [item.id]: condition.id,
                                        }))
                                      }
                                    />
                                    {condition.label}
                                  </label>
                                ))}
                              </div>
                            </fieldset>
                            {requiresNote(item.id) ? (
                              <label className="flex flex-col gap-1 text-xs font-medium sm:col-span-2">
                                What went wrong?
                                <input
                                  value={noteByItem[item.id] ?? ""}
                                  onChange={(event) => {
                                    setError("");
                                    setNoteByItem((current) => ({
                                      ...current,
                                      [item.id]: event.target.value,
                                    }));
                                  }}
                                  aria-label={`What went wrong with ${item.name}`}
                                  required
                                  placeholder="A few words help the warehouse inspect the item."
                                  className="rounded-lg border bg-background px-2.5 py-1.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                              </label>
                            ) : null}
                          </div>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <fieldset className="flex flex-col gap-2">
              <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Refund method
              </legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {methods.map((entry) => (
                  <label
                    key={entry.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-2 rounded-lg border p-2.5 transition-colors",
                      method === entry.id
                        ? "border-primary/60 bg-primary/[0.05]"
                        : "hover:bg-muted/40",
                    )}
                  >
                    <input
                      type="radio"
                      name="refund-method"
                      checked={method === entry.id}
                      onChange={() => setMethod(entry.id)}
                      className="mt-0.5 accent-[var(--primary)] dark:[color-scheme:dark]"
                    />
                    <span className="flex flex-col gap-0.5">
                      <span className="text-xs font-semibold">{entry.label}</span>
                      <span className="text-[11px] leading-4 text-muted-foreground">
                        {entry.detail} · {entry.eta}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="flex flex-col gap-1 text-xs font-medium">
              Anything we should know? (optional)
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={2}
                className="resize-none rounded-lg border bg-background px-2.5 py-2 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Add a short note for the support team."
              />
            </label>
          </motion.div>
        ) : null}

        {step === "review" ? (
          <motion.div
            key="review"
            initial={reduce ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: 16 }}
            transition={{ duration: reduce ? 0 : 0.25, ease: EASE }}
            className="flex flex-col gap-4"
          >
            <h3 ref={headingRef} tabIndex={-1} className="rounded-md text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Review the return
            </h3>
            <ul className="flex flex-col divide-y rounded-xl border">
              {chosen.map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-3 px-3 py-2.5">
                  <span className="flex flex-col gap-0.5">
                    <span className="text-xs font-medium">{item.name}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {reasons.find((reason) => reason.id === reasonByItem[item.id])?.label} ·{" "}
                      {conditionByItem[item.id] ?? "unused"}
                      {noteByItem[item.id]?.trim() ? ` · “${noteByItem[item.id].trim()}”` : ""}
                    </span>
                  </span>
                  <span className="text-xs font-semibold tabular-nums">
                    {currency}
                    {item.price.toLocaleString("en-US")}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between rounded-xl border bg-muted/40 px-3 py-2.5">
              <span className="text-xs text-muted-foreground">
                Refund to {methodLabel.toLowerCase()} · {methods.find((m) => m.id === method)?.eta}
              </span>
              <span className="text-sm font-semibold">
                <CountUp value={total} reduce={reduce} currency={currency} />
              </span>
            </div>
            {note ? (
              <p className="rounded-lg bg-muted/40 px-3 py-2 text-xs leading-5 text-muted-foreground">
                “{note}”
              </p>
            ) : null}
          </motion.div>
        ) : null}

        {step === "done" ? (
          <motion.div
            key="done"
            initial={reduce ? false : { opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
            className="flex flex-col gap-4"
          >
            <div className="flex items-start gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-3.5">
              <motion.span
                initial={reduce ? false : { scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={
                  reduce ? { duration: 0 } : { type: "spring", stiffness: 480, damping: 20 }
                }
                className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-500 text-white"
              >
                <ClipboardCheck className="size-5" aria-hidden="true" />
              </motion.span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <h3 ref={headingRef} tabIndex={-1} className="rounded-md text-sm font-semibold text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-emerald-300">
                  Return requested
                </h3>
                <p className="text-xs leading-5 text-muted-foreground">
                  Reference <span className="font-semibold text-foreground">{rma}</span>. Drop the
                  parcel at any pickup point within 7 days.
                </p>
              </div>
            </div>
            <ol className="flex flex-col gap-0">
              {[
                { label: "Request received", detail: "Just now", done: true },
                { label: "Return label issued", detail: "Within minutes", done: true },
                { label: "Parcel in transit", detail: "Waiting for drop-off", done: false },
                { label: "Refund issued", detail: methods.find((m) => m.id === method)?.eta ?? "", done: false },
              ].map((event, index, list) => (
                <li key={event.label} className="flex gap-3">
                  <span className="flex flex-col items-center">
                    <span
                      className={cn(
                        "grid size-6 place-items-center rounded-full border text-[10px]",
                        event.done
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-border bg-background text-muted-foreground",
                      )}
                    >
                      {event.done ? <Check className="size-3" /> : index + 1}
                    </span>
                    {index < list.length - 1 ? <span className="h-6 w-px bg-border" /> : null}
                  </span>
                  <span className="flex flex-col pb-2">
                    <span className="text-xs font-medium">{event.label}</span>
                    <span className="text-[11px] text-muted-foreground">{event.detail}</span>
                  </span>
                </li>
              ))}
            </ol>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {error ? (
        <p role="alert" className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
        <button
          type="button"
          onClick={step === "review" ? () => setStep("select") : reset}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {step === "review" ? (
            <>
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back to items
            </>
          ) : (
            <>
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </>
          )}
        </button>
        {step === "select" ? (
          <button
            type="button"
            onClick={goReview}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Continue
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
        {step === "review" ? (
          <button
            type="button"
            onClick={submit}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <PackageOpen className="size-3.5" aria-hidden="true" />
            Submit return
          </button>
        ) : null}
        {step === "done" ? (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Truck className="size-3.5" aria-hidden="true" />
            Start another return
          </button>
        ) : null}
      </div>

      <p className="sr-only" aria-live="polite">
        {step === "done"
          ? `Return requested with reference ${rma}. Refund of ${currency}${total} to ${methodLabel}.`
          : `${selected.size} items selected.`}
      </p>
    </div>
  );
}

export default ReturnRefundDesk;
