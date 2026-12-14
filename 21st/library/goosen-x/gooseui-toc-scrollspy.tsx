// TOC Scrollspy — GooseUI (https://github.com/goosen-x/gooseui). MIT License, Copyright (c) 2024 GooseUI.
"use client"

import { type RefObject, useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { cn } from "@/lib/utils"

type Collected = { id: string; title: string; level: number }

export type TocScrollspySpyProps = {
  /** Ids of server-rendered links. Ignored when `selector` is set */
  ids?: string[]
  selector?: string
  container?: HTMLElement | null | RefObject<HTMLElement | null>
  root?: ScrollSpyRoot
  offset: number
  updateHash: boolean
  onNavigate?: (id: string) => void
}

function resolveEl(
  value: HTMLElement | null | undefined | RefObject<HTMLElement | null>,
): HTMLElement | null {
  if (!value) return null
  if (value instanceof HTMLElement) return value
  return value.current
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
}

/**
 * Client part of TocScrollspy: highlights the active link and makes
 * clicks scroll smoothly with an offset. The links
 * themselves are plain anchors and work without it.
 */
export function TocScrollspySpy({
  ids: idsProp,
  selector,
  container,
  root,
  offset,
  updateHash,
  onNavigate,
}: TocScrollspySpyProps) {
  const anchorRef = useRef<HTMLSpanElement>(null)
  const [collected, setCollected] = useState<Collected[]>([])

  // Selector mode: collect headings and render the list on the client
  useEffect(() => {
    if (!selector) return
    const scope = resolveEl(container) ?? document
    const read = () => {
      const next: Collected[] = []
      for (const el of scope.querySelectorAll<HTMLElement>(selector)) {
        const title = el.textContent?.trim() ?? ""
        if (!el.id) {
          const base = slugify(title) || "section"
          let id = base
          for (let n = 2; document.getElementById(id); n++) id = `${base}-${n}`
          el.id = id
        }
        const level = /^H([1-6])$/.exec(el.tagName)?.[1]
        next.push({ id: el.id, title, level: level ? Number(level) : 2 })
      }
      setCollected((prev) =>
        prev.length === next.length &&
        prev.every((p, i) => p.id === next[i].id && p.title === next[i].title)
          ? prev
          : next,
      )
    }
    read()
    const mo = new MutationObserver(read)
    mo.observe(scope, { childList: true, subtree: true, characterData: true })
    return () => mo.disconnect()
  }, [selector, container])

  const ids = useMemo(
    () => (selector ? collected.map((c) => c.id) : (idsProp ?? [])),
    [selector, collected, idsProp],
  )
  const spied = useScrollSpy(ids, { root, offset: offset + 8 })

  // While a click-triggered smooth scroll runs, keep the clicked item active
  const [pinned, setPinned] = useState<string | null>(null)
  const activeId = pinned ?? spied

  useEffect(() => {
    if (!pinned) return
    const target: HTMLElement | Window = resolveEl(root) ?? window
    let timer = window.setTimeout(() => setPinned(null), 1200)
    const release = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setPinned(null), 80)
    }
    target.addEventListener("scrollend", release)
    return () => {
      window.clearTimeout(timer)
      target.removeEventListener("scrollend", release)
    }
  }, [pinned, root])

  // aria-current marks the single active link
  useEffect(() => {
    const nav = anchorRef.current?.closest("[data-toc-scrollspy]")
    if (!nav) return
    for (const link of nav.querySelectorAll<HTMLElement>("[data-toc-id]")) {
      if (link.dataset.tocId === activeId) {
        link.setAttribute("aria-current", "location")
      } else link.removeAttribute("aria-current")
    }
  }, [activeId, ids])

  // Smooth scroll with offset, focus move and optional hash update
  useEffect(() => {
    const nav = anchorRef.current?.closest("[data-toc-scrollspy]")
    if (!nav) return
    const onClick = (event: Event) => {
      const e = event as MouseEvent
      const link = (e.target as HTMLElement).closest<HTMLElement>(
        "[data-toc-id]",
      )
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)
        return
      const id = link.dataset.tocId ?? ""
      const el = document.getElementById(id)
      if (!el) return
      e.preventDefault()
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
      const behavior: ScrollBehavior = reduce ? "auto" : "smooth"
      const rootEl = resolveEl(root)
      if (rootEl) {
        const top =
          el.getBoundingClientRect().top -
          rootEl.getBoundingClientRect().top +
          rootEl.scrollTop -
          offset
        rootEl.scrollTo({ top, behavior })
      } else {
        const top = el.getBoundingClientRect().top + window.scrollY - offset
        window.scrollTo({ top, behavior })
      }
      if (updateHash) history.replaceState(history.state, "", `#${id}`)
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1")
      el.focus({ preventScroll: true })
      setPinned(id)
      onNavigate?.(id)
    }
    nav.addEventListener("click", onClick)
    return () => nav.removeEventListener("click", onClick)
  }, [root, offset, updateHash, onNavigate])

  if (!selector) return <span ref={anchorRef} hidden />

  const base = Math.min(...collected.map((c) => c.level))
  return (
    <>
      <span ref={anchorRef} hidden />
      <ul className="space-y-2">
        {collected.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              data-toc-id={item.id}
              style={{
                paddingLeft: `${item.level === base ? 0 : 0.5 + (item.level - base) * 0.5}rem`,
              }}
              className="block cursor-pointer rounded-sm text-[0.8rem] leading-snug text-muted-foreground no-underline transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=location]:font-medium aria-[current=location]:text-foreground"
            >
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}

export type ScrollSpyRoot = HTMLElement | null | RefObject<HTMLElement | null>

export type UseScrollSpyOptions = {
  /** Scroll container. Defaults to the window. */
  root?: ScrollSpyRoot
  /**
   * Activation line measured from the top of the root: pixels or a percentage
   * of the root height. A section becomes active once its top crosses it.
   */
  offset?: number | `${number}%`
  /** Custom IntersectionObserver rootMargin. By default a 1px band at `offset`. */
  rootMargin?: string
  /** Distance from the bottom (px) at which the last section is forced active. */
  bottomThreshold?: number
  /** Return the first id when no section has reached the line yet. */
  fallbackToFirst?: boolean
  /** Watch the DOM for sections that mount later. */
  watchDom?: boolean
  enabled?: boolean
}

function resolveRoot(root: ScrollSpyRoot | undefined): HTMLElement | null {
  if (!root) return null
  if (root instanceof HTMLElement) return root
  return root.current
}

function resolveOffset(offset: number | string, height: number): number {
  if (typeof offset === "number") return offset
  const value = Number.parseFloat(offset)
  return Number.isFinite(value) ? (value / 100) * height : 0
}

/**
 * Returns the id of the section currently under the activation line.
 * Sections are matched by `document.getElementById`, in the order of `ids`.
 */
export function useScrollSpy(
  ids: readonly string[],
  options: UseScrollSpyOptions = {},
): string | null {
  const {
    root,
    offset = 0,
    rootMargin,
    bottomThreshold = 4,
    fallbackToFirst = true,
    watchDom = true,
    enabled = true,
  } = options

  const [activeId, setActiveId] = useState<string | null>(null)
  const idsKey = ids.join("\u0000")

  useEffect(() => {
    if (!enabled || ids.length === 0) {
      setActiveId(null)
      return
    }

    const rootEl = resolveRoot(root)
    const scrollTarget: HTMLElement | Window = rootEl ?? window
    let elements: HTMLElement[] = []
    let observer: IntersectionObserver | null = null
    let frame = 0
    let pending = 0

    const metrics = () => {
      if (rootEl) {
        const rect = rootEl.getBoundingClientRect()
        return {
          top: rect.top,
          height: rootEl.clientHeight,
          scrollTop: rootEl.scrollTop,
          scrollHeight: rootEl.scrollHeight,
        }
      }
      const doc = document.documentElement
      return {
        top: 0,
        height: window.innerHeight,
        scrollTop: window.scrollY,
        scrollHeight: doc.scrollHeight,
      }
    }

    const pick = () => {
      frame = 0
      if (elements.length === 0) {
        setActiveId(null)
        return
      }
      const m = metrics()
      const line = m.top + resolveOffset(offset, m.height)
      let current: string | null = null
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= line + 1) current = el.id
      }
      const scrollable = m.scrollHeight - m.height > 1
      const atBottom =
        scrollable && m.scrollTop + m.height >= m.scrollHeight - bottomThreshold
      if (atBottom) current = elements[elements.length - 1].id
      if (!current && fallbackToFirst) current = elements[0].id
      setActiveId(current)
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(pick)
    }

    const observe = () => {
      observer?.disconnect()
      elements = ids
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null)
      const m = metrics()
      const line = Math.round(resolveOffset(offset, m.height))
      const margin =
        rootMargin ??
        `${-line}px 0px ${-Math.max(0, Math.round(m.height) - line - 1)}px 0px`
      observer = new IntersectionObserver(schedule, {
        root: rootEl,
        rootMargin: margin,
        threshold: [0, 1],
      })
      for (const el of elements) observer.observe(el)
      schedule()
    }

    observe()

    // The scroll listener covers fast jumps (Home/End) and the bottom edge,
    // which the thin observer band can miss.
    scrollTarget.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", observe)

    let mutation: MutationObserver | null = null
    if (watchDom) {
      mutation = new MutationObserver(() => {
        if (pending) return
        pending = requestAnimationFrame(() => {
          pending = 0
          const found = ids.filter((id) => document.getElementById(id)).length
          if (
            found !== elements.length ||
            elements.some((el) => !el.isConnected)
          ) {
            observe()
          }
        })
      })
      mutation.observe(rootEl ?? document.body, {
        childList: true,
        subtree: true,
      })
    }

    return () => {
      observer?.disconnect()
      mutation?.disconnect()
      scrollTarget.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", observe)
      if (frame) cancelAnimationFrame(frame)
      if (pending) cancelAnimationFrame(pending)
    }
  }, [
    idsKey,
    root,
    enabled,
    offset,
    rootMargin,
    bottomThreshold,
    fallbackToFirst,
    watchDom,
  ])

  return activeId
}

