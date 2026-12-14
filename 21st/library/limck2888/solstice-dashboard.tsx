"use client";

import {
  useId,
  useMemo,
  useState,
  type CSSProperties,
  type DragEvent,
} from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Columns3,
  LayoutGrid,
  Plus,
  ShoppingBag,
  Sun,
  TrendingUp,
  X,
} from "lucide-react";

export type SolsticeDashboardProps = {
  accentColor?: string;
  warmColor?: string;
  backgroundColor?: string;
  brandName?: string;
  revenueGoal?: number;
  className?: string;
};

type View = "overview" | "calendar" | "board";
type Metric = "revenue" | "orders" | "spend";
type Stage = "Ideas" | "In progress" | "Done";
type Task = {
  id: string;
  title: string;
  category: string;
  stage: Stage;
  initials: string;
  due: number;
  description: string;
};
const stages: Stage[] = ["Ideas", "In progress", "Done"];
const initialTasks: Task[] = [
  {
    id: "t1",
    title: "A fresh look for the homepage",
    category: "Design",
    stage: "Ideas",
    initials: "AL",
    due: 24,
    description: "Explore a warmer palette and simpler product storytelling.",
  },
  {
    id: "t2",
    title: "Make the welcome feel personal",
    category: "Email",
    stage: "Ideas",
    initials: "JM",
    due: 26,
    description: "Draft the first three messages for new customers.",
  },
  {
    id: "t3",
    title: "The summer collection",
    category: "Campaign",
    stage: "In progress",
    initials: "RK",
    due: 22,
    description: "Prepare the launch assets, product pages and announcement.",
  },
  {
    id: "t4",
    title: "A smoother checkout",
    category: "Product",
    stage: "In progress",
    initials: "AL",
    due: 25,
    description:
      "Test the purchase flow on small screens and simplify delivery options.",
  },
  {
    id: "t5",
    title: "Customer stories, collected",
    category: "Content",
    stage: "Done",
    initials: "JM",
    due: 18,
    description:
      "Bring together three customer stories for the next newsletter.",
  },
  {
    id: "t6",
    title: "Monthly numbers, all in one place",
    category: "Operations",
    stage: "Done",
    initials: "RK",
    due: 20,
    description: "Review the sample revenue and acquisition figures.",
  },
];
const records = Array.from({ length: 28 }, (_, i) => {
  const orders = 16 + ((i * 7) % 19) + Math.floor(i / 7) * 4;
  return {
    day: i + 1,
    orders,
    revenue: orders * (68 + (i % 5) * 7),
    spend: 185 + ((i * 37) % 170),
    visitors: 410 + ((i * 47) % 360),
  };
});
const channelDefinitions = [
  { name: "Direct", ratio: 0.38, color: "var(--ss-accent)" },
  { name: "Social", ratio: 0.3, color: "#ed929f" },
  { name: "Search", ratio: 0.22, color: "var(--ss-warm)" },
  { name: "Email", ratio: 0.1, color: "#c6c1df" },
];
const dollars = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
const integer = (value: number) => value.toLocaleString("en-US");

