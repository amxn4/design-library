"use client"

import { useTheme } from "next-themes"
import * as React from "react"
import { type MouseEvent } from "react"
import { cn } from "@/lib/utils"
import { flushSync } from "react-dom"
import { cva, type VariantProps } from "class-variance-authority"

// ---- inlined from registry/gooseui/lib/theme-view-transition.ts ----
export type ThemeTransitionVariant =
  | "fade"
  | "scale"
  | "slide"
  | "circle"
  | "wipe"
  | "blur"
  | "diamond"

export type ThemeTransitionOptions = {
  variant?: ThemeTransitionVariant
  /** Transition duration in ms. */
  duration?: number
  /** CSS easing function. */
  easing?: string
}

/** Viewport point the circle and diamond grow from. */
export type ThemeTransitionOrigin = { x: number; y: number }

const STYLE_ATTR = "data-gooseui-theme-transition"

function buildCss(
  variant: ThemeTransitionVariant,
  duration: number,
  easing: string,
  origin: ThemeTransitionOrigin,
) {
  const timing = `${duration}ms ${easing} both`
  const base = `::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal;}`

  switch (variant) {
    case "fade":
      return `::view-transition-old(root),::view-transition-new(root){animation-duration:${duration}ms;animation-timing-function:${easing};}`
    case "scale":
      return `${base}
@keyframes gooseui-tt-scale{from{opacity:0;transform:scale(1.06)}to{opacity:1;transform:scale(1)}}
::view-transition-new(root){animation:gooseui-tt-scale ${timing};}`
    case "slide":
      return `${base}
@keyframes gooseui-tt-slide{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
::view-transition-new(root){animation:gooseui-tt-slide ${timing};}`
    case "wipe":
      return `${base}
@keyframes gooseui-tt-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
::view-transition-new(root){animation:gooseui-tt-wipe ${timing};}`
    case "blur":
      return `${base}
@keyframes gooseui-tt-blur{from{opacity:1;filter:blur(0)}to{opacity:0;filter:blur(24px)}}
::view-transition-old(root){z-index:1;animation:gooseui-tt-blur ${timing};}
::view-transition-new(root){z-index:0;}`
    case "circle": {
      const { x, y } = origin
      const r = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      )
      return `${base}
@keyframes gooseui-tt-circle{from{clip-path:circle(0px at ${x}px ${y}px)}to{clip-path:circle(${Math.ceil(r)}px at ${x}px ${y}px)}}
::view-transition-new(root){animation:gooseui-tt-circle ${timing};}`
    }
    case "diamond": {
      const { x, y } = origin
      // The diamond must reach the farthest corner: |dx| + |dy| <= r
      const r = Math.ceil(
        Math.max(x, window.innerWidth - x) +
          Math.max(y, window.innerHeight - y),
      )
      return `${base}
@keyframes gooseui-tt-diamond{from{clip-path:polygon(${x}px ${y}px,${x}px ${y}px,${x}px ${y}px,${x}px ${y}px)}to{clip-path:polygon(${x}px ${y - r}px,${x + r}px ${y}px,${x}px ${y + r}px,${x - r}px ${y}px)}}
::view-transition-new(root){animation:gooseui-tt-diamond ${timing};}`
    }
  }
}

