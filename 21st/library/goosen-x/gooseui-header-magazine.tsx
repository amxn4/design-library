"use client"

import { ArrowRight, ChevronDown, Menu as MenuIcon, Moon, Search, Sun, X, XIcon } from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"
import { useEffect, useId, type CSSProperties, type ComponentProps, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"

// ---- inlined from lib/slot.tsx ----
type AnyProps = Record<string, unknown>

function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as React.RefObject<T | null>).current = value
}

function mergeProps(slotProps: AnyProps, childProps: AnyProps): AnyProps {
  const merged: AnyProps = { ...slotProps, ...childProps }
  for (const key of Object.keys(slotProps)) {
    const slotValue = slotProps[key]
    const childValue = childProps[key]
    if (/^on[A-Z]/.test(key)) {
      if (typeof slotValue === "function" && typeof childValue === "function") {
        merged[key] = (...args: unknown[]) => {
          childValue(...args)
          slotValue(...args)
        }
      } else if (typeof slotValue === "function") {
        merged[key] = slotValue
      }
    } else if (key === "style") {
      merged[key] = { ...(slotValue as object), ...(childValue as object) }
    } else if (key === "className") {
      merged[key] = [slotValue, childValue].filter(Boolean).join(" ")
    }
  }
  return merged
}

/**
 * Renders its only child with the Slot's props merged in (the `asChild` pattern).
 * Handlers are chained (child first), `style` and `className` are combined.
 */
export function Slot({
  children,
  ref,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  children?: React.ReactNode
  ref?: React.Ref<HTMLElement>
}) {
  if (!React.isValidElement(children)) {
    return React.Children.count(children) > 1 ? React.Children.only(null) : null
  }
  const child = children as React.ReactElement<AnyProps> & {
    props: AnyProps & { ref?: React.Ref<HTMLElement> }
  }
  const childRef = child.props.ref
  const merged = mergeProps(props as AnyProps, child.props)
  // Attach a ref only when someone provided one, so Slot also works in Server Components
  if (ref || childRef) {
    merged.ref = (node: HTMLElement | null) => {
      setRef(ref, node)
      setRef(childRef, node)
    }
  }
  return React.cloneElement(child, merged)
}

// ---- inlined from registry/gooseui/ui/button.tsx ----
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all cursor-pointer select-none touch-manipulation [-webkit-tap-highlight-color:transparent] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive hover:scale-[1.02] active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  squircle = false,
  style,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** Apply iOS-style squircle corners (Chrome 139+, fallback to rounded) */
    squircle?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(
        buttonVariants({ variant, size }),
        // Squircle: larger radius only where corner-shape is supported,
        // otherwise the regular rounded-2xl stays
        squircle &&
          "rounded-2xl [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[2rem]",
        className,
      )}
      style={style}
      {...props}
    />
  )
}

export { Button, buttonVariants }

// ---- inlined from components/ui/button.tsx ----

// ---- inlined from registry/gooseui/ui/dialog.tsx ----
type DialogContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  titleId: string
  descriptionId: string
  triggerRef: React.RefObject<HTMLElement | null>
}
const DialogContext = React.createContext<DialogContextValue | null>(null)
function useDialog() {
  const context = React.useContext(DialogContext)
  if (!context) throw new Error("Dialog components must be used inside Dialog")
  return context
}

function Dialog({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
}: {
  children?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const open = controlledOpen ?? uncontrolledOpen
  const triggerRef = React.useRef<HTMLElement | null>(null)
  const id = React.useId()
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setUncontrolledOpen(next)
      if (next !== open) onOpenChange?.(next)
    },
    [controlledOpen, onOpenChange, open],
  )
  return (
    <DialogContext.Provider
      value={{
        open,
        setOpen,
        triggerRef,
        titleId: `${id}-title`,
        descriptionId: `${id}-description`,
      }}
    >
      {children}
    </DialogContext.Provider>
  )
}

type ActionProps = React.ComponentProps<"button"> & { asChild?: boolean }
function DialogAction({
  asChild,
  children,
  onClick,
  action,
  ...props
}: ActionProps & { action: "open" | "close" }) {
  const { setOpen, triggerRef, open } = useDialog()
  const child = asChild
    ? (React.Children.only(children) as React.ReactElement<
        React.ComponentProps<"button">
      >)
    : null
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    child?.props.onClick?.(event)
    onClick?.(event)
    if (!event.defaultPrevented) {
      if (action === "open") triggerRef.current = event.currentTarget
      setOpen(action === "open")
    }
  }
  if (child)
    return React.cloneElement(child, {
      ...props,
      ...child.props,
      "aria-expanded": action === "open" ? open : undefined,
      onClick: handleClick,
      className: cn("cursor-pointer", props.className, child.props.className),
    })
  return (
    <button
      type="button"
      {...props}
      className={cn("cursor-pointer", props.className)}
      aria-expanded={action === "open" ? open : undefined}
      onClick={handleClick}
    >
      {children}
    </button>
  )
}
function DialogTrigger(props: ActionProps) {
  return <DialogAction {...props} action="open" />
}
function DialogClose(props: ActionProps) {
  return <DialogAction {...props} action="close" />
}

