"use client";

import React, { useEffect, useId, useMemo, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CreditCard,
  HelpCircle,
  LayoutDashboard,
  LifeBuoy,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeft,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combines conditional class names with Tailwind CSS conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Available navigation route identifiers across the finance workspace.
 */
export type FinanceRouteId =
  | "dashboard"
  | "wallet"
  | "transactions"
  | "statistics"
  | "analytics"
  | "support"
  | "settings";

/**
 * Time horizon filter for the spending summary chart.
 */
export type FinancePeriod = "day" | "month" | "year";

/**
 * Granularity selector for the revenue flow bar chart.
 */
export type FinanceRevenueHorizon = "monthly" | "quarterly" | "yearly";

/**
 * Settlement status for a transaction record.
 */
export type FinanceTransactionStatus = "Successful" | "Failed" | "Pending";

/**
 * Single top-level KPI card entry with sparkline series.
 */
export interface FinanceKpiCardItem {
  id: string;
  label: string;
  value: number;
  deltaLabel: string;
  series: number[];
  badgeCount?: string;
  accent?: "primary" | "secondary" | "muted";
}

/**
 * Single data bar inside the revenue flow chart.
 */
export interface FinanceRevenuePoint {
  id: string;
  label: string;
  percent: number;
  amount: number;
}

/**
 * Single category slice inside the monthly expenses donut chart.
 */
export interface FinanceExpenseSlice {
  id: string;
  label: string;
  percent: number;
  amount: number;
  tone: "primary" | "secondary" | "foreground" | "muted";
}

/**
 * Individual financial transaction record shown in history and ledger views.
 */
export interface FinanceTransactionItem {
  id: string;
  recipient: string;
  initials: string;
  amount: number;
  time: string;
  date: string;
  status: FinanceTransactionStatus;
  category: string;
  reference: string;
  account: string;
}

/**
 * Quick transfer recipient profile.
 */
export interface FinanceRecipientItem {
  id: string;
  name: string;
  initials: string;
  role: string;
  accountNumber: string;
}

/**
 * Virtual or physical payment card in the wallet view.
 */
export interface FinanceWalletCard {
  id: string;
  label: string;
  network: "Visa" | "Mastercard";
  last4: string;
  balance: number;
  limit: number;
  spent: number;
  expiry: string;
  frozen: boolean;
}

/**
 * Support ticket item displayed on the support route.
 */
export interface FinanceSupportTicket {
  id: string;
  subject: string;
  category: string;
  status: "Open" | "Resolved";
  updatedAt: string;
  summary: string;
}

/**
 * Notification alert displayed inside the header popover.
 */
export interface FinanceNotificationItem {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
}

/**
 * Workspace account profile rendered in sidebar, header, and settings.
 */
export interface FinanceUserProfile {
  name: string;
  greetingName: string;
  email: string;
  initials: string;
  planName: string;
}

/**
 * Props accepted by FinanceDashboardWorkspace.
 */
export interface FinanceDashboardWorkspaceProps {
  brandName?: string;
  user?: FinanceUserProfile;
  activeRoute?: FinanceRouteId;
  defaultRoute?: FinanceRouteId;
  defaultPeriod?: FinancePeriod;
  defaultRevenueHorizon?: FinanceRevenueHorizon;
  availableBalance?: number;
  kpis?: FinanceKpiCardItem[];
  revenueFlow?: FinanceRevenuePoint[];
  expenses?: FinanceExpenseSlice[];
  transactions?: FinanceTransactionItem[];
  recipients?: FinanceRecipientItem[];
  cards?: FinanceWalletCard[];
  tickets?: FinanceSupportTicket[];
  notifications?: FinanceNotificationItem[];
  animateCharts?: boolean;
  className?: string;
  onRouteChange?: (route: FinanceRouteId) => void;
  onSendTransfer?: (payload: {
    recipientId: string;
    recipientName: string;
    amount: number;
    destination: string;
  }) => void;
  onUpgradePlan?: (planId: string) => void;
}

type CurrencyCode = "USD" | "EUR" | "GBP";
type StatsRangeId = "7D" | "30D" | "90D" | "12M";
type SettingsTabId = "profile" | "notifications" | "security" | "preferences";
type ExpenseMonthId = "Dec" | "Nov" | "Oct";

const FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const FOCUS_RING_INVERSE =
  "outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-primary";
const CARD_CLASS =
  "rounded-2xl border border-border bg-card text-card-foreground";
const BTN_PRIMARY =
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 ${FOCUS_RING}`;
const BTN_OUTLINE =
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted ${FOCUS_RING}`;
const ICON_BTN =
  `inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors hover:bg-muted ${FOCUS_RING}`;
const FIELD_INPUT =
  `min-h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground ${FOCUS_RING}`;
const SELECT_INPUT =
  `min-h-11 appearance-none rounded-xl border border-input bg-background pl-3 pr-8 text-sm font-medium text-foreground transition-colors hover:bg-muted ${FOCUS_RING}`;

const DEFAULT_USER: FinanceUserProfile = {
  name: "Rachel Shilia",
  greetingName: "Rachel",
  email: "rachelshilia@gmail.com",
  initials: "RS",
  planName: "Starter",
};

const DEFAULT_AVAILABLE_BALANCE = 62450.0;

const DEFAULT_KPIS: FinanceKpiCardItem[] = [
  {
    id: "earnings",
    label: "Total earnings",
    value: 54812,
    deltaLabel: "+2.5%",
    series: [18, 22, 19, 28, 34, 31, 42, 49],
    badgeCount: "29+",
    accent: "primary",
  },
  {
    id: "spending",
    label: "Total spending",
    value: 36672,
    deltaLabel: "+3.5%",
    series: [24, 19, 26, 23, 30, 35, 32, 39],
    accent: "secondary",
  },
  {
    id: "goal",
    label: "Spending goal",
    value: 21912,
    deltaLabel: "+4.5%",
    series: [14, 18, 21, 19, 25, 29, 31, 37],
    accent: "muted",
  },
];

const DEFAULT_REVENUE_FLOW: FinanceRevenuePoint[] = [
  { id: "jan", label: "Jan", percent: 24, amount: 118.4 },
  { id: "feb", label: "Feb", percent: 38, amount: 164.2 },
  { id: "mar", label: "Mar", percent: 29, amount: 132.8 },
  { id: "apr", label: "Apr", percent: 42, amount: 184.5 },
  { id: "may", label: "May", percent: 34, amount: 149.1 },
  { id: "jun", label: "Jun", percent: 46, amount: 196.4 },
  { id: "jul", label: "Jul", percent: 54, amount: 221.6 },
  { id: "aug", label: "Aug", percent: 39, amount: 168.9 },
  { id: "sep", label: "Sep", percent: 48, amount: 204.3 },
  { id: "oct", label: "Oct", percent: 36, amount: 158.0 },
  { id: "nov", label: "Nov", percent: 44, amount: 189.2 },
  { id: "dec", label: "Dec", percent: 51, amount: 212.75 },
];

const QUARTERLY_REVENUE_FLOW: FinanceRevenuePoint[] = [
  { id: "q1", label: "Q1", percent: 36, amount: 415.4 },
  { id: "q2", label: "Q2", percent: 47, amount: 530.0 },
  { id: "q3", label: "Q3", percent: 55, amount: 594.8 },
  { id: "q4", label: "Q4", percent: 49, amount: 559.95 },
];

const YEARLY_REVENUE_FLOW: FinanceRevenuePoint[] = [
  { id: "y2021", label: "2021", percent: 28, amount: 1420.0 },
  { id: "y2022", label: "2022", percent: 35, amount: 1790.0 },
  { id: "y2023", label: "2023", percent: 42, amount: 2080.0 },
  { id: "y2024", label: "2024", percent: 49, amount: 2440.0 },
  { id: "y2025", label: "2025", percent: 55, amount: 2860.0 },
  { id: "y2026", label: "2026", percent: 58, amount: 3140.0 },
];

const DEFAULT_EXPENSES: FinanceExpenseSlice[] = [
  { id: "daily-food", label: "Daily Food", percent: 40, amount: 1536, tone: "primary" },
  { id: "life-style", label: "Life Style", percent: 20, amount: 768, tone: "foreground" },
  { id: "health", label: "Health", percent: 15, amount: 576, tone: "secondary" },
  { id: "other", label: "Other", percent: 25, amount: 960, tone: "muted" },
];

const EXPENSE_MONTH_PRESETS: {
  Nov: FinanceExpenseSlice[];
  Oct: FinanceExpenseSlice[];
} = {
  Nov: [
    { id: "daily-food", label: "Daily Food", percent: 36, amount: 1300, tone: "primary" },
    { id: "life-style", label: "Life Style", percent: 24, amount: 866, tone: "foreground" },
    { id: "health", label: "Health", percent: 18, amount: 650, tone: "secondary" },
    { id: "other", label: "Other", percent: 22, amount: 794, tone: "muted" },
  ],
  Oct: [
    { id: "daily-food", label: "Daily Food", percent: 34, amount: 1163, tone: "primary" },
    { id: "life-style", label: "Life Style", percent: 22, amount: 752, tone: "foreground" },
    { id: "health", label: "Health", percent: 16, amount: 547, tone: "secondary" },
    { id: "other", label: "Other", percent: 28, amount: 958, tone: "muted" },
  ],
};

const DEFAULT_TRANSACTIONS: FinanceTransactionItem[] = [
  {
    id: "tx-1",
    recipient: "Louis Bailey",
    initials: "LB",
    amount: 2412.0,
    time: "10:15 AM",
    date: "19 Dec 2026",
    status: "Successful",
    category: "Payroll",
    reference: "REF-849201",
    account: "ACCT 4821",
  },
  {
    id: "tx-2",
    recipient: "Miguel Jen",
    initials: "MJ",
    amount: 251.9,
    time: "02:30 PM",
    date: "18 Dec 2026",
    status: "Failed",
    category: "Software",
    reference: "REF-849174",
    account: "ACCT 9034",
  },
  {
    id: "tx-3",
    recipient: "Alonsoly Ali",
    initials: "AA",
    amount: 8262.0,
    time: "09:42 AM",
    date: "17 Dec 2026",
    status: "Successful",
    category: "Vendor",
    reference: "REF-849102",
    account: "ACCT 1190",
  },
  {
    id: "tx-4",
    recipient: "Nora Vance",
    initials: "NV",
    amount: 640.5,
    time: "04:10 PM",
    date: "16 Dec 2026",
    status: "Pending",
    category: "Operations",
    reference: "REF-849055",
    account: "ACCT 7729",
  },
  {
    id: "tx-5",
    recipient: "David Kim",
    initials: "DK",
    amount: 1890.0,
    time: "11:20 AM",
    date: "15 Dec 2026",
    status: "Successful",
    category: "Cloud",
    reference: "REF-848988",
    account: "ACCT 4821",
  },
  {
    id: "tx-6",
    recipient: "Clara Martin",
    initials: "CM",
    amount: 415.0,
    time: "03:05 PM",
    date: "14 Dec 2026",
    status: "Successful",
    category: "Travel",
    reference: "REF-848912",
    account: "ACCT 1190",
  },
];

const DEFAULT_RECIPIENTS: FinanceRecipientItem[] = [
  { id: "rec-1", name: "Louis Bailey", initials: "LB", role: "Product Lead", accountNumber: "4821 9042 3310 4821" },
  { id: "rec-2", name: "Miguel Jen", initials: "MJ", role: "Operations", accountNumber: "5412 7731 8902 9034" },
  { id: "rec-3", name: "Alonsoly Ali", initials: "AA", role: "Finance Partner", accountNumber: "4198 6620 1144 1190" },
  { id: "rec-4", name: "Nora Vance", initials: "NV", role: "Design Systems", accountNumber: "5210 3841 6670 7729" },
];

const DEFAULT_CARDS: FinanceWalletCard[] = [
  { id: "card-1", label: "Treasury Platinum", network: "Visa", last4: "4821", balance: 34280.0, limit: 50000, spent: 15720, expiry: "08/29", frozen: false },
  { id: "card-2", label: "Operating Spend", network: "Mastercard", last4: "9034", balance: 18450.0, limit: 25000, spent: 6550, expiry: "11/28", frozen: false },
  { id: "card-3", label: "Travel & SaaS Virtual", network: "Visa", last4: "1190", balance: 9720.0, limit: 15000, spent: 5280, expiry: "04/30", frozen: true },
];

const DEFAULT_TICKETS: FinanceSupportTicket[] = [
  {
    id: "tkt-1",
    subject: "Wire settlement delay for Miguel Jen",
    category: "Transfers",
    status: "Open",
    updatedAt: "2 hours ago",
    summary: "Transfer REF-849174 returned a routing code mismatch on the receiving bank.",
  },
  {
    id: "tkt-2",
    subject: "Increase monthly virtual card limit",
    category: "Cards",
    status: "Open",
    updatedAt: "Yesterday",
    summary: "Requesting temporary spend cap increase from $15,000 to $25,000 for cloud renewals.",
  },
  {
    id: "tkt-3",
    subject: "Q4 tax statement CSV export",
    category: "Billing",
    status: "Resolved",
    updatedAt: "14 Dec 2026",
    summary: "Exported verified ledger statement covering October through December.",
  },
];

const DEFAULT_NOTIFICATIONS: FinanceNotificationItem[] = [
  { id: "notif-1", title: "Transfer settled", detail: "Alonsoly Ali received $8,262.00 into ACCT 1190.", timeLabel: "14m ago", read: false },
  { id: "notif-2", title: "Failed transfer alert", detail: "Payment of $251.90 to Miguel Jen requires retry.", timeLabel: "2h ago", read: false },
  { id: "notif-3", title: "April spending plan at 70%", detail: "Monthly budget tracking remains within target threshold.", timeLabel: "1d ago", read: true },
];

const ADMIN_NAV_ITEMS: { id: FinanceRouteId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "wallet", label: "My Wallet", icon: Wallet },
  { id: "transactions", label: "Transaction", icon: ArrowLeftRight },
  { id: "statistics", label: "Statistics", icon: BarChart3 },
  { id: "analytics", label: "Analytics", icon: TrendingUp },
  { id: "support", label: "Support", icon: LifeBuoy },
];