function canAnimate() {
  return (
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

/**
 * Runs `apply` (the function that actually changes the theme) inside a View
 * Transition. Without the API, or with `prefers-reduced-motion: reduce`, it
 * just calls `apply` right away.
 */
export function startThemeTransition(
  apply: () => void,
  {
    variant = "circle",
    duration = 500,
    easing = "ease-in-out",
    origin,
  }: ThemeTransitionOptions & { origin?: ThemeTransitionOrigin } = {},
) {
  if (!canAnimate()) {
    apply()
    return
  }
  const point = origin ?? {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  }
  const style = document.createElement("style")
  style.setAttribute(STYLE_ATTR, "")
  style.textContent = buildCss(variant, duration, easing, point)
  document.head.appendChild(style)

  const transition = document.startViewTransition(() => {
    // Commit the theme change synchronously so the new snapshot sees it
    flushSync(apply)
  })
  // A skipped transition rejects these promises; the theme is applied anyway
  transition.ready.catch(() => {})
  transition.finished.finally(() => style.remove()).catch(() => {})
}

/** Click point, or the element center for keyboard activation. */
export function getTransitionOrigin(
  event: MouseEvent<HTMLElement>,
): ThemeTransitionOrigin {
  if (event.detail > 0) return { x: event.clientX, y: event.clientY }
  const rect = event.currentTarget.getBoundingClientRect()
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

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

// ---- inlined from registry/gooseui/ui/theme-toggle.tsx ----
const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const

interface IconState {
  className?: string
  animate: boolean
  visible: boolean
  pending: boolean
  rotate: string
}

function Sun({ className, animate, visible, pending, rotate }: IconState) {
  return (
    <svg
      className={cn("gooseui-theme-toggle-icon", className)}
      data-icon="sun"
      data-animate={animate}
      data-visible={visible}
      data-pending={pending || undefined}
      style={{ "--gooseui-tt-rotate": rotate } as React.CSSProperties}
      {...iconProps}
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

function Moon({ className, animate, visible, pending, rotate }: IconState) {
  return (
    <svg
      className={cn("gooseui-theme-toggle-icon", className)}
      data-icon="moon"
      data-animate={animate}
      data-visible={visible}
      data-pending={pending || undefined}
      style={{ "--gooseui-tt-rotate": rotate } as React.CSSProperties}
      {...iconProps}
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

// Keyframes вместо transition: next-themes (disableTransitionOnChange)
// вставляет `* { transition: none !important }`, animation он не глушит.
// Анимируем свойства rotate/scale (Tailwind v4), чтобы конечный кадр
// совпадал со статичными классами.
const styles = `
@keyframes gooseui-theme-toggle-in {
  from { rotate: var(--gooseui-tt-rotate); scale: 0; opacity: 0; }
  to { rotate: 0deg; scale: 1; opacity: 1; }
}
@keyframes gooseui-theme-toggle-out {
  from { rotate: 0deg; scale: 1; opacity: 1; }
  to { rotate: var(--gooseui-tt-rotate); scale: 0; opacity: 0; }
}
.gooseui-theme-toggle-icon[data-animate="true"][data-visible="true"] {
  animation: gooseui-theme-toggle-in 300ms ease both;
}
.gooseui-theme-toggle-icon[data-animate="true"][data-visible="false"] {
  animation: gooseui-theme-toggle-out 300ms ease both;
}
/* theme не передан (до монтирования): иконка следует классу .dark на предке */
.gooseui-theme-toggle-icon[data-pending][data-icon="moon"] { display: none; }
.dark .gooseui-theme-toggle-icon[data-pending][data-icon="moon"] { display: block; }
.dark .gooseui-theme-toggle-icon[data-pending][data-icon="sun"] { display: none; }
@media (prefers-reduced-motion: reduce) {
  .gooseui-theme-toggle-icon { animation: none !important; }
}
`

type Theme = "light" | "dark"
type ThemeToggleTransition = "none" | ThemeTransitionVariant
interface ThemeToggleProps
  extends Omit<React.ComponentProps<typeof Button>, "onChange" | "size"> {
  /** Можно не передавать до монтирования: иконка берётся из класса .dark. */
  theme?: Theme
  onThemeChange: (theme: Theme) => void
  size?: number
  /**
   * Как сменяется тема. "none" переключает мгновенно; остальные значения
   * идут через View Transitions API, а без него (или при
   * prefers-reduced-motion) тема меняется сразу.
   */
  transition?: ThemeToggleTransition
  /** Длительность перехода в мс (если transition не "none"). */
  duration?: number
  /** CSS-функция плавности перехода (если transition не "none"). */
  easing?: string
}

function ThemeToggle({
  theme,
  onThemeChange,
  size = 24,
  transition = "none",
  duration,
  easing,
  className,
  onClick,
  ...props
}: ThemeToggleProps) {
  const pending = theme === undefined
  const dark = theme === "dark"
  // Анимация только после клика пользователя: первый рендер и
  // переход undefined -> реальная тема остаются статичными.
  const [animate, setAnimate] = React.useState(false)
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn("cursor-pointer text-muted-foreground", className)}
      aria-label={
        pending
          ? "Toggle theme"
          : dark
            ? "Switch to light mode"
            : "Switch to dark mode"
      }
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        setAnimate(true)
        const isDark = pending
          ? document.documentElement.classList.contains("dark")
          : dark
        const next: Theme = isDark ? "light" : "dark"
        if (transition === "none") {
          onThemeChange(next)
          return
        }
        startThemeTransition(() => onThemeChange(next), {
          variant: transition,
          duration,
          easing,
          origin: getTransitionOrigin(event),
        })
      }}
      {...props}
    >
      <style href="gooseui-theme-toggle" precedence="default">
        {styles}
      </style>
      <span
        className="relative block shrink-0"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <Sun
          animate={animate}
          visible={!dark}
          pending={pending}
          rotate="90deg"
          className={cn(
            "absolute inset-0 size-full",
            !pending &&
              (dark
                ? "rotate-90 scale-0 opacity-0"
                : "rotate-0 scale-100 opacity-100"),
          )}
        />
        <Moon
          animate={animate}
          visible={dark}
          pending={pending}
          rotate="-90deg"
          className={cn(
            "absolute inset-0 size-full",
            !pending &&
              (dark
                ? "rotate-0 scale-100 opacity-100"
                : "-rotate-90 scale-0 opacity-0"),
          )}
        />
      </span>
    </Button>
  )
}

export { ThemeToggle, type ThemeToggleProps, type ThemeToggleTransition }

const colors = [
  { name: "zinc", class: "bg-zinc-500" },
  { name: "red", class: "bg-red-500" },
  { name: "orange", class: "bg-orange-500" },
  { name: "green", class: "bg-green-500" },
  { name: "blue", class: "bg-blue-500" },
  { name: "violet", class: "bg-violet-500" },
  { name: "pink", class: "bg-pink-500" },
]

const DEFAULT_COLOR = "green"

// The active color is read by CSS from data-theme-color on <html>, so the
// right swatch is marked on the very first paint, before hydration.
const activeSelectors = (suffix: string) =>
  colors
    .map((c) => {
      const root =
        c.name === DEFAULT_COLOR
          ? `:root:is([data-theme-color="${c.name}"], :not([data-theme-color]))`
          : `:root[data-theme-color="${c.name}"]`
      return `${root} .gooseui-tc [data-color="${c.name}"]${suffix}`
    })
    .join(",\n")

const css = `
.gooseui-tc-check {
  display: none;
}
${activeSelectors(" .gooseui-tc-check")} {
  display: block;
}
${activeSelectors(".gooseui-tc-ring")} {
  box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--ring);
}
.gooseui-tc-pop {
  transition: opacity 0.2s ease-out, transform 0.2s ease-out;
}
@starting-style {
  .gooseui-tc-pop {
    opacity: 0;
    transform: translateY(0.5rem);
  }
}
.gooseui-tc-toolbar {
  transition: width 0.25s
    linear(0, 0.3 10%, 0.7 25%, 0.95 40%, 1.03 55%, 1.01 75%, 1);
}
.gooseui-tc-wiggle:hover .gooseui-tc-brush {
  transform-origin: top center;
  animation: gooseui-tc-wiggle 0.6s ease-in-out;
}
@keyframes gooseui-tc-wiggle {
  25% { rotate: -10deg; }
  75% { rotate: 10deg; }
}
@media (prefers-reduced-motion: reduce) {
  .gooseui-tc-pop,
  .gooseui-tc-toolbar {
    transition: none;
  }
  .gooseui-tc-wiggle:hover .gooseui-tc-brush {
    animation: none;
  }
}
`

function Styles() {
  return (
    <style href="gooseui-theme-customizer" precedence="default">
      {css}
    </style>
  )
}

// ============================================================================
// Icons
// ============================================================================

type IconProps = { className?: string }

function Icon({
  className,
  children,
  strokeWidth = 2,
}: IconProps & { children: React.ReactNode; strokeWidth?: number }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function SunIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </Icon>
  )
}

function MoonIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </Icon>
  )
}

function MonitorIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <rect width="20" height="14" x="2" y="3" rx="2" />
      <path d="M8 21h8m-4-4v4" />
    </Icon>
  )
}

function CheckIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="M20 6 9 17l-5-5" />
    </Icon>
  )
}

function ArrowLeftIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m12 19-7-7 7-7M19 12H5" />
    </Icon>
  )
}

function PaintbrushIcon({ className }: IconProps) {
  return (
    <Icon className={className}>
      <path d="m14.622 17.897-10.68-2.913M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z" />
      <path d="M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15" />
    </Icon>
  )
}

function BrushCleaningIcon({ className }: IconProps) {
  return (
    // The brush is a dense shape and looks heavier than the sun of
    // ThemeToggle next to it at the same stroke, so its lines are thinner
    <Icon className={cn("gooseui-tc-brush", className)} strokeWidth={1.75}>
      <path d="m16 22-1-4" />
      <path d="M19 13.99a1 1 0 0 0 1-1V12a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v.99a1 1 0 0 0 1 1" />
      <path d="M5 14h14l1.973 6.767A1 1 0 0 1 20 22H4a1 1 0 0 1-.973-1.233z" />
      <path d="m8 22 1-4" />
    </Icon>
  )
}

// ============================================================================
// State
// ============================================================================

