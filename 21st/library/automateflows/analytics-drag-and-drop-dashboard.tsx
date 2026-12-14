// @ts-nocheck
"use client";

/**
 * Analytics Drag and Drop Dashboard
 *
 * A four-page analytics dashboard (Analytics, Audience, Revenue, Retention) in liquid glass,
 * with GSAP motion: DrawSVG line reveals, MorphSVG range changes, 3D extruded bars, a draggable
 * heatmap globe and a flowing Sankey. A "More" menu lists pages that ship in the full template
 * (Products, Command Center, Reports) as locked previews with a purchase link.
 *
 * The charts are drawn imperatively into each page (SVG + GSAP) and every listener, observer and
 * ticker is torn down when the page changes or the component unmounts. Cards retain their chart
 * DOM when reordered. Each page keeps its own saved arrangement under the board's storage key.
 * Sample data is seeded, so every render shows the same numbers.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { inflateSync, strFromU8 } from "fflate";
import "@fontsource-variable/manrope";

import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { geoCentroid, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";

if (typeof window !== "undefined") gsap.registerPlugin(DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin);

const d3 = { geoOrthographic, geoPath, geoGraticule10, geoCentroid };
const topojson = { feature };

/* ------------------------------------------------------------------ */
/* Styles (scoped under .glass-drag-dashboard)                          */
/* ------------------------------------------------------------------ */
// The chart stylesheet is losslessly packed to fit the registry. It is decoded
// synchronously once, before the first paint. CSS contains the editable text.
const chartStyleBytes = Uint8Array.from(atob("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"), c => c.charCodeAt(0));
const CSS = strFromU8(inflateSync(chartStyleBytes));

/* Page markup. Element hooks use data-k; the charts are drawn into them on mount. */
const MARKUP = {
  analytics: `<header class="toolbar" data-k="toolbar"><div><h1>Analytics</h1><p>Company-wide figures across every product and plan</p></div><div class="controls"></div></header><div class="stack"><div class="row-a"><article class="card glass" data-tilt="3" aria-label="Total Visitors"><div class="card-head"><div><h2>Total Visitors</h2><p class="sub">January – June 2026</p></div></div><div class="ring-box" data-k="ringBox" role="img"></div><div class="v-note" data-k="vNote"></div></article><article class="card glass" data-tilt="1.5" aria-label="Budgets — Consolidated"><div class="card-head"><div><h2>Budgets — Consolidated</h2><p class="sub">Last 3 months · USD</p></div><div class="devices glass" role="group" aria-label="Budget by device" data-k="devices"></div></div><div class="b-cap"><span class="key"><i></i><span data-k="bKey">All devices</span></span><span><span data-k="bWhen">Total</span><b data-k="bVal">$0</b></span></div><div class="b-chart" data-k="bChart" role="slider" tabindex="0" aria-label="Inspect budget periods"></div><div class="b-axis" aria-hidden="true"><span>Aug 19</span><span>Sep 19</span><span>Oct 19</span><span>Nov 18</span></div><details class="twin"><summary>Show data table</summary><div data-k="bTable"></div></details></article></div><section class="grid-4" data-k="readings" style="margin-bottom:0"></section><div class="row-c"><article class="card glass" data-tilt="1.5" aria-label="Performance radar"><div class="rd-head"><h2>Performance radar</h2><span>Score out of 100</span></div><div class="seg glass full" role="group" aria-label="Highlighted radar series" data-k="rdSeg"><span class="pill" aria-hidden="true"></span></div><div class="rd-legend" data-k="rdLegend" aria-hidden="true"></div><svg class="rd-svg" data-k="rdSvg" viewBox="0 0 330 210" role="group" aria-label="Radar scores by axis"></svg><div class="rd-foot"><output data-k="rdOut" aria-live="off"></output><label><input type="checkbox" data-k="rdFill"> Fill area</label></div></article><article class="card glass" data-tilt="1.5" aria-label="Monthly device overview"><div class="ov-head"><div><h2>Overview</h2><p>Monthly sessions by device · 2025</p></div><select class="ov-select" data-k="ovFilter" aria-label="Filter overview by device"><option>All</option><option>Desktop</option><option>Mobile</option><option>Tablet</option></select></div><div class="ov-body"><div class="ov-ticks" data-k="ovTicks" aria-hidden="true"></div><div class="ov-months" data-k="ovMonths" role="group" aria-label="Monthly sessions"></div></div><div class="ov-legend" data-k="ovLegend" aria-label="Device series"></div><div class="ov-break" data-k="ovBreak" aria-live="off"></div></article></div></div>`,
  audience: `<header class="toolbar" data-k="toolbar"><div><h1>Audience</h1><p data-k="rangeText">Nov 24 – Nov 30, 2026</p></div><div class="controls"><div class="seg glass" role="group" aria-label="Date range" data-k="seg"><span class="pill" aria-hidden="true"></span><button type="button" data-range="7" aria-pressed="true">7d</button><button type="button" data-range="14" aria-pressed="false">14d</button><button type="button" data-range="30" aria-pressed="false">30d</button></div></div></header><section class="grid-4"><article class="card glass tile" data-tilt="6"><div class="label">Active subscribers</div><div class="value" data-k="tAct">0</div><div data-k="dAct"></div><svg class="spark" data-k="sAct" aria-hidden="true"></svg></article><article class="card glass tile" data-tilt="6"><div class="label">New subscribers</div><div class="value" data-k="tNew">0</div><div data-k="dNew"></div><svg class="spark" data-k="sNew" aria-hidden="true"></svg></article><article class="card glass tile" data-tilt="6"><div class="label">Trials started</div><div class="value" data-k="tTri">0</div><div data-k="dTri"></div><svg class="spark" data-k="sTri" aria-hidden="true"></svg></article><article class="card glass tile" data-tilt="6"><div class="label">Countries</div><div class="value" data-k="tCty">0</div><div class="note" data-k="nCty"></div></article></section><div class="stack"><article class="card glass" data-tilt="0"><div class="card-head"><div><h2>Where new subscribers are</h2><p class="sub">Share of new subscribers by country. Drag to spin the globe, or pick a country to fly to it.</p></div></div><div class="geo"><div><div class="globe-wrap" data-k="globeWrap" tabindex="0" role="img" aria-label="Globe showing new subscribers by country. Arrow keys spin it."><div class="tip" data-k="globeTip"></div></div><div class="geo-legend" data-k="geoLegend" aria-hidden="true"></div></div><div class="rank"><h3>Top countries</h3><div data-k="rankList"></div></div></div><details class="twin"><summary>Show data table</summary><div data-k="geoTable"></div></details></article><article class="card glass" data-tilt="1.2"><div class="card-head"><div><h2>Subscriber journey</h2><p class="sub">Where trials came from, the plan they picked, and what happened next</p></div></div><div class="chart-wrap" data-k="skWrap" role="img" aria-label="Flow from traffic source to plan to outcome" style="margin-top:14px"><div class="tip" data-k="skTip"></div></div><details class="twin"><summary>Show data table</summary><div data-k="skTable"></div></details></article></div>`,
  revenue: `<header class="toolbar" data-k="toolbar"><div><h1>Revenue</h1><p data-k="rangeText">Nov 24 – Nov 30, 2026</p></div><div class="controls"><div class="seg glass" role="group" aria-label="Date range" data-k="seg"><span class="pill" aria-hidden="true"></span><button type="button" data-range="7" aria-pressed="true">7d</button><button type="button" data-range="14" aria-pressed="false">14d</button><button type="button" data-range="30" aria-pressed="false">30d</button></div></div></header><section class="grid-4"><article class="card glass tile" data-tilt="6"><div class="label">Revenue</div><div class="value" data-k="tRev">$0</div><div data-k="dRev"></div><svg class="spark" data-k="sRev" aria-hidden="true"></svg></article><article class="card glass tile" data-tilt="6"><div class="label">Orders</div><div class="value" data-k="tOrd">0</div><div data-k="dOrd"></div><svg class="spark" data-k="sOrd" aria-hidden="true"></svg></article><article class="card glass tile" data-tilt="6"><div class="label">Average order</div><div class="value" data-k="tAov">$0</div><div data-k="dAov"></div><svg class="spark" data-k="sAov" aria-hidden="true"></svg></article><article class="card glass tile" data-tilt="6"><div class="label">Visit to paid</div><div class="value" data-k="tConv">0%</div><div data-k="dConv"></div><svg class="spark" data-k="sConv" aria-hidden="true"></svg></article></section><div class="stack"><article class="card glass" data-tilt="1.5"><div class="card-head"><div><h2>Revenue</h2><p class="sub">Daily revenue across all plans, after refunds</p></div><div class="legend" aria-hidden="true"><span><i class="now"></i>This period</span><span><i class="prev"></i><span data-k="prevLegend">Previous 7 days</span></span></div></div><div class="hero"><div class="big" data-k="revHero">$0</div><div class="chips"><span class="delta chip-plain" data-k="revNote">7-day total</span><span data-k="revDelta"></span><span class="delta chip-plain" data-k="revBest"></span></div></div><div class="chart-wrap" data-k="revWrap" tabindex="0" role="img" aria-label="Daily revenue chart. Use the arrow keys to read each day."><div class="end-pill" data-k="revPill"></div><div class="tip" data-k="revTip"></div></div><details class="twin"><summary>Show data table</summary><div data-k="revTable"></div></details></article><div class="grid-2"><article class="card glass" data-tilt="2"><div class="card-head"><div><h2>Revenue by plan</h2><p class="sub">What each plan brought in per day</p></div><div class="legend" aria-hidden="true"><span><i class="sw p1"></i>Starter</span><span><i class="sw p2"></i>Pro</span><span><i class="sw p3"></i>Team</span></div></div><div class="chart-wrap" data-k="planWrap" tabindex="0" role="img" aria-label="Revenue by plan per day, stacked columns" style="margin-top:16px"><div class="tip" data-k="planTip"></div></div><details class="twin"><summary>Show data table</summary><div data-k="planTable"></div></details></article><article class="card glass" data-tilt="2"><div class="card-head"><div><h2>Conversion funnel</h2><p class="sub">From first visit to paying customer</p></div></div><div class="chart-wrap" data-k="funnelWrap" role="img" aria-label="Conversion funnel" style="margin-top:18px"><div class="tip" data-k="funnelTip"></div></div></article></div><div class="grid-2 even"><article class="card glass" data-tilt="2"><div class="card-head"><div><h2>Revenue by channel</h2><p class="sub">Where paying customers came from</p></div></div><div class="chart-wrap" data-k="chanWrap" role="img" aria-label="Revenue by channel donut" style="margin-top:14px"><div class="tip" data-k="chanTip"></div></div></article><article class="card glass" data-tilt="2"><div class="card-head"><div><h2>November goal</h2><p class="sub">Revenue for the whole month. The date range doesn't change this one.</p></div></div><div class="goal"><div data-k="goalWrap" role="img" aria-label="November revenue against goal"></div><div class="stat-list"><div><div class="k">Revenue in November</div><div class="v" data-k="gMtd">$0</div></div><div><div class="k">Goal</div><div class="v" data-k="gGoal">$0</div></div><div><div class="k" data-k="gGapK">Short of goal</div><div class="v" data-k="gGap">$0</div></div></div></div></article></div></div>`,
  retention: `<header class="toolbar" data-k="toolbar"><div><h1>Retention insights</h1><p data-k="rangeText">Nov 24 – Nov 30, 2026</p></div><div class="controls"><div class="seg glass" role="group" aria-label="Date range" data-k="seg"><span class="pill" aria-hidden="true"></span><button type="button" data-range="7" aria-pressed="true">7d</button><button type="button" data-range="14" aria-pressed="false">14d</button><button type="button" data-range="30" aria-pressed="false">30d</button></div></div></header><section class="grid-3"><article class="card glass tile" data-tilt="6"><div class="label">Cancellations</div><div class="value" data-k="tCancel">0</div><div data-k="dCancel"></div></article><article class="card glass tile" data-tilt="6"><div class="label">Win-backs</div><div class="value" data-k="tWin">0</div><div data-k="dWin"></div></article><article class="card glass tile" data-tilt="6"><div class="label">Net subscribers lost</div><div class="value" data-k="tNet">0</div><div data-k="dNet"></div></article></section><div class="stack"><article class="card glass" data-tilt="1.5"><div class="card-head"><div><h2>Churn trend</h2><p class="sub">Rolling 30-day subscriber churn, blended across plans</p></div><div class="legend" aria-hidden="true"><span><i></i>This period</span><span><i class="prev"></i><span data-k="prevLegend">Previous 7 days</span></span><span><i class="target"></i>Target</span></div></div><div class="hero"><div class="big" data-k="heroValue">0.0%</div><div class="chips"><span class="delta chip-plain" data-k="heroNote">7-day average</span><span data-k="heroDelta"></span><span class="delta chip-plain">Target ≤ 4.0%</span></div></div><div class="chart-wrap" data-k="churnWrap" tabindex="0" role="img" aria-label="Churn trend chart"><div class="end-pill" data-k="endPill"></div><div class="tip" data-k="churnTip"></div></div><details class="twin"><summary>Show data table</summary><div data-k="churnTable"></div></details></article><article class="card glass" data-tilt="1.5"><div class="card-head"><div><h2 data-k="barsTitle">At risk, cancelled and won back</h2><p class="sub" data-k="barsSub">Subscribers flagged as likely to cancel, how many did, and how many win-back offers recovered</p></div><div class="head-tools"><div class="legend" data-k="barsLegend" aria-hidden="true"></div><div class="dd" data-k="viewDD"><button class="dd-btn glass" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="Chart type"><span data-k="ddValue">Mixed</span><svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><ul class="dd-menu glass" role="listbox" tabindex="-1" aria-label="Chart type" hidden><li role="option" data-k="ixd-opt-bars" data-view="bars" data-label="Bars" aria-selected="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M12 20V5M19 20v-7"/></svg><span><b>Bars</b><small>Cancellations per day</small></span></li><li role="option" data-k="ixd-opt-mixed" data-view="mixed" data-label="Mixed" aria-selected="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-6M12 20v-9M19 20v-5M4 9l5-3 5 4 6-5"/></svg><span><b>Mixed</b><small>At risk, cancelled, won back</small></span></li><li role="option" data-k="ixd-opt-donut" data-view="donut" data-label="Donut" aria-selected="false"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 4v4.5M19.5 15l-4.2-1.6"/></svg><span><b>Donut</b><small>Share by reason</small></span></li><li role="option" data-k="ixd-opt-ranked" data-view="ranked" data-label="Ranked" aria-selected="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h15M4 12h10M4 18h6"/></svg><span><b>Ranked</b><small>Top reasons, horizontal</small></span></li></ul></div></div></div><div class="chart-wrap" data-k="barsWrap" tabindex="0" role="img" aria-label="Cancellations per day chart" style="margin-top:18px"><div class="tip" data-k="barsTip"></div></div></article></div>`,
};

/* ------------------------------------------------------------------ */
/* Shared chart helpers, bound to one page host                         */
/* ------------------------------------------------------------------ */
function makeKit(host, reduceMotion, listen, ready) {
  const dur = s => (reduceMotion ? 0 : s);
  const q = gsap.utils.selector(host);
const NS = "http://www.w3.org/2000/svg";
const el = (tag, attrs = {}, parent) => {
 const n = document.createElementNS(NS, tag);
 for (const k in attrs) n.setAttribute(k, attrs[k]);
 if (parent) parent.appendChild(n);
 return n;
};
function mulberry32(a) {
 return () => {
 a |= 0; a = (a + 0x6d2b79f5) | 0;
 let t = Math.imul(a ^ (a >>> 15), 1 | a);
 t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
 return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
 };
}
const gaussFrom = rand => () => { let u = 0, v = 0; while (!u) u = rand(); while (!v) v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
function tangents(v) {
 const n = v.length, m = [], t = new Array(n);
 if (n < 2) return [0];
 for (let i = 0; i < n - 1; i++) m.push(v[i + 1] - v[i]);
 t[0] = m[0]; t[n - 1] = m[n - 2];
 for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
 for (let i = 0; i < n - 1; i++) {
 if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
 const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
 if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
 }
 return t;
}
function smooth(xs, ys) {
 const t = tangents(ys);
 let d = `M${xs[0].toFixed(2)},${ys[0].toFixed(2)}`;
 for (let i = 0; i < xs.length - 1; i++) {
 const dx = (xs[i + 1] - xs[i]) / 3;
 d += `C${(xs[i] + dx).toFixed(2)},${(ys[i] + t[i] / 3).toFixed(2)} ${(xs[i + 1] - dx).toFixed(2)},${(ys[i + 1] - t[i + 1] / 3).toFixed(2)} ${xs[i + 1].toFixed(2)},${ys[i + 1].toFixed(2)}`;
 }
 return d;
}
const labelIdx = (n, width, minGap = 64) => {
 const fit = Math.max(2, Math.floor(width / minGap));
 const step = Math.max(1, Math.ceil((n - 1) / (fit - 1)));
 const out = [];
 for (let i = n - 1; i >= 0; i -= step) out.unshift(i);
 return out;
};
function niceScale(max) {
 if (max <= 0) return { max: 1, step: 1 };
 const raw = max / 4, p = Math.pow(10, Math.floor(Math.log10(raw)));
 const step = [1, 2, 2.5, 5, 10].map(m => m * p).find(s => s >= raw);
 return { max: Math.ceil(max / step) * step, step };
}
const fmtDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const fmtLong = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
const compact = v => {
 const a = Math.abs(v);
 if (a >= 1e6) return (v / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, "") + "M";
 if (a >= 1e4) return Math.round(v / 1e3) + "K";
 if (a >= 1e3) return (v / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
 return Math.round(v).toLocaleString("en-US");
};
const fmt = {
 int: v => Math.round(v).toLocaleString("en-US"),
 money: v => "$" + Math.round(v).toLocaleString("en-US"),
 moneyC: v => "$" + compact(v),
 money2: v => "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
 pct: (v, d = 1) => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) + "%",
 compact,
};
const counters = new WeakMap();
function countTo(node, to, f = fmt.int) {
 const st = counters.get(node) || { v: 0 };
 counters.set(node, st);
 gsap.to(st, { v: to, duration: dur(1.2), ease: "power3.out", overwrite: true, onUpdate: () => { node.textContent = f(st.v); } });
 if (reduceMotion) node.textContent = f(to);
}
const arrowUp = `<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5 8.5 3M4 3h4.5v4.5"/></svg>`;
const arrowDown = `<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3.5 8.5 9M8.5 4.5V9H4"/></svg>`;
function delta(node, diff, upIsGood, text, label) {
 if (!diff) { node.innerHTML = `<span class="delta"><span class="vs">No change ${label}</span></span>`; return; }
 const good = (diff > 0) === upIsGood;
 node.innerHTML = `<span class="delta ${good ? "good" : "bad"}">${diff > 0 ? arrowUp : arrowDown}${diff > 0 ? "+" : "−"}${text} <span class="vs">${label}</span></span>`;
 gsap.from(node.firstElementChild, { opacity: 0, x: -6, duration: dur(.4), ease: "power2.out" });
}
function makeTip(tip, wrap) {
 const qx = gsap.quickTo(tip, "x", { duration: dur(.25), ease: "power3.out" });
 const qy = gsap.quickTo(tip, "y", { duration: dur(.25), ease: "power3.out" });
 let shown = false;
 return {
 show(html, x, y) {
  tip.innerHTML = html;
  const w = tip.offsetWidth, h = tip.offsetHeight, W = wrap.clientWidth;
  let tx = x + 16; if (tx + w > W) tx = x - w - 16; if (tx < 0) tx = Math.max(0, Math.min(W - w, x - w / 2));
  const ty = Math.max(-8, y - h - 14);
  if (!shown) { gsap.set(tip, { x: tx, y: ty }); gsap.to(tip, { opacity: 1, duration: dur(.18) }); shown = true; }
  qx(tx); qy(ty);
 },
 hide() { if (shown) gsap.to(tip, { opacity: 0, duration: dur(.18) }); shown = false; },
 };
}
function initRange(seg, onChange) {
 const pill = seg.querySelector(".pill");
 const place = b => gsap.set(pill, { x: b.offsetLeft, width: b.offsetWidth });
 seg.querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => {
 if (btn.getAttribute("aria-pressed") === "true") return;
 const was = seg.querySelector('[aria-pressed="true"]');
 seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === btn));
 const left = Math.min(was.offsetLeft, btn.offsetLeft), right = Math.max(was.offsetLeft + was.offsetWidth, btn.offsetLeft + btn.offsetWidth);
 gsap.timeline({ defaults: { overwrite: "auto" } })
  .to(pill, { x: left, width: right - left, scaleY: .86, duration: dur(.18), ease: "power2.in" })
  .to(pill, { x: btn.offsetLeft, width: btn.offsetWidth, scaleY: 1, duration: dur(.6), ease: "elastic.out(1, .6)" });
 onChange(+btn.dataset.range);
 }));
 listen(window, "resize", () => place(seg.querySelector('[aria-pressed="true"]')));
 return { place: () => place(seg.querySelector('[aria-pressed="true"]')) };
}
function initTilt() {
 host.querySelectorAll(".card").forEach(card => {
 const max = +card.dataset.tilt || 0;
 gsap.set(card, { transformPerspective: 1000 });
 const rx = gsap.quickTo(card, "rotationX", { duration: .6, ease: "power3.out" });
 const ry = gsap.quickTo(card, "rotationY", { duration: .6, ease: "power3.out" });
 card.addEventListener("pointermove", e => {
  const b = card.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
  card.style.setProperty("--mx", x + "px"); card.style.setProperty("--my", y + "px");
  if (!reduceMotion && max) { rx((.5 - y / b.height) * max); ry((x / b.width - .5) * max); }
 });
 card.addEventListener("pointerleave", () => { if (max) { rx(0); ry(0); } });
 });
}
function entrance(then) {
 ready(() => {
 if (!reduceMotion) {
  gsap.timeline()
  .from(q("[data-k=\"toolbar\"]"), { y: -12, opacity: 0, duration: .6, ease: "power3.out" }, .05)
  .from(q(".tile"), { rotationX: -55, y: 50, opacity: 0, transformOrigin: "50% 100%", duration: 1, ease: "power3.out", stagger: .07 }, .1)
  .from(q(".stack > .card, .stack > .grid-2 > .card"), { rotationX: 22, y: 70, scale: .96, opacity: 0, transformOrigin: "50% 0%", duration: 1.1, ease: "power3.out", stagger: .1 }, .25)
  ;
 }
 then();
 });
}
function sparkline(svg, values) {
 const W = svg.clientWidth || 200, H = 34, n = values.length;
 const lo = Math.min(...values), hi = Math.max(...values), span = hi - lo || 1;
 const xs = values.map((_, i) => 2 + (W - 8) * i / (n - 1));
 const ys = values.map(v => 4 + (H - 8) * (1 - (v - lo) / span));
 svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
 svg.innerHTML = "";
 const p = el("path", { class: "spark-now", d: smooth(xs, ys) }, svg);
 const dot = el("circle", { class: "spark-dot", cx: xs[n - 1], cy: ys[n - 1], r: 3.5 }, svg);
 gsap.fromTo(p, { drawSVG: "0%" }, { drawSVG: "100%", duration: dur(1.1), ease: "power2.inOut", onComplete: () => { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; } });
 gsap.from(dot, { scale: 0, transformOrigin: "50% 50%", duration: dur(.4), delay: dur(1), ease: "back.out(3)" });
}
const sum = (a, k) => a.reduce((s, d) => s + (k ? d[k] : d), 0);
function apportion(total, shares) {
 const raw = shares.map(s => s * total), out = raw.map(Math.floor);
 let left = Math.round(total) - out.reduce((a, b) => a + b, 0);
 raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) out[i]++; });
 return out;
}
return { el, NS, mulberry32, gaussFrom, tangents, smooth, labelIdx, niceScale, fmtDay, fmtLong, fmt, countTo, delta, makeTip, initRange, initTilt, entrance, sparkline, sum, apportion, reduceMotion, dur };
}

