"use client";

import { useId, useMemo, useState, type CSSProperties } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  CircleDollarSign,
  Download,
  LayoutDashboard,
  Menu,
  MousePointer2,
  ShoppingBag,
  Target,
  Wallet,
  X,
} from "lucide-react";
const dashboardStyles = `.gd-root {
  --gd-accent: #426b9a;
  --gd-canvas: #e8f0f8;
  --gd-ink: #173455;
  --gd-muted: #526b88;
  --gd-line: color-mix(in srgb, var(--gd-accent) 16%, white);
  --gd-soft: color-mix(in srgb, var(--gd-accent) 10%, white);
  --gd-surface: color-mix(in srgb, var(--gd-accent) 4%, white);
  --gd-subtle: color-mix(in srgb, var(--gd-accent) 8%, white);
  --gd-light: color-mix(in srgb, var(--gd-accent) 60%, white);
  --gd-featured-start: color-mix(in srgb, var(--gd-accent) 12%, #ffffffcc);
  --gd-featured-end: color-mix(in srgb, var(--gd-accent) 22%, #ffffffaa);
  container: glacier / inline-size;
  width: 100%;
  min-width: 0;
  color: var(--gd-ink);
  background: radial-gradient(ellipse at 76% 0%, var(--gd-light) 0%, transparent 37%), radial-gradient(ellipse at 14% 45%, var(--gd-subtle) 0%, transparent 55%), linear-gradient(125deg, var(--gd-surface), var(--gd-canvas) 65%, var(--gd-surface));
  font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 14px;
  line-height: 1.5;
  text-align: left;
  isolation: isolate;
}
.gd-root[data-palette="glacier"] {
  --gd-surface: #f5f9fd;
  --gd-subtle: #eaf2fa;
  --gd-light: #8ca9c9;
  --gd-soft: #dfebf7;
  --gd-line: #d6e3ef;
  --gd-featured-start: #e4effbcc;
  --gd-featured-end: #c8dff1aa;
}
.gd-root *, .gd-root *::before, .gd-root *::after { box-sizing: border-box; }
.gd-root :is(h1,h2,p) { margin: 0; }
.gd-root button, .gd-root select { font: inherit; color: inherit; }
.gd-root button, .gd-root a, .gd-root select { -webkit-tap-highlight-color: transparent; }
.gd-root button, .gd-root select { cursor: pointer; }
.gd-root button:disabled { cursor: default; }
.gd-root a { color: inherit; text-decoration: none; }
.gd-root :is(button,a,select):focus-visible { outline: 3px solid var(--gd-ink); outline-offset: 4px; }
.gd-root svg { flex-shrink: 0; }
.gd-root [id] { scroll-margin-top: 24px; }
.gd-shell { display: grid; grid-template-columns: 210px minmax(0, 1fr); min-height: 100vh; }
.gd-sidebar { background: linear-gradient(160deg, #ffffffba, color-mix(in srgb, var(--gd-canvas) 65%, transparent)); border-right: 1px solid #ffffffd0; padding: 35px 19px 22px; display: flex; flex-direction: column; gap: 44px; }
.gd-brand { display: flex; align-items: center; gap: 11px; padding-left: 9px; font-size: 25px; font-weight: 650; letter-spacing: -1.2px; }
.gd-brand-dot { font-size: 10px; align-self: flex-start; padding-top: 4px; margin-left: -5px; }
.gd-logo { height: 34px; width: 34px; border-radius: 11px; display: grid; place-items: center; background: linear-gradient(135deg, white, color-mix(in srgb, var(--gd-accent) 38%, white)); border: 1px solid white; box-shadow: inset 0 0 0 3px #ffffff70, 0 3px 8px #20344a1a; }
.gd-logo span { width: 17px; height: 17px; border: 4px solid color-mix(in srgb,var(--gd-accent) 70%, #20344a); border-right-width: 7px; border-radius: 50%; transform: rotate(-35deg); }
.gd-eyebrow { display: block; font-size: 10px; font-weight: 700; letter-spacing: 1.6px; color: var(--gd-muted); }
.gd-nav-label { margin: 0 12px 15px; font-size: 9px; }
.gd-navigation { display: grid; gap: 6px; }
.gd-navigation a { display: flex; align-items: center; gap: 12px; padding: 13px 13px; border: 1px solid transparent; border-radius: 12px; color: var(--gd-muted); font-weight: 550; font-size: 13px; }
.gd-navigation a:hover { background: #ffffff8a; }
.gd-navigation a.gd-nav-active { background: linear-gradient(115deg,var(--gd-soft),#ffffff70); border-color: #fff; color: var(--gd-ink); box-shadow: 0 3px 9px #20344a04; }
.gd-nav-dot { height: 5px; width: 5px; background: var(--gd-accent); border-radius: 50%; margin-left: auto; }
.gd-sidebar-bottom { margin-top: auto; padding: 26px 9px 0; position: sticky; bottom: 22px; }
.gd-demo-badge { display: flex; gap: 7px; align-items: center; font-size: 11px; color: var(--gd-muted); }
.gd-demo-badge > span { width: 6px; height: 6px; border-radius: 50%; background: var(--gd-accent); }
.gd-sidebar-bottom > p { font-size: 18px; letter-spacing: -.4px; margin: 14px 0 28px; line-height: 1.5; }
.gd-workspace { border-top: 1px solid var(--gd-line); padding-top: 22px; display: flex; align-items: center; gap: 10px; }
.gd-avatar { display: grid; place-items: center; width: 33px; height: 33px; border: 1px solid white; border-radius: 50%; background: var(--gd-soft); }
.gd-workspace strong { font-size: 12px; display: block; }
.gd-workspace div > span { font-size: 10px; color: var(--gd-muted); }
.gd-main { min-width: 0; }
.gd-topbar { min-height: 75px; border-bottom: 1px solid #ffffff90; display: flex; align-items: center; justify-content: space-between; padding: 16px 36px; font-size: 12px; color: var(--gd-muted); background: color-mix(in srgb, var(--gd-surface) 70%, transparent); }
.gd-topbar strong { font-weight: 550; color: var(--gd-ink); }
.gd-slash { margin: 0 13px; opacity: .5; }
.gd-demo-label { border: 1px solid #ffffffa0; border-radius: 100px; padding: 5px 11px; background: #ffffff50; font-size: 10px; }
.gd-content { padding: 33px 36px 20px; max-width: 1500px; margin: 0 auto; }
.gd-heading { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 27px; }
.gd-heading h1 { font-size: 38px; letter-spacing: -1.6px; font-weight: 600; margin: 6px 0 7px; line-height: 1.15; }
.gd-heading h1 > span { color: var(--gd-accent); }
.gd-heading p { color: var(--gd-muted); font-size: 12px; }
.gd-button { display: inline-flex; align-items: center; justify-content: center; gap: 9px; border: 1px solid #ffffffee; background: #ffffff9a; border-radius: 11px; padding: 10px 14px; font-size: 12px !important; font-weight: 600 !important; white-space: nowrap; box-shadow: 0 3px 10px #20344a05; min-height: 42px; }
.gd-button:hover { background: white; }
.gd-toolbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; gap: 12px; }
.gd-period { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 550; }
.gd-select { position: relative; display: inline-flex; }
.gd-select select { appearance: none; border: 1px solid #ffffffee; border-radius: 10px; padding: 10px 34px 10px 12px; background: #ffffff85; font-size: 11px; min-height: 40px; }
.gd-select svg { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); pointer-events: none; }
.gd-card { background: linear-gradient(135deg, #ffffffd9, color-mix(in srgb, var(--gd-surface) 75%, transparent)); border: 1px solid #ffffffef; border-radius: 20px; box-shadow: 0 8px 30px #315a8510, inset 0 1px 0 white; }
.gd-metrics { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 15px; margin-bottom: 20px; }
.gd-metric { padding: 19px 21px; position: relative; overflow: hidden; }
.gd-metric.gd-featured { background: linear-gradient(125deg,var(--gd-featured-start),var(--gd-featured-end)); }
.gd-metric-label { display: flex; gap: 8px; align-items: center; justify-content: space-between; font-size: 12px; font-weight: 550; }
.gd-metric-icon { height: 34px; width: 34px; border-radius: 11px; display: inline-grid; place-items: center; background: #ffffff85; border: 1px solid #fff; color: color-mix(in srgb,var(--gd-accent) 70%, #20344a); flex-shrink: 0; }
.gd-metric-value { display: block; font-size: clamp(25px,2.8cqw,37px); letter-spacing: -1.2px; font-weight: 600; font-variant-numeric: tabular-nums; line-height: 1.25; margin: 12px 0 8px; }
.gd-metric-foot { display: block; color: var(--gd-muted); font-size: 10px; position: relative; z-index: 1; }
.gd-sparkline { position: absolute; width: 66px; height: 26px; right: 21px; top: 73px; color: var(--gd-accent); opacity: .45; }
.gd-budget { padding: 21px 24px 16px; margin-bottom: 20px; }
.gd-budget-heading { display: flex; align-items: center; gap: 12px; }
.gd-root h2 { font-size: 15px; font-weight: 600; letter-spacing: -.3px; }
.gd-budget-heading p { font-size: 11px; color: var(--gd-muted); margin-top: 3px; }
.gd-pill { background: var(--gd-soft); border: 1px solid white; border-radius: 50px; padding: 5px 10px; font-size: 10px; font-weight: 650; margin-left: auto; }
.gd-budget-track { margin: 17px 0 10px; height: 7px; background: var(--gd-soft); border-radius: 20px; overflow: hidden; }
.gd-budget-track > span { height: 100%; display: block; border-radius: inherit; background: linear-gradient(90deg,color-mix(in srgb,var(--gd-accent) 45%, white),var(--gd-accent)); }
.gd-budget-footer { display: flex; justify-content: space-between; font-size: 10px; color: var(--gd-muted); }
.gd-budget-footer strong { font-weight: 550; color: var(--gd-ink); }
.gd-two-column { display: grid; grid-template-columns: minmax(0,1.75fr) minmax(0,1fr); gap: 20px; margin-bottom: 20px; }
.gd-chart-card, .gd-channel-card { padding: 24px; min-width: 0; }
.gd-card-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 15px; }
.gd-card-heading h2 { margin-top: 5px; }
.gd-card-heading > svg { color: var(--gd-muted); }
.gd-chart-summary { display: flex; align-items: baseline; gap: 10px; margin-top: 21px; }
.gd-chart-summary strong { font-size: 27px; letter-spacing: -.7px; font-weight: 600; }
.gd-chart-summary > span { font-size: 10px; color: var(--gd-muted); }
.gd-legend { display: flex; gap: 16px; margin: 9px 0 12px; font-size: 10px; color: var(--gd-muted); }
.gd-legend span { display: flex; gap: 6px; align-items: center; }
.gd-legend i { background: var(--gd-accent); height: 7px; width: 7px; border-radius: 2px; }
.gd-legend span:nth-child(2) i { background: color-mix(in srgb,var(--gd-accent) 25%, white); border: 1px solid color-mix(in srgb,var(--gd-accent) 45%, white); }
.gd-chart { width: 100%; height: auto; display: block; overflow: visible; }
.gd-chart text { font-size: 12px; fill: var(--gd-muted); }
.gd-grid-line { stroke: var(--gd-line); stroke-dasharray: 3 4; }
.gd-bar-revenue { fill: var(--gd-accent); opacity: .82; }
.gd-bar-spend { fill: color-mix(in srgb,var(--gd-accent) 25%,white); stroke: color-mix(in srgb,var(--gd-accent) 45%,white); stroke-width: .5; }
.gd-chart-caption { text-align: center; color: var(--gd-muted); font-size: 10px; margin-top: 5px !important; }
.gd-card-description { font-size: 11px; color: var(--gd-muted); margin-top: 8px !important; }
.gd-channel-stack { display: grid; gap: 17px; margin: 24px 0 20px; }
.gd-channel > div:first-child { display: flex; justify-content: space-between; gap: 8px; font-size: 11px; }
.gd-channel > div > span { display: flex; align-items: center; gap: 7px; }
.gd-channel i { width: 7px; height: 7px; border-radius: 50%; background: var(--gd-accent); }
.gd-channel strong { font-weight: 600; }
.gd-channel-track { background: var(--gd-soft); height: 4px; border-radius: 10px; margin-top: 8px; overflow: hidden; }
.gd-channel-track > span { display: block; background: var(--gd-accent); height: 100%; border-radius: inherit; }
.gd-channel small { display: block; font-size: 9px; color: var(--gd-muted); margin-top: 4px; }
.gd-channel-total { display: flex; justify-content: space-between; font-size: 11px; border-top: 1px solid var(--gd-line); padding-top: 13px; }
.gd-calendar-card { padding: 24px; }
.gd-calendar-heading { align-items: center; margin-bottom: 23px; }
.gd-segmented { display: flex; padding: 3px; gap: 3px; background: var(--gd-soft); border: 1px solid white; border-radius: 10px; }
.gd-segmented button { border: 1px solid transparent; border-radius: 7px; background: transparent; font-size: 10px; padding: 8px 12px; min-height: 35px; }
.gd-segmented button[aria-pressed="true"] { background: #ffffffed; border-color: white; font-weight: 650; box-shadow: 0 2px 5px #20344a0a; }
.gd-calendar-grid, .gd-weekdays { display: grid; grid-template-columns: repeat(7,minmax(0,1fr)); gap: 7px; }
.gd-weekdays { font-size: 10px; color: var(--gd-muted); margin-bottom: 9px; }
.gd-weekdays span { padding-left: 10px; }
.gd-day { min-height: 74px; border: 1px solid #ffffffb0; border-radius: 10px; text-align: left; padding: 9px 10px; background: color-mix(in srgb,var(--gd-accent) var(--gd-heat),#f9fcff); display: flex; flex-direction: column; justify-content: space-between; }
.gd-day > span { font-size: 10px; color: var(--gd-muted); }
.gd-day-compact { display: none; }
.gd-day > strong { font-size: 12px; font-weight: 550; font-variant-numeric: tabular-nums; }
.gd-day:disabled { background: #ffffff50; color: #738296; }
.gd-day:not(:disabled):hover { border-color: var(--gd-accent); }
.gd-day.gd-day-selected { outline: 2px solid var(--gd-ink); outline-offset: 1px; }
.gd-calendar-footer { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-top: 16px; color: var(--gd-muted); font-size: 10px; }
.gd-calendar-footer > span:first-child { display: flex; align-items: center; gap: 12px; }
.gd-heat-key { display: flex; gap: 3px; }
.gd-heat-key i { width: 11px; height: 11px; border-radius: 3px; background: var(--gd-accent); opacity: .15; }
.gd-heat-key i:nth-child(2) { opacity: .23; }.gd-heat-key i:nth-child(3) { opacity: .31; }.gd-heat-key i:nth-child(4) { opacity: .4; }
.gd-day-detail { display: flex; flex-wrap: wrap; align-items: center; gap: 15px; border-top: 1px solid var(--gd-line); padding-top: 18px; margin-top: 18px; font-size: 11px; }
.gd-day-detail > span { color: var(--gd-muted); }.gd-day-detail b { color: var(--gd-ink); margin-left: 4px; }
.gd-day-detail button { margin-left: auto; }
.gd-icon-button { display: inline-grid; place-items: center; width: 36px; height: 36px; border: 1px solid white; border-radius: 9px; background: #ffffff80; }
.gd-footer { display: flex; justify-content: space-between; gap: 16px; font-size: 10px; color: var(--gd-muted); padding: 22px 2px 4px; }
.gd-mobile-menu { display: none; }
.gd-sr-only { position: absolute; height: 1px; width: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@container glacier (max-width: 1100px) {
  .gd-shell { grid-template-columns: 180px minmax(0,1fr); }
  .gd-sidebar { padding-inline: 12px; }
  .gd-content { padding-inline: 24px; }.gd-topbar { padding-inline: 24px; }
  .gd-metric { padding: 17px; }.gd-sparkline { display: none; }
  .gd-two-column { grid-template-columns: minmax(0,1.4fr) minmax(0,1fr); }
  .gd-chart-card,.gd-channel-card { padding: 20px; }
}
@container glacier (max-width: 850px) {
  .gd-shell { display: block; }.gd-sidebar { padding: 16px 24px; display: grid; grid-template-columns: 1fr auto; gap: 0; border-right: 0; border-bottom: 1px solid white; }
  .gd-brand { font-size: 23px; padding: 0; }.gd-mobile-menu { display: inline-grid; }
  .gd-navigation { display: none; grid-column: 1 / -1; padding-top: 20px; }.gd-navigation-open { display: grid; }
  .gd-sidebar-bottom { display: none; }.gd-topbar { min-height: 55px; }
  .gd-heading h1 { font-size: 33px; }.gd-metric-value { font-size: 28px; }
  .gd-two-column { grid-template-columns: 1fr; }.gd-channel-stack { grid-template-columns: 1fr 1fr; gap: 22px 32px; }
  .gd-chart { max-height: 280px; }.gd-content { padding-top: 25px; }
}
@container glacier (max-width: 580px) {
  .gd-sidebar,.gd-topbar { padding-inline: 17px; }.gd-content { padding: 24px 16px 16px; }
  .gd-heading { align-items: flex-start; flex-wrap: wrap; gap: 14px; margin-bottom: 20px; }.gd-heading h1 { font-size: 32px; }
  .gd-heading p { font-size: 11px; }.gd-eyebrow { font-size: 9px; letter-spacing: 1.2px; }
  .gd-heading .gd-button { padding: 8px 11px; min-height: 36px; font-size: 11px !important; }
  .gd-toolbar { align-items: center; }.gd-period { font-size: 10px; gap: 5px; }.gd-select select { font-size: 10px; padding-left: 9px; padding-right: 27px; }
  .gd-metrics { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 10px; margin-bottom: 14px; }.gd-metric { padding: 14px; border-radius: 16px; }
  .gd-metric-label { font-size: 10px; gap: 4px; align-items: flex-start; }.gd-metric-icon { height: 27px; width: 27px; border-radius: 9px; }.gd-metric-icon svg { width: 14px; height: 14px; }
  .gd-metric-value { font-size: 27px; margin: 12px 0 7px; }.gd-metric-foot { font-size: 9px; min-height: 27px; }
  .gd-budget { padding: 17px; margin-bottom: 14px; }.gd-budget-footer { gap: 12px; font-size: 9px; }.gd-root h2 { font-size: 14px; }
  .gd-budget-heading p { font-size: 10px; }.gd-pill { font-size: 9px; padding: 4px 8px; }
  .gd-two-column { gap: 14px; margin-bottom: 14px; }.gd-chart-card,.gd-channel-card,.gd-calendar-card { padding: 17px; border-radius: 16px; }
  .gd-chart-summary strong { font-size: 25px; }.gd-chart-summary > span { font-size: 9px; }.gd-chart text { font-size: 15px; }
  .gd-calendar-heading { align-items: flex-start; flex-direction: column; gap: 14px; }.gd-segmented { width: 100%; }.gd-segmented button { flex: 1; }
  .gd-calendar-grid,.gd-weekdays { gap: 4px; }.gd-weekdays span { padding-left: 4px; font-size: 9px; }
  .gd-day { min-height: 61px; padding: 6px 3px; border-radius: 7px; }.gd-day > strong { font-size: 9px; letter-spacing: -.25px; }.gd-day > span { font-size: 9px; }
  .gd-calendar-footer { font-size: 9px; }.gd-footer { font-size: 9px; flex-direction: column; gap: 4px; padding-top: 18px; }
  .gd-demo-label { font-size: 9px; }.gd-topbar { font-size: 10px; }
}
@container glacier (max-width: 400px) {
  .gd-day-wide { display: none; }
  .gd-day-compact { display: inline; }
  .gd-day > strong { font-size: 8px; letter-spacing: -.3px; }
}
@media (prefers-reduced-motion: no-preference) {
  .gd-root :is(button,a) { transition: background-color 160ms ease, border-color 160ms ease; }
}
`;

