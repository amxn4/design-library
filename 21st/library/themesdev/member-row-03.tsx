"use client"
// Workspace members as rows: photo (or initials), name with a "You" tag, email, the role in a native select, and a
// remove button. Remove asks first: a strip opens under the row with what will happen, Cancel and Remove; focus goes to
// Cancel, and back to the remove button on Cancel or Escape. The owner and you can't be removed and keep a fixed role.
// Changing a role or removing someone is said in a status line.
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { ChevronDown, ShieldCheck, UserMinus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type MemberRowRolePhoto = {
  src: string
  /** "contain": the whole photo, no crop. */
  fit?: "cover" | "contain"
}

export type MemberRowRoleMember = {
  id: string
  name: string
  email: string
  /** A square photo. Null: initials. */
  photo?: MemberRowRolePhoto | null
  role: string
  /** The workspace owner: fixed role, can't be removed. */
  owner?: boolean
  /** You: fixed role, can't be removed, tagged "You". */
  you?: boolean
}

export type MemberRowRoleProps = {
  /** Id of the list; the rows' parts hang off it. */
  id: string
  /** Accessible name of the list. */
  label: string
  members: MemberRowRoleMember[]
  /** The roles a member can be given (the owner role is not one of them). */
  roles: string[]
  /** Called with the member's id and the new role. */
  onRoleChange?: (id: string, role: string) => void
  /** Called with the member's id after the remove is confirmed. */
  onRemove?: (id: string) => void
  labels: {
    you: string
    role: string
    remove: string
    /** The question in the confirm strip; {name} is replaced. */
    confirm: string
    /** The line under the question. */
    confirmHint: string
    cancel: string
    /** Said after a role change; {name} and {role} are replaced. */
    roleStatus: string
    /** Said after removing; {name} is replaced. */
    removedStatus: string
  }
  className?: string
}

const photo = (name: string): MemberRowRolePhoto => ({ src: `https://www.themes.dev/r/ui/media/components/member-row/member-row-role/${name}.webp` })

export const memberRowRoleDefaults: MemberRowRoleProps = {
  id: "members",
  label: "Workspace members",
  members: [
    { id: "m1", name: "Maren Vos", email: "maren@example.com", photo: photo("maren"), role: "Owner", owner: true },
    { id: "m2", name: "Joris Bakker", email: "joris@example.com", photo: photo("joris"), role: "Admin", you: true },
    { id: "m3", name: "Aisha Rahman", email: "aisha@example.com", photo: photo("aisha"), role: "Admin" },
    { id: "m4", name: "Tomasz Nowak", email: "tomasz@example.com", photo: photo("tomasz"), role: "Warehouse" },
    { id: "m5", name: "Lotte de Wit", email: "lotte@example.com", photo: null, role: "Viewer" },
  ],
  roles: ["Admin", "Support", "Warehouse", "Viewer"],
  labels: {
    you: "You",
    role: "Role of",
    remove: "Remove",
    confirm: "Remove {name} from the workspace?",
    confirmHint: "They lose access at once. Their work stays.",
    cancel: "Cancel",
    roleStatus: "{name} is now {role}",
    removedStatus: "{name} was removed",
  },
}

/** Members with a role select and a remove button that asks first; the owner and you stay. */
export function MemberRowRole(props: Partial<MemberRowRoleProps>) {
  const c = { ...memberRowRoleDefaults, ...props }
  const L = c.labels
  const [members, setMembers] = useState(c.members)
  const [asking, setAsking] = useState<string | null>(null)
  const [status, setStatus] = useState("")
  const list = useRef<HTMLUListElement>(null)
  const fill = (text: string, m: MemberRowRoleMember, role = m.role) => text.replace("{name}", m.name).replace("{role}", role)
  const focusIn = (selector: string) => requestAnimationFrame(() => list.current?.querySelector<HTMLElement>(selector)?.focus())

  const ask = (m: MemberRowRoleMember) => {
    setAsking(m.id)
    focusIn(`#${CSS.escape(`${c.id}-${m.id}-cancel`)}`)
  }
  const cancel = (m: MemberRowRoleMember) => {
    setAsking(null)
    focusIn(`#${CSS.escape(`${c.id}-${m.id}-remove`)}`)
  }
  const remove = (m: MemberRowRoleMember) => {
    const at = members.findIndex((x) => x.id === m.id)
    const next = members.filter((x) => x.id !== m.id)
    setMembers(next)
    setAsking(null)
    setStatus(fill(L.removedStatus, m))
    c.onRemove?.(m.id)
    const after = next[Math.min(at, next.length - 1)]
    if (after) focusIn(`#${CSS.escape(`${c.id}-${after.id}-role`)}, #${CSS.escape(`${c.id}-${after.id}-name`)}`)
  }
  const changeRole = (m: MemberRowRoleMember, role: string) => {
    setMembers((all) => all.map((x) => (x.id === m.id ? { ...x, role } : x)))
    setStatus(fill(L.roleStatus, m, role))
    c.onRoleChange?.(m.id, role)
  }
  const onStripKey = (e: KeyboardEvent<HTMLDivElement>, m: MemberRowRoleMember) => {
    if (e.key !== "Escape") return
    e.preventDefault()
    cancel(m)
  }

  return (
    <div className={cn("w-full text-sm text-card-foreground", c.className)}>
      <ul ref={list} aria-label={c.label} className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {members.map((m) => {
          const fixed = m.owner || m.you
          const ids = { name: `${c.id}-${m.id}-name`, role: `${c.id}-${m.id}-role`, remove: `${c.id}-${m.id}-remove`, cancel: `${c.id}-${m.id}-cancel`, ask: `${c.id}-${m.id}-ask` }
          const open = asking === m.id
          return (
            <li key={m.id}>
              <div className="flex items-center gap-3 px-4 py-3">
                <Face member={m} />
                <div className="min-w-0 flex-1">
                  <p id={ids.name} tabIndex={-1} className="flex min-w-0 items-center gap-2 outline-none">
                    <span className="truncate font-medium">{m.name}</span>
                    {m.you ? (
                      <span className="shrink-0 rounded-sm border border-border px-1.5 text-xs leading-5 text-muted-foreground">{L.you}</span>
                    ) : null}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{m.email}</p>
                </div>
                {fixed ? (
                  <span className="inline-flex h-9 w-32 shrink-0 items-center gap-1.5 px-3 text-muted-foreground">
                    {m.owner ? <ShieldCheck aria-hidden="true" className="size-4 shrink-0" /> : null}
                    <span className="sr-only">
                      {L.role} {m.name}:{" "}
                    </span>
                    {m.role}
                  </span>
                ) : (
                  <div className="relative w-32 shrink-0">
                    <label htmlFor={ids.role} className="sr-only">
                      {L.role} {m.name}
                    </label>
                    <select
                      id={ids.role}
                      value={m.role}
                      onChange={(e) => changeRole(m, e.currentTarget.value)}
                      className="h-9 w-full cursor-pointer appearance-none rounded-md border border-muted-foreground/80 bg-transparent pr-8 pl-3 text-sm outline-none focus-visible:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                    >
                      {[...new Set([...c.roles, m.role])].map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                )}
                {fixed ? (
                  <span aria-hidden="true" className="size-9 shrink-0" />
                ) : (
                  <Button
                    id={ids.remove}
                    type="button"
                    variant="ghost"
                    size="icon-lg"
                    aria-label={`${L.remove} ${m.name}`}
                    aria-expanded={open}
                    aria-controls={ids.ask}
                    onClick={() => (open ? cancel(m) : ask(m))}
                    className="shrink-0 text-muted-foreground hover:text-destructive aria-expanded:text-destructive"
                  >
                    <UserMinus aria-hidden="true" />
                  </Button>
                )}
              </div>
              {fixed ? null : (
                <div
                  id={ids.ask}
                  role="group"
                  aria-labelledby={`${ids.ask}-q`}
                  hidden={!open}
                  onKeyDown={(e) => onStripKey(e, m)}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-destructive/30 px-4 py-3"
                >
                  <div className="min-w-48 flex-1">
                    <p id={`${ids.ask}-q`} className="font-medium">
                      {fill(L.confirm, m)}
                    </p>
                    <p className="text-xs text-muted-foreground">{L.confirmHint}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button id={ids.cancel} type="button" variant="outline" size="lg" onClick={() => cancel(m)}>
                      {L.cancel}
                    </Button>
                    <Button type="button" variant="outline" size="lg" onClick={() => remove(m)} className="text-destructive hover:text-destructive">
                      <UserMinus aria-hidden="true" />
                      {L.remove}
                    </Button>
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p role="status" className="sr-only">
        {status}
      </p>
    </div>
  )
}

function Face({ member }: { member: MemberRowRoleMember }) {
  return member.photo ? (
    <img
      src={member.photo.src}
      alt=""
      width={32}
      height={32}
      loading="lazy"
      style={photoFit(member.photo)}
      className="size-8 shrink-0 rounded-full bg-muted ring-1 ring-border"
    />
  ) : (
    <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-foreground">
      {initials(member.name)}
    </span>
  )
}

function initials(name: string) {
  const words = name.trim().split(/\s+/)
  return `${words[0]?.[0] ?? ""}${words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : ""}`.toUpperCase()
}

function photoFit(p: MemberRowRolePhoto): CSSProperties {
  return { objectFit: p.fit === "contain" ? "contain" : "cover" }
}