let locks = 0
let previousOverflow = ""
function lockScroll() {
  if (locks++ === 0) {
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
  }
  return () => {
    if (--locks === 0) document.body.style.overflow = previousOverflow
  }
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  onCancel,
  onClose,
  onClick,
  ...props
}: React.ComponentProps<"dialog"> & { showCloseButton?: boolean }) {
  const { open, setOpen, triggerRef, titleId, descriptionId } = useDialog()
  const ref = React.useRef<HTMLDialogElement>(null)
  const ignoreClose = React.useRef(0)
  React.useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      if (!triggerRef.current && document.activeElement instanceof HTMLElement)
        triggerRef.current = document.activeElement
      dialog.showModal()
      const unlock = lockScroll()
      return () => {
        unlock()
        if (dialog.open) {
          ignoreClose.current++
          dialog.close()
        }
        triggerRef.current?.focus()
      }
    }
  }, [open, triggerRef])
  return (
    <>
      <style href="goose-dialog" precedence="default">{`
      dialog[data-goose-dialog] { display: none; opacity: 0; scale: .95; transition: opacity 200ms, scale 200ms, display 200ms allow-discrete, overlay 200ms allow-discrete; }
      dialog[data-goose-dialog][open] { display: grid; opacity: 1; scale: 1; }
      dialog[data-goose-dialog]::backdrop { background: rgb(0 0 0 / .5); opacity: 0; transition: opacity 200ms, display 200ms allow-discrete, overlay 200ms allow-discrete; }
      dialog[data-goose-dialog][open]::backdrop { opacity: 1; }
      @starting-style { dialog[data-goose-dialog][open] { opacity: 0; scale: .95; } dialog[data-goose-dialog][open]::backdrop { opacity: 0; } }
      @media (prefers-reduced-motion: reduce) { dialog[data-goose-dialog], dialog[data-goose-dialog]::backdrop { transition: none; } }
    `}</style>
      <dialog
        ref={ref}
        data-goose-dialog=""
        data-slot="dialog-content"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className={cn(
          "fixed inset-0 m-auto grid w-full max-w-[calc(100%-2rem)] gap-4 rounded-lg border bg-background p-6 text-foreground shadow-lg outline-none sm:max-w-lg",
          className,
        )}
        onCancel={(event) => {
          onCancel?.(event)
          if (!event.defaultPrevented) {
            event.preventDefault()
            setOpen(false)
          }
        }}
        onClose={(event) => {
          onClose?.(event)
          if (ignoreClose.current > 0) ignoreClose.current--
          else setOpen(false)
        }}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented || event.target !== event.currentTarget)
            return
          const rect = event.currentTarget.getBoundingClientRect()
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          )
            setOpen(false)
        }}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 cursor-pointer opacity-70 hover:opacity-100"
            >
              <XIcon />
              <span className="sr-only">Close</span>
            </Button>
          </DialogClose>
        )}
      </dialog>
    </>
  )
}
function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  )
}
function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  )
}
function DialogTitle({ className, ...props }: React.ComponentProps<"h2">) {
  const { titleId } = useDialog()
  return (
    <h2
      data-slot="dialog-title"
      id={titleId}
      className={cn("text-lg leading-none font-semibold", className)}
      {...props}
    />
  )
}
function DialogDescription({ className, ...props }: React.ComponentProps<"p">) {
  const { descriptionId } = useDialog()
  return (
    <p
      data-slot="dialog-description"
      id={descriptionId}
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  )
}
export {
  Dialog,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
}