const ALL_ROUTE_PILLS: { id: FinanceRouteId; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "wallet", label: "My Wallet" },
  { id: "transactions", label: "Transaction" },
  { id: "statistics", label: "Statistics" },
  { id: "analytics", label: "Analytics" },
  { id: "support", label: "Support" },
  { id: "settings", label: "Settings" },
];

const ROUTE_HEADINGS: { [K in FinanceRouteId]: string } = {
  dashboard: "Dashboard",
  wallet: "My wallet",
  transactions: "Transactions",
  statistics: "Statistics",
  analytics: "Analytics",
  support: "Support",
  settings: "Settings",
};

const PLAN_OPTIONS = [
  {
    id: "starter",
    name: "Starter",
    price: "$0/mo",
    summary: "Core treasury overview, 3 virtual cards, and manual CSV exports.",
    perks: ["Up to 3 active cards", "Standard ACH payouts", "Email support"],
  },
  {
    id: "pro",
    name: "Pro",
    price: "$29/mo",
    summary: "Unlimited virtual cards, automated wire retries, and live alerts.",
    perks: ["Unlimited virtual cards", "Same-day wire routing", "Custom thresholds"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "$99/mo",
    summary: "Multi-entity controls, audit logs, and dedicated account routing.",
    perks: ["Multi-entity ledgers", "Role-based approvals", "24/7 priority SLA"],
  },
];

const SPENT_TREND_SERIES: {
  [K in FinancePeriod]: { id: string; label: string; amount: number; value: number }[];
} = {
  day: [
    { id: "jan", label: "Jan", amount: 540.2, value: 38 },
    { id: "feb", label: "Feb", amount: 615.4, value: 48 },
    { id: "mar", label: "Mar", amount: 582.1, value: 43 },
    { id: "apr", label: "Apr", amount: 689.9, value: 64 },
    { id: "may", label: "May", amount: 642.5, value: 56 },
  ],
  month: [
    { id: "jan", label: "Jan", amount: 14820.0, value: 32 },
    { id: "feb", label: "Feb", amount: 17450.0, value: 52 },
    { id: "mar", label: "Mar", amount: 16110.0, value: 42 },
    { id: "apr", label: "Apr", amount: 20698.0, value: 74 },
    { id: "may", label: "May", amount: 18940.0, value: 62 },
  ],
  year: [
    { id: "jan", label: "Jan", amount: 182400.0, value: 35 },
    { id: "feb", label: "Feb", amount: 204900.0, value: 49 },
    { id: "mar", label: "Mar", amount: 219600.0, value: 58 },
    { id: "apr", label: "Apr", amount: 248376.0, value: 78 },
    { id: "may", label: "May", amount: 231850.0, value: 68 },
  ],
};

const STATISTICS_DATASETS: {
  [K in StatsRangeId]: {
    inflow: number;
    outflow: number;
    savingsRate: string;
    bars: { id: string; label: string; income: number; expense: number }[];
    categories: { id: string; label: string; spent: number; budget: number }[];
  };
} = {
  "7D": {
    inflow: 18420,
    outflow: 9640,
    savingsRate: "47.7%",
    bars: [
      { id: "d1", label: "Mon", income: 4200, expense: 1950 },
      { id: "d2", label: "Tue", income: 2900, expense: 1620 },
      { id: "d3", label: "Wed", income: 3650, expense: 2140 },
      { id: "d4", label: "Thu", income: 2480, expense: 1380 },
      { id: "d5", label: "Fri", income: 3190, expense: 1790 },
      { id: "d6", label: "Sat", income: 2000, expense: 760 },
    ],
    categories: [
      { id: "c1", label: "Payroll", spent: 4200, budget: 6000 },
      { id: "c2", label: "Cloud hosting", spent: 1890, budget: 2500 },
      { id: "c3", label: "Software", spent: 1420, budget: 2000 },
      { id: "c4", label: "Travel", spent: 930, budget: 1500 },
    ],
  },
  "30D": {
    inflow: 54812,
    outflow: 36672,
    savingsRate: "33.1%",
    bars: [
      { id: "w1", label: "Wk 1", income: 12400, expense: 8200 },
      { id: "w2", label: "Wk 2", income: 14100, expense: 9400 },
      { id: "w3", label: "Wk 3", income: 13650, expense: 8950 },
      { id: "w4", label: "Wk 4", income: 14662, expense: 10122 },
    ],
    categories: [
      { id: "c1", label: "Payroll", spent: 16400, budget: 20000 },
      { id: "c2", label: "Cloud hosting", spent: 7620, budget: 9500 },
      { id: "c3", label: "Software", spent: 6140, budget: 8000 },
      { id: "c4", label: "Operations", spent: 6512, budget: 8500 },
    ],
  },
  "90D": {
    inflow: 168400,
    outflow: 109250,
    savingsRate: "35.1%",
    bars: [
      { id: "m1", label: "Oct", income: 51200, expense: 34200 },
      { id: "m2", label: "Nov", income: 56400, expense: 36850 },
      { id: "m3", label: "Dec", income: 60800, expense: 38200 },
    ],
    categories: [
      { id: "c1", label: "Payroll", spent: 49200, budget: 60000 },
      { id: "c2", label: "Cloud hosting", spent: 22400, budget: 28000 },
      { id: "c3", label: "Software", spent: 18450, budget: 24000 },
      { id: "c4", label: "Operations", spent: 19200, budget: 25000 },
    ],
  },
  "12M": {
    inflow: 648900,
    outflow: 412300,
    savingsRate: "36.5%",
    bars: [
      { id: "q1", label: "Q1", income: 142000, expense: 94000 },
      { id: "q2", label: "Q2", income: 158400, expense: 101500 },
      { id: "q3", label: "Q3", income: 169500, expense: 106800 },
      { id: "q4", label: "Q4", income: 179000, expense: 110000 },
    ],
    categories: [
      { id: "c1", label: "Payroll", spent: 196000, budget: 240000 },
      { id: "c2", label: "Cloud hosting", spent: 84200, budget: 105000 },
      { id: "c3", label: "Software", spent: 68100, budget: 85000 },
      { id: "c4", label: "Operations", spent: 64000, budget: 82000 },
    ],
  },
};

const ANALYTICS_CASHFLOW_POINTS = [
  { id: "jan", label: "Jan", actual: 41200, projected: 39800 },
  { id: "feb", label: "Feb", actual: 44800, projected: 42500 },
  { id: "mar", label: "Mar", actual: 43600, projected: 45100 },
  { id: "apr", label: "Apr", actual: 49200, projected: 47200 },
  { id: "may", label: "May", actual: 52400, projected: 50600 },
  { id: "jun", label: "Jun", actual: 54812, projected: 53400 },
];

const WEEKLY_VELOCITY_POINTS = [
  { id: "mon", label: "Mon", amount: 3420, percent: 68 },
  { id: "tue", label: "Tue", amount: 2680, percent: 54 },
  { id: "wed", label: "Wed", amount: 4210, percent: 84 },
  { id: "thu", label: "Thu", amount: 3180, percent: 64 },
  { id: "fri", label: "Fri", amount: 4650, percent: 93 },
  { id: "sat", label: "Sat", amount: 1890, percent: 38 },
  { id: "sun", label: "Sun", amount: 1410, percent: 28 },
];

const SUPPORT_FAQS = [
  {
    id: "faq-1",
    question: "How fast do Quick transfer payouts settle?",
    answer:
      "Internal wallet and verified domestic payouts settle within minutes. Standard ACH transfers complete within one business day.",
  },
  {
    id: "faq-2",
    question: "What happens when I freeze a payment card?",
    answer:
      "Freezing a card blocks new card-present and online authorizations immediately while allowing pending refunds to clear.",
  },
  {
    id: "faq-3",
    question: "Can I retry a failed transfer from the dashboard?",
    answer:
      "Yes. Click any Failed transaction row in Transaction history or Transactions to inspect the reference details and trigger a retry.",
  },
  {
    id: "faq-4",
    question: "How do spending limit sliders affect active cards?",
    answer:
      "Monthly limit updates apply right away to card authorizations. Existing posted charges remain unaffected.",
  },
];

function formatMoney(amount: number, currency: CurrencyCode = "USD", decimals = 2): string {
  const rate = currency === "EUR" ? 0.92 : currency === "GBP" ? 0.79 : 1;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount * rate);
}

function buildSmoothPath(points: [number, number][]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M${points[0][0]},${points[0][1]}`;
  if (points.length === 2) {
    return `M${points[0][0]},${points[0][1]} L${points[1][0]},${points[1][1]}`;
  }
  let path = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? 0 : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    path += ` C${c1x.toFixed(2)},${c1y.toFixed(2)} ${c2x.toFixed(2)},${c2y.toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return path;
}

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getExpenseTextClass(tone: FinanceExpenseSlice["tone"]): string {
  if (tone === "primary") return "text-primary";
  if (tone === "foreground") return "text-primary/70";
  if (tone === "secondary") return "text-muted-foreground";
  return "text-muted-foreground/40";
}

function getExpenseSwatchClass(tone: FinanceExpenseSlice["tone"]): string {
  if (tone === "primary") return "bg-primary";
  if (tone === "foreground") return "bg-primary/70";
  if (tone === "secondary") return "bg-muted-foreground";
  return "bg-muted-foreground/40";
}

function ArBrandMark() {
  return (
    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path
          d="M5 18L11.2 5.5C11.55 4.8 12.45 4.8 12.8 5.5L19 18"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M8.5 13.5H15.5" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" />
        <circle cx="19" cy="6" r="2" fill="currentColor" />
      </svg>
    </span>
  );
}

interface ToggleSwitchProps {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function ToggleSwitch({ id, label, description, checked, onChange }: ToggleSwitchProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-muted/30 p-3.5">
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-sm font-semibold leading-normal text-foreground">
          {label}
        </label>
        {description && <p className="text-sm leading-normal text-muted-foreground">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl px-1 transition-colors",
          FOCUS_RING
        )}
      >
        <span
          className={cn(
            "relative inline-flex h-6 w-11 items-center rounded-full border transition-colors",
            checked ? "border-primary bg-primary" : "border-border bg-muted"
          )}
        >
          <span
            className={cn(
              "inline-block h-4 w-4 rounded-full transition-transform",
              checked ? "translate-x-5 bg-primary-foreground" : "translate-x-1 bg-foreground/70"
            )}
          />
        </span>
      </button>
    </div>
  );
}

function StatusBadge({ status }: { status: FinanceTransactionStatus | "Open" | "Resolved" }) {
  const isSuccess = status === "Successful" || status === "Resolved";
  const isFailed = status === "Failed";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-sm font-medium leading-normal",
        isFailed
          ? "border-destructive/40 bg-destructive/15 text-foreground"
          : isSuccess
            ? "border-primary/30 bg-primary/10 text-foreground"
            : "border-border bg-muted text-muted-foreground"
      )}
    >
      <span
        className={cn(
          "h-2 w-2 shrink-0 rounded-full",
          isFailed ? "bg-destructive" : isSuccess ? "bg-primary" : "bg-muted-foreground"
        )}
        aria-hidden="true"
      />
      <span>{status}</span>
    </span>
  );
}

interface KpiSparklineCardProps {
  item: FinanceKpiCardItem;
  recipients: FinanceRecipientItem[];
  currency: CurrencyCode;
  animateCharts: boolean;
}