export type TocScrollspyItem = {
  id: string
  title: ReactNode
  /** Heading level, e.g. 2 for h2. Deeper levels are nested. */
  level?: number
}

export type TocScrollspyProps = Omit<ComponentProps<"nav">, "title"> & {
  /** Items to render on the server. When omitted, headings are collected on the client with `selector`. */
  items?: TocScrollspyItem[]
  /** CSS selector for headings to collect, e.g. "h2, h3". */
  selector?: string
  /** Where to look for headings. Defaults to the document. */
  container?: HTMLElement | null | RefObject<HTMLElement | null>
  /** Scroll container. Defaults to the window. */
  root?: ScrollSpyRoot
  /** Activation line and scroll offset in pixels (e.g. sticky header height). */
  offset?: number
  /** Stick to the top of the scroll area. */
  sticky?: boolean
  /** Write the active id to the URL hash on click. */
  updateHash?: boolean
  /** Heading shown above the list. Pass null to hide it. */
  title?: ReactNode
  /** Classes for the scrollable list wrapper, e.g. "max-h-[70vh] overflow-y-auto". */
  listClassName?: string
  /** Extra content under the list, separated by a border (e.g. an edit link). */
  footer?: ReactNode
  labels?: { nav?: string; title?: string }
  onNavigate?: (id: string) => void
}

