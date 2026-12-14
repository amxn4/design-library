"use client"

import * as React from "react"
import { ClipboardPaste, Copy, Scissors, Share2, Star } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"

/* Motion context menu family: 5 opening motions. The shell is the same as
   context-menu-styled - the target area opens a fixed menu at the cursor via
   onContextMenu (preventDefault), and it closes on an outside pointerdown / Escape /
   item selection. The only difference is the ENTER/EXIT motion: pop (an overshooting
   scale), fade (opacity only), slide (sliding down from above), spring (springy),
   scale (growing vertically). No transform under reduced motion, only a fade.
   NO radix or portal. Color comes ONLY from tokens, via alpha color-mix. */

export type StyledSize = "sm" | "md" | "lg" | "xl"

export type StyledContextMenuItem = {
  label: React.ReactNode
  icon?: React.ReactNode
  onSelect?: () => void
  shortcut?: React.ReactNode
  group?: string
  danger?: boolean
}

type ContextMenuProps = {
  className?: string
  size?: StyledSize
  children?: React.ReactNode
  items?: StyledContextMenuItem[]
}

const menuSize: Record<StyledSize, string> = {
  sm: "w-48",
  md: "w-56",
  lg: "w-64",
  xl: "w-72",
}

const targetBox =
  "flex h-28 w-full select-none items-center justify-center rounded-xl border border-dashed border-border bg-[color-mix(in_oklab,var(--color-foreground)_3%,transparent)] px-6 text-center text-sm text-muted-foreground"

const menuBase =
  "fixed z-50 origin-top-left overflow-hidden rounded-xl border border-border bg-popover p-1.5 text-sm text-popover-foreground shadow-lg outline-none"

const itemBase =
  "flex w-full cursor-default items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-popover-foreground outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>svg]:size-4 [&>svg]:shrink-0 [&>i]:text-base [&>i]:leading-none [&_svg]:size-4 [&_svg]:shrink-0 [&_i]:text-base [&_i]:leading-none"

const itemDanger =
  "flex w-full cursor-default items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-danger outline-none transition-colors hover:bg-[color-mix(in_oklab,var(--color-danger)_12%,transparent)] focus-visible:bg-[color-mix(in_oklab,var(--color-danger)_12%,transparent)] focus-visible:ring-[3px] focus-visible:ring-danger/40 [&>svg]:size-4 [&>svg]:shrink-0 [&>i]:text-base [&>i]:leading-none [&_svg]:size-4 [&_svg]:shrink-0 [&_i]:text-base [&_i]:leading-none"

const shortcutChip =
  "ml-auto inline-flex h-5 items-center rounded border border-border bg-[color-mix(in_oklab,var(--color-foreground)_5%,transparent)] px-1.5 font-mono text-[11px] text-muted-foreground"

const defaultItems: StyledContextMenuItem[] = [
  { label: "Copy", icon: <Copy />, shortcut: "Ctrl C" },
  { label: "Cut", icon: <Scissors />, shortcut: "Ctrl X" },
  { label: "Paste", icon: <ClipboardPaste />, shortcut: "Ctrl V" },
  { label: "Share", icon: <Share2 /> },
  { label: "Add to favorites", icon: <Star /> },
]

type MenuMotion = {
  initial: Record<string, number>
  animate: Record<string, number>
  exit: Record<string, number>
  transition: Record<string, unknown>
}

function MenuItemButton({
  item,
  close,
}: {
  item: StyledContextMenuItem
  close: () => void
}) {
  return (
    <button
      type="button"
      role="menuitem"
      data-menu-item="true"
      onClick={() => {
        item.onSelect?.()
        close()
      }}
      className={item.danger ? itemDanger : itemBase}
    >
      {item.icon ? (
        <span className="inline-flex shrink-0" aria-hidden>
          {item.icon}
        </span>
      ) : null}
      <span className="flex-1 truncate">{item.label}</span>
      {item.shortcut ? <kbd className={shortcutChip}>{item.shortcut}</kbd> : null}
    </button>
  )
}