export type DashboardDay = {
  day: number;
  revenue: number;
  spend: number;
  orders: number;
  visitors: number;
};
export type GlacierDashboardProps = {
  /** Any CSS color. All decorative tints derive from this value. */
  accentColor?: string;
  backgroundColor?: string;
  brandName?: string;
  currency?: string;
  monthlyBudget?: number;
  /** Supply one month, with unique day numbers and nonnegative amounts. */
  data?: DashboardDay[];
  month?: string;
  className?: string;
};

/** Entirely synthetic demo data. No source account or campaign records. */
export const demoDays: DashboardDay[] = Array.from(
  { length: 28 },
  (_, index) => {
    const orders = 16 + ((index * 7) % 19) + Math.floor(index / 7) * 3;
    return {
      day: index + 1,
      revenue: orders * (72 + (index % 5) * 6),
      spend: 180 + ((index * 41) % 160),
      orders,
      visitors: 430 + ((index * 53) % 340),
    };
  },
);

const total = (rows: DashboardDay[], key: keyof Omit<DashboardDay, "day">) =>
  rows.reduce((sum, row) => sum + row[key], 0);
const percent = (value: number) => `${value.toFixed(1)}%`;
const integer = (value: number) => new Intl.NumberFormat("en-US").format(value);

export function GlacierDashboard({
  accentColor = "#426b9a",
  backgroundColor = "#e8f0f8",
  brandName = "Forma",
  currency = "USD",
  monthlyBudget = 12000,
  data = demoDays,
  month = "2026-06",
  className = "",
}: GlacierDashboardProps) {
  const id = useId().replace(/:/g, "");
  const [range, setRange] = useState(28);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("overview");
  const [heatMetric, setHeatMetric] = useState<"spend" | "orders" | "cost">(
    "orders",
  );
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [exported, setExported] = useState(false);
  const sorted = useMemo(() => [...data].sort((a, b) => a.day - b.day), [data]);
  const days = sorted.slice(-range);
  const revenue = total(days, "revenue");
  const spend = total(days, "spend");
  const orders = total(days, "orders");
  const visitors = total(days, "visitors");
  const money = (value: number, precise = false) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: precise ? 2 : 0,
      minimumFractionDigits: precise ? 2 : 0,
    }).format(value);
  const monthDate = new Date(`${month}-01T12:00:00Z`);
  const monthName = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(monthDate);
  const leadingDays = (monthDate.getUTCDay() + 6) % 7;
  const monthLength = new Date(
    Date.UTC(monthDate.getUTCFullYear(), monthDate.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const budget = Math.max(0, monthlyBudget);
  const monthSpend = total(sorted, "spend");
  const budgetProgress =
    budget > 0 ? Math.min(100, (monthSpend / budget) * 100) : 0;
  const chosenDay = days.find((day) => day.day === selectedDay);
  const maxChart = Math.max(
    1000,
    Math.ceil(
      Math.max(
        ...days.map((day) => day.revenue),
        ...days.map((day) => day.spend),
        0,
      ) / 1000,
    ) * 1000,
  );
  const heatValue = (day: DashboardDay) =>
    heatMetric === "cost"
      ? day.orders
        ? day.spend / day.orders
        : 0
      : day[heatMetric];
  const maxHeat = Math.max(1, ...days.map(heatValue));
  const trend = (selector: (day: DashboardDay) => number) => {
    const values = days.map(selector);
    const low = Math.min(...values, 0);
    const high = Math.max(...values, 1);
    return values
      .map(
        (value, index) =>
          `${index ? "L" : "M"}${(index / Math.max(1, values.length - 1)) * 100} ${27 - ((value - low) / (high - low)) * 24}`,
      )
      .join(" ");
  };
  const trends = [
    trend((day) => day.revenue),
    trend((day) => day.spend),
    trend((day) => (day.spend ? day.revenue / day.spend : 0)),
    trend((day) => day.orders),
    trend((day) => (day.visitors ? day.orders / day.visitors : 0)),
    trend((day) => (day.orders ? day.spend / day.orders : 0)),
  ];
  const metricCards = [
    {
      label: "Total revenue",
      value: money(revenue),
      foot: "Revenue in selected period",
      icon: CircleDollarSign,
    },
    {
      label: "Marketing spend",
      value: money(spend),
      foot: "Across all acquisition channels",
      icon: Wallet,
    },
    {
      label: "Return on ad spend",
      value: spend ? `${(revenue / spend).toFixed(2)}×` : "—",
      foot: spend ? "Revenue ÷ marketing spend" : "No marketing spend recorded",
      icon: Target,
    },
    {
      label: "Orders",
      value: integer(orders),
      foot: "Completed purchases",
      icon: ShoppingBag,
    },
    {
      label: "Conversion rate",
      value: visitors ? percent((orders / visitors) * 100) : "—",
      foot: visitors
        ? `${integer(visitors)} visitors in selected period`
        : "No visitors recorded",
      icon: MousePointer2,
    },
    {
      label: "Cost per order",
      value: orders ? money(spend / orders, true) : "—",
      foot: orders
        ? "Marketing spend ÷ orders"
        : "No completed orders recorded",
      icon: BarChart3,
    },
  ];
  const channelNames = ["Paid search", "Social", "Email", "Organic"];
  const split = (value: number) => {
    const parts = [0.42, 0.31, 0.17].map((ratio) => Math.floor(value * ratio));
    return [...parts, value - parts.reduce((a, b) => a + b, 0)];
  };
  const channelRevenue = split(revenue);
  const channelOrders = split(orders);
  const navigation = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "performance", label: "Performance", icon: BarChart3 },
    { key: "channels", label: "Channels", icon: ArrowUpRight },
    { key: "calendar", label: "Calendar", icon: CalendarDays },
  ];

  function exportCsv() {
    const csv = [
      "Date,Revenue,Marketing spend,Orders,Visitors",
      ...days.map(
        (day) =>
          `${month}-${String(day.day).padStart(2, "0")},${day.revenue},${day.spend},${day.orders},${day.visitors}`,
      ),
    ].join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "demo-dashboard.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setExported(true);
  }

  return (
    <div
      className={`gd-root ${className}`}
      data-palette={
        accentColor.toLowerCase() === "#426b9a" ? "glacier" : "custom"
      }
      style={
        {
          "--gd-accent": accentColor,
          "--gd-canvas": backgroundColor,
        } as CSSProperties
      }
    >
      <style>{dashboardStyles}</style>
      <div className="gd-shell">
        <aside className="gd-sidebar">
          <a
            className="gd-brand"
            href={`#${id}-overview`}
            aria-label={`${brandName} overview`}
          >
            <span className="gd-logo" aria-hidden="true">
              <span />
            </span>
            {brandName}
          </a>
          <button
            type="button"
            className="gd-mobile-menu gd-icon-button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls={`${id}-nav`}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <nav
            id={`${id}-nav`}
            aria-label="Dashboard sections"
            className={`gd-navigation ${menuOpen ? "gd-navigation-open" : ""}`}
          >
            <span className="gd-eyebrow gd-nav-label">WORKSPACE</span>
            {navigation.map(({ key, label, icon: Icon }) => (
              <a
                key={key}
                href={`#${id}-${key}`}
                className={activeNav === key ? "gd-nav-active" : ""}
                aria-current={activeNav === key ? "location" : undefined}
                onClick={() => {
                  setActiveNav(key);
                  setMenuOpen(false);
                }}
              >
                <Icon size={18} />
                <span>{label}</span>
                {key === "overview" && <span className="gd-nav-dot" />}
              </a>
            ))}
          </nav>
          <div className="gd-sidebar-bottom">
            <div className="gd-demo-badge">
              <span />
              Demo workspace
            </div>
            <p>
              A little clarity.
              <br />A better big picture.
            </p>
            <div className="gd-workspace">
              <span className="gd-avatar">F</span>
              <div>
                <strong>{brandName} Studio</strong>
                <span>Sample workspace</span>
              </div>
            </div>
          </div>
        </aside>

        <main className="gd-main" id={`${id}-overview`}>
          <header className="gd-topbar">
            <span>
              Workspace <span className="gd-slash">/</span>{" "}
              <strong>Overview</strong>
            </span>
            <span className="gd-demo-label">Fictional demo data</span>
          </header>
          <div className="gd-content">
            <section className="gd-heading">
              <div>
                <span className="gd-eyebrow">YOUR BUSINESS, AT A GLANCE</span>
                <h1>
                  Overview<span>.</span>
                </h1>
                <p>A clear view of what’s moving your business forward.</p>
              </div>
              <button type="button" className="gd-button" onClick={exportCsv}>
                {exported ? <Check size={16} /> : <Download size={16} />}
                {exported ? "Export again" : "Export report"}
              </button>
            </section>
            <div className="gd-toolbar">
              <div className="gd-period">
                <CalendarDays size={16} />
                <span>{monthName}</span>
              </div>
              <label className="gd-select">
                <span className="gd-sr-only">Reporting period</span>
                <select
                  value={range}
                  onChange={(event) => {
                    setRange(Number(event.target.value));
                    setSelectedDay(null);
                    setExported(false);
                  }}
                >
                  <option value={28}>Last 28 recorded days</option>
                  <option value={14}>Last 14 recorded days</option>
                  <option value={7}>Last 7 recorded days</option>
                </select>
                <ChevronDown size={15} aria-hidden="true" />
              </label>
            </div>

            <section className="gd-metrics" aria-label="Key metrics">
              {metricCards.map(({ label, value, foot, icon: Icon }, index) => (
                <article
                  className={`gd-card gd-metric ${index === 0 ? "gd-featured" : ""}`}
                  key={label}
                >
                  <div className="gd-metric-label">
                    <span>{label}</span>
                    <span className="gd-metric-icon">
                      <Icon size={18} />
                    </span>
                  </div>
                  <strong className="gd-metric-value">{value}</strong>
                  <span className="gd-metric-foot">{foot}</span>
                  <svg
                    className="gd-sparkline"
                    viewBox="0 0 100 30"
                    aria-hidden="true"
                  >
                    <path
                      d={trends[index]}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>
                </article>
              ))}
            </section>

            <article className="gd-card gd-budget">
              <div className="gd-budget-heading">
                <span className="gd-metric-icon">
                  <Wallet size={19} />
                </span>
                <div>
                  <h2>Monthly budget</h2>
                  <p>
                    {money(monthSpend)} of {money(budget)} used
                  </p>
                </div>
                <span className="gd-pill">
                  {Math.round(budgetProgress)}% used
                </span>
              </div>
              <div
                className="gd-budget-track"
                role="progressbar"
                aria-label="Monthly marketing budget used"
                aria-valuenow={Math.round(budgetProgress)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span style={{ width: `${budgetProgress}%` }} />
              </div>
              <div className="gd-budget-footer">
                <span>Full month · {monthName}</span>
                <strong>
                  {money(Math.max(0, budget - monthSpend))} remaining
                </strong>
              </div>
            </article>

            <div className="gd-two-column">
              <section
                className="gd-card gd-chart-card"
                id={`${id}-performance`}
              >
                <div className="gd-card-heading">
                  <div>
                    <span className="gd-eyebrow">PERFORMANCE</span>
                    <h2>Revenue & spend</h2>
                  </div>
                  <ArrowUpRight size={20} />
                </div>
                <div className="gd-chart-summary">
                  <strong>{money(revenue)}</strong>
                  <span>revenue this period</span>
                </div>
                <div className="gd-legend">
                  <span>
                    <i />
                    Revenue
                  </span>
                  <span>
                    <i />
                    Spend
                  </span>
                </div>
                <svg
                  className="gd-chart"
                  viewBox="0 0 640 225"
                  role="img"
                  aria-labelledby={`${id}-chart-title`}
                >
                  <title
                    id={`${id}-chart-title`}
                  >{`Daily revenue and marketing spend, ${monthName}. Exact daily values are in the calendar below and the CSV export.`}</title>
                  {[0, 1, 2, 3].map((tick) => (
                    <g key={tick}>
                      <line
                        x1="48"
                        x2="630"
                        y1={18 + tick * 55}
                        y2={18 + tick * 55}
                        className="gd-grid-line"
                      />
                      <text x="38" y={22 + tick * 55} textAnchor="end">
                        {money((maxChart * (3 - tick)) / 3)}
                      </text>
                    </g>
                  ))}
                  {days.map((day, index) => {
                    const slot = 574 / Math.max(1, days.length);
                    const x = 52 + index * slot;
                    return (
                      <g key={day.day}>
                        <title>{`Day ${day.day}: revenue ${money(day.revenue)}, spend ${money(day.spend)}, ${day.orders} orders`}</title>
                        <rect
                          className="gd-bar-revenue"
                          x={x}
                          y={183 - (day.revenue / maxChart) * 165}
                          width={slot * 0.55}
                          height={(day.revenue / maxChart) * 165}
                          rx="3"
                        />
                        <rect
                          className="gd-bar-spend"
                          x={x + slot * 0.55}
                          y={183 - (day.spend / maxChart) * 165}
                          width={slot * 0.22}
                          height={(day.spend / maxChart) * 165}
                          rx="2"
                        />
                        {(index % Math.ceil(days.length / 7) === 0 ||
                          index === days.length - 1) && (
                          <text x={x + slot * 0.35} y="210" textAnchor="middle">
                            {day.day}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
                <p className="gd-chart-caption">
                  Day of month · amounts in {currency}
                </p>
              </section>
              <section
                className="gd-card gd-channel-card"
                id={`${id}-channels`}
              >
                <div className="gd-card-heading">
                  <div>
                    <span className="gd-eyebrow">ACQUISITION</span>
                    <h2>Revenue by channel</h2>
                  </div>
                  <ArrowDownLeft size={20} />
                </div>
                <p className="gd-card-description">
                  Every channel. One clear picture.
                </p>
                <div className="gd-channel-stack">
                  {channelNames.map((channel, index) => (
                    <div className="gd-channel" key={channel}>
                      <div>
                        <span>
                          <i style={{ opacity: 1 - index * 0.18 }} />
                          {channel}
                        </span>
                        <strong>{money(channelRevenue[index])}</strong>
                      </div>
                      <div className="gd-channel-track">
                        <span
                          style={{
                            width: `${revenue ? (channelRevenue[index] / revenue) * 100 : 0}%`,
                            opacity: 1 - index * 0.18,
                          }}
                        />
                      </div>
                      <small>{integer(channelOrders[index])} orders</small>
                    </div>
                  ))}
                </div>
                <div className="gd-channel-total">
                  <span>Total revenue</span>
                  <strong>{money(revenue)}</strong>
                </div>
              </section>
            </div>

            <section className="gd-card gd-calendar-card" id={`${id}-calendar`}>
              <div className="gd-card-heading gd-calendar-heading">
                <div>
                  <span className="gd-eyebrow">THE DAILY PICTURE</span>
                  <h2>Performance calendar</h2>
                  <p className="gd-card-description">
                    {monthName} · Select a day to explore
                  </p>
                </div>
                <div
                  className="gd-segmented"
                  role="group"
                  aria-label="Calendar metric"
                >
                  {(
                    [
                      ["orders", "Orders"],
                      ["spend", "Spend"],
                      ["cost", "Cost / order"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      type="button"
                      key={key}
                      aria-pressed={heatMetric === key}
                      onClick={() => setHeatMetric(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="gd-weekdays" aria-hidden="true">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                  (day) => (
                    <span key={day}>{day}</span>
                  ),
                )}
              </div>
              <div className="gd-calendar-grid">
                {Array.from({ length: leadingDays }, (_, index) => (
                  <div key={`blank-${index}`} className="gd-empty-day" />
                ))}
                {Array.from({ length: monthLength }, (_, index) => {
                  const day = days.find((row) => row.day === index + 1);
                  const value = day ? heatValue(day) : 0;
                  return (
                    <button
                      type="button"
                      className={`gd-day ${selectedDay === index + 1 ? "gd-day-selected" : ""}`}
                      key={index}
                      disabled={!day}
                      aria-pressed={selectedDay === index + 1}
                      aria-label={`${monthName}, day ${index + 1}: ${day ? `${heatMetric === "orders" ? integer(value) + " orders" : money(value, heatMetric === "cost") + (heatMetric === "spend" ? " spend" : " per order")}` : "No data in selected period"}`}
                      style={
                        {
                          "--gd-heat": `${day ? 8 + (value / maxHeat) * 28 : 0}%`,
                        } as CSSProperties
                      }
                      onClick={() => setSelectedDay(index + 1)}
                    >
                      <span>{index + 1}</span>
                      <strong>
                        {day ? (
                          heatMetric === "orders" ? (
                            integer(value)
                          ) : (
                            <>
                              <span className="gd-day-wide">
                                {money(value, heatMetric === "cost")}
                              </span>
                              <span className="gd-day-compact">
                                {value.toFixed(heatMetric === "cost" ? 2 : 0)}
                              </span>
                            </>
                          )
                        ) : (
                          "—"
                        )}
                      </strong>
                    </button>
                  );
                })}
              </div>
              <div className="gd-calendar-footer">
                <span>
                  {heatMetric === "cost"
                    ? "Darker = higher cost per order"
                    : `Darker = more ${heatMetric}`}
                  <span className="gd-heat-key" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <i />
                  </span>
                </span>
                <span>Amounts in {currency} · Blank days have no data</span>
              </div>
              {chosenDay && (
                <div className="gd-day-detail" role="status">
                  <strong>
                    {monthName} · {chosenDay.day}
                  </strong>
                  <span>
                    Revenue <b>{money(chosenDay.revenue)}</b>
                  </span>
                  <span>
                    Spend <b>{money(chosenDay.spend)}</b>
                  </span>
                  <span>
                    Orders <b>{chosenDay.orders}</b>
                  </span>
                  <button
                    type="button"
                    className="gd-icon-button"
                    onClick={() => setSelectedDay(null)}
                    aria-label="Close daily detail"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}
            </section>
            <footer className="gd-footer">
              <span>{brandName} · A clearer perspective.</span>
              <span>Demo only · No live connections</span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