/* ------------------------------------------------------------------ */
/* Analytics page                                                  */
/* ------------------------------------------------------------------ */
function mountAnalytics(host, IX) {
  const { svgScope } = IX;
  const $ = k => host.querySelector('[data-k="' + k + '"]');
  const { listen, tick, q, ready } = IX;
  const ResizeObserver = IX.RO, IntersectionObserver = IX.IO;
const { el, initTilt, reduceMotion, dur } = IX;
const count = new Intl.NumberFormat("en-US");
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
function allocate(total, weights) {
 const ws = weights.reduce((s, v) => s + v, 0);
 let prev = 0, acc = 0;
 return weights.map(w => { acc += w; const next = Math.round(acc / ws * total), v = next - prev; prev = next; return v; });
}
const BW = [55, 40, 62, 48, 70, 38, 66, 52, 75, 44, 60, 50, 80, 42, 58, 68, 46, 72, 54, 64, 38, 76, 50, 60, 44, 70, 56, 62];
const consolidated = allocate(49838, BW), desktop = allocate(24828, BW.map((w, i) => w * (1 + .14 * Math.sin(i * 1.7))));
const monthDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const start = Date.UTC(2026, 7, 19), end = Date.UTC(2026, 10, 18), DAY = 864e5, dayCount = 1 + (end - start) / DAY;
const budget = consolidated.map((total, i) => {
 const from = new Date(start + Math.floor(i * dayCount / BW.length) * DAY), to = new Date(start + (Math.floor((i + 1) * dayCount / BW.length) - 1) * DAY);
 const label = monthDay.format(from) + "–" + (from.getUTCMonth() === to.getUTCMonth() ? to.getUTCDate() : monthDay.format(to));
 return { label, "All devices": total, Desktop: desktop[i], Mobile: total - desktop[i] };
});
const visitors = { current: 1260, previous: 1198, goal: 2000 };
const engagement = [
 { id: "sessions", label: "Sessions", current: 6132, previous: 5626, unit: "count" },
 { id: "pageViews", label: "Page Views", current: 11236, previous: 10804, unit: "count" },
 { id: "duration", label: "Avg. Session", current: 246, previous: 202, unit: "seconds" },
 { id: "bounce", label: "Bounce Rate", current: 41.2, previous: 42.5, unit: "percent" },
];
const AXES = ["Revenue", "Leads", "Conversion", "Support", "Retention", "Automation"];
const PROFILES = {
 Revenue: { color: "var(--cat-3)", scores: [70, 60, 82, 45, 52, 68] },
 Support: { color: "var(--cat-4)", scores: [46, 72, 54, 78, 68, 50] },
 Automation: { color: "var(--cat-1)", scores: [32, 28, 37, 24, 44, 30] },
};
const DEVICES = ["Desktop", "Mobile", "Tablet"];
const MONTHS = [
 ["Jan", 1800, 1296, 720], ["Feb", 2880, 1944, 864], ["Mar", 1980, 1440, 648], ["Apr", 2448, 1800, 1008],
 ["May", 1728, 1584, 792], ["Jun", 2808, 2088, 1080], ["Jul", 1440, 1152, 576], ["Aug", 3312, 2376, 648],
 ["Sep", 2304, 1728, 792], ["Oct", 1944, 1656, 720], ["Nov", 2880, 2160, 1080], ["Dec", 1080, 792, 504],
].map(([month, Desktop, Mobile, Tablet]) => ({ month, Desktop, Mobile, Tablet }));
const sessionsFor = (row, f) => (f === "All" ? row.Desktop + row.Mobile + row.Tablet : row[f]);
const ICON = {
 up: '<svg viewBox="0 0 24 24"><path d="M7 17 17 7M8 7h9v9"/></svg>',
 down: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 8v9H8"/></svg>',
 arrUp: '<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
 arrDown: '<svg viewBox="0 0 24 24"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>',
 sessions: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6h4.5"/></svg>',
 pageViews: '<svg viewBox="0 0 24 24"><path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/></svg>',
 duration: '<svg viewBox="0 0 24 24"><path d="M10 2h4M12 14l3-3"/><circle cx="12" cy="14" r="8"/></svg>',
 bounce: '<svg viewBox="0 0 24 24"><path d="m16 17 5-5-5-5M21 12H9M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/></svg>',
 desktop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
 mobile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/></svg>',
};
const tween = (node, to, f, delay = 0) => {
 const st = { v: 0 };
 if (reduceMotion) { node.textContent = f(to); return; }
 gsap.to(st, { v: to, duration: 1.3, delay, ease: "power3.out", onUpdate: () => { node.textContent = f(st.v); } });
};
function visitorsPanel() {
 const change = (visitors.current / visitors.previous - 1) * 100, goalPct = Math.round(visitors.current / visitors.goal * 100);
 const box = $("ringBox");
 box.setAttribute("aria-label", `${count.format(visitors.current)} visitors, ${goalPct}% of the ${count.format(visitors.goal)} visitor goal`);
 box.innerHTML = `<svg viewBox="0 0 124 130" aria-hidden="true">
 <defs><linearGradient id="${svgScope}ringG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--cat-1)"/><stop offset="1" style="stop-color:color-mix(in srgb, var(--cat-1) 70%, #0b2a55)"/></linearGradient></defs>
 <circle cx="62" cy="66" r="50" fill="none" stroke-width="13" style="stroke:var(--cat-1);opacity:.1"/>
 <circle cx="62" cy="62" r="50" fill="none" stroke-width="13" style="stroke:var(--cat-1);opacity:.14"/>
 <circle class="rv" cx="62" cy="66" r="50" fill="none" stroke-width="13" stroke-linecap="round" transform="rotate(-90 62 66)" style="stroke:var(--cat-1)"/>
 <circle class="rv" cx="62" cy="66" r="50" fill="none" stroke-width="13" stroke-linecap="round" transform="rotate(-90 62 66)" stroke="#000" opacity=".3"/>
 <circle class="rv" cx="62" cy="62" r="50" fill="none" stroke-width="13" stroke-linecap="round" transform="rotate(-90 62 62)" stroke="url(#${svgScope}ringG)"/>
 <circle class="rv" cx="62" cy="62" r="54.5" fill="none" stroke-width="2" stroke-linecap="round" transform="rotate(-90 62 62)" stroke="#fff" opacity=".6"/>
 </svg><div class="center"><strong data-k="vCount">0</strong><small>Visitors</small></div>`;
 $("vNote").innerHTML = `<span class="up ${change < 0 ? "down" : ""}">${change < 0 ? ICON.down : ICON.up}${change.toFixed(1)}% <span>vs. prior 6 months</span></span><small>${goalPct}% of ${count.format(visitors.goal)} goal</small>`;
 const rings = box.querySelectorAll(".rv");
 gsap.fromTo(rings, { drawSVG: "0%" }, { drawSVG: `0% ${goalPct}%`, duration: dur(1.6), ease: "power3.inOut", delay: dur(.5) });
 tween($("vCount"), visitors.current, v => count.format(Math.round(v)), .5);
 if (!reduceMotion) gsap.from(box.querySelector("svg"), { rotationX: 55, transformPerspective: 500, scale: .85, duration: 1.4, ease: "power3.out", delay: .3 });
}
function budgetPanel() {
 let device = "All devices", selected = null;
 const chart = $("bChart"), last = budget.length - 1;
 const total = name => budget.reduce((s, p) => s + p[name], 0);
 const ceilingFor = peak => { const step = peak > 2000 ? 500 : peak > 400 ? 100 : peak > 80 ? 20 : 5; return Math.max(step, Math.ceil(peak / step) * step); };
 const bars = budget.map(() => { const b = document.createElement("span"); b.className = "b-bar"; b.setAttribute("aria-hidden", "true"); chart.appendChild(b); return b; });
 const devWrap = $("devices");
 const btns = [["Desktop", ICON.desktop], ["Mobile", ICON.mobile]].map(([name, icon]) => {
 const b = document.createElement("button");
 b.type = "button"; b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", `${name} budget, total ${money.format(total(name))}`);
 b.innerHTML = `<span>${icon}${name}</span><strong>${count.format(total(name))}</strong>`;
 b.addEventListener("click", () => { device = device === name ? "All devices" : name; selected = null; paint(true); });
 devWrap.appendChild(b); return [name, b];
 });
 function caption() {
 const cur = budget[selected ?? last];
 $("bKey").textContent = device;
 $("bWhen").textContent = selected === null ? "Total" : cur.label;
 $("bVal").textContent = money.format(selected === null ? total(device) : cur[device]);
 chart.setAttribute("aria-valuemin", 1); chart.setAttribute("aria-valuemax", budget.length); chart.setAttribute("aria-valuenow", (selected ?? last) + 1);
 chart.setAttribute("aria-valuetext", `${cur.label}, ${device}, ${money.format(cur[device])}`);
 chart.classList.toggle("inspecting", selected !== null);
 bars.forEach((b, i) => b.classList.toggle("on", i === selected));
 }
 function paint(animate, intro) {
 btns.forEach(([n, b]) => b.setAttribute("aria-pressed", n === device));
 const ceil = ceilingFor(Math.max(...budget.map(p => p[device])));
 bars.forEach((b, i) => {
  const h = budget[i][device] / ceil * 100 + "%";
  if (!animate || reduceMotion) { b.style.height = h; return; }
  gsap.to(b, { height: h, duration: intro ? 1.1 : .75, ease: intro ? "elastic.out(1, .7)" : "power3.inOut", delay: intro ? .35 + i * .025 : Math.abs(i - last / 2) * .018 });
 });
 caption();
 }
 function inspect(e) { const r = chart.getBoundingClientRect(); selected = Math.min(last, Math.max(0, Math.floor((e.clientX - r.left) / r.width * budget.length))); caption(); }
 chart.addEventListener("pointermove", e => { if (e.pointerType !== "touch" || e.buttons === 1) inspect(e); });
 chart.addEventListener("pointerdown", e => { chart.focus({ preventScroll: true }); inspect(e); });
 chart.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && document.activeElement !== chart) { selected = null; caption(); } });
 chart.addEventListener("focus", () => { if (selected === null) { selected = last; caption(); } });
 chart.addEventListener("blur", () => { selected = null; caption(); });
 chart.addEventListener("keydown", e => {
 const i = selected ?? last;
 const next = { ArrowLeft: i - 1, ArrowDown: i - 1, ArrowRight: i + 1, ArrowUp: i + 1, Home: 0, End: last }[e.key];
 if (next === undefined) return;
 e.preventDefault(); selected = Math.max(0, Math.min(last, next)); caption();
 });
 $("bTable").innerHTML = `<table><thead><tr><th>Period</th><th>All devices</th><th>Desktop</th><th>Mobile</th></tr></thead><tbody>${
 budget.map(p => `<tr><td>${p.label}</td><td>${money.format(p["All devices"])}</td><td>${money.format(p.Desktop)}</td><td>${money.format(p.Mobile)}</td></tr>`).join("")}</tbody></table>`;
 paint(true, true);
}
function readings() {
 const fmt = (v, unit) => unit === "percent" ? v.toFixed(1) + "%" : unit === "seconds" ? `${Math.floor(v / 60)}m ${String(Math.round(v) % 60).padStart(2, "0")}s` : count.format(Math.round(v));
 $("readings").innerHTML = engagement.map(m => {
 const change = Math.round((m.current / m.previous - 1) * 100), good = m.id === "bounce" ? change <= 0 : change >= 0;
 return `<article class="card glass tile reading" data-tilt="6">
  <div class="top"><h3>${m.label}</h3><span class="ic" aria-hidden="true">${ICON[m.id]}</span></div>
  <div class="value" data-id="${m.id}">${fmt(0, m.unit)}</div>
  <p><span class="chg ${good ? "good" : "bad"}">${change < 0 ? ICON.arrDown : ICON.arrUp}<span class="vh" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${change < 0 ? "down" : "up"} </span>${Math.abs(change)}%</span><span>vs. previous 30 days</span></p>
 </article>`;
 }).join("");
 engagement.forEach((m, i) => {
 const node = $("readings").querySelector(`[data-id="${m.id}"]`);
 if (m.unit === "seconds") {
  const st = { v: 0 }; if (reduceMotion) node.textContent = fmt(m.current, m.unit);
  else gsap.to(st, { v: m.current, duration: 1.3, delay: .4 + i * .08, ease: "power3.out", onUpdate: () => { node.textContent = fmt(Math.round(st.v), m.unit); } });
 } else tween(node, m.current, v => fmt(v, m.unit), .4 + i * .08);
 });
}
function radar() {
 const svg = $("rdSvg"), C = { x: 165, y: 104 }, R = 78;
 let profile = "Automation", fill = false, axis = 0;
 const pt = (a, s) => { const ang = a * Math.PI / 3 - Math.PI / 2, d = R * s / 100; return { x: C.x + Math.cos(ang) * d, y: C.y + Math.sin(ang) * d }; };
 const poly = scores => scores.map((s, a) => { const p = pt(a, s); return p.x.toFixed(2) + "," + p.y.toFixed(2); }).join(" ");
 const zero = poly(AXES.map(() => 0));
 const gBase = el("g", { "aria-hidden": "true" }, svg);
 [100, 67, 33].forEach((s, k) => el("polygon", { class: "rd-ring" + (k === 0 ? " disc" : ""), points: poly(AXES.map(() => s)) }, gBase));
 AXES.forEach((_, a) => { const e = pt(a, 100); el("line", { class: "rd-spoke", x1: C.x, y1: C.y, x2: e.x, y2: e.y }, gBase); });
 const gSeries = el("g", { "aria-hidden": "true" }, svg);
 const series = Object.entries(PROFILES).map(([name, p]) => {
 const g = el("g", {}, gSeries);
 const shape = el("polygon", { points: zero, "stroke-linejoin": "round", style: `stroke:${p.color};fill:${p.color}`, "fill-opacity": 0 }, g);
 const dots = p.scores.map(() => el("circle", { cx: C.x, cy: C.y, r: 2.2, style: `fill:${p.color}` }, g));
 return { name, p, g, shape, dots };
 });
 const ring = el("circle", { r: 6.5, fill: "none", "stroke-width": 2, opacity: 0 }, svg);
 const axesG = AXES.map((name, a) => {
 const lab = pt(a, 121), anchor = a === 0 || a === 3 ? "middle" : a < 3 ? "start" : "end";
 const g = el("g", { class: "rd-axis", role: "button", tabindex: 0 }, svg);
 const s0 = pt(a - .5, 100 * 100 / R), s1 = pt(a + .5, 100 * 100 / R);
 el("path", { d: `M${C.x} ${C.y}L${s0.x} ${s0.y}A100 100 0 0 1 ${s1.x} ${s1.y}Z`, fill: "transparent" }, g);
 const hitLeft = lab.x - (anchor === "middle" ? 35 : anchor === "end" ? 70 : 0);
 el("rect", { x: hitLeft, y: Math.max(0, Math.min(182, lab.y - 14)), width: 70, height: 28, fill: "transparent" }, g);
 el("text", { x: lab.x, y: lab.y + 3, "text-anchor": anchor }, g).textContent = name;
 const pick = () => { axis = a; foot(); };
 g.addEventListener("pointerenter", pick); g.addEventListener("focus", pick); g.addEventListener("click", pick);
 g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
 return g;
 });
 function foot() {
 const act = PROFILES[profile], p = pt(axis, act.scores[axis]);
 $("rdOut").innerHTML = `${AXES[axis]} <b>${act.scores[axis]}</b>`;
 axesG.forEach((g, a) => { g.classList.toggle("on", a === axis); g.setAttribute("aria-label", `${profile} profile, ${AXES[a]} score ${act.scores[a]} out of 100`); });
 ring.style.stroke = act.color;
 gsap.to(ring, { attr: { cx: p.x, cy: p.y }, opacity: 1, duration: dur(.35), ease: "power3.out" });
 }
 function style(animate) {
 series.forEach(s => {
  const on = s.name === profile;
  if (on) gSeries.appendChild(s.g);
  const d = animate ? dur(.45) : 0;
  gsap.to(s.g, { opacity: on ? 1 : .46, duration: d });
  gsap.to(s.shape, { attr: { "stroke-width": on ? 2.35 : 1.5, "fill-opacity": fill ? (on ? .24 : .06) : 0 }, duration: d });
  s.dots.forEach(c => gsap.to(c, { attr: { r: on ? 3.4 : 2.15 }, duration: d }));
  if (on && animate && !reduceMotion) gsap.fromTo(s.g, { scale: .92, transformOrigin: `${C.x}px ${C.y}px` }, { scale: 1, duration: .8, ease: "elastic.out(1, .5)" });
 });
 foot();
 }
 const seg = $("rdSeg"), pill = seg.querySelector(".pill");
 const btns = Object.keys(PROFILES).map(name => {
 const b = document.createElement("button"); b.type = "button"; b.textContent = name; b.setAttribute("aria-pressed", name === profile);
 b.addEventListener("click", () => {
  if (name === profile) return;
  const was = btns.find(x => x.textContent === profile);
  profile = name; btns.forEach(x => x.setAttribute("aria-pressed", x === b));
  const left = Math.min(was.offsetLeft, b.offsetLeft), right = Math.max(was.offsetLeft + was.offsetWidth, b.offsetLeft + b.offsetWidth);
  gsap.timeline({ defaults: { overwrite: "auto" } })
  .to(pill, { x: left, width: right - left, scaleY: .86, duration: dur(.18), ease: "power2.in" })
  .to(pill, { x: b.offsetLeft, width: b.offsetWidth, scaleY: 1, duration: dur(.6), ease: "elastic.out(1, .6)" });
  style(true);
 });
 seg.appendChild(b); return b;
 });
 const placePill = () => { const b = btns.find(x => x.getAttribute("aria-pressed") === "true"); gsap.set(pill, { x: b.offsetLeft, width: b.offsetWidth }); };
 listen(window, "resize", placePill);
 $("rdLegend").innerHTML = Object.entries(PROFILES).map(([n, p]) => `<span><i style="background:${p.color}"></i>${n}</span>`).join("");
 $("rdFill").addEventListener("change", e => { fill = e.target.checked; style(true); });
 series.forEach((s, k) => {
 const target = poly(s.p.scores);
 if (reduceMotion) { s.shape.setAttribute("points", target); s.dots.forEach((c, a) => { const p = pt(a, s.p.scores[a]); c.setAttribute("cx", p.x); c.setAttribute("cy", p.y); }); return; }
 gsap.to(s.shape, { attr: { points: target }, duration: 1.2, ease: "elastic.out(1, .65)", delay: .5 + k * .15 });
 s.dots.forEach((c, a) => { const p = pt(a, s.p.scores[a]); gsap.to(c, { attr: { cx: p.x, cy: p.y }, duration: 1.2, ease: "elastic.out(1, .65)", delay: .5 + k * .15 }); });
 });
 gsap.from(gBase.children, { opacity: 0, scale: .6, transformOrigin: `${C.x}px ${C.y}px`, duration: dur(.8), stagger: dur(.05), ease: "power3.out", delay: dur(.3) });
 style(false);
 return { placePill };
}
function overview() {
 let filter = "All", index = MONTHS.length - 1;
 const peak = Math.max(...MONTHS.map(r => sessionsFor(r, "All")));
 const step = peak > 2000 ? 1000 : peak > 400 ? 200 : peak > 80 ? 40 : 10, max = Math.max(step, Math.ceil(peak / step) * step);
 const tick = v => (v >= 1000 ? v / 1000 + "k" : String(v));
 $("ovTicks").innerHTML = `<span>${tick(max)}</span><span>${tick(max / 2)}</span><span>0</span>`;
 const wrap = $("ovMonths");
 const cols = MONTHS.map((row, i) => {
 const b = document.createElement("button");
 b.type = "button"; b.className = "ov-month";
 b.innerHTML = `<span class="ov-stack" aria-hidden="true">${DEVICES.map(d => `<i class="d-${d.toLowerCase()}" data-d="${d}"></i>`).join("")}</span><span aria-hidden="true">${row.month}</span>`;
 const go = () => { index = i; mark(); };
 b.addEventListener("pointerenter", go); b.addEventListener("focus", go); b.addEventListener("click", go);
 b.addEventListener("keydown", e => {
  const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: MONTHS.length - 1 }[e.key];
  if (next === undefined) return; e.preventDefault(); cols[Math.max(0, Math.min(MONTHS.length - 1, next))].focus();
 });
 wrap.appendChild(b); return b;
 });
 wrap.addEventListener("pointerleave", () => wrap.classList.remove("dim"));
 wrap.addEventListener("pointerenter", () => wrap.classList.add("dim"));
 function mark() {
 cols.forEach((c, i) => {
  c.classList.toggle("on", i === index); c.setAttribute("aria-pressed", i === index);
  c.setAttribute("aria-label", `${MONTHS[i].month}, ${filter === "All" ? "all devices" : filter}, ${count.format(sessionsFor(MONTHS[i], filter))} sessions`);
 });
 const row = MONTHS[index], vis = DEVICES.filter(d => filter === "All" || filter === d);
 $("ovBreak").innerHTML = `<div><strong>${row.month}</strong><span>${count.format(sessionsFor(row, filter))} sessions</span></div>` +
  vis.map(d => `<div><span>${d}</span><b>${count.format(row[d])}</b></div>`).join("");
 $("ovBreak").style.gridTemplateColumns = `1.4fr ${vis.map(() => "1fr").join(" ")}`;
 }
 function paint(intro) {
 const vis = DEVICES.filter(d => filter === "All" || filter === d);
 $("ovLegend").innerHTML = vis.map(d => `<span><i class="d-${d.toLowerCase()}"></i>${d}</span>`).join("");
 cols.forEach((c, i) => c.querySelectorAll("i").forEach((seg, k) => {
  const d = seg.dataset.d, show = vis.includes(d), h = show ? MONTHS[i][d] / max * 100 : 0;
  if (reduceMotion) { seg.style.height = h + "%"; seg.style.opacity = show ? 1 : 0; return; }
  gsap.to(seg, { height: h + "%", opacity: show ? 1 : 0, duration: intro ? .9 : .6, ease: intro ? "back.out(1.4)" : "power3.inOut", delay: intro ? .5 + i * .05 + k * .12 : i * .02 });
 }));
 mark();
 }
 $("ovFilter").addEventListener("change", e => { filter = e.target.value; paint(false); });
 if (!reduceMotion) cols.forEach(c => c.querySelectorAll("i").forEach(s => { s.style.height = "0%"; }));
 paint(true);
}
const rd = radar();
ready(() => {
 rd.placePill();
 readings();
 if (!reduceMotion) {
 gsap.timeline()
  .from(q("[data-k=\"toolbar\"]"), { y: -12, opacity: 0, duration: .6, ease: "power3.out" }, .05)
  .from(q(".row-a > .card"), { rotationX: 22, y: 60, scale: .96, opacity: 0, transformOrigin: "50% 0%", duration: 1.1, ease: "power3.out", stagger: .1 }, .1)
  .from(q(".reading"), { rotationX: -55, y: 50, opacity: 0, transformOrigin: "50% 100%", duration: 1, ease: "power3.out", stagger: .07 }, .3)
  .from(q(".row-c > .card"), { rotationX: 22, y: 70, scale: .96, opacity: 0, transformOrigin: "50% 0%", duration: 1.1, ease: "power3.out", stagger: .1 }, .45)
  ;
 }
 visitorsPanel(); budgetPanel(); overview();
 initTilt();
});
}