/* Shared shell: the target area plus a fixed AnimatePresence menu at the cursor position. menuMotion carries the variant's enter/exit motion; it falls back to a fade under reduced motion. */
function MotionContextMenuShell({
  className,
  size = "md",
  children,
  render,
  menuMotion,
}: {
  className?: string
  size?: StyledSize
  children?: React.ReactNode
  render: (close: () => void) => React.ReactNode
  menuMotion: MenuMotion
}) {
  const [open, setOpen] = React.useState(false)
  const [coords, setCoords] = React.useState({ x: 0, y: 0 })
  const reduce = useReducedMotion()
  const menuRef = React.useRef<HTMLDivElement>(null)
  const menuId = React.useId()

  const close = React.useCallback(() => setOpen(false), [])

  const onContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    setCoords({ x: e.clientX, y: e.clientY })
    setOpen(true)
  }

  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        return
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
      const node = menuRef.current
      if (!node) return
      const rows = Array.from(
        node.querySelectorAll<HTMLElement>('[data-menu-item="true"]')
      )
      if (rows.length === 0) return
      e.preventDefault()
      const current = rows.indexOf(document.activeElement as HTMLElement)
      const next =
        e.key === "ArrowDown"
          ? (current + 1) % rows.length
          : current <= 0
            ? rows.length - 1
            : current - 1
      rows[next]?.focus()
    }
    const onPointer = (e: PointerEvent) => {
      const node = menuRef.current
      if (node && e.target instanceof Node && !node.contains(e.target)) {
        setOpen(false)
      }
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener("pointerdown", onPointer)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener("pointerdown", onPointer)
    }
  }, [open])

  const fade: MenuMotion = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.12, ease: "easeOut" },
  }
  const anim = reduce ? fade : menuMotion

  return (
    <div data-slot="styled-context-menu" className="w-full">
      <div
        data-slot="styled-context-menu-target"
        onContextMenu={onContextMenu}
        className={cn(targetBox, className)}
      >
        {children ?? "Right-click here"}
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={menuRef}
            id={menuId}
            role="menu"
            data-slot="styled-context-menu-content"
            style={{ left: coords.x, top: coords.y }}
            className={cn(menuBase, menuSize[size])}
            initial={anim.initial}
            animate={anim.animate}
            exit={anim.exit}
            transition={anim.transition}
          >
            {render(close)}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

function MotionMenu({
  className,
  size,
  children,
  items,
  menuMotion,
}: ContextMenuProps & { menuMotion: MenuMotion }) {
  const list = items ?? defaultItems
  return (
    <MotionContextMenuShell
      className={className}
      size={size}
      menuMotion={menuMotion}
      render={(close) => (
        <div className="flex flex-col">
          {list.map((item, i) => (
            <MenuItemButton key={i} item={item} close={close} />
          ))}
        </div>
      )}
    >
      {children}
    </MotionContextMenuShell>
  )
}

/* Pop: kucukten hizli firlayan yayli scale. */
export function PopContextMenu(props: ContextMenuProps) {
  return (
    <MotionMenu
      {...props}
      menuMotion={{
        initial: { opacity: 0, scale: 0.8 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.8 },
        transition: { type: "spring" as const, stiffness: 520, damping: 26 },
      }}
    />
  )
}

/* Fade: opacity only, no transform. */
export function FadeContextMenu(props: ContextMenuProps) {
  return (
    <MotionMenu
      {...props}
      menuMotion={{
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.18, ease: "easeOut" },
      }}
    />
  )
}

/* Slide: yukaridan asagi kayarak girer. */
export function SlideContextMenu(props: ContextMenuProps) {
  return (
    <MotionMenu
      {...props}
      menuMotion={{
        initial: { opacity: 0, y: -8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.16, ease: "easeOut" },
      }}
    />
  )
}

/* Spring: yumusak, salinimli yay ile hem scale hem kayma. */
export function SpringContextMenu(props: ContextMenuProps) {
  return (
    <MotionMenu
      {...props}
      menuMotion={{
        initial: { opacity: 0, scale: 0.92, y: -6 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.92, y: -6 },
        transition: { type: "spring" as const, stiffness: 320, damping: 18 },
      }}
    />
  )
}

/* Scale: origin-top-left'ten dikey buyume. */
export function ScaleContextMenu(props: ContextMenuProps) {
  return (
    <MotionMenu
      {...props}
      menuMotion={{
        initial: { opacity: 0, scaleY: 0.6 },
        animate: { opacity: 1, scaleY: 1 },
        exit: { opacity: 0, scaleY: 0.6 },
        transition: { duration: 0.18, ease: "easeOut" },
      }}
    />
  )
}

export default PopContextMenu