const subscribeNoop = () => () => {}

function useMounted() {
  return React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  )
}

function useThemeColor() {
  const [activeColor, setActiveColor] = React.useState(DEFAULT_COLOR)

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem("theme-color")
      if (!saved) return
      setActiveColor(saved)
      // Apply the saved color if the app has no inline script for it
      if (!document.documentElement.hasAttribute("data-theme-color")) {
        document.documentElement.setAttribute("data-theme-color", saved)
      }
    } catch {
      // Storage unavailable
    }
  }, [])

  const setColor = (colorName: string) => {
    setActiveColor(colorName)
    document.documentElement.setAttribute("data-theme-color", colorName)
    try {
      localStorage.setItem("theme-color", colorName)
    } catch {
      // Storage unavailable
    }
  }

  return { activeColor, setColor }
}

// Closes a popup on a pointer down outside the container or on Escape
function useDismiss(
  open: boolean,
  ref: React.RefObject<HTMLElement | null>,
  close: () => void,
) {
  const closeRef = React.useRef(close)
  closeRef.current = close

  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) closeRef.current()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRef.current()
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open, ref])
}

// ============================================================================
// Shared parts
// ============================================================================

// Icon size in px for the Tailwind size-* class passed via iconClassName.
const ICON_SIZES: Record<string, number> = { "size-4": 16, "size-5": 20 }

function ThemeToggleButton({
  className,
  iconClassName = "size-5",
}: {
  className?: string
  iconClassName?: string
}) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()
  return (
    <ThemeToggle
      theme={
        mounted ? (resolvedTheme === "dark" ? "dark" : "light") : undefined
      }
      onThemeChange={setTheme}
      size={ICON_SIZES[iconClassName] ?? 20}
      className={cn("p-0 hover:text-foreground", className)}
    />
  )
}

function ColorSwatch({
  color,
  activeColor,
  onSelect,
  ring,
  check = true,
  className,
  checkClassName = "size-4",
}: {
  color: (typeof colors)[number]
  activeColor: string
  onSelect: (name: string) => void
  ring?: boolean
  check?: boolean
  className?: string
  checkClassName?: string
}) {
  return (
    <button
      type="button"
      data-color={color.name}
      aria-label={color.name}
      aria-pressed={activeColor === color.name}
      onClick={() => onSelect(color.name)}
      className={cn(
        "relative cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        ring && "gooseui-tc-ring",
        color.class,
        className,
      )}
    >
      {check && (
        <CheckIcon
          className={cn(
            "gooseui-tc-check absolute inset-0 m-auto text-white",
            checkClassName,
          )}
        />
      )}
    </button>
  )
}

type VariantProps = {
  className?: string
  /** Render in place instead of fixed to the viewport */
  inline?: boolean
}