/* ------------------------------------------------------------------ */
/* Audience page                                                  */
/* ------------------------------------------------------------------ */
function mountAudience(host, IX) {
  const { svgScope } = IX;
  const $ = k => host.querySelector('[data-k="' + k + '"]');
  const { listen, tick, q, ready } = IX;
  const ResizeObserver = IX.RO, IntersectionObserver = IX.IO;
const { el, mulberry32, gaussFrom, fmtDay, fmt, countTo, delta, makeTip, initRange, initTilt, entrance, sparkline, sum, apportion, reduceMotion, dur } = IX;
const rand = mulberry32(8080), gauss = gaussFrom(rand);
const DAYS = 60, END = new Date(2026, 10, 30), days = [];
let active = 46800;
for (let i = 0; i < DAYS; i++) {
 const date = new Date(END); date.setDate(END.getDate() - (DAYS - 1 - i));
 const dow = date.getDay(), wk = dow === 0 || dow === 6 ? .78 : 1, growth = 1 + i * .004;
 const trials = Math.round(290 * wk * growth * (1 + gauss() * .07));
 const newSubs = Math.round(trials * (.58 + gauss() * .03));
 const lost = Math.round(150 + gauss() * 14);
 active += newSubs - lost;
 days.push({ date, trials, newSubs, lost, active });
}
const COUNTRIES = [
 ["840", "United States", .31], ["826", "United Kingdom", .09], ["276", "Germany", .075], ["124", "Canada", .06], ["250", "France", .05],
 ["356", "India", .04], ["036", "Australia", .045], ["076", "Brazil", .035], ["392", "Japan", .03], ["528", "Netherlands", .025],
 ["724", "Spain", .022], ["380", "Italy", .02], ["484", "Mexico", .018], ["752", "Sweden", .016], ["616", "Poland", .014],
 ["410", "South Korea", .014], ["372", "Ireland", .011], ["554", "New Zealand", .01], ["756", "Switzerland", .01], ["578", "Norway", .008],
 ["208", "Denmark", .008], ["056", "Belgium", .008], ["710", "South Africa", .008], ["040", "Austria", .007], ["620", "Portugal", .007],
 ["032", "Argentina", .007], ["608", "Philippines", .007], ["360", "Indonesia", .007], ["170", "Colombia", .006], ["566", "Nigeria", .006],
 ["792", "Turkey", .006], ["152", "Chile", .005], ["784", "United Arab Emirates", .005], ["376", "Israel", .005], ["246", "Finland", .005],
 ["704", "Vietnam", .005], ["203", "Czechia", .004], ["642", "Romania", .004], ["804", "Ukraine", .004], ["818", "Egypt", .004],
 ["764", "Thailand", .004], ["458", "Malaysia", .004],
];
const BINS = [[0, .005, "Under 0.5%"], [.005, .01, "0.5–1%"], [.01, .025, "1–2.5%"], [.025, .05, "2.5–5%"], [.05, 1, "5% or more"]];
const binOf = s => (s <= 0 ? 0 : BINS.findIndex(([a, b]) => s >= a && s < b) + 1);
function countryCounts(total, range) {
 const r = mulberry32(range * 97), shares = COUNTRIES.map(([, , s]) => s * (1 + (r() - .5) * .16));
 const t = shares.reduce((a, b) => a + b, 0);
 const n = apportion(total, shares.map(s => s / t));
 return COUNTRIES.map(([id, name], i) => ({ id, name, n: n[i], share: n[i] / total })).sort((a, b) => b.n - a.n);
}
const globe = (() => {
 const wrap = $("globeWrap"), tip = makeTip($("globeTip"), wrap);
 const S = 420, R = S / 2 - 18, CX = S / 2, CY = S / 2;
 const svg = el("svg", { viewBox: `0 0 ${S} ${S + 26}`, "aria-hidden": "true" }); wrap.prepend(svg);
 el("defs", {}, svg).innerHTML = `
 <radialGradient id="${svgScope}ocean" cx="36%" cy="30%" r="75%"><stop offset="0" style="stop-color:var(--ocean-1)"/><stop offset=".55" style="stop-color:var(--ocean-2)"/><stop offset="1" style="stop-color:var(--ocean-3)"/></radialGradient>
 <radialGradient id="${svgScope}atmo" cx="50%" cy="50%" r="50%"><stop offset=".86" style="stop-color:var(--cat-1);stop-opacity:0"/><stop offset=".92" style="stop-color:var(--cat-1);stop-opacity:.22"/><stop offset="1" style="stop-color:var(--cat-1);stop-opacity:0"/></radialGradient>
 <radialGradient id="${svgScope}spec" cx="32%" cy="24%" r="42%"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <radialGradient id="${svgScope}shade" cx="38%" cy="32%" r="72%"><stop offset=".62" stop-color="#06203d" stop-opacity="0"/><stop offset="1" stop-color="#06203d" stop-opacity=".32"/></radialGradient>
 <radialGradient id="${svgScope}floorShadow"><stop offset="0" stop-color="#0a2540" stop-opacity=".3"/><stop offset="1" stop-color="#0a2540" stop-opacity="0"/></radialGradient>`;
 const ball = el("g", {}, svg);
 el("ellipse", { cx: CX, cy: CY + R + 12, rx: R * .72, ry: 11, fill: `url(#${svgScope}floorShadow)` }, svg).parentNode.insertBefore(svg.lastChild, ball);
 el("circle", { cx: CX, cy: CY, r: R + 16, fill: `url(#${svgScope}atmo)` }, ball);
 const sphere = el("path", { fill: `url(#${svgScope}ocean)` }, ball);
 const grat = el("path", { class: "grat" }, ball);
 const gLand = el("g", {}, ball);
 el("circle", { cx: CX, cy: CY, r: R, fill: `url(#${svgScope}shade)`, "pointer-events": "none" }, ball);
 el("circle", { cx: CX, cy: CY, r: R, fill: `url(#${svgScope}spec)`, "pointer-events": "none" }, ball);
 el("circle", { cx: CX, cy: CY, r: R - .5, fill: "none", stroke: "#fff", "stroke-opacity": .55, "stroke-width": 1, "pointer-events": "none" }, ball);
 const proj = d3.geoOrthographic().scale(R).translate([CX, CY]).clipAngle(90);
 const path = d3.geoPath(proj), graticule = d3.geoGraticule10();
 const rot = { l: 40, p: -24 };
 let feats = [], paths = [], byId = new Map(), data = new Map(), hot = null;
 let dragging = false, hovering = false, flying = null, vel = { l: 0, p: 0 }, dirty = true, visible = true;
 IX.onDispose(() => flying?.kill());
 function draw() {
 proj.rotate([rot.l, rot.p]);
 sphere.setAttribute("d", path({ type: "Sphere" }));
 grat.setAttribute("d", path(graticule));
 for (let i = 0; i < feats.length; i++) paths[i].setAttribute("d", path(feats[i]) || "");
 dirty = false;
 }
 tick((t, dt) => {
 if (!feats.length || !visible) return;
 const k = Math.min(3, dt / 16.67);
 if (!dragging && !flying) {
  if (Math.abs(vel.l) > .01 || Math.abs(vel.p) > .01) {
  rot.l += vel.l * k; rot.p = Math.max(-70, Math.min(70, rot.p + vel.p * k));
  vel.l *= Math.pow(.93, k); vel.p *= Math.pow(.93, k); dirty = true;
  } else if (!hovering && !reduceMotion) { rot.l += .09 * k; dirty = true; }
 }
 if (dirty) draw();
 });
 new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(wrap);
 let last = null;
 wrap.addEventListener("pointerdown", e => {
 if (e.button !== 0) return;
 dragging = true; flying && flying.kill(); flying = null; vel = { l: 0, p: 0 };
 last = { x: e.clientX, y: e.clientY, t: performance.now() };
 wrap.setPointerCapture(e.pointerId); wrap.classList.add("dragging"); tip.hide();
 });
 wrap.addEventListener("pointermove", e => {
 if (!dragging) return;
 const sc = 180 / (wrap.clientWidth * .85), dx = e.clientX - last.x, dy = e.clientY - last.y;
 rot.l += dx * sc; rot.p = Math.max(-70, Math.min(70, rot.p - dy * sc));
 vel = { l: dx * sc * .9, p: -dy * sc * .9 };
 last = { x: e.clientX, y: e.clientY, t: performance.now() }; dirty = true;
 });
 const end = () => { if (!dragging) return; dragging = false; wrap.classList.remove("dragging"); if (performance.now() - last.t > 80) vel = { l: 0, p: 0 }; };
 wrap.addEventListener("pointerup", end); wrap.addEventListener("pointercancel", end);
 wrap.addEventListener("pointerenter", () => { hovering = true; });
 wrap.addEventListener("pointerleave", () => { hovering = false; setHot(null); tip.hide(); });
 wrap.addEventListener("keydown", e => {
 const m = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
 if (!m) return;
 e.preventDefault(); flying && flying.kill();
 flying = gsap.to(rot, { l: rot.l + m[0], p: Math.max(-70, Math.min(70, rot.p + m[1])), duration: dur(.5), ease: "power2.out", onUpdate: () => { dirty = true; }, onComplete: () => { flying = null; } });
 });
 function setHot(id) {
 if (hot) hot.classList.remove("hot");
 hot = id ? byId.get(id) : null;
 if (hot) { hot.classList.add("hot"); gLand.appendChild(hot); paths = [...gLand.children]; feats = paths.map(p => p.__f); }
 }
 function describe(id, name) {
 const d = data.get(id);
 return `<div class="t-date">${name}</div>` + (d && d.n
  ? `<div class="t-row"><span>New subscribers</span><b>${fmt.int(d.n)}</b></div><div class="t-row"><span>Share</span><b>${fmt.pct(d.share * 100)}</b></div>`
  : `<div class="t-row"><span>No new subscribers in this period</span></div>`);
 }
 function flyTo(id) {
 const p = byId.get(id); if (!p) return;
 const [lon, lat] = d3.geoCentroid(p.__f);
 let dl = (-lon - rot.l) % 360; if (dl > 180) dl -= 360; if (dl < -180) dl += 360;
 flying && flying.kill(); vel = { l: 0, p: 0 };
 flying = gsap.to(rot, { l: rot.l + dl, p: Math.max(-60, Math.min(60, -lat)), duration: dur(1.1), ease: "power3.inOut", onUpdate: () => { dirty = true; }, onComplete: () => { flying = null; } });
 setHot(id);
 }
 async function load() {
 const { default: topo } = await import("world-atlas/countries-110m.json");
 if (!IX.active()) return;
 feats = topojson.feature(topo, topo.objects.countries).features;
 paths = feats.map(f => {
  const p = el("path", { class: "country" }, gLand); p.__f = f; byId.set(f.id, p);
  p.addEventListener("pointermove", e => {
  if (dragging) return;
  if (hot !== p) setHot(f.id);
  const b = wrap.getBoundingClientRect();
  tip.show(describe(f.id, (data.get(f.id) || {}).name || f.properties.name), e.clientX - b.left, e.clientY - b.top);
  });
  return p;
 });
 draw();
 }
 function intro() {
 if (reduceMotion) return;
 gsap.from(ball, { scale: .72, opacity: 0, transformOrigin: "50% 50%", duration: 1.4, ease: "power3.out" });
 const target = rot.l; rot.l = target + 160;
 flying = gsap.to(rot, { l: target, duration: 2.2, ease: "power3.out", onUpdate: () => { dirty = true; }, onComplete: () => { flying = null; } });
 }
 function set(list, first) {
 data = new Map(list.map(d => [d.id, d]));
 paths.forEach(p => {
  const d = data.get(p.__f.id), b = d ? binOf(d.share) : 0;
  p.style.transitionDelay = first && !reduceMotion ? (.9 + Math.random() * 1.1).toFixed(2) + "s" : "0s";
  p.setAttribute("class", "country" + (b ? " b" + b : "") + (p === hot ? " hot" : ""));
 });
 }
 return { load, intro, set, flyTo, setHot, describe };
})();
$("geoLegend").innerHTML = `<span><i style="background:var(--land)"></i>None</span>` +
 BINS.map(([, , label], i) => `<span><i style="background:var(--seq-${i + 1})"></i>${label}</span>`).join("");
function rankList(list, animate) {
 const top = list.slice(0, 8), max = top[0].n;
 $("rankList").innerHTML = top.map(d => `<button class="rk" type="button" data-id="${d.id}">
  <span>${d.name}</span><span class="rk-val">${fmt.int(d.n)} · ${fmt.pct(d.share * 100)}</span>
  <span class="rk-bar"><i style="width:${(d.n / max * 100).toFixed(1)}%"></i></span></button>`).join("");
 const rows = [...$("rankList").children];
 rows.forEach(b => {
 const go = () => { rows.forEach(r => r.classList.toggle("on", r === b)); globe.flyTo(b.dataset.id); };
 b.addEventListener("click", go); b.addEventListener("focus", go); b.addEventListener("pointerenter", go);
 b.addEventListener("pointerleave", () => b.classList.remove("on"));
 });
 if (animate) {
 gsap.from(rows, { opacity: 0, x: 14, duration: dur(.5), stagger: dur(.05), ease: "power3.out" });
 gsap.from(rows.map(r => r.querySelector(".rk-bar i")), { scaleX: 0, duration: dur(.9), stagger: dur(.05), ease: "power3.out", delay: dur(.15) });
 }
}
const sankey = (() => {
 const wrap = $("skWrap"), tip = makeTip($("skTip"), wrap);
 const COLS = [
 [["Organic search", "var(--cat-1)"], ["Paid search", "var(--cat-2)"], ["Email", "var(--cat-3)"], ["Referral", "var(--cat-4)"], ["Social", "var(--cat-5)"]],
 [["Starter", "var(--prev)"], ["Pro", "var(--prev)"], ["Team", "var(--prev)"]],
 [["Paying", "var(--mint)"], ["Still in trial", "var(--prev)"], ["Cancelled", "var(--coral)"]],
 ];
 const SRC = [.35, .24, .16, .14, .11];
 const PICK = [[.46, .40, .14], [.55, .35, .10], [.38, .44, .18], [.36, .42, .22], [.62, .31, .07]];
 const OUT = [[.50, .18, .32], [.60, .17, .23], [.69, .16, .15]];
 const svg = el("svg", { "aria-hidden": "true" }); wrap.prepend(svg);
 el("defs", {}, svg).innerHTML = `<linearGradient id="${svgScope}nSheen" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <clipPath id="${svgScope}skClip"><rect x="0" y="-10" width="0" height="2000"/></clipPath>`;
 const clipR = svg.querySelector(`#${svgScope}skClip rect`);
 const gLinks = el("g", { "clip-path": `url(#${svgScope}skClip)` }, svg), gDots = el("g", {}, svg), gNodes = el("g", {}, svg), gText = el("g", {}, svg);
 let T = 0, nodes = [], links = [], lastW = 0, dots = [], built = false;
 function compute(total) {
 const src = apportion(total, SRC), plan = [0, 0, 0], L = [];
 src.forEach((n, s) => apportion(n, PICK[s]).forEach((v, p) => { L.push({ a: [0, s], b: [1, p], v }); plan[p] += v; }));
 plan.forEach((n, p) => apportion(n, OUT[p]).forEach((v, o) => L.push({ a: [1, p], b: [2, o], v })));
 const out = [0, 0, 0]; L.filter(l => l.a[0] === 1).forEach(l => { out[l.b[1]] += l.v; });
 return { vals: [src, plan, out], L };
 }
 function layout(model) {
 const W = wrap.clientWidth, narrow = W < 560, H = narrow ? 380 : 340, NW = 12, PAD = 12, top = 22;
 const k = (H - top - PAD * (COLS[0].length - 1) - 6) / T;
 const xs = [0, (W - NW) / 2, W - NW];
 const N = model.vals.map((col, ci) => {
  const hs = col.map(v => v * k), colH = hs.reduce((a, b) => a + b, 0) + PAD * (col.length - 1);
  let y = top + (H - top - colH) / 2;
  return col.map((v, i) => { const n = { ci, i, v, x: xs[ci], y, h: hs[i], outY: y, inY: y }; y += hs[i] + PAD; return n; });
 });
 const Ls = model.L.map(l => ({ ...l, w: l.v * k }));
 N.flat().forEach(n => {
  Ls.filter(l => l.a[0] === n.ci && l.a[1] === n.i).sort((p, q) => p.b[1] - q.b[1]).forEach(l => { l.y0 = n.outY; n.outY += l.w; });
  Ls.filter(l => l.b[0] === n.ci && l.b[1] === n.i).sort((p, q) => p.a[1] - q.a[1]).forEach(l => { l.y1 = n.inY; n.inY += l.w; });
 });
 Ls.forEach(l => {
  const a = N[l.a[0]][l.a[1]].x + NW, b = N[l.b[0]][l.b[1]].x, m = (a + b) / 2, w = l.w;
  l.d = `M${a},${l.y0}C${m},${l.y0} ${m},${l.y1} ${b},${l.y1}L${b},${l.y1 + w}C${m},${l.y1 + w} ${m},${l.y0 + w} ${a},${l.y0 + w}Z`;
  l.mid = (o) => `M${a},${l.y0 + o}C${m},${l.y0 + o} ${m},${l.y1 + o} ${b},${l.y1 + o}`;
  l.color = l.a[0] === 0 ? COLS[0][l.a[1]][1] : COLS[2][l.b[1]][1];
 });
 return { W, H, NW, N, Ls, xs };
 }
 function label(n, NW, W) {
 const name = COLS[n.ci][n.i][0], left = n.ci === 2;
 return { x: left ? n.x - 8 : n.x + NW + 8, y: n.y + n.h / 2 + 4, anchor: left ? "end" : "start", name };
 }
 function stopDots() { dots.forEach(t => t.kill()); dots = []; gDots.innerHTML = ""; }
 IX.onDispose(stopDots);
 function startDots(G) {
 stopDots();
 if (reduceMotion) return;
 G.Ls.forEach(l => {
  const count = Math.max(1, Math.round(l.v / T * 34));
  for (let j = 0; j < count; j++) {
  const o = l.w * (.2 + Math.random() * .6);
  const c = el("circle", { class: "sk-dot", r: Math.min(2.6, Math.max(1.4, l.w / 6)), style: `fill:${l.color}`, opacity: 0 }, gDots);
  const d = 2.6 + Math.random() * 1.4;
  dots.push(gsap.timeline({ repeat: -1, delay: Math.random() * d })
   .set(c, { opacity: 0 })
   .to(c, { motionPath: { path: l.mid(o), align: false }, duration: d, ease: "none" }, 0)
   .to(c, { opacity: .95, duration: .3 }, 0)
   .to(c, { opacity: 0, duration: .3 }, d - .3));
  }
 });
 }
 let G = null, linkEls = [], nodeEls = [], textEls = [];
 function build(animate) {
 const model = compute(T); G = layout(model); lastW = G.W;
 svg.setAttribute("height", G.H); gLinks.innerHTML = ""; gNodes.innerHTML = ""; gText.innerHTML = ""; svg.classList.remove("sk-dim");
 ["Source", "Plan picked", "Outcome"].forEach((t, i) => {
  el("text", { class: "sk-col", x: i === 0 ? 0 : i === 1 ? G.xs[1] + G.NW / 2 : G.W, y: 10, "text-anchor": i === 0 ? "start" : i === 1 ? "middle" : "end" }, gText).textContent = t;
 });
 linkEls = G.Ls.map((l, i) => {
  const p = el("path", { class: "sk-link", d: l.d, style: `fill:${l.color}`, opacity: l.a[0] === 0 ? .36 : .3 }, gLinks);
  p.addEventListener("pointerenter", e => focusLink(i, e)); p.addEventListener("pointermove", e => focusLink(i, e)); p.addEventListener("pointerleave", blur);
  return p;
 });
 nodeEls = G.N.flat().map(n => {
  const g = el("g", { class: "sk-node" }, gNodes);
  el("rect", { x: n.x, y: n.y, width: G.NW, height: Math.max(1, n.h), rx: 4, style: `fill:${COLS[n.ci][n.i][1]}` }, g);
  el("rect", { x: n.x, y: n.y, width: G.NW, height: Math.max(1, n.h), rx: 4, fill: `url(#${svgScope}nSheen)` }, g);
  g.__n = n;
  g.addEventListener("pointerenter", () => focusNode(n)); g.addEventListener("pointerleave", blur);
  return g;
 });
 textEls = G.N.flat().map(n => {
  const L = label(n, G.NW, G.W);
  const narrow = G.W < 560;
  const t = el("text", { class: "sk-label", x: L.x, y: narrow ? L.y - 6 : L.y, "text-anchor": L.anchor }, gText);
  t.innerHTML = narrow ? `${L.name}<tspan class="v" x="${L.x}" dy="14">${fmt.int(n.v)}</tspan>` : `${L.name} <tspan class="v">${fmt.int(n.v)}</tspan>`;
  return t;
 });
 if (animate && !reduceMotion) {
  const tl = gsap.timeline({ onComplete: () => startDots(G) });
  const cols = [0, 1, 2].map(ci => nodeEls.filter(g => g.__n.ci === ci));
  tl.from(cols[0], { scaleY: 0, transformOrigin: "50% 50%", duration: .5, ease: "back.out(1.7)", stagger: .06 }, 0)
  .fromTo(clipR, { attr: { width: 0 } }, { attr: { width: G.xs[1] + G.NW }, duration: .9, ease: "power2.inOut" }, .35)
  .from(cols[1], { scaleY: 0, transformOrigin: "50% 50%", duration: .5, ease: "back.out(1.7)", stagger: .06 }, 1.05)
  .to(clipR, { attr: { width: G.W + 10 }, duration: .9, ease: "power2.inOut" }, 1.25)
  .from(cols[2], { scaleY: 0, transformOrigin: "50% 50%", duration: .5, ease: "back.out(1.7)", stagger: .06 }, 1.95)
  .from(textEls, { opacity: 0, duration: .4, stagger: .03 }, .4);
 } else { clipR.setAttribute("width", G.W + 10); startDots(G); }
 built = true;
 }
 function update() {
 const model = compute(T), N2 = layout(model);
 if (N2.W !== G.W || N2.H !== G.H) { build(false); return; }
 stopDots(); blur();
 N2.Ls.forEach((l, i) => gsap.to(linkEls[i], { attr: { d: l.d }, duration: dur(.9), ease: "power3.inOut" }));
 N2.N.flat().forEach((n, i) => {
  nodeEls[i].__n = n;
  nodeEls[i].querySelectorAll("rect").forEach(r => gsap.to(r, { attr: { y: n.y, height: Math.max(1, n.h) }, duration: dur(.9), ease: "power3.inOut" }));
  const L = label(n, N2.NW, N2.W), t = textEls[i], st = { v: +t.querySelector(".v").textContent.replace(/,/g, "") };
  gsap.to(t, { attr: { y: N2.W < 560 ? L.y - 6 : L.y }, duration: dur(.9), ease: "power3.inOut" });
  gsap.to(st, { v: n.v, duration: dur(.9), ease: "power3.out", onUpdate: () => { t.querySelector(".v").textContent = fmt.int(st.v); } });
 });
 G = N2;
 gsap.delayedCall(dur(.95), () => startDots(G));
 }
 function focusLink(i, e) {
 const l = G.Ls[i];
 svg.classList.add("sk-dim"); linkEls.forEach((p, k) => p.classList.toggle("on", k === i));
 nodeEls.forEach(g => { const n = g.__n; g.classList.toggle("on", (n.ci === l.a[0] && n.i === l.a[1]) || (n.ci === l.b[0] && n.i === l.b[1])); });
 const from = COLS[l.a[0]][l.a[1]][0], to = COLS[l.b[0]][l.b[1]][0], fromV = G.N[l.a[0]][l.a[1]].v;
 const b = wrap.getBoundingClientRect();
 tip.show(`<div class="t-date">${from} → ${to}</div><div class="t-row"><span>Trials</span><b>${fmt.int(l.v)}</b></div><div class="t-row"><span>Share of ${from}</span><b>${fmt.pct(l.v / fromV * 100)}</b></div>`, e.clientX - b.left, e.clientY - b.top);
 }
 function focusNode(n) {
 svg.classList.add("sk-dim");
 const hit = l => (l.a[0] === n.ci && l.a[1] === n.i) || (l.b[0] === n.ci && l.b[1] === n.i);
 linkEls.forEach((p, k) => p.classList.toggle("on", hit(G.Ls[k])));
 nodeEls.forEach(g => g.classList.toggle("on", g.__n === n));
 tip.show(`<div class="t-date">${COLS[n.ci][n.i][0]}</div><div class="t-row"><span>Trials</span><b>${fmt.int(n.v)}</b></div><div class="t-row"><span>Share of all trials</span><b>${fmt.pct(n.v / T * 100)}</b></div>`, n.x + 6, n.y);
 }
 function blur() { svg.classList.remove("sk-dim"); linkEls.forEach(p => p.classList.remove("on")); nodeEls.forEach(g => g.classList.remove("on")); tip.hide(); }
 function table() {
 $("skTable").innerHTML = `<table><thead><tr><th>From</th><th>To</th><th>Trials</th></tr></thead><tbody>${
  G.Ls.map(l => `<tr><td>${COLS[l.a[0]][l.a[1]][0]}</td><td>${COLS[l.b[0]][l.b[1]][0]}</td><td>${fmt.int(l.v)}</td></tr>`).join("")}</tbody></table>`;
 }
 new ResizeObserver(() => { if (built && wrap.clientWidth !== lastW) build(false); }).observe(wrap);
 listen(document, "visibilitychange", () => { dots.forEach(t => (document.hidden ? t.pause() : t.resume())); });
 return { set(total, first) { T = total; built ? update() : build(true); table(); } };
})();
function setRange(range, first) {
 const cur = days.slice(DAYS - range), prv = days.slice(DAYS - 2 * range, DAYS - range);
 const vs = `vs previous ${range}d`;
 $("rangeText").textContent = `${fmtDay.format(cur[0].date)} – ${fmtDay.format(cur[cur.length - 1].date)}, 2026`;
 const act = cur[cur.length - 1].active, actP = prv[prv.length - 1].active;
 const nw = sum(cur, "newSubs"), nwP = sum(prv, "newSubs"), tr = sum(cur, "trials"), trP = sum(prv, "trials");
 countTo($("tAct"), act); delta($("dAct"), act - actP, true, fmt.int(Math.abs(act - actP)), vs);
 countTo($("tNew"), nw); delta($("dNew"), nw - nwP, true, fmt.int(Math.abs(nw - nwP)), vs);
 countTo($("tTri"), tr); delta($("dTri"), tr - trP, true, fmt.int(Math.abs(tr - trP)), vs);
 sparkline($("sAct"), cur.map(d => d.active));
 sparkline($("sNew"), cur.map(d => d.newSubs));
 sparkline($("sTri"), cur.map(d => d.trials));
 const list = countryCounts(nw, range), withAny = list.filter(d => d.n > 0);
 countTo($("tCty"), withAny.length);
 $("nCty").innerHTML = `Top market <b>${list[0].name}</b> · ${fmt.pct(list[0].share * 100, 0)}`;
 globe.set(list, first);
 rankList(list, true);
 $("geoTable").innerHTML = `<table><thead><tr><th>Country</th><th>New subscribers</th><th>Share</th></tr></thead><tbody>${
 list.map(d => `<tr><td>${d.name}</td><td>${fmt.int(d.n)}</td><td>${fmt.pct(d.share * 100)}</td></tr>`).join("")}</tbody></table>`;
 sankey.set(tr, first);
}
const range = initRange($("seg"), r => setRange(r, false));
initTilt();
globe.load().catch(err => { if (!IX.active()) return; $("globeWrap").insertAdjacentHTML("beforeend", `<p class="sub" style="text-align:center">Couldn't load the map shapes. The table below still has every country.</p>`); console.warn(err); })
 .finally(() => { if (IX.active()) entrance(() => { range.place(); setRange(7, true); globe.intro(); }); });
}

