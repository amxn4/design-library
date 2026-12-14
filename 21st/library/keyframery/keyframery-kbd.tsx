"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { createParts, usePart, type PartProps } from "@ui-sdk/react/primitive"
import { definePrimitive, type StateOf } from "@ui-sdk/core"

// ---- inlined from src/components/core/agent-content.ts ----
/* Read-only content for the agent bridge. Field values belong to their own SDK components;
   decorative, hidden and secret descendants must not leak through a parent's readable content. */
const omitted = 'script, style, template, input, textarea, select, [aria-hidden="true"], [hidden], [inert], [data-agent-hidden]'

function readAgentContent(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? ""
  if (!(node instanceof Element) || node.matches(omitted)) return ""
  const style = node.ownerDocument.defaultView?.getComputedStyle(node)
  if (style?.display === "none" || style?.visibility === "hidden" || style?.visibility === "collapse") return ""
  if (node.hasAttribute("data-agent-secret")) return "[redacted]"
  /* Inline pieces join as written ("€1,284, so"), block-level ones on their own, so a sentence with a
     <strong> or a link inside reads as one sentence and separate blocks don't run together. */
  let text = ""
  let previousBlock = false
  for (const child of Array.from(node.childNodes)) {
    const part = readAgentContent(child)
    if (!part) continue
    const block = child instanceof Element && !(child.ownerDocument.defaultView?.getComputedStyle(child).display ?? "inline").startsWith("inline")
    text += text && (block || previousBlock) ? ` ${part}` : part
    previousBlock = block
  }
  return text
}

/** Keep rendered content in primitive state without adding a writable agent action. */
function bindAgentContent(el: HTMLElement, write: (content: string) => void) {
  let previous: string | undefined
  const update = () => {
    const content = readAgentContent(el).replace(/\s+/g, " ").trim()
    if (content === previous) return
    previous = content
    write(content)
  }
  update()
  const observer = new MutationObserver(update)
  observer.observe(el, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["aria-hidden", "hidden", "inert", "data-agent-hidden", "data-agent-secret", "class", "style"],
  })
  return () => observer.disconnect()
}

export { bindAgentContent };

// ---- inlined from src/components/core/kbd.ts ----
/* Keyboard keys, as UI SDK primitives. UI SDK ships no kbd, so these are defined with its core:
   the same definitions render in React, Vue, Svelte, Solid and web components.

   `kbd` is one key. `kbdCombo` is a shortcut: a row of keys that can sink together (`pressed`) or
   follow the real keyboard (`listen`), each one sinking while it is held. */


const isApple = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)

/* Names a combo takes, how they show, and how the keyboard reports the modifiers. */
const named: Record<string, { label: string | ((apple: boolean) => string); test?: (event: KeyboardEvent) => boolean }> = {
  mod: { label: (apple) => (apple ? "⌘" : "Ctrl"), test: (event) => (isApple() ? event.metaKey : event.ctrlKey) },
  meta: { label: "⌘", test: (event) => event.metaKey },
  cmd: { label: "⌘", test: (event) => event.metaKey },
  ctrl: { label: (apple) => (apple ? "⌃" : "Ctrl"), test: (event) => event.ctrlKey },
  shift: { label: "⇧", test: (event) => event.shiftKey },
  alt: { label: (apple) => (apple ? "⌥" : "Alt"), test: (event) => event.altKey },
  option: { label: "⌥", test: (event) => event.altKey },
  enter: { label: "↵" },
  escape: { label: "Esc" },
  esc: { label: "Esc" },
  backspace: { label: "⌫" },
  tab: { label: "⇥" },
  space: { label: "Space" },
  up: { label: "↑" },
  down: { label: "↓" },
  left: { label: "←" },
  right: { label: "→" },
}

/* `KeyboardEvent.key`, lower case, for each name that isn't a modifier. */
const eventKey: Record<string, string> = {
  enter: "enter",
  escape: "escape",
  esc: "escape",
  backspace: "backspace",
  tab: "tab",
  space: " ",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
}

/** What a key is called on the keycap: "mod" is ⌘ on Apple platforms and Ctrl elsewhere. */
function keyLabel(key: string, apple = isApple()) {
  const entry = named[key.toLowerCase()]
  if (!entry) return key.length === 1 ? key.toUpperCase() : key
  return typeof entry.label === "function" ? entry.label(apple) : entry.label
}

type KbdOptions = {
  /** Draws the key pressed in. */
  pressed?: boolean
}

const kbd = definePrimitive({
  name: "kbd",
  options: { pressed: "boolean" },
  state: (options: KbdOptions) => ({ pressed: options.pressed ?? false, content: "" }),
  sync: (options) => ({ pressed: options.pressed ?? false }),
  controlled: ["pressed", "content"],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<{}, { pressed: boolean }>({
      state: (state) => ({ pressed: state.pressed }),
      attrs: (state) => ({ "data-pressed": state.pressed ? "" : undefined }),
      bind: (el, part) => bindAgentContent(el, (content) => part.store.set({ content })),
    }),
  }),
  /* The keycap reports its pressed state without offering a keyboard action. */
  agent: { actions: [] },
})