// Variant 1: Floating Pill with Popup
export function ThemeCustomizerPill({ className, inline }: VariantProps) {
  const { activeColor, setColor } = useThemeColor()
  const [showColors, setShowColors] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const popupId = React.useId()

  useDismiss(showColors, containerRef, () => setShowColors(false))

  // Static positioning passed through className also means inline mode
  const isInline = inline || className?.includes("static")

  return (
    <div
      ref={containerRef}
      className={cn("gooseui-tc", isInline && "relative inline-block")}
    >
      <Styles />
      <nav
        className={cn(
          "z-50 flex items-center gap-1 rounded-full border bg-background/70 p-1 shadow-lg backdrop-blur-xl",
          !isInline && "fixed bottom-5 left-1/2 -translate-x-1/2",
          className,
        )}
      >
        <ThemeToggleButton className="size-9 rounded-full" />
        <button
          type="button"
          aria-label="Choose color"
          aria-expanded={showColors}
          aria-controls={popupId}
          className="gooseui-tc-wiggle flex size-9 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => setShowColors(!showColors)}
        >
          <BrushCleaningIcon className="size-5" />
        </button>
      </nav>

      {showColors && (
        <div
          id={popupId}
          className={cn(
            "gooseui-tc-pop z-50 flex justify-center gap-1.5 rounded-xl border bg-background/70 p-2 shadow-lg backdrop-blur-xl",
            isInline
              ? "absolute bottom-full left-0 mb-2 sm:right-0 sm:left-auto"
              : "fixed bottom-20 left-1/2 -translate-x-1/2 gap-2 rounded-full px-3 py-2",
          )}
        >
          {colors.map((c) => (
            <ColorSwatch
              key={c.name}
              color={c}
              activeColor={activeColor}
              onSelect={setColor}
              className={cn(
                "transition-transform hover:scale-110",
                isInline ? "size-6" : "size-7",
              )}
              checkClassName={isInline ? "size-3" : "size-4"}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Variant 2: Inline Bar with All Options
const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
]

export function ThemeCustomizerBar({ className }: VariantProps) {
  const { theme, setTheme } = useTheme()
  const mounted = useMounted()
  const { activeColor, setColor } = useThemeColor()

  return (
    <div
      className={cn(
        "gooseui-tc flex items-center gap-4 rounded-full border bg-background/70 px-4 py-2 shadow-lg backdrop-blur-xl",
        className,
      )}
    >
      <Styles />
      <div className="flex gap-1">
        {THEME_OPTIONS.map(({ value, label, icon: OptionIcon }) => {
          const active = mounted && theme === value
          return (
            <button
              key={value}
              type="button"
              aria-label={label}
              aria-pressed={active}
              onClick={() => setTheme(value)}
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "bg-primary text-white" : "hover:bg-accent",
              )}
            >
              <OptionIcon className="size-4" />
            </button>
          )
        })}
      </div>

      <div className="h-6 w-px bg-border" />

      <div className="flex gap-1.5">
        {colors.map((c) => (
          <ColorSwatch
            key={c.name}
            color={c}
            activeColor={activeColor}
            onSelect={setColor}
            ring
            check={false}
            className="size-6 transition-transform hover:scale-110"
          />
        ))}
      </div>
    </div>
  )
}

// Variant 3: Vertical Sidebar
export function ThemeCustomizerSidebar({ className, inline }: VariantProps) {
  const { activeColor, setColor } = useThemeColor()

  return (
    <div
      className={cn(
        "gooseui-tc z-50 flex flex-col items-center gap-2 rounded-2xl border bg-background/70 p-2 shadow-lg backdrop-blur-xl",
        inline ? "inline-flex" : "fixed top-1/2 right-4 -translate-y-1/2",
        className,
      )}
    >
      <Styles />
      <ThemeToggleButton
        className="size-8 rounded-full"
        iconClassName="size-4"
      />

      <div className="mx-auto h-px w-6 bg-border" />

      {colors.map((c) => (
        <ColorSwatch
          key={c.name}
          color={c}
          activeColor={activeColor}
          onSelect={setColor}
          className="size-8 transition-transform hover:scale-110"
        />
      ))}
    </div>
  )
}

// Variant 4: Bottom Dock (macOS style)
export function ThemeCustomizerDock({ className, inline }: VariantProps) {
  const { activeColor, setColor } = useThemeColor()

  return (
    <div
      className={cn(
        "gooseui-tc z-50 flex items-center gap-1 rounded-2xl border bg-background/80 p-1.5 shadow-2xl backdrop-blur-xl",
        inline ? "inline-flex" : "fixed bottom-4 left-1/2 -translate-x-1/2",
        className,
      )}
    >
      <Styles />
      <ThemeToggleButton className="size-10 rounded-xl bg-muted/50 transition-all hover:-translate-y-1" />

      <div className="mx-1 h-10 w-px bg-border" />

      {colors.map((c) => (
        <ColorSwatch
          key={c.name}
          color={c}
          activeColor={activeColor}
          onSelect={setColor}
          ring
          className="size-10 rounded-xl transition-all hover:-translate-y-1"
          checkClassName="size-5 drop-shadow-md dark:text-black"
        />
      ))}
    </div>
  )
}

// Variant 5: Minimal Corner
export function ThemeCustomizerCorner({ className, inline }: VariantProps) {
  const { activeColor, setColor } = useThemeColor()
  const [expanded, setExpanded] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const panelId = React.useId()

  useDismiss(expanded, containerRef, () => setExpanded(false))

  return (
    <div
      ref={containerRef}
      className={cn(
        "gooseui-tc z-50 flex flex-col-reverse items-end gap-2",
        inline ? "inline-flex" : "fixed right-4 bottom-4",
        className,
      )}
    >
      <Styles />
      <button
        type="button"
        aria-label="Theme settings"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded(!expanded)}
        className="flex size-12 cursor-pointer items-center justify-center rounded-full border bg-background shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <PaintbrushIcon
          className={cn("size-5 transition-transform", expanded && "rotate-45")}
        />
      </button>

      {expanded && (
        <div
          id={panelId}
          className="gooseui-tc-pop flex flex-col items-center gap-2 rounded-2xl border bg-background/90 p-2 shadow-lg backdrop-blur-xl"
        >
          <ThemeToggleButton className="size-10 rounded-xl" />

          <div className="h-px w-full bg-border" />

          {colors.map((c) => (
            <ColorSwatch
              key={c.name}
              color={c}
              activeColor={activeColor}
              onSelect={setColor}
              className="size-10 rounded-xl transition-transform hover:scale-105"
              checkClassName="size-5"
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Variant 6: Expanding Toolbar
function ToolbarButton({
  children,
  onClick,
  ariaLabel,
  className,
  expanded,
  iconTrigger,
}: {
  children: React.ReactNode
  onClick?: () => void
  ariaLabel?: string
  className?: string
  expanded?: boolean
  /** Mark the button as a trigger for animated icons inside it (hover / focus) */
  iconTrigger?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      aria-expanded={expanded}
      data-icon-trigger={iconTrigger ? "" : undefined}
      className={cn(
        "relative flex size-9 shrink-0 cursor-pointer select-none appearance-none items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]",
        className,
      )}
    >
      {children}
    </button>
  )
}

type ToolbarProps = VariantProps & {
  /**
   * Custom icon for the theme button. The button then toggles the theme
   * itself, the icon shows the state (for example an animated sun / moon).
   */
  themeIcon?: React.ReactNode
  /**
   * Custom icon for the color button. The button gets data-icon-trigger, so
   * an animated icon inside it plays on hover and focus.
   */
  customizeIcon?: React.ReactNode
}

function ToolbarThemeButton({ children }: { children: React.ReactNode }) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()
  const dark = mounted && resolvedTheme === "dark"
  return (
    <ToolbarButton
      onClick={() => setTheme(dark ? "light" : "dark")}
      ariaLabel={
        mounted
          ? dark
            ? "Switch to light mode"
            : "Switch to dark mode"
          : "Toggle theme"
      }
    >
      {children}
    </ToolbarButton>
  )
}

export function ThemeCustomizerToolbar({
  className,
  inline,
  themeIcon,
  customizeIcon,
}: ToolbarProps) {
  const { activeColor, setColor } = useThemeColor()
  const [isOpen, setIsOpen] = React.useState(false)
  const containerRef = React.useRef<HTMLDivElement>(null)

  useDismiss(isOpen, containerRef, () => setIsOpen(false))

  return (
    <div
      className={cn(
        "gooseui-tc z-50",
        inline
          ? "inline-block"
          : "fixed bottom-4 left-1/2 hidden -translate-x-1/2 sm:block",
        className,
      )}
      ref={containerRef}
    >
      <Styles />
      <div className="rounded-xl border bg-background/80 shadow-lg backdrop-blur-xl">
        <div
          className="gooseui-tc-toolbar overflow-hidden"
          style={{ width: isOpen ? 320 : 100 }}
        >
          <div className="p-2">
            {!isOpen ? (
              <div className="flex items-center space-x-1">
                {themeIcon ? (
                  <ToolbarThemeButton>{themeIcon}</ToolbarThemeButton>
                ) : (
                  <ThemeToggleButton className="size-9 rounded-lg" />
                )}
                <ToolbarButton
                  onClick={() => setIsOpen(true)}
                  ariaLabel="Open color picker"
                  expanded={false}
                  className={customizeIcon ? undefined : "gooseui-tc-wiggle"}
                  iconTrigger={!!customizeIcon}
                >
                  {customizeIcon ?? <BrushCleaningIcon className="size-5" />}
                </ToolbarButton>
              </div>
            ) : (
              <div className="flex w-[304px] items-center space-x-2">
                <ToolbarButton
                  onClick={() => setIsOpen(false)}
                  ariaLabel="Back"
                  expanded
                >
                  <ArrowLeftIcon className="size-5" />
                </ToolbarButton>
                <div className="flex flex-1 items-center justify-center gap-2">
                  {colors.map((c) => (
                    <ColorSwatch
                      key={c.name}
                      color={c}
                      activeColor={activeColor}
                      onSelect={setColor}
                      ring
                      className="size-7 transition-transform hover:scale-110"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Default export - the pill variant
export { ThemeCustomizerPill as ThemeCustomizer }

export default ThemeCustomizerPill
