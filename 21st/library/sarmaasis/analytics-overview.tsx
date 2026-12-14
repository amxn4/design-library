"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Range = "7D" | "30D" | "90D";

const series: Record<Range, { revenue: number[]; previous: number[]; labels: string[] }> = {
  "7D": {
    revenue: [18.2, 21.4, 19.8, 24.6, 23.1, 27.9, 31.2],
    previous: [16.1, 17.9, 18.4, 19.2, 20.8, 21.1, 22.5],
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
  "30D": {
    revenue: [14.2, 15.8, 15.1, 17.6, 18.9, 18.2, 20.4, 22.8, 21.9, 24.3, 26.1, 25.4, 28.7, 31.2],
    previous: [13.1, 13.9, 14.6, 14.2, 15.8, 16.4, 16.1, 17.9, 18.8, 19.2, 20.4, 21.1, 21.9, 22.5],
    labels: ["Oct 1", "", "Oct 5", "", "Oct 9", "", "Oct 13", "", "Oct 17", "", "Oct 21", "", "Oct 25", "Oct 30"],
  },
  "90D": {
    revenue: [9.4, 10.1, 9.8, 11.6, 12.4, 12.1, 14.2, 15.5, 15.1, 17.9, 19.6, 21.2, 23.4, 25.1, 28.8, 31.2],
    previous: [8.8, 9.0, 9.6, 9.4, 10.3, 10.9, 11.1, 12.4, 12.1, 13.6, 14.2, 15.9, 16.8, 18.1, 19.4, 20.6],
    labels: ["Aug", "", "", "", "Sep", "", "", "", "Oct", "", "", "", "Nov", "", "", ""],
  },
};

const kpis = [
  { label: "Revenue", value: "$31.2k", delta: "+12.4%", up: true, data: [4, 6, 5, 8, 7, 10, 12] },
  { label: "Active users", value: "8,642", delta: "+5.1%", up: true, data: [6, 5, 7, 7, 9, 8, 10] },
  { label: "Conversion", value: "3.84%", delta: "+0.6%", up: true, data: [3, 4, 4, 5, 4, 6, 7] },
  { label: "Churn", value: "1.9%", delta: "-0.3%", up: true, data: [9, 8, 8, 7, 7, 6, 5] },
];

const W = 760;
const H = 250;
const PAD = { l: 8, r: 8, t: 16, b: 8 };

function smooth(points: [number, number][]) {
  // Catmull-Rom to cubic Bezier, so the line is round without overshooting much.
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

function Sparkline({ data, up }: { data: number[]; up: boolean }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const pts = data.map((v, i): [number, number] => [(i / (data.length - 1)) * 80, 26 - ((v - min) / (max - min || 1)) * 22]);
  return (
    <svg viewBox="0 0 80 30" className={cn("h-8 w-20", up ? "text-emerald-500" : "text-rose-500")} fill="none" aria-hidden="true">
      <path d={smooth(pts)} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/** Eases the plotted values toward the new range, so switching tabs morphs the chart rather than jumping. */
function useTween(target: number[]) {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    const n = Math.max(start.length, target.length);
    const at = (a: number[], i: number) => a[Math.round((i / (n - 1)) * (a.length - 1))];
    const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let t0 = 0;
    const step = (now: number) => {
      t0 ||= now;
      const t = reduce ? 1 : Math.min(1, (now - t0) / 650);
      const e = 1 - (1 - t) ** 3;
      const next = Array.from({ length: n }, (_, i) => at(start, i) + (at(target, i) - at(start, i)) * e);
      from.current = next;
      setShown(next);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

export function AnalyticsOverview() {
  const [range, setRange] = useState<Range>("30D");
  const [hover, setHover] = useState<number | null>(null);
  const data = series[range];
  const rev = useTween(data.revenue);
  const prev = useTween(data.previous);

  const max = 36;
  const x = (i: number, n: number) => PAD.l + (i / (n - 1)) * (W - PAD.l - PAD.r);
  const y = (v: number) => H - PAD.b - (v / max) * (H - PAD.t - PAD.b);
  const pts = rev.map((v, i): [number, number] => [x(i, rev.length), y(v)]);
  const prevPts = prev.map((v, i): [number, number] => [x(i, prev.length), y(v)]);
  const line = smooth(pts);
  const area = `${line}L${pts[pts.length - 1][0]},${H - PAD.b}L${pts[0][0]},${H - PAD.b}Z`;

  const idx = hover ?? rev.length - 1;
  const hx = pts[idx][0];
  const hy = pts[idx][1];
  const ranges: Range[] = ["7D", "30D", "90D"];

  function onMove(e: React.PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (rev.length - 1));
    setHover(Math.max(0, Math.min(rev.length - 1, i)));
  }

  return (
    <section className="relative isolate w-full overflow-hidden bg-background px-4 py-12 text-foreground sm:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Overview</p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
              Growth is up <span className="text-muted-foreground">12.4% this month.</span>
            </h2>
          </div>
          <div role="tablist" aria-label="Range" className="relative inline-grid grid-cols-3 rounded-lg border bg-muted/60 p-0.5 text-sm">
            <span
              aria-hidden="true"
              className="absolute inset-y-0.5 left-0.5 w-[calc(33.333%-2px)] rounded-md bg-background shadow-sm ring-1 ring-border transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{ transform: `translateX(${ranges.indexOf(range) * 100}%)` }}
            />
            {ranges.map((r) => (
              <button
                key={r}
                role="tab"
                aria-selected={r === range}
                onClick={() => {
                  setRange(r);
                  setHover(null);
                }}
                className={cn("relative z-10 px-4 py-1.5 font-medium tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md", r === range ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="rounded-xl border bg-card p-4 transition-colors hover:border-foreground/20">
              <p className="text-xs text-muted-foreground">{k.label}</p>
              <div className="mt-2 flex items-end justify-between gap-2">
                <p className="text-2xl font-semibold tracking-tight tabular-nums">{k.value}</p>
                <Sparkline data={k.data} up={k.up} />
              </div>
              <p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">{k.delta} <span className="font-normal text-muted-foreground">vs last period</span></p>
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-xl border bg-card p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Revenue</p>
              <p className="text-xs text-muted-foreground">Compared with the previous {range === "7D" ? "week" : range === "30D" ? "30 days" : "quarter"}</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded bg-indigo-500" />This period</span>
              <span className="flex items-center gap-1.5"><span className="h-0.5 w-3 rounded border-t border-dashed border-muted-foreground" />Previous</span>
            </div>
          </div>

          <div className="relative mt-4">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="h-auto w-full touch-none overflow-visible"
              onPointerMove={onMove}
              onPointerLeave={() => setHover(null)}
              role="img"
              aria-label={`Revenue chart. ${range === "7D" ? data.labels[idx] : `Point ${idx + 1}`}: $${rev[idx].toFixed(1)}k`}
            >
              <defs>
                <linearGradient id="ao-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#6366f1" stopOpacity="0.32" />
                  <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0.25, 0.5, 0.75].map((f) => (
                <line key={f} x1={PAD.l} x2={W - PAD.r} y1={PAD.t + (H - PAD.t - PAD.b) * f} y2={PAD.t + (H - PAD.t - PAD.b) * f} stroke="currentColor" className="text-border" strokeDasharray="2 6" />
              ))}
              <path d={smooth(prevPts)} fill="none" stroke="currentColor" className="text-muted-foreground/60" strokeWidth="1.5" strokeDasharray="4 5" />
              <path d={area} fill="url(#ao-fill)" />
              <path d={line} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" />
              <line x1={hx} x2={hx} y1={PAD.t} y2={H - PAD.b} stroke="currentColor" className="text-foreground/20" />
              <circle cx={hx} cy={hy} r="9" fill="#6366f1" opacity="0.18" />
              <circle cx={hx} cy={hy} r="4.5" fill="#6366f1" stroke="hsl(0 0% 100%)" strokeWidth="2" />
            </svg>
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-full rounded-lg border bg-popover px-2.5 py-1.5 text-xs shadow-lg"
              style={{ left: `${(hx / W) * 100}%`, top: `${(hy / H) * 100}%`, marginTop: -14 }}
            >
              <p className="font-semibold tabular-nums">${rev[idx].toFixed(1)}k</p>
              <p className="text-muted-foreground">{data.labels[Math.round((idx / (rev.length - 1)) * (data.labels.length - 1))] || `Day ${idx + 1}`}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