const styles = `
.ss-root { --ss-accent:#6860ff; --ss-warm:#ffbd79; --ss-canvas:#e9e8e7; --ss-ink:#24232b; --ss-muted:#73717d; --ss-line:#e9e7ed; width:100%; min-width:0; container:solstice / inline-size; background:var(--ss-canvas); color:var(--ss-ink); font-family:ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; font-size:14px; line-height:1.5; isolation:isolate; color-scheme:light; }
.ss-root,.ss-root *,.ss-root *::before,.ss-root *::after{box-sizing:border-box}
.ss-root :is(h1,h2,h3,p){margin:0}
.ss-root button,.ss-root select,.ss-root input{font:inherit;color:inherit}
.ss-root button,.ss-root select{cursor:pointer}
.ss-root button{border:0}
.ss-root button:disabled{cursor:default;opacity:.45}
.ss-root :is(button,select,input):focus-visible{outline:3px solid var(--ss-accent);outline-offset:4px}
.ss-root svg{flex-shrink:0}
.ss-root a{color:inherit}
.ss-wrap{max-width:1320px;margin:0 auto;padding:28px 40px 25px}
.ss-topbar{display:flex;align-items:center;justify-content:space-between;gap:24px;margin-bottom:34px}
.ss-brand{display:flex;align-items:center;gap:11px;font-size:23px;letter-spacing:-1px;font-weight:720}
.ss-mark{position:relative;display:inline-block;width:30px;height:30px;filter:drop-shadow(0 4px 5px #8070ed36);flex-shrink:0}
.ss-mark::before,.ss-mark::after{content:"";position:absolute;background:linear-gradient(155deg,var(--ss-warm),#ff9dac 40%,var(--ss-accent) 78%);border-radius:10px;box-shadow:inset 1px 1px 3px #ffffff9c}
.ss-mark::before{width:11px;height:30px;left:10px;top:0}.ss-mark::after{height:11px;width:30px;left:0;top:10px}
.ss-nav{display:flex;align-items:center;gap:5px;background:#f8f8f7c9;border:1px solid white;border-radius:50px;padding:6px;box-shadow:0 4px 10px #30304003}
.ss-nav button{background:transparent;display:flex;align-items:center;gap:8px;padding:10px 19px;border-radius:30px;font-size:12px;font-weight:600;color:var(--ss-muted);transition:background .2s,color .2s}
.ss-nav button[aria-selected=true]{color:var(--ss-ink);background:white;box-shadow:0 3px 8px #2924360d}
.ss-avatar{width:46px;height:46px;border:1px solid white;background:#faf9f8;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:700;box-shadow:inset 0 -4px 8px #ddd9e44f}
.ss-heading{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:25px}
.ss-kicker{display:flex;align-items:center;gap:6px;color:var(--ss-muted);font-size:10px;text-transform:uppercase;font-weight:650;letter-spacing:1.25px}
.ss-heading h1{font-size:38px;letter-spacing:-1.8px;font-weight:650;line-height:1.2;margin:5px 0 7px}
.ss-heading p{font-size:12px;color:var(--ss-muted)}
.ss-heading-tools{display:flex;gap:8px;align-items:center;flex-shrink:0}
.ss-select{position:relative;display:flex;align-items:center}
.ss-select select{appearance:none;border:1px solid #fff;border-radius:24px;padding:12px 35px 12px 16px;background:#f9f9f8;font-size:12px;min-height:44px}
.ss-select svg{position:absolute;right:13px;pointer-events:none}
.ss-icon-button{height:44px;width:44px;border-radius:50%;display:grid;place-items:center;background:#fbfbfa;box-shadow:inset 0 1px 1px white}
.ss-icon-button:hover{background:white;box-shadow:0 3px 10px #3a304014}
.ss-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:18px}
.ss-card{position:relative;min-width:0;background:linear-gradient(145deg,#ffffffed,#fafafae6);border:1.5px solid #ffffff;border-radius:34px;padding:26px;box-shadow:inset 0 2px 5px #ffffffcf,0 5px 22px #44345002}
.ss-card-title{font-size:13px;font-weight:600;display:flex;align-items:center;gap:8px}
.ss-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.ss-mini-icon{height:33px;width:33px;border:1px solid #efedf2;border-radius:12px;display:grid;place-items:center;color:#77717e}
.ss-revenue{grid-column:span 5;min-height:244px;overflow:hidden;background:#faf9fc;display:flex;flex-direction:column;justify-content:space-between}
.ss-revenue::before{content:"";position:absolute;inset:6px;border-radius:28px;background:radial-gradient(ellipse at 12% 9%,var(--ss-warm) 0%,transparent 51%),radial-gradient(ellipse at 96% 12%,#fff4ef 0%,transparent 46%),radial-gradient(ellipse at 68% 44%,#ff9caa 2%,transparent 58%),linear-gradient(180deg,#ffd2ac 2%,#ffb7c1 48%,var(--ss-accent) 100%);filter:blur(2px);opacity:.94;pointer-events:none}
.ss-revenue>*{position:relative}
.ss-revenue .ss-card-title{color:#423339}
.ss-revenue-top{display:flex;justify-content:space-between;gap:10px;align-items:center}
.ss-revenue .ss-mini-icon{border-color:#ffffffb0;background:#ffffff3b;color:#473541}
.ss-big-number{font-size:54px;font-weight:640;letter-spacing:-2.8px;line-height:1.15;font-variant-numeric:tabular-nums;margin:12px 0 18px;display:block}
.ss-revenue .ss-big-number{color:#382b3c;text-shadow:0 1px #ffffff30}
.ss-revenue-note{background:#ffffffed;border:1px solid white;border-radius:21px;padding:13px 16px;box-shadow:0 3px 12px #5e4c8d0f;display:flex;align-items:center;gap:10px;color:#6e657c;font-size:11px}
.ss-revenue-note strong{color:#332d3e;font-weight:650}
.ss-revenue-note svg{color:var(--ss-accent)}
.ss-orders{grid-column:span 3;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
.ss-orders .ss-big-number{font-size:46px;margin:12px 0 0}
.ss-orders-footer{display:flex;align-items:center;justify-content:space-between;font-size:11px;color:var(--ss-muted);gap:10px}
.ss-spark{display:flex;align-items:end;gap:5px;height:40px}
.ss-spark span{width:7px;background:linear-gradient(0deg,color-mix(in srgb,var(--ss-accent) 32%,white),color-mix(in srgb,var(--ss-warm) 65%,white));border-radius:5px}
.ss-spend{grid-column:span 4;display:flex;flex-direction:column;justify-content:space-between}
.ss-spend .ss-big-number{font-size:46px;margin:12px 0}
.ss-split{display:flex;border-top:1px solid var(--ss-line);padding-top:14px;gap:22px}
.ss-split div{flex:1}.ss-split span{display:block;font-size:10px;color:var(--ss-muted)}.ss-split strong{font-size:15px;font-weight:600;font-variant-numeric:tabular-nums}
.ss-performance{grid-column:span 8}.ss-channel{grid-column:span 4}
.ss-title-group h2{font-size:17px;font-weight:620;letter-spacing:-.5px}.ss-title-group p{font-size:11px;color:var(--ss-muted);margin-top:3px}
.ss-legend{display:flex;align-items:center;gap:13px;font-size:10px;color:var(--ss-muted)}.ss-legend span{display:flex;align-items:center;gap:5px}
.ss-dot{width:7px;height:7px;border-radius:50%;display:inline-block}
.ss-chart{width:100%;height:auto;display:block;margin-top:22px;overflow:visible}
.ss-chart text{font-family:inherit;fill:var(--ss-muted);font-size:10px}
.ss-chart-grid{stroke:#efedf3;stroke-dasharray:3 5}.ss-chart-bar{transition:opacity .2s}.ss-chart-bar:hover{opacity:.65}
.ss-chart-footer{display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--ss-line);padding-top:13px;font-size:10px;color:var(--ss-muted)}
.ss-text-button{border:0;background:none;color:var(--ss-ink);padding:5px 0;display:flex;align-items:center;gap:5px;font-size:11px!important;font-weight:600!important}
.ss-donut{position:relative;max-width:172px;margin:12px auto 10px;aspect-ratio:1}
.ss-donut svg{width:100%;height:100%;transform:rotate(-90deg);overflow:visible}.ss-donut circle{transition:opacity .2s,stroke-width .2s}
.ss-donut-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
.ss-donut-center strong{font-size:26px;font-weight:650;letter-spacing:-1px}.ss-donut-center span{font-size:10px;color:var(--ss-muted)}
.ss-channel-list{display:grid;grid-template-columns:1fr 1fr;gap:5px 8px}
.ss-channel-list button{display:flex;align-items:center;gap:6px;text-align:left;background:transparent;padding:8px;border-radius:12px;font-size:11px;border:1px solid transparent}
.ss-channel-list button[aria-pressed=true]{border-color:#dfdbea;background:#f2f0f7}
.ss-channel-list strong{margin-left:auto;font-size:11px;font-weight:600}
.ss-goal{grid-column:span 4;min-height:210px}.ss-project{grid-column:span 5}.ss-note{grid-column:span 3;display:flex;flex-direction:column;justify-content:space-between}
.ss-goal-body{display:flex;align-items:center;gap:20px;margin-top:18px}
.ss-ring{width:104px;height:104px;flex-shrink:0;position:relative}.ss-ring svg{width:100%;height:100%;transform:rotate(-90deg)}.ss-ring strong{position:absolute;inset:0;display:grid;place-items:center;font-size:23px;letter-spacing:-1px}
.ss-goal-copy strong{font-size:20px;letter-spacing:-.7px;font-weight:620}.ss-goal-copy p{font-size:11px;color:var(--ss-muted);margin:4px 0 8px}.ss-goal-copy span{font-size:10px;background:#f0eef8;color:#5a5077;padding:4px 8px;border-radius:10px;display:inline-block}
.ss-project-row{display:flex;align-items:center;gap:14px;margin-top:19px}.ss-folder{width:62px;height:48px;flex-shrink:0;position:relative;isolation:isolate;filter:drop-shadow(0 8px 5px #7660d82b)}
.ss-folder::before{content:"";position:absolute;inset:5px 0 0;background:linear-gradient(150deg,var(--ss-warm),#ffadb5 39%,var(--ss-accent) 90%);border:1.5px solid #ffffff8c;border-radius:11px;box-shadow:inset 0 2px 3px white}
.ss-folder::after{content:"";position:absolute;width:29px;height:17px;top:0;left:0;border-radius:9px 9px 0 0;background:var(--ss-warm);z-index:-1;border-top:1px solid #ffeada}
.ss-project-row h3{font-size:18px;letter-spacing:-.5px;font-weight:600}.ss-project-row p{font-size:11px;color:var(--ss-muted);margin-top:3px}
.ss-progress-track{height:7px;background:#edeaf3;border-radius:8px;overflow:hidden;margin:20px 0 9px}.ss-progress-track>span{height:100%;display:block;border-radius:8px;background:linear-gradient(90deg,var(--ss-warm),#e7a5c5 50%,var(--ss-accent));transition:width .3s}
.ss-progress-meta{display:flex;align-items:center;justify-content:space-between;color:var(--ss-muted);font-size:10px}
.ss-note{background:linear-gradient(150deg,#fff,#f4f0ff)}.ss-note .ss-kicker{font-size:9px;letter-spacing:.5px}.ss-note p{font-size:20px;line-height:1.35;letter-spacing:-.6px;color:#88818f;margin:15px 0}.ss-note p strong{color:#35303d;font-weight:620}.ss-note .ss-mark{width:25px;height:25px;transform:scale(.8);transform-origin:0 0}
.ss-bottom{display:flex;align-items:center;justify-content:space-between;gap:15px;color:#827d88;font-size:10px;margin-top:22px}.ss-bottom span{display:flex;align-items:center;gap:6px}
.ss-calendar-layout{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:18px}
.ss-calendar{padding:25px}.ss-calendar-top{display:flex;justify-content:space-between;align-items:center;gap:15px;margin-bottom:24px}.ss-calendar-top h2{font-size:20px;letter-spacing:-.7px;font-weight:620}
.ss-segments{display:flex;gap:3px;background:#eeecf1;border-radius:18px;padding:4px}.ss-segments button{font-size:10px;padding:7px 11px;border-radius:15px;background:transparent;color:var(--ss-muted)}.ss-segments button[aria-pressed=true]{background:white;box-shadow:0 2px 4px #00000005;color:#333}
.ss-weekdays,.ss-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.ss-weekdays span{font-size:10px;color:#918c98;text-align:center;margin-bottom:14px}
.ss-days button{display:flex;flex-direction:column;align-items:start;justify-content:space-between;aspect-ratio:1;min-width:0;border-radius:15px;padding:10px;background:color-mix(in srgb,var(--ss-accent) var(--ss-heat,0%),#f7f6f9);border:1px solid transparent;position:relative;text-align:left}.ss-days button span{font-size:10px}.ss-days button strong{font-size:12px;letter-spacing:-.2px;font-weight:550}.ss-days button[aria-pressed=true]{border-color:var(--ss-accent);box-shadow:inset 0 0 0 1px var(--ss-accent)}.ss-days button:disabled{opacity:1;background:#faf9fb;color:#b2adb9}.ss-days button i{width:4px;height:4px;border-radius:50%;background:var(--ss-accent);position:absolute;top:12px;right:10px}
.ss-calendar-key{display:flex;align-items:center;gap:5px;font-size:10px;color:var(--ss-muted);margin-top:20px}.ss-calendar-key i{height:8px;width:16px;border-radius:4px}.ss-day-detail{align-self:start}.ss-day-detail .ss-big-number{font-size:36px;margin:23px 0 3px}.ss-detail-caption{font-size:11px;color:var(--ss-muted)}
.ss-detail-rows{display:grid;gap:14px;padding:20px 0;margin-top:7px;border-bottom:1px solid var(--ss-line)}.ss-detail-rows div{display:flex;align-items:center;justify-content:space-between;font-size:12px}.ss-detail-rows span{color:var(--ss-muted)}.ss-detail-rows strong{font-weight:600}
.ss-day-tasks{margin-top:20px}.ss-day-tasks h3{font-size:11px;font-weight:600;margin-bottom:12px}.ss-day-tasks p{font-size:11px;color:var(--ss-muted)}.ss-day-tasks button{display:block;text-align:left;width:100%;background:#f0edf7;border-radius:12px;padding:12px;margin-top:7px;font-size:12px}.ss-day-tasks small{display:block;color:var(--ss-muted);margin-top:4px}
.ss-board-toolbar{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:20px}.ss-board-toolbar>p{font-size:12px;color:var(--ss-muted)}
.ss-gradient-button{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid #ffffff9c!important;background:linear-gradient(175deg,color-mix(in srgb,var(--ss-warm) 60%,white) 0%,#fca0b9 23%,var(--ss-accent) 77%);box-shadow:inset 0 2px 5px #ffffffb3,0 5px 12px #7a68c839;border-radius:19px;padding:12px 18px;color:white!important;text-shadow:0 1px 2px #3020647a;font-weight:650!important;font-size:12px!important;min-height:44px}
.ss-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}.ss-column{background:#f6f5f496;border:1px solid #ffffff9c;border-radius:30px;padding:17px;min-height:420px}.ss-column[data-drop=true]{outline:2px dashed var(--ss-accent);outline-offset:3px}.ss-column-head{display:flex;align-items:center;gap:8px;padding:5px 7px 18px;font-size:12px;font-weight:650}.ss-column-head>span{margin-left:auto;color:var(--ss-muted);font-size:10px;background:#ffffffa3;padding:2px 8px;border-radius:20px}
.ss-task{background:linear-gradient(140deg,white,#fdfcfc);border:1px solid white;border-radius:24px;padding:19px;margin-bottom:13px;box-shadow:0 4px 12px #3e324008;cursor:grab}.ss-task:active{cursor:grabbing}.ss-task-category{font-size:9px;text-transform:uppercase;letter-spacing:.7px;color:#8d7a70;background:#fbf0e6;padding:4px 8px;border-radius:10px;display:inline-block}.ss-task:nth-child(odd) .ss-task-category{color:#766195;background:#f0eafa}.ss-task h3{font-size:17px;line-height:1.35;font-weight:600;letter-spacing:-.5px;margin:13px 0 9px}.ss-task p{font-size:11px;color:var(--ss-muted);line-height:1.7}.ss-task-meta{display:flex;justify-content:space-between;align-items:center;font-size:10px;color:var(--ss-muted);margin-top:17px;padding-top:14px;border-top:1px solid #f0edf4}.ss-task-avatar{display:grid;place-items:center;height:26px;width:26px;border-radius:50%;background:#ece7f6;color:#77658d;font-size:9px;font-weight:600}.ss-move{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:13px}.ss-move button{background:#f3f1f8;display:flex;align-items:center;gap:4px;font-size:10px;border-radius:10px;padding:7px 9px;color:#706481;min-height:32px}.ss-move button:hover{background:#e9e4f5}.ss-empty{font-size:12px;color:var(--ss-muted);text-align:center;padding:35px 10px}
.ss-dialog-backdrop{position:fixed;inset:0;background:#25203055;backdrop-filter:blur(6px);z-index:100;display:grid;place-items:center;padding:20px}.ss-dialog{width:min(100%,410px);background:#faf9fc;border:1px solid white;border-radius:30px;padding:26px;box-shadow:0 25px 100px #29203933}.ss-dialog h2{font-size:23px;letter-spacing:-.7px}.ss-dialog p{font-size:12px;color:var(--ss-muted);margin:7px 0 21px}.ss-dialog label{display:block;font-size:12px;font-weight:600;margin-bottom:14px}.ss-dialog input{display:block;width:100%;border:1px solid #ded9e7;border-radius:14px;background:white;padding:12px;margin-top:7px}.ss-dialog .ss-gradient-button{width:100%;margin-top:5px}
.ss-enter{animation:ss-appear .35s ease both}@keyframes ss-appear{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}
@container solstice (max-width:1050px){.ss-wrap{padding:25px}.ss-card{padding:22px;border-radius:29px}.ss-big-number{font-size:46px}.ss-orders .ss-big-number,.ss-spend .ss-big-number{font-size:40px}.ss-goal{grid-column:span 5}.ss-project{grid-column:span 7}.ss-note{grid-column:span 12;flex-direction:row;align-items:center;gap:20px}.ss-note p{margin:0;font-size:18px}.ss-note .ss-kicker{min-width:115px}.ss-note .ss-mark{display:none}.ss-calendar-layout{grid-template-columns:minmax(0,1fr) 240px}.ss-days button{padding:7px;border-radius:11px}.ss-days button strong{font-size:10px}}
@container solstice (max-width:760px){.ss-wrap{padding:21px}.ss-topbar{flex-wrap:wrap;gap:16px;margin-bottom:26px}.ss-brand{font-size:21px}.ss-nav{order:3;width:100%;justify-content:space-between}.ss-nav button{flex:1;justify-content:center;padding:10px}.ss-heading h1{font-size:32px}.ss-heading{align-items:center}.ss-heading-tools{gap:6px}.ss-select select{font-size:11px;padding-left:12px}.ss-grid{gap:13px}.ss-revenue{grid-column:span 12;min-height:235px}.ss-revenue .ss-big-number{font-size:52px}.ss-orders,.ss-spend{grid-column:span 6;min-height:210px}.ss-performance{grid-column:span 12}.ss-channel,.ss-goal{grid-column:span 6}.ss-project{grid-column:span 8}.ss-note{grid-column:span 4;display:flex;flex-direction:column;align-items:start;gap:0}.ss-note p{font-size:19px}.ss-note .ss-kicker{min-width:0}.ss-note .ss-text-button{font-size:10px!important}.ss-goal-body{flex-direction:column;align-items:start;gap:8px}.ss-goal-copy strong{font-size:17px}.ss-calendar-layout{grid-template-columns:1fr}.ss-day-detail{display:grid;grid-template-columns:1fr 1fr;gap:0 25px}.ss-day-detail>.ss-title-group{grid-column:span 2}.ss-day-detail>.ss-big-number{grid-column:1}.ss-day-detail>.ss-detail-caption{grid-column:1}.ss-detail-rows{grid-column:2;grid-row:2/span 2;padding:0;border:0;align-self:center}.ss-day-tasks{grid-column:span 2}.ss-board{gap:12px}.ss-column{padding:10px;border-radius:22px}.ss-task{padding:14px;border-radius:18px}.ss-task h3{font-size:15px}.ss-move{flex-wrap:wrap}.ss-move button{font-size:9px}.ss-days button strong{font-size:13px}.ss-days button{padding:10px}}
@container solstice (max-width:520px){.ss-wrap{padding:17px 14px}.ss-avatar{width:39px;height:39px}.ss-heading{flex-wrap:wrap;gap:16px;margin-bottom:19px}.ss-heading-tools{width:100%;justify-content:space-between}.ss-heading h1{font-size:31px}.ss-card{padding:19px;border-radius:27px}.ss-revenue{padding:24px}.ss-card-title{font-size:12px}.ss-mini-icon{width:28px;height:28px;border-radius:10px}.ss-orders,.ss-spend{min-height:200px}.ss-orders .ss-big-number,.ss-spend .ss-big-number{font-size:32px;letter-spacing:-1.5px}.ss-orders-footer{flex-direction:column;align-items:start;gap:10px}.ss-spark{height:29px}.ss-split{gap:8px;flex-direction:column;padding-top:10px}.ss-split div{display:flex;align-items:center;justify-content:space-between}.ss-split strong{font-size:12px}.ss-split span{font-size:9px}.ss-performance .ss-card-head{align-items:start;gap:8px}.ss-legend{gap:7px;font-size:9px;flex-direction:column;align-items:start}.ss-title-group h2{font-size:16px}.ss-title-group p{font-size:10px}.ss-chart{margin-top:16px}.ss-chart-footer{font-size:9px}.ss-chart-footer .ss-text-button{font-size:10px!important}.ss-channel{grid-column:span 12}.ss-channel-body{display:flex;align-items:center;gap:15px}.ss-donut{width:145px;flex-shrink:0;margin:15px 0 0}.ss-channel-list{grid-template-columns:1fr;flex:1}.ss-channel-list button{padding:6px;font-size:10px}.ss-goal{grid-column:span 12}.ss-goal-body{flex-direction:row;align-items:center;gap:22px}.ss-goal-copy strong{font-size:20px}.ss-project,.ss-note{grid-column:span 12}.ss-note{flex-direction:row;align-items:center;gap:20px}.ss-note .ss-kicker{display:none}.ss-note p{font-size:17px}.ss-bottom{align-items:start;gap:10px;font-size:9px}.ss-bottom>span:last-child{max-width:120px;text-align:right}.ss-calendar{padding:15px}.ss-calendar-top{align-items:start;flex-direction:column;gap:12px;margin-bottom:18px}.ss-calendar-top h2{font-size:18px}.ss-calendar-top .ss-segments{width:100%}.ss-segments button{flex:1}.ss-days,.ss-weekdays{gap:4px}.ss-days button{padding:7px 5px;border-radius:10px;aspect-ratio:.85}.ss-days button span{font-size:9px}.ss-days button strong{font-size:10px;letter-spacing:-.5px}.ss-days button i{top:9px;right:5px;width:3px;height:3px}.ss-weekdays span{font-size:9px}.ss-calendar-key{font-size:9px}.ss-day-detail>.ss-big-number{font-size:30px}.ss-detail-rows{font-size:11px}.ss-board{grid-template-columns:1fr}.ss-column{min-height:150px;padding:15px;border-radius:27px}.ss-task{padding:20px;border-radius:22px}.ss-task h3{font-size:18px}.ss-move button{font-size:11px}.ss-board-toolbar{align-items:start}.ss-board-toolbar>p{max-width:165px;font-size:11px}.ss-board-toolbar .ss-gradient-button{padding:10px 14px;white-space:nowrap}}
.ss-days .ss-day-compact{display:none}
@container solstice (max-width:380px){.ss-days .ss-day-full{display:none}.ss-days .ss-day-compact{display:inline;font-size:9px}.ss-channel-body{gap:8px}.ss-donut{width:125px}.ss-channel-list button{padding:5px}.ss-card-title{font-size:11px}.ss-mini-icon{width:23px;height:23px}.ss-card-head{gap:6px}.ss-goal-body{gap:14px}.ss-ring{width:90px;height:90px}}
@media(prefers-reduced-motion:reduce){.ss-root *,.ss-root *::before,.ss-root *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
`;

