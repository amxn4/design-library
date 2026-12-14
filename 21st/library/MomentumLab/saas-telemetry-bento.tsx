"use client";

/**
 * SaaS Telemetry Bento (5 Cards) — Spotlight Cursor Borders + 60fps World Arcs + Live Webhooks
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Fingerprint, KeyRound, ShieldCheck } from "lucide-react";

function SpotlightCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  return (
    <div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setPos({ x: e.clientX - r.left, y: e.clientY - r.top, active: true });
      }}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, rgba(255,255,255,0.09), transparent 45%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

const HUBS: Array<[number, number, string]> = [
  [0.2, 0.38, "SFO"],
  [0.31, 0.4, "NYC"],
  [0.49, 0.31, "LON"],
  [0.54, 0.35, "FRA"],
  [0.77, 0.62, "SIN"],
  [0.84, 0.4, "TYO"],
];

function GlobalLatencyMapCanvas() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;

    // Precompute clean continent silhouette point grid
    const dots: Array<[number, number]> = [];
    const blobs: Array<[number, number, number, number]> = [
      [0.24, 0.4, 0.11, 0.16], // NA
      [0.33, 0.69, 0.06, 0.14], // SA
      [0.52, 0.34, 0.08, 0.11], // EU
      [0.54, 0.59, 0.07, 0.16], // AF
      [0.73, 0.41, 0.14, 0.16], // AS
      [0.83, 0.72, 0.06, 0.08], // AU
    ];
    for (let gx = 0.06; gx <= 0.94; gx += 0.022) {
      for (let gy = 0.14; gy <= 0.88; gy += 0.036) {
        const inside = blobs.some(([bx, by, rx, ry]) => {
          const dx = (gx - bx) / rx;
          const dy = (gy - by) / ry;
          const jitter = Math.sin(gx * 23 + gy * 17) * 0.18;
          return dx * dx + dy * dy < 1 + jitter;
        });
        if (inside) dots.push([gx, gy]);
      }
    }

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);
    const start = performance.now();

    const routes: Array<[number, number]> = [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [1, 4],
    ];

    const draw = (now: number) => {
      const t = (now - start) * 0.001;
      ctx.clearRect(0, 0, w, h);

      // Draw continent dots
      ctx.fillStyle = "rgba(212, 212, 224, 0.25)";
      for (const [dx, dy] of dots) {
        ctx.fillRect(dx * w, dy * h, 1.8, 1.8);
      }

      // Curved great-circle arcs + moving glowing packet
      routes.forEach(([aIdx, bIdx], rIdx) => {
        const [ax, ay] = HUBS[aIdx];
        const [bx, by] = HUBS[bIdx];
        const x1 = ax * w;
        const y1 = ay * h;
        const x2 = bx * w;
        const y2 = by * h;
        const cx = (x1 + x2) * 0.5;
        const cy = Math.min(y1, y2) - Math.hypot(x2 - x1, y2 - y1) * 0.24;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.strokeStyle = "rgba(52, 211, 153, 0.22)";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Packet dot position along quadratic bezier
        const u = (t * 0.42 + rIdx * 0.27) % 1;
        const inv = 1 - u;
        const px = inv * inv * x1 + 2 * inv * u * cx + u * u * x2;
        const py = inv * inv * y1 + 2 * inv * u * cy + u * u * y2;

        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(110, 231, 183, 0.95)";
        ctx.fill();
      });

      // Pulsing Edge Hubs
      HUBS.forEach(([hx, hy], i) => {
        const x = hx * w;
        const y = hy * h;
        const pulse = (Math.sin(t * 2.6 + i) + 1) * 0.5;
        ctx.beginPath();
        ctx.arc(x, y, 3 + pulse * 4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(52, 211, 153, ${0.15 + pulse * 0.15})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "#34D399";
        ctx.fill();
      });

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="h-full w-full block" />;
}

const SPARK_DATA = [
  99.98, 99.99, 99.97, 99.99, 100, 99.98, 99.99, 99.99, 99.96, 99.99, 100, 99.99, 99.98, 99.99,
];

const WEBHOOK_FEED = [
  { evt: "user.created", age: "just now", id: "evt_01HZX4Y8X9" },
  { evt: "subscription.updated", age: "2s ago", id: "evt_01HZX4Y7K2" },
  { evt: "invoice.paid", age: "4s ago", id: "evt_01HZX4Y5M9" },
  { evt: "project.created", age: "7s ago", id: "evt_01HZX4Y2P1" },
  { evt: "team.invited", age: "10s ago", id: "evt_01HZX4Y0Q4" },
];

export function SaasTelemetryBento(): React.ReactElement {
  const [sparkHover, setSparkHover] = useState<number | null>(null);
  const [passkeyVerified, setPasskeyVerified] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => (t + 1) % WEBHOOK_FEED.length), 2400);
    return () => window.clearInterval(id);
  }, []);

  const currentEvt = WEBHOOK_FEED[tick];
  const pts = SPARK_DATA.map((val, i) => {
    const x = (i / (SPARK_DATA.length - 1)) * 220;
    const y = 44 - ((val - 99.95) / 0.055) * 34;
    return [x, Math.max(4, Math.min(44, y))] as const;
  });
  const pathD = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

  return (
    <section className="w-full space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Card 1 (Wide): Sub-50 ms Latency Dotted World Map */}
        <SpotlightCard className="lg:col-span-8 min-h-[250px]">
          <div className="grid h-full grid-cols-1 gap-4 md:grid-cols-12 items-center">
            <div className="md:col-span-5 flex flex-col justify-between space-y-6">
              <div>
                <h3 className="text-xl font-semibold tracking-tight text-white leading-snug">
                  Sub-50 ms latency worldwide
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  A globally distributed edge network keeping your app fast, close to your users,
                  everywhere.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/[0.07]">
                {[
                  ["315", "Edge hubs"],
                  ["< 50 ms", "P95 latency"],
                  ["195", "Countries"],
                ].map(([v, l]) => (
                  <div key={l}>
                    <div className="text-sm font-semibold text-white tabular-nums">{v}</div>
                    <div className="text-[10px] text-zinc-500">{l}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="md:col-span-7 h-[195px]">
              <GlobalLatencyMapCanvas />
            </div>
          </div>
        </SpotlightCard>

        {/* Card 2 (Top Right): 99.99% Platform Uptime */}
        <SpotlightCard className="lg:col-span-4 flex flex-col justify-between min-h-[250px]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Platform Uptime</span>
            <span className="font-mono text-[10px] text-zinc-500">Last 90 days</span>
          </div>

          <div className="my-2">
            <div className="text-4xl font-semibold tracking-tight text-white tabular-nums">
              {sparkHover !== null ? `${SPARK_DATA[sparkHover].toFixed(2)}%` : "99.99%"}
            </div>
          </div>

          <div className="relative h-14 w-full">
            <svg viewBox="0 0 220 48" className="h-full w-full overflow-visible">
              <defs>
                <linearGradient id="uptimeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(52,211,153,0.28)" />
                  <stop offset="100%" stopColor="rgba(52,211,153,0)" />
                </linearGradient>
              </defs>
              <path d={`${pathD} L220,48 L0,48 Z`} fill="url(#uptimeFill)" />
              <motion.path
                d={pathD}
                fill="none"
                stroke="#34D399"
                strokeWidth="1.75"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, ease: "easeOut" }}
              />
              {pts.map(([x, y], i) => (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={sparkHover === i ? 3.5 : 8}
                  fill={sparkHover === i ? "#34D399" : "transparent"}
                  className="cursor-pointer"
                  onMouseEnter={() => setSparkHover(i)}
                  onMouseLeave={() => setSparkHover(null)}
                />
              ))}
            </svg>
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            All systems operational
          </div>
        </SpotlightCard>
      </div>

      {/* Bottom 3 Bento Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Card 3: Passkey Biometric */}
        <SpotlightCard className="lg:col-span-3 flex flex-col justify-between min-h-[225px]">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
              <KeyRound className="h-3.5 w-3.5" />
              <span>Passkey Security</span>
            </div>
            <h3 className="mt-2.5 text-base font-semibold text-white leading-snug">
              Passwordless authentication
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Hardware passkey sign-in with Touch ID, Face ID, or FIDO2 security key.
            </p>
          </div>

          <div className="mt-4 flex items-center gap-2">
            {[
              { icon: Fingerprint, label: "Touch ID" },
              { icon: ShieldCheck, label: "FIDO2" },
            ].map(({ icon: Icon, label }) => (
              <motion.button
                key={label}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => setPasskeyVerified((v) => !v)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-medium transition-all ${
                  passkeyVerified
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.16)]"
                    : "border-white/[0.09] bg-white/[0.03] text-zinc-300 hover:border-white/25"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{passkeyVerified ? "Verified" : label}</span>
              </motion.button>
            ))}
          </div>
        </SpotlightCard>

        {/* Card 4: Live Webhook Stream */}
        <SpotlightCard className="lg:col-span-6 min-h-[225px]">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Webhook Stream</h3>
              <p className="text-[11px] text-zinc-500">Real-time ordered delivery with retries</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] text-emerald-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Live
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-7 rounded-xl border border-white/[0.07] bg-[#0B0C0F] p-3 font-mono text-[10.5px] leading-[1.6] text-zinc-400 overflow-hidden">
              <div>&#123;</div>
              <div className="pl-3">
                &quot;id&quot;: <span className="text-emerald-300">&quot;{currentEvt.id}&quot;</span>,
              </div>
              <div className="pl-3">
                &quot;type&quot;: <span className="text-amber-300">&quot;{currentEvt.evt}&quot;</span>,
              </div>
              <div className="pl-3">&quot;data&quot;: &#123;</div>
              <div className="pl-6">
                &quot;tenant&quot;: <span className="text-zinc-200">&quot;momentum_prod&quot;</span>
              </div>
              <div className="pl-3">&#125;</div>
              <div>&#125;</div>
            </div>

            <div className="sm:col-span-5 space-y-1.5 font-mono text-[10.5px]">
              {WEBHOOK_FEED.map((w, i) => {
                const active = i === tick;
                return (
                  <div
                    key={w.evt}
                    className={`flex items-center justify-between rounded-lg px-2 py-1 transition-colors ${
                      active ? "bg-white/[0.07] text-white" : "text-zinc-400"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-400" : "bg-emerald-500/50"}`} />
                      <span className="truncate">{w.evt}</span>
                    </span>
                    <span className="shrink-0 text-[9.5px] text-zinc-500 ml-1">{w.age}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </SpotlightCard>

        {/* Card 5: Command + K Tactile Keycaps */}
        <SpotlightCard className="lg:col-span-3 min-h-[225px]">
          <div className="mb-3">
            <h3 className="text-base font-semibold text-white">Command + K</h3>
            <p className="text-[11px] text-zinc-500">Keyboard-first workspace speed</p>
          </div>

          <div className="space-y-1.5">
            {[
              ["Search anything", "⌘", "K"],
              ["Create new", "⌘", "N"],
              ["Go to project", "⌘", "P"],
              ["Open settings", "⌘", ","],
            ].map(([label, k1, k2]) => {
              const pressed = activeKey === label;
              return (
                <motion.button
                  key={label}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setActiveKey(label)}
                  className={`flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                    pressed
                      ? "border-white/25 bg-white/[0.08] text-white"
                      : "border-transparent hover:bg-white/[0.04] text-zinc-300"
                  }`}
                >
                  <span>{label}</span>
                  <span className="flex items-center gap-1">
                    {[k1, k2].map((k) => (
                      <kbd
                        key={k}
                        className="rounded border border-white/15 bg-[#19191E] px-1.5 py-0.5 font-mono text-[10px] text-zinc-300 shadow-[0_2px_0_rgba(255,255,255,0.08)]"
                      >
                        {k}
                      </kbd>
                    ))}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}

export default SaasTelemetryBento;