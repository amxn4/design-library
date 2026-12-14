"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { TokenInputToken as TokenInputTokenPart, TokenInputTokenRemove as TokenInputTokenRemovePart, TokenInput as TokenInput2, TokenInputEditor as TokenInputEditor2, createTokenInputController, defaultCodec, fromText, toLabel, toText, Token } from "@ui-sdk/react/token-input"

// ---- inlined from registry/components/keyframery/primitives/token-input.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesTokenInput<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function TokenInputTokenPrimitivesTokenInput({ className, ...props }: React.ComponentProps<typeof TokenInputTokenPart>) {
  return (
    <TokenInputTokenPart
      className={withClassPrimitivesTokenInput(
        cn(
          "inline-block origin-center motion-reduce:transition-none! transition-[scale,opacity,filter] duration-[calc(420ms*var(--kf-speed,1))] ease-pop",
          "starting:scale-[calc(0.95-0.55*var(--kf-flourish,1))] starting:opacity-0 starting:blur-[calc(3px*var(--kf-flourish,1))]",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TokenInputTokenRemovePrimitivesTokenInput({ className, ...props }: React.ComponentProps<typeof TokenInputTokenRemovePart>) {
  return (
    <TokenInputTokenRemovePart
      className={withClassPrimitivesTokenInput("transition-[scale,color,background-color] duration-[calc(200ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.2*var(--kf-flourish,1))] motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

export { TokenInputTokenPrimitivesTokenInput, TokenInputTokenRemovePrimitivesTokenInput }
// ---- inlined from registry/lib/keyframery.tsx ----
/** `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or any multiplier: `0.8` is 20% quicker. */
export type Speed = "fast" | "normal" | "slow" | number

export type SpeedProps = {
  /** How fast the component moves. `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or a multiplier like `0.8`. Popups follow it too. */
  speed?: Speed
}

export type MotionStyleName = "subtle" | "springy" | "calm" | "snappy" | "playful"

const presets = { fast: 0.6, normal: 1, slow: 1.4 } as const

export function speedValue(speed: Speed | undefined): number | undefined {
  if (speed === undefined) return undefined
  return typeof speed === "number" ? speed : presets[speed]
}

const SpeedContext = React.createContext<number | undefined>(undefined)

type SpeedStyle = React.CSSProperties & { "--kf-speed"?: number }

/* Wraps a component's parts. Without `speed` it adds nothing to the page. With it, a
   `display: contents` element carries the variable to the parts in place, and context carries it
   to the parts in a portal. */
export function Speed({ speed, children }: SpeedProps & { children?: React.ReactNode }) {
  const value = speedValue(speed)
  if (value === undefined) return children
  const style: SpeedStyle = { display: "contents", "--kf-speed": value }
  return (
    <SpeedContext value={value}>
      <span data-slot="speed" style={style}>
        {children}
      </span>
    </SpeedContext>
  )
}

/* For parts that render in a portal: adds the speed of the component they belong to. `style` can
   be an object or UI SDK's function of the part's state. */
export function useSpeedStyle<S>(style: S): S {
  return withSpeed(style, React.useContext(SpeedContext))
}

/* Adds a speed to a part's own `style`, for a part that takes `speed` and renders in a portal. */
export function withSpeed<S>(style: S, speed: Speed | undefined): S {
  const value = speedValue(speed)
  if (value === undefined) return style
  if (typeof style === "function")
    return ((state: unknown) => ({ "--kf-speed": value, ...(style as (s: unknown) => React.CSSProperties)(state) })) as S
  return { "--kf-speed": value, ...(style as React.CSSProperties | undefined) } as S
}

/* UI SDK parts take `children` as content or as a function of the part's state. A styled part
   that adds elements of its own (a chevron, a moving key) wraps either form with this, so the
   function form keeps working. */
export function mapChildren<State>(
  children: React.ReactNode | ((state: State) => React.ReactNode),
  wrap: (content: React.ReactNode) => React.ReactNode,
): React.ReactNode | ((state: State) => React.ReactNode) {
  return typeof children === "function" ? (state: State) => wrap(children(state)) : wrap(children)
}

/* Sets speed and motion style for the whole app, popups included. A component's own `speed` prop
   still wins inside that component. Server-rendered pages can put `data-motion` on <html> directly
   to avoid a change after hydration. */
export function KeyframeryProvider({
  speed,
  motion,
  children,
}: SpeedProps & {
  /** The motion style for the whole app: `"subtle"` (the default), `"calm"`, `"springy"`, `"snappy"` or `"playful"`. */
  motion?: MotionStyleName
  children?: React.ReactNode
}) {
  const value = speedValue(speed)
  React.useLayoutEffect(() => {
    const html = document.documentElement
    if (motion) html.setAttribute("data-motion", motion)
    if (value !== undefined) html.style.setProperty("--kf-speed", String(value))
    return () => {
      if (motion) html.removeAttribute("data-motion")
      if (value !== undefined) html.style.removeProperty("--kf-speed")
    }
  }, [motion, value])
  return children
}

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function XIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m4.5 4.5 7 7m0-7-7 7" />
    </svg>
  )
}

/* Without a renderToken of its own, each token is a small key with its label and an x. */
function defaultRenderToken(token: Token) {
  return (
    <TokenInputToken>
      {token.label}
      <TokenInputTokenRemove />
    </TokenInputToken>
  )
}

/* Renders no element of its own. */
function TokenInput({
  speed,
  renderToken = defaultRenderToken,
  ...props
}: React.ComponentProps<typeof TokenInput2> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <TokenInput2 renderToken={renderToken} {...props} />
    </Speed>
  )
}

/* The field: text and tokens wrap inside one box that grows with them. */
function TokenInputEditor({
  className,
  ...props
}: React.ComponentProps<typeof TokenInputEditor2>) {
  return (
    <TokenInputEditor2
      className={withClass(
        cn(
          "relative min-h-[var(--token-input-height,2.25rem)] w-full min-w-0 cursor-text rounded-[var(--token-input-radius,10px)] bg-[var(--token-input-face,var(--background))] px-2 py-[5px] text-[13px] leading-[calc(var(--token-input-height,2.25rem)-10px)] break-words whitespace-pre-wrap text-[color:var(--token-input-ink,var(--foreground))] outline-none",
          "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)]",
          "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)]",
          "transition-[box-shadow] duration-[calc(150ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!",
          "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)]",
          "focus-visible:ring-[3px] focus-visible:ring-ring/25 focus-visible:[--field-line:var(--ring)] dark:focus-visible:[--field-line:var(--ring)]",
          "aria-invalid:ring-destructive/25 aria-invalid:[--field-line:var(--destructive)] dark:aria-invalid:[--field-line:var(--destructive)]",
          "data-empty:before:pointer-events-none data-empty:before:absolute data-empty:before:text-muted-foreground data-empty:before:content-[attr(aria-placeholder)]",
          "data-readonly:bg-[var(--token-input-face,color-mix(in_oklab,var(--muted)_50%,transparent))]",
          "data-disabled:cursor-not-allowed data-disabled:bg-[var(--token-input-face,var(--muted))] data-disabled:text-muted-foreground data-disabled:[--field-line:rgb(0_0_0/0.06)] dark:data-disabled:[--field-line:rgb(255_255_255/0.06)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A token is a small key; the primitive pops it in when it is added. */
function TokenInputToken({
  className,
  ...props
}: React.ComponentProps<typeof TokenInputTokenPrimitivesTokenInput>) {
  return (
    <TokenInputTokenPrimitivesTokenInput
      className={withClass(
        cn(
          "mx-[2px] inline-flex h-[calc(var(--token-input-height,2.25rem)-14px)] max-w-full items-center gap-1 rounded-[var(--token-input-token-radius,7px)] bg-[var(--token-input-token,var(--background))] pr-0.5 pl-2 align-middle text-[12px] leading-none font-medium whitespace-nowrap text-[color:var(--token-input-ink,var(--foreground))] select-none",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_1px_1px_rgb(0_0_0/0.05),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
          "dark:bg-[var(--token-input-token,var(--accent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),inset_0_1px_0_rgb(255_255_255/0.08),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
          "[&>svg]:size-3.5 [&>svg]:shrink-0 [&>svg]:text-muted-foreground",
          /* Selected for removal or in the selection. */
          "data-selected:bg-[var(--token-input-accent,var(--primary))] data-selected:text-[color:var(--token-input-ink,var(--primary-foreground))] data-selected:[&>svg]:text-primary-foreground/70",
          "data-selected:shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.25)]",
          /* Loading. */
          "data-pending:opacity-60",
          /* Needs the user, like an address that doesn't look right. */
          "data-unresolved:bg-[color-mix(in_oklab,var(--token-input-error,var(--destructive))_10%,transparent)] data-unresolved:text-[color:var(--token-input-error,var(--destructive))] data-unresolved:shadow-[0_0_0_1px_color-mix(in_oklab,var(--token-input-error,var(--destructive))_35%,transparent)] dark:data-unresolved:bg-[color-mix(in_oklab,var(--token-input-error,var(--destructive))_15%,transparent)]",
          "data-disabled:opacity-60",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TokenInputTokenRemove({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TokenInputTokenRemovePrimitivesTokenInput>) {
  return (
    <TokenInputTokenRemovePrimitivesTokenInput
      className={withClass(
        cn(
          "grid size-[18px] cursor-pointer place-items-center rounded-[5px] text-muted-foreground",
          "hover:bg-foreground/[0.08] hover:text-[color:var(--token-input-ink,var(--foreground))]",
          "in-data-selected:text-[color:color-mix(in_oklab,var(--token-input-ink,var(--primary-foreground))_70%,transparent)] in-data-selected:hover:bg-primary-foreground/15 in-data-selected:hover:text-primary-foreground",
          "data-disabled:pointer-events-none data-disabled:opacity-40 data-readonly:hidden",
          "[&_svg]:size-3",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <XIcon />}
    </TokenInputTokenRemovePrimitivesTokenInput>
  )
}

export { createTokenInputController, defaultCodec, fromText, toLabel, TokenInput, TokenInputEditor, TokenInputToken, TokenInputTokenRemove, toText }

export default TokenInput
