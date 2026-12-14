"use client"

// Install command: one command in four package-manager tabs (npm, pnpm, yarn, bun), each panel with its own copy button.
// Server HTML holds every panel; the inactive ones carry `hidden`. Without React, a few lines of script can drive it:
// tabs are [role=tab][aria-selected] inside [data-install-command], panels [role=tabpanel][hidden], and each copy
// button carries the exact text in `data-copy` and shows "copied" while its `data-state="copied"`.
import { useId, useState, type KeyboardEvent } from "react"
import { Check, Copy } from "lucide-react"

import { cn } from "@/lib/utils"

export type PackageManager = "npm" | "pnpm" | "yarn" | "bun"

export type CodeInstallCommandProps = {
  /** The packages (or command after the manager), e.g. "@quernly/cli". */
  packages: string
  /** "add" installs packages, "dlx" runs a one-off binary (npx, pnpm dlx, yarn dlx, bunx). */
  mode: "add" | "dlx"
  /** Install as a dev dependency (adds -D). */
  dev: boolean
  /** The managers shown, in tab order. */
  managers: PackageManager[]
  /** The tab open first (in the server HTML too). */
  defaultManager: PackageManager
  /** Called when the reader picks another manager, so a page can remember it. */
  onManagerChange?: (manager: PackageManager) => void
  /** Accessible name of the tab list. */
  label: string
  copyLabel: string
  copiedLabel: string
}

export const codeInstallCommandDefaults: CodeInstallCommandProps = {
  packages: "@quernly/cli",
  mode: "add",
  dev: true,
  managers: ["npm", "pnpm", "yarn", "bun"],
  defaultManager: "npm",
  label: "Package manager",
  copyLabel: "Copy command",
  copiedLabel: "Copied",
}

export function installCommand(pm: PackageManager, packages: string, mode: "add" | "dlx", dev: boolean) {
  if (mode === "dlx") return { npm: `npx ${packages}`, pnpm: `pnpm dlx ${packages}`, yarn: `yarn dlx ${packages}`, bun: `bunx ${packages}` }[pm]
  const d = dev ? " -D" : ""
  return { npm: `npm install${d} ${packages}`, pnpm: `pnpm add${d} ${packages}`, yarn: `yarn add${d} ${packages}`, bun: `bun add${d} ${packages}` }[pm]
}

async function writeClipboard(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const t = document.createElement("textarea")
    t.value = text
    t.setAttribute("readonly", "")
    t.style.position = "fixed"
    t.style.opacity = "0"
    document.body.appendChild(t)
    t.select()
    const ok = document.execCommand("copy")
    t.remove()
    return ok
  }
}

export function CodeInstallCommand(props: Partial<CodeInstallCommandProps>) {
  const c = { ...codeInstallCommandDefaults, ...props }
  const uid = useId()
  const [pm, setPm] = useState<PackageManager>(c.managers.includes(c.defaultManager) ? c.defaultManager : c.managers[0])
  const [copied, setCopied] = useState<PackageManager | null>(null)

  const pick = (next: PackageManager, focus = false) => {
    setPm(next)
    c.onManagerChange?.(next)
    if (focus) document.getElementById(`${uid}-tab-${next}`)?.focus()
  }
  const onKey = (e: KeyboardEvent) => {
    const i = c.managers.indexOf(pm)
    const n = c.managers.length
    const to = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1
    if (to < 0) return
    e.preventDefault()
    pick(c.managers[to], true)
  }
  const copy = async (m: PackageManager, text: string) => {
    if (await writeClipboard(text)) {
      setCopied(m)
      window.setTimeout(() => setCopied((x) => (x === m ? null : x)), 2000)
    }
  }

  return (
    <div data-install-command="" className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
      <div role="tablist" aria-label={c.label} onKeyDown={onKey} className="flex gap-1 overflow-x-auto border-b border-border bg-muted/40 px-2">
        {c.managers.map((m) => (
          <button
            key={m}
            id={`${uid}-tab-${m}`}
            type="button"
            role="tab"
            data-manager={m}
            aria-selected={pm === m}
            aria-controls={`${uid}-panel-${m}`}
            tabIndex={pm === m ? 0 : -1}
            onClick={() => pick(m)}
            className={cn(
              "relative -mb-px flex h-10 items-center border-b-2 px-3 font-mono text-xs outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
              "border-transparent text-muted-foreground hover:text-foreground aria-selected:border-foreground aria-selected:font-medium aria-selected:text-foreground",
            )}
          >
            {m}
          </button>
        ))}
      </div>
      {c.managers.map((m) => {
        const text = installCommand(m, c.packages, c.mode, c.dev)
        const isCopied = copied === m
        return (
          <div
            key={m}
            id={`${uid}-panel-${m}`}
            role="tabpanel"
            aria-labelledby={`${uid}-tab-${m}`}
            data-manager={m}
            hidden={pm !== m}
            className="flex items-center gap-3 py-2 pr-2 pl-4"
          >
            <pre className="min-w-0 flex-1 overflow-x-auto py-1.5 font-mono text-sm leading-[1.6]">
              <code>
                <span aria-hidden="true" className="select-none text-muted-foreground">$ </span>
                {text}
              </code>
            </pre>
            <button
              type="button"
              data-copy={text}
              data-state={isCopied ? "copied" : "idle"}
              aria-label={c.copyLabel}
              onClick={() => copy(m, text)}
              className="group/copy inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=copied]:text-foreground"
            >
              <Copy className="size-4 group-data-[state=copied]/copy:hidden" aria-hidden="true" />
              <Check className="hidden size-4 group-data-[state=copied]/copy:block" aria-hidden="true" />
              <span aria-hidden="true" className="hidden group-data-[state=copied]/copy:inline">{c.copiedLabel}</span>
              <span role="status" data-copy-status="" className="sr-only">{isCopied ? c.copiedLabel : ""}</span>
            </button>
          </div>
        )
      })}
    </div>
  )
}