// ---- inlined from registry/gooseui/ui/dropdown-menu.tsx ----
type Side = "top" | "bottom" | "left" | "right"
type Align = "start" | "center" | "end"
const OPPOSITE: Record<Side, Side> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
}
function area(side: Side, align: Align) {
  if (align === "center") return side
  const span =
    side === "top" || side === "bottom"
      ? align === "start"
        ? "span-right"
        : "span-left"
      : align === "start"
        ? "span-bottom"
        : "span-top"
  return `${side} ${span}`
}
// transform-origin sits on the trigger side; the menu slides out from there
function motion(side: Side, align: Align) {
  const cross = align === "start" ? "start" : align === "end" ? "end" : "center"
  const x =
    side === "left"
      ? "right"
      : side === "right"
        ? "left"
        : cross === "start"
          ? "left"
          : cross === "end"
            ? "right"
            : "center"
  const y =
    side === "top"
      ? "bottom"
      : side === "bottom"
        ? "top"
        : cross === "start"
          ? "top"
          : cross === "end"
            ? "bottom"
            : "center"
  const from = {
    top: "0 6px",
    bottom: "0 -6px",
    left: "6px 0",
    right: "-6px 0",
  }
  return { origin: `${x} ${y}`, from: from[side] }
}
type TriggerProps = React.HTMLAttributes<HTMLElement> & {
  popoverTarget?: string
  ref?: React.Ref<HTMLElement>
}
const Context = React.createContext<{
  id: string
  anchor: string
  trigger: React.RefObject<HTMLElement | null>
  content: React.RefObject<HTMLDivElement | null>
  open: boolean
  setOpen: (open: boolean) => void
  close: (restore?: boolean) => void
} | null>(null)
function useMenu() {
  const ctx = React.useContext(Context)
  if (!ctx) throw new Error("DropdownMenu parts must be inside DropdownMenu")
  return ctx
}
function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) ref.current = value
}
function DropdownMenu({ children }: { children: React.ReactNode }) {
  const id = `menu-${React.useId().replace(/:/g, "")}`
  const trigger = React.useRef<HTMLElement>(null)
  const content = React.useRef<HTMLDivElement>(null)
  const [open, setOpen] = React.useState(false)
  const close = React.useCallback((restore = false) => {
    if (content.current?.matches(":popover-open")) content.current.hidePopover()
    if (restore) trigger.current?.focus()
  }, [])
  return (
    <Context.Provider
      value={{ id, anchor: `--${id}`, trigger, content, open, setOpen, close }}
    >
      {children}
    </Context.Provider>
  )
}
function DropdownMenuTrigger({
  asChild = false,
  children,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const ctx = useMenu()
  const child = asChild
    ? (React.Children.only(children) as React.ReactElement<TriggerProps>)
    : null
  const original = child?.props
  const merged: TriggerProps = {
    ...props,
    ...original,
    className: cn("cursor-pointer", props.className, original?.className),
    ref: (node) => {
      ctx.trigger.current = node
      assignRef(original?.ref, node)
    },
    style: {
      ...props.style,
      ...original?.style,
      anchorName: ctx.anchor,
    } as React.CSSProperties,
    "aria-haspopup": "menu",
    "aria-expanded": ctx.open,
    "aria-controls": ctx.id,
    // Declarative toggle: opens the menu even before JavaScript loads
    popoverTarget: ctx.id,
    onClick: (event) => {
      props.onClick?.(event as React.MouseEvent<HTMLButtonElement>)
      original?.onClick?.(event)
    },
    onKeyDown: (event) => {
      props.onKeyDown?.(event as React.KeyboardEvent<HTMLButtonElement>)
      original?.onKeyDown?.(event)
      if (
        !event.defaultPrevented &&
        (event.key === "ArrowDown" || event.key === "ArrowUp")
      ) {
        event.preventDefault()
        if (!ctx.content.current?.matches(":popover-open"))
          ctx.content.current?.showPopover()
        requestAnimationFrame(() => {
          const items = ctx.content.current?.querySelectorAll<HTMLElement>(
            '[role^="menuitem"]:not([aria-disabled="true"])',
          )
          items?.[event.key === "ArrowUp" ? items.length - 1 : 0]?.focus()
        })
      }
    },
  }
  return child ? (
    React.cloneElement(child, merged)
  ) : (
    <button type="button" {...(merged as React.ComponentProps<"button">)}>
      {children}
    </button>
  )
}
function DropdownMenuContent({
  className,
  side = "bottom",
  align = "center",
  sideOffset = 4,
  style,
  onKeyDown,
  ...props
}: React.ComponentProps<"div"> & {
  side?: Side
  align?: Align
  sideOffset?: number
}) {
  const ctx = useMenu()
  React.useEffect(() => {
    const node = ctx.content.current,
      anchor = ctx.trigger.current
    if (!node || !anchor) return
    const native = CSS.supports("anchor-name: --a")
    const update = () => {
      if (!node.matches(":popover-open")) return
      const a = anchor.getBoundingClientRect(),
        // Layout size: not affected by the entry scale animation
        b = { width: node.offsetWidth, height: node.offsetHeight },
        vertical = side === "top" || side === "bottom",
        // Fixed bars (for example a review panel) publish their height here
        reserve =
          Number.parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue(
              "--review-panel-h",
            ),
          ) || 0
      const room = {
        top: a.top - 4,
        bottom: innerHeight - reserve - a.bottom - 4,
        left: a.left - 4,
        right: innerWidth - a.right - 4,
      }
      const need = (vertical ? b.height : b.width) + sideOffset
      // Flip only when the chosen side is too tight and the other one has more room
      const placement: Side =
        room[side] < need && room[OPPOSITE[side]] > room[side]
          ? OPPOSITE[side]
          : side
      if (native) {
        node.style.setProperty("--goose-side", area(placement, align))
      } else {
        let left =
          placement === "left"
            ? a.left - b.width - sideOffset
            : placement === "right"
              ? a.right + sideOffset
              : align === "start"
                ? a.left
                : align === "end"
                  ? a.right - b.width
                  : a.left + (a.width - b.width) / 2
        let top =
          placement === "top"
            ? a.top - b.height - sideOffset
            : placement === "bottom"
              ? a.bottom + sideOffset
              : align === "start"
                ? a.top
                : align === "end"
                  ? a.bottom - b.height
                  : a.top + (a.height - b.height) / 2
        left = Math.max(4, Math.min(left, innerWidth - b.width - 4))
        top = Math.max(4, Math.min(top, innerHeight - reserve - b.height - 4))
        Object.assign(node.style, { left: `${left}px`, top: `${top}px` })
      }
      const { origin, from } = motion(placement, align)
      node.style.setProperty("--goose-origin", origin)
      node.style.setProperty("--goose-from", from)
    }
    const toggle = () => {
      ctx.setOpen(node.matches(":popover-open"))
      update()
    }
    node.addEventListener("toggle", toggle)
    window.addEventListener("resize", update)
    window.addEventListener("scroll", update, true)
    return () => {
      node.removeEventListener("toggle", toggle)
      window.removeEventListener("resize", update)
      window.removeEventListener("scroll", update, true)
    }
  }, [ctx.content, ctx.trigger, ctx.setOpen, side, align, sideOffset])
  return (
    <>
      <style>{`
      [data-goose-menu] { position: fixed; inset: auto; margin: 0; position-anchor: var(--goose-anchor); position-area: var(--goose-side); position-try-fallbacks: flip-block, flip-inline; transform-origin: var(--goose-origin); opacity: 0; scale: .96; translate: var(--goose-from); transition: opacity .15s, scale .15s, translate .15s, display .15s allow-discrete, overlay .15s allow-discrete; transition-behavior: allow-discrete; }
      [data-goose-menu]:popover-open { opacity: 1; scale: 1; translate: 0 0; }
      @starting-style { [data-goose-menu]:popover-open { opacity: 0; scale: .96; translate: var(--goose-from); } }
      @media (prefers-reduced-motion: reduce) { [data-goose-menu] { transition: none; } }
    `}</style>
      <div
        {...props}
        id={ctx.id}
        ref={ctx.content}
        role="menu"
        popover="auto"
        data-goose-menu=""
        data-side={side}
        className={cn(
          "z-50 min-w-32 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
          className,
        )}
        style={
          {
            ...style,
            "--goose-anchor": ctx.anchor,
            "--goose-origin": motion(side, align).origin,
            "--goose-from": motion(side, align).from,
            "--goose-side": area(side, align),
            ...(align === "center"
              ? {}
              : side === "top" || side === "bottom"
                ? { justifySelf: align }
                : { alignSelf: align }),
            marginBlock:
              side === "top" || side === "bottom"
                ? `${sideOffset / 16}rem`
                : undefined,
            marginInline:
              side === "left" || side === "right"
                ? `${sideOffset / 16}rem`
                : undefined,
          } as unknown as React.CSSProperties
        }
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented) return
          if (event.key === "Escape") {
            event.preventDefault()
            ctx.close(true)
            return
          }
          if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key))
            return
          const items = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(
              '[role^="menuitem"]:not([aria-disabled="true"])',
            ),
          )
          if (!items.length) return
          event.preventDefault()
          const index = items.indexOf(document.activeElement as HTMLElement)
          const next =
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? items.length - 1
                : event.key === "ArrowDown"
                  ? (index + 1) % items.length
                  : (index <= 0 ? items.length : index) - 1
          items[next]?.focus()
        }}
      />
    </>
  )
}
function DropdownMenuItem({
  className,
  onClick,
  onSelect,
  disabled,
  ...props
}: Omit<React.ComponentProps<"button">, "onSelect"> & {
  onSelect?: (event: React.MouseEvent<HTMLButtonElement>) => void
}) {
  const ctx = useMenu()
  return (
    <button
      {...props}
      type="button"
      role="menuitem"
      tabIndex={-1}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      className={cn(
        "flex w-full cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm outline-none focus:bg-accent focus:text-accent-foreground hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) onSelect?.(event)
        if (!event.defaultPrevented) ctx.close(true)
      }}
    />
  )
}
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
}