type TreeNode = TocScrollspyItem & { children: TreeNode[] }

function buildTree(items: TocScrollspyItem[]): TreeNode[] {
  const roots: TreeNode[] = []
  const stack: TreeNode[] = []
  const base = Math.min(...items.map((i) => i.level ?? 2))
  for (const item of items) {
    const node: TreeNode = { ...item, level: item.level ?? base, children: [] }
    while (
      stack.length &&
      (stack[stack.length - 1].level ?? base) >= (node.level ?? base)
    ) {
      stack.pop()
    }
    const parent = stack[stack.length - 1]
    if (parent) parent.children.push(node)
    else roots.push(node)
    stack.push(node)
  }
  return roots
}

const linkClass =
  "block cursor-pointer rounded-sm text-[0.8rem] leading-snug text-muted-foreground no-underline transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=location]:font-medium aria-[current=location]:text-foreground"

// Nesting indent: 0, 1rem, 1.5rem, ...
const indent = (depth: number) => (depth === 0 ? 0 : 0.5 + depth * 0.5)

function renderNodes(nodes: TreeNode[], depth: number): ReactNode {
  return (
    <ul className={cn("space-y-2", depth > 0 && "mt-2")}>
      {nodes.map((node) => (
        <li key={node.id}>
          <a
            href={`#${node.id}`}
            data-toc-id={node.id}
            style={{ paddingLeft: `${indent(depth)}rem` }}
            className={linkClass}
          >
            {node.title}
          </a>
          {node.children.length > 0 && renderNodes(node.children, depth + 1)}
        </li>
      ))}
    </ul>
  )
}

/**
 * Table of contents. The list is server-rendered anchor links that work
 * without JavaScript; a small client island highlights the active section
 * (exactly one at a time) and scrolls smoothly with an offset.
 */
export function TocScrollspy({
  items,
  selector,
  container,
  root,
  offset = 16,
  sticky = true,
  updateHash = true,
  title,
  listClassName,
  footer,
  labels,
  onNavigate,
  className,
  style,
  ...props
}: TocScrollspyProps) {
  const heading =
    title === undefined ? (labels?.title ?? "On this page") : title

  return (
    <nav
      data-toc-scrollspy=""
      aria-label={labels?.nav ?? "Table of contents"}
      className={cn(sticky && "sticky top-4 self-start", className)}
      style={sticky ? { top: offset, ...style } : style}
      {...props}
    >
      {heading !== null && (
        <p className="mb-2 text-sm font-medium">{heading}</p>
      )}
      <div data-toc-list="" className={cn("py-1", listClassName)}>
        {items?.length ? renderNodes(buildTree(items), 0) : null}
        <TocScrollspySpy
          ids={items ? items.map((i) => i.id) : undefined}
          selector={items ? undefined : selector}
          container={container}
          root={root}
          offset={offset}
          updateHash={updateHash}
          onNavigate={onNavigate}
        />
      </div>
      {footer && <div className="mt-8 border-t pt-4">{footer}</div>}
    </nav>
  )
}

export default TocScrollspy