type KbdComboOptions = {
  /** The keys, in order: names like "mod", "shift", "alt", "enter", "escape", or a character. */
  keys?: string[]
  /** Sinks every key, one after another. */
  pressed?: boolean
  /** Sinks each key while it is held on the real keyboard. */
  listen?: boolean
}

type KbdComboState = {
  content: string
  keys: string[]
  pressed: boolean
  /** The names in `keys` the keyboard is holding now. */
  held: string[]
  /** False on the server and for the first client render, so the page hydrates without a mismatch. */
  apple: boolean
}

const kbdCombo = definePrimitive({
  name: "kbd-combo",
  options: { keys: "list", pressed: "boolean", listen: "boolean" },
  state: (options: KbdComboOptions): KbdComboState => ({
    content: "",
    keys: options.keys ?? [],
    pressed: options.pressed ?? false,
    held: [],
    apple: false,
  }),
  sync: (options) => ({ keys: options.keys ?? [], pressed: options.pressed ?? false }),
  controlled: ["keys", "pressed", "held", "content"],
  api: (context) => {
    const down = new Set<string>()
    const setHeld = (held: string[]) => {
      const now = context.store.get().held
      if (held.length !== now.length || held.some((name, index) => name !== now[index])) context.store.set({ held })
    }
    const read = (event: KeyboardEvent | null) =>
      setHeld(
        context.store.get().keys.filter((key) => {
          const name = key.toLowerCase()
          const modifier = named[name]?.test
          return event && modifier ? modifier(event) : down.has(eventKey[name] ?? name)
        }),
      )
    return {
      /** Follows the keyboard while `listen` is on. Returns the function that stops it. */
      watch() {
        context.store.set({ apple: isApple() })
        const onDown = (event: KeyboardEvent) => {
          if (!context.options().listen) return
          down.add(event.key.toLowerCase())
          read(event)
        }
        const onUp = (event: KeyboardEvent) => {
          if (!context.options().listen) return
          down.delete(event.key.toLowerCase())
          /* With Command held, browsers send no keyup for the other keys: let go of them with it. */
          if (event.key === "Meta") down.clear()
          read(event)
        }
        const onBlur = () => {
          down.clear()
          setHeld([])
        }
        window.addEventListener("keydown", onDown)
        window.addEventListener("keyup", onUp)
        window.addEventListener("blur", onBlur)
        return () => {
          window.removeEventListener("keydown", onDown)
          window.removeEventListener("keyup", onUp)
          window.removeEventListener("blur", onBlur)
        }
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { pressed: boolean }>({
      state: (state) => ({ pressed: state.pressed }),
      attrs: (state) => ({
        "data-pressed": state.pressed ? "" : undefined,
        "aria-keyshortcuts": state.keys.length ? state.keys.join("+") : undefined,
      }),
      bind: (el, part) => {
        const stop = part.api.watch()
        const stopContent = bindAgentContent(el, (content) => part.store.set({ content }))
        return () => {
          stopContent()
          stop()
        }
      },
    }),
    key: slot<{ value: string }, { pressed: boolean; label: string }>({
      props: { value: "key" },
      state: (state, part) => ({
        pressed: state.pressed || state.held.includes(part.key),
        label: keyLabel(part.key, state.apple),
      }),
      attrs: (state, part) => ({ "data-pressed": state.pressed || state.held.includes(part.key) ? "" : undefined }),
    }),
  }),
  agent: { actions: [] },
})

export { kbd, kbdCombo, type KbdComboOptions, type KbdOptions, keyLabel };

// ---- inlined from src/components/primitives/kbd.tsx ----
/* Animated keyboard keys, on UI SDK's core. UI SDK ships no kbd, so the behaviour is defined in
   `@/components/core/kbd` with `definePrimitive` and rendered here: `KbdKbd` is a <kbd>, `KbdComboKbd` a
   row of them for a shortcut. This file adds motion only. Colours, radii, shadows and spacing stay
   yours (style `data-pressed` for the pressed look).

   - Press: a key sinks while `data-pressed` is on it (1px down, a touch smaller) and pops back on
     release with `ease-pop`.
   - In a combo pressed through `pressed`, the keys sink one after another, left to right.
   - `listen` follows the real keyboard: each key sinks while you hold it. */


const { Root: KbdRoot } = createParts(kbd, { root: "kbd" })
const { Root: KbdComboRoot } = createParts(kbdCombo, { root: "span", key: "kbd" })

/* UI SDK parts take a class name or a function of the part's state. Keep both working. */
function withClassKbd<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Press: sinks fast, pops back with a little overshoot. The shrink scales with --kf-flourish; the 1px
   sink stays. */
const kbdMotion = cn(
  "inline-flex origin-bottom",
  "transition-[translate,scale,box-shadow,background-color] duration-[calc(320ms*var(--kf-speed,1))] ease-pop",
  "data-pressed:translate-y-px data-pressed:scale-[calc(1-0.07*var(--kf-flourish,1))] data-pressed:duration-[calc(90ms*var(--kf-speed,1))] data-pressed:ease-house",
  "motion-reduce:transition-none!",
)

function KbdKbd({ className, ...props }: React.ComponentProps<typeof KbdRoot>) {
  return <KbdRoot className={withClassKbd(kbdMotion, className)} {...props} />
}

/* One key of a combo. With no children it shows the key's label: "mod" is ⌘ or Ctrl. */
function KbdComboKey({
  value,
  className,
  children,
  ...props
}: { value: string } & Omit<PartProps<"kbd", StateOf<typeof kbdCombo, "key">>, "value">) {
  return usePart(
    kbdCombo,
    "key",
    { value },
    { ...props, className: withClassKbd(kbdMotion, className), children: children ?? ((state) => state.label) },
    "kbd",
  )
}

function KbdComboKbd({
  keys,
  className,
  kbdClassName,
  children,
  ...props
}: Omit<React.ComponentProps<typeof KbdComboRoot>, "keys"> & {
  /** The keys, in order: names like "mod", "shift", "alt", "enter", "escape", or a character. */
  keys: string[]
  /** Class names for each key. */
  kbdClassName?: string
}) {
  return (
    <KbdComboRoot
      keys={keys}
      className={withClassKbd(
        cn(
          "inline-flex items-center",
          /* In sequence: each key sinks a beat after the one before it; all pop back together.
             The stagger scales with --kf-flourish. */
          "data-pressed:[&>[data-slot=kbd-combo-key]]:[transition-delay:calc((min(sibling-index(),6)-1)*calc(70ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
        ),
        className,
      )}
      {...props}
    >
      {children ?? keys.map((key) => <KbdComboKey key={key} value={key} className={kbdClassName} />)}
    </KbdComboRoot>
  )
}

export { KbdKbd, KbdComboKbd, KbdComboKey };

// ---- inlined from src/lib/keyframery.tsx ----
/* Speed for Keyframery components, as a prop.

   Every duration in the components is written as calc(Nms * var(--kf-speed, 1)). These helpers set
   that variable for you, so nobody has to know it exists:

     <Tabs speed="fast">                      one component
     <KeyframeryProvider speed="slow">        the whole app

   Parts that render in a portal (popups, menus, dialogs) are not inside the component in the page,
   so they pick the speed up through React context instead of the CSS cascade. */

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

const KbdPrimitive = KbdKbd
const KbdComboPrimitive = KbdComboKbd

/* Styled keyboard keys: the animated primitive plus the Keyframery look. A small key with a 1px ledge
   under it; pressed, it sinks into the ledge and the face takes a soft inner shadow.

   Theming: set these CSS variables on a key, a combo or anything around them. Each falls back to
   the theme's own token, so a key looks the same until you set one.
     --kbd-face     the key's surface            (default: --background, --accent in dark)
     --kbd-ink      the label                    (default: --muted-foreground)
     --kbd-size     the key's height and least width  (default: 1.5rem)
     --kbd-radius   the corners                  (default: 6px)
     --kbd-font     the label's size             (default: 12px) */


const key = cn(
  "h-[var(--kbd-size,1.5rem)] min-w-[var(--kbd-size,1.5rem)] items-center justify-center rounded-[var(--kbd-radius,6px)] px-1.5 font-sans text-[length:var(--kbd-font,12px)] leading-none font-medium text-[color:var(--kbd-ink,var(--muted-foreground))] tabular-nums select-none",
  "bg-[var(--kbd-face,var(--background))] shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_0_0_rgb(0_0_0/0.1),inset_0_0_0_0_transparent]",
  "dark:bg-[var(--kbd-face,var(--accent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_1px_0_0_rgb(0_0_0/0.6),inset_0_1px_0_0_rgb(255_255_255/0.07)]",
  /* Pressed: the face darkens a step from whatever colour it has, and the label goes to full ink. */
  "data-pressed:bg-[color-mix(in_oklab,var(--kbd-face,var(--muted)),var(--foreground)_6%)] data-pressed:text-[color:var(--kbd-ink,var(--foreground))] data-pressed:shadow-[0_0_0_1px_rgb(0_0_0/0.1),0_0_0_0_rgb(0_0_0/0.1),inset_0_1px_2px_0_rgb(0_0_0/0.12)]",
  "dark:data-pressed:bg-[color-mix(in_oklab,var(--kbd-face,var(--muted)),var(--foreground)_6%)] dark:data-pressed:shadow-[0_0_0_1px_rgb(255_255_255/0.06),0_0_0_0_rgb(0_0_0/0.6),inset_0_1px_3px_0_rgb(0_0_0/0.5)]",
)

/* UI SDK parts take a class name or a function of the part's state. Keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Kbd({ speed, className, ...props }: React.ComponentProps<typeof KbdPrimitive> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <KbdPrimitive className={withClass(key, className)} {...props} />
    </Speed>
  )
}

function KbdCombo({ className, kbdClassName, ...props }: React.ComponentProps<typeof KbdComboPrimitive>) {
  return <KbdComboPrimitive className={withClass("gap-1", className)} kbdClassName={cn(key, kbdClassName)} {...props} />
}

export { Kbd, KbdCombo };

export default Kbd