// ---- inlined from registry/gooseui/ui/mega-menu.client.tsx ----
/** Closes the menu's <details> on Escape, outside click, focus leaving and link click. */
export function MegaMenuDismiss({ rootId }: { rootId: string }) {
  useEffect(() => {
    const root = document.getElementById(rootId)
    const details = root?.querySelector<HTMLDetailsElement>(":scope>details")
    if (!root || !details) return
    const close = (focus: boolean) => {
      if (!details.open) return
      details.open = false
      if (focus) details.querySelector("summary")?.focus()
    }
    const inside = (node: EventTarget | null) =>
      node instanceof Node && root.contains(node)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(inside(document.activeElement))
    }
    const onDown = (e: PointerEvent) => {
      if (!inside(e.target)) close(false)
    }
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("a")) close(false)
    }
    const onFocusOut = (e: FocusEvent) => {
      if (e.relatedTarget && !inside(e.relatedTarget)) close(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    root.addEventListener("click", onClick)
    root.addEventListener("focusout", onFocusOut)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
      root.removeEventListener("click", onClick)
      root.removeEventListener("focusout", onFocusOut)
    }
  }, [rootId])
  return null
}

// ---- inlined from registry/gooseui/ui/mega-menu.tsx ----
export type MegaMenuLink = {
  label: string
  href: string
  description?: string
  icon?: ReactNode
}

export type MegaMenuCategory = {
  id: string
  label: string
  description?: string
  icon?: ReactNode
  links: MegaMenuLink[]
  /** Extra content under the links, e.g. a "View all" link or a promo. */
  footer?: ReactNode
}

export type MegaMenuLinkRenderProps = {
  href: string
  className: string
  "data-mega-link": ""
  children: ReactNode
}

export type MegaMenuProps = Omit<ComponentProps<"div">, "children"> & {
  categories: MegaMenuCategory[]
  defaultOpen?: boolean
  /** "auto" switches to the accordion below `breakpoint`. */
  layout?: "auto" | "columns" | "accordion"
  breakpoint?: number
  /** Hover delays in ms (mouse and trackpad only). */
  openDelay?: number
  closeDelay?: number
  /** Delay before a hovered category replaces the current one, ms. */
  aimDelay?: number
  /** Which edge of the trigger the panel lines up with. */
  align?: "start" | "end"
  /** Custom trigger content. */
  trigger?: ReactNode
  labels?: { trigger?: string }
  panelClassName?: string
  /** Render links with your router's link component. */
  renderLink?: (link: MegaMenuLink, props: MegaMenuLinkRenderProps) => ReactNode
}

// Open state lives in <details>: click, Enter and tap work without JS.
// On mouse devices the panel also shows on :hover, delays come from transition-delay.
const css = `
.gm{--mm-delay:var(--mm-close)}
.gm>details>summary{list-style:none}
.gm>details>summary::-webkit-details-marker{display:none}
.gm-panel{position:absolute;top:100%;left:0;z-index:50;padding-top:.5rem;visibility:hidden;opacity:0;translate:0 -4px;
transition:opacity 150ms ease var(--mm-delay),translate 150ms ease var(--mm-delay),visibility 0s linear calc(var(--mm-delay) + 150ms)}
.gm[data-align=end]>.gm-panel{left:auto;right:0}
.gm:has(>details[open])>.gm-panel{--mm-delay:0ms;visibility:visible;opacity:1;translate:none;transition-delay:0ms}
.gm:has(>details[open]) .gm-chev-main{rotate:180deg}
.gm-cols{position:relative;display:grid;grid-template-columns:12rem 1fr;min-height:15rem}
.gm-sub{position:absolute;inset:0 0 0 12rem;overflow-y:auto;visibility:hidden;opacity:0;
transition:opacity 120ms ease var(--mm-aim),visibility 0s linear var(--mm-aim)}
.gm-cat:has(:checked)>.gm-sub{visibility:visible;opacity:1}
.gm-cat:has(:checked)>.gm-row{background:var(--accent);color:var(--accent-foreground)}
.gm-row:has(:focus-visible){box-shadow:0 0 0 2px var(--ring)}
.gm-acc details[open]>summary .gm-chev{rotate:180deg}
.gm-acc summary{list-style:none}
.gm-acc summary::-webkit-details-marker{display:none}
@media (hover:hover) and (pointer:fine){
.gm-cats:has(>.gm-cat:hover)>.gm-cat:not(:hover)>.gm-sub{visibility:hidden;opacity:0}
.gm-cats:has(>.gm-cat:hover)>.gm-cat:not(:hover)>.gm-row{background:none;color:inherit}
.gm-cat:hover>.gm-sub{visibility:visible;opacity:1;z-index:1}
.gm-cat:hover>.gm-row{background:var(--accent);color:var(--accent-foreground)}
}
@supports (anchor-name:--a){
.gm>details>summary{anchor-name:var(--mm-anchor)}
.gm>.gm-panel{position:fixed;position-anchor:var(--mm-anchor);top:anchor(bottom);left:anchor(left);right:auto;position-try-fallbacks:flip-inline,--gm-fit}
@position-try --gm-fit{top:anchor(bottom);left:1rem;right:auto}
.gm[data-align=end]>.gm-panel{left:auto;right:anchor(right)}
}
@media (prefers-reduced-motion:reduce){.gm-panel,.gm-sub,.gm-chev,.gm-chev-main{translate:none;transition-duration:0s}}
`