/* ------------------------------------------------------------------ */
/* Revenue page                                                  */
/* ------------------------------------------------------------------ */
function mountRevenue(host, IX) {
  const { svgScope } = IX;
  const $ = k => host.querySelector('[data-k="' + k + '"]');
  const { listen, tick, q, ready } = IX;
  const ResizeObserver = IX.RO, IntersectionObserver = IX.IO;
const { el, mulberry32, gaussFrom, smooth, labelIdx, niceScale, fmtDay, fmtLong, fmt, countTo, delta, makeTip, initRange, initTilt, entrance, sparkline, sum, apportion, reduceMotion, dur } = IX;
const PLANS = [
 { key: "starter", name: "Starter", price: 19, c: "var(--cat-1)", sw: "p1" },
 { key: "pro", name: "Pro", price: 49, c: "var(--cat-2)", sw: "p2" },
 { key: "team", name: "Team", price: 129, c: "var(--cat-3)", sw: "p3" },
];
const CHANNELS = [["Organic search", .35, "var(--cat-1)"], ["Paid search", .24, "var(--cat-2)"], ["Email", .16, "var(--cat-3)"], ["Referral", .14, "var(--cat-4)"], ["Social", .11, "var(--cat-5)"]];
const rand = mulberry32(5150), gauss = gaussFrom(rand);
const DAYS = 60, END = new Date(2026, 10, 30), days = [];
for (let i = 0; i < DAYS; i++) {
 const date = new Date(END); date.setDate(END.getDate() - (DAYS - 1 - i));
 const dow = date.getDay(), wk = dow === 0 || dow === 6 ? .8 : 1, growth = 1 + i * .004;
 const visits = Math.round(4300 * wk * growth * (1 + gauss() * .05));
 const orders = Math.round(visits * (.046 + gauss() * .003));
 const sS = .48 + gauss() * .02, sT = .14 + gauss() * .012;
 const n = apportion(orders, [sS, 1 - sS - sT, sT]);
 const plan = { starter: n[0] * 19, pro: n[1] * 49, team: n[2] * 129 };
 const revenue = plan.starter + plan.pro + plan.team;
 const pricing = Math.round(visits * (.30 + gauss() * .01));
 const trials = Math.round(pricing * (.22 + gauss() * .01));
 const paid = Math.round(trials * (.36 + gauss() * .02));
 let sh = CHANNELS.map(([, s]) => Math.max(.02, s + gauss() * .015));
 const tot = sh.reduce((a, b) => a + b, 0);
 const chan = sh.map(s => revenue * s / tot);
 days.push({ date, visits, orders, plan, revenue, pricing, trials, paid, chan });
}
const rev = (() => {
 const wrap = $("revWrap"), tip = makeTip($("revTip"), wrap), pill = $("revPill");
 const H = 260, pad = { l: 54, r: 16, t: 18, b: 30 };
 const svg = el("svg", { height: H, "aria-hidden": "true" }); wrap.prepend(svg);
 const defs = el("defs", {}, svg);
 defs.innerHTML = `<linearGradient id="${svgScope}revFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--cat-1);stop-opacity:.26"/><stop offset="1" style="stop-color:var(--cat-1);stop-opacity:0"/></linearGradient>
 <clipPath id="${svgScope}revClip"><rect x="0" y="-20" width="0" height="${H + 40}"/></clipPath>`;
 const clipR = defs.querySelector("rect");
 const gGrid = el("g", {}, svg), gX = el("g", {}, svg);
 const area = el("path", { fill: `url(#${svgScope}revFill)`, "clip-path": `url(#${svgScope}revClip)` }, svg);
 const prev = el("path", { class: "c-prev", "clip-path": `url(#${svgScope}revClip)` }, svg);
 const glow = el("path", { class: "r-glow" }, svg);
 const line = el("path", { class: "r-line" }, svg);
 const cross = el("line", { class: "c-cross", opacity: 0 }, svg);
 const pulse = el("circle", { class: "r-pulse", r: 5, opacity: 0 }, svg);
 const last = el("circle", { class: "r-dot", r: 5, opacity: 0 }, svg);
 const hDot = el("circle", { class: "r-dot", r: 5, opacity: 0 }, svg);
 const pen = el("circle", { class: "c-pen", r: 4.5, opacity: 0 }, svg);
 const hit = el("rect", { fill: "transparent" }, svg);
 let c = [], p = [], G = null, W = 0, lastW = 0, busy = false, hi = -1;
 function geom() {
 W = wrap.clientWidth; lastW = W;
 const n = c.length;
 const all = c.concat(p).map(d => d.revenue), mn = Math.min(...all), mx = Math.max(...all);
 const step = niceScale((mx - mn) * 1.4).step;
 const ns = { min: Math.max(0, Math.floor((mn - (mx - mn) * .25) / step) * step), max: Math.ceil((mx + (mx - mn) * .12) / step) * step, step };
 const xs = c.map((_, i) => pad.l + (W - pad.l - pad.r) * i / (n - 1));
 const y = v => pad.t + (H - pad.t - pad.b) * (1 - (v - ns.min) / (ns.max - ns.min));
 const ys = c.map(d => y(d.revenue));
 return { ns, xs, ys, y, line: smooth(xs, ys), prev: smooth(xs, p.map(d => y(d.revenue))) };
 }
 const areaD = d => `${d}L${W - pad.r},${H - pad.b}L${pad.l},${H - pad.b}Z`;
 function frame() {
 gsap.set(hit, { attr: { x: pad.l - 10, y: 0, width: W - pad.l - pad.r + 20, height: H } });
 gsap.set(cross, { attr: { y1: pad.t - 6, y2: H - pad.b } });
 }
 function grid(fade) {
 gGrid.innerHTML = "";
 for (let v = G.ns.min; v <= G.ns.max + 1e-6; v += G.ns.step) {
  const yy = Math.round(G.y(v)) + .5;
  el("line", { class: "gridline", x1: pad.l, x2: W - pad.r, y1: yy, y2: yy }, gGrid);
  el("text", { class: "tick", x: pad.l - 10, y: yy + 4, "text-anchor": "end" }, gGrid).textContent = fmt.moneyC(v);
 }
 if (fade) gsap.from(gGrid.children, { opacity: 0, duration: dur(.5) });
 }
 function xLabels(fade) {
 gX.innerHTML = "";
 const n = c.length;
 labelIdx(n, W - pad.l - pad.r, 68).forEach(i => {
  el("text", { class: "tick", x: G.xs[i], y: H - 8, "text-anchor": i === 0 ? "start" : i === n - 1 ? "end" : "middle" }, gX).textContent = fmtDay.format(c[i].date);
 });
 if (fade) gsap.from(gX.children, { opacity: 0, y: 4, duration: dur(.4), stagger: dur(.02) });
 }
 function endMarks(pop) {
 const n = c.length, x = G.xs[n - 1], yv = G.ys[n - 1];
 gsap.set([last, pulse], { attr: { cx: x, cy: yv } });
 pill.textContent = fmt.moneyC(c[n - 1].revenue);
 const px = x - pill.offsetWidth - 12, py = yv < 44 ? yv + 12 : yv - 34;
 if (pop) {
  gsap.fromTo(last, { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: dur(.45), ease: "back.out(3)" });
  gsap.to(pulse, { opacity: 1, duration: dur(.3) });
  gsap.fromTo(pill, { opacity: 0, x: px, y: py + 8 }, { opacity: 1, y: py, duration: dur(.45), ease: "power3.out" });
 } else { gsap.set([last, pulse], { opacity: 1, scale: 1 }); gsap.set(pill, { opacity: 1, x: px, y: py }); }
 }
 const hideEnd = () => gsap.set([last, pulse, pill], { opacity: 0 });
 const clearDash = () => [line, glow].forEach(q => { q.style.strokeDasharray = ""; q.style.strokeDashoffset = ""; });
 function setStatic() {
 G = geom(); frame(); grid(); xLabels();
 [line, glow].forEach(q => q.setAttribute("d", G.line));
 prev.setAttribute("d", G.prev); area.setAttribute("d", areaD(G.line));
 clipR.setAttribute("width", W + 20);
 endMarks(false);
 }
 function reveal() {
 busy = true; G = geom(); frame(); grid(true); xLabels(true); hideEnd();
 [line, glow].forEach(q => q.setAttribute("d", G.line));
 prev.setAttribute("d", G.prev); area.setAttribute("d", areaD(G.line));
 gsap.timeline({ onComplete: () => { busy = false; endMarks(true); if (wrap.clientWidth !== lastW) setStatic(); } })
  .fromTo([line, glow], { drawSVG: "0%" }, { drawSVG: "100%", duration: dur(1.6), ease: "power2.inOut", onComplete: clearDash }, 0)
  .fromTo(clipR, { attr: { width: 0 } }, { attr: { width: W + 20 }, duration: dur(1.6), ease: "power2.inOut" }, 0)
  .set(pen, { opacity: reduceMotion ? 0 : 1 }, 0)
  .to(pen, { motionPath: { path: line, align: line, alignOrigin: [.5, .5] }, duration: dur(1.6), ease: "power2.inOut" }, 0)
  .to(pen, { opacity: 0, duration: dur(.25) });
 }
 function morph() {
 busy = true; hoverOff(); hideEnd();
 G = geom(); frame(); grid(true); xLabels(true);
 clipR.setAttribute("width", W + 20);
 gsap.timeline({ onComplete: () => { busy = false; area.setAttribute("d", areaD(G.line)); endMarks(true); } })
  .to([line, glow], { morphSVG: G.line, duration: dur(.95), ease: "power3.inOut", onUpdate: () => area.setAttribute("d", areaD(line.getAttribute("d"))) }, 0)
  .to(prev, { morphSVG: G.prev, duration: dur(.95), ease: "power3.inOut" }, 0);
 }
 function table() {
 $("revTable").innerHTML = `<table><thead><tr><th>Date</th><th>Revenue</th><th>Orders</th><th>Same day, previous period</th></tr></thead><tbody>${
  c.map((d, i) => `<tr><td>${fmtDay.format(d.date)}</td><td>${fmt.money(d.revenue)}</td><td>${fmt.int(d.orders)}</td><td>${fmt.money(p[i].revenue)}</td></tr>`).join("")}</tbody></table>`;
 }
 function at(i) {
 hi = i;
 const x = G.xs[i], yv = G.ys[i], pd = p[i];
 gsap.set(cross, { attr: { x1: x, x2: x }, opacity: 1 });
 gsap.set(hDot, { attr: { cx: x, cy: yv }, opacity: 1 });
 tip.show(`<div class="t-date">${fmtLong.format(c[i].date)}</div>
  <div class="t-row"><span><i class="k now"></i>This period</span><b>${fmt.money(c[i].revenue)}</b></div>
  <div class="t-row"><span><i class="k prev"></i>${fmtDay.format(pd.date)}</span><b>${fmt.money(pd.revenue)}</b></div>
  <div class="t-foot">${fmt.int(c[i].orders)} orders</div>`, x, yv);
 }
 function hoverOff() { hi = -1; gsap.set([cross, hDot], { opacity: 0 }); tip.hide(); }
 hit.addEventListener("pointermove", e => {
 if (busy) return;
 const x = e.clientX - svg.getBoundingClientRect().left;
 const i = Math.max(0, Math.min(c.length - 1, Math.round((x - pad.l) / ((W - pad.l - pad.r) / (c.length - 1)))));
 if (i !== hi) at(i);
 });
 hit.addEventListener("pointerleave", hoverOff);
 wrap.addEventListener("keydown", e => {
 if (busy) return;
 if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
  e.preventDefault();
  at(Math.max(0, Math.min(c.length - 1, hi < 0 ? c.length - 1 : hi + (e.key === "ArrowRight" ? 1 : -1))));
 }
 if (e.key === "Escape") hoverOff();
 });
 wrap.addEventListener("blur", hoverOff);
 new ResizeObserver(() => { if (!c.length || busy || wrap.clientWidth === lastW) return; hoverOff(); setStatic(); }).observe(wrap);
 return { set(cur, prv, first) { c = cur; p = prv; table(); first ? reveal() : morph(); } };
})();
const plans = (() => {
 const wrap = $("planWrap"), tip = makeTip($("planTip"), wrap);
 const H = 250, pad = { l: 46, r: 16, t: 24, b: 28 };
 const svg = el("svg", { height: H, "aria-hidden": "true" }); wrap.prepend(svg);
 el("defs", {}, svg).innerHTML = `<linearGradient id="${svgScope}pSheen" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
 const g = el("g", {}, svg);
 let c = [], lastW = 0, cols = [], geo = null;
 function render(animate) {
 const W = wrap.clientWidth; lastW = W;
 g.innerHTML = ""; g.classList.remove("bars-dim"); cols = [];
 const n = c.length, slot = (W - pad.l - pad.r) / n;
 const bw = Math.max(4, Math.min(24, slot * .56)), dep = Math.max(2, Math.min(8, bw * .34));
 const ns = niceScale(Math.max(...c.map(d => d.revenue)) * 1.04);
 const sc = v => (H - pad.t - pad.b) * v / ns.max;
 for (let v = 0; v <= ns.max + 1e-6; v += ns.step) {
  const yy = Math.round(H - pad.b - sc(v)) + .5;
  el("line", { class: "gridline", x1: pad.l, x2: W - pad.r, y1: yy, y2: yy }, g);
  el("text", { class: "tick", x: pad.l - 10, y: yy + 4, "text-anchor": "end" }, g).textContent = fmt.moneyC(v);
 }
 const fy = H - pad.b;
 el("polygon", { points: `${pad.l},${fy} ${pad.l + 8},${fy - 6} ${W - pad.r + 6},${fy - 6} ${W - pad.r - 2},${fy}`, style: "fill:var(--floor)" }, g);
 let maxJ = 0; c.forEach((d, j) => { if (d.revenue > c[maxJ].revenue) maxJ = j; });
 const segs = [], labels = [];
 geo = { slot, bw, dep, tops: [] };
 c.forEach((d, j) => {
  const x = pad.l + slot * j + (slot - bw - dep) / 2;
  const col = el("g", { class: "col" }, g); cols.push(col);
  let base = H - pad.b;
  PLANS.forEach((pl, k) => {
  const top = base - sc(d.plan[pl.key]), bot = base - (k ? 2 : 0), hh = bot - top;
  if (hh > .5) {
   const s = el("g", {}, col), fill = `fill:${pl.c}`;
   el("rect", { x, y: top, width: bw, height: hh, style: fill }, s);
   el("rect", { x, y: top, width: bw, height: hh, fill: `url(#${svgScope}pSheen)` }, s);
   const side = `${x + bw},${top} ${x + bw + dep},${top - dep} ${x + bw + dep},${bot - dep} ${x + bw},${bot}`;
   el("polygon", { points: side, style: fill }, s); el("polygon", { points: side, fill: "#000", opacity: .26 }, s);
   const cap = `${x},${top} ${x + dep},${top - dep} ${x + bw + dep},${top - dep} ${x + bw},${top}`;
   el("polygon", { points: cap, style: fill }, s); el("polygon", { points: cap, fill: "#fff", opacity: .42 }, s);
   segs.push({ s, j, k });
  }
  base = top;
  });
  geo.tops.push({ cx: x + (bw + dep) / 2, top: base - dep });
  const showLabel = j === n - 1 || (j === maxJ && Math.abs(maxJ - (n - 1)) > 2);
  if (showLabel) { const t = el("text", { class: "bar-label", x: x + (bw + dep) / 2, y: base - dep - 7, "text-anchor": "middle" }, g); t.textContent = fmt.moneyC(d.revenue); labels.push(t); }
 });
 labelIdx(n, W - pad.l - pad.r, 56).forEach(i => {
  el("text", { class: "tick", x: geo.tops[i].cx, y: H - 8, "text-anchor": "middle" }, g).textContent = fmtDay.format(c[i].date);
 });
 c.forEach((d, j) => {
  const h = el("rect", { x: pad.l + slot * j, y: pad.t - 10, width: slot, height: H - pad.t - pad.b + 10, fill: "transparent" }, g);
  h.addEventListener("pointerenter", () => focus(j));
  h.addEventListener("pointerleave", blur);
 });
 if (animate) {
  const st = n > 14 ? .02 : .06;
  segs.forEach(({ s, j, k }) => gsap.from(s, { scaleY: 0, opacity: 0, transformOrigin: "50% 100%", duration: dur(.55), ease: "back.out(1.6)", delay: dur(j * st + k * .16) }));
  gsap.from(labels, { opacity: 0, y: 6, duration: dur(.4), delay: dur(n * st + .5) });
 }
 }
 function focus(j) {
 const d = c[j];
 g.classList.add("bars-dim"); cols.forEach((cl, i) => cl.classList.toggle("on", i === j));
 tip.show(`<div class="t-date">${fmtLong.format(d.date)}</div>${
  PLANS.slice().reverse().map(pl => `<div class="t-row"><span><i class="sw ${pl.sw}"></i>${pl.name}</span><b>${fmt.money(d.plan[pl.key])}</b></div>`).join("")
 }<div class="t-foot">Total ${fmt.money(d.revenue)}</div>`, geo.tops[j].cx, geo.tops[j].top);
 }
 function blur() { g.classList.remove("bars-dim"); cols.forEach(cl => cl.classList.remove("on")); tip.hide(); }
 function table() {
 $("planTable").innerHTML = `<table><thead><tr><th>Date</th>${PLANS.map(p => `<th>${p.name}</th>`).join("")}<th>Total</th></tr></thead><tbody>${
  c.map(d => `<tr><td>${fmtDay.format(d.date)}</td>${PLANS.map(p => `<td>${fmt.money(d.plan[p.key])}</td>`).join("")}<td>${fmt.money(d.revenue)}</td></tr>`).join("")}</tbody></table>`;
 }
 new ResizeObserver(() => { if (c.length && wrap.clientWidth !== lastW) render(false); }).observe(wrap);
 return { set(cur) { c = cur; table(); render(true); } };
})();
const funnel = (() => {
 const wrap = $("funnelWrap"), tip = makeTip($("funnelTip"), wrap);
 const STAGES = [["Visited the site", "visits"], ["Viewed pricing", "pricing"], ["Started a trial", "trials"], ["Became paying", "paid"]];
 const STEP = [1, .8, .64, .5], ROW = 64, H = STAGES.length * ROW;
 const svg = el("svg", { height: H, "aria-hidden": "true" }); wrap.prepend(svg);
 el("defs", {}, svg).innerHTML = `<linearGradient id="${svgScope}fSheen" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
 const g = el("g", {}, svg);
 let c = [], lastW = 0;
 function render(animate) {
 const W = wrap.clientWidth; lastW = W; g.innerHTML = ""; g.classList.remove("fn-dim");
 const vals = STAGES.map(s => sum(c, s[1])), dep = 7, bh = 22, barMax = W - 70 - dep;
 const bars = [];
 STAGES.forEach(([name], i) => {
  const top = i * ROW + 6, y = top + 26, w = Math.max(4, barMax * vals[i] / vals[0]);
  el("text", { class: "fn-name", x: 0, y: top + 12 }, g).textContent = name;
  el("text", { class: "fn-rate", x: W, y: top + 12, "text-anchor": "end" }, g).textContent =
  i ? `${fmt.pct(vals[i] / vals[i - 1] * 100)} of the step before` : "Everyone";
  const b = el("g", { class: "fn-bar", opacity: STEP[i] }, g);
  el("rect", { x: 0, y, width: w, height: bh, style: "fill:var(--cat-1)" }, b);
  el("rect", { x: 0, y, width: w, height: bh, fill: `url(#${svgScope}fSheen)` }, b);
  const topF = `0,${y} ${dep},${y - dep} ${w + dep},${y - dep} ${w},${y}`;
  el("polygon", { points: topF, style: "fill:var(--cat-1)" }, b); el("polygon", { points: topF, fill: "#fff", opacity: .45 }, b);
  const end = `${w},${y} ${w + dep},${y - dep} ${w + dep},${y + bh - dep} ${w},${y + bh}`;
  el("polygon", { points: end, style: "fill:var(--cat-1)" }, b); el("polygon", { points: end, fill: "#000", opacity: .25 }, b);
  const v = el("text", { class: "fn-val", x: w + dep + 8, y: y + bh / 2 + 1 }, g); v.textContent = fmt.int(vals[i]);
  const hit = el("rect", { x: 0, y: top - 4, width: W, height: ROW - 4, fill: "transparent" }, g);
  hit.addEventListener("pointerenter", () => {
  g.classList.add("fn-dim"); bars.forEach((bb, k) => bb.classList.toggle("on", k === i));
  tip.show(`<div class="t-date">${name}</div>
   <div class="t-row"><span>People</span><b>${fmt.int(vals[i])}</b></div>
   <div class="t-row"><span>Share of all visitors</span><b>${fmt.pct(vals[i] / vals[0] * 100, 2)}</b></div>
   ${i ? `<div class="t-row"><span>Kept from step before</span><b>${fmt.pct(vals[i] / vals[i - 1] * 100)}</b></div>` : ""}`, Math.min(w, W - 40), y - 6);
  });
  hit.addEventListener("pointerleave", () => { g.classList.remove("fn-dim"); bars.forEach(bb => bb.classList.remove("on")); tip.hide(); });
  bars.push(b);
  if (animate) {
  gsap.from(b, { scaleX: 0, transformOrigin: "0% 50%", duration: dur(1), ease: "power4.out", delay: dur(.12 * i) });
  const st = { v: 0 };
  gsap.to(st, { v: vals[i], duration: dur(1), ease: "power3.out", delay: dur(.12 * i), onUpdate: () => { v.textContent = fmt.int(st.v); v.setAttribute("x", Math.max(4, barMax * st.v / vals[0]) + dep + 8); } });
  }
 });
 svg.querySelectorAll(".fn-val").forEach(t => t.setAttribute("dominant-baseline", "middle"));
 }
 new ResizeObserver(() => { if (c.length && wrap.clientWidth !== lastW) render(false); }).observe(wrap);
 return { set(cur) { c = cur; render(true); } };
})();
const chan = (() => {
 const wrap = $("chanWrap"), tip = makeTip($("chanTip"), wrap);
 const svg = el("svg", { "aria-hidden": "true" }); wrap.prepend(svg);
 el("defs", {}, svg).innerHTML = `<linearGradient id="${svgScope}dSheen" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>`;
 const g = el("g", {}, svg);
 let c = [], lastW = 0, shares = null;
 const P = (cx, cy, r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
 function arc(cx, cy, r0, r1, a0, a1) {
 if (a1 - a0 < .001) return "";
 const L = a1 - a0 > Math.PI ? 1 : 0, [x0, y0] = P(cx, cy, r1, a0), [x1, y1] = P(cx, cy, r1, a1), [x2, y2] = P(cx, cy, r0, a1), [x3, y3] = P(cx, cy, r0, a0);
 return `M${x0},${y0}A${r1},${r1} 0 ${L} 1 ${x1},${y1}L${x2},${y2}A${r0},${r0} 0 ${L} 0 ${x3},${y3}Z`;
 }
 function render(animate) {
 const W = wrap.clientWidth; lastW = W; g.innerHTML = ""; g.classList.remove("dim");
 const vals = CHANNELS.map((_, i) => c.reduce((s, d) => s + d.chan[i], 0)), total = vals.reduce((a, b) => a + b, 0);
 const target = vals.map(v => v / total), from = shares || target.map(() => 0);
 shares = target;
 const wide = W >= 430, R = wide ? Math.min(100, W * .21) : Math.min(96, W / 2 - 24), r0 = R * .6, depth = 9;
 const cx = wide ? R + 10 : W / 2, cy = R + 10, rowsH = CHANNELS.length * 34;
 const H = wide ? Math.max(2 * R + depth + 24, rowsH + 10) : 2 * R + depth + 30 + rowsH;
 svg.setAttribute("height", H);
 const under = el("g", {}, g), over = el("g", {}, g);
 const items = CHANNELS.map(([name, , col], i) => {
  const gg = el("g", { class: "arc-g" }, over);
  const side = el("path", { style: `fill:${col}` }, under), sideShade = el("path", { fill: "#000", opacity: .3 }, under);
  const face = el("path", { style: `fill:${col}` }, gg), sheen = el("path", { fill: `url(#${svgScope}dSheen)` }, gg);
  return { gg, side, sideShade, face, sheen, i, name, col };
 });
 const big = el("text", { class: "d-big", x: cx, y: cy + 4, "text-anchor": "middle" }, g);
 el("text", { class: "d-sub", x: cx, y: cy + 24, "text-anchor": "middle" }, g).textContent = "revenue";
 const lx = wide ? 2 * R + 44 : 4, ly0 = wide ? cy - rowsH / 2 + 10 : 2 * R + depth + 40;
 const rows = CHANNELS.map(([name, , col], i) => {
  const row = el("g", { class: "lg-row" }, g), y = ly0 + i * 34;
  el("rect", { x: lx, y: y - 9, width: 10, height: 10, rx: 3, style: `fill:${col}` }, row);
  el("text", { class: "d-name", x: lx + 20, y }, row).textContent = name;
  el("text", { class: "d-val", x: W - 2, y, "text-anchor": "end" }, row).textContent = `${fmt.pct(target[i] * 100, 0)} · ${fmt.moneyC(vals[i])}`;
  const hit = el("rect", { x: lx - 4, y: y - 20, width: W - lx, height: 30, fill: "transparent" }, row);
  hit.addEventListener("pointerenter", () => focus(i)); hit.addEventListener("pointerleave", blur);
  return row;
 });
 const gap = 2.2 / R;
 function draw(sh, p) {
  let a = 0;
  items.forEach((it, i) => {
  const span = sh[i] * Math.PI * 2 * p, a0 = a + gap / 2, a1 = Math.max(a0, a + span - gap / 2);
  it.a0 = a; it.a1 = a + span;
  it.face.setAttribute("d", arc(cx, cy, r0, R, a0, a1));
  it.sheen.setAttribute("d", arc(cx, cy, r0, R, a0, a1));
  const sd = arc(cx, cy + depth, r0, R, a0, a1);
  it.side.setAttribute("d", sd); it.sideShade.setAttribute("d", sd);
  a += span;
  });
 }
 const mix = (t) => from.map((f, i) => f + (target[i] - f) * t);
 if (animate) {
  const st = { t: 0 };
  gsap.to(st, { t: 1, duration: dur(1.3), ease: "power3.inOut", onUpdate: () => draw(from.some(v => v) ? mix(st.t) : target, from.some(v => v) ? 1 : st.t) });
  draw(from.some(v => v) ? from : target, from.some(v => v) ? 1 : 0);
  gsap.from(rows.flatMap(r => [...r.children]), { opacity: 0, x: -8, duration: dur(.45), stagger: dur(.05), delay: dur(.4) });
  const s = { v: 0 }; gsap.to(s, { v: total, duration: dur(1.2), ease: "power3.out", onUpdate: () => { big.textContent = fmt.moneyC(s.v); } });
 } else draw(target, 1);
 big.textContent = fmt.moneyC(total);
 items.forEach(it => {
  it.gg.addEventListener("pointerenter", () => focus(it.i));
  it.gg.addEventListener("pointerleave", blur);
 });
 function focus(i) {
  g.classList.add("dim");
  items.forEach(it => {
  const on = it.i === i; it.gg.classList.toggle("on", on);
  const mid = (it.a0 + it.a1) / 2;
  gsap.to([it.gg], { x: on ? Math.sin(mid) * 7 : 0, y: on ? -Math.cos(mid) * 7 : 0, duration: dur(.35), ease: "power3.out" });
  });
  rows.forEach((r, k) => r.classList.toggle("on", k === i));
  const it = items[i], mid = (it.a0 + it.a1) / 2, [tx, ty] = P(cx, cy, R, mid);
  tip.show(`<div class="t-date">${it.name}</div><div class="t-row"><span>Revenue</span><b>${fmt.money(vals[i])}</b></div><div class="t-row"><span>Share</span><b>${fmt.pct(target[i] * 100)}</b></div>`, tx, ty);
 }
 function blur() {
  g.classList.remove("dim"); rows.forEach(r => r.classList.remove("on"));
  items.forEach(it => { it.gg.classList.remove("on"); gsap.to(it.gg, { x: 0, y: 0, duration: dur(.35), ease: "power3.out" }); });
  tip.hide();
 }
 }
 new ResizeObserver(() => { if (c.length && wrap.clientWidth !== lastW) render(false); }).observe(wrap);
 return { set(cur) { c = cur; render(true); } };
})();
const goal = (() => {
 const wrap = $("goalWrap");
 const nov = days.filter(d => d.date.getMonth() === 10), mtd = sum(nov, "revenue");
 const GOAL = Math.ceil(mtd / .96 / 10000) * 10000, pct = mtd / GOAL;
 const cx = 110, cy = 108, R = 84, SW = 18, A0 = -135, A1 = 135;
 const pt = (r, deg) => { const a = deg * Math.PI / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
 const arcD = (r, d0, d1, oy = 0) => { const [x0, y0] = pt(r, d0), [x1, y1] = pt(r, d1); return `M${x0},${y0 + oy}A${r},${r} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${x1},${y1 + oy}`; };
 const svg = el("svg", { viewBox: "0 0 220 196", "aria-hidden": "true" }, wrap);
 const fill = A0 + (A1 - A0) * Math.min(1, pct);
 el("path", { d: arcD(R, A0, A1, 6), fill: "none", "stroke-width": SW, "stroke-linecap": "round", style: "stroke:var(--cat-1);opacity:.1" }, svg);
 el("path", { d: arcD(R, A0, A1), fill: "none", "stroke-width": SW, "stroke-linecap": "round", style: "stroke:var(--cat-1);opacity:.16" }, svg);
 const depthArc = el("path", { d: arcD(R, A0, fill, 6), fill: "none", "stroke-width": SW, "stroke-linecap": "round", style: "stroke:var(--cat-1)" }, svg);
 const depthShade = el("path", { d: arcD(R, A0, fill, 6), fill: "none", "stroke-width": SW, "stroke-linecap": "round", stroke: "#000", opacity: .3 }, svg);
 const prog = el("path", { d: arcD(R, A0, fill), fill: "none", "stroke-width": SW, "stroke-linecap": "round", style: "stroke:var(--cat-1)" }, svg);
 const shine = el("path", { d: arcD(R + 5, A0, fill), fill: "none", "stroke-width": 3, "stroke-linecap": "round", stroke: "#fff", opacity: .55 }, svg);
 [0, .25, .5, .75, 1].forEach(t => {
 const deg = A0 + (A1 - A0) * t, [x0, y0] = pt(R - SW / 2 - 6, deg), [x1, y1] = pt(R - SW / 2 - 11, deg);
 el("line", { x1: x0, y1: y0, x2: x1, y2: y1, "stroke-width": 1.5, "stroke-linecap": "round", style: "stroke:var(--faint)" }, svg);
 });
 const [ex0, ey0] = pt(R, A0), [ex1, ey1] = pt(R, A1);
 el("text", { class: "g-end", x: ex0, y: ey0 + 28, "text-anchor": "middle" }, svg).textContent = "$0";
 el("text", { class: "g-end", x: ex1, y: ey1 + 28, "text-anchor": "middle" }, svg).textContent = fmt.moneyC(GOAL);
 const big = el("text", { class: "g-big", x: cx, y: cy + 10, "text-anchor": "middle" }, svg);
 el("text", { class: "g-sub", x: cx, y: cy + 32, "text-anchor": "middle" }, svg).textContent = "of goal";
 function run() {
 const arcs = [depthArc, depthShade, prog, shine];
 gsap.fromTo(arcs, { drawSVG: "0%" }, { drawSVG: "100%", duration: dur(1.8), ease: "power3.inOut", delay: dur(.5) });
 const s = { v: 0 };
 gsap.to(s, { v: pct * 100, duration: dur(1.8), ease: "power3.inOut", delay: dur(.5), onUpdate: () => { big.textContent = Math.round(s.v) + "%"; } });
 if (reduceMotion) big.textContent = Math.round(pct * 100) + "%";
 countTo($("gMtd"), mtd, fmt.moneyC); countTo($("gGoal"), GOAL, fmt.moneyC);
 const gap = GOAL - mtd;
 $("gGapK").textContent = gap > 0 ? "Short of goal" : "Above goal";
 countTo($("gGap"), Math.abs(gap), fmt.moneyC);
 }
 return { run };
})();
function setRange(range, first) {
 const cur = days.slice(DAYS - range), prv = days.slice(DAYS - 2 * range, DAYS - range);
 const vs = `vs previous ${range}d`;
 $("rangeText").textContent = `${fmtDay.format(cur[0].date)} – ${fmtDay.format(cur[cur.length - 1].date)}, 2026`;
 $("prevLegend").textContent = `Previous ${range} days`;
 const R = sum(cur, "revenue"), Rp = sum(prv, "revenue"), O = sum(cur, "orders"), Op = sum(prv, "orders");
 const conv = sum(cur, "paid") / sum(cur, "visits") * 100, convP = sum(prv, "paid") / sum(prv, "visits") * 100;
 const aov = R / O, aovP = Rp / Op;
 countTo($("tRev"), R, fmt.moneyC); delta($("dRev"), R - Rp, true, fmt.moneyC(Math.abs(R - Rp)), vs);
 countTo($("tOrd"), O, fmt.int); delta($("dOrd"), O - Op, true, fmt.int(Math.abs(O - Op)), vs);
 const dA = Math.round((aov - aovP) * 100) / 100;
 countTo($("tAov"), aov, fmt.money2); delta($("dAov"), dA, true, fmt.money2(Math.abs(dA)), vs);
 const dC = Math.round((conv - convP) * 100) / 100;
 countTo($("tConv"), conv, v => fmt.pct(v, 2)); delta($("dConv"), dC, true, Math.abs(dC).toFixed(2) + " pp", vs);
 sparkline($("sRev"), cur.map(d => d.revenue));
 sparkline($("sOrd"), cur.map(d => d.orders));
 sparkline($("sAov"), cur.map(d => d.revenue / d.orders));
 sparkline($("sConv"), cur.map(d => d.paid / d.visits));
 countTo($("revHero"), R, fmt.money);
 $("revNote").textContent = `${range}-day total`;
 delta($("revDelta"), R - Rp, true, fmt.pct(Math.abs((R - Rp) / Rp * 100)), vs);
 const best = cur.reduce((a, b) => (b.revenue > a.revenue ? b : a));
 $("revBest").textContent = `Best day ${fmtDay.format(best.date)} · ${fmt.moneyC(best.revenue)}`;
 rev.set(cur, prv, first);
 plans.set(cur);
 funnel.set(cur);
 chan.set(cur);
}
const range = initRange($("seg"), r => setRange(r, false));
initTilt();
entrance(() => { range.place(); setRange(7, true); goal.run(); });
}

/* ------------------------------------------------------------------ */
/* Retention page                                                  */
/* ------------------------------------------------------------------ */
function mountRetention(host, IX) {
  const { svgScope } = IX;
  const $ = k => host.querySelector('[data-k="' + k + '"]');
  const { listen, tick, q, ready } = IX;
  const ResizeObserver = IX.RO, IntersectionObserver = IX.IO;
const reduceMotion = IX.reduceMotion;
const NS = "http://www.w3.org/2000/svg";
const TARGET = 4.0;
function mulberry32(a) {
 return () => {
 a |= 0; a = (a + 0x6d2b79f5) | 0;
 let t = Math.imul(a ^ (a >>> 15), 1 | a);
 t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
 return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
 };
}
const rand = mulberry32(20261130);
const gauss = () => { let u = 0, v = 0; while (!u) u = rand(); while (!v) v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const DAYS = 60, END = new Date(2026, 10, 30), days = [];
let r = 3.97;
for (let i = 0; i < DAYS; i++) {
 const date = new Date(END); date.setDate(END.getDate() - (DAYS - 1 - i));
 const mean = i < 30 ? 3.92 : 3.92 + Math.pow((i - 30) / 29, 1.4) * 0.6;
 r = r + 0.4 * (mean - r) + gauss() * 0.06;
 days.push({
 date,
 churn: Math.round(r * 100) / 100,
 cancels: Math.max(8, Math.round(r * 4.3 + gauss() * 2.4)),
 winbacks: Math.max(1, Math.round(4 + gauss() * 1.5 + (i > 44 ? 1 : 0))),
 });
}
const riskRand = mulberry32(4242);
days.forEach(d => { const u = riskRand() + riskRand() + riskRand() - 1.5; d.atRisk = Math.round(d.cancels * 1.55 + 4 + u * 5); });
const fmtDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
const fmtLong = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
const sum = (a, k) => a.reduce((s, d) => s + d[k], 0);
const mean = (a, k) => sum(a, k) / a.length;
const dur = s => (reduceMotion ? 0 : s);
const labelIdx = (n, width, minGap = 64) => {
 const fit = Math.max(2, Math.floor(width / minGap));
 const step = Math.max(1, Math.ceil((n - 1) / (fit - 1)));
 const out = [];
 for (let i = n - 1; i >= 0; i -= step) out.unshift(i);
 return out;
};
const el = (tag, attrs = {}, parent) => {
 const n = document.createElementNS(NS, tag);
 for (const k in attrs) n.setAttribute(k, attrs[k]);
 if (parent) parent.appendChild(n);
 return n;
};
function tangents(v) {
 const n = v.length, m = [], t = new Array(n);
 for (let i = 0; i < n - 1; i++) m.push(v[i + 1] - v[i]);
 t[0] = m[0]; t[n - 1] = m[n - 2];
 for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
 for (let i = 0; i < n - 1; i++) {
 if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
 const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
 if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
 }
 return t;
}
const churn = (() => {
 const wrap = $("churnWrap");
 const tip = $("churnTip");
 const pill = $("endPill");
 const H = 280, pad = { l: 44, r: 70, t: 14, b: 30 };
 const dom = { lo: 3.5, hi: 4.5 };
 let step = .25;
 const domainFor = (c, p) => {
 const all = c.concat(p, TARGET);
 return { lo: Math.floor((Math.min(...all) - .04) / .1) * .1, hi: Math.ceil((Math.max(...all) + .04) / .1) * .1 };
 };
 const pickStep = () => { step = [.05, .1, .2, .25, .5].find(s => (dom.hi - dom.lo) / s <= 5) || 1; };
 const svg = el("svg", { height: H, "aria-hidden": "true" });
 wrap.prepend(svg);
 el("defs", {}, svg).innerHTML = `
 <linearGradient id="${svgScope}lineG" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="${H}">
  <stop offset="0" style="stop-color:var(--coral)"/><stop class="split" offset=".5" style="stop-color:var(--coral)"/>
  <stop class="split" offset=".5" style="stop-color:var(--mint)"/><stop offset="1" style="stop-color:var(--mint)"/>
 </linearGradient>
 <linearGradient id="${svgScope}fadeG" x1="0" x2="0" y1="0" y2="1">
  <stop offset="0" stop-color="#fff" style="stop-opacity:var(--area-a)"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/>
 </linearGradient>
 <mask id="${svgScope}fadeM" maskUnits="userSpaceOnUse" x="0" y="0" width="6000" height="${H}"><rect id="${svgScope}fadeR" x="0" y="0" width="6000" height="${H}" fill="url(#${svgScope}fadeG)"/></mask>
 <filter id="${svgScope}glowF" filterUnits="userSpaceOnUse" x="-50" y="-50" width="6000" height="${H + 100}"><feGaussianBlur stdDeviation="6"/></filter>
 <filter id="${svgScope}penF" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <clipPath id="${svgScope}revealC"><rect id="${svgScope}revealR" x="0" y="-20" height="${H + 40}" width="0"/></clipPath>`;
 const gGrid = el("g", {}, svg);
 const band = el("rect", { class: "c-band" }, svg);
 const tLine = el("line", { class: "c-target" }, svg);
 const tLabel = el("text", { class: "c-target-label" }, svg);
 tLabel.textContent = "Target 4.0%";
 const gClip = el("g", { "clip-path": `url(#${svgScope}revealC)` }, svg);
 const area = el("path", { fill: `url(#${svgScope}lineG)`, mask: `url(#${svgScope}fadeM)` }, gClip);
 const prev = el("path", { class: "c-prev" }, gClip);
 const glow = el("path", { class: "c-glow", stroke: `url(#${svgScope}lineG)`, filter: `url(#${svgScope}glowF)` }, svg);
 const line = el("path", { class: "c-line", stroke: `url(#${svgScope}lineG)` }, svg);
 const gDots = el("g", {}, svg);
 const gX = el("g", {}, svg);
 const cross = el("line", { class: "c-cross", opacity: 0 }, svg);
 const hPrev = el("circle", { class: "c-hover", r: 4, fill: "var(--prev)", opacity: 0 }, svg);
 const hDot = el("circle", { class: "c-hover", r: 6, opacity: 0 }, svg);
 const pulse = el("circle", { class: "c-pulse", r: 5.5, opacity: 0 }, svg);
 const last = el("circle", { class: "c-last", r: 5.5, opacity: 0 }, svg);
 const pen = el("circle", { class: "c-pen", r: 4.5, cx: 0, cy: 0, opacity: 0, filter: `url(#${svgScope}penF)` }, svg);
 const hit = el("rect", { fill: "transparent" }, svg);
 const revealR = svg.querySelector(`#${svgScope}revealR`);
 let W = 0, cur = [], prv = [], busy = true, revealed = false;
 const sx = (i, n) => pad.l + (i * (W - pad.l - pad.r)) / (n - 1);
 const sy = v => pad.t + ((dom.hi - v) / (dom.hi - dom.lo)) * (H - pad.t - pad.b);
 const colorFor = v => (v > TARGET ? "var(--coral)" : "var(--mint)");
 function pathFrom(v) {
 const n = v.length, t = tangents(v), dx = (W - pad.l - pad.r) / (n - 1);
 let d = `M${sx(0, n).toFixed(2)},${sy(v[0]).toFixed(2)}`;
 for (let i = 0; i < n - 1; i++) {
  d += `C${(sx(i, n) + dx / 3).toFixed(2)},${sy(v[i] + t[i] / 3).toFixed(2)} ${(sx(i + 1, n) - dx / 3).toFixed(2)},${sy(v[i + 1] - t[i + 1] / 3).toFixed(2)} ${sx(i + 1, n).toFixed(2)},${sy(v[i + 1]).toFixed(2)}`;
 }
 return d;
 }
 const paths = (v, pv) => {
 const d = pathFrom(v), n = v.length;
 return { line: d, area: `${d}L${sx(n - 1, n)},${H - pad.b}L${sx(0, n)},${H - pad.b}Z`, prev: pathFrom(pv) };
 };
 function frame() {
 W = wrap.clientWidth;
 svg.setAttribute("width", W);
 svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
 pickStep();
 const ty = sy(TARGET);
 svg.querySelectorAll(`#${svgScope}lineG .split`).forEach(s => s.setAttribute("offset", Math.max(0, Math.min(1, ty / H))));
 gGrid.innerHTML = "";
 const dec = step === .05 || step === .25 ? 2 : 1;
 for (let v = Math.ceil(dom.lo / step - 1e-6) * step; v <= dom.hi + 1e-6; v += step) {
  const y = Math.round(sy(v)) + .5;
  el("line", { class: "gridline", x1: pad.l, x2: W - pad.r + 8, y1: y, y2: y }, gGrid);
  el("text", { class: "tick", x: pad.l - 10, y: sy(v) + 4, "text-anchor": "end" }, gGrid).textContent = v.toFixed(dec) + "%";
 }
 band.setAttribute("x", pad.l); band.setAttribute("y", ty);
 band.setAttribute("width", W - pad.l - pad.r); band.setAttribute("height", Math.max(0, H - pad.b - ty));
 tLine.setAttribute("x1", pad.l); tLine.setAttribute("x2", W - pad.r + 8);
 tLine.setAttribute("y1", ty); tLine.setAttribute("y2", ty);
 tLabel.setAttribute("x", pad.l + 8); tLabel.setAttribute("y", ty + 15);
 hit.setAttribute("x", pad.l - 10); hit.setAttribute("y", 0);
 hit.setAttribute("width", Math.max(0, W - pad.l - pad.r + 20)); hit.setAttribute("height", H - pad.b);
 if (revealed) revealR.setAttribute("width", W + 20);
 }
 function setStatic() {
 const P = paths(cur, prv);
 line.setAttribute("d", P.line); glow.setAttribute("d", P.line);
 area.setAttribute("d", P.area); prev.setAttribute("d", P.prev);
 placeEnd(false);
 }
 function placeEnd(pop) {
 const n = cur.length, lx = sx(n - 1, n), ly = sy(cur[n - 1]);
 for (const c of [last, pulse]) { c.setAttribute("cx", lx); c.setAttribute("cy", ly); }
 last.setAttribute("fill", colorFor(cur[n - 1])); pulse.setAttribute("stroke", colorFor(cur[n - 1]));
 pill.textContent = cur[n - 1].toFixed(2) + "%";
 gsap.set(pill, { x: lx, y: ly });
 if (pop) {
  gsap.fromTo(last, { attr: { r: 0 }, opacity: 1 }, { attr: { r: 5.5 }, duration: dur(.6), ease: "back.out(3)" });
  gsap.to(pulse, { opacity: 1, duration: dur(.4), delay: dur(.3) });
  gsap.fromTo(pill, { opacity: 0, scale: .6, transformOrigin: "0% 50%" }, { opacity: 1, scale: 1, duration: dur(.5), ease: "back.out(2)", delay: dur(.1) });
 }
 }
 function dots(pop) {
 gDots.innerHTML = "";
 const n = cur.length;
 if (n > 14) return;
 const list = [];
 for (let i = 0; i < n - 1; i++) list.push(el("circle", { class: "c-dot", cx: sx(i, n), cy: sy(cur[i]), r: 3.5, fill: colorFor(cur[i]) }, gDots));
 if (pop) gsap.from(list, { attr: { r: 0 }, duration: dur(.45), ease: "back.out(3)", stagger: dur(.04) });
 }
 function xLabels(fade) {
 gX.innerHTML = "";
 const n = cur.length, marks = labelIdx(n, W - pad.l - pad.r);
 const list = marks.map(i => {
  const t = el("text", { class: "tick", x: sx(i, n), y: H - 8, "text-anchor": i === 0 && marks.length > 1 ? "start" : i === n - 1 ? "end" : "middle" }, gX);
  t.textContent = fmtDay.format(days[days.length - n + i].date);
  return t;
 });
 if (fade) gsap.from(list, { opacity: 0, y: 6, duration: dur(.35), stagger: dur(.03) });
 }
 function table() {
 const rows = cur.map((v, i) => `<tr><td>${fmtLong.format(days[days.length - cur.length + i].date)}</td><td>${v.toFixed(2)}%</td><td>${prv[i].toFixed(2)}%</td></tr>`).join("");
 $("churnTable").innerHTML = `<table><thead><tr><th>Day</th><th>Churn</th><th>Previous period</th></tr></thead><tbody>${rows}</tbody></table>`;
 }
 function reveal(delay) {
 const d = 1.7, ease = "power2.inOut";
 const tl = gsap.timeline({
  delay: dur(delay),
  onComplete: () => {
  revealed = true; busy = false;
  if (wrap.clientWidth !== W) { frame(); setStatic(); xLabels(false); dots(false); }
  },
 });
 tl.fromTo([line, glow], { drawSVG: "0%" }, {
  drawSVG: "100%", duration: dur(d), ease,
  onComplete: () => { for (const p of [line, glow]) { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; } },
 }, 0)
  .fromTo(revealR, { attr: { width: 0 } }, { attr: { width: W + 20 }, duration: dur(d), ease }, 0)
  .set(pen, { opacity: reduceMotion ? 0 : 1 }, 0)
  .to(pen, { motionPath: { path: line, align: line, alignOrigin: [.5, .5] }, duration: dur(d), ease }, 0)
  .add(() => { placeEnd(true); dots(true); }, reduceMotion ? 0 : ">-0.1")
  .to(pen, { opacity: 0, duration: dur(.3) }, "<");
 }
 function morph(d1) {
 busy = true; hide();
 gsap.to(gDots.children, { attr: { r: 0 }, duration: dur(.2), stagger: dur(.01) });
 gsap.to([last, pulse, pill], { opacity: 0, duration: dur(.15) });
 gsap.to(gX.children, { opacity: 0, duration: dur(.2) });
 const keep = { ...dom };
 Object.assign(dom, d1); const P = paths(cur, prv); Object.assign(dom, keep);
 const ease = "power3.inOut", d = .9;
 gsap.timeline({ onComplete: () => { setStatic(); frame(); xLabels(true); dots(true); placeEnd(true); busy = false; } })
  .to([line, glow], {
  morphSVG: P.line, duration: dur(d), ease,
  onUpdate: () => area.setAttribute("d", `${line.getAttribute("d")}L${W - pad.r},${H - pad.b}L${pad.l},${H - pad.b}Z`),
  }, 0)
  .to(prev, { morphSVG: P.prev, duration: dur(d), ease }, 0)
  .to(dom, { lo: d1.lo, hi: d1.hi, duration: dur(d), ease, onUpdate: frame }, 0);
 }
 function set(range, first) {
 cur = days.slice(DAYS - range).map(d => d.churn);
 prv = days.slice(DAYS - 2 * range, DAYS - range).map(d => d.churn);
 table();
 wrap.setAttribute("aria-label", `Churn trend, last ${range} days, ending at ${cur[cur.length - 1].toFixed(2)} percent against a 4.0 percent target`);
 const d1 = domainFor(cur, prv);
 if (first) {
  Object.assign(dom, d1); frame(); setStatic(); xLabels(true);
  gsap.set([last, pulse, pill], { opacity: 0 });
  reveal(.55);
  return;
 }
 morph(d1);
 }
 let focusI = -1;
 const tipX = gsap.quickTo(tip, "x", { duration: .25, ease: "power3.out" });
 const tipY = gsap.quickTo(tip, "y", { duration: .25, ease: "power3.out" });
 function show(i) {
 if (busy) return;
 const n = cur.length; i = Math.max(0, Math.min(n - 1, i));
 const first = focusI < 0 || gsap.getProperty(tip, "opacity") === 0;
 focusI = i;
 const x = sx(i, n), y = sy(cur[i]);
 gsap.to(cross, { attr: { x1: x, x2: x, y1: pad.t, y2: H - pad.b }, opacity: 1, duration: first ? 0 : .18, ease: "power2.out", overwrite: true });
 gsap.to(hDot, { attr: { cx: x, cy: y }, opacity: 1, duration: first ? 0 : .18, ease: "power2.out", overwrite: true });
 gsap.to(hPrev, { attr: { cx: x, cy: sy(prv[i]) }, opacity: 1, duration: first ? 0 : .18, ease: "power2.out", overwrite: true });
 hDot.setAttribute("fill", colorFor(cur[i]));
 const day = days[days.length - n + i], dd = i > 0 ? cur[i] - cur[i - 1] : null;
 tip.innerHTML = `<div class="t-date">${fmtLong.format(day.date)}</div>
  <div class="t-row"><span><i class="k"></i>Churn</span><b>${cur[i].toFixed(2)}%</b></div>
  <div class="t-row"><span><i class="k prev"></i>Previous period</span><b>${prv[i].toFixed(2)}%</b></div>
  ${dd === null ? "" : `<div class="t-foot">${dd >= 0 ? "+" : "−"}${Math.abs(dd).toFixed(2)} pp vs day before</div>`}`;
 const tw = tip.offsetWidth, th = tip.offsetHeight;
 const left = x + 16 + tw > W ? x - 16 - tw : x + 16, top = Math.max(0, Math.min(H - th - pad.b, y - th / 2));
 if (first) gsap.set(tip, { x: left, y: top }); else { tipX(left); tipY(top); }
 gsap.to(tip, { opacity: 1, duration: .18, overwrite: "auto" });
 }
 function hide() {
 gsap.to([cross, hDot, hPrev], { opacity: 0, duration: .15, overwrite: true });
 gsap.to(tip, { opacity: 0, duration: .15, overwrite: "auto" });
 focusI = -1;
 }
 hit.addEventListener("pointermove", e => {
 const b = svg.getBoundingClientRect(), n = cur.length;
 show(Math.round(((e.clientX - b.left - pad.l) / (W - pad.l - pad.r)) * (n - 1)));
 });
 hit.addEventListener("pointerleave", hide);
 wrap.addEventListener("keydown", e => {
 if (e.key === "ArrowRight") { show(focusI < 0 ? 0 : focusI + 1); e.preventDefault(); }
 else if (e.key === "ArrowLeft") { show(focusI < 0 ? cur.length - 1 : focusI - 1); e.preventDefault(); }
 else if (e.key === "Escape") hide();
 });
 wrap.addEventListener("blur", hide);
 let lastW = 0;
 new ResizeObserver(() => {
 if (!cur.length || busy || wrap.clientWidth === lastW) return;
 lastW = wrap.clientWidth;
 frame(); setStatic(); xLabels(false); dots(false);
 }).observe(wrap);
 return { set };
})();
const REASONS = [
 ["Too expensive", .29], ["Switched to a competitor", .21], ["Missing features", .17],
 ["Not using it enough", .15], ["Billing or payment problem", .10], ["Other", .08],
];
const VIEWS = {
 bars: { title: "Cancellations per day", sub: "Subscribers who cancelled, before win-back offers" },
 mixed: { title: "At risk, cancelled and won back", sub: "Subscribers flagged as likely to cancel, how many did, and how many win-back offers recovered" },
 donut: { title: "Why subscribers cancelled", sub: "Reason given at cancellation, share of the period" },
 ranked: { title: "Top cancellation reasons", sub: "Reasons ranked by number of cancellations in the period" },
};
function reasonCounts(slice) {
 const total = sum(slice, "cancels");
 const raw = REASONS.map(([name, s], i) => ({ name, i, exact: s * total }));
 raw.forEach(r => { r.count = Math.floor(r.exact); });
 let left = total - raw.reduce((s, r) => s + r.count, 0);
 [...raw].sort((a, b) => (b.exact - b.count) - (a.exact - a.count)).forEach(r => { if (left-- > 0) r.count++; });
 return { total, raw };
}
const bars = (() => {
 const wrap = $("barsWrap"), tip = $("barsTip");
 const legend = $("barsLegend");
 const svg = el("svg", { "aria-hidden": "true" });
 wrap.prepend(svg);
 el("defs", {}, svg).innerHTML = `
 <linearGradient id="${svgScope}frontG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--bar-front-top)"/><stop offset="1" style="stop-color:var(--bar-front-bottom)"/></linearGradient>
 <linearGradient id="${svgScope}sideG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--bar-side-top)"/><stop offset="1" style="stop-color:var(--bar-side-bottom)"/></linearGradient>
 <linearGradient id="${svgScope}hFrontG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:var(--bar-front-top)"/><stop offset="1" style="stop-color:var(--bar-front-top);stop-opacity:.55"/></linearGradient>
 <linearGradient id="${svgScope}sheenG" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <linearGradient id="${svgScope}ringSheen" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
 <radialGradient id="${svgScope}puckShadow"><stop offset="0" stop-color="#0a2540" stop-opacity=".28"/><stop offset="1" stop-color="#0a2540" stop-opacity="0"/></radialGradient>`;
 const g = el("g", {}, svg);
 let data = [], W = 0, H = 240, view = "mixed", items = [], fi = -1, hover = null;
 function render(animate) {
 W = wrap.clientWidth;
 g.innerHTML = ""; items = []; fi = -1;
 gsap.set(tip, { opacity: 0 });
 svg.classList.remove("bars-dim");
 if (view === "donut") donut(animate);
 else if (view === "ranked") ranked(animate);
 else columns(animate, view === "mixed");
 svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
 legend.innerHTML = view === "mixed"
  ? `<span><i class="sw area"></i>Flagged at risk</span><span><i class="sw bar"></i>Cancelled</span><span><i class="sw line"></i>Won back</span>` : "";
 wrap.setAttribute("aria-label", view === "donut" ? "Cancellations by reason, donut chart" : view === "mixed" ? "Cancellations and win-backs per day" : "Cancellations per day");
 }
 function columns(animate, mixed) {
 H = mixed ? 260 : 240;
 const pad = { l: 44, r: 24, t: 26, b: 30 };
 const max = Math.max(...data.map(d => d.cancels));
 const top = Math.ceil(Math.max(max, ...(mixed ? data.map(d => d.atRisk) : [])) / 10) * 10;
 const sy = v => pad.t + (1 - v / top) * (H - pad.t - pad.b), base = sy(0);
 const n = data.length, slot = (W - pad.l - pad.r) / n, bw = Math.min(24, slot * .58);
 const depth = Math.max(3, Math.min(9, bw * .38)), dx = depth, dy = depth * .6;
 for (const v of [0, top / 2, top]) {
  const y = Math.round(sy(v)) + .5;
  el("line", { class: "gridline", x1: pad.l, x2: W - pad.r, y1: y, y2: y }, g);
  el("text", { class: "tick", x: pad.l - 10, y: sy(v) + 4, "text-anchor": "end" }, g).textContent = v;
 }
 el("polygon", { points: `${pad.l},${base} ${W - pad.r},${base} ${W - pad.r + dx},${base - dy} ${pad.l + dx},${base - dy}`, fill: "var(--floor)" }, g);
 const px = i => pad.l + slot * (i + .5);
 const curve = v => {
  const t = tangents(v);
  let d = `M${px(0)},${sy(v[0])}`;
  for (let i = 0; i < n - 1; i++) d += `C${px(i) + slot / 3},${sy(v[i] + t[i] / 3)} ${px(i + 1) - slot / 3},${sy(v[i + 1] - t[i + 1] / 3)} ${px(i + 1)},${sy(v[i + 1])}`;
  return d;
 };
 let risk = null;
 if (mixed) {
  const rd = curve(data.map(d => d.atRisk));
  risk = el("g", { class: "risk" }, g);
  el("path", { class: "r-area", d: `${rd}L${px(n - 1)},${base}L${px(0)},${base}Z` }, risk);
  el("path", { class: "r-edge", d: rd }, risk);
 }
 const maxI = data.findIndex(d => d.cancels === max);
 const marks = new Set(labelIdx(n, W - pad.l - pad.r));
 const layer = el("g", {}, g);
 const cols = data.map((d, i) => {
  const cx = pad.l + slot * (i + .5), x0 = cx - bw / 2, x1 = cx + bw / 2, ty = sy(d.cancels);
  const col = el("g", { class: "col" }, layer);
  el("polygon", { points: `${x1},${ty} ${x1 + dx},${ty - dy} ${x1 + dx},${base - dy} ${x1},${base}`, fill: `url(#${svgScope}sideG)` }, col);
  el("rect", { x: x0, y: ty, width: bw, height: base - ty, fill: `url(#${svgScope}frontG)` }, col);
  el("rect", { x: x0, y: ty, width: bw, height: base - ty, fill: `url(#${svgScope}sheenG)` }, col);
  el("polygon", { points: `${x0},${ty} ${x1},${ty} ${x1 + dx},${ty - dy} ${x0 + dx},${ty - dy}`, fill: "var(--bar-cap)" }, col);
  el("path", { class: "col-hi", d: `M${x0 + .5},${base}V${ty + .5}H${x1}` }, col);
  if (marks.has(i)) el("text", { class: "tick", x: cx, y: H - 8, "text-anchor": "middle" }, g).textContent = fmtDay.format(d.date);
  items.push({ node: col, cx: cx + dx / 2, ty: ty - dy, lift: true });
  return col;
 });
 const lbl = el("text", { class: "bar-label", x: items[maxI].cx, y: items[maxI].ty - 7, "text-anchor": "middle" }, g);
 lbl.textContent = max;
 let wline = null, wdots = [];
 if (mixed) {
  const v = data.map(d => d.winbacks), d = curve(v);
  el("path", { class: "w-glow", d }, g);
  wline = el("path", { class: "w-line", d }, g);
  if (n <= 14) wdots = v.map((w, i) => el("circle", { class: "w-dot", cx: px(i), cy: sy(w), r: 3.5 }, g));
  const endT = el("text", { class: "w-end", x: px(n - 1) + 8, y: sy(v[n - 1]) + 4 }, g);
  endT.textContent = v[n - 1];
  wdots.push(endT);
 }
 data.forEach((d, i) => {
  const h = el("rect", { x: pad.l + slot * i, y: pad.t - 10, width: slot, height: H - pad.t - pad.b + 10, fill: "transparent" }, g);
  h.addEventListener("pointerenter", () => focus(i));
  h.addEventListener("pointerleave", blur);
 });
 if (animate) {
  const st = n > 14 ? .025 : .06, lead = risk ? .45 : 0;
  if (risk) gsap.fromTo(risk, { scaleY: 0, opacity: 0, transformOrigin: "50% 100%" }, { scaleY: 1, opacity: 1, duration: dur(.9), ease: "power3.out" });
  gsap.fromTo(cols, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: dur(1), ease: "elastic.out(1, .75)", stagger: dur(st), delay: dur(lead) });
  gsap.fromTo(lbl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: dur(.4), delay: dur(lead + .7 + n * st) });
  if (wline) {
  const wpair = [wline, wline.previousSibling].filter(Boolean);
  gsap.fromTo(wpair, { drawSVG: "0%" }, {
   drawSVG: "100%", duration: dur(1.2), ease: "power2.inOut", delay: dur(lead + .45),
   onComplete: () => wpair.forEach(p => { p.style.strokeDasharray = ""; p.style.strokeDashoffset = ""; }),
  });
  gsap.from(wdots, { opacity: 0, scale: 0, transformOrigin: "50% 50%", duration: dur(.35), ease: "back.out(3)", stagger: dur(.04), delay: dur(lead + 1.2) });
  }
 }
 }
 function donut(animate) {
 const { total, raw } = reasonCounts(data);
 const stacked = W < 560;
 const R = Math.min(stacked ? (W - 40) / 2 : 118, 118), ri = R * .62;
 const cx = stacked ? W / 2 : Math.max(R + 24, W * .26), cy = R + 18;
 const rowH = 34, legendX = stacked ? 8 : cx + R + 56, legendY = stacked ? cy + R + 36 : cy - (raw.length * rowH) / 2 + 6;
 H = stacked ? legendY + raw.length * rowH : 2 * R + 40;
 el("ellipse", { cx, cy: cy + R + 8, rx: R * .9, ry: 12, fill: `url(#${svgScope}puckShadow)` }, g);
 const ring = el("g", {}, g);
 const segs = raw.map((r, i) => {
  const p = el("path", { class: "seg", fill: `var(--cat-${i + 1})` }, ring);
  return { ...r, node: p, i };
 });
 el("path", { d: arc(cx, cy, R, ri, 0, Math.PI * 2 - 1e-4), fill: `url(#${svgScope}ringSheen)`, "pointer-events": "none" }, g);
 const cBig = el("text", { class: "d-big", x: cx, y: cy + 4, "text-anchor": "middle" }, g);
 const cSub = el("text", { class: "d-sub", x: cx, y: cy + 24, "text-anchor": "middle" }, g);
 cSub.textContent = "cancellations";
 let a = -Math.PI / 2;
 const gap = .018;
 segs.forEach(s => {
  const sweep = (s.count / total) * Math.PI * 2;
  s.a0 = a + gap / 2; s.a1 = a + sweep - gap / 2; s.mid = a + sweep / 2; a += sweep;
 });
 const draw = p => segs.forEach(s => {
  const end = -Math.PI / 2 + (s.a1 + Math.PI / 2) * p, start = -Math.PI / 2 + (s.a0 + Math.PI / 2) * p;
  s.node.setAttribute("d", end > start ? arc(cx, cy, R, ri, start, end) : "");
 });
 const rows = segs.map((s, i) => {
  const y = legendY + i * rowH, row = el("g", { class: "d-row" }, g);
  el("circle", { cx: legendX + 6, cy: y - 4, r: 6, fill: `var(--cat-${i + 1})` }, row);
  el("text", { class: "d-name", x: legendX + 22, y }, row).textContent = s.name;
  const right = stacked ? W - 8 : Math.min(W - 8, legendX + 330);
  el("text", { class: "d-val", x: right, y, "text-anchor": "end" }, row).textContent = `${s.count}  ·  ${Math.round((s.count / total) * 100)}%`;
  row.addEventListener("pointerenter", () => focus(i));
  row.addEventListener("pointerleave", blur);
  return row;
 });
 segs.forEach((s, i) => {
  s.node.addEventListener("pointerenter", () => focus(i));
  s.node.addEventListener("pointerleave", blur);
  items.push({ node: s.node, row: rows[i], seg: s, cx, cy, R });
 });
 hover = { cBig, cSub, total };
 cBig.textContent = total;
 if (animate && !reduceMotion) {
  const st = { p: 0 }, cnt = { v: 0 };
  draw(0);
  gsap.to(st, { p: 1, duration: 1.3, ease: "power3.inOut", onUpdate: () => draw(st.p) });
  gsap.fromTo(ring, { rotation: -60, svgOrigin: `${cx} ${cy}` }, { rotation: 0, svgOrigin: `${cx} ${cy}`, duration: 1.3, ease: "power3.out" });
  gsap.to(cnt, { v: total, duration: 1.3, ease: "power3.out", onUpdate: () => { cBig.textContent = Math.round(cnt.v); } });
  gsap.from(rows, { opacity: 0, x: 14, duration: .45, ease: "power3.out", stagger: .07, delay: .4 });
 } else draw(1);
 }
 function ranked(animate) {
 const { total, raw } = reasonCounts(data);
 const rows = [...raw].sort((a, b) => b.count - a.count);
 const rtl = getComputedStyle(wrap).direction === "rtl";
 const X = x => (rtl ? W - x : x);
 const narrow = W < 560, rowH = narrow ? 52 : 40, bh = 16, depth = 6, dx = depth, dy = depth * .6;
 const labelW = narrow ? 8 : 200, valueW = 64, top = 22;
 H = top + rows.length * rowH + 4;
 const x0 = labelW, span = W - labelW - valueW - dx, max = rows[0].count;
 el("line", { class: "gridline", x1: X(x0), x2: X(x0), y1: top - 12, y2: H - 6 }, g);
 const bars = rows.map((r, k) => {
  const yMid = top + k * rowH + (narrow ? 30 : rowH / 2), y0 = yMid - bh / 2, y1 = yMid + bh / 2;
  const x1 = x0 + Math.max(4, (r.count / max) * span);
  el("text", { class: "d-name", x: X(narrow ? x0 : x0 - 14), y: narrow ? y0 - 9 : yMid + 4, "text-anchor": narrow ? (rtl ? "end" : "start") : (rtl ? "start" : "end") }, g).textContent = r.name;
  const bar = el("g", { class: "col" }, g);
  el("polygon", { points: `${X(x0)},${y0} ${X(x1)},${y0} ${X(x1 + dx)},${y0 - dy} ${X(x0 + dx)},${y0 - dy}`, fill: "var(--bar-cap)" }, bar);
  el("polygon", { points: `${X(x1)},${y0} ${X(x1 + dx)},${y0 - dy} ${X(x1 + dx)},${y1 - dy} ${X(x1)},${y1}`, fill: `url(#${svgScope}sideG)` }, bar);
  el("rect", { x: Math.min(X(x0), X(x1)), y: y0, width: x1 - x0, height: bh, fill: `url(#${svgScope}hFrontG)` }, bar);
  el("path", { class: "col-hi", d: `M${X(x0)},${y0 + .5}H${X(x1)}` }, bar);
  const val = el("text", { class: "d-val", x: X(x1 + dx + 10), y: yMid + 4, "text-anchor": rtl ? "end" : "start" }, g);
  val.textContent = `${r.count}  ·  ${Math.round((r.count / total) * 100)}%`;
  const hit = el("rect", { x: 0, y: yMid - rowH / 2, width: W, height: rowH, fill: "transparent" }, g);
  hit.addEventListener("pointerenter", () => focus(k));
  hit.addEventListener("pointerleave", blur);
  items.push({ node: bar, cx: X(x1 + dx), ty: yMid, reason: r, total, slide: rtl ? -5 : 5 });
  return { bar, val };
 });
 if (animate) {
  gsap.fromTo(bars.map(b => b.bar), { scaleX: 0, transformOrigin: rtl ? "100% 50%" : "0% 50%" }, { scaleX: 1, duration: dur(1.1), ease: "elastic.out(1, .8)", stagger: dur(.08) });
  gsap.from(bars.map(b => b.val), { opacity: 0, x: rtl ? 10 : -10, duration: dur(.4), stagger: dur(.08), delay: dur(.5) });
 }
 }
 function arc(cx, cy, R, r, a0, a1) {
 const large = a1 - a0 > Math.PI ? 1 : 0;
 const p = (rad, a) => `${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`;
 return `M${p(R, a0)}A${R},${R} 0 ${large} 1 ${p(R, a1)}L${p(r, a1)}A${r},${r} 0 ${large} 0 ${p(r, a0)}Z`;
 }
 function focus(i) {
 fi = i;
 svg.classList.add("bars-dim");
 items.forEach((it, k) => {
  it.node.classList.toggle("on", k === i);
  if (it.row) it.row.classList.toggle("on", k === i);
  if (it.lift) gsap.to(it.node, { y: k === i ? -5 : 0, duration: .3, ease: "power3.out", overwrite: "auto" });
  if (it.slide) gsap.to(it.node, { x: k === i ? it.slide : 0, duration: .3, ease: "power3.out", overwrite: "auto" });
  if (it.seg) gsap.to(it.node, { x: k === i ? Math.cos(it.seg.mid) * 8 : 0, y: k === i ? Math.sin(it.seg.mid) * 8 : 0, duration: .35, ease: "power3.out", overwrite: "auto" });
 });
 let html, tx, ty;
 if (view === "donut") {
  const s = items[i].seg, share = Math.round((s.count / hover.total) * 100);
  hover.cBig.textContent = share + "%"; hover.cSub.textContent = s.name.toLowerCase();
  html = `<div class="t-date">${s.name}</div><div class="t-row"><span>Cancellations</span><b>${s.count}</b></div><div class="t-row"><span>Share</span><b>${share}%</b></div>`;
  tx = items[i].cx + Math.cos(s.mid) * (items[i].R + 16); ty = items[i].cy + Math.sin(s.mid) * (items[i].R + 16);
 } else if (view === "ranked") {
  const r = items[i].reason;
  html = `<div class="t-date">${r.name}</div><div class="t-row"><span>Cancellations</span><b>${r.count}</b></div><div class="t-row"><span>Share</span><b>${Math.round((r.count / items[i].total) * 100)}%</b></div>`;
  tx = items[i].cx + 70; ty = items[i].ty;
 } else {
  const d = data[i];
  html = `<div class="t-date">${fmtLong.format(d.date)}</div>
  ${view === "mixed" ? `<div class="t-row"><span><i class="sw area"></i>Flagged at risk</span><b>${d.atRisk}</b></div>` : ""}
  <div class="t-row"><span><i class="sw bar"></i>Cancelled</span><b>${d.cancels}</b></div>
  <div class="t-row"><span><i class="sw line"></i>Won back</span><b>${d.winbacks}</b></div>`;
  tx = items[i].cx; ty = items[i].ty;
 }
 tip.innerHTML = html;
 const tw = tip.offsetWidth, th = tip.offsetHeight;
 const x = tx + 18 + tw > W ? tx - 18 - tw : tx + 18;
 gsap.to(tip, { x, y: Math.max(0, Math.min(H - th, ty - th / 2)), opacity: 1, duration: .22, ease: "power3.out", overwrite: true });
 }
 function blur() {
 svg.classList.remove("bars-dim");
 items.forEach(it => {
  it.node.classList.remove("on"); if (it.row) it.row.classList.remove("on");
  gsap.to(it.node, { x: 0, y: 0, duration: .3, overwrite: "auto" });
 });
 if (view === "donut" && hover) { hover.cBig.textContent = hover.total; hover.cSub.textContent = "cancellations"; }
 gsap.to(tip, { opacity: 0, duration: .15, overwrite: true });
 fi = -1;
 }
 wrap.addEventListener("keydown", e => {
 if (e.key === "Escape") return blur();
 if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
 e.preventDefault();
 const n = items.length;
 focus(fi < 0 ? (e.key === "ArrowRight" ? 0 : n - 1) : (fi + (e.key === "ArrowRight" ? 1 : -1) + n) % n);
 });
 wrap.addEventListener("blur", blur);
 let lastW = 0;
 new ResizeObserver(() => { if (data.length && wrap.clientWidth !== lastW) { lastW = wrap.clientWidth; render(false); } }).observe(wrap);
 function swap(fn) {
 if (reduceMotion || !data.length) { fn(); return; }
 gsap.to(g, { opacity: 0, y: 6, duration: .18, ease: "power2.in", onComplete: () => { fn(); gsap.fromTo(g, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: .3, ease: "power2.out" }); } });
 }
 return {
 set(range) { data = days.slice(DAYS - range); render(true); },
 setView(v) {
  view = v;
  const t = $("barsTitle"), s = $("barsSub");
  gsap.to([t, s], { opacity: 0, duration: dur(.15), onComplete: () => { t.textContent = VIEWS[v].title; s.textContent = VIEWS[v].sub; gsap.to([t, s], { opacity: 1, duration: dur(.25) }); } });
  swap(() => render(true));
 },
 };
})();
(() => {
 const dd = $("viewDD"), btn = dd.querySelector("button"), menu = dd.querySelector("[role=listbox]");
 const opts = [...menu.querySelectorAll("[role=option]")], value = $("ddValue");
 let open = false, active = 0;
 const mark = i => { active = i; opts.forEach((o, k) => o.classList.toggle("active", k === i)); menu.setAttribute("aria-activedescendant", opts[i].id); };
 function show() {
 if (open) return; open = true;
 menu.hidden = false; btn.setAttribute("aria-expanded", "true");
 mark(opts.findIndex(o => o.getAttribute("aria-selected") === "true"));
 gsap.fromTo(menu, { opacity: 0, y: -10, scale: .94, filter: "blur(8px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: dur(.35), ease: "back.out(1.6)", transformOrigin: "100% 0%" });
 gsap.fromTo(opts, { opacity: 0, x: 10 }, { opacity: 1, x: 0, duration: dur(.3), stagger: dur(.05), delay: dur(.05) });
 gsap.to(btn.querySelector(".chev"), { rotation: 180, duration: dur(.3) });
 menu.focus();
 }
 function hideMenu(focusBtn) {
 if (!open) return; open = false;
 btn.setAttribute("aria-expanded", "false");
 gsap.to(btn.querySelector(".chev"), { rotation: 0, duration: dur(.3) });
 gsap.to(menu, { opacity: 0, y: -6, scale: .97, duration: dur(.18), ease: "power2.in", onComplete: () => { menu.hidden = true; } });
 if (focusBtn) btn.focus();
 }
 function choose(i) {
 opts.forEach((o, k) => o.setAttribute("aria-selected", k === i));
 value.textContent = opts[i].dataset.label;
 hideMenu(true);
 bars.setView(opts[i].dataset.view);
 }
 btn.addEventListener("click", () => (open ? hideMenu(true) : show()));
 btn.addEventListener("keydown", e => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); } });
 opts.forEach((o, i) => { o.addEventListener("click", () => choose(i)); o.addEventListener("pointerenter", () => mark(i)); });
 menu.addEventListener("keydown", e => {
 if (e.key === "ArrowDown") { e.preventDefault(); mark((active + 1) % opts.length); }
 else if (e.key === "ArrowUp") { e.preventDefault(); mark((active - 1 + opts.length) % opts.length); }
 else if (e.key === "Home") { e.preventDefault(); mark(0); }
 else if (e.key === "End") { e.preventDefault(); mark(opts.length - 1); }
 else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(active); }
 else if (e.key === "Escape") { e.preventDefault(); hideMenu(true); }
 else if (e.key === "Tab") hideMenu(false);
 });
 listen(document, "pointerdown", e => { if (open && !dd.contains(e.target)) hideMenu(false); });
})();
const arrowUp = `<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5 8.5 3M4 3h4.5v4.5"/></svg>`;
const arrowDown = `<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3.5 8.5 9M8.5 4.5V9H4"/></svg>`;
const counters = new WeakMap();
function countTo(node, to, decimals = 0, suffix = "") {
 const state = counters.get(node) || { v: 0 };
 counters.set(node, state);
 const fmt = v => v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
 gsap.to(state, { v: to, duration: dur(1.2), ease: "power3.out", overwrite: true, onUpdate: () => { node.textContent = fmt(state.v); } });
 if (reduceMotion) node.textContent = fmt(to);
}
function delta(node, diff, upIsGood, unit, label) {
 if (diff === 0) { node.innerHTML = `<span class="delta"><span class="vs">No change ${label}</span></span>`; return; }
 const good = (diff > 0) === upIsGood;
 const txt = (diff > 0 ? "+" : "−") + Math.abs(diff).toLocaleString("en-US", { maximumFractionDigits: unit === " pp" ? 2 : 0 }) + unit;
 node.innerHTML = `<span class="delta ${good ? "good" : "bad"}">${diff > 0 ? arrowUp : arrowDown}${txt} <span class="vs">${label}</span></span>`;
 gsap.from(node.firstElementChild, { opacity: 0, x: -6, duration: dur(.4), ease: "power2.out" });
}
function setRange(range, first) {
 const cur = days.slice(DAYS - range), prv = days.slice(DAYS - 2 * range, DAYS - range);
 const vs = `vs previous ${range}d`;
 $("rangeText").textContent = `${fmtDay.format(cur[0].date)} – ${fmtDay.format(cur[cur.length - 1].date)}, 2026`;
 $("prevLegend").textContent = `Previous ${range} days`;
 $("heroNote").textContent = `${range}-day average`;
 const c = sum(cur, "cancels"), cp = sum(prv, "cancels"), w = sum(cur, "winbacks"), wp = sum(prv, "winbacks");
 countTo($("tCancel"), c); delta($("dCancel"), c - cp, false, "", vs);
 countTo($("tWin"), w); delta($("dWin"), w - wp, true, "", vs);
 countTo($("tNet"), c - w); delta($("dNet"), (c - w) - (cp - wp), false, "", vs);
 const m = mean(cur, "churn"), mp = mean(prv, "churn");
 countTo($("heroValue"), m, 1, "%");
 delta($("heroDelta"), Math.round((m - mp) * 100) / 100, false, " pp", vs);
 churn.set(range, first);
 bars.set(range);
}
const seg = $("seg"), segPill = seg.querySelector(".pill");
const placePill = btn => gsap.set(segPill, { x: btn.offsetLeft, width: btn.offsetWidth });
function slidePill(from, to) {
 const a = from.offsetLeft, b = to.offsetLeft, left = Math.min(a, b), right = Math.max(a + from.offsetWidth, b + to.offsetWidth);
 gsap.timeline({ defaults: { overwrite: "auto" } })
 .to(segPill, { x: left, width: right - left, scaleY: .86, duration: dur(.18), ease: "power2.in" })
 .to(segPill, { x: b, width: to.offsetWidth, scaleY: 1, duration: dur(.6), ease: "elastic.out(1, .6)" });
}
seg.querySelectorAll("button").forEach(btn => btn.addEventListener("click", () => {
 if (btn.getAttribute("aria-pressed") === "true") return;
 const was = seg.querySelector('[aria-pressed="true"]');
 seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === btn));
 slidePill(was, btn);
 setRange(+btn.dataset.range, false);
}));
const qs = new URLSearchParams(location.search);
host.querySelectorAll(".card").forEach(card => {
 const max = +card.dataset.tilt || 0;
 gsap.set(card, { transformPerspective: 1000 });
 const rx = gsap.quickTo(card, "rotationX", { duration: .6, ease: "power3.out" });
 const ry = gsap.quickTo(card, "rotationY", { duration: .6, ease: "power3.out" });
 card.addEventListener("pointermove", e => {
 const b = card.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
 card.style.setProperty("--mx", x + "px"); card.style.setProperty("--my", y + "px");
 if (!reduceMotion && max) { rx((.5 - y / b.height) * max); ry((x / b.width - .5) * max); }
 });
 card.addEventListener("pointerleave", () => { if (max) { rx(0); ry(0); } });
});
const startRange = [7, 14, 30].includes(+qs.get("range")) ? +qs.get("range") : 7;
seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.range === startRange));
ready(() => {
 placePill(seg.querySelector('[aria-pressed="true"]'));
 if (!reduceMotion) {
 gsap.timeline()
  .from(q("[data-k=\"toolbar\"]"), { y: -16, opacity: 0, duration: .6, ease: "power3.out" })
  .from(q(".tile"), { rotationX: -55, y: 50, opacity: 0, transformOrigin: "50% 100%", duration: 1, ease: "power3.out", stagger: .09 }, .1)
  .from(q(".stack > .card"), { rotationX: 22, y: 70, scale: .96, opacity: 0, transformOrigin: "50% 0%", duration: 1.1, ease: "power3.out", stagger: .12 }, .25)
  ;
 }
 setRange(startRange, true);
});
}

