"use client"
import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { AlertTriangle, Check, Lock, Moon, Sun, Undo2 } from "lucide-react"
import { cn } from "@/lib/utils"

export interface Role { id: string; label: string }
export interface Permission { id: string; label: string; group: string; /** Roles that cannot have it, with a reason. */ locked?: Record<string, string> }
export type RoleGrants = Record<string, Record<string, boolean>>
export interface RolesMatrixProps {
  roles?: Role[]; permissions?: Permission[]
  value?: RoleGrants; defaultValue?: RoleGrants; onChange?: (g: RoleGrants) => void
  theme?: "light" | "dark"; title?: string; className?: string
}
const ROLES: Role[] = [{ id: "viewer", label: "Viewer" }, { id: "editor", label: "Editor" }, { id: "admin", label: "Admin" }, { id: "owner", label: "Owner" }]
const PERMS: Permission[] = [
  { id: "read", label: "View projects", group: "Content" },
  { id: "comment", label: "Comment", group: "Content" },
  { id: "edit", label: "Edit content", group: "Content", locked: { viewer: "Viewers are read only" } },
  { id: "publish", label: "Publish", group: "Content", locked: { viewer: "Viewers are read only" } },
  { id: "invite", label: "Invite people", group: "Team", locked: { viewer: "Viewers are read only" } },
  { id: "roles", label: "Change roles", group: "Team", locked: { viewer: "Viewers are read only", editor: "Needs admin or above" } },
  { id: "billing", label: "Manage billing", group: "Account", locked: { viewer: "Viewers are read only", editor: "Needs admin or above" } },
  { id: "delete", label: "Delete workspace", group: "Account", locked: { viewer: "Viewers are read only", editor: "Owner only", admin: "Owner only" } },
]
const DEF: RoleGrants = {
  viewer: { read: true, comment: true }, editor: { read: true, comment: true, edit: true }, admin: { read: true, comment: true, edit: true, publish: true, invite: true },
  owner: { read: true, comment: true, edit: true, publish: true, invite: true, roles: true, billing: true, delete: true },
}
const spring = { type: "spring" as const, stiffness: 520, damping: 32 }