// Rules that depend on the layout: hover opening only makes sense with columns
const columnsRules = (s: string) =>
  `${s} .gm-acc{display:none}
@media (hover:hover) and (pointer:fine){${s}:hover>.gm-panel{--mm-delay:var(--mm-open);visibility:visible;opacity:1;translate:none}}`
const accordionRules = (s: string) => `${s} .gm-cols{display:none}`

const staticCss = `${css}
${columnsRules(".gm[data-layout=columns]")}
${accordionRules(".gm[data-layout=accordion]")}`

const breakpointCss = (bp: number) => {
  const s = `.gm[data-layout=auto][data-bp="${bp}"]`
  return `@media (min-width:${bp}px){${columnsRules(s)}}
@media (max-width:${bp - 0.02}px){${accordionRules(s)}}`
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function ChevronRight({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

const linkClass =
  "group flex cursor-pointer items-start gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent focus-visible:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring"

const rowClass =
  "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-foreground transition-colors outline-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring"

const cardClass =
  "overflow-hidden rounded-xl border bg-background text-foreground shadow-lg"

export function MegaMenu({
  categories,
  defaultOpen = false,
  layout = "auto",
  breakpoint = 768,
  openDelay = 120,
  closeDelay = 280,
  aimDelay = 100,
  align = "start",
  trigger,
  labels,
  className,
  panelClassName,
  renderLink,
  style,
  ...props
}: MegaMenuProps) {
  const baseId = useId()
  const rootId = `${baseId}-root`
  const panelId = `${baseId}-panel`
  const anchor = `--mm${baseId.replace(/[^a-zA-Z0-9_-]/g, "")}`

  const renderLinks = (category: MegaMenuCategory, twoColumns: boolean) => (
    <ul className={cn("grid gap-0.5", twoColumns && "sm:grid-cols-2")}>
      {category.links.map((link) => {
        const children = (
          <>
            {link.icon && (
              <span
                aria-hidden
                className="mt-0.5 text-muted-foreground [&_svg]:size-4"
              >
                {link.icon}
              </span>
            )}
            <span className="min-w-0">
              <span className="block font-medium text-foreground">
                {link.label}
              </span>
              {link.description && (
                <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                  {link.description}
                </span>
              )}
            </span>
          </>
        )
        const linkProps: MegaMenuLinkRenderProps = {
          href: link.href,
          className: linkClass,
          "data-mega-link": "",
          children,
        }
        return (
          <li key={link.href + link.label}>
            {renderLink ? renderLink(link, linkProps) : <a {...linkProps} />}
          </li>
        )
      })}
    </ul>
  )

  const icon = (category: MegaMenuCategory) =>
    category.icon && (
      <span aria-hidden className="text-muted-foreground [&_svg]:size-4">
        {category.icon}
      </span>
    )

  return (
    <div
      id={rootId}
      data-layout={layout}
      data-bp={breakpoint}
      data-align={align}
      className={cn("gm relative inline-block", className)}
      style={
        {
          "--mm-open": `${openDelay}ms`,
          "--mm-close": `${closeDelay}ms`,
          "--mm-aim": `${aimDelay}ms`,
          "--mm-anchor": anchor,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <style href="gooseui-mega-menu" precedence="default">
        {staticCss}
      </style>
      {layout === "auto" && (
        <style href={`gooseui-mega-menu-${breakpoint}`} precedence="default">
          {breakpointCss(breakpoint)}
        </style>
      )}
      <details open={defaultOpen}>
        <summary
          aria-controls={panelId}
          className={cn(
            "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent",
            "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [details[open]>&]:bg-accent",
          )}
        >
          {trigger ?? labels?.trigger ?? "Menu"}
          <ChevronDown className="gm-chev-main size-4 text-muted-foreground transition-[rotate] duration-200" />
        </summary>
      </details>

      <div id={panelId} className={cn("gm-panel", panelClassName)}>
        <div
          className={cn("gm-cols w-[min(40rem,calc(100vw-2rem))]", cardClass)}
        >
          <ul className="gm-cats space-y-0.5 border-r bg-muted/40 p-1.5">
            {categories.map((category, index) => (
              <li key={category.id} className="gm-cat">
                <label className={cn("gm-row", rowClass)}>
                  <input
                    type="radio"
                    name={`${baseId}-cat`}
                    value={category.id}
                    defaultChecked={index === 0}
                    aria-controls={`${baseId}-sub-${category.id}`}
                    className="sr-only"
                  />
                  {icon(category)}
                  <span className="flex-1 truncate">{category.label}</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </label>
                <section
                  id={`${baseId}-sub-${category.id}`}
                  aria-label={category.label}
                  className="gm-sub p-3"
                >
                  {category.description && (
                    <p className="mb-2 px-3 text-xs text-muted-foreground">
                      {category.description}
                    </p>
                  )}
                  {renderLinks(category, true)}
                  {category.footer && (
                    <div className="mt-2 border-t px-3 pt-3">
                      {category.footer}
                    </div>
                  )}
                </section>
              </li>
            ))}
          </ul>
        </div>

        <ul
          className={cn(
            "gm-acc w-[min(22rem,calc(100vw-2rem))] space-y-0.5 p-1.5",
            cardClass,
          )}
        >
          {categories.map((category) => (
            <li key={category.id}>
              <details name={`${baseId}-acc`}>
                <summary className={rowClass}>
                  {icon(category)}
                  <span className="flex-1">{category.label}</span>
                  <ChevronDown className="gm-chev size-4 text-muted-foreground transition-[rotate] duration-200" />
                </summary>
                <div className="py-1 pl-4">
                  {renderLinks(category, false)}
                  {category.footer && (
                    <div className="mt-1 px-3 pb-1">{category.footer}</div>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ul>
      </div>
      <MegaMenuDismiss rootId={rootId} />
    </div>
  )
}

// ---- inlined from components/ui/dialog.tsx ----

// ---- inlined from registry/gooseui/ui/sheet.tsx ----
const Sheet = Dialog
const SheetTrigger = DialogTrigger
const SheetClose = DialogClose
function SheetContent({
  className,
  side = "right",
  children,
  ...props
}: React.ComponentProps<typeof DialogContent> & {
  side?: "top" | "right" | "bottom" | "left"
}) {
  return (
    <>
      <style href="goose-sheet" precedence="default">{`
      dialog[data-goose-dialog][data-goose-sheet] { scale: 1; translate: var(--sheet-offset); transition: translate 300ms ease-in-out, opacity 300ms, display 300ms allow-discrete, overlay 300ms allow-discrete; }
      dialog[data-goose-dialog][data-goose-sheet][open] { display: flex; translate: 0 0; }
      dialog[data-goose-sheet][data-side="right"] { --sheet-offset: 100% 0; }
      dialog[data-goose-sheet][data-side="left"] { --sheet-offset: -100% 0; }
      dialog[data-goose-sheet][data-side="top"] { --sheet-offset: 0 -100%; }
      dialog[data-goose-sheet][data-side="bottom"] { --sheet-offset: 0 100%; }
      @starting-style { dialog[data-goose-dialog][data-goose-sheet][open] { scale: 1; translate: var(--sheet-offset); } }
      @media (prefers-reduced-motion: reduce) { dialog[data-goose-sheet] { transition: none; } }
    `}</style>
      <DialogContent
        data-goose-sheet=""
        data-side={side}
        className={cn(
          "m-0 flex max-h-none max-w-none flex-col gap-4 rounded-none p-0 sm:max-w-none",
          side === "right" &&
            "inset-y-0 right-0 left-auto h-full w-3/4 border-l sm:max-w-sm",
          side === "left" &&
            "inset-y-0 right-auto left-0 h-full w-3/4 border-r sm:max-w-sm",
          side === "top" &&
            "inset-x-0 top-0 bottom-auto h-auto w-full border-b",
          side === "bottom" &&
            "inset-x-0 top-auto bottom-0 h-auto w-full border-t",
          className,
        )}
        {...props}
      >
        {children}
      </DialogContent>
    </>
  )
}
function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-4", className)}
      {...props}
    />
  )
}
function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}
const SheetTitle = DialogTitle
const SheetDescription = DialogDescription
export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderMagazineArticle {
  slug: string
  title: string
}

export interface HeaderMagazineCategory {
  slug: string
  name: string
  articles?: HeaderMagazineArticle[]
}

export interface HeaderMagazineLink {
  label: string
  href: string
}

export interface HeaderMagazineLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  role?: string
  tabIndex?: number
}

export interface HeaderMagazineLabels {
  home: string
  categories: string
  formats: string
  more: string
  subscribe: string
  toggleTheme: string
  search: string
  closeSearch: string
  searchPlaceholder: string
  searchHint: string
  openMenu: string
  closeMenu: string
  menuTitle: string
  goToSection: string
}

export interface HeaderMagazineProps {
  /** Brand name shown as `first ■ second`. */
  brand?: [string, string]
  categories?: HeaderMagazineCategory[]
  /** Plain links in the desktop bar, between categories and formats. */
  featuredLinks?: HeaderMagazineLink[]
  formatLinks?: HeaderMagazineLink[]
  moreLinks?: HeaderMagazineLink[]
  labels?: Partial<HeaderMagazineLabels>
  /** Accent color for the brand mark and the subscribe button. */
  brandColor?: string
  onSubscribe?: () => void
  /** Render links with your router's link component. */
  renderLink?: (props: HeaderMagazineLinkProps) => React.ReactNode
}

const DEFAULT_LABELS: HeaderMagazineLabels = {
  home: "Home",
  categories: "Sections",
  formats: "Formats",
  more: "More",
  subscribe: "Subscribe",
  toggleTheme: "Toggle theme",
  search: "Search",
  closeSearch: "Close search",
  searchPlaceholder: "Search articles...",
  searchHint: "Start typing and suggestions will appear here.",
  openMenu: "Open menu",
  closeMenu: "Close menu",
  menuTitle: "Navigation menu",
  goToSection: "Go to section",
}

const DEFAULT_CATEGORIES: HeaderMagazineCategory[] = [
  {
    slug: "news",
    name: "News",
    articles: [
      {
        slug: "central-bank-rate",
        title: "Central bank holds the key rate: what it means for business",
      },
      { slug: "tax-reform-2026", title: "Tax reform 2026: the main changes" },
      {
        slug: "import-substitution",
        title: "Import substitution: results of the year and forecasts",
      },
      {
        slug: "labour-market",
        title: "Labour market: talent shortage in IT and industry",
      },
    ],
  },
  {
    slug: "business",
    name: "Business",
    articles: [
      {
        slug: "scaling-startup",
        title: "How to scale a startup without losing control",
      },
      {
        slug: "family-business",
        title: "Family business: handing over to the second generation",
      },
      { slug: "b2b-sales", title: "B2B sales: the deal cycle has halved" },
      {
        slug: "franchise-2026",
        title: "Franchises 2026: where investors are looking",
      },
    ],
  },
  {
    slug: "opinions",
    name: "Opinions",
    articles: [
      {
        slug: "ai-replacing-managers",
        title: "AI will replace middle managers, says a CEO",
      },
      {
        slug: "remote-work-end",
        title: "Remote work is over: why companies call people back",
      },
      {
        slug: "esg-trap",
        title: "The ESG trap: the illusion of sustainability",
      },
    ],
  },
  {
    slug: "management",
    name: "Management",
    articles: [
      { slug: "okr-vs-kpi", title: "OKR vs KPI: what to pick in 2026" },
      {
        slug: "flat-structure",
        title: "Flat structures: myth or working model",
      },
      {
        slug: "1on1-meetings",
        title: "1:1 meetings: turning routine into a growth tool",
      },
    ],
  },
  {
    slug: "marketing",
    name: "Marketing",
    articles: [
      { slug: "tiktok-b2b", title: "TikTok for B2B: company case studies" },
      {
        slug: "performance-marketing",
        title: "Performance marketing after Google Ads",
      },
      {
        slug: "brand-platform",
        title: "Brand platform: why it matters in the AI era",
      },
    ],
  },
  {
    slug: "finance",
    name: "Finance",
    articles: [
      {
        slug: "cfo-toolkit-2026",
        title: "CFO toolkit 2026: what belongs in the stack",
      },
      {
        slug: "cash-flow-crisis",
        title: "Cash flow in a crisis: 5 survival rules",
      },
      { slug: "ipo-russia", title: "IPO on the exchange: the window is open" },
    ],
  },
  {
    slug: "career",
    name: "Career and growth",
    articles: [
      { slug: "skills-2026", title: "Top 10 skills of 2026" },
      { slug: "career-pivot", title: "Changing career at 40+: real stories" },
      {
        slug: "soft-skills-ai",
        title: "Soft skills in the AI era: what becomes key",
      },
    ],
  },
  {
    slug: "investments",
    name: "Investments",
    articles: [
      {
        slug: "private-equity",
        title: "Private equity: who invests and where",
      },
      {
        slug: "venture-2026",
        title: "Venture market 2026: trends and segments",
      },
      {
        slug: "bonds-vs-stocks",
        title: "Bonds vs stocks: where to earn in 2026",
      },
    ],
  },
]

const DEFAULT_FEATURED: HeaderMagazineLink[] = [
  { label: "Special projects", href: "/special" },
  { label: "Video", href: "/video" },
]

const DEFAULT_FORMATS: HeaderMagazineLink[] = [
  { label: "News", href: "/news" },
  { label: "Longreads", href: "/longreads" },
  { label: "Interviews", href: "/interview" },
  { label: "Video", href: "/video" },
  { label: "Special projects", href: "/special" },
]

const DEFAULT_MORE: HeaderMagazineLink[] = [
  { label: "Useful materials", href: "/useful" },
  { label: "Tools", href: "/tools" },
  { label: "All sections", href: "/all-sections" },
]

const DEFAULT_BRAND_COLOR = "#00dd53"

const defaultRenderLink = ({ children, ...props }: HeaderMagazineLinkProps) => (
  <a {...props}>{children}</a>
)

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

export function HeaderMagazine({
  brand = ["Business", "Partner"],
  categories = DEFAULT_CATEGORIES,
  featuredLinks = DEFAULT_FEATURED,
  formatLinks = DEFAULT_FORMATS,
  moreLinks = DEFAULT_MORE,
  labels: labelsProp,
  brandColor = DEFAULT_BRAND_COLOR,
  onSubscribe,
  renderLink = defaultRenderLink,
}: HeaderMagazineProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const { resolvedTheme, setTheme } = useTheme()

  const toggleTheme = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark"
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> }
    }
    if (doc.startViewTransition) {
      doc.startViewTransition(() => setTheme(next))
    } else {
      setTheme(next)
    }
  }

  const brandMark = (small?: boolean) => (
    <span
      className={cn(
        "flex items-center gap-2 font-black uppercase tracking-[-0.02em] text-foreground",
        small ? "text-[1.125rem] leading-6" : "text-[1.25rem] leading-7",
      )}
    >
      {brand[0]}
      <span
        aria-hidden="true"
        className={cn(
          "inline-block rounded-[2px]",
          small ? "size-2.5" : "size-3",
        )}
        style={{ backgroundColor: brandColor }}
      />
      {brand[1]}
    </span>
  )

  const megaCategories = categories.map((cat) => ({
    id: cat.slug,
    label: cat.name,
    links: (cat.articles ?? []).slice(0, 4).map((article) => ({
      label: article.title,
      href: `/${cat.slug}/${article.slug}`,
    })),
    footer: renderLink({
      href: `/${cat.slug}`,
      className:
        "inline-flex cursor-pointer items-center gap-1 text-sm font-medium transition-colors hover:opacity-80",
      children: (
        <>
          {labels.goToSection}
          <ArrowRight className="size-3.5" />
        </>
      ),
    }),
  }))

  const barLink =
    "inline-flex h-9 w-max cursor-pointer items-center justify-center rounded-lg px-2.5 py-1.5 text-sm font-medium outline-none transition-colors hover:bg-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50"

  const iconButton =
    "cursor-pointer flex items-center justify-center p-2 rounded-full border border-foreground/15 text-foreground transition-colors duration-300 ease-in-out hover:border-[#00dd53]/40 hover:text-[#00dd53]/70"

  const subscribeStyle = { backgroundColor: brandColor }

  const simpleMenu = (title: string, links: HeaderMagazineLink[]) => (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn(barLink, "gap-1")}>
        {title}
        <ChevronDown aria-hidden="true" className="size-3" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56 p-1">
        {links.map((link) => (
          <React.Fragment key={link.label}>
            {renderLink({
              href: link.href,
              role: "menuitem",
              tabIndex: -1,
              className:
                "block cursor-pointer rounded-md p-3 text-[0.9375rem] leading-5 font-bold text-foreground outline-none transition-colors hover:bg-foreground/5 focus:bg-foreground/5",
              children: link.label,
            })}
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  const mobileTitle = (title: string, index: number) => (
    <p
      key={title}
      className={cn(
        "px-4 pb-2 text-[0.6875rem] leading-4 font-bold uppercase tracking-[0.05em] text-foreground/56",
        index === 0 ? "pt-4" : "pt-6",
      )}
    >
      {title}
    </p>
  )

  const mobileLink = (key: string, href: string, label: string) => (
    <SheetClose key={key} asChild>
      {renderLink({
        href,
        className:
          "flex items-center px-4 py-3 text-[1rem] leading-5 tracking-[-0.01em] text-foreground cursor-pointer hover:bg-foreground/5 hover:text-[#00dd53] transition-colors",
        children: label,
      })}
    </SheetClose>
  )

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-foreground/10 backdrop-blur-md bg-background/80">
        <div className="flex items-center justify-between px-4 py-3 md:px-8 lg:px-12 lg:py-4">
          {renderLink({
            href: "/",
            className: "flex items-center cursor-pointer",
            children: (
              <>
                <span className="sr-only">{labels.home}</span>
                {brandMark()}
              </>
            ),
          })}

          {/* Desktop nav */}
          <nav className="hidden min-[1240px]:flex flex-1 items-center justify-center gap-1">
            <MegaMenu
              categories={megaCategories}
              layout="columns"
              labels={{ trigger: labels.categories }}
              renderLink={(_link, props) =>
                renderLink({
                  href: props.href,
                  className: props.className,
                  children: props.children,
                })
              }
            />
            {featuredLinks.map((link) => (
              <React.Fragment key={link.label}>
                {renderLink({
                  href: link.href,
                  className: barLink,
                  children: link.label,
                })}
              </React.Fragment>
            ))}
            {simpleMenu(labels.formats, formatLinks)}
            {simpleMenu(labels.more, moreLinks)}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-4 md:gap-6">
            <button
              type="button"
              className={iconButton}
              aria-label={labels.toggleTheme}
              onClick={toggleTheme}
            >
              {resolvedTheme === "dark" ? (
                <Sun className="size-4" />
              ) : (
                <Moon className="size-4" />
              )}
            </button>

            <button
              type="button"
              className={iconButton}
              aria-label={labels.search}
              onClick={() => setSearchOpen(true)}
            >
              <Search className="size-4" />
            </button>

            <button
              type="button"
              className="hidden md:block px-4 py-3 lg:py-4 text-[0.6875rem] leading-4 tracking-[-0.01em] whitespace-nowrap font-bold text-black rounded-[0.375rem] transition-[filter] duration-300 hover:brightness-95 cursor-pointer"
              style={subscribeStyle}
              onClick={onSubscribe}
            >
              {labels.subscribe}
            </button>

            <button
              type="button"
              className="min-[1240px]:hidden cursor-pointer text-foreground transition-colors duration-300 ease-in-out hover:text-[#00dd53]/70"
              onClick={() => setMenuOpen(true)}
              aria-label={labels.openMenu}
              aria-expanded={menuOpen}
            >
              <MenuIcon className="size-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="min-[1240px]:hidden w-[85vw] max-w-sm gap-0"
        >
          <SheetTitle className="sr-only">{labels.menuTitle}</SheetTitle>

          <div className="flex items-center justify-between px-4 py-3 border-b border-foreground/10">
            <SheetClose asChild>
              {renderLink({
                href: "/",
                className: "flex items-center cursor-pointer",
                children: (
                  <>
                    <span className="sr-only">{labels.home}</span>
                    {brandMark(true)}
                  </>
                ),
              })}
            </SheetClose>
            <SheetClose asChild>
              <button
                type="button"
                className="cursor-pointer size-9 -mr-2 flex items-center justify-center rounded-full hover:bg-foreground/5 transition-colors"
                aria-label={labels.closeMenu}
              >
                <X className="size-6 text-foreground" />
              </button>
            </SheetClose>
          </div>

          <nav className="flex-1 overflow-y-auto py-2">
            {mobileTitle(labels.categories, 0)}
            {categories.map((cat) =>
              mobileLink(cat.slug, `/${cat.slug}`, cat.name),
            )}
            {mobileTitle(labels.formats, 1)}
            {formatLinks.map((link) =>
              mobileLink(link.label, link.href, link.label),
            )}
            {mobileTitle(labels.more, 2)}
            {moreLinks.map((link) =>
              mobileLink(link.label, link.href, link.label),
            )}
          </nav>

          <div className="p-4 border-t border-foreground/10">
            <button
              type="button"
              className="cursor-pointer w-full rounded-[0.375rem] px-4 py-4 text-[0.75rem] leading-4 tracking-[-0.01em] uppercase font-bold text-black"
              style={subscribeStyle}
              onClick={onSubscribe}
            >
              {labels.subscribe}
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Search overlay (stub) */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent
          showCloseButton={false}
          className="max-w-2xl p-6 sm:max-w-2xl"
        >
          <DialogTitle className="sr-only">{labels.search}</DialogTitle>
          <div className="flex items-center gap-3 border-b border-foreground/10 pb-4">
            <Search className="size-5 text-foreground/56" />
            <input
              type="search"
              placeholder={labels.searchPlaceholder}
              className="flex-1 bg-transparent text-[1rem] leading-6 text-foreground placeholder:text-foreground/40 outline-none"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="cursor-pointer size-8 flex items-center justify-center rounded-full hover:bg-foreground/5 transition-colors"
              aria-label={labels.closeSearch}
            >
              <X className="size-4 text-foreground" />
            </button>
          </div>
          <p className="text-[0.875rem] leading-5 text-foreground/56">
            {labels.searchHint}
          </p>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default HeaderMagazine