/* ------------------------------------------------------------------ */
/* Runtime helpers handed to every page: scoped lookups and cleanup     */
/* ------------------------------------------------------------------ */
function createRuntime(host: HTMLElement, reduceMotion: boolean, svgScope: string) {
  const cleanups: Array<() => void> = [];
  let dead = false; // async work (font loading, the map fetch) can finish after the page is gone
  const keep = fn => (dead ? fn() : cleanups.push(fn));
  const listen = (target, type, fn, opts) => { if (dead) return; target.addEventListener(type, fn, opts); keep(() => target.removeEventListener(type, fn, opts)); };
  const tick = fn => { if (dead) return; gsap.ticker.add(fn); keep(() => gsap.ticker.remove(fn)); };
  const RO = class extends ResizeObserver { constructor(cb) { super(cb); keep(() => this.disconnect()); } };
  const IO = class extends IntersectionObserver { constructor(cb, o) { super(cb, o); keep(() => this.disconnect()); } };
  // run fn once fonts are in, unless this page was torn down meanwhile
  const ready = fn => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (!dead) fn(); });
  const kit = makeKit(host, reduceMotion, listen, ready);
  return {
    IX: { ...kit, svgScope, active: () => !dead, onDispose: keep, listen, tick, ready, RO, IO, q: gsap.utils.selector(host) },
    dispose() {
      dead = true;
      cleanups.splice(0).forEach(fn => { try { fn(); } catch (e) { /* already gone */ } });
      gsap.killTweensOf(host.querySelectorAll("*"));
    },
  };
}