export function SolsticeDashboard({
  accentColor = "#6860ff",
  warmColor = "#ffbd79",
  backgroundColor = "#e9e8e7",
  brandName = "Solstice",
  revenueGoal = 80000,
  className = "",
}: SolsticeDashboardProps) {
  const id = useId();
  const [view, setView] = useState<View>("overview");
  const [period, setPeriod] = useState(28);
  const [metric, setMetric] = useState<Metric>("revenue");
  const [selectedDay, setSelectedDay] = useState(22);
  const [channel, setChannel] = useState<number | null>(null);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [dragged, setDragged] = useState<string | null>(null);
  const [dropStage, setDropStage] = useState<Stage | null>(null);
  const [adding, setAdding] = useState(false);
  const closeDialog = () => {
    setAdding(false);
    requestAnimationFrame(() =>
      document.getElementById(`${id}-new-idea`)?.focus(),
    );
  };
  const [title, setTitle] = useState("");
  const [notice, setNotice] = useState("");
  const rows = records.slice(-period);
  const totals = useMemo(
    () =>
      rows.reduce(
        (sum, row) => ({
          revenue: sum.revenue + row.revenue,
          spend: sum.spend + row.spend,
          orders: sum.orders + row.orders,
          visitors: sum.visitors + row.visitors,
        }),
        { revenue: 0, spend: 0, orders: 0, visitors: 0 },
      ),
    [period],
  );
  const monthRevenue = records.reduce((sum, row) => sum + row.revenue, 0);
  const goal =
    Number.isFinite(revenueGoal) && revenueGoal > 0 ? revenueGoal : 80000;
  const goalPercent = Math.round((monthRevenue / goal) * 100);
  const doneCount = tasks.filter((task) => task.stage === "Done").length;
  const donePercent = Math.round((doneCount / tasks.length) * 100);
  const weekly = Array.from({ length: period / 7 }, (_, i) => {
    const days = rows.slice(i * 7, i * 7 + 7);
    return {
      first: days[0].day,
      last: days[6].day,
      revenue: days.reduce((n, d) => n + d.revenue, 0),
      spend: days.reduce((n, d) => n + d.spend, 0),
    };
  });
  const chartMax =
    Math.ceil(Math.max(...weekly.map((w) => w.revenue)) / 5000) * 5000;
  const channels = channelDefinitions.map((item, index) => ({
    ...item,
    value:
      index === 3
        ? totals.revenue -
          channelDefinitions
            .slice(0, 3)
            .reduce((n, c) => n + Math.floor(c.ratio * totals.revenue), 0)
        : Math.floor(item.ratio * totals.revenue),
  }));
  const selectedRecord = records.find((row) => row.day === selectedDay);
  const goTo = (next: View) => {
    setView(next);
    setNotice("");
  };
  const moveTask = (taskId: string, stage: Stage) => {
    const task = tasks.find((t) => t.id === taskId);
    setTasks((current) =>
      current.map((t) => (t.id === taskId ? { ...t, stage } : t)),
    );
    setDragged(null);
    setDropStage(null);
    if (task) setNotice(`${task.title} moved to ${stage}.`);
  };
  const dropTask = (event: DragEvent, stage: Stage) => {
    event.preventDefault();
    if (dragged) moveTask(dragged, stage);
  };
  const exportReport = () => {
    const csv = [
      "date,revenue_usd,marketing_spend_usd,orders,visitors",
      ...rows.map(
        (r) =>
          `2026-06-${String(r.day).padStart(2, "0")},${r.revenue},${r.spend},${r.orders},${r.visitors}`,
      ),
    ].join("\n");
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "solstice-demo-report.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice("Demo report downloaded.");
  };
  const overview = (
    <div className="ss-grid ss-enter">
      <article className="ss-card ss-revenue">
        <div className="ss-revenue-top">
          <h2 className="ss-card-title">Total revenue</h2>
          <span className="ss-mini-icon">
            <ArrowUpRight size={17} />
          </span>
        </div>
        <strong className="ss-big-number">{dollars(totals.revenue)}</strong>
        <div className="ss-revenue-note">
          <Sun size={19} />
          <span>
            <strong>{integer(totals.orders)} little wins.</strong> One brighter
            big picture.
            <br />
            Sales across {period} recorded days.
          </span>
        </div>
      </article>
      <article className="ss-card ss-orders">
        <div>
          <div className="ss-card-head">
            <h2 className="ss-card-title">Orders</h2>
            <span className="ss-mini-icon">
              <ShoppingBag size={15} />
            </span>
          </div>
          <strong className="ss-big-number">{integer(totals.orders)}</strong>
        </div>
        <div className="ss-orders-footer">
          <span>Completed purchases</span>
          <div className="ss-spark" aria-hidden="true">
            {rows.slice(-7).map((row) => (
              <span
                key={row.day}
                style={{
                  height: `${(row.orders / Math.max(...rows.slice(-7).map((r) => r.orders))) * 100}%`,
                }}
              />
            ))}
          </div>
        </div>
      </article>
      <article className="ss-card ss-spend">
        <div>
          <div className="ss-card-head">
            <h2 className="ss-card-title">Marketing spend</h2>
            <span className="ss-mini-icon">
              <TrendingUp size={15} />
            </span>
          </div>
          <strong className="ss-big-number">{dollars(totals.spend)}</strong>
        </div>
        <div className="ss-split">
          <div>
            <span>Return on spend</span>
            <strong>{(totals.revenue / totals.spend).toFixed(2)}×</strong>
          </div>
          <div>
            <span>Conversion rate</span>
            <strong>
              {((totals.orders / totals.visitors) * 100).toFixed(1)}%
            </strong>
          </div>
        </div>
      </article>
      <article className="ss-card ss-performance">
        <div className="ss-card-head">
          <div className="ss-title-group">
            <h2>Good things, adding up.</h2>
            <p>Revenue & marketing spend · June 2026</p>
          </div>
          <div className="ss-legend">
            <span>
              <i
                className="ss-dot"
                style={{ background: "var(--ss-accent)" }}
              />
              Revenue
            </span>
            <span>
              <i className="ss-dot" style={{ background: "var(--ss-warm)" }} />
              Spend
            </span>
          </div>
        </div>
        <svg
          className="ss-chart"
          viewBox="0 0 600 205"
          role="img"
          aria-label={`Weekly revenue and marketing spend for the last ${period} recorded days. Exact values are available in Calendar and the CSV download.`}
        >
          <defs>
            <linearGradient id={`${id}-bars`} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--ss-accent)"
                stopOpacity=".55"
              />
              <stop offset="100%" stopColor="var(--ss-accent)" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3].map((n) => (
            <g key={n}>
              <line
                className="ss-chart-grid"
                x1="48"
                y1={15 + n * 48}
                x2="590"
                y2={15 + n * 48}
              />
              <text
                x="0"
                y={19 + n * 48}
              >{`$${Math.round((chartMax * (3 - n)) / 3 / 1000)}k`}</text>
            </g>
          ))}
          {weekly.map((week, i) => {
            const step = 540 / weekly.length;
            const x = 50 + step * i + step / 2;
            const revHeight = (week.revenue / chartMax) * 144;
            const spendHeight = (week.spend / chartMax) * 144;
            return (
              <g key={week.first} className="ss-chart-bar">
                <title>{`June ${week.first}–${week.last}: revenue ${dollars(week.revenue)}, spend ${dollars(week.spend)}`}</title>
                <rect
                  x={x - 29}
                  y={159 - revHeight}
                  width="33"
                  height={revHeight}
                  rx="9"
                  fill={`url(#${id}-bars)`}
                />
                <rect
                  x={x + 10}
                  y={159 - spendHeight}
                  width="17"
                  height={spendHeight}
                  rx="6"
                  fill="var(--ss-warm)"
                />
                <text x={x} y="186" textAnchor="middle">
                  Jun {week.first}–{week.last}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="ss-chart-footer">
          <span>Weekly totals · USD</span>
          <button className="ss-text-button" onClick={() => goTo("calendar")}>
            Explore each day <ArrowUpRight size={13} />
          </button>
        </div>
      </article>
      <article className="ss-card ss-channel">
        <div className="ss-title-group">
          <h2>Where it comes from</h2>
          <p>Illustrative revenue by channel</p>
        </div>
        <div className="ss-channel-body">
          <div className="ss-donut">
            <svg
              viewBox="0 0 180 180"
              role="img"
              aria-label={channels
                .map((c) => `${c.name}: ${dollars(c.value)}`)
                .join(", ")}
            >
              {channels.map((c, i) => (
                <circle
                  key={c.name}
                  cx="90"
                  cy="90"
                  r="69"
                  fill="none"
                  stroke={c.color}
                  strokeWidth={channel === i ? 22 : 18}
                  pathLength="100"
                  strokeDasharray={`${c.ratio * 100 - 1.2} ${100 - c.ratio * 100 + 1.2}`}
                  strokeDashoffset={
                    -channelDefinitions
                      .slice(0, i)
                      .reduce((n, d) => n + d.ratio * 100, 0)
                  }
                  opacity={channel === null || channel === i ? 1 : 0.25}
                />
              ))}
            </svg>
            <div className="ss-donut-center">
              <strong>
                {channel === null
                  ? "100%"
                  : `${Math.round(channels[channel].ratio * 100)}%`}
              </strong>
              <span>
                {channel === null ? "All channels" : channels[channel].name}
              </span>
            </div>
          </div>
          <div className="ss-channel-list">
            {channels.map((c, i) => (
              <button
                key={c.name}
                onClick={() => setChannel(channel === i ? null : i)}
                aria-pressed={channel === i}
                aria-label={`${c.name}: ${dollars(c.value)}, ${Math.round(c.ratio * 100)} percent`}
              >
                <i className="ss-dot" style={{ background: c.color }} />
                {c.name}
                <strong>{Math.round(c.ratio * 100)}%</strong>
              </button>
            ))}
          </div>
        </div>
      </article>
      <article className="ss-card ss-goal">
        <div className="ss-title-group">
          <h2>A goal in sight</h2>
          <p>June revenue · all recorded days</p>
        </div>
        <div className="ss-goal-body">
          <div
            className="ss-ring"
            role="progressbar"
            aria-label="Monthly revenue goal"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(goalPercent, 100)}
            aria-valuetext={`${dollars(monthRevenue)} of ${dollars(goal)}`}
          >
            <svg viewBox="0 0 110 110" aria-hidden="true">
              <defs>
                <linearGradient id={`${id}-ring`}>
                  <stop stopColor="var(--ss-warm)" />
                  <stop offset="1" stopColor="var(--ss-accent)" />
                </linearGradient>
              </defs>
              <circle
                cx="55"
                cy="55"
                r="45"
                fill="none"
                stroke="#eeebf3"
                strokeWidth="9"
              />
              <circle
                cx="55"
                cy="55"
                r="45"
                fill="none"
                stroke={`url(#${id}-ring)`}
                strokeWidth="9"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray={`${Math.min(goalPercent, 100)} 100`}
              />
            </svg>
            <strong>{goalPercent}%</strong>
          </div>
          <div className="ss-goal-copy">
            <strong>{dollars(goal)}</strong>
            <p>Monthly revenue target</p>
            <span>
              {monthRevenue >= goal
                ? "Goal reached"
                : `${dollars(goal - monthRevenue)} to go`}
            </span>
          </div>
        </div>
      </article>
      <article className="ss-card ss-project">
        <div className="ss-card-head">
          <div className="ss-title-group">
            <h2>Work in motion</h2>
            <p>A little progress, every day.</p>
          </div>
          <button
            className="ss-icon-button"
            aria-label="Open project board"
            onClick={() => goTo("board")}
          >
            <ArrowUpRight size={18} />
          </button>
        </div>
        <div className="ss-project-row">
          <div className="ss-folder" aria-hidden="true" />
          <div>
            <h3>The summer edit</h3>
            <p>
              {tasks.filter((t) => t.stage === "In progress").length} in
              progress · {tasks.filter((t) => t.stage === "Ideas").length} ideas
              waiting
            </p>
          </div>
        </div>
        <div
          className="ss-progress-track"
          role="progressbar"
          aria-label="Project completion"
          aria-valuemin={0}
          aria-valuemax={tasks.length}
          aria-valuenow={doneCount}
        >
          <span style={{ width: `${donePercent}%` }} />
        </div>
        <div className="ss-progress-meta">
          <span>
            {doneCount} of {tasks.length} tasks complete
          </span>
          <strong>{donePercent}%</strong>
        </div>
      </article>
      <article className="ss-card ss-note">
        <span className="ss-kicker">
          <Sun size={12} color="#d89524" /> A little nudge
        </span>
        <p>
          Great ideas deserve <strong>a place to start.</strong>
        </p>
        <button
          className="ss-text-button"
          onClick={() => {
            goTo("board");
            setAdding(true);
          }}
        >
          Add your next idea <Plus size={14} />
        </button>
      </article>
    </div>
  );

  const calendar = (
    <div className="ss-calendar-layout ss-enter">
      <section className="ss-card ss-calendar" aria-label="June 2026 calendar">
        <div className="ss-calendar-top">
          <h2>
            June 2026{" "}
            <span style={{ color: "#a9a3b1", fontWeight: 400 }}> / </span> Daily
            view
          </h2>
          <div
            className="ss-segments"
            role="group"
            aria-label="Calendar metric"
          >
            {(["revenue", "orders", "spend"] as Metric[]).map((m) => (
              <button
                key={m}
                aria-pressed={metric === m}
                onClick={() => setMetric(m)}
              >
                {m[0].toUpperCase() + m.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <div className="ss-weekdays">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>
        <div className="ss-days">
          {Array.from({ length: 30 }, (_, i) => {
            const day = i + 1;
            const row = records[i];
            const hasTask = tasks.some((t) => t.due === day);
            const value = row?.[metric];
            return (
              <button
                key={day}
                disabled={!row}
                aria-pressed={selectedDay === day}
                aria-label={`June ${day}, ${value === undefined ? "no recorded data" : `${metric}: ${metric === "orders" ? integer(value) : dollars(value)}`}${hasTask ? ", tasks due" : ""}`}
                style={
                  {
                    "--ss-heat": row
                      ? `${8 + (row[metric] / Math.max(...records.map((r) => r[metric]))) * 24}%`
                      : "0%",
                  } as CSSProperties
                }
                onClick={() => setSelectedDay(day)}
              >
                <span>{day}</span>
                {hasTask && <i aria-hidden="true" />}
                <strong>
                  <span className="ss-day-full">
                    {value === undefined
                      ? "—"
                      : metric === "orders"
                        ? integer(value)
                        : dollars(value)}
                  </span>
                  <span className="ss-day-compact" aria-hidden="true">
                    {value === undefined
                      ? "—"
                      : metric === "orders"
                        ? integer(value)
                        : value >= 1000
                          ? `${(value / 1000).toFixed(1)}k`
                          : String(value)}
                  </span>
                </strong>
              </button>
            );
          })}
        </div>
        <div className="ss-calendar-key">
          <span>Less</span>
          {[8, 16, 24, 32].map((n) => (
            <i
              key={n}
              style={{
                background: `color-mix(in srgb,var(--ss-accent) ${n}%,#f7f6f9)`,
              }}
            />
          ))}
          <span>More · USD · dots = tasks due</span>
        </div>
      </section>
      <aside className="ss-card ss-day-detail">
        <div className="ss-title-group">
          <h2>A closer look.</h2>
          <p>June {selectedDay}, 2026 · daily snapshot</p>
        </div>
        <strong className="ss-big-number">
          {dollars(selectedRecord?.revenue ?? 0)}
        </strong>
        <p className="ss-detail-caption">Revenue for this day</p>
        <div className="ss-detail-rows">
          <div>
            <span>Orders</span>
            <strong>{selectedRecord?.orders}</strong>
          </div>
          <div>
            <span>Spend</span>
            <strong>{dollars(selectedRecord?.spend ?? 0)}</strong>
          </div>
          <div>
            <span>Visitors</span>
            <strong>{integer(selectedRecord?.visitors ?? 0)}</strong>
          </div>
        </div>
        <div className="ss-day-tasks">
          <h3>On the board</h3>
          {tasks.filter((t) => t.due === selectedDay).length ? (
            tasks
              .filter((t) => t.due === selectedDay)
              .map((t) => (
                <button key={t.id} onClick={() => goTo("board")}>
                  {t.title}
                  <small>
                    {t.stage} · {t.category}
                  </small>
                </button>
              ))
          ) : (
            <p>No tasks due on this day.</p>
          )}
        </div>
      </aside>
    </div>
  );

  const board = (
    <div className="ss-enter">
      <div className="ss-board-toolbar">
        <p>
          Drag a card, or use its move buttons.
          <br />
          Your changes stay in this demo.
        </p>
        <button
          id={`${id}-new-idea`}
          className="ss-gradient-button"
          onClick={() => setAdding(true)}
        >
          <Plus size={15} /> New idea
        </button>
      </div>
      <div className="ss-board">
        {stages.map((stage, index) => (
          <section
            key={stage}
            className="ss-column"
            aria-label={`${stage} column`}
            data-drop={dropStage === stage}
            onDragOver={(event) => {
              if (dragged) {
                event.preventDefault();
                setDropStage(stage);
              }
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node))
                setDropStage(null);
            }}
            onDrop={(event) => dropTask(event, stage)}
          >
            <h2 className="ss-column-head">
              <i
                className="ss-dot"
                style={{
                  background: ["var(--ss-warm)", "var(--ss-accent)", "#96b49e"][
                    index
                  ],
                }}
              />
              {stage}
              <span>{tasks.filter((t) => t.stage === stage).length}</span>
            </h2>
            {tasks
              .filter((t) => t.stage === stage)
              .map((task) => (
                <article
                  className="ss-task"
                  key={task.id}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", task.id);
                    setDragged(task.id);
                  }}
                  onDragEnd={() => {
                    setDragged(null);
                    setDropStage(null);
                  }}
                >
                  <span className="ss-task-category">{task.category}</span>
                  <h3>{task.title}</h3>
                  <p>{task.description}</p>
                  <div className="ss-task-meta">
                    <span className="ss-task-avatar">{task.initials}</span>
                    <span>
                      {stage === "Done" ? (
                        <Check size={10} />
                      ) : (
                        <CalendarDays size={10} />
                      )}{" "}
                      Jun {task.due}
                    </span>
                  </div>
                  <div className="ss-move">
                    {index > 0 ? (
                      <button
                        aria-label={`Move ${task.title} to ${stages[index - 1]}`}
                        onClick={() => moveTask(task.id, stages[index - 1])}
                      >
                        <ArrowLeft size={11} />
                        {stages[index - 1]}
                      </button>
                    ) : (
                      <span />
                    )}
                    {index < 2 ? (
                      <button
                        aria-label={`Move ${task.title} to ${stages[index + 1]}`}
                        onClick={() => moveTask(task.id, stages[index + 1])}
                      >
                        {stages[index + 1]}
                        <ArrowRight size={11} />
                      </button>
                    ) : null}
                  </div>
                </article>
              ))}
            {!tasks.some((t) => t.stage === stage) && (
              <p className="ss-empty">A little room for what’s next.</p>
            )}
          </section>
        ))}
      </div>
    </div>
  );

  return (
    <div
      className={`ss-root ${className}`}
      style={
        {
          "--ss-accent": accentColor,
          "--ss-warm": warmColor,
          "--ss-canvas": backgroundColor,
        } as CSSProperties
      }
    >
      <style>{styles}</style>
      <div className="ss-wrap">
        <header className="ss-topbar" inert={adding}>
          <div className="ss-brand">
            <span className="ss-mark" aria-hidden="true" />
            {brandName}
            <span
              style={{
                fontSize: 10,
                color: "#99939f",
                letterSpacing: 0,
                fontWeight: 400,
              }}
            >
              {" "}
              / workspace
            </span>
          </div>
          <div className="ss-nav" role="tablist" aria-label="Dashboard views">
            {(
              [
                { key: "overview", label: "Overview", icon: LayoutGrid },
                { key: "calendar", label: "Calendar", icon: CalendarDays },
                { key: "board", label: "Board", icon: Columns3 },
              ] as const
            ).map((item, index) => (
              <button
                key={item.key}
                id={`${id}-tab-${item.key}`}
                role="tab"
                aria-selected={view === item.key}
                aria-controls={`${id}-panel`}
                tabIndex={view === item.key ? 0 : -1}
                onClick={() => goTo(item.key)}
                onKeyDown={(event) => {
                  if (
                    !["ArrowRight", "ArrowLeft", "Home", "End"].includes(
                      event.key,
                    )
                  )
                    return;
                  event.preventDefault();
                  const next =
                    event.key === "Home"
                      ? 0
                      : event.key === "End"
                        ? 2
                        : (index + (event.key === "ArrowRight" ? 1 : 2)) % 3;
                  const target = (["overview", "calendar", "board"] as View[])[
                    next
                  ];
                  goTo(target);
                  document.getElementById(`${id}-tab-${target}`)?.focus();
                }}
              >
                <item.icon size={14} />
                {item.label}
              </button>
            ))}
          </div>
          <div className="ss-avatar" aria-label="Demo workspace">
            SS
          </div>
        </header>
        <main inert={adding}>
          <div className="ss-heading">
            <div>
              <span className="ss-kicker">
                <Sun size={12} /> A fresh perspective
              </span>
              <h1>
                {view === "overview"
                  ? "A good day to grow."
                  : view === "calendar"
                    ? "Every day tells a story."
                    : "Big ideas. Small steps."}
              </h1>
              <p>
                {view === "overview"
                  ? "Your business, with a little more clarity."
                  : view === "calendar"
                    ? "A month of moments, all in one place."
                    : "The summer edit · your team’s next chapter."}
              </p>
            </div>
            <div className="ss-heading-tools">
              {view === "overview" ? (
                <label className="ss-select">
                  <select
                    aria-label="Reporting period"
                    value={period}
                    onChange={(event) => {
                      setPeriod(Number(event.target.value));
                      setChannel(null);
                    }}
                  >
                    <option value={28}>June 1–28, 2026</option>
                    <option value={14}>June 15–28, 2026</option>
                    <option value={7}>June 22–28, 2026</option>
                  </select>
                  <ChevronDown size={13} />
                </label>
              ) : (
                <span className="ss-kicker">June 2026 · demo workspace</span>
              )}
              {view === "overview" && (
                <button
                  className="ss-icon-button"
                  aria-label="Download selected period as CSV"
                  onClick={exportReport}
                >
                  <ArrowDownToLine size={16} />
                </button>
              )}
            </div>
          </div>
          <div
            role="tabpanel"
            id={`${id}-panel`}
            aria-labelledby={`${id}-tab-${view}`}
            tabIndex={0}
          >
            {view === "overview"
              ? overview
              : view === "calendar"
                ? calendar
                : board}
          </div>
        </main>
        <footer className="ss-bottom" inert={adding}>
          <span>
            <span
              className="ss-mark"
              style={{
                width: 18,
                height: 18,
                transform: "scale(.5)",
                transformOrigin: "0 0",
                marginRight: -6,
              }}
              aria-hidden="true"
            />
            {brandName} · Made for a brighter day.
          </span>
          <span>Fictional demo data · No live connections</span>
        </footer>
        <div
          role="status"
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            padding: 0,
            margin: -1,
            overflow: "hidden",
            clipPath: "inset(50%)",
          }}
        >
          {notice}
        </div>
        {adding && (
          <div
            className="ss-dialog-backdrop"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeDialog();
            }}
          >
            <section
              className="ss-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${id}-dialog-title`}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  closeDialog();
                  return;
                }
                if (event.key === "Tab") {
                  const nodes = Array.from(
                    event.currentTarget.querySelectorAll<HTMLElement>(
                      "button:not(:disabled),input",
                    ),
                  );
                  const first = nodes[0],
                    last = nodes[nodes.length - 1];
                  if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last?.focus();
                  } else if (
                    !event.shiftKey &&
                    document.activeElement === last
                  ) {
                    event.preventDefault();
                    first?.focus();
                  }
                }
              }}
            >
              <div className="ss-card-head">
                <h2 id={`${id}-dialog-title`}>Start with an idea.</h2>
                <button
                  className="ss-icon-button"
                  aria-label="Close new idea"
                  onClick={closeDialog}
                >
                  <X size={17} />
                </button>
              </div>
              <p>A small first step for the summer board.</p>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const value = title.trim();
                  if (!value) return;
                  setTasks((current) => [
                    ...current,
                    {
                      id: `task-${Date.now()}`,
                      title: value,
                      category: "Idea",
                      stage: "Ideas",
                      initials: "YOU",
                      due: 28,
                      description: "A new idea, ready to take shape.",
                    },
                  ]);
                  setNotice(`${value} added to Ideas.`);
                  setTitle("");
                  closeDialog();
                }}
              >
                <label>
                  Idea name
                  <input
                    autoFocus
                    required
                    maxLength={100}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    placeholder="What would you like to create?"
                  />
                </label>
                <button
                  type="submit"
                  className="ss-gradient-button"
                  disabled={!title.trim()}
                >
                  <Plus size={15} /> Add to ideas
                </button>
              </form>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
