"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  CreditCard,
  Menu,
  Plus,
  Receipt,
  Wallet,
  X,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported status values for finance transactions.
 */
export type TransactionStatus = "Approved" | "Declined" | "Refunded";

/**
 * Supported transaction types.
 */
export type TransactionType = "Sale" | "Refund";

/**
 * Postal and contact details for billing or shipping.
 */
export interface TransactionAddress {
  /** Street line. */
  street: string;
  /** City name. */
  city: string;
  /** State or region. */
  state: string;
  /** Postal zip code. */
  zipcode: string;
  /** Contact phone number. */
  phone: string;
}

/**
 * Single financial transaction record shown in the table and inspector drawer.
 */
export interface FinanceTransaction {
  /** Unique transaction identifier. */
  id: string;
  /** Customer display name. */
  customerName: string;
  /** Customer initials for the avatar badge. */
  customerInitials: string;
  /** Numeric or alphanumeric customer reference ID. */
  customerId: string;
  /** Invoice number. */
  invoice: string;
  /** Sale or Refund. */
  type: TransactionType;
  /** Current settlement status. */
  status: TransactionStatus;
  /** Payment card network label. */
  cardBrand: string;
  /** Last four digits of the payment card. */
  cardLast4: string;
  /** Short table date string. */
  shortDate: string;
  /** Detailed timestamp string shown in the inspector. */
  fullDate: string;
  /** Transaction amount in USD. */
  amount: number;
  /** Gateway settlement note revealed on More details. */
  gatewayNote: string;
  /** Billing contact details. */
  billing: TransactionAddress;
  /** Shipping contact details. */
  shipping: TransactionAddress;
}

/**
 * KPI stat summary item shown at the top of the overview dashboard.
 */
export interface FinanceKpiItem {
  /** Unique stat key. */
  id: string;
  /** Metric label. */
  label: string;
  /** Formatted metric value. */
  value: string;
  /** Percentage delta string. */
  delta: string;
  /** Trend direction. */
  trend: "up" | "down";
}

/**
 * Props for FinanceTransactionDrawer.
 */
export interface FinanceTransactionDrawerProps {
  /** Top bar brand title. */
  brandTitle?: string;
  /** Signed-in operator display name. */
  operatorName?: string;
  /** Signed-in operator initials. */
  operatorInitials?: string;
  /** Initial list of transactions. */
  initialTransactions?: FinanceTransaction[];
  /** Transaction ID selected in the inspector drawer on mount. */
  defaultSelectedId?: string;
  /** Optional outer container class name. */
  className?: string;
  /** Callback fired when a transaction row is selected. */
  onSelectTransaction?: (transaction: FinanceTransaction) => void;
  /** Callback fired when a new payment is created. */
  onCreatePayment?: (transaction: FinanceTransaction) => void;
}

type RevenuePeriod = "year" | "six-months" | "quarter";

const DEFAULT_KPIS: FinanceKpiItem[] = [
  {
    id: "approved",
    label: "Approved Transactions",
    value: "1,748",
    delta: "3.54%",
    trend: "up",
  },
  {
    id: "declined",
    label: "Declined Transactions",
    value: "224",
    delta: "1.23%",
    trend: "up",
  },
  {
    id: "refunded",
    label: "Refunded Transactions",
    value: "87",
    delta: "3.54%",
    trend: "down",
  },
  {
    id: "customers",
    label: "New Customers",
    value: "344",
    delta: "1.23%",
    trend: "down",
  },
];

