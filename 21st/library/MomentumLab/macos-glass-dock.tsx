"use client";

/**
 * macOS Sequoia Magnifying Glass Dock + Live Glassmorphism Inspector Popover
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useRef, useState } from "react";
import { MotionValue, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Code2,
  Compass,
  FileText,
  FolderOpen,
  GitBranch,
  Layers,
  MoreHorizontal,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Zap,
} from "lucide-react";

interface DockApp {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DOCK_APPS: DockApp[] = [
  { id: "finder", label: "Finder", icon: FolderOpen },
  { id: "safari", label: "Safari", icon: Compass },
  { id: "notes", label: "Notion", icon: FileText },
  { id: "linear", label: "Linear", icon: Layers },
  { id: "vercel", label: "Vercel", icon: Zap },
  { id: "raycast", label: "Raycast", icon: Sparkles },
  { id: "vscode", label: "VS Code", icon: Code2 },
  { id: "github", label: "GitHub", icon: GitBranch },
  { id: "trash", label: "Trash", icon: Trash2 },
];

function DockIcon({
  app,
  mouseX,
  active,
  onSelect,
}: {
  app: DockApp;
  mouseX: MotionValue<number>;
  active: boolean;
  onSelect: () => void;
}) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const sizeSync = useTransform(distance, [-140, 0, 140], [42, 68, 42]);
  const size = useSpring(sizeSync, { mass: 0.12, stiffness: 220, damping: 16 });
  const Icon = app.icon;

  return (
    <div className="relative flex flex-col items-center">
      {hovered && (
        <motion.div
          initial={{ opacity: 0, y: 4, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="pointer-events-none absolute -top-10 whitespace-nowrap rounded-lg border border-white/15 bg-[#18181D]/95 px-2.5 py-1 text-[11px] font-medium text-white shadow-xl backdrop-blur-md"
        >
          {app.label}
        </motion.div>
      )}

      <motion.button
        ref={ref}
        type="button"
        style={{ width: size, height: size }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={onSelect}
        whileTap={{ y: -6 }}
        className={`relative flex items-center justify-center rounded-xl border transition-colors ${
          active
            ? "border-white/30 bg-white/[0.16] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
            : "border-white/10 bg-white/[0.06] text-zinc-200 hover:border-white/25 hover:bg-white/[0.12]"
        }`}
      >
        <Icon className="h-[46%] w-[46%]" />
      </motion.button>

      <span
        className={`mt-1.5 h-1 w-1 rounded-full transition-opacity ${
          active ? "bg-white opacity-100 shadow-[0_0_6px_rgba(255,255,255,0.9)]" : "opacity-0"
        }`}
      />
    </div>
  );
}

export function MacosGlassDockInspector(): React.ReactElement {
  const [radius, setRadius] = useState(24);
  const [blur, setBlur] = useState(48);
  const [opacity, setOpacity] = useState(72);
  const [activeApp, setActiveApp] = useState("raycast");
  const mouseX = useMotionValue(Infinity);

  const resetDefaults = () => {
    setRadius(24);
    setBlur(48);
    setOpacity(72);
  };

  return (
    <section className="relative flex min-h-[560px] w-full flex-col items-center justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#09090B] px-6 py-10 text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
      {/* Subtle Drifting Refractive Light Spheres Behind Glass */}
      <motion.div
        animate={{ x: [-40, 60, -40], y: [-20, 30, -20] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/3 top-1/3 h-64 w-64 rounded-full bg-indigo-400/[0.11] blur-[70px]"
      />
      <motion.div
        animate={{ x: [50, -50, 50], y: [25, -25, 25] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden="true"
        className="pointer-events-none absolute right-1/4 bottom-1/4 h-56 w-56 rounded-full bg-amber-300/[0.08] blur-[72px]"
      />

      {/* Subtle architectural dot backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Floating Glass Property Inspector Popover */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 w-full max-w-[390px] rounded-2xl border border-white/[0.12] p-5 shadow-[0_28px_80px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.14)]"
        style={{
          borderRadius: `${Math.min(28, Math.max(12, radius))}px`,
          backdropFilter: `blur(${blur}px)`,
          backgroundColor: `rgba(22, 22, 28, ${(opacity / 100) * 0.92})`,
        }}
      >
        <div className="flex items-start justify-between border-b border-white/[0.08] pb-3.5">
          <div>
            <h3 className="text-sm font-semibold tracking-tight text-white">Inspector</h3>
            <p className="mt-0.5 text-[11px] text-zinc-400">Dock · Glass Appearance</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={resetDefaults}
              title="Reset glass parameters"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Options"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white"
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          {[
            {
              label: "Radius",
              sub: "Corner curvature",
              val: radius,
              unit: "px",
              min: 8,
              max: 36,
              set: setRadius,
              icon: Square,
            },
            {
              label: "Blur",
              sub: "Background blur (Gaussian)",
              val: blur,
              unit: "px",
              min: 0,
              max: 64,
              set: setBlur,
              icon: Sparkles,
            },
            {
              label: "Opacity",
              sub: "Glass transparency",
              val: opacity,
              unit: "%",
              min: 18,
              max: 95,
              set: setOpacity,
              icon: Layers,
            },
          ].map((ctrl) => {
            const Icon = ctrl.icon;
            const pct = ((ctrl.val - ctrl.min) / (ctrl.max - ctrl.min)) * 100;
            return (
              <div key={ctrl.label} className="grid grid-cols-12 items-center gap-2">
                <div className="col-span-5 flex items-center gap-2.5 min-w-0">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300">
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-zinc-100">{ctrl.label}</div>
                    <div className="truncate text-[10px] text-zinc-500">{ctrl.sub}</div>
                  </div>
                </div>

                <div className="col-span-4 px-1">
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    value={ctrl.val}
                    onChange={(e) => ctrl.set(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-white"
                    style={{
                      background: `linear-gradient(to right, rgba(255,255,255,0.85) ${pct}%, rgba(255,255,255,0.14) ${pct}%)`,
                    }}
                  />
                </div>

                <div className="col-span-3 flex justify-end">
                  <span className="rounded-lg border border-white/10 bg-black/45 px-2.5 py-1 font-mono text-[11px] text-zinc-200 tabular-nums">
                    {ctrl.val} {ctrl.unit}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* Bottom True macOS Sequoia Cosine-Bell Magnifying Dock */}
      <div className="relative z-20 mt-10 flex flex-col items-center">
        <div
          onMouseMove={(e) => mouseX.set(e.clientX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          className="flex h-[74px] items-end gap-2.5 border border-white/[0.16] px-3.5 pb-2 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all"
          style={{
            borderRadius: `${radius}px`,
            backdropFilter: `blur(${blur}px)`,
            backgroundColor: `rgba(34, 34, 42, ${(opacity / 100) * 0.72})`,
          }}
        >
          {DOCK_APPS.map((app, i) => (
            <React.Fragment key={app.id}>
              {i === DOCK_APPS.length - 1 && <span className="mb-3 mx-0.5 h-8 w-px bg-white/15" />}
              <DockIcon
                app={app}
                mouseX={mouseX}
                active={activeApp === app.id}
                onSelect={() => setActiveApp(app.id)}
              />
            </React.Fragment>
          ))}
        </div>

        <span className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
          Hover dock for spring magnification · Drag sliders to mutate glass live
        </span>
      </div>
    </section>
  );
}

export default MacosGlassDockInspector;