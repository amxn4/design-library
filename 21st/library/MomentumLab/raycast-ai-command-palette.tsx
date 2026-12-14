"use client";

/**
 * Raycast ⌘K AI Command Palette — Rotating Specular Rim + Fuzzy Search + Live Action Preview
 * Crafted by Momentum Lab · https://momentumlabdev.gumroad.com/l/jewpey?via=21st
 */

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Code2,
  FileText,
  Languages,
  ListChecks,
  Loader2,
  PenLine,
  Search,
  Sparkles,
  Terminal,
  Wand2,
} from "lucide-react";

interface PaletteCmd {
  id: string;
  group: "Quick Actions" | "AI Workflows" | "Commands";
  title: string;
  shortcut: string[];
  icon: React.ComponentType<{ className?: string }>;
  previewHeading: string;
  previewSummary: string;
  goals: string[];
  yaml: [string, string, string];
}

const COMMANDS: PaletteCmd[] = [
  {
    id: "ask-ai",
    group: "Quick Actions",
    title: "Ask AI",
    shortcut: ["⌘", "1"],
    icon: Sparkles,
    previewHeading: "Product Spec: AI Command Palette",
    previewSummary:
      "A fast, keyboard-first command palette with integrated AI for everyday engineering workflows.",
    goals: [
      "Make it faster to trigger actions with AI & commands",
      "Reduce context switching across repo, CI, and docs",
      "Feel native, lightweight, and 60fps spring-driven",
    ],
    yaml: ["name: AI Command Palette", "type: product_spec", "status: ready"],
  },
  {
    id: "rewrite",
    group: "Quick Actions",
    title: "Rewrite selection...",
    shortcut: ["⌘", "E"],
    icon: PenLine,
    previewHeading: "Tone & Clarity Rewrite",
    previewSummary:
      "Tightens technical copy for release notes, changelogs, and API docs while preserving symbols.",
    goals: [
      "Eliminate filler phrases without changing semantics",
      "Preserve inline TypeScript identifiers & flags",
      "Match Linear / Vercel editorial documentation style",
    ],
    yaml: ["mode: technical_edit", "diff_ratio: -34%", "tone: concise"],
  },
  {
    id: "summarize",
    group: "Quick Actions",
    title: "Summarize PR & diff...",
    shortcut: ["⌘", "2"],
    icon: FileText,
    previewHeading: "Pull Request Executive Brief",
    previewSummary:
      "Distills 18 modified files into risk highlights, breaking API changes, and test coverage.",
    goals: [
      "Group changes by subsystem (Auth, Billing, Edge)",
      "Flag schema migrations & env var additions",
      "Output crisp reviewer checklist in 400ms",
    ],
    yaml: ["files_scanned: 18", "risk_level: low", "coverage: 96.4%"],
  },
  {
    id: "todos",
    group: "Quick Actions",
    title: "Create a to-do list...",
    shortcut: ["⌘", "3"],
    icon: ListChecks,
    previewHeading: "Sprint Action Extraction",
    previewSummary:
      "Converts unstructured Slack threads or call notes into Linear-ready engineering tickets.",
    goals: [
      "Extract owners, acceptance criteria & priority",
      "Detect duplicate issues already in sprint",
      "Sync directly via Linear MCP connector",
    ],
    yaml: ["tickets_drafted: 4", "team: core-ui", "cycle: 24"],
  },
  {
    id: "translate",
    group: "Quick Actions",
    title: "Translate docs...",
    shortcut: ["⌘", "4"],
    icon: Languages,
    previewHeading: "i18n JSON & Markdown Localization",
    previewSummary:
      "Translates UI strings across 12 locales while locking ICU placeholders and Markdown links.",
    goals: [
      "Protect {count}, {{var}}, and backtick spans",
      "Validate RTL & CJK layout line-wrap safety",
      "Emit typed locale diff patch ready to commit",
    ],
    yaml: ["locales: 12", "icu_checks: passed", "latency: 280ms"],
  },
  {
    id: "explain",
    group: "Quick Actions",
    title: "Explain code...",
    shortcut: ["⌘", "5"],
    icon: Code2,
    previewHeading: "AST & Complexity Walkthrough",
    previewSummary:
      "Traces state transitions, memory allocations, and edge cases inside complex hooks.",
    goals: [
      "Pinpoint hidden re-render triggers in React 19",
      "Map async abort & cleanup lifecycles",
      "Suggest O(1) or zero-allocation improvements",
    ],
    yaml: ["complexity: O(n log n)", "allocations: minimal", "warnings: 0"],
  },
  {
    id: "spec",
    group: "AI Workflows",
    title: "Generate a product spec...",
    shortcut: ["⌘", "6"],
    icon: Wand2,
    previewHeading: "End-to-End Feature Architecture RFC",
    previewSummary:
      "Drafts data model, API routes, Edge caching headers, and UI states from a one-line prompt.",
    goals: [
      "Generate PostgreSQL 16 RLS policy sketch",
      "Define Zod/OpenAPI request contracts",
      "List failure modes & rollback checklist",
    ],
    yaml: ["workflow: rfc_architect", "sections: 6", "reviewers: 2"],
  },
  {
    id: "terminal",
    group: "Commands",
    title: "Open Terminal",
    shortcut: ["^", "⌥", "T"],
    icon: Terminal,
    previewHeading: "Isolated Workspace Shell",
    previewSummary:
      "Attaches a sandboxed PTY session inside the active worktree with Vitest & Vite logs.",
    goals: [
      "Auto-load project .env & Node 22 toolchain",
      "Stream build & unit-test timings live",
      "Attach stack trace directly back to AI prompt",
    ],
    yaml: ["shell: pwsh", "cwd: /momentum-studio", "pty: active"],
  },
];