const MOUNTS = { analytics: mountAnalytics, audience: mountAudience, revenue: mountRevenue, retention: mountRetention };

/* ------------------------------------------------------------------ */
/* Navigation, locked pages, theme                                      */
/* ------------------------------------------------------------------ */
type PageId = "analytics" | "audience" | "revenue" | "retention";
type LockedId = "products" | "command-center" | "reports";
type View = PageId | `locked:${LockedId}`;

const Icon = ({ d, children }: { d?: string; children?: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
    {d ? <path d={d} /> : children}
  </svg>
);
const ICONS = {
  analytics: <Icon d="M5 20V11M11 20V5M17 20v-6M3 20h18" />,
  audience: <Icon><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></Icon>,
  revenue: <Icon d="M12 3v18M16.5 7.5C16 6 14.3 5 12 5c-2.6 0-4.5 1.3-4.5 3.2 0 4.3 9 2.3 9 6.6 0 2-2 3.2-4.5 3.2-2.4 0-4.1-1-4.6-2.6" />,
  retention: <Icon d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" />,
  more: <Icon><circle cx="5" cy="12" r="1.2" /><circle cx="12" cy="12" r="1.2" /><circle cx="19" cy="12" r="1.2" /></Icon>,
  lock: <Icon><rect x="5" y="11" width="14" height="10" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Icon>,
  products: <Icon><path d="M21 8 12 3 3 8v8l9 5 9-5z" /><path d="m3 8 9 5 9-5M12 13v8" /></Icon>,
  "command-center": <Icon><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></Icon>,
  reports: <Icon><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></Icon>,
  sun: <Icon><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></Icon>,
  moon: <Icon d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />,
  arrow: <Icon d="M5 12h14M13 6l6 6-6 6" />,
  back: <Icon d="M19 12H5M11 18l-6-6 6-6" />,
  logo: <Icon d="M4 16l5-5 4 4 7-8" />,
};

const TABS: { id: PageId; label: string }[] = [
  { id: "analytics", label: "Analytics" },
  { id: "audience", label: "Audience" },
  { id: "revenue", label: "Revenue" },
  { id: "retention", label: "Retention" },
];

// What each locked page holds in the full template.
const LOCKED: Record<LockedId, { label: string; subtitle: string; bullets: string[]; kind: "table" | "bento" | "report" }> = {
  products: {
    label: "Products",
    subtitle: "Everything sold one order at a time, with its own sales and buyers.",
    bullets: [
      "Every product in one list with its sales, buyers and stock",
      "A page per product with units sold per day and a recommended next step",
      "Product information and alerts when something runs low on stock",
      "Subscription plans alongside, with who subscribes and who leaves",
    ],
    kind: "table",
  },
  "command-center": {
    label: "Command Center",
    subtitle: "Your dashboard. Add, move and resize cards from any page.",
    bullets: [
      "A dashboard you build yourself: add, move and resize cards from any page",
      "Cards for revenue activity, payments, revenue mix, churn risk and the operations queue",
      "Several saved dashboards with a date picker and a one-click layout reset",
      "Campaign inbox, approvals and connected systems in the same workspace",
    ],
    kind: "bento",
  },
  reports: {
    label: "Reports",
    subtitle: "Daily readings for each metric and the catalog, ready to export.",
    bullets: [
      "Daily readings for every metric, ready to export",
      "Catalog performance across products and plans",
      "A before-and-after view to compare two periods side by side",
    ],
    kind: "report",
  },
};

function Skeleton({ kind }: { kind: "table" | "bento" | "report" }) {
  const bars = [38, 62, 48, 74, 56, 86, 66, 92, 70, 58, 80, 64];
  const spark = "M0 28 C12 24 18 30 30 22 S50 12 62 16 S84 6 100 8";
  if (kind === "table")
    return (
      <div className="lk-sk lk-sk-table">
        <div className="lk-row4">{[0, 1, 2, 3].map(i => <div key={i} className={"lk-card" + (i === 0 ? " hi" : "")}><i /><b /><svg viewBox="0 0 100 34"><path d={spark} /></svg></div>)}</div>
        <div className="lk-split">
          <div className="lk-card lk-list">{[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="lk-line"><span className="lk-dot" /><i /><em /><b /></div>)}</div>
          <div className="lk-card lk-detail"><i /><b /><svg viewBox="0 0 100 40"><path d={spark} /><path d={spark + " L100 40 L0 40 Z"} className="fill" /></svg><em /><em /></div>
        </div>
      </div>
    );
  if (kind === "bento")
    return (
      <div className="lk-sk lk-sk-bento">
        <div className="lk-card span2"><i /><svg viewBox="0 0 200 60"><path d="M0 48 C30 40 40 50 70 36 S120 14 150 22 S180 8 200 10" /><path d="M0 48 C30 40 40 50 70 36 S120 14 150 22 S180 8 200 10 L200 60 L0 60 Z" className="fill" /></svg></div>
        <div className="lk-card"><i /><div className="lk-ring" /></div>
        <div className="lk-card"><i /><div className="lk-bars">{bars.slice(0, 8).map((h, k) => <span key={k} style={{ height: h + "%" }} />)}</div></div>
        <div className="lk-card span2 lk-list">{[0, 1, 2, 3].map(i => <div key={i} className="lk-line"><span className="lk-dot" /><i /><em /><b /></div>)}</div>
        <div className="lk-card"><i /><b /><b className="short" /></div>
      </div>
    );
  return (
    <div className="lk-sk lk-sk-report">
      <div className="lk-card lk-list">
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} className="lk-line rep"><i /><svg viewBox="0 0 100 34"><path d={spark} /></svg><b /></div>
        ))}
      </div>
      <div className="lk-card"><i /><div className="lk-bars">{bars.map((h, k) => <span key={k} style={{ height: h + "%" }} />)}</div></div>
    </div>
  );
}