function KpiSparklineCard({ item, recipients, currency, animateCharts }: KpiSparklineCardProps) {
  const gradId = useId();
  const points = useMemo(() => {
    const raw = item.series.length > 1 ? item.series : [10, 20, 15, 25];
    const min = Math.min(...raw);
    const max = Math.max(...raw);
    const span = max - min || 1;
    return raw.map((val, idx): [number, number] => [
      6 + (idx / (raw.length - 1)) * 96,
      40 - ((val - min) / span) * 34,
    ]);
  }, [item.series]);

  const strokePath = useMemo(() => buildSmoothPath(points), [points]);
  const areaPath = useMemo(() => {
    if (points.length === 0) return "";
    return `${strokePath} L${points[points.length - 1][0]},46 L${points[0][0]},46 Z`;
  }, [points, strokePath]);

  const lastPoint = points[points.length - 1] ?? [100, 12];
  const sparkTone =
    item.accent === "secondary"
      ? "text-foreground/80"
      : item.accent === "muted"
        ? "text-muted-foreground"
        : "text-primary";

  return (
    <article data-slot="kpi-card" className={cn(CARD_CLASS, "flex flex-col justify-between gap-3 p-4")}>
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="whitespace-nowrap text-sm font-medium leading-normal text-muted-foreground">
          {item.label}
        </span>

        {item.badgeCount ? (
          <div className="flex items-center -space-x-2">
            {recipients.slice(0, 3).map((rec) => (
              <span
                key={rec.id}
                title={rec.name}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-border bg-secondary text-sm font-semibold text-secondary-foreground"
              >
                {rec.initials.slice(0, 1)}
              </span>
            ))}
            <span className="inline-flex h-6 items-center justify-center rounded-full border-2 border-card bg-primary px-1.5 text-sm font-semibold text-primary-foreground">
              {item.badgeCount}
            </span>
          </div>
        ) : (
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <TrendingUp className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </span>
        )}
      </div>

      <p className="text-2xl font-bold tabular-nums tracking-tight text-foreground">
        {formatMoney(item.value, currency, 0)}
      </p>

      <div className="flex items-end justify-between gap-2">
        <div className="flex min-w-0 flex-col items-start gap-1 text-sm leading-normal">
          <span className="inline-flex items-center gap-0.5 rounded-full bg-primary/10 px-2 py-0.5 font-semibold text-foreground">
            <ArrowUpRight className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
            <span>{item.deltaLabel}</span>
          </span>
          <span className="whitespace-nowrap text-muted-foreground">from last week</span>
        </div>

        <svg
          viewBox="0 0 108 48"
          className={cn("h-10 w-14 shrink-0 overflow-visible", sparkTone)}
          role="img"
          aria-label={`${item.label} trend sparkline`}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity={0.22} />
              <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradId})`} />
          <motion.path
            d={strokePath}
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            initial={animateCharts ? { strokeDashoffset: 1 } : false}
            animate={{ strokeDashoffset: 0 }}
            transition={{ duration: animateCharts ? 0.55 : 0, ease: "easeOut" }}
          />
          <circle cx={lastPoint[0]} cy={lastPoint[1]} r={6} fill="currentColor" fillOpacity={0.22} />
          <circle cx={lastPoint[0]} cy={lastPoint[1]} r={3.2} fill="currentColor" />
        </svg>
      </div>
    </article>
  );
}

interface TransactionRowListProps {
  items: FinanceTransactionItem[];
  currencyCode: CurrencyCode;
  expandedTxId: string | null;
  onToggleExpand: (id: string) => void;
  onRetryTransaction: (id: string) => void;
  showDateAndRef?: boolean;
}

function TransactionRowList({
  items,
  currencyCode,
  expandedTxId,
  onToggleExpand,
  onRetryTransaction,
  showDateAndRef = false,
}: TransactionRowListProps) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
        No transactions match the current filters.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      {items.map((tx) => {
        const expanded = expandedTxId === tx.id;
        return (
          <div key={tx.id} className="overflow-hidden rounded-xl border border-border bg-background/60">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => onToggleExpand(tx.id)}
              className={cn(
                "flex min-h-11 w-full flex-wrap items-center justify-between gap-3 p-3 text-left transition-colors hover:bg-muted/60",
                FOCUS_RING
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground">
                  {tx.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{tx.recipient}</p>
                  <p className="text-sm text-muted-foreground">
                    {showDateAndRef ? `${tx.date} · ` : ""}
                    {tx.time} · {tx.category}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {showDateAndRef && <span className="text-sm text-muted-foreground">{tx.reference}</span>}
                <span className="text-sm font-bold tabular-nums text-foreground">
                  {formatMoney(tx.amount, currencyCode)}
                </span>
                <StatusBadge status={tx.status} />
              </div>
            </button>

            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.15 }}
                  className="border-t border-border bg-muted/30 px-3.5 py-3 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
                    <span>
                      Ref: {tx.reference} · {tx.account} · {tx.date}
                    </span>
                    {tx.status === "Failed" && (
                      <button type="button" onClick={() => onRetryTransaction(tx.id)} className={BTN_PRIMARY}>
                        <RefreshCw className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        <span>Retry transfer</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

interface SidebarContentProps {
  isMobile: boolean;
  collapsed: boolean;
  brandName: string;
  currentRoute: FinanceRouteId;
  userProfile: FinanceUserProfile;
  onNavigate: (route: FinanceRouteId) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onRequestSignOut: () => void;
}

function SidebarContent({
  isMobile,
  collapsed,
  brandName,
  currentRoute,
  userProfile,
  onNavigate,
  onToggleCollapse,
  onCloseMobile,
  onRequestSignOut,
}: SidebarContentProps) {
  const layoutGroup = isMobile ? "finance-mobile-sidebar-active" : "finance-desktop-sidebar-active";
  return (
    <div className="flex h-full flex-col justify-between gap-6 p-4">
      <div className="flex flex-col gap-6">
        <div className={cn("flex items-center gap-2", collapsed ? "justify-center" : "justify-between")}>
          <button
            type="button"
            onClick={() => onNavigate("dashboard")}
            aria-label={`${brandName} home`}
            className={cn("inline-flex min-h-11 items-center gap-2.5 rounded-xl px-1 text-left", FOCUS_RING)}
          >
            <ArBrandMark />
            {!collapsed && <span className="text-xl font-bold tracking-tight text-foreground">{brandName}</span>}
          </button>

          {isMobile ? (
            <button type="button" aria-label="Close navigation menu" onClick={onCloseMobile} className={ICON_BTN}>
              <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>
          ) : (
            !collapsed && (
              <button
                type="button"
                aria-label="Collapse sidebar"
                onClick={onToggleCollapse}
                className={cn(
                  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                  FOCUS_RING
                )}
              >
                <PanelLeft className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </button>
            )
          )}
        </div>

        {collapsed && (
          <button
            type="button"
            aria-label="Expand sidebar"
            onClick={onToggleCollapse}
            className={cn(
              "mx-auto inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              FOCUS_RING
            )}
          >
            <PanelLeft className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
          </button>
        )}

        <div className="flex flex-col gap-2">
          {!collapsed && <p className="px-3 text-sm font-medium text-muted-foreground">Admin tools</p>}
          <nav aria-label={isMobile ? "Mobile sidebar navigation" : "Sidebar navigation"} className="flex flex-col gap-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = currentRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-slot={`nav-${item.id}`}
                  aria-current={active ? "page" : undefined}
                  aria-label={collapsed ? item.label : undefined}
                  title={collapsed ? item.label : undefined}
                  onClick={() => onNavigate(item.id)}
                  className={cn(
                    "relative flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium leading-normal transition-colors",
                    collapsed ? "justify-center px-0" : "justify-start",
                    active ? "text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    FOCUS_RING
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={layoutGroup}
                      className="absolute inset-0 rounded-xl bg-primary shadow-sm"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <Icon className="relative z-10 h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  {!collapsed && <span className="relative z-10 truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <div className={cn("rounded-2xl border border-border bg-muted/40 p-3", collapsed ? "flex items-center justify-center p-2" : "flex flex-col gap-2")}>
          {collapsed ? (
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
              {userProfile.initials}
            </span>
          ) : (
            <>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {userProfile.initials}
                </span>
                <p className="text-sm font-semibold text-foreground">{userProfile.name}</p>
              </div>
              <p className="break-all text-sm text-muted-foreground">{userProfile.email}</p>
              <span className="inline-flex self-start rounded-full border border-border bg-card px-2.5 py-0.5 text-sm font-medium text-foreground">
                {userProfile.planName}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <button
            type="button"
            data-slot="nav-settings"
            aria-current={currentRoute === "settings" ? "page" : undefined}
            aria-label={collapsed ? "Settings" : undefined}
            title={collapsed ? "Settings" : undefined}
            onClick={() => onNavigate("settings")}
            className={cn(
              "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
              collapsed ? "justify-center px-0" : "justify-start",
              currentRoute === "settings"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
              FOCUS_RING
            )}
          >
            <Settings className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
            {!collapsed && <span>Settings</span>}
          </button>

          <button
            type="button"
            data-slot="sign-out-button"
            aria-label={collapsed ? "Sign out" : undefined}
            title={collapsed ? "Sign out" : undefined}
            onClick={onRequestSignOut}
            className={cn(
              "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              collapsed ? "justify-center px-0" : "justify-start",
              FOCUS_RING
            )}
          >
            <LogOut className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </div>
      </div>
    </div>
  );
}

interface WalletRouteProps {
  cards: FinanceWalletCard[];
  balance: number;
  currencyCode: CurrencyCode;
  onIssueCard: (card: FinanceWalletCard) => void;
  onToggleFreeze: (cardId: string) => void;
  onUpdateLimit: (cardId: string, nextLimit: number) => void;
  onTopUp: (cardId: string, amount: number) => void;
}

function WalletRouteView({
  cards,
  balance,
  currencyCode,
  onIssueCard,
  onToggleFreeze,
  onUpdateLimit,
  onTopUp,
}: WalletRouteProps) {
  const [revealedIds, setRevealedIds] = useState({} as { [key: string]: boolean });
  const [issueOpen, setIssueOpen] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newNetwork, setNewNetwork] = useState("Visa" as "Visa" | "Mastercard");
  const [newLimit, setNewLimit] = useState("10000");
  const [depositCardId, setDepositCardId] = useState(cards[0]?.id ?? "card-1");
  const [depositAmount, setDepositAmount] = useState("2500");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newLabel.trim() || "Marketing Virtual";
    const limit = Math.max(1000, Number(newLimit) || 10000);
    const last4 = String(Math.floor(1000 + Math.random() * 8999));
    onIssueCard({
      id: `card-${Date.now()}`,
      label,
      network: newNetwork,
      last4,
      balance: limit,
      limit,
      spent: 0,
      expiry: "12/30",
      frozen: false,
    });
    setNewLabel("");
    setIssueOpen(false);
  };

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(depositAmount);
    if (!Number.isFinite(num) || num <= 0) return;
    onTopUp(depositCardId, num);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-foreground">Payment cards and balances</h3>
          <p className="text-sm text-muted-foreground">
            Available treasury balance:{" "}
            <span className="font-semibold tabular-nums text-foreground">
              {formatMoney(balance, currencyCode)}
            </span>
          </p>
        </div>
        <button type="button" data-slot="toggle-issue-card" onClick={() => setIssueOpen((p) => !p)} className={BTN_PRIMARY}>
          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span>Issue virtual card</span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {issueOpen && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleCreate}
            className={cn(CARD_CLASS, "grid grid-cols-1 gap-4 overflow-hidden p-5 md:grid-cols-4")}
          >
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label htmlFor="new-card-label" className="text-sm font-medium text-foreground">Card label</label>
              <input
                id="new-card-label"
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Marketing Virtual"
                className={FIELD_INPUT}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="new-card-network" className="text-sm font-medium text-foreground">Network</label>
              <select
                id="new-card-network"
                value={newNetwork}
                onChange={(e) => setNewNetwork(e.target.value as "Visa" | "Mastercard")}
                className={cn(FIELD_INPUT, "px-3")}
              >
                <option value="Visa">Visa</option>
                <option value="Mastercard">Mastercard</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="new-card-limit" className="text-sm font-medium text-foreground">Monthly limit</label>
              <div className="flex gap-2">
                <input
                  id="new-card-limit"
                  type="number"
                  min="1000"
                  step="500"
                  value={newLimit}
                  onChange={(e) => setNewLimit(e.target.value)}
                  className={cn(FIELD_INPUT, "min-w-0 flex-1 tabular-nums")}
                />
                <button type="submit" className={cn(BTN_PRIMARY, "shrink-0")}>Create</button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const revealed = Boolean(revealedIds[card.id]);
          const spendRatio = Math.min(100, Math.round((card.spent / Math.max(1, card.limit)) * 100));
          return (
            <article key={card.id} className={cn(CARD_CLASS, "flex flex-col justify-between gap-4 p-5", card.frozen && "opacity-75")}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
                    <span className="text-sm font-semibold text-foreground">{card.label}</span>
                  </div>
                  <p className="mt-1 font-mono text-sm text-muted-foreground">
                    {revealed ? `4532 8910 3310 ${card.last4} · Exp ${card.expiry}` : `**** **** **** ${card.last4}`}
                  </p>
                </div>
                <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-sm font-semibold text-foreground">
                  {card.frozen ? "Frozen" : card.network}
                </span>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Card balance</p>
                <p className="text-2xl font-bold tabular-nums text-foreground">{formatMoney(card.balance, currencyCode)}</p>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Spent {formatMoney(card.spent, currencyCode, 0)}</span>
                  <span className="font-semibold tabular-nums text-foreground">Limit {formatMoney(card.limit, currencyCode, 0)}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary transition-opacity" style={{ width: `${spendRatio}%` }} />
                </div>
                <label htmlFor={`limit-slider-${card.id}`} className="text-sm text-muted-foreground">Adjust limit</label>
                <input
                  id={`limit-slider-${card.id}`}
                  type="range"
                  min={5000}
                  max={75000}
                  step={1000}
                  value={card.limit}
                  onChange={(e) => onUpdateLimit(card.id, Number(e.target.value))}
                  className={cn("min-h-11 w-full accent-primary", FOCUS_RING)}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setRevealedIds((p) => ({ ...p, [card.id]: !p[card.id] }))}
                  className={cn(BTN_OUTLINE, "flex-1 px-3")}
                >
                  {revealed ? "Hide details" : "Show details"}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleFreeze(card.id)}
                  className={cn(
                    "inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-3 text-sm font-semibold transition-colors",
                    card.frozen ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border bg-muted text-foreground hover:bg-accent",
                    FOCUS_RING
                  )}
                >
                  {card.frozen ? "Unfreeze card" : "Freeze card"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className={cn(CARD_CLASS, "flex flex-col gap-3 p-5 lg:col-span-7")}>
          <h3 className="text-lg font-bold tracking-tight text-foreground">Linked treasury accounts</h3>
          <div className="flex flex-col gap-2">
            {[
              { id: "acc-op", name: "Operating Checking", routing: "ACCT 4821", amount: balance },
              { id: "acc-hy", name: "Treasury Reserve", routing: "ACCT 9034", amount: 128400 },
              { id: "acc-tx", name: "Tax Escrow", routing: "ACCT 1190", amount: 31250 },
            ].map((acct) => (
              <div key={acct.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 p-3.5">
                <div>
                  <p className="text-sm font-semibold text-foreground">{acct.name}</p>
                  <p className="text-sm text-muted-foreground">{acct.routing}</p>
                </div>
                <span className="text-sm font-bold tabular-nums text-foreground">{formatMoney(acct.amount, currencyCode)}</span>
              </div>
            ))}
          </div>
        </section>

        <form onSubmit={handleDeposit} className={cn(CARD_CLASS, "flex flex-col justify-between gap-4 p-5 lg:col-span-5")}>
          <div>
            <h3 className="text-lg font-bold tracking-tight text-foreground">Quick top-up</h3>
            <p className="text-sm text-muted-foreground">Add funds from your linked bank into an active card</p>
          </div>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="deposit-card-select" className="text-sm font-medium text-foreground">Target card</label>
              <select id="deposit-card-select" value={depositCardId} onChange={(e) => setDepositCardId(e.target.value)} className={cn(FIELD_INPUT, "px-3")}>
                {cards.map((c) => (
                  <option key={c.id} value={c.id}>{c.label} (**** {c.last4})</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="deposit-amount-input" className="text-sm font-medium text-foreground">Deposit amount</label>
              <input
                id="deposit-amount-input"
                type="number"
                min="10"
                step="10"
                value={depositAmount}
                onChange={(e) => setDepositAmount(e.target.value)}
                className={cn(FIELD_INPUT, "font-semibold tabular-nums")}
              />
            </div>
          </div>
          <button type="submit" className={cn(BTN_PRIMARY, "w-full")}>Deposit funds</button>
        </form>
      </div>
    </div>
  );
}

interface SupportRouteProps {
  tickets: FinanceSupportTicket[];
  onCreateTicket: (ticket: FinanceSupportTicket) => void;
  onToggleTicketStatus: (id: string) => void;
}

function SupportRouteView({ tickets, onCreateTicket, onToggleTicketStatus }: SupportRouteProps) {
  const [newOpen, setNewOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Transfers");
  const [summary, setSummary] = useState("");
  const [filter, setFilter] = useState("All" as "All" | "Open" | "Resolved");
  const [openFaqId, setOpenFaqId] = useState("faq-1" as string | null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !summary.trim()) return;
    onCreateTicket({
      id: `tkt-${Date.now()}`,
      subject: subject.trim(),
      category,
      status: "Open",
      updatedAt: "Just now",
      summary: summary.trim(),
    });
    setSubject("");
    setSummary("");
    setNewOpen(false);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground">
            Open: {tickets.filter((t) => t.status === "Open").length}
          </span>
          <span className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground">
            Resolved: {tickets.filter((t) => t.status === "Resolved").length}
          </span>
        </div>
        <button type="button" data-slot="toggle-new-ticket" onClick={() => setNewOpen((p) => !p)} className={BTN_PRIMARY}>
          <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          <span>New support ticket</span>
        </button>
      </div>

      <AnimatePresence initial={false}>
        {newOpen && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className={cn(CARD_CLASS, "flex flex-col gap-3 overflow-hidden p-5")}
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label htmlFor="ticket-subject" className="text-sm font-medium text-foreground">Subject</label>
                <input
                  id="ticket-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Describe the payment or card issue"
                  className={FIELD_INPUT}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="ticket-category" className="text-sm font-medium text-foreground">Category</label>
                <select id="ticket-category" value={category} onChange={(e) => setCategory(e.target.value)} className={cn(FIELD_INPUT, "px-3")}>
                  <option value="Transfers">Transfers</option>
                  <option value="Cards">Cards</option>
                  <option value="Billing">Billing</option>
                  <option value="Security">Security</option>
                </select>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ticket-summary" className="text-sm font-medium text-foreground">Summary</label>
              <textarea
                id="ticket-summary"
                rows={3}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Include reference codes or card digits if applicable..."
                className={cn(FIELD_INPUT, "py-3")}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNewOpen(false)} className={BTN_OUTLINE}>Cancel</button>
              <button type="submit" className={BTN_PRIMARY}>Submit ticket</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className={cn(CARD_CLASS, "flex flex-col gap-4 p-5 lg:col-span-7")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold tracking-tight text-foreground">Support tickets</h3>
            <div className="flex gap-1.5">
              {(["All", "Open", "Resolved"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium transition-colors",
                    filter === tab ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
                    FOCUS_RING
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {tickets
              .filter((t) => filter === "All" || t.status === filter)
              .map((ticket) => (
                <article key={ticket.id} className="flex flex-col gap-2 rounded-xl border border-border bg-muted/30 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <MessageSquare className="h-4 w-4 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />
                      <h4 className="truncate text-sm font-semibold text-foreground">{ticket.subject}</h4>
                    </div>
                    <StatusBadge status={ticket.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">{ticket.summary}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-sm text-muted-foreground">
                    <span>{ticket.category} · Updated {ticket.updatedAt}</span>
                    <button type="button" onClick={() => onToggleTicketStatus(ticket.id)} className={cn(BTN_OUTLINE, "px-3")}>
                      {ticket.status === "Open" ? "Mark resolved" : "Reopen"}
                    </button>
                  </div>
                </article>
              ))}
          </div>
        </section>

        <section className={cn(CARD_CLASS, "flex flex-col gap-3 p-5 lg:col-span-5")}>
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-primary" strokeWidth={2} aria-hidden="true" />
            <h3 className="text-lg font-bold tracking-tight text-foreground">Frequently asked questions</h3>
          </div>
          <div className="flex flex-col gap-2">
            {SUPPORT_FAQS.map((faq) => {
              const open = openFaqId === faq.id;
              return (
                <div key={faq.id} className="overflow-hidden rounded-xl border border-border bg-muted/30">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaqId((p) => (p === faq.id ? null : faq.id))}
                    className={cn(
                      "flex min-h-11 w-full items-center justify-between gap-3 p-3.5 text-left text-sm font-semibold text-foreground hover:bg-muted/60",
                      FOCUS_RING
                    )}
                  >
                    <span>{faq.question}</span>
                    <ChevronDown className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} strokeWidth={2} aria-hidden="true" />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="border-t border-border px-3.5 py-3 text-sm leading-normal text-muted-foreground"
                      >
                        {faq.answer}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

interface SettingsRouteProps {
  userProfile: FinanceUserProfile;
  currencyCode: CurrencyCode;
  onUpdateProfile: (updater: (prev: FinanceUserProfile) => FinanceUserProfile) => void;
  onOpenUpgrade: () => void;
  onSetCurrency: (code: CurrencyCode) => void;
  onNotify: (msg: string) => void;
}

function SettingsRouteView({
  userProfile,
  currencyCode,
  onUpdateProfile,
  onOpenUpgrade,
  onSetCurrency,
  onNotify,
}: SettingsRouteProps) {
  const [tab, setTab] = useState("profile" as SettingsTabId);
  const [preferredLanding, setPreferredLanding] = useState("dashboard" as FinanceRouteId);
  const [notifSettings, setNotifSettings] = useState({
    confirmations: true,
    failedAlerts: true,
    monthlyDigest: true,
    cardFreeze: false,
  });
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  return (
    <div className="flex flex-col gap-5">
      <div role="tablist" aria-label="Settings sections" className="inline-flex flex-wrap gap-1.5 self-start rounded-2xl border border-border bg-card p-1.5">
        {(
          [
            { id: "profile", label: "Profile" },
            { id: "notifications", label: "Notifications" },
            { id: "security", label: "Security" },
            { id: "preferences", label: "Preferences" },
          ] as { id: SettingsTabId; label: string }[]
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={cn(
                "relative inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-medium transition-colors",
                active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                FOCUS_RING
              )}
            >
              {active && (
                <motion.span
                  layoutId="finance-settings-tab"
                  className="absolute inset-0 rounded-xl bg-primary"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "profile" && (
        <section className={cn(CARD_CLASS, "flex max-w-2xl flex-col gap-4 p-5")}>
          <h3 className="text-lg font-bold tracking-tight text-foreground">Account profile</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="settings-full-name" className="text-sm font-medium text-foreground">Full name</label>
              <input
                id="settings-full-name"
                type="text"
                value={userProfile.name}
                onChange={(e) => {
                  const next = e.target.value;
                  onUpdateProfile((p) => ({ ...p, name: next, initials: deriveInitials(next) }));
                }}
                className={FIELD_INPUT}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="settings-greeting-name" className="text-sm font-medium text-foreground">Greeting name</label>
              <input
                id="settings-greeting-name"
                type="text"
                value={userProfile.greetingName}
                onChange={(e) => onUpdateProfile((p) => ({ ...p, greetingName: e.target.value }))}
                className={FIELD_INPUT}
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="settings-email" className="text-sm font-medium text-foreground">Email address</label>
            <input
              id="settings-email"
              type="email"
              value={userProfile.email}
              onChange={(e) => onUpdateProfile((p) => ({ ...p, email: e.target.value }))}
              className={FIELD_INPUT}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-4">
            <div>
              <p className="text-sm font-semibold text-foreground">Current plan: {userProfile.planName}</p>
              <p className="text-sm text-muted-foreground">Manage card limits and wire routing permissions</p>
            </div>
            <button type="button" onClick={onOpenUpgrade} className={BTN_PRIMARY}>Change plan</button>
          </div>
        </section>
      )}

      {tab === "notifications" && (
        <section className={cn(CARD_CLASS, "flex max-w-2xl flex-col gap-3 p-5")}>
          <h3 className="text-lg font-bold tracking-tight text-foreground">Notification preferences</h3>
          <ToggleSwitch
            id="notif-confirmations"
            label="Transfer confirmations"
            description="Receive instant status when a payout settles"
            checked={notifSettings.confirmations}
            onChange={(next) => setNotifSettings((p) => ({ ...p, confirmations: next }))}
          />
          <ToggleSwitch
            id="notif-failed"
            label="Failed payment alerts"
            description="Alert immediately when a transfer needs retry"
            checked={notifSettings.failedAlerts}
            onChange={(next) => setNotifSettings((p) => ({ ...p, failedAlerts: next }))}
          />
          <ToggleSwitch
            id="notif-digest"
            label="Monthly budget digest"
            description="Receive monthly expense breakdown summary"
            checked={notifSettings.monthlyDigest}
            onChange={(next) => setNotifSettings((p) => ({ ...p, monthlyDigest: next }))}
          />
          <ToggleSwitch
            id="notif-card-freeze"
            label="Card freeze activity"
            description="Log every virtual card freeze or limit adjustment"
            checked={notifSettings.cardFreeze}
            onChange={(next) => setNotifSettings((p) => ({ ...p, cardFreeze: next }))}
          />
        </section>
      )}

      {tab === "security" && (
        <section className={cn(CARD_CLASS, "flex max-w-2xl flex-col gap-4 p-5")}>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" strokeWidth={2} aria-hidden="true" />
            <h3 className="text-lg font-bold tracking-tight text-foreground">Security controls</h3>
          </div>
          <ToggleSwitch
            id="security-2fa"
            label="Two-factor authentication (2FA)"
            description="Require hardware key or authenticator code on transfers"
            checked={twoFactorEnabled}
            onChange={setTwoFactorEnabled}
          />
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-4">
            <div className="flex items-center gap-3">
              <Lock className="h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-foreground">Active web session</p>
                <p className="text-sm text-muted-foreground">Verified desktop browser · Current session</p>
              </div>
            </div>
            <button type="button" onClick={() => onNotify("Other device sessions revoked.")} className={BTN_OUTLINE}>
              Revoke other sessions
            </button>
          </div>
        </section>
      )}

      {tab === "preferences" && (
        <section className={cn(CARD_CLASS, "flex max-w-2xl flex-col gap-4 p-5")}>
          <h3 className="text-lg font-bold tracking-tight text-foreground">Workspace preferences</h3>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pref-currency" className="text-sm font-medium text-foreground">Display currency</label>
            <select id="pref-currency" value={currencyCode} onChange={(e) => onSetCurrency(e.target.value as CurrencyCode)} className={FIELD_INPUT}>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (Euro)</option>
              <option value="GBP">GBP (Pound)</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pref-default-route" className="text-sm font-medium text-foreground">Default landing route</label>
            <select
              id="pref-default-route"
              value={preferredLanding}
              onChange={(e) => {
                const next = e.target.value as FinanceRouteId;
                setPreferredLanding(next);
                onNotify(`Default landing route set to ${ROUTE_HEADINGS[next]}.`);
              }}
              className={FIELD_INPUT}
            >
              {ALL_ROUTE_PILLS.map((r) => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </select>
          </div>
        </section>
      )}
    </div>
  );
}

/**
 * Multi-route finance dashboard workspace featuring KPI sparklines, interactive
 * revenue flow bar chart, monthly expenses donut breakdown, quick transfer card,
 * spending curve, wallet card management, ledger filtering, statistics, analytics,
 * support tickets, and account settings.
 */
export function FinanceDashboardWorkspace({
  brandName = "Ar.",
  user,
  activeRoute,
  defaultRoute = "dashboard",
  defaultPeriod = "month",
  defaultRevenueHorizon = "monthly",
  availableBalance,
  kpis,
  revenueFlow,
  expenses,
  transactions,
  recipients,
  cards,
  tickets,
  notifications,
  animateCharts = true,
  className,
  onRouteChange,
  onSendTransfer,
  onUpgradePlan,
}: FinanceDashboardWorkspaceProps) {
  const [internalRoute, setInternalRoute] = useState(defaultRoute as FinanceRouteId);
  const currentRoute = activeRoute ?? internalRoute;

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [userProfile, setUserProfile] = useState(user ?? DEFAULT_USER);
  const [balance, setBalance] = useState(availableBalance ?? DEFAULT_AVAILABLE_BALANCE);
  const [kpiList, setKpiList] = useState(kpis ?? DEFAULT_KPIS);
  const [revenuePoints, setRevenuePoints] = useState(revenueFlow ?? DEFAULT_REVENUE_FLOW);
  const [expenseSlices, setExpenseSlices] = useState(expenses ?? DEFAULT_EXPENSES);
  const [txList, setTxList] = useState(transactions ?? DEFAULT_TRANSACTIONS);
  const [recipientList, setRecipientList] = useState(recipients ?? DEFAULT_RECIPIENTS);
  const [cardList, setCardList] = useState(cards ?? DEFAULT_CARDS);
  const [ticketList, setTicketList] = useState(tickets ?? DEFAULT_TICKETS);
  const [notifList, setNotifList] = useState(notifications ?? DEFAULT_NOTIFICATIONS);

  useEffect(() => { if (user) setUserProfile(user); }, [user]);
  useEffect(() => { if (availableBalance !== undefined) setBalance(availableBalance); }, [availableBalance]);
  useEffect(() => { if (kpis) setKpiList(kpis); }, [kpis]);
  useEffect(() => { if (revenueFlow) setRevenuePoints(revenueFlow); }, [revenueFlow]);
  useEffect(() => { if (expenses) setExpenseSlices(expenses); }, [expenses]);
  useEffect(() => { if (transactions) setTxList(transactions); }, [transactions]);
  useEffect(() => { if (recipients) setRecipientList(recipients); }, [recipients]);
  useEffect(() => { if (cards) setCardList(cards); }, [cards]);
  useEffect(() => { if (tickets) setTicketList(tickets); }, [tickets]);
  useEffect(() => { if (notifications) setNotifList(notifications); }, [notifications]);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState("pro");
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [globalNotice, setGlobalNotice] = useState(null as string | null);

  const [revenueHorizon, setRevenueHorizon] = useState(defaultRevenueHorizon as FinanceRevenueHorizon);
  const [activeRevenueId, setActiveRevenueId] = useState("jul");
  const [expenseMonth, setExpenseMonth] = useState("Dec" as ExpenseMonthId);
  const [selectedExpenseId, setSelectedExpenseId] = useState(null as string | null);
  const [historyFilter, setHistoryFilter] = useState("All" as "All" | FinanceTransactionStatus);
  const [expandedTxId, setExpandedTxId] = useState(null as string | null);

  const [selectedRecipientId, setSelectedRecipientId] = useState((recipients ?? DEFAULT_RECIPIENTS)[0]?.id ?? "rec-1");
  const [transferAmount, setTransferAmount] = useState("1250.00");
  const [transferDestination, setTransferDestination] = useState(
    (recipients ?? DEFAULT_RECIPIENTS)[0]?.accountNumber ?? "4821 9042 3310 4821"
  );
  const [transferFeedback, setTransferFeedback] = useState(null as { kind: "success" | "error"; text: string } | null);

  const [spentPeriod, setSpentPeriod] = useState(defaultPeriod as FinancePeriod);
  const [activeSpentMonthId, setActiveSpentMonthId] = useState("apr");

  const [txSearch, setTxSearch] = useState("");
  const [txStatusFilter, setTxStatusFilter] = useState("All" as "All" | FinanceTransactionStatus);
  const [txCategoryFilter, setTxCategoryFilter] = useState("All");

  const [statsRange, setStatsRange] = useState("30D" as StatsRangeId);
  const [activeStatsBarId, setActiveStatsBarId] = useState("w4");
  const [activeCashflowId, setActiveCashflowId] = useState("jun");
  const [activeVelocityId, setActiveVelocityId] = useState("fri");
  const [budgetAlerts, setBudgetAlerts] = useState({ largeTransfer: true, weeklyCap: true, renewalDigest: false });
  const [currencyCode, setCurrencyCode] = useState("USD" as CurrencyCode);

  const spentAreaGradId = useId();
  const analyticsGradId = useId();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMobileDrawerOpen(false);
      setNotificationsOpen(false);
      setUpgradeModalOpen(false);
      setSearchOpen(false);
      setSignOutConfirmOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const navigateTo = (nextRoute: FinanceRouteId) => {
    if (activeRoute === undefined) setInternalRoute(nextRoute);
    onRouteChange?.(nextRoute);
    setMobileDrawerOpen(false);
  };

  const handleSelectRecipient = (recipient: FinanceRecipientItem) => {
    setSelectedRecipientId(recipient.id);
    setTransferDestination(recipient.accountNumber);
    setTransferFeedback(null);
  };

  const handleSendQuickTransfer = (event: React.FormEvent) => {
    event.preventDefault();
    const numericAmount = Number(transferAmount);
    const recipient = recipientList.find((r) => r.id === selectedRecipientId) ?? recipientList[0];
    if (!recipient) return;
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setTransferFeedback({ kind: "error", text: "Enter a valid transfer amount above $0." });
      return;
    }
    if (numericAmount > balance) {
      setTransferFeedback({ kind: "error", text: "Transfer amount exceeds available balance." });
      return;
    }
    if (!transferDestination.trim()) {
      setTransferFeedback({ kind: "error", text: "Enter a destination account number." });
      return;
    }

    const last4 = transferDestination.replace(/\s+/g, "").slice(-4) || "0000";
    setTxList((prev) => [
      {
        id: `tx-${Date.now()}`,
        recipient: recipient.name,
        initials: recipient.initials,
        amount: numericAmount,
        time: "Just now",
        date: "Today",
        status: "Successful",
        category: "Transfer",
        reference: `REF-${Math.floor(850000 + Math.random() * 99999)}`,
        account: `ACCT ${last4}`,
      },
      ...prev,
    ]);
    setBalance((prev) => Math.max(0, prev - numericAmount));
    setTransferFeedback({
      kind: "success",
      text: `Sent ${formatMoney(numericAmount, currencyCode)} to ${recipient.name}.`,
    });
    onSendTransfer?.({
      recipientId: recipient.id,
      recipientName: recipient.name,
      amount: numericAmount,
      destination: transferDestination.trim(),
    });
  };

  const handleRetryTransaction = (txId: string) => {
    setTxList((prev) => prev.map((tx) => (tx.id === txId ? { ...tx, status: "Successful", time: "Retried now" } : tx)));
    setGlobalNotice("Failed transfer retried and settled.");
  };

  const handleConfirmUpgrade = () => {
    const plan = PLAN_OPTIONS.find((p) => p.id === selectedPlanId);
    if (!plan) return;
    setUserProfile((prev) => ({ ...prev, planName: plan.name }));
    setUpgradeModalOpen(false);
    setGlobalNotice(`Workspace plan updated to ${plan.name}.`);
    onUpgradePlan?.(plan.id);
  };

  const unreadCount = useMemo(() => notifList.filter((n) => !n.read).length, [notifList]);

  const activeRevenueData = useMemo(() => {
    if (revenueHorizon === "quarterly") return QUARTERLY_REVENUE_FLOW;
    if (revenueHorizon === "yearly") return YEARLY_REVENUE_FLOW;
    return revenuePoints;
  }, [revenueHorizon, revenuePoints]);

  useEffect(() => {
    if (!activeRevenueData.some((item) => item.id === activeRevenueId)) {
      setActiveRevenueId(activeRevenueData[Math.min(2, activeRevenueData.length - 1)]?.id ?? "");
    }
  }, [activeRevenueData, activeRevenueId]);

  const activeExpenseData = useMemo(
    () => (expenseMonth === "Dec" ? expenseSlices : EXPENSE_MONTH_PRESETS[expenseMonth]),
    [expenseMonth, expenseSlices]
  );
  const totalExpenseAmount = useMemo(() => activeExpenseData.reduce((acc, s) => acc + s.amount, 0), [activeExpenseData]);
  const selectedExpense = useMemo(
    () => activeExpenseData.find((slice) => slice.id === selectedExpenseId) ?? null,
    [activeExpenseData, selectedExpenseId]
  );

  const donutSegments = useMemo(() => {
    const radius = 62;
    const circumference = 2 * Math.PI * radius;
    let runningOffset = 0;
    return activeExpenseData.map((slice) => {
      const rawLength = (slice.percent / 100) * circumference;
      const arcLength = Math.max(4, rawLength - 4);
      const dashOffset = -runningOffset;
      runningOffset += rawLength;
      return { ...slice, radius, circumference, arcLength, dashOffset };
    });
  }, [activeExpenseData]);

  const dashboardTransactions = useMemo(
    () => (historyFilter === "All" ? txList : txList.filter((tx) => tx.status === historyFilter)).slice(0, 4),
    [historyFilter, txList]
  );

  const txCategories = useMemo(() => ["All", ...Array.from(new Set(txList.map((tx) => tx.category)))], [txList]);

  const filteredLedger = useMemo(() => {
    const q = txSearch.trim().toLowerCase();
    return txList.filter((tx) => {
      const matchesStatus = txStatusFilter === "All" || tx.status === txStatusFilter;
      const matchesCategory = txCategoryFilter === "All" || tx.category === txCategoryFilter;
      const matchesQuery =
        !q ||
        tx.recipient.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q);
      return matchesStatus && matchesCategory && matchesQuery;
    });
  }, [txCategoryFilter, txList, txSearch, txStatusFilter]);

  const globalSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { routes: [], recipients: [], transactions: [] };
    return {
      routes: ALL_ROUTE_PILLS.filter((r) => r.label.toLowerCase().includes(q)).slice(0, 3),
      recipients: recipientList.filter((r) => r.name.toLowerCase().includes(q) || r.role.toLowerCase().includes(q)).slice(0, 3),
      transactions: txList.filter((tx) => tx.recipient.toLowerCase().includes(q) || tx.reference.toLowerCase().includes(q)).slice(0, 3),
    };
  }, [recipientList, searchQuery, txList]);

  const spentSeries = SPENT_TREND_SERIES[spentPeriod];
  const spentChartPoints = useMemo(() => {
    const vals = spentSeries.map((pt) => pt.value);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min || 1;
    return spentSeries.map((pt, idx): [number, number] => [
      18 + (idx / (spentSeries.length - 1)) * 284,
      94 - ((pt.value - min) / span) * 76,
    ]);
  }, [spentSeries]);
  const spentCurvePath = useMemo(() => buildSmoothPath(spentChartPoints), [spentChartPoints]);
  const spentAreaPath = useMemo(() => {
    if (spentChartPoints.length === 0) return "";
    return `${spentCurvePath} L${spentChartPoints[spentChartPoints.length - 1][0]},112 L${spentChartPoints[0][0]},112 Z`;
  }, [spentChartPoints, spentCurvePath]);
  const activeSpentIndex = Math.max(0, spentSeries.findIndex((pt) => pt.id === activeSpentMonthId));
  const activeSpentPoint = spentChartPoints[activeSpentIndex] ?? spentChartPoints[3] ?? [200, 30];
  const activeSpentDatum = spentSeries[activeSpentIndex] ?? spentSeries[3];

  const analyticsGeometry = useMemo(() => {
    const allVals = ANALYTICS_CASHFLOW_POINTS.flatMap((d) => [d.actual, d.projected]);
    const min = Math.min(...allVals) - 1500;
    const max = Math.max(...allVals) + 1500;
    const span = max - min || 1;
    const toCoords = (vals: number[]): [number, number][] =>
      vals.map((val, idx) => [24 + (idx / (vals.length - 1)) * 512, 178 - ((val - min) / span) * 156]);
    const actualPts = toCoords(ANALYTICS_CASHFLOW_POINTS.map((d) => d.actual));
    const projectedPts = toCoords(ANALYTICS_CASHFLOW_POINTS.map((d) => d.projected));
    const actualPath = buildSmoothPath(actualPts);
    const projectedPath = buildSmoothPath(projectedPts);
    const areaPath =
      actualPts.length > 0 ? `${actualPath} L${actualPts[actualPts.length - 1][0]},200 L${actualPts[0][0]},200 Z` : "";
    return { actualPts, projectedPts, actualPath, projectedPath, areaPath };
  }, []);

  const topPayees = useMemo(() => {
    const totals: { [key: string]: { name: string; initials: string; total: number; count: number } } = {};
    for (const tx of txList) {
      const prev = totals[tx.recipient] ?? { name: tx.recipient, initials: tx.initials, total: 0, count: 0 };
      prev.total += tx.amount;
      prev.count += 1;
      totals[tx.recipient] = prev;
    }
    return Object.values(totals).sort((a, b) => b.total - a.total).slice(0, 4);
  }, [txList]);

  if (signedOut) {
    return (
      <MotionConfig reducedMotion="user">
        <div
          className={cn(
            "flex min-h-96 w-full items-center justify-center rounded-2xl border border-border bg-background p-6 text-foreground shadow-sm",
            className
          )}
        >
          <div className={cn(CARD_CLASS, "flex w-full max-w-md flex-col items-center gap-4 p-6 text-center")}>
            <ArBrandMark />
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold tracking-tight text-foreground">Signed out of {brandName}</h2>
              <p className="text-sm leading-normal text-muted-foreground">
                Your session for {userProfile.email} was closed safely. Sign back in to resume managing your accounts.
              </p>
            </div>
            <button
              type="button"
              data-slot="sign-back-in"
              onClick={() => {
                setSignedOut(false);
                setSignOutConfirmOpen(false);
              }}
              className={cn(BTN_PRIMARY, "w-full")}
            >
              <span>Sign back in</span>
            </button>
          </div>
        </div>
      </MotionConfig>
    );
  }

  const activeStatsDataset = STATISTICS_DATASETS[statsRange];
  const activeStatsMax = Math.max(1, ...activeStatsDataset.bars.flatMap((b) => [b.income, b.expense]));
  const activeStatsBar = activeStatsDataset.bars.find((b) => b.id === activeStatsBarId) ?? activeStatsDataset.bars[0];
  const activeCashflowDatum =
    ANALYTICS_CASHFLOW_POINTS.find((d) => d.id === activeCashflowId) ??
    ANALYTICS_CASHFLOW_POINTS[ANALYTICS_CASHFLOW_POINTS.length - 1];
  const activeVelocityDatum = WEEKLY_VELOCITY_POINTS.find((d) => d.id === activeVelocityId) ?? WEEKLY_VELOCITY_POINTS[4];
  const selectedRecipient = recipientList.find((r) => r.id === selectedRecipientId) ?? recipientList[0];

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-slot="finance-workspace"
        className={cn(
          "relative flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-background text-foreground shadow-sm lg:flex-row",
          className
        )}
      >
        <aside
          aria-label="Workspace sidebar"
          className={cn("hidden shrink-0 border-r border-border bg-card lg:flex lg:flex-col", sidebarCollapsed ? "w-20" : "w-64")}
        >
          <SidebarContent
            isMobile={false}
            collapsed={sidebarCollapsed}
            brandName={brandName}
            currentRoute={currentRoute}
            userProfile={userProfile}
            onNavigate={navigateTo}
            onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
            onCloseMobile={() => setMobileDrawerOpen(false)}
            onRequestSignOut={() => {
              setSignOutConfirmOpen(true);
              setMobileDrawerOpen(false);
            }}
          />
        </aside>

        <AnimatePresence>
          {mobileDrawerOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 z-50 flex bg-foreground/40 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileDrawerOpen(false)}
            >
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                aria-label="Mobile navigation drawer"
                onClick={(e) => e.stopPropagation()}
                className="flex h-full w-72 max-w-full flex-col overflow-y-auto border-r border-border bg-card shadow-xl"
              >
                <SidebarContent
                  isMobile
                  collapsed={false}
                  brandName={brandName}
                  currentRoute={currentRoute}
                  userProfile={userProfile}
                  onNavigate={navigateTo}
                  onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
                  onCloseMobile={() => setMobileDrawerOpen(false)}
                  onRequestSignOut={() => {
                    setSignOutConfirmOpen(true);
                    setMobileDrawerOpen(false);
                  }}
                />
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-b border-border bg-card px-4 py-4 sm:px-6">
            <div className="relative flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  data-slot="mobile-menu-toggle"
                  aria-label="Open navigation menu"
                  aria-expanded={mobileDrawerOpen}
                  onClick={() => setMobileDrawerOpen(true)}
                  className={cn(ICON_BTN, "shrink-0 lg:hidden")}
                >
                  <Menu className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </button>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium leading-normal text-muted-foreground">Hi, {userProfile.greetingName}!</p>
                  <h2 className="truncate text-xl font-bold leading-tight tracking-tight text-foreground sm:text-2xl">
                    {ROUTE_HEADINGS[currentRoute]}
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-slot="header-search-toggle"
                  aria-label="Search workspace"
                  aria-expanded={searchOpen}
                  onClick={() => {
                    setSearchOpen((p) => !p);
                    setNotificationsOpen(false);
                  }}
                  className={cn(ICON_BTN, searchOpen && "border-primary bg-muted")}
                >
                  <Search className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>

                <div className="sm:relative">
                  <button
                    type="button"
                    data-slot="header-notifications-toggle"
                    aria-label="Notifications"
                    aria-expanded={notificationsOpen}
                    onClick={() => {
                      setNotificationsOpen((p) => !p);
                      setSearchOpen(false);
                    }}
                    className={cn(ICON_BTN, "relative", notificationsOpen && "border-primary bg-muted")}
                  >
                    <Bell className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                    {unreadCount > 0 && (
                      <span aria-hidden="true" className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-destructive ring-2 ring-background" />
                    )}
                  </button>

                  <AnimatePresence>
                    {notificationsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.14 }}
                        role="region"
                        aria-label="Workspace notifications"
                        className="absolute inset-x-0 top-full z-40 mt-2 rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-lg sm:inset-x-auto sm:right-0 sm:w-80"
                      >
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-foreground">Notifications ({unreadCount})</span>
                          <button
                            type="button"
                            onClick={() => setNotifList((p) => p.map((item) => ({ ...item, read: true })))}
                            className={cn("inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-primary hover:bg-muted", FOCUS_RING)}
                          >
                            Mark all read
                          </button>
                        </div>
                        <div className="flex flex-col gap-2">
                          {notifList.map((notif) => (
                            <button
                              key={notif.id}
                              type="button"
                              onClick={() => {
                                setNotifList((p) => p.map((n) => (n.id === notif.id ? { ...n, read: true } : n)));
                                setNotificationsOpen(false);
                                if (notif.title.toLowerCase().includes("transfer")) navigateTo("transactions");
                              }}
                              className={cn(
                                "flex min-h-11 flex-col gap-0.5 rounded-xl border border-border p-3 text-left transition-colors hover:bg-muted",
                                !notif.read && "bg-muted/50",
                                FOCUS_RING
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold text-foreground">{notif.title}</span>
                                <span className="shrink-0 text-sm text-muted-foreground">{notif.timeLabel}</span>
                              </div>
                              <p className="text-sm leading-normal text-muted-foreground">{notif.detail}</p>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button
                  type="button"
                  data-slot="header-upgrade-cta"
                  onClick={() => setUpgradeModalOpen(true)}
                  className={cn(BTN_PRIMARY, "rounded-full")}
                >
                  <Sparkles className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                  <span>Upgrade</span>
                </button>
              </div>
            </div>

            <nav aria-label="Quick route navigation" className="mt-3 hidden flex-wrap items-center gap-1.5 sm:flex">
              {ALL_ROUTE_PILLS.map((pill) => {
                const active = currentRoute === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    data-slot={`quick-nav-${pill.id}`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => navigateTo(pill.id)}
                    className={cn(
                      "inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-medium transition-colors",
                      active ? "bg-primary text-primary-foreground" : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                      FOCUS_RING
                    )}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </nav>

            <AnimatePresence initial={false}>
              {searchOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.16 }}
                  className="overflow-hidden pt-3"
                >
                  <div className="rounded-2xl border border-border bg-background p-3">
                    <div className="relative">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                      <input
                        id="finance-workspace-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search routes, recipients, or transaction references..."
                        aria-label="Filter routes, recipients, and transactions"
                        className={cn(FIELD_INPUT, "bg-card pl-9 pr-10")}
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          aria-label="Clear search"
                          onClick={() => setSearchQuery("")}
                          className={cn(
                            "absolute right-1 top-1/2 inline-flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground",
                            FOCUS_RING
                          )}
                        >
                          <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {searchQuery.trim() !== "" && (
                      <div className="mt-3 flex flex-col gap-2">
                        {globalSearchResults.routes.length === 0 &&
                        globalSearchResults.recipients.length === 0 &&
                        globalSearchResults.transactions.length === 0 ? (
                          <p className="px-2 py-1 text-sm text-muted-foreground">No matching routes, recipients, or transactions found.</p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {globalSearchResults.routes.map((route) => (
                              <button
                                key={route.id}
                                type="button"
                                onClick={() => {
                                  navigateTo(route.id);
                                  setSearchOpen(false);
                                }}
                                className={cn(BTN_OUTLINE, "bg-card px-3")}
                              >
                                <span>Go to {route.label}</span>
                                <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                              </button>
                            ))}
                            {globalSearchResults.recipients.map((rec) => (
                              <button
                                key={rec.id}
                                type="button"
                                onClick={() => {
                                  handleSelectRecipient(rec);
                                  navigateTo("dashboard");
                                  setSearchOpen(false);
                                }}
                                className={cn(BTN_OUTLINE, "bg-card px-3")}
                              >
                                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                                  {rec.initials}
                                </span>
                                <span>Transfer to {rec.name}</span>
                              </button>
                            ))}
                            {globalSearchResults.transactions.map((tx) => (
                              <button
                                key={tx.id}
                                type="button"
                                onClick={() => {
                                  setTxSearch(tx.reference);
                                  setExpandedTxId(tx.id);
                                  navigateTo("transactions");
                                  setSearchOpen(false);
                                }}
                                className={cn(BTN_OUTLINE, "bg-card px-3")}
                              >
                                <span>{tx.recipient} ({tx.reference})</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          <AnimatePresence>
            {globalNotice && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm text-foreground sm:mx-6"
              >
                <span className="flex items-center gap-2 font-medium">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />
                  <span>{globalNotice}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setGlobalNotice(null)}
                  aria-label="Dismiss status notice"
                  className={cn("inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground", FOCUS_RING)}
                >
                  <X className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {signOutConfirmOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mx-4 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-sm sm:mx-6"
              >
                <div>
                  <p className="font-semibold text-foreground">Sign out of {userProfile.email}?</p>
                  <p className="text-muted-foreground">You can sign back in with one click at any time.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => setSignOutConfirmOpen(false)} className={BTN_OUTLINE}>Cancel</button>
                  <button
                    type="button"
                    data-slot="confirm-sign-out"
                    onClick={() => {
                      setSignOutConfirmOpen(false);
                      setSignedOut(true);
                    }}
                    className={BTN_PRIMARY}
                  >
                    Confirm sign out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <main className="flex-1 p-4 sm:p-6">
            {currentRoute === "dashboard" && (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                <div className="flex min-w-0 flex-col gap-5 xl:col-span-8">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {kpiList.map((item) => (
                      <KpiSparklineCard
                        key={item.id}
                        item={item}
                        recipients={recipientList}
                        currency={currencyCode}
                        animateCharts={animateCharts}
                      />
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <section aria-label="Revenue flow chart" className={cn(CARD_CLASS, "flex flex-col gap-4 p-4 lg:col-span-7")}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-bold tracking-tight text-foreground">Revenue flow</h3>
                          <p className="text-sm text-muted-foreground">Settled volume by period</p>
                        </div>
                        <div className="relative inline-flex items-center">
                          <select
                            aria-label="Revenue flow horizon"
                            value={revenueHorizon}
                            onChange={(e) => {
                              const nextHorizon = e.target.value as FinanceRevenueHorizon;
                              setRevenueHorizon(nextHorizon);
                              if (nextHorizon === "monthly") setActiveRevenueId("jul");
                            }}
                            className={cn(SELECT_INPUT, "pl-3.5 pr-9")}
                          >
                            <option value="monthly">Monthly</option>
                            <option value="quarterly">Quarterly</option>
                            <option value="yearly">Yearly</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                        </div>
                      </div>

                      <div className="w-full overflow-x-auto pb-1">
                        <div className="flex min-w-96 items-stretch gap-1 lg:min-w-0">
                          <div aria-hidden="true" className="flex h-72 shrink-0 flex-col justify-between pb-12 pt-7 text-sm tabular-nums text-muted-foreground">
                            <span>60%</span>
                            <span>50%</span>
                            <span>40%</span>
                            <span>30%</span>
                            <span>20%</span>
                            <span>10%</span>
                          </div>

                          <div className="relative flex flex-1 flex-col">
                            <div className="pointer-events-none absolute inset-x-0 bottom-12 top-7 flex flex-col justify-between">
                              {[0, 1, 2, 3, 4, 5].map((line) => (
                                <div key={line} className="w-full border-t border-dashed border-border" />
                              ))}
                            </div>

                            <div className="relative z-10 flex h-72 items-end">
                              {activeRevenueData.map((bar) => {
                                const isActive = bar.id === activeRevenueId;
                                const clampedHeight = Math.min(100, Math.max(14, (bar.percent / 60) * 100));
                                return (
                                  <div key={bar.id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
                                    <div className="relative flex h-60 w-full items-end justify-center pt-7">
                                      {isActive && (
                                        <motion.div
                                          layoutId="finance-revenue-callout"
                                          className="absolute top-0 z-20 whitespace-nowrap rounded-full bg-primary px-2.5 py-0.5 text-sm font-semibold tabular-nums text-primary-foreground shadow-sm"
                                        >
                                          {formatMoney(bar.amount, currencyCode)}
                                        </motion.div>
                                      )}
                                      <button
                                        type="button"
                                        aria-label={`${bar.label}: ${formatMoney(bar.amount, currencyCode)} (${bar.percent}%)`}
                                        aria-pressed={isActive}
                                        onClick={() => setActiveRevenueId(bar.id)}
                                        onMouseEnter={() => setActiveRevenueId(bar.id)}
                                        className={cn("group flex h-full w-full items-end justify-center rounded-xl px-0.5 pt-2", FOCUS_RING)}
                                      >
                                        <motion.span
                                          initial={animateCharts ? { height: 0 } : false}
                                          animate={{ height: `${clampedHeight}%` }}
                                          transition={{ duration: animateCharts ? 0.35 : 0, ease: "easeOut" }}
                                          className={cn(
                                            "block w-full max-w-8 rounded-t-xl transition-colors",
                                            isActive ? "bg-primary" : "bg-muted group-hover:bg-primary/25"
                                          )}
                                        />
                                      </button>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => setActiveRevenueId(bar.id)}
                                      className={cn(
                                        "mt-1 inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-lg px-0 text-sm leading-normal transition-colors",
                                        isActive ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground",
                                        FOCUS_RING
                                      )}
                                    >
                                      {bar.label}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    <section aria-label="Monthly expenses breakdown" className={cn(CARD_CLASS, "flex flex-col justify-between gap-4 p-4 sm:p-5 lg:col-span-5")}>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-bold tracking-tight text-foreground">Monthly expenses</h3>
                        <div className="relative inline-flex items-center">
                          <select
                            aria-label="Select expense month"
                            value={expenseMonth}
                            onChange={(e) => {
                              setExpenseMonth(e.target.value as ExpenseMonthId);
                              setSelectedExpenseId(null);
                            }}
                            className={SELECT_INPUT}
                          >
                            <option value="Dec">Dec</option>
                            <option value="Nov">Nov</option>
                            <option value="Oct">Oct</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                        </div>
                      </div>

                      <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
                        <svg viewBox="0 0 180 180" className="h-44 w-44 -rotate-90" role="img" aria-label="Monthly expenses donut chart">
                          <circle cx="90" cy="90" r="62" fill="none" stroke="currentColor" strokeWidth={16} className="text-muted/50" />
                          {donutSegments.map((seg) => {
                            const active = selectedExpenseId === seg.id;
                            return (
                              <circle
                                key={seg.id}
                                cx="90"
                                cy="90"
                                r={seg.radius}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={active ? 22 : 16}
                                strokeDasharray={`${seg.arcLength} ${seg.circumference}`}
                                strokeDashoffset={seg.dashOffset}
                                strokeLinecap="butt"
                                onClick={() => setSelectedExpenseId((p) => (p === seg.id ? null : seg.id))}
                                className={cn("cursor-pointer transition-opacity", getExpenseTextClass(seg.tone), selectedExpenseId && !active && "opacity-40")}
                              />
                            );
                          })}
                        </svg>
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="text-sm font-medium text-muted-foreground">{selectedExpense ? selectedExpense.label : "Total"}</span>
                          <span className="text-lg font-bold tabular-nums text-foreground">
                            {formatMoney(selectedExpense ? selectedExpense.amount : totalExpenseAmount, currencyCode, 0)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-1.5">
                        {activeExpenseData.map((slice) => {
                          const active = selectedExpenseId === slice.id;
                          return (
                            <button
                              key={slice.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setSelectedExpenseId((p) => (p === slice.id ? null : slice.id))}
                              className={cn(
                                "flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 text-sm transition-colors",
                                active ? "bg-muted font-semibold text-foreground" : "text-foreground hover:bg-muted/60",
                                FOCUS_RING
                              )}
                            >
                              <span className="flex min-w-0 items-center gap-2.5">
                                <span className={cn("h-3 w-3 shrink-0 rounded-full", getExpenseSwatchClass(slice.tone))} aria-hidden="true" />
                                <span className="truncate">{slice.label}</span>
                              </span>
                              <span className="shrink-0 font-semibold tabular-nums text-foreground">{slice.percent}%</span>
                            </button>
                          );
                        })}
                      </div>
                    </section>
                  </div>

                  <section aria-label="Recent transaction history" className={cn(CARD_CLASS, "flex flex-col justify-between gap-4 p-5")}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-bold tracking-tight text-foreground">Transaction history</h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative inline-flex items-center">
                          <select
                            aria-label="Filter recent transactions"
                            value={historyFilter}
                            onChange={(e) => setHistoryFilter(e.target.value as "All" | FinanceTransactionStatus)}
                            className={SELECT_INPUT}
                          >
                            <option value="All">All</option>
                            <option value="Successful">Successful</option>
                            <option value="Failed">Failed</option>
                            <option value="Pending">Pending</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-2.5 h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                        </div>
                        <button type="button" onClick={() => navigateTo("transactions")} className={cn(BTN_OUTLINE, "px-3")}>
                          <span>View all</span>
                          <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <TransactionRowList
                      items={dashboardTransactions}
                      currencyCode={currencyCode}
                      expandedTxId={expandedTxId}
                      onToggleExpand={(id) => setExpandedTxId((p) => (p === id ? null : id))}
                      onRetryTransaction={handleRetryTransaction}
                    />
                  </section>
                </div>

                <div className="flex min-w-0 flex-col gap-5 xl:col-span-4">
                  <section aria-label="Quick transfer" className="flex flex-col gap-5 rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-bold tracking-tight">Quick transfer</h3>
                        <p className="text-sm text-primary-foreground/80">Instant payout to saved recipients</p>
                      </div>
                      <span className="rounded-full bg-primary-foreground/15 px-3 py-1 text-sm font-semibold tabular-nums text-primary-foreground">
                        {formatMoney(balance, currencyCode)}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2">
                      <div className="flex flex-wrap items-center gap-3">
                        {recipientList.slice(0, 4).map((rec) => {
                          const active = rec.id === selectedRecipientId;
                          return (
                            <button
                              key={rec.id}
                              type="button"
                              aria-label={`Select recipient ${rec.name}`}
                              aria-pressed={active}
                              onClick={() => handleSelectRecipient(rec)}
                              className={cn(
                                "relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-primary-foreground/15 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-foreground/25",
                                active && "bg-primary-foreground text-primary ring-2 ring-primary-foreground ring-offset-2 ring-offset-primary",
                                FOCUS_RING_INVERSE
                              )}
                            >
                              <span>{rec.initials}</span>
                              {active && (
                                <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-primary-foreground">
                                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {selectedRecipient && (
                        <p className="text-sm text-primary-foreground/85">
                          To: <span className="font-semibold text-primary-foreground">{selectedRecipient.name}</span> ({selectedRecipient.role})
                        </p>
                      )}
                    </div>

                    <form onSubmit={handleSendQuickTransfer} className="flex flex-col gap-3">
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="quick-transfer-amount" className="text-sm font-medium text-primary-foreground/85">Amount</label>
                        <div className="relative">
                          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-primary-foreground/80">
                            {currencyCode === "EUR" ? "EUR" : currencyCode === "GBP" ? "GBP" : "$"}
                          </span>
                          <input
                            id="quick-transfer-amount"
                            type="number"
                            min="1"
                            step="0.01"
                            value={transferAmount}
                            onChange={(e) => {
                              setTransferAmount(e.target.value);
                              setTransferFeedback(null);
                            }}
                            className={cn(
                              "min-h-11 w-full rounded-xl border border-primary-foreground/25 bg-primary-foreground/10 pl-12 pr-3.5 text-sm font-semibold tabular-nums text-primary-foreground placeholder:text-primary-foreground/60",
                              FOCUS_RING_INVERSE
                            )}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="quick-transfer-destination" className="text-sm font-medium text-primary-foreground/85">Destination</label>
                        <input
                          id="quick-transfer-destination"
                          type="text"
                          value={transferDestination}
                          onChange={(e) => {
                            setTransferDestination(e.target.value);
                            setTransferFeedback(null);
                          }}
                          className={cn(
                            "min-h-11 w-full rounded-xl border border-primary-foreground/25 bg-primary-foreground/10 px-3.5 text-sm font-medium tabular-nums text-primary-foreground placeholder:text-primary-foreground/60",
                            FOCUS_RING_INVERSE
                          )}
                        />
                      </div>

                      {transferFeedback && (
                        <p
                          role="status"
                          className={cn(
                            "rounded-xl px-3 py-2 text-sm font-medium",
                            transferFeedback.kind === "error"
                              ? "bg-destructive text-destructive-foreground"
                              : "bg-primary-foreground/15 text-primary-foreground"
                          )}
                        >
                          {transferFeedback.text}
                        </p>
                      )}

                      <button
                        type="submit"
                        data-slot="quick-transfer-send"
                        className={cn(
                          "mt-1 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary-foreground px-4 text-sm font-bold tracking-wide text-primary transition-colors hover:bg-primary-foreground/90",
                          FOCUS_RING_INVERSE
                        )}
                      >
                        <Send className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                        <span>SEND</span>
                      </button>
                    </form>
                  </section>

                  <section aria-label="Spent this month" className={cn(CARD_CLASS, "flex flex-col gap-4 p-5")}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Spent this month</p>
                        <p className="mt-0.5 text-2xl font-bold tabular-nums tracking-tight text-foreground">
                          {formatMoney(activeSpentDatum?.amount ?? 20698, currencyCode)}
                        </p>
                      </div>
                      <div role="tablist" aria-label="Spending period" className="inline-flex rounded-xl border border-border bg-muted p-1">
                        {(["day", "month", "year"] as FinancePeriod[]).map((period) => {
                          const active = spentPeriod === period;
                          return (
                            <button
                              key={period}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setSpentPeriod(period)}
                              className={cn(
                                "relative inline-flex min-h-11 items-center rounded-lg px-2.5 text-sm font-medium capitalize transition-colors",
                                active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                                FOCUS_RING
                              )}
                            >
                              {active && (
                                <motion.span
                                  layoutId="finance-spent-period"
                                  className="absolute inset-0 rounded-lg bg-card shadow-sm"
                                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                                />
                              )}
                              <span className="relative z-10">{period}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <svg viewBox="0 0 320 112" className="h-28 w-full overflow-visible text-primary" role="img" aria-label="Spending trend across January to May">
                        <defs>
                          <linearGradient id={spentAreaGradId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="currentColor" stopOpacity={0.22} />
                            <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <path d={spentAreaPath} fill={`url(#${spentAreaGradId})`} />
                        <line x1={activeSpentPoint[0]} y1={activeSpentPoint[1]} x2={activeSpentPoint[0]} y2={112} stroke="currentColor" strokeOpacity={0.25} strokeDasharray="4 4" strokeWidth={1.5} />
                        <motion.path
                          d={spentCurvePath}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2.5}
                          strokeLinecap="round"
                          pathLength={1}
                          strokeDasharray="1"
                          initial={animateCharts ? { strokeDashoffset: 1 } : false}
                          animate={{ strokeDashoffset: 0 }}
                          transition={{ duration: animateCharts ? 0.5 : 0, ease: "easeOut" }}
                        />
                        <circle cx={activeSpentPoint[0]} cy={activeSpentPoint[1]} r={9} fill="currentColor" fillOpacity={0.18} />
                        <circle cx={activeSpentPoint[0]} cy={activeSpentPoint[1]} r={4.5} fill="currentColor" />
                      </svg>

                      <div className="grid grid-cols-5 gap-1">
                        {spentSeries.map((pt) => {
                          const active = pt.id === activeSpentMonthId;
                          return (
                            <button
                              key={pt.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setActiveSpentMonthId(pt.id)}
                              className={cn(
                                "inline-flex min-h-11 items-center justify-center rounded-xl text-sm font-medium transition-colors",
                                active ? "bg-primary font-semibold text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                FOCUS_RING
                              )}
                            >
                              {pt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground">Plan for April</p>
                        <p className="text-sm text-muted-foreground">Completed</p>
                      </div>
                      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                        <svg viewBox="0 0 64 64" className="h-14 w-14 -rotate-90" role="img" aria-label="70 percent plan completion">
                          <circle cx="32" cy="32" r="25" fill="none" stroke="currentColor" strokeWidth={6} className="text-muted-foreground/25" />
                          <circle
                            cx="32"
                            cy="32"
                            r="25"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth={6}
                            strokeLinecap="round"
                            strokeDasharray={2 * Math.PI * 25}
                            strokeDashoffset={2 * Math.PI * 25 * (1 - 0.7)}
                            className="text-primary"
                          />
                        </svg>
                        <span className="absolute text-sm font-bold tabular-nums text-foreground">70%</span>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            )}

            {currentRoute === "wallet" && (
              <WalletRouteView
                cards={cardList}
                balance={balance}
                currencyCode={currencyCode}
                onIssueCard={(card) => {
                  setCardList((p) => [card, ...p]);
                  setGlobalNotice(`Issued ${card.label} ending in ${card.last4}.`);
                }}
                onToggleFreeze={(cardId) =>
                  setCardList((p) => p.map((c) => (c.id === cardId ? { ...c, frozen: !c.frozen } : c)))
                }
                onUpdateLimit={(cardId, nextLimit) =>
                  setCardList((p) => p.map((c) => (c.id === cardId ? { ...c, limit: nextLimit } : c)))
                }
                onTopUp={(cardId, amount) => {
                  const target = cardList.find((c) => c.id === cardId) ?? cardList[0];
                  if (!target) return;
                  setCardList((p) => p.map((c) => (c.id === target.id ? { ...c, balance: c.balance + amount } : c)));
                  setBalance((p) => p + amount);
                  setTxList((p) => [
                    {
                      id: `tx-dep-${Date.now()}`,
                      recipient: `${target.label} Top-up`,
                      initials: "TP",
                      amount,
                      time: "Just now",
                      date: "Today",
                      status: "Successful",
                      category: "Deposit",
                      reference: `DEP-${Math.floor(100000 + Math.random() * 899999)}`,
                      account: `ACCT ${target.last4}`,
                    },
                    ...p,
                  ]);
                  setGlobalNotice(`Deposited ${formatMoney(amount, currencyCode)} to ${target.label}.`);
                }}
              />
            )}

            {currentRoute === "transactions" && (
              <div className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className={cn(CARD_CLASS, "p-5")}>
                    <p className="text-sm text-muted-foreground">Total ledger volume</p>
                    <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
                      {formatMoney(txList.reduce((acc, tx) => acc + tx.amount, 0), currencyCode)}
                    </p>
                  </div>
                  <div className={cn(CARD_CLASS, "p-5")}>
                    <p className="text-sm text-muted-foreground">Successful settlements</p>
                    <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
                      {txList.filter((tx) => tx.status === "Successful").length}
                    </p>
                  </div>
                  <div className={cn(CARD_CLASS, "p-5")}>
                    <p className="text-sm text-muted-foreground">Failed or pending</p>
                    <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
                      {txList.filter((tx) => tx.status !== "Successful").length}
                    </p>
                  </div>
                </div>

                <section className={cn(CARD_CLASS, "flex flex-col gap-4 p-5")}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="relative min-w-0 flex-1">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                      <input
                        type="search"
                        value={txSearch}
                        onChange={(e) => setTxSearch(e.target.value)}
                        placeholder="Filter by recipient, reference, or category..."
                        aria-label="Search transaction ledger"
                        className={cn(FIELD_INPUT, "pl-9")}
                      />
                    </div>
                    <select
                      aria-label="Filter by category"
                      value={txCategoryFilter}
                      onChange={(e) => setTxCategoryFilter(e.target.value)}
                      className={cn(FIELD_INPUT, "w-auto px-3 font-medium")}
                    >
                      {txCategories.map((cat) => (
                        <option key={cat} value={cat}>{cat === "All" ? "All categories" : cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(["All", "Successful", "Failed", "Pending"] as ("All" | FinanceTransactionStatus)[]).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setTxStatusFilter(status)}
                        className={cn(
                          "inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium transition-colors",
                          txStatusFilter === status ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground",
                          FOCUS_RING
                        )}
                      >
                        {status}
                      </button>
                    ))}
                  </div>

                  <TransactionRowList
                    items={filteredLedger}
                    currencyCode={currencyCode}
                    expandedTxId={expandedTxId}
                    onToggleExpand={(id) => setExpandedTxId((p) => (p === id ? null : id))}
                    onRetryTransaction={handleRetryTransaction}
                    showDateAndRef
                  />
                </section>
              </div>
            )}

            {currentRoute === "statistics" && (
              <div className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold tracking-tight text-foreground">Cashflow performance</h3>
                    <p className="text-sm text-muted-foreground">Inflow vs outflow breakdown by reporting window</p>
                  </div>
                  <div role="tablist" aria-label="Statistics reporting period" className="inline-flex rounded-xl border border-border bg-card p-1">
                    {(["7D", "30D", "90D", "12M"] as StatsRangeId[]).map((range) => {
                      const active = statsRange === range;
                      return (
                        <button
                          key={range}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setStatsRange(range);
                            setActiveStatsBarId(STATISTICS_DATASETS[range].bars[0].id);
                          }}
                          className={cn(
                            "relative inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors",
                            active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                            FOCUS_RING
                          )}
                        >
                          {active && (
                            <motion.span layoutId="finance-stats-period" className="absolute inset-0 rounded-lg bg-primary" transition={{ type: "spring", stiffness: 420, damping: 32 }} />
                          )}
                          <span className="relative z-10">{range}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    { id: "net", label: "Net cashflow", value: formatMoney(activeStatsDataset.inflow - activeStatsDataset.outflow, currencyCode, 0), up: true },
                    { id: "inflow", label: "Total inflow", value: formatMoney(activeStatsDataset.inflow, currencyCode, 0), up: true },
                    { id: "outflow", label: "Total outflow", value: formatMoney(activeStatsDataset.outflow, currencyCode, 0), up: false },
                    { id: "rate", label: "Savings rate", value: activeStatsDataset.savingsRate, up: true },
                  ].map((stat) => (
                    <div key={stat.id} className={cn(CARD_CLASS, "p-5")}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm text-muted-foreground">{stat.label}</span>
                        {stat.up ? (
                          <ArrowUpRight className="h-4 w-4 text-primary" strokeWidth={2} aria-hidden="true" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4 text-muted-foreground" strokeWidth={2} aria-hidden="true" />
                        )}
                      </div>
                      <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">{stat.value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <section className={cn(CARD_CLASS, "flex flex-col gap-4 p-5 lg:col-span-7")}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-bold tracking-tight text-foreground">Income vs expense</h3>
                        <p className="text-sm text-muted-foreground">
                          {activeStatsBar.label}: Income {formatMoney(activeStatsBar.income, currencyCode, 0)} vs Expense{" "}
                          {formatMoney(activeStatsBar.expense, currencyCode, 0)}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="inline-flex items-center gap-2 text-foreground">
                          <span className="h-3 w-3 rounded-full bg-primary" />Income
                        </span>
                        <span className="inline-flex items-center gap-2 text-muted-foreground">
                          <span className="h-3 w-3 rounded-full bg-muted-foreground/45" />Expense
                        </span>
                      </div>
                    </div>

                    <div className="flex h-56 items-end gap-3 pt-4">
                      {activeStatsDataset.bars.map((bar) => {
                        const incomeH = Math.max(12, Math.round((bar.income / activeStatsMax) * 100));
                        const expenseH = Math.max(12, Math.round((bar.expense / activeStatsMax) * 100));
                        const selected = bar.id === activeStatsBar.id;
                        return (
                          <button
                            key={bar.id}
                            type="button"
                            onClick={() => setActiveStatsBarId(bar.id)}
                            className={cn(
                              "flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2 rounded-xl p-1.5 transition-colors",
                              selected ? "bg-muted/60" : "hover:bg-muted/30",
                              FOCUS_RING
                            )}
                          >
                            <div className="flex h-44 w-full items-end justify-center gap-1.5">
                              <span className="w-4 rounded-t-lg bg-primary" style={{ height: `${incomeH}%` }} />
                              <span className="w-4 rounded-t-lg bg-muted-foreground/45" style={{ height: `${expenseH}%` }} />
                            </div>
                            <span className="text-sm font-medium text-foreground">{bar.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section className={cn(CARD_CLASS, "flex flex-col gap-4 p-5 lg:col-span-5")}>
                    <h3 className="text-lg font-bold tracking-tight text-foreground">Category allocations</h3>
                    <div className="flex flex-col gap-4">
                      {activeStatsDataset.categories.map((cat) => {
                        const pct = Math.min(100, Math.round((cat.spent / cat.budget) * 100));
                        return (
                          <div key={cat.id} className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between gap-2 text-sm">
                              <span className="font-medium text-foreground">{cat.label}</span>
                              <span className="tabular-nums text-muted-foreground">
                                {formatMoney(cat.spent, currencyCode, 0)} / {formatMoney(cat.budget, currencyCode, 0)}
                              </span>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                              <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                </div>
              </div>
            )}

            {currentRoute === "analytics" && (
              <div className="flex flex-col gap-5">
                <section className={cn(CARD_CLASS, "flex flex-col gap-4 p-5")}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold tracking-tight text-foreground">Projected vs actual cashflow</h3>
                      <p className="text-sm text-muted-foreground">
                        {activeCashflowDatum.label}: Actual {formatMoney(activeCashflowDatum.actual, currencyCode, 0)} vs Projected{" "}
                        {formatMoney(activeCashflowDatum.projected, currencyCode, 0)}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="inline-flex items-center gap-2 font-medium text-foreground">
                        <span className="h-0.5 w-4 bg-primary" />Actual
                      </span>
                      <span className="inline-flex items-center gap-2 text-muted-foreground">
                        <span className="h-0.5 w-4 border-t-2 border-dashed border-muted-foreground" />Projected
                      </span>
                    </div>
                  </div>

                  <svg viewBox="0 0 560 200" className="h-52 w-full overflow-visible text-primary" role="img" aria-label="Projected versus actual cashflow chart">
                    <defs>
                      <linearGradient id={analyticsGradId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="currentColor" stopOpacity={0.18} />
                        <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <path d={analyticsGeometry.areaPath} fill={`url(#${analyticsGradId})`} />
                    <path d={analyticsGeometry.projectedPath} fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="6 5" className="text-muted-foreground" />
                    <path d={analyticsGeometry.actualPath} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
                    {analyticsGeometry.actualPts.map((pt, idx) => {
                      const datum = ANALYTICS_CASHFLOW_POINTS[idx];
                      return (
                        <circle
                          key={datum.id}
                          cx={pt[0]}
                          cy={pt[1]}
                          r={datum.id === activeCashflowId ? 6 : 4}
                          fill="currentColor"
                          className="cursor-pointer"
                          onClick={() => setActiveCashflowId(datum.id)}
                        />
                      );
                    })}
                  </svg>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {ANALYTICS_CASHFLOW_POINTS.map((pt) => {
                      const active = pt.id === activeCashflowId;
                      return (
                        <button
                          key={pt.id}
                          type="button"
                          onClick={() => setActiveCashflowId(pt.id)}
                          className={cn(
                            "inline-flex min-h-11 items-center justify-center rounded-xl text-sm font-medium transition-colors",
                            active ? "bg-primary font-semibold text-primary-foreground" : "bg-muted/60 text-muted-foreground hover:text-foreground",
                            FOCUS_RING
                          )}
                        >
                          {pt.label}
                        </button>
                      );
                    })}
                  </div>
                </section>

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <section className={cn(CARD_CLASS, "flex flex-col gap-4 p-5 lg:col-span-6")}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-bold tracking-tight text-foreground">Weekly spending velocity</h3>
                      <span className="text-sm font-semibold tabular-nums text-foreground">
                        {activeVelocityDatum.label}: {formatMoney(activeVelocityDatum.amount, currencyCode)}
                      </span>
                    </div>
                    <div className="flex h-48 items-end gap-2">
                      {WEEKLY_VELOCITY_POINTS.map((day) => {
                        const active = day.id === activeVelocityId;
                        return (
                          <button
                            key={day.id}
                            type="button"
                            onClick={() => setActiveVelocityId(day.id)}
                            className={cn("flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2 rounded-xl p-1", FOCUS_RING)}
                          >
                            <div className="flex h-36 w-full items-end justify-center">
                              <span
                                className={cn("w-full max-w-8 rounded-t-xl transition-colors", active ? "bg-primary" : "bg-muted")}
                                style={{ height: `${day.percent}%` }}
                              />
                            </div>
                            <span className={cn("text-sm", active ? "font-semibold text-foreground" : "text-muted-foreground")}>{day.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section className={cn(CARD_CLASS, "flex flex-col gap-4 p-5 lg:col-span-6")}>
                    <h3 className="text-lg font-bold tracking-tight text-foreground">Top payees and threshold alerts</h3>
                    <div className="flex flex-col gap-2">
                      {topPayees.map((payee) => (
                        <div key={payee.name} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-sm">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary font-semibold text-secondary-foreground">
                              {payee.initials}
                            </span>
                            <span className="truncate font-medium text-foreground">{payee.name} ({payee.count})</span>
                          </div>
                          <span className="shrink-0 font-bold tabular-nums text-foreground">{formatMoney(payee.total, currencyCode)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col gap-2 pt-1">
                      <ToggleSwitch
                        id="alert-large-transfer"
                        label="Large transfer alert"
                        description="Flag payouts above $5,000"
                        checked={budgetAlerts.largeTransfer}
                        onChange={(next) => setBudgetAlerts((p) => ({ ...p, largeTransfer: next }))}
                      />
                      <ToggleSwitch
                        id="alert-weekly-cap"
                        label="Weekly burn cap warning"
                        description="Notify when spending exceeds 80% of target"
                        checked={budgetAlerts.weeklyCap}
                        onChange={(next) => setBudgetAlerts((p) => ({ ...p, weeklyCap: next }))}
                      />
                    </div>
                  </section>
                </div>
              </div>
            )}

            {currentRoute === "support" && (
              <SupportRouteView
                tickets={ticketList}
                onCreateTicket={(ticket) => {
                  setTicketList((p) => [ticket, ...p]);
                  setGlobalNotice("Support ticket submitted.");
                }}
                onToggleTicketStatus={(id) =>
                  setTicketList((p) =>
                    p.map((t) => (t.id === id ? { ...t, status: t.status === "Open" ? "Resolved" : "Open", updatedAt: "Just now" } : t))
                  )
                }
              />
            )}

            {currentRoute === "settings" && (
              <SettingsRouteView
                userProfile={userProfile}
                currencyCode={currencyCode}
                onUpdateProfile={setUserProfile}
                onOpenUpgrade={() => setUpgradeModalOpen(true)}
                onSetCurrency={setCurrencyCode}
                onNotify={setGlobalNotice}
              />
            )}
          </main>
        </div>

        <AnimatePresence>
          {upgradeModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 backdrop-blur-sm"
              onClick={() => setUpgradeModalOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.16 }}
                role="dialog"
                aria-modal="true"
                aria-labelledby="upgrade-dialog-title"
                onClick={(e) => e.stopPropagation()}
                className={cn(CARD_CLASS, "flex max-h-screen w-full max-w-2xl flex-col gap-5 overflow-y-auto p-6 shadow-xl")}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 id="upgrade-dialog-title" className="text-xl font-bold tracking-tight text-foreground">Upgrade workspace plan</h3>
                    <p className="text-sm text-muted-foreground">Active tier: {userProfile.planName}</p>
                  </div>
                  <button type="button" aria-label="Close upgrade dialog" onClick={() => setUpgradeModalOpen(false)} className={ICON_BTN}>
                    <X className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  {PLAN_OPTIONS.map((plan) => {
                    const selected = selectedPlanId === plan.id;
                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={cn(
                          "flex min-h-11 flex-col justify-between gap-3 rounded-2xl border p-4 text-left transition-colors",
                          selected ? "border-primary bg-primary/10" : "border-border bg-background hover:bg-muted/60",
                          FOCUS_RING
                        )}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-base font-bold text-foreground">{plan.name}</span>
                            <span className="text-sm font-bold text-primary">{plan.price}</span>
                          </div>
                          <p className="mt-1.5 text-sm leading-normal text-muted-foreground">{plan.summary}</p>
                        </div>
                        <ul className="flex flex-col gap-1 text-sm text-foreground">
                          {plan.perks.map((perk) => (
                            <li key={perk} className="flex items-center gap-1.5">
                              <Check className="h-4 w-4 shrink-0 text-primary" strokeWidth={2} aria-hidden="true" />
                              <span>{perk}</span>
                            </li>
                          ))}
                        </ul>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                  <button type="button" onClick={() => setUpgradeModalOpen(false)} className={BTN_OUTLINE}>Cancel</button>
                  <button type="button" data-slot="confirm-plan-upgrade" onClick={handleConfirmUpgrade} className={cn(BTN_PRIMARY, "px-5")}>
                    Confirm plan
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default FinanceDashboardWorkspace;