export function RaycastCommandPalette(): React.ReactElement {
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string>("ask-ai");
  const [running, setRunning] = useState(false);
  const [ranBanner, setRanBanner] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMANDS;
    return COMMANDS.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.group.toLowerCase().includes(q) ||
        c.previewHeading.toLowerCase().includes(q)
    );
  }, [query]);

  const active =
    filtered.find((c) => c.id === activeId) ?? filtered[0] ?? COMMANDS[0];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!filtered.length) return;
    const idx = Math.max(
      0,
      filtered.findIndex((c) => c.id === active.id)
    );
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveId(filtered[(idx + 1) % filtered.length].id);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveId(filtered[(idx - 1 + filtered.length) % filtered.length].id);
    } else if (e.key === "Enter") {
      e.preventDefault();
      executeSelected();
    }
  };

  const executeSelected = () => {
    setRunning(true);
    setRanBanner(null);
    window.setTimeout(() => {
      setRunning(false);
      setRanBanner(`Executed "${active.title}" in 114ms`);
      window.setTimeout(() => setRanBanner(null), 2200);
    }, 650);
  };

  const groups: Array<PaletteCmd["group"]> = ["Quick Actions", "AI Workflows", "Commands"];

  return (
    <div className="relative mx-auto w-full max-w-[920px] p-[1px] rounded-2xl overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.85)]">
      {/* Subtle Rotating Specular Border-Beam */}
      <motion.div
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute -inset-[50%] opacity-55"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,0.28) 38deg, transparent 90deg, rgba(255,255,255,0.12) 200deg, transparent 360deg)",
        }}
      />

      {/* Frosted Graphite Palette Surface */}
      <div
        onKeyDown={handleKeyDown}
        className="relative z-10 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121215]/96 text-zinc-100 backdrop-blur-2xl"
      >
        {/* Top Fuzzy Search Input */}
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 py-3.5">
          <div className="flex flex-1 items-center gap-3">
            <Search className="h-4 w-4 shrink-0 text-zinc-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask AI or run a command..."
              className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-zinc-400 hover:text-white"
          >
            Esc
          </button>
        </div>

        {/* Split Dual-Pane Body */}
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[410px]">
          {/* Left Command List */}
          <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-white/[0.07] p-2.5 space-y-3 max-h-[430px] overflow-y-auto">
            {groups.map((grp) => {
              const items = filtered.filter((c) => c.group === grp);
              if (!items.length) return null;
              return (
                <div key={grp} className="space-y-0.5">
                  <div className="px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500">
                    {grp}
                  </div>
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isSel = active.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveId(item.id)}
                        className="relative flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors"
                      >
                        {isSel && (
                          <motion.span
                            layoutId="raycast-active-row"
                            transition={{ type: "spring", stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-lg border border-white/[0.1] bg-white/[0.08]"
                          />
                        )}
                        <span
                          className={`relative z-10 flex items-center gap-2.5 truncate ${
                            isSel ? "font-medium text-white" : "text-zinc-400 hover:text-zinc-200"
                          }`}
                        >
                          <Icon className={`h-3.5 w-3.5 shrink-0 ${isSel ? "text-zinc-100" : "text-zinc-500"}`} />
                          <span className="truncate">{item.title}</span>
                        </span>
                        <span className="relative z-10 flex items-center gap-1 shrink-0">
                          {item.shortcut.map((k) => (
                            <kbd
                              key={k}
                              className="rounded border border-white/10 bg-black/40 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400"
                            >
                              {k}
                            </kbd>
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
            {!filtered.length && (
              <div className="px-3 py-8 text-center text-xs text-zinc-500">
                No commands match &ldquo;{query}&rdquo;
              </div>
            )}
          </div>

          {/* Right Live Preview Pane */}
          <div className="md:col-span-7 flex flex-col justify-between bg-[#0E0E11] p-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                    <Sparkles className="h-3.5 w-3.5 text-zinc-200" />
                    {active.title}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-zinc-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Live preview
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-semibold tracking-tight text-white">
                    {active.previewHeading}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                    {active.previewSummary}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Goals
                  </div>
                  {active.goals.map((g) => (
                    <div key={g} className="flex items-center gap-2 text-xs text-zinc-300">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded border border-white/15 bg-white/[0.06] text-emerald-400">
                        <Check className="h-2.5 w-2.5" />
                      </span>
                      <span>{g}</span>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-3 font-mono text-[11px] leading-[1.65] text-zinc-400">
                  {active.yaml.map((line, i) => (
                    <div key={line} className="flex gap-3">
                      <span className="text-zinc-600 select-none">{i + 1}</span>
                      <span className="text-zinc-200">{line}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            {ranBanner && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 font-mono text-[11px] text-emerald-300"
              >
                ✓ {ranBanner}
              </motion.div>
            )}
          </div>
        </div>

        {/* Bottom Action Shortcut Bar */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-[#0B0B0E] px-4 py-2.5 text-[11px] text-zinc-400">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 text-zinc-300" />
            <span>{active.title}</span>
            <span className="text-zinc-600">· Press</span>
            <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
              ↑↓
            </kbd>
            <span className="text-zinc-600">to navigate</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={executeSelected}
              className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-950 hover:bg-zinc-200"
            >
              {running ? <Loader2 className="h-3 w-3 animate-spin" /> : <span>↵</span>}
              <span>{running ? "Running..." : "Run"}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default RaycastCommandPalette;