function useScheme(forced?: "light" | "dark") {
  const [s, set] = React.useState<"light" | "dark">(forced ?? "light")
  React.useEffect(() => {
    if (forced) { set(forced); return }
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const f = () => set(mq.matches ? "dark" : "light"); f()
    mq.addEventListener("change", f); return () => mq.removeEventListener("change", f)
  }, [forced])
  return [s, () => set((x) => (x === "dark" ? "light" : "dark"))] as const
}
function ThemeToggle({ scheme, onToggle }: { scheme: string; onToggle: () => void }) {
  const dark = scheme === "dark"
  return (
    <button type="button" role="switch" aria-checked={dark} aria-label="Dark theme" onClick={onToggle}
      className="grid size-11 place-items-center rounded-full border border-border bg-card text-foreground outline-none transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={scheme} initial={{ rotate: -80, opacity: 0, scale: 0.6 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} exit={{ rotate: 80, opacity: 0, scale: 0.6 }} transition={{ duration: 0.2 }}>
          {dark ? <Moon className="size-5" aria-hidden /> : <Sun className="size-5" aria-hidden />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}

export function RolesMatrix({ roles = ROLES, permissions = PERMS, value, defaultValue, onChange, theme, title = "Roles and permissions", className }: RolesMatrixProps) {
  const reduce = useReducedMotion()
  const [scheme, toggle] = useScheme(theme)
  const initial = React.useRef<RoleGrants>(defaultValue ?? DEF)
  const [inner, setInner] = React.useState<RoleGrants>(initial.current)
  const g = value ?? inner
  const [sel, setSel] = React.useState<{ r0: number; r1: number; c0: number; c1: number } | null>(null)
  const drag = React.useRef<{ r: number; c: number; moved: boolean } | null>(null)
  const push = (n: RoleGrants) => { if (!value) setInner(n); onChange?.(n) }
  const locked = (p: Permission, r: Role) => !!p.locked?.[r.id]
  const cellAt = (e: React.PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-r]") as HTMLElement | null
    return el ? { r: Number(el.dataset.r), c: Number(el.dataset.c) } : null
  }
  const inSel = (r: number, c: number) => !!sel && r >= sel.r0 && r <= sel.r1 && c >= sel.c0 && c <= sel.c1
  const down = (e: React.PointerEvent) => {
    const c = cellAt(e); if (!c) return
    e.currentTarget.setPointerCapture(e.pointerId); drag.current = { ...c, moved: false }
  }
  const move = (e: React.PointerEvent) => {
    if (!drag.current) return; const c = cellAt(e); if (!c) return
    const s = drag.current
    if (c.r !== s.r || c.c !== s.c) s.moved = true
    if (s.moved) setSel({ r0: Math.min(s.r, c.r), r1: Math.max(s.r, c.r), c0: Math.min(s.c, c.c), c1: Math.max(s.c, c.c) })
  }
  const up = () => {
    const s = drag.current; drag.current = null
    if (s && !s.moved) { const p = permissions[s.r], r = roles[s.c]; if (!locked(p, r)) { push({ ...g, [r.id]: { ...g[r.id], [p.id]: !g[r.id]?.[p.id] } }); setSel(null) } }
  }
  const selectCol = (c: number) => setSel({ r0: 0, r1: permissions.length - 1, c0: c, c1: c })
  const selectRow = (r: number) => setSel({ r0: r, r1: r, c0: 0, c1: roles.length - 1 })
  const cells = sel ? Array.from({ length: (sel.r1 - sel.r0 + 1) * (sel.c1 - sel.c0 + 1) }, (_, i) => { const w = sel.c1 - sel.c0 + 1; return { r: sel.r0 + Math.floor(i / w), c: sel.c0 + (i % w) } }) : []
  const open = cells.filter(({ r, c }) => !locked(permissions[r], roles[c]))
  const skipped = cells.length - open.length
  const apply = (v: boolean) => {
    const n: RoleGrants = Object.fromEntries(Object.entries(g).map(([k, o]) => [k, { ...o }]))
    open.forEach(({ r, c }) => { (n[roles[c].id] ??= {})[permissions[r].id] = v }); push(n); setSel(null)
  }
  const diff = roles.reduce((s, r) => s + permissions.filter((p) => !!g[r.id]?.[p.id] !== !!initial.current[r.id]?.[p.id]).length, 0)
  const groups = [...new Set(permissions.map((p) => p.group))]
  // roles is assumed ordered from least to most privileged; flag a lower role holding a
  // permission that a higher, unlocked role lacks — usually a sign of a misconfigured grant.
  const conflicts = React.useMemo(() => {
    const out: { p: Permission; lower: Role; higher: Role }[] = []
    permissions.forEach((p) => {
      for (let j = 1; j < roles.length; j++) {
        if (locked(p, roles[j]) || g[roles[j].id]?.[p.id]) continue
        for (let i = 0; i < j; i++) {
          if (g[roles[i].id]?.[p.id]) { out.push({ p, lower: roles[i], higher: roles[j] }); break }
        }
      }
    })
    return out
  }, [permissions, roles, g])
  const fixConflict = (c: { p: Permission; higher: Role }) => push({ ...g, [c.higher.id]: { ...g[c.higher.id], [c.p.id]: true } })

  return (
    <section data-theme="st-roles-matrix" className={cn(scheme === "dark" && "dark", "grid min-h-[100dvh] w-full place-items-center bg-background p-4 text-foreground transition-colors duration-500", className)}>
      <div className="relative w-full max-w-[640px] rounded-3xl border border-border bg-card p-5 shadow-[0_24px_60px_-30px_rgba(140,29,64,0.5)] sm:p-6">
        <header className="mb-4 flex items-start justify-between gap-3">
          <div><h2 className="text-lg font-semibold tracking-tight">{title}</h2><p className="text-sm text-muted-foreground">Click a cell, or drag a box over many. Headers select a whole row or column.</p></div>
          {!theme && <ThemeToggle scheme={scheme} onToggle={toggle} />}
        </header>
        {conflicts.length > 0 && (
          <div className="mb-3 rounded-2xl border border-primary/40 bg-primary/10 p-3" role="status">
            <p className="flex items-center gap-2 text-sm font-semibold text-primary"><AlertTriangle className="size-4 shrink-0" aria-hidden />{conflicts.length} role {conflicts.length === 1 ? "conflict" : "conflicts"} — a lower role has access a higher role lacks</p>
            <ul className="mt-2 space-y-1.5">
              {conflicts.map((c, i) => (
                <li key={i} className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span><span className="font-semibold text-foreground">{c.lower.label}</span> has "{c.p.label}" but <span className="font-semibold text-foreground">{c.higher.label}</span> does not</span>
                  <button type="button" onClick={() => fixConflict(c)} className="min-h-11 shrink-0 rounded-lg border border-border bg-card px-3 text-xs font-semibold outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">Grant to {c.higher.label}</button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div role="grid" aria-label="Permissions by role" className="select-none" >
          <div role="row" className="grid items-end" style={{ gridTemplateColumns: `minmax(0,1.5fr) repeat(${roles.length}, minmax(0,1fr))` }}>
            <span role="columnheader" className="sr-only">Permission</span><span />
            {roles.map((r, c) => <button key={r.id} role="columnheader" type="button" onClick={() => selectCol(c)} className="min-h-11 rounded-lg text-xs font-semibold uppercase tracking-wider text-muted-foreground outline-none hover:text-primary focus-visible:outline-2 focus-visible:outline-ring">{r.label}</button>)}
          </div>
          <div className="touch-none" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            {groups.map((grp) => (
              <div key={grp}>
                <div className="mb-0.5 mt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/80">{grp}</div>
                {permissions.map((p, r) => p.group !== grp ? null : (
                  <div role="row" key={p.id} className="grid items-center" style={{ gridTemplateColumns: `minmax(0,1.5fr) repeat(${roles.length}, minmax(0,1fr))` }}>
                    <button role="rowheader" type="button" onClick={() => selectRow(r)} className="min-h-11 rounded-lg pr-2 text-left text-sm outline-none hover:text-primary focus-visible:outline-2 focus-visible:outline-ring">{p.label}</button>
                    {roles.map((ro, c) => {
                      const on = !!g[ro.id]?.[p.id], lk = locked(p, ro), s = inSel(r, c)
                      return (
                        <div key={ro.id} role="gridcell" aria-selected={s} className="grid place-items-center">
                          <button type="button" data-r={r} data-c={c} aria-pressed={on} aria-disabled={lk || undefined} title={lk ? p.locked![ro.id] : undefined}
                            aria-label={`${p.label} for ${ro.label}: ${on ? "allowed" : "not allowed"}${lk ? `, locked: ${p.locked![ro.id]}` : ""}`}
                            onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !lk) { e.preventDefault(); push({ ...g, [ro.id]: { ...g[ro.id], [p.id]: !on } }) } }}
                            className={cn("relative grid size-11 place-items-center rounded-xl outline-none transition-[background,box-shadow] focus-visible:outline-2 focus-visible:outline-ring", lk && "cursor-not-allowed", s && "bg-primary/15 ring-2 ring-primary")}>
                            <span className={cn("grid size-7 place-items-center rounded-lg border-2 transition-colors", on ? "border-primary bg-primary text-primary-foreground" : "border-border text-transparent", lk && !on && "border-dashed")}>
                              <AnimatePresence initial={false}>{on && <motion.span key="c" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={reduce ? { duration: 0 } : spring}><Check className="size-4" strokeWidth={3} aria-hidden /></motion.span>}</AnimatePresence>
                              {lk && !on && <Lock className="absolute size-3 text-muted-foreground" aria-hidden />}
                            </span>
                          </button>
                        </div>)
                    })}
                  </div>))}
              </div>))}
          </div>
        </div>
        <div className="mt-4 flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-muted px-4 py-2" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            {sel ? (
              <motion.div key="bar" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={spring} className="flex w-full flex-wrap items-center gap-2">
                <span className="mr-auto text-sm font-medium">{open.length} selected{skipped ? <span className="font-normal text-muted-foreground">, {skipped} locked skipped</span> : null}</span>
                <button type="button" onClick={() => apply(true)} className="min-h-11 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">Grant</button>
                <button type="button" onClick={() => apply(false)} className="min-h-11 rounded-xl border border-border bg-card px-4 text-sm font-semibold outline-none focus-visible:outline-2 focus-visible:outline-ring">Revoke</button>
                <button type="button" onClick={() => setSel(null)} className="min-h-11 rounded-xl px-3 text-sm text-muted-foreground outline-none focus-visible:outline-2 focus-visible:outline-ring">Clear</button>
              </motion.div>
            ) : (
              <motion.div key="diff" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex w-full items-center justify-between">
                <span className="text-sm text-muted-foreground">{diff ? <><b className="text-foreground">{diff}</b> unsaved {diff === 1 ? "change" : "changes"}</> : "No changes yet"}</span>
                {diff > 0 && <button type="button" onClick={() => push(initial.current)} className="flex min-h-11 items-center gap-1 rounded-xl px-3 text-sm font-semibold text-primary outline-none focus-visible:outline-2 focus-visible:outline-ring"><Undo2 className="size-4" aria-hidden />Revert</button>}
              </motion.div>)}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
