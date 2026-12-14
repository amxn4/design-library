"use client"

// Scrollspy toc: an "On this page" list of plain anchor links to the page's h2 (and optionally h3) ids. While reading,
// the section under the top of the viewport is marked with aria-current="location" (a bar on the left and full
// contrast). The server HTML marks `current` (the first item by default), so the list is complete without script; a
// vanilla script only moves aria-current between the [data-toc] links.
import { useEffect, useState } from "react"

import { cn } from "@/lib/utils"

export type TocItem = { id: string; title: string; level?: 2 | 3 }

export type TocScrollspyProps = {
  label: string
  items: TocItem[]
  /** Show level-3 items, indented under their h2. */
  nested: boolean
  /** The id marked current in the server HTML; empty marks the first item. */
  current: string
  /** Distance from the top of the viewport (px) where a heading counts as reached; match your sticky header. */
  offset: number
}

export const tocScrollspyDefaults: TocScrollspyProps = {
  label: "On this page",
  nested: true,
  current: "",
  offset: 96,
  items: [
    { id: "before-you-start", title: "Before you start" },
    { id: "install-the-cli", title: "Install the CLI" },
    { id: "link-a-project", title: "Link a project" },
    { id: "set-the-build-command", title: "Set the build command", level: 3 },
    { id: "environment-variables", title: "Environment variables", level: 3 },
    { id: "deploy", title: "Deploy" },
    { id: "troubleshooting", title: "Troubleshooting" },
  ],
}

/** The id of the last heading whose top has passed `offset`; the first id before any has. */
export function useScrollspy(ids: string[], offset: number, initial: string) {
  const [active, setActive] = useState(initial)
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e)
    if (!els.length) return
    let frame = 0
    const run = () => {
      frame = 0
      let hit = els[0].id
      for (const el of els) if (el.getBoundingClientRect().top - offset <= 1) hit = el.id
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) hit = els[els.length - 1].id
      setActive(hit)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(run)
    }
    run()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [ids.join(" "), offset])
  return [active, setActive] as const
}

export function TocScrollspy(props: Partial<TocScrollspyProps>) {
  const c = { ...tocScrollspyDefaults, ...props }
  const items = c.nested ? c.items : c.items.filter((i) => (i.level ?? 2) === 2)
  const [active, setActive] = useScrollspy(items.map((i) => i.id), c.offset, c.current || items[0]?.id || "")

  return (
    <nav aria-label={c.label} data-toc="scrollspy" className="text-card-foreground">
      <p className="text-sm leading-[1.3] font-semibold text-foreground">{c.label}</p>
      <ul role="list" className="mt-3 grid border-l border-border">
        {items.map((i) => {
          const sub = (i.level ?? 2) === 3
          return (
            <li key={i.id}>
              <a
                href={`#${i.id}`}
                data-level={sub ? 3 : 2}
                aria-current={active === i.id ? "location" : undefined}
                onClick={() => setActive(i.id)}
                className={cn(
                  "-ml-px block rounded-r-md border-l-2 border-transparent py-1.5 pr-2 text-sm leading-[1.4] text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                  "aria-[current=location]:border-foreground aria-[current=location]:font-medium aria-[current=location]:text-foreground",
                  sub ? "pl-7" : "pl-4",
                )}
              >
                {i.title}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