const DEFAULT_TRANSACTIONS: FinanceTransaction[] = [
  {
    id: "tx-1",
    customerName: "Leslie Alexander",
    customerInitials: "LA",
    customerId: "548065",
    invoice: "91362",
    type: "Sale",
    status: "Approved",
    cardBrand: "Mastercard",
    cardLast4: "5943",
    shortDate: "08/15/25",
    fullDate: "08/15/2025 11:26 AM PDT",
    amount: 7890.0,
    gatewayNote: "Settled via primary merchant processor. AVS and CVV matched.",
    billing: {
      street: "3199 Wayback Lane",
      city: "Huntington Station",
      state: "New York",
      zipcode: "11746",
      phone: "631-433-4375",
    },
    shipping: {
      street: "1801 Gordon Street",
      city: "Mira Loma",
      state: "California",
      zipcode: "91752",
      phone: "951-703-9831",
    },
  },
  {
    id: "tx-2",
    customerName: "Dianne Russell",
    customerInitials: "DR",
    customerId: "391402",
    invoice: "91358",
    type: "Refund",
    status: "Declined",
    cardBrand: "Visa",
    cardLast4: "0039",
    shortDate: "08/12/25",
    fullDate: "08/12/2025 04:10 PM PDT",
    amount: 127.25,
    gatewayNote: "Issuer declined refund reversal; awaiting cardholder re-authorization.",
    billing: {
      street: "742 Oakridge Avenue",
      city: "Austin",
      state: "Texas",
      zipcode: "78704",
      phone: "512-555-0194",
    },
    shipping: {
      street: "742 Oakridge Avenue",
      city: "Austin",
      state: "Texas",
      zipcode: "78704",
      phone: "512-555-0194",
    },
  },
  {
    id: "tx-3",
    customerName: "Marcus Vance",
    customerInitials: "MV",
    customerId: "612094",
    invoice: "91344",
    type: "Sale",
    status: "Approved",
    cardBrand: "Visa",
    cardLast4: "4418",
    shortDate: "08/10/25",
    fullDate: "08/10/2025 09:42 AM PDT",
    amount: 1450.5,
    gatewayNote: "Instant capture completed. Receipt emailed to customer.",
    billing: {
      street: "408 Cedar Park Drive",
      city: "Seattle",
      state: "Washington",
      zipcode: "98109",
      phone: "206-555-0132",
    },
    shipping: {
      street: "408 Cedar Park Drive",
      city: "Seattle",
      state: "Washington",
      zipcode: "98109",
      phone: "206-555-0132",
    },
  },
  {
    id: "tx-4",
    customerName: "Elena Rostova",
    customerInitials: "ER",
    customerId: "784210",
    invoice: "91319",
    type: "Refund",
    status: "Refunded",
    cardBrand: "Mastercard",
    cardLast4: "8821",
    shortDate: "08/08/25",
    fullDate: "08/08/2025 02:15 PM PDT",
    amount: 340.0,
    gatewayNote: "Full refund issued on customer request within 14-day window.",
    billing: {
      street: "95 Harbor View Road",
      city: "Boston",
      state: "Massachusetts",
      zipcode: "02110",
      phone: "617-555-0188",
    },
    shipping: {
      street: "95 Harbor View Road",
      city: "Boston",
      state: "Massachusetts",
      zipcode: "02110",
      phone: "617-555-0188",
    },
  },
];

const PERIOD_SERIES: Record<
  RevenuePeriod,
  {
    label: string;
    grossTotal: string;
    grossDelta: string;
    netTotal: string;
    netDelta: string;
    labels: string[];
    gross: number[];
    net: number[];
    bars: number[];
  }