function LockedView({ id, templateName, purchaseUrl, onBack, reduceMotion }) {
  const ref = useRef<HTMLDivElement>(null);
  const info = LOCKED[id];
  useLayoutEffect(() => {
    if (reduceMotion || !ref.current) return;
    const q = gsap.utils.selector(ref.current);
    const tl = gsap.timeline();
    tl.from(q(".lk-head > *"), { y: 14, opacity: 0, duration: .5, ease: "power3.out", stagger: .06 })
      .from(q(".lk-hero"), { rotationX: -28, y: 30, opacity: 0, transformOrigin: "50% 0%", transformPerspective: 900, duration: .9, ease: "power3.out" }, .1)
      .from(q(".lk-list-items li"), { x: -14, opacity: 0, duration: .45, ease: "power3.out", stagger: .07 }, .35)
      .from(q(".lk-cta > *"), { y: 10, opacity: 0, duration: .4, ease: "power3.out", stagger: .06 }, .5)
      .from(q(".lk-preview"), { y: 40, opacity: 0, scale: .97, duration: 1, ease: "power3.out" }, .3)
      .from(q(".lk-sk .lk-card"), { y: 20, opacity: 0, duration: .6, ease: "power3.out", stagger: .05 }, .45);
    const float = gsap.to(q(".lk-badge-lock"), { y: -3, duration: 1.6, ease: "sine.inOut", repeat: -1, yoyo: true });
    return () => { tl.kill(); float.kill(); };
  }, [id, reduceMotion]);
  return (
    <div ref={ref} className="lk">
      <div className="toolbar lk-head">
        <div>
          <h1>{info.label}</h1>
          <p>{info.subtitle}</p>
        </div>
      </div>
      <section className="lk-hero">
        <div className="lk-hero-top">
          <span className="lk-chip">{ICONS[id]}</span>
          <span className="lk-badge"><span className="lk-badge-lock">{ICONS.lock}</span>Included in the full {templateName} template</span>
        </div>
        <h2>What this page holds in the full template</h2>
        <p>{info.label} is one of the pages in the complete {templateName} dashboard. Here is what it does:</p>
      </section>
      <ul className="lk-list-items">
        {info.bullets.map(b => <li key={b}>{b}</li>)}
      </ul>
      <div className="lk-cta">
        <a className="lk-buy" href={purchaseUrl} target="_blank" rel="noopener noreferrer">Get the full template {ICONS.arrow}</a>
        <button type="button" className="lk-back" onClick={onBack}>{ICONS.back} Back to Analytics</button>
      </div>
      <div className="lk-preview card glass" aria-hidden="true">
        <Skeleton kind={info.kind} />
        <div className="lk-veil"><span>{ICONS.lock}</span></div>
      </div>
    </div>
  );
}

export interface AnalyticsDragDropDashboardProps {
  /** Page shown first. */
  defaultPage?: PageId;
  /** Light or dark glass. The sun/moon button switches it at runtime. */
  theme?: "light" | "dark";
  /** Follow the visitor's reduced-motion setting (recommended). */
  respectReducedMotion?: boolean;
  /** Where "Get the full template" on the locked pages links to. */
  purchaseUrl?: string;
  /** Name of the full template, used on the locked pages. */
  templateName?: string;
  /** Wordmark next to the logo. */
  brand?: string;
  /** Independent per-page card arrangements, saved on this device. */
  storageKey?: string;
  className?: string;
}