> = {
  year: {
    label: "This year",
    grossTotal: "$48,580",
    grossDelta: "+3.12% last year",
    netTotal: "$29,540",
    netDelta: "+1.54% last year",
    labels: ["Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
    gross: [60, 68, 79, 51, 56, 62, 76, 75, 88, 93, 94, 81],
    net: [35, 39, 31, 37, 36, 40, 45, 57, 41, 46, 54, 62],
    bars: [12, 16, 10, 18, 22, 14, 19, 15, 13, 17, 21, 18],
  },
  "six-months": {
    label: "Last 6 months",
    grossTotal: "$26,910",
    grossDelta: "+4.40% prior period",
    netTotal: "$17,120",
    netDelta: "+2.18% prior period",
    labels: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
    gross: [70, 74, 84, 89, 92, 85],
    net: [42, 49, 44, 51, 56, 61],
    bars: [16, 19, 14, 21, 23, 18],
  },
  quarter: {
    label: "This quarter",
    grossTotal: "$14,240",
    grossDelta: "+2.85% last quarter",
    netTotal: "$9,480",
    netDelta: "+1.92% last quarter",
    labels: ["Nov", "Dec", "Jan"],
    gross: [82, 91, 86],
    net: [48, 55, 60],
    bars: [18, 24, 20],
  },
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function buildSvgLinePath(values: number[], width: number, height: number): string {
  if (values.length === 0) return "";
  const padX = 16;
  const padTop = 14;
  const padBottom = 18;
  const usableW = width - padX * 2;
  const usableH = height - padTop - padBottom;
  const stepX = values.length > 1 ? usableW / (values.length - 1) : 0;

  return values
    .map((val, idx) => {
      const x = padX + idx * stepX;
      const y = padTop + usableH * (1 - val / 100);
      return `${idx === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

function getStatusBadgeClasses(status: TransactionStatus): string {
  switch (status) {
    case "Approved":
      return "border-primary/25 bg-primary/10 text-foreground";
    case "Declined":
      return "border-destructive/30 bg-destructive text-destructive-foreground";
    case "Refunded":
      return "border-border bg-secondary text-secondary-foreground";
  }
}

/**
 * Finance overview workspace with KPI summary cards, dual-line SVG revenue chart,
 * clickable transactions table, and an animated Transaction Details inspector drawer.
 */
export function FinanceTransactionDrawer({
  brandTitle = "Finance",
  operatorName = "Andrew Tang",
  operatorInitials = "AT",
  initialTransactions = DEFAULT_TRANSACTIONS,
  defaultSelectedId = "tx-1",
  className,
  onSelectTransaction,
  onCreatePayment,
}: FinanceTransactionDrawerProps) {
  const componentId = useId();
  const [transactions, setTransactions] =
    useState<FinanceTransaction[]>(initialTransactions);
  const [selectedId, setSelectedId] = useState<string | null>(defaultSelectedId);
  const [period, setPeriod] = useState<RevenuePeriod>("year");
  const [statusFilter, setStatusFilter] = useState<"all" | TransactionStatus>("all");
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [showNewPayment, setShowNewPayment] = useState(false);
  const [compactNavOpen, setCompactNavOpen] = useState(false);

  const [newCustomer, setNewCustomer] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newType, setNewType] = useState<TransactionType>("Sale");
  const [newStatus, setNewStatus] = useState<TransactionStatus>("Approved");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowNewPayment(false);
        setCompactNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredTransactions = useMemo(() => {
    if (statusFilter === "all") return transactions;
    return transactions.filter((tx) => tx.status === statusFilter);
  }, [transactions, statusFilter]);

  const selectedTransaction = useMemo(
    () => transactions.find((tx) => tx.id === selectedId) ?? null,
    [transactions, selectedId]
  );

  const activeSeries = PERIOD_SERIES[period];
  const chartWidth = 620;
  const chartHeight = 190;
  const grossPath = useMemo(
    () => buildSvgLinePath(activeSeries.gross, chartWidth, chartHeight),
    [activeSeries.gross]
  );
  const netPath = useMemo(
    () => buildSvgLinePath(activeSeries.net, chartWidth, chartHeight),
    [activeSeries.net]
  );

  const handleSelectRow = (tx: FinanceTransaction) => {
    setSelectedId(tx.id);
    setShowMoreDetails(false);
    onSelectTransaction?.(tx);
  };

  const handleCreatePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const customer = newCustomer.trim();
    const parsedAmount = Number.parseFloat(newAmount);
    if (!customer || Number.isNaN(parsedAmount) || parsedAmount <= 0) return;

    const parts = customer.split(/\s+/);
    const initials = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("");

    const created: FinanceTransaction = {
      id: `tx-${Date.now()}`,
      customerName: customer,
      customerInitials: initials || "CU",
      customerId: String(410000 + transactions.length * 17),
      invoice: String(91370 + transactions.length),
      type: newType,
      status: newStatus,
      cardBrand: "Visa",
      cardLast4: "4242",
      shortDate: "08/18/25",
      fullDate: "08/18/2025 10:15 AM PDT",
      amount: parsedAmount,
      gatewayNote: "Recorded manually from overview dashboard.",
      billing: {
        street: "500 Market Street",
        city: "San Francisco",
        state: "California",
        zipcode: "94105",
        phone: "415-555-0140",
      },
      shipping: {
        street: "500 Market Street",
        city: "San Francisco",
        state: "California",
        zipcode: "94105",
        phone: "415-555-0140",
      },
    };

    setTransactions((prev) => [created, ...prev]);
    setSelectedId(created.id);
    onCreatePayment?.(created);
    setNewCustomer("");
    setNewAmount("");
    setShowNewPayment(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Finance transaction dashboard"
        className={cn(
          "relative flex w-full flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground shadow-sm xl:flex-row",
          className
        )}
      >
        {/* Main Overview Area */}
        <div className="min-w-0 flex-1 bg-muted/20">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCompactNavOpen((prev) => !prev)}
                aria-label="Toggle quick navigation"
                aria-expanded={compactNavOpen}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
              >
                <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Wallet className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="text-base font-semibold leading-normal text-foreground">
                  {brandTitle}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-sm font-semibold leading-normal text-secondary-foreground">
                {operatorInitials}
              </div>
              <span className="text-sm font-medium leading-normal text-foreground">
                {operatorName}
              </span>
            </div>
          </div>

          {/* Quick Navigation Strip */}
          <AnimatePresence>
            {compactNavOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden border-b border-border bg-card px-4 sm:px-6"
              >
                <div className="flex flex-wrap items-center gap-2 py-3">
                  {(["all", "Approved", "Declined", "Refunded"] as const).map(
                    (statusOpt) => (
                      <button
                        key={statusOpt}
                        type="button"
                        onClick={() => setStatusFilter(statusOpt)}
                        className={cn(
                          "inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                          statusFilter === statusOpt
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                        )}
                      >
                        {statusOpt === "all" ? "All transactions" : statusOpt}
                      </button>
                    )
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-6 p-4 sm:p-6">
            {/* Overview Header & CTA */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-bold leading-normal tracking-tight text-foreground">
                Overview
              </h2>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowNewPayment((prev) => !prev)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <Plus className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>New payment</span>
              </motion.button>
            </div>

            {/* New Payment Inline Drawer */}
            <AnimatePresence>
              {showNewPayment && (
                <motion.form
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  onSubmit={handleCreatePaymentSubmit}
                  className="rounded-2xl border border-border bg-card p-4 shadow-sm"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold leading-normal text-foreground">
                      Record new payment
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowNewPayment(false)}
                      aria-label="Cancel new payment"
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label
                        htmlFor={`${componentId}-customer`}
                        className="mb-1 block text-sm font-medium leading-normal text-foreground"
                      >
                        Customer name
                      </label>
                      <input
                        id={`${componentId}-customer`}
                        type="text"
                        required
                        value={newCustomer}
                        onChange={(e) => setNewCustomer(e.target.value)}
                        placeholder="e.g. Nadia Patel"
                        className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`${componentId}-amount`}
                        className="mb-1 block text-sm font-medium leading-normal text-foreground"
                      >
                        Amount (USD)
                      </label>
                      <input
                        id={`${componentId}-amount`}
                        type="number"
                        step="0.01"
                        min="1"
                        required
                        value={newAmount}
                        onChange={(e) => setNewAmount(e.target.value)}
                        placeholder="245.00"
                        className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground placeholder:text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`${componentId}-type`}
                        className="mb-1 block text-sm font-medium leading-normal text-foreground"
                      >
                        Type
                      </label>
                      <select
                        id={`${componentId}-type`}
                        value={newType}
                        onChange={(e) =>
                          setNewType(e.target.value as TransactionType)
                        }
                        className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <option value="Sale">Sale</option>
                        <option value="Refund">Refund</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor={`${componentId}-status`}
                        className="mb-1 block text-sm font-medium leading-normal text-foreground"
                      >
                        Status
                      </label>
                      <select
                        id={`${componentId}-status`}
                        value={newStatus}
                        onChange={(e) =>
                          setNewStatus(e.target.value as TransactionStatus)
                        }
                        className="min-h-11 w-full rounded-xl border border-input bg-background px-3 text-sm leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <option value="Approved">Approved</option>
                        <option value="Declined">Declined</option>
                        <option value="Refunded">Refunded</option>
                      </select>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowNewPayment(false)}
                      className="inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-4 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold leading-normal text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <Receipt className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      <span>Save payment</span>
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* 4 KPI Stat Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {DEFAULT_KPIS.map((kpi) => {
                const isUp = kpi.trend === "up";
                return (
                  <div
                    key={kpi.id}
                    className="rounded-2xl border border-border bg-card p-4 shadow-sm"
                  >
                    <p className="text-sm font-medium leading-normal text-muted-foreground">
                      {kpi.label}
                    </p>
                    <div className="mt-2 flex flex-wrap items-baseline gap-2">
                      <span className="text-2xl font-bold tabular-nums leading-normal text-foreground">
                        {kpi.value}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-sm font-semibold leading-normal",
                          isUp
                            ? "bg-primary/10 text-foreground"
                            : "bg-destructive/15 text-foreground"
                        )}
                      >
                        {isUp ? (
                          <ArrowUp className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <ArrowDown className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        )}
                        <span>{kpi.delta}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Revenue Section */}
            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold leading-normal text-foreground">
                    Revenue
                  </h3>
                  <div className="flex flex-wrap items-center gap-6">
                    <div>
                      <div className="flex items-center gap-2 text-sm font-medium leading-normal text-muted-foreground">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-sm bg-primary"
                        />
                        <span>Gross Volume</span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-baseline gap-2">
                        <span className="text-xl font-bold tabular-nums leading-normal text-foreground">
                          {activeSeries.grossTotal}
                        </span>
                        <span className="text-sm font-medium leading-normal text-muted-foreground">
                          {activeSeries.grossDelta}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-sm font-medium leading-normal text-muted-foreground">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-sm bg-muted-foreground/50"
                        />
                        <span>Net Volume</span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-baseline gap-2">
                        <span className="text-xl font-bold tabular-nums leading-normal text-foreground">
                          {activeSeries.netTotal}
                        </span>
                        <span className="text-sm font-medium leading-normal text-muted-foreground">
                          {activeSeries.netDelta}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Period & Status Filters */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <label htmlFor={`${componentId}-period`} className="sr-only">
                      Revenue period
                    </label>
                    <select
                      id={`${componentId}-period`}
                      value={period}
                      onChange={(e) => setPeriod(e.target.value as RevenuePeriod)}
                      className="min-h-11 appearance-none rounded-xl border border-input bg-background pl-3.5 pr-9 text-sm font-medium leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <option value="year">This year</option>
                      <option value="six-months">Last 6 months</option>
                      <option value="quarter">This quarter</option>
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </div>

                  <div className="relative">
                    <label htmlFor={`${componentId}-status-filter`} className="sr-only">
                      Filter transactions by status
                    </label>
                    <select
                      id={`${componentId}-status-filter`}
                      value={statusFilter}
                      onChange={(e) =>
                        setStatusFilter(
                          e.target.value as "all" | TransactionStatus
                        )
                      }
                      className="min-h-11 appearance-none rounded-xl border border-input bg-background pl-3.5 pr-9 text-sm font-medium leading-normal text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                    >
                      <option value="all">All Statuses</option>
                      <option value="Approved">Approved</option>
                      <option value="Declined">Declined</option>
                      <option value="Refunded">Refunded</option>
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>

              {/* Dual-line + Volume Bar Semantic SVG Chart */}
              <div className="mt-4">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-stretch">
                  <div className="hidden flex-col justify-between py-3 text-right text-sm tabular-nums leading-normal text-muted-foreground sm:col-span-2 sm:flex">
                    <span>100,000</span>
                    <span>75,000</span>
                    <span>50,000</span>
                    <span>25,000</span>
                    <span>0</span>
                  </div>

                  <div className="sm:col-span-10">
                    <svg
                      viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                      role="img"
                      aria-label={`Gross and net revenue trend for ${activeSeries.label}`}
                      className="h-44 w-full overflow-visible"
                    >
                      {[0.1, 0.35, 0.6, 0.85].map((ratio) => {
                        const y = chartHeight * ratio;
                        return (
                          <line
                            key={ratio}
                            x1={0}
                            y1={y}
                            x2={chartWidth}
                            y2={y}
                            className="stroke-border"
                            strokeWidth={1}
                            strokeDasharray="3 3"
                          />
                        );
                      })}

                      {/* Volume bars */}
                      {activeSeries.bars.map((barVal, idx) => {
                        const stepW =
                          (chartWidth - 32) /
                          Math.max(1, activeSeries.bars.length - 1);
                        const x = 16 + idx * stepW - 7;
                        const barH = (barVal / 30) * 44;
                        return (
                          <rect
                            key={`bar-${idx}`}
                            x={x}
                            y={chartHeight - 16 - barH}
                            width={14}
                            height={barH}
                            rx={4}
                            className="fill-muted"
                          />
                        );
                      })}

                      {/* Net Volume Line */}
                      <path
                        d={netPath}
                        fill="none"
                        className="stroke-muted-foreground"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Gross Volume Line */}
                      <path
                        d={grossPath}
                        fill="none"
                        className="stroke-primary"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>

                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 px-2 text-sm leading-normal text-muted-foreground">
                      {activeSeries.labels.map((label) => (
                        <span key={label}>{label}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Transactions Section */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-semibold leading-normal text-foreground">
                  Transactions
                </h3>
                <span className="text-sm leading-normal text-muted-foreground">
                  Select a row to inspect details
                </span>
              </div>

              {/* Mobile Card List (zero 320px overflow) */}
              <div className="space-y-3 md:hidden">
                {filteredTransactions.map((tx) => {
                  const isSelected = tx.id === selectedId;
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => handleSelectRow(tx)}
                      className={cn(
                        "flex min-h-11 w-full flex-col gap-3 rounded-2xl border p-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        isSelected
                          ? "border-primary bg-card shadow-sm"
                          : "border-border bg-card hover:bg-muted/40"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold leading-normal text-secondary-foreground">
                            {tx.customerInitials}
                          </span>
                          <span className="truncate text-base font-semibold leading-normal text-foreground">
                            {tx.customerName}
                          </span>
                        </div>
                        <span className="text-base font-bold tabular-nums leading-normal text-foreground">
                          {formatCurrency(tx.amount)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm leading-normal text-muted-foreground">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-3 py-0.5 text-sm font-medium leading-normal",
                            getStatusBadgeClasses(tx.status)
                          )}
                        >
                          {tx.status}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <CreditCard className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                          <span>
                            {tx.cardBrand} •••• {tx.cardLast4}
                          </span>
                        </span>
                        <span>{tx.shortDate}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm leading-normal">
                    <thead>
                      <tr className="border-b border-border bg-muted/40 text-muted-foreground">
                        <th className="px-4 py-3 font-medium">Customer</th>
                        <th className="px-4 py-3 font-medium">Type</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Account Data</th>
                        <th className="px-4 py-3 font-medium">Date</th>
                        <th className="px-4 py-3 text-right font-medium">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredTransactions.map((tx) => {
                        const isSelected = tx.id === selectedId;
                        return (
                          <tr
                            key={tx.id}
                            onClick={() => handleSelectRow(tx)}
                            className={cn(
                              "cursor-pointer transition-colors",
                              isSelected ? "bg-primary/10" : "hover:bg-muted/40"
                            )}
                          >
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectRow(tx);
                                }}
                                className="flex min-h-11 items-center gap-3 text-left font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card rounded-lg"
                              >
                                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold leading-normal text-secondary-foreground">
                                  {tx.customerInitials}
                                </span>
                                <span>{tx.customerName}</span>
                              </button>
                            </td>
                            <td className="px-4 py-3 text-foreground">{tx.type}</td>
                            <td className="px-4 py-3">
                              <span
                                className={cn(
                                  "inline-flex items-center rounded-full border px-3 py-0.5 text-sm font-medium leading-normal",
                                  getStatusBadgeClasses(tx.status)
                                )}
                              >
                                {tx.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-foreground">
                              <span className="inline-flex items-center gap-2">
                                <CreditCard
                                  className="h-4 w-4 text-muted-foreground"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                                <span>
                                  {tx.cardBrand} •••• {tx.cardLast4}
                                </span>
                              </span>
                            </td>
                            <td className="px-4 py-3 tabular-nums text-muted-foreground">
                              {tx.shortDate}
                            </td>
                            <td className="px-4 py-3 text-right font-semibold tabular-nums text-foreground">
                              {formatCurrency(tx.amount)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Animated Docked / Slide-Over Transaction Details Inspector Drawer */}
        <AnimatePresence>
          {selectedTransaction && (
            <motion.aside
              key={selectedTransaction.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              aria-label="Transaction Details"
              className="w-full shrink-0 border-t border-border bg-card p-5 xl:w-96 xl:border-l xl:border-t-0 sm:p-6"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between gap-2 border-b border-border pb-4">
                <h3 className="text-lg font-semibold leading-normal text-foreground">
                  Transaction Details
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close transaction details"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </button>
              </div>

              {/* Active Inspector Accent Indicator */}
              <div className="relative h-0.5 w-full bg-border">
                <motion.div
                  layoutId={`${componentId}-inspector-bar`}
                  className="h-0.5 w-1/2 bg-primary"
                />
              </div>

              {/* Prominent Amount */}
              <div className="mt-5">
                <p className="text-sm font-medium leading-normal text-muted-foreground">
                  Amount
                </p>
                <p className="mt-1 text-3xl font-bold tabular-nums leading-normal text-foreground">
                  {formatCurrency(selectedTransaction.amount)}
                </p>
              </div>

              {/* Metadata Grid */}
              <dl className="mt-5 space-y-3 text-sm leading-normal">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Customer ID</dt>
                  <dd className="font-medium tabular-nums text-foreground">
                    {selectedTransaction.customerId}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Invoice</dt>
                  <dd className="font-medium tabular-nums text-foreground">
                    {selectedTransaction.invoice}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Transaction type</dt>
                  <dd className="font-medium text-foreground">
                    {selectedTransaction.type}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-3 py-0.5 text-sm font-medium leading-normal",
                        getStatusBadgeClasses(selectedTransaction.status)
                      )}
                    >
                      {selectedTransaction.status}
                    </span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Account data</dt>
                  <dd className="inline-flex items-center gap-1.5 font-medium text-foreground">
                    <CreditCard
                      className="h-4 w-4 text-muted-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>
                      {selectedTransaction.cardBrand} ••••{" "}
                      {selectedTransaction.cardLast4}
                    </span>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Date</dt>
                  <dd className="text-right font-medium tabular-nums text-foreground">
                    {selectedTransaction.fullDate}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowMoreDetails((prev) => !prev)}
                  className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-semibold leading-normal text-primary transition-colors hover:bg-primary/10 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  {showMoreDetails ? "Hide details" : "More details"}
                </button>
              </div>

              <AnimatePresence>
                {showMoreDetails && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-4 overflow-hidden rounded-2xl border border-border bg-muted/40 p-3.5 text-sm leading-normal text-foreground"
                  >
                    {selectedTransaction.gatewayNote}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Billing Information */}
              <div className="mt-2 space-y-4">
                <div className="rounded-2xl border border-border bg-muted/30 p-4">
                  <h4 className="text-base font-semibold leading-normal text-foreground">
                    Billing Information
                  </h4>
                  <dl className="mt-3 space-y-2 text-sm leading-normal">
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">Street Address</dt>
                      <dd className="text-right font-medium text-foreground">
                        {selectedTransaction.billing.street}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">City</dt>
                      <dd className="text-right font-medium text-foreground">
                        {selectedTransaction.billing.city}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">State</dt>
                      <dd className="text-right font-medium text-foreground">
                        {selectedTransaction.billing.state}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">Zipcode</dt>
                      <dd className="text-right font-medium tabular-nums text-foreground">
                        {selectedTransaction.billing.zipcode}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">Mobile Number</dt>
                      <dd className="text-right font-medium tabular-nums text-foreground">
                        {selectedTransaction.billing.phone}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Shipping Information */}
                <div className="rounded-2xl border border-border bg-muted/30 p-4">
                  <h4 className="text-base font-semibold leading-normal text-foreground">
                    Shipping Information
                  </h4>
                  <dl className="mt-3 space-y-2 text-sm leading-normal">
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">Street Address</dt>
                      <dd className="text-right font-medium text-foreground">
                        {selectedTransaction.shipping.street}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">City</dt>
                      <dd className="text-right font-medium text-foreground">
                        {selectedTransaction.shipping.city}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">State</dt>
                      <dd className="text-right font-medium text-foreground">
                        {selectedTransaction.shipping.state}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">Zipcode</dt>
                      <dd className="text-right font-medium tabular-nums text-foreground">
                        {selectedTransaction.shipping.zipcode}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted-foreground">Mobile Number</dt>
                      <dd className="text-right font-medium tabular-nums text-foreground">
                        {selectedTransaction.shipping.phone}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