export function AnalyticsDragDropDashboard({
  defaultPage = "analytics",
  theme: themeProp = "light",
  respectReducedMotion = true,
  purchaseUrl = "https://21st.dev/@automateflows",
  templateName = "ATLAS",
  brand = "Insights",
  storageKey = "analytics-drag-drop-dashboard.layout.v2",
  className = "",
}: AnalyticsDragDropDashboardProps) {
  const [theme, setTheme] = useState(themeProp);
  useEffect(() => setTheme(themeProp), [themeProp]);
  const [view, setView] = useState<View>(defaultPage);
  useEffect(() => setView(defaultPage), [defaultPage]);
  const [moreOpen, setMoreOpen] = useState(false);
  const [osReduce, setOsReduce] = useState(false);
  const [liquid, setLiquid] = useState(false);
  const viewRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreBtnRef = useRef<HTMLButtonElement>(null);
  const leaving = useRef(false);
  const menuId = useId();
  const svgScope = "insights-" + menuId.replace(/[^a-z0-9_-]/gi, "") + "-";
  const reduceMotion = respectReducedMotion && osReduce;

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setOsReduce(mq.matches);
    set(); mq.addEventListener("change", set);
    const ua = navigator.userAgentData;
    setLiquid(!!(ua && ua.brands.some(b => /Chromium/.test(b.brand))));
    return () => mq.removeEventListener("change", set);
  }, []);

  // draw the active page's charts; everything is torn down when the page changes
  useEffect(() => {
    const host = viewRef.current;
    leaving.current = false;
    if (!host || view.startsWith("locked:")) return;
    // fresh markup every mount, so a re-run effect (React StrictMode) never draws twice
    host.innerHTML = MARKUP[view];
    const rt = createRuntime(host, reduceMotion, svgScope);
    MOUNTS[view](host, rt.IX);
    let removeLayout: (() => void) | undefined;
    rt.IX.ready(() => { removeLayout = mountGlassCardLayout(host, view, storageKey); });
    gsap.fromTo(host, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: reduceMotion ? 0 : .35, ease: "power2.out" });
    return () => {
      removeLayout?.();
      rt.dispose();
      gsap.killTweensOf(host);
    };
  }, [view, reduceMotion, storageKey, svgScope]);

  // liquid pill under the active tab; it stretches toward the new one before settling
  const activeKey = view.startsWith("locked:") ? "more" : view;
  const placePill = useCallback((stretchFrom?: HTMLElement) => {
    const tabs = tabsRef.current, pill = pillRef.current;
    if (!tabs || !pill) return;
    const to = tabs.querySelector(`[data-tab="${activeKey}"]`) as HTMLElement;
    if (!to) return;
    if (!stretchFrom || reduceMotion) { gsap.set(pill, { x: to.offsetLeft, width: to.offsetWidth, scaleY: 1 }); return; }
    const left = Math.min(stretchFrom.offsetLeft, to.offsetLeft), right = Math.max(stretchFrom.offsetLeft + stretchFrom.offsetWidth, to.offsetLeft + to.offsetWidth);
    gsap.timeline({ defaults: { overwrite: "auto" } })
      .to(pill, { x: left, width: right - left, scaleY: .86, duration: .18, ease: "power2.in" })
      .to(pill, { x: to.offsetLeft, width: to.offsetWidth, scaleY: 1, duration: .6, ease: "elastic.out(1, .6)" });
  }, [activeKey, reduceMotion]);
  const prevKey = useRef(activeKey);
  useLayoutEffect(() => {
    const tabs = tabsRef.current;
    const from = prevKey.current !== activeKey ? (tabs?.querySelector(`[data-tab="${prevKey.current}"]`) as HTMLElement) : undefined;
    placePill(from);
    prevKey.current = activeKey;
  }, [activeKey, placePill]);
  useEffect(() => {
    const tabs = tabsRef.current;
    if (!tabs) return;
    const ro = new ResizeObserver(() => placePill());
    ro.observe(tabs);
    document.fonts?.ready.then(() => placePill());
    return () => ro.disconnect();
  }, [placePill]);

  const go = useCallback((next: View) => {
    setMoreOpen(false);
    if (next === view || leaving.current) return;
    const host = viewRef.current;
    if (!host || reduceMotion) { setView(next); return; }
    leaving.current = true;
    gsap.to(host, {
      opacity: 0, y: 14, duration: .24, ease: "power2.in",
      onComplete: () => { leaving.current = false; setView(next); },
    });
  }, [view, reduceMotion]);

  // More menu: open with a glassy drop, close on outside click or Escape
  useEffect(() => {
    if (!moreOpen) return;
    const menu = moreRef.current;
    if (menu && !reduceMotion) {
      gsap.fromTo(menu, { opacity: 0, y: -8, scale: .95, filter: "blur(8px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: .35, ease: "back.out(1.6)" });
      gsap.fromTo(menu.querySelectorAll("[role=menuitem]"), { opacity: 0, x: 10 }, { opacity: 1, x: 0, duration: .3, stagger: .05, delay: .05 });
    }
    (menu?.querySelector("[role=menuitem]") as HTMLElement)?.focus({ preventScroll: true });
    const down = (e: PointerEvent) => { if (!menu?.contains(e.target as Node) && !moreBtnRef.current?.contains(e.target as Node)) setMoreOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMoreOpen(false); moreBtnRef.current?.focus(); } };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [moreOpen, reduceMotion]);
  const menuKeys = (e: React.KeyboardEvent) => {
    const items = [...(moreRef.current?.querySelectorAll("[role=menuitem]") ?? [])] as HTMLElement[];
    const i = items.indexOf(document.activeElement as HTMLElement);
    const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault(); items[(next + items.length) % items.length]?.focus({ preventScroll: true });
  };

  const locked = view.startsWith("locked:") ? (view.slice(7) as LockedId) : null;

  return (
    <div style={{ "--glass-dashboard-filter": `url(#${svgScope}liquid)` } as React.CSSProperties} className={`ixd glass-drag-dashboard${liquid ? " liquid" : ""}${reduceMotion ? " reduce" : ""} ${className}`} data-theme={theme}>
      <style>{CSS + BOARD_STYLES}</style>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
        <filter id={svgScope + "liquid"} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.01" numOctaves={2} seed={11} result="noise" />
          <feGaussianBlur in="noise" stdDeviation={2.5} result="soft" />
          <feDisplacementMap in="SourceGraphic" in2="soft" scale={34} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div className="page">
        <header className="ixd-top">
          <div className="brand"><span className="mark">{ICONS.logo}</span>{brand}</div>
          <nav className="ixd-nav" aria-label="Dashboard pages">
            <div className="tabs glass" ref={tabsRef}>
              <span className="pill" ref={pillRef} aria-hidden="true" />
              {TABS.map(t => (
                <button key={t.id} type="button" data-tab={t.id} aria-current={view === t.id ? "page" : undefined} onClick={() => go(t.id)}>
                  {ICONS[t.id]}<span>{t.label}</span>
                </button>
              ))}
              <button
                ref={moreBtnRef} type="button" data-tab="more" aria-haspopup="menu" aria-expanded={moreOpen} aria-controls={menuId}
                aria-current={locked ? "page" : undefined} onClick={() => setMoreOpen(o => !o)}
              >
                {ICONS.more}<span>More</span>
              </button>
            </div>
            {moreOpen && (
              <div className="ixd-more glass" id={menuId} ref={moreRef} role="menu" aria-label="More pages" onKeyDown={menuKeys}>
                <div className="ixd-more-head">
                  <b>More</b>
                  <button type="button" aria-label="Close" onClick={() => setMoreOpen(false)}><Icon d="M6 6l12 12M18 6 6 18" /></button>
                </div>
                <p className="ixd-more-label">In the full {templateName} template</p>
                {(Object.keys(LOCKED) as LockedId[]).map(id => (
                  <button key={id} type="button" role="menuitem" className={locked === id ? "on" : ""} onClick={() => go(`locked:${id}`)}>
                    <span className="ic">{ICONS[id]}</span>
                    <span className="tx"><b>{LOCKED[id].label}</b><small>{LOCKED[id].subtitle}</small></span>
                    <span className="lock" aria-label="Locked">{ICONS.lock}</span>
                  </button>
                ))}
              </div>
            )}
          </nav>
          <button className="icon-btn glass" type="button" onClick={() => setTheme(t => (t === "dark" ? "light" : "dark"))} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>
            {theme === "dark" ? ICONS.sun : ICONS.moon}
          </button>
        </header>
        {locked ? (
          <div key={view} ref={viewRef} className="ixd-view">
            <LockedView id={locked} templateName={templateName} purchaseUrl={purchaseUrl} reduceMotion={reduceMotion} onBack={() => go("analytics")} />
          </div>
        ) : (
          <div key={view} ref={viewRef} className="ixd-view" />
        )}
      </div>
    </div>
  );
}

export default AnalyticsDragDropDashboard;


interface Card {
  node: HTMLElement;
  handle: HTMLButtonElement;
  origin: Comment;
  name: string;
  key: string;
}

interface PointerDrag {
  source: Card;
  id: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  initialScroll: number;
  scrollParents: HTMLElement[];
  active: boolean;
  lastFrame: number;
}

function scrollParents(node: HTMLElement) {
  const viewport = node.ownerDocument.scrollingElement as HTMLElement | null;
  const result: HTMLElement[] = [];
  for (let parent = node.parentElement; parent && parent !== viewport; parent = parent.parentElement) {
    if (/(auto|scroll)/.test(getComputedStyle(parent).overflowY)) result.push(parent);
  }
  if (viewport) result.push(viewport);
  return result;
}

function scrollTotal(nodes: HTMLElement[]) {
  return nodes.reduce((sum, el) => sum + el.scrollTop, 0);
}

function scrollAtEdge(p: PointerDrag, now: number) {
  const dt = Math.min(32, now - p.lastFrame);
  p.lastFrame = now;
  for (const el of p.scrollParents) {
    const isViewport = el === el.ownerDocument.scrollingElement;
    const box = el.getBoundingClientRect();
    const top = isViewport ? 0 : Math.max(0, box.top);
    const bottom = isViewport ? innerHeight : Math.min(innerHeight, box.bottom);
    const zone = Math.min(84, (bottom - top) / 5);
    if (zone <= 0 || p.x < box.left || p.x > box.right) continue;
    const speed = p.y > bottom - zone ? Math.min(1, (p.y - bottom + zone) / zone)
      : -Math.max(0, Math.min(1, (top + zone - p.y) / zone));
    if (speed === 0 || (speed < 0 ? el.scrollTop <= 0 : el.scrollTop + el.clientHeight >= el.scrollHeight - 1)) continue;
    el.scrollTop += Math.sign(speed) * Math.max(1, dt * speed * speed);
    break;
  }
}

function sizeOf(card: HTMLElement) {
  const parent = card.parentElement!;
  if (parent.matches(".grid-4")) return "quarter";
  if (parent.matches(".grid-3")) return "third";
  if (parent.matches(".row-c,.grid-2.even")) return "half";
  if (parent.matches(".row-a")) return parent.firstElementChild === card ? "two-fifths" : "three-fifths";
  if (parent.matches(".grid-2")) return parent.firstElementChild === card ? "five-ninths" : "four-ninths";
  return "full";
}

/** Mount after the current page has built its charts and dynamic KPI tiles. */
function mountGlassCardLayout(host: HTMLElement, page: string, storageKey = "analytics-drag-dashboard.v1") {
  const sections = Array.from(host.querySelectorAll<HTMLElement>(":scope > .stack, :scope > .grid-4, :scope > .grid-3"));
  if (!sections.length) return () => {};
  const doc = host.ownerDocument;
  const win = doc.defaultView!;
  const store = storageKey + ":" + page;
  const board = doc.createElement("div");
  board.dataset.cardBoard = page;
  sections[0].before(board);
  board.append(...sections);
  const cards: Card[] = Array.from(board.querySelectorAll<HTMLElement>("article.card")).map((node, index) => {
    const name = node.getAttribute("aria-label") || node.querySelector("h2,h3,.label")?.textContent?.trim() || "Card " + (index + 1);
    const key = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    node.dataset.cardKey = key;
    node.dataset.cardSize = sizeOf(node);
    const origin = doc.createComment("Card: " + key);
    node.before(origin);
    const handle = doc.createElement("button");
    handle.type = "button";
    handle.dataset.cardHandle = "";
    handle.setAttribute("aria-label", "Move " + name);
    handle.setAttribute("aria-pressed", "false");
    handle.title = "Drag to reorder, or select two grips. Keyboard: Space, arrows, then Enter.";
    handle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 18 12" width="15" height="10" fill="currentColor"><circle cx="3" cy="3" r="1.45"/><circle cx="9" cy="3" r="1.45"/><circle cx="15" cy="3" r="1.45"/><circle cx="3" cy="9" r="1.45"/><circle cx="9" cy="9" r="1.45"/><circle cx="15" cy="9" r="1.45"/></svg>';
    node.prepend(handle);
    return { node, handle, name, key, origin };
  });
  const live = doc.createElement("div");
  live.className = "glass-layout-announcement";
  live.setAttribute("role", "status");
  live.setAttribute("aria-live", "polite");
  host.append(live);
  const reset = doc.createElement("button");
  reset.type = "button";
  reset.className = "glass-layout-reset";
  reset.textContent = "Reset layout";
  reset.title = "Restore the original card order on this page";
  (host.querySelector(".toolbar .controls") || host.querySelector(".toolbar"))?.append(reset);
  const ctrl = new AbortController();
  const options = { signal: ctrl.signal };
  let order = cards.slice();
  let source: Card | null = null, target: Card | null = null, pointer: PointerDrag | null = null;
  let frame = 0, ignoreClick = false;
  let targetSide: "before" | "after" = "before";

  function apply(next: Card[], persist: boolean) {
    order = next;
    const custom = order.some((c, i) => cards[i] !== c);
    reset.hidden = !custom;
    if (custom) {
      board.setAttribute("data-custom-order", "");
      // Reparent the original nodes so chart listeners, filters, and SVG state survive a drop.
      board.append(...order.map(c => c.node));
    } else {
      board.removeAttribute("data-custom-order");
      for (const c of cards) if (c.origin.nextSibling !== c.node) c.origin.after(c.node);
    }
    if (persist) {
      try {
        if (custom) win.localStorage.setItem(store, JSON.stringify(order.map(c => c.key)));
        else win.localStorage.removeItem(store);
      } catch { /* Storage is optional inside embedded previews. */ }
    }
  }

  function restore(value: string | null) {
    let ids: unknown;
    try { ids = JSON.parse(value ?? "null"); } catch { /* Start with the default order. */ }
    const byKey = new Map(cards.map(c => [c.key, c]));
    const valid = new Set<Card>();
    if (Array.isArray(ids)) for (const id of ids) {
      const card = byKey.get(id);
      if (card) valid.add(card);
    }
    apply([...valid, ...cards.filter(c => !valid.has(c))], false);
  }

  function highlight(next: Card | null, side: typeof targetSide) {
    if (target === next && targetSide === side) return;
    if (target) delete target.node.dataset.dropSide;
    target = next;
    targetSide = side;
    if (next) next.node.dataset.dropSide = side;
  }

  function pick(card: Card) {
    source = card;
    card.node.dataset.cardSelected = "";
    card.handle.setAttribute("aria-pressed", "true");
    live.textContent = card.name + " selected. Choose another grip, or use the arrow keys and Enter.";
  }

  function finish(drop: boolean, focus = false) {
    cancelAnimationFrame(frame);
    if (pointer) {
      const p = pointer;
      pointer = null;
      const handle = p.source.handle;
      if (handle.hasPointerCapture(p.id)) handle.releasePointerCapture(p.id);
      delete p.source.node.dataset.cardFloating;
      p.source.node.style.removeProperty("--glass-drag-x");
      p.source.node.style.removeProperty("--glass-drag-y");
    }
    const picked = source, destination = target, after = targetSide === "after";
    highlight(null, "before");
    if (!picked) return;
    source = null;
    delete picked.node.dataset.cardSelected;
    picked.handle.setAttribute("aria-pressed", "false");
    if (drop && destination && picked !== destination) {
      const next = order.filter(c => c !== picked);
      next.splice(next.indexOf(destination) + (after ? 1 : 0), 0, picked);
      apply(next, true);
      live.textContent = picked.name + " moved to position " + (next.indexOf(picked) + 1) + " of " + next.length + ".";
    } else {
      live.textContent = picked.name + " stayed in place.";
    }
    if (focus) picked.handle.focus({ preventScroll: true });
  }

  function aim(p: PointerDrag) {
    // The lifted card is transparent to hit testing, so its original slot stays stable.
    const hit = doc.elementFromPoint(p.x, p.y)?.closest<HTMLElement>("[data-card-key]");
    const next = hit ? order.find(c => c.node === hit && c !== source) : undefined;
    if (next) {
      const bounds = next.node.getBoundingClientRect();
      const fraction = (p.y - bounds.top) / bounds.height;
      const sourceIndex = order.indexOf(p.source), targetIndex = order.indexOf(next);
      const natural = targetIndex > sourceIndex ? "after" : "before";
      const side = Math.abs(targetIndex - sourceIndex) < 2 ? natural : fraction < .28 ? "before" : fraction > .72 ? "after" : natural;
      highlight(next, side);
    } else {
      highlight(null, "before");
    }
  }

  function paint(now: number) {
    const p = pointer;
    if (!p?.active) return;
    scrollAtEdge(p, now);
    const dy = p.y - p.startY + scrollTotal(p.scrollParents) - p.initialScroll;
    p.source.node.style.setProperty("--glass-drag-x", (p.x - p.startX) + "px");
    p.source.node.style.setProperty("--glass-drag-y", dy + "px");
    aim(p);
    frame = requestAnimationFrame(paint);
  }

  function select(card: Card) {
    if (!source) { pick(card); return; }
    if (source !== card) highlight(card, order.indexOf(source) < order.indexOf(card) ? "after" : "before");
    finish(true, true);
  }

  for (const card of cards) {
    const handle = card.handle;
    handle.addEventListener("pointerdown", e => {
      if (!e.isPrimary || e.button !== 0 || pointer) return;
      ignoreClick = false;
      const parents = scrollParents(card.node);
      pointer = { source: card, id: e.pointerId, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY,
        scrollParents: parents, initialScroll: scrollTotal(parents), active: false, lastFrame: performance.now() };
      handle.setPointerCapture(e.pointerId);
    }, options);
    handle.addEventListener("pointermove", e => {
      const p = pointer;
      if (!p || p.id !== e.pointerId) return;
      p.x = e.clientX; p.y = e.clientY;
      if (p.active || Math.hypot(p.x - p.startX, p.y - p.startY) < (e.pointerType === "touch" ? 7 : 4)) return;
      if (source && source !== card) {
        delete source.node.dataset.cardSelected;
        source.handle.setAttribute("aria-pressed", "false");
      }
      p.active = true;
      pick(card);
      card.node.dataset.cardFloating = "";
      paint(performance.now());
    }, options);
    handle.addEventListener("pointerup", e => {
      const p = pointer;
      if (!p || p.id !== e.pointerId) return;
      if (p.active) {
        p.x = e.clientX; p.y = e.clientY;
        aim(p);
        ignoreClick = true;
        finish(true);
      } else {
        pointer = null;
        if (handle.hasPointerCapture(e.pointerId)) handle.releasePointerCapture(e.pointerId);
      }
    }, options);
    const cancelPointer = (e: PointerEvent) => { if (pointer?.id === e.pointerId) finish(false); };
    handle.addEventListener("pointercancel", cancelPointer, options);
    handle.addEventListener("lostpointercapture", cancelPointer, options);
    handle.addEventListener("click", () => {
      if (ignoreClick) { ignoreClick = false; return; }
      select(card);
    }, options);
    handle.addEventListener("keydown", e => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!e.repeat) select(card);
        return;
      }
      if (!source || pointer || !["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(e.key)) return;
      e.preventDefault();
      const from = order.indexOf(source), current = order.indexOf(target ?? source);
      const step = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1;
      const index = e.key === "Home" ? 0 : e.key === "End" ? order.length - 1 : Math.max(0, Math.min(order.length - 1, current + step));
      highlight(index === from ? null : order[index], index > from ? "after" : "before");
      order[index].node.scrollIntoView({ block: "nearest", inline: "nearest" });
      live.textContent = source.name + ", position " + (index + 1) + " of " + order.length + ".";
    }, options);
  }

  win.addEventListener("keydown", e => { if (e.key === "Escape" && source) { e.preventDefault(); finish(false); } }, options);
  win.addEventListener("blur", () => finish(false), options);
  win.addEventListener("storage", e => {
    if (e.key !== store && e.key !== null) return;
    finish(false);
    restore(e.newValue);
  }, options);
  reset.addEventListener("click", () => {
    finish(false);
    apply(cards.slice(), true);
    cards[0]?.handle.focus({ preventScroll: true });
    live.textContent = "Original layout restored.";
  }, options);
  try { restore(win.localStorage.getItem(store)); } catch { apply(cards.slice(), false); }

  return () => {
    ctrl.abort();
    finish(false);
    apply(cards.slice(), false);
    for (const card of cards) {
      card.handle.remove();
      card.origin.remove();
      delete card.node.dataset.cardKey;
      delete card.node.dataset.cardSize;
    }
    board.before(...sections);
    board.remove();
    reset.remove();
    live.remove();
  };
}

const BOARD_STYLES = `.glass-drag-dashboard [data-card-handle] {
  position: absolute;
  top: 1px;
  left: 50%;
  translate: -50% 0;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 42px;
  height: 21px;
  padding: 0;
  color: var(--muted);
  background: transparent;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.glass-drag-dashboard [data-card-handle] svg { opacity: .7; pointer-events: none; }
.glass-drag-dashboard [data-card-handle]:is(:focus-visible,:hover,[aria-pressed="true"]) {
  background: var(--chip);
  border-color: var(--edge-hi);
  color: var(--text);
}
.glass-drag-dashboard [data-card-handle]:focus-visible,
.glass-drag-dashboard .glass-layout-reset:focus-visible { outline: 2px solid var(--cat-1); outline-offset: 1px; }
.glass-drag-dashboard [data-card-key][data-card-selected] { outline: 2px solid var(--cat-1); outline-offset: -1px; }
.glass-drag-dashboard [data-card-key][data-card-floating] {
  z-index: 30;
  pointer-events: none;
  /* The chart's GSAP tilt writes an inline "translate: none" after its entrance. */
  translate: var(--glass-drag-x, 0px) var(--glass-drag-y, 0px) !important;
  transform: none !important;
  will-change: translate;
  cursor: grabbing;
}
.glass-drag-dashboard [data-card-key][data-card-floating] * { pointer-events: none !important; }
.glass-drag-dashboard [data-drop-side] { outline: 2px dashed var(--cat-1); outline-offset: 3px; }
.glass-drag-dashboard .glass-layout-reset {
  color: var(--text);
  font: inherit;
  font-size: 12px;
  font-weight: 650;
  min-height: 36px;
  padding: 6px 12px;
  border-radius: 20px;
  border: 1px solid var(--edge-hi);
  background: var(--glass);
  cursor: pointer;
}
.glass-drag-dashboard .glass-layout-reset[hidden] { display: none; }
.glass-drag-dashboard .glass-layout-announcement {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* Untouched boards keep the chart's original row groups and exact breakpoints. Once customized,
   widths follow each card's original type; any partial row shares the available space. */
.glass-drag-dashboard [data-card-board][data-custom-order] { display: flex; flex-wrap: wrap; gap: 16px; }
.glass-drag-dashboard [data-card-board][data-custom-order] > :not([data-card-key]) { display: none; }
.glass-drag-dashboard [data-card-board][data-custom-order] > [data-card-key] {
  flex: 1 0 var(--glass-card-basis, 100%);
  min-width: 0;
  max-width: 100%;
}
.glass-drag-dashboard [data-card-size="quarter"] { --glass-card-basis: calc(25% - 12px); }
.glass-drag-dashboard [data-card-size="third"] { --glass-card-basis: calc(33.333% - 10.667px); }
.glass-drag-dashboard [data-card-size="half"] { --glass-card-basis: calc(50% - 8px); }
.glass-drag-dashboard [data-card-size="two-fifths"] { --glass-card-basis: calc(40% - 6.4px); }
.glass-drag-dashboard [data-card-size="three-fifths"] { --glass-card-basis: calc(60% - 9.6px); }
.glass-drag-dashboard [data-card-size="five-ninths"] { --glass-card-basis: calc(55.55% - 8.9px); }
.glass-drag-dashboard [data-card-size="four-ninths"] { --glass-card-basis: calc(44.44% - 7.1px); }
@container glass-insights (max-width: 980px) {
  .glass-drag-dashboard [data-card-size="quarter"] { --glass-card-basis: calc(50% - 8px); }
}
@container glass-insights (max-width: 860px) {
  .glass-drag-dashboard [data-card-size]:not([data-card-size="quarter"]):not([data-card-size="third"]) { --glass-card-basis: 100%; }
}
@container glass-insights (max-width: 760px) {
  .glass-drag-dashboard [data-card-size="third"] { --glass-card-basis: 100%; }
}
@container glass-insights (max-width: 440px) {
  .glass-drag-dashboard [data-card-size="quarter"] { --glass-card-basis: 100%; }
}
@media (pointer:coarse) {
  .glass-drag-dashboard [data-card-handle] { width: 48px; height: 29px; }
}

/* A fixed limestone backdrop lets the blue charts carry the color. */
.ixd.glass-drag-dashboard[data-theme="light"] {
  --bg-color: #d9dad4;
  --ring: #f5f5f1;
  --glass: rgb(255 255 253 / 46%);
  --glass-strong: rgb(249 250 246 / 95%);
  --shadow: 0 32px 62px -37px rgb(52 58 52 / 37%),
            0 12px 28px -21px rgb(52 58 52 / 24%);
  background:
    radial-gradient(ellipse at 10% 5%, #ebece6 0%, transparent 55%),
    radial-gradient(ellipse at 92% 42%, #c9cbc4 0%, transparent 56%),
    var(--bg-color);
}

.ixd.glass-drag-dashboard[data-theme="dark"] {
  --bg-color: #272a29;
  --ring: #323634;
  --glass: rgb(37 42 40 / 48%);
  --glass-strong: rgb(45 50 48 / 94%);
  background:
    radial-gradient(ellipse at 8% 3%, #454943 0%, transparent 58%),
    radial-gradient(ellipse at 96% 45%, #343a37 0%, transparent 54%),
    var(--bg-color);
}

/* Keep the reference's two lead charts visible together in a tablet or Studio pane. */
@container glass-insights (680px < width <= 860px) {
  .ixd.glass-drag-dashboard .ixd-top { gap: 9px; }
  .ixd.glass-drag-dashboard .ixd-nav .tabs button { padding-inline: 9px; gap: 5px; }
  .ixd.glass-drag-dashboard .row-a { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 12px; }
  .ixd.glass-drag-dashboard .row-a .card-head { gap: 10px; }
  .ixd.glass-drag-dashboard .devices button { padding-inline: 8px; }
  .ixd.glass-drag-dashboard .b-chart { gap: 2px; }
  .ixd.glass-drag-dashboard [data-custom-order] > [data-card-size="two-fifths"] { --glass-card-basis: calc(40% - 6.4px); }
  .ixd.glass-drag-dashboard [data-custom-order] > [data-card-size="three-fifths"] { --glass-card-basis: calc(60% - 9.6px); }
}`;
