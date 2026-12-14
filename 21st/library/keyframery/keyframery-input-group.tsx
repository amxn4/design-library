"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { definePrimitive, type StateOf } from "@ui-sdk/core"
import { Button as ButtonPart } from "@ui-sdk/react/button"
import { Input as InputPart, InputClear as InputClearPart, InputGroup as InputGroupPart, createInputController } from "@ui-sdk/react/input"
import { createParts, type PartProps, usePart } from "@ui-sdk/react/primitive"
import { Textarea as TextareaPart, createInputController as createInputController2 } from "@ui-sdk/react/textarea"

// ---- inlined from registry/components/keyframery/core/input-group-core.ts ----
type Align = "inline-start" | "inline-end" | "block-start" | "block-end"

type InputGroupState = {
  /** Keyboard or pointer focus is in the control (not in a button of the group). */
  focused: boolean
  /** Focus in the control came from the keyboard, so the ring shows. */
  focusVisible: boolean
  filled: boolean
  /** Characters in the control. */
  length: number
  /** The control's `maxLength`, or 0 when it has none. */
  max: number
  invalid: boolean
  disabled: boolean
  /** The control is a textarea. */
  multiline: boolean
}

const CONTROL = "input, textarea"

function controlOf(root: Element | null) {
  return root?.querySelector<HTMLInputElement | HTMLTextAreaElement>(CONTROL) ?? null
}

function read(control: HTMLInputElement | HTMLTextAreaElement | null): Partial<InputGroupState> {
  if (!control) return {}
  return {
    filled: control.value.length > 0,
    length: control.value.length,
    max: control.maxLength > 0 ? control.maxLength : 0,
    invalid: control.getAttribute("aria-invalid") === "true",
    disabled: control.disabled,
    multiline: control instanceof HTMLTextAreaElement,
  }
}

/* Writes only what changed, so a keystroke that changes nothing the group shows renders nothing. */
function same(a: Partial<InputGroupState>, b: InputGroupState) {
  return (Object.keys(a) as (keyof InputGroupState)[]).every((key) => a[key] === b[key])
}

const inputGroup = definePrimitive({
  name: "input-group",
  state: (): InputGroupState => ({
    focused: false,
    focusVisible: false,
    filled: false,
    length: 0,
    max: 0,
    invalid: false,
    disabled: false,
    multiline: false,
  }),
  controlled: ["invalid", "disabled", "multiline", "max"],
  api: (context) => {
    const { store } = context
    const update = (next: Partial<InputGroupState>) => {
      if (!same(next, store.get())) store.set(next)
    }
    return {
      /** Reads the control again: its text, length, limit and whether it is invalid or disabled. */
      refresh(root: HTMLElement) {
        update(read(controlOf(root)))
      },
      focusIn(event: FocusEvent, root: HTMLElement) {
        const target = event.target as Element
        const inControl = target.matches(CONTROL)
        update({ ...read(controlOf(root)), focused: inControl, focusVisible: inControl && target.matches(":focus-visible") })
      },
      focusOut(event: FocusEvent, root: HTMLElement) {
        const next = event.relatedTarget as Element | null
        const stillIn = !!next && root.contains(next) && next.matches(CONTROL)
        update({ ...read(controlOf(root)), focused: stillIn, focusVisible: stillIn && store.get().focusVisible })
      },
      /** Moves focus into the control, as a press on an addon's text or icon does. */
      focusControl(from: Element) {
        const control = controlOf(from.closest('[data-slot="input-group"]'))
        if (control && !control.disabled) control.focus()
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, InputGroupState>({
      role: "group",
      state: (state) => state,
      attrs: (state) => ({
        "data-focused": state.focused ? "" : undefined,
        "data-focus-visible": state.focusVisible ? "" : undefined,
        "data-filled": state.filled ? "" : undefined,
        "data-invalid": state.invalid ? "" : undefined,
        "data-disabled": state.disabled ? "" : undefined,
        "data-multiline": state.multiline ? "" : undefined,
      }),
      on: {
        focusin: (event, { el, api }) => el && api.focusIn(event as FocusEvent, el),
        focusout: (event, { el, api }) => el && api.focusOut(event as FocusEvent, el),
        input: (_event, { el, api }) => el && api.refresh(el),
        change: (_event, { el, api }) => el && api.refresh(el),
      },
      bind: (el, part) => {
        part.api.refresh(el)
        /* A field or form can flip `aria-invalid` and `disabled` without an event. */
        const observer = new MutationObserver(() => part.api.refresh(el))
        observer.observe(el, { subtree: true, attributes: true, attributeFilter: ["aria-invalid", "disabled", "maxlength"] })
        return () => observer.disconnect()
      },
    }),
    /* Icons, text, buttons or a count beside or around the control. */
    addon: slot<{ align?: Align }, { align: Align; focused: boolean; filled: boolean }>({
      role: "group",
      props: { align: "string" },
      state: (state, part) => ({ align: part.props.align ?? "inline-start", focused: state.focused, filled: state.filled }),
      attrs: (_state, part) => ({ "data-align": part.props.align ?? "inline-start" }),
      on: {
        /* Text and icons in an addon focus the control, like a label. Buttons and links keep their own press. */
        click: (event, { el, api }) => {
          const target = event.target as Element
          if (!el || target.closest("button, a, input, textarea, select, [role=button]")) return
          api.focusControl(el)
        },
      },
    }),
    /* Plain words in an addon: a unit, a prefix like "https://", a hint. */
    text: slot({}),
    /* How many characters the control holds, or how many are left under its `maxLength`. */
    count: slot<{ show?: "used" | "left" }, { value: number; length: number; max: number; near: boolean }>({
      props: { show: "string" },
      state: (state, part) => {
        const left = state.max ? state.max - state.length : 0
        return {
          value: part.props.show === "left" && state.max ? left : state.length,
          length: state.length,
          max: state.max,
          near: state.max > 0 && left <= Math.max(1, Math.round(state.max * 0.1)),
        }
      },
      attrs: (state) => {
        const left = state.max ? state.max - state.length : 0
        return {
          "data-near-limit": state.max > 0 && left <= Math.max(1, Math.round(state.max * 0.1)) ? "" : undefined,
          "data-at-limit": state.max > 0 && left <= 0 ? "" : undefined,
        }
      },
    }),
  }),
  /* Expose validation and control metadata; the Input or Textarea owns its value and actions. */
  agent: { actions: [] },
})

export { Align, inputGroup }
// ---- inlined from registry/components/keyframery/primitives/input-group.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesInputGroup<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const {
  Root: InputGroupRoot,
  Addon: InputGroupAddonPart,
  Text: InputGroupTextPart,
} = createParts(inputGroup, { root: "div", addon: "div", text: "span" })

/* The ring is the group's outline. Give it a strong colour at rest and a soft one while focused:
   `outline-ring data-focus-visible:outline-[3px] data-focus-visible:outline-ring/30`. */
const ringMotion = cn(
  "outline-offset-[calc(10px*var(--kf-flourish,1))] data-focus-visible:outline-offset-0",
  "[transition:outline-offset_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--kf-speed,1)),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
  "data-focus-visible:[transition:outline-offset_calc(900ms*var(--kf-speed,1))_var(--ease-spring),outline-width_calc(900ms*var(--kf-speed,1))_var(--ease-spring),outline-color_calc(700ms*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
  "motion-reduce:[transition:none]!",
)

/* Content that only belongs to a filled control: away (small, faded, out of the tab order) while empty,
   popping in with the first character. */
const filledOnly = cn(
  "[&_[data-show=filled]]:[transition:scale_calc(320ms*var(--kf-speed,1))_var(--ease-pop),opacity_calc(180ms*var(--kf-speed,1))_var(--ease-house),rotate_calc(320ms*var(--kf-speed,1))_var(--ease-pop),visibility_calc(180ms*var(--kf-speed,1))]",
  "not-data-filled:[&_[data-show=filled]]:invisible not-data-filled:[&_[data-show=filled]]:pointer-events-none not-data-filled:[&_[data-show=filled]]:scale-[calc(1-0.5*var(--kf-flourish,1))] not-data-filled:[&_[data-show=filled]]:opacity-0 not-data-filled:[&_[data-show=filled]]:rotate-[calc(-45deg*var(--kf-flourish,1))]",
  "not-data-filled:[&_[data-show=filled]]:[transition-duration:calc(140ms*var(--kf-speed,1))]",
  "motion-reduce:[&_[data-show=filled]]:[transition:none]!",
)

function InputGroupPrimitivesInputGroup({ className, ...props }: React.ComponentProps<typeof InputGroupRoot>) {
  return <InputGroupRoot className={withClassPrimitivesInputGroup(
    cn(
      "group/input-group relative", ringMotion, filledOnly,
    ),
    className,
  )} {...props} />
}

function InputGroupAddonPrimitivesInputGroup({ className, ...props }: React.ComponentProps<typeof InputGroupAddonPart>) {
  return (
    <InputGroupAddonPart
      className={withClassPrimitivesInputGroup(
        cn(
          "data-[align=inline-start]:order-first data-[align=inline-end]:order-last data-[align=block-start]:order-first data-[align=block-end]:order-last",
          "[&>svg]:[transition:color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] motion-reduce:[&>svg]:[transition:none]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function InputGroupTextPrimitivesInputGroup({ className, ...props }: React.ComponentProps<typeof InputGroupTextPart>) {
  return <InputGroupTextPart className={className} {...props} />
}

/* Digits that roll: each one is a column of 0 to 9, moved to its value on a spring. Columns are keyed
   from the right, so the ones column stays put when a tens column arrives. */
function Roll({ value }: { value: number }) {
  const digits = String(Math.max(0, value)).split("")
  return (
    <span className="inline-flex h-[1lh] overflow-hidden tabular-nums" aria-hidden="true">
      {digits.map((digit, index) => (
        <span
          key={digits.length - index}
          style={{ "--d": Number(digit) } as React.CSSProperties}
          className="flex flex-col [translate:0_calc(var(--d)*-1lh)] [transition:translate_calc(500ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)] motion-reduce:[transition:none]! starting:opacity-0"
        >
          {Array.from({ length: 10 }, (_, d) => (
            <span key={d} className="h-[1lh]">
              {d}
            </span>
          ))}
        </span>
      ))}
    </span>
  )
}

/* How many characters the control holds (`show="used"`, the default) or has left under its
   `maxLength` (`show="left"`). With `maxLength` set, it shows "12/280" and is marked near the limit. */
function InputGroupCountPrimitivesInputGroup({
  show,
  className,
  children,
  ...props
}: { show?: "used" | "left" } & PartProps<"span", StateOf<typeof inputGroup, "count">>) {
  return usePart(
    inputGroup,
    "count",
    { show },
    {
      ...props,
      className: withClassPrimitivesInputGroup("inline-flex items-center tabular-nums", className),
      children:
        children ??
        ((state) => (
          <>
            <Roll value={state.value} />
            {state.max && show !== "left" ? <span aria-hidden="true">/{state.max}</span> : null}
            <span className="sr-only">
              {show === "left" ? `${state.value} characters left` : `${state.length} characters${state.max ? ` of ${state.max}` : ""}`}
            </span>
          </>
        )),
    },
    "span",
  )
}

/* UI SDK's Input, Textarea and Button, under the names shadcn/ui gives them in a group. */
function InputGroupInputPrimitivesInputGroup(props: React.ComponentProps<typeof InputPart>) {
  return <InputPart {...props} />
}

function InputGroupTextareaPrimitivesInputGroup(props: React.ComponentProps<typeof TextareaPart>) {
  return <TextareaPart {...props} />
}

function InputGroupButtonPrimitivesInputGroup({ type = "button", ...props }: React.ComponentProps<typeof ButtonPart>) {
  return <ButtonPart type={type} {...props} />
}

export { InputGroupPrimitivesInputGroup, InputGroupAddonPrimitivesInputGroup, InputGroupButtonPrimitivesInputGroup, InputGroupCountPrimitivesInputGroup, InputGroupInputPrimitivesInputGroup, InputGroupTextPrimitivesInputGroup, InputGroupTextareaPrimitivesInputGroup }
// ---- inlined from registry/components/keyframery/primitives/button.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesButton<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Old content leaves fast and flat; new content arrives on a spring. */
const swap =
  "transition-[opacity,translate,filter] duration-[calc(460ms*var(--kf-speed,1))] ease-spring motion-reduce:transition-none!"

function Spinner() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className="size-4 animate-spin [animation-duration:calc(700ms*var(--kf-speed,1))] [animation-play-state:paused] group-data-pending/kf-button:[animation-play-state:running] motion-reduce:[animation-duration:calc(1600ms*var(--kf-speed,1))]"
    >
      <circle cx="8" cy="8" r="5.75" opacity="0.28" />
      <path d="M8 2.25A5.75 5.75 0 0 1 13.75 8" />
    </svg>
  )
}

function Button({
  className,
  children,
  pendingIndicator,
  ...props
}: React.ComponentProps<typeof ButtonPart> & {
  /** What rises in while the button is pending. Defaults to a spinner; pass `null` for none. */
  pendingIndicator?: React.ReactNode
}) {
  return (
    <ButtonPart
      className={withClassPrimitivesButton(
        cn(
          "group/kf-button relative",
          /* Colours and shadows ease as the pointer arrives; the press springs back with a pop. */
          "[transition:color_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house),scale_calc(260ms*var(--kf-speed,1))_var(--ease-pop)]",
          "not-data-disabled:not-data-pending:active:scale-[calc(1-0.04*var(--kf-flourish,1))] not-data-disabled:not-data-pending:active:[transition-duration:calc(150ms*var(--kf-speed,1)),calc(150ms*var(--kf-speed,1)),calc(150ms*var(--kf-speed,1)),calc(150ms*var(--kf-speed,1)),calc(90ms*var(--kf-speed,1))]",
          "not-data-disabled:hover:[--kf-nudge:1] not-data-disabled:data-hovered:[--kf-nudge:1] focus-visible:[--kf-nudge:1]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    >
      {(state) => (
        <>
          <span
            data-slot="button-label"
            className={cn(
              "inline-flex flex-1 items-center [justify-content:inherit] [gap:inherit]",
              swap,
              "group-data-pending/kf-button:-translate-y-[calc(0.5rem+0.5rem*var(--kf-flourish,1))] group-data-pending/kf-button:opacity-0 group-data-pending/kf-button:blur-[calc(3px*var(--kf-flourish,1))]",
              "group-data-pending/kf-button:duration-[calc(240ms*var(--kf-speed,1))] group-data-pending/kf-button:ease-house",
            )}
          >
            {typeof children === "function" ? children(state) : children}
          </span>
          {pendingIndicator !== null && (
            /* The indicator waits below the label until the button is pending. It rises inside a
               frame clipped to the button, so the waiting indicator never reaches past the button:
               in the last row of a table or at the foot of a dialog it would otherwise make the
               surrounding box scroll by a few pixels and swallow the first turn of the wheel. */
            <span aria-hidden data-slot="button-pending" className="pointer-events-none absolute inset-0 overflow-clip">
              <span
                className={cn(
                  "grid size-full place-items-center",
                  swap,
                  "translate-y-[calc(0.5rem+0.5rem*var(--kf-flourish,1))] opacity-0 blur-[calc(3px*var(--kf-flourish,1))] duration-[calc(200ms*var(--kf-speed,1))] ease-house",
                  "group-data-pending/kf-button:translate-y-0 group-data-pending/kf-button:opacity-100 group-data-pending/kf-button:blur-none",
                  "group-data-pending/kf-button:duration-[calc(460ms*var(--kf-speed,1))] group-data-pending/kf-button:ease-spring",
                )}
              >
                {pendingIndicator ?? <Spinner />}
              </span>
            </span>
          )}
        </>
      )}
    </ButtonPart>
  )
}

/* A trailing arrow for "go on" buttons. At rest it is a chevron; on hover (or keyboard focus)
   it slides forward and its stem draws in behind it. */
function ButtonArrow({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      data-slot="button-arrow"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("overflow-visible", className)}
      {...props}
    >
      <path
        d="M3.5 8h8"
        pathLength={1}
        className="[stroke-dasharray:1] [stroke-dashoffset:calc(1-var(--kf-nudge,0)*var(--kf-flourish,1))] opacity-[calc(var(--kf-nudge,0)*var(--kf-flourish,1))] [transition:stroke-dashoffset_calc(320ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(120ms*var(--kf-speed,1))_var(--ease-house)] motion-reduce:[transition:none]!"
      />
      <path
        d="M8 4.5 11.5 8 8 11.5"
        className="[translate:calc(var(--kf-nudge,0)*var(--kf-flourish,1)*3px-2.5px)_0] [transition:translate_calc(320ms*var(--kf-speed,1))_var(--ease-spring)] motion-reduce:[transition:none]!"
      />
    </svg>
  )
}

export { Button, ButtonArrow }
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

// ---- inlined from registry/components/keyframery/button.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassButton<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

type ButtonVariant = "default" | "primary" | "ghost" | "destructive"
type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm" | "icon-lg"

/* The white key. Shared by the default and destructive variants. */
const key = [
  "bg-[var(--button-face,var(--background))] dark:bg-[var(--button-face,var(--accent))]",
  "shadow-[inset_0_1px_0_rgb(255_255_255/0.45),inset_0_-1px_0_rgb(0_0_0/0.05),0_0_0_1px_rgb(0_0_0/0.06),0_-1px_2px_rgb(0_0_0/0.025),0_3px_6px_-2px_rgb(0_0_0/0.1)]",
  "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.08),inset_0_-1px_0_rgb(0_0_0/0.2),0_0_0_1px_rgb(255_255_255/0.07),0_-1px_2px_rgb(0_0_0/0.1),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
  "not-data-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.5),inset_0_-1px_0_rgb(0_0_0/0.06),0_0_0_1px_rgb(0_0_0/0.1),0_-1px_2px_rgb(0_0_0/0.03),0_4px_8px_-2px_rgb(0_0_0/0.12)]",
  "dark:not-data-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),inset_0_-1px_0_rgb(0_0_0/0.2),0_0_0_1px_rgb(255_255_255/0.12),0_-1px_2px_rgb(0_0_0/0.1),0_2px_6px_-1px_rgb(0_0_0/0.6)]",
  "not-data-disabled:not-data-pending:active:shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_-1px_0_rgb(0_0_0/0.04),0_0_0_1px_rgb(0_0_0/0.1),0_-1px_1px_rgb(0_0_0/0.02),0_1px_2px_-1px_rgb(0_0_0/0.06)]",
  "dark:not-data-disabled:not-data-pending:active:shadow-[inset_0_1px_0_rgb(255_255_255/0.04),inset_0_-1px_0_rgb(0_0_0/0.14),0_0_0_1px_rgb(255_255_255/0.09),0_-1px_1px_rgb(0_0_0/0.08),0_1px_2px_-1px_rgb(0_0_0/0.6)]",
]

const variants: Record<ButtonVariant, (string | string[])[]> = {
  default: [
    key,
    "text-[color:var(--button-ink,var(--foreground))]",
    "not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--background)),var(--foreground)_3%)]",
    "dark:not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--accent)),var(--foreground)_7%)]",
  ],
  primary: [
    "bg-[var(--button-face,var(--primary))] text-[color:var(--button-ink,var(--primary-foreground))]",
    "shadow-[inset_0_1px_0_rgb(255_255_255/0.14),inset_0_-1px_0_rgb(0_0_0/0.12),0_-1px_2px_rgb(0_0_0/0.04),0_1px_2px_rgb(0_0_0/0.25)]",
    "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),inset_0_-1px_0_rgb(0_0_0/0.1),0_-1px_2px_rgb(0_0_0/0.12),0_1px_2px_rgb(0_0_0/0.5)]",
    "not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--primary)),var(--background)_10%)]",
    "not-data-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),inset_0_-1px_0_rgb(0_0_0/0.12),0_-1px_2px_rgb(0_0_0/0.05),0_2px_5px_rgb(0_0_0/0.25)]",
    "dark:not-data-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_-1px_0_rgb(0_0_0/0.1),0_-1px_2px_rgb(0_0_0/0.12),0_2px_5px_rgb(0_0_0/0.5)]",
    "not-data-disabled:not-data-pending:active:shadow-[inset_0_1px_0_rgb(255_255_255/0.08),inset_0_-1px_0_rgb(0_0_0/0.08),0_-1px_1px_rgb(0_0_0/0.03),0_0_1px_rgb(0_0_0/0.3)]",
    "dark:not-data-disabled:not-data-pending:active:shadow-[inset_0_1px_0_rgb(255_255_255/0.1),inset_0_-1px_0_rgb(0_0_0/0.08),0_-1px_1px_rgb(0_0_0/0.08),0_0_1px_rgb(0_0_0/0.5)]",
  ],
  ghost: [
    "bg-[var(--button-face,transparent)] text-[color:var(--button-ink,var(--foreground))]",
    "shadow-[inset_0_1px_0_rgb(255_255_255/0.3),inset_0_-1px_0_rgb(0_0_0/0.04),0_-1px_2px_rgb(0_0_0/0.015),0_1px_2px_rgb(0_0_0/0.04)]",
    "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.04),inset_0_-1px_0_rgb(0_0_0/0.1),0_-1px_2px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.12)]",
    "not-data-disabled:hover:bg-[var(--button-face,var(--accent))]",
    "not-data-disabled:not-data-pending:active:bg-[color-mix(in_oklab,var(--button-face,var(--accent)),var(--foreground)_6%)]",
  ],
  destructive: [
    key,
    "text-[color:var(--button-ink,var(--destructive))]",
    "not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--background)),var(--destructive)_7%)]",
    "dark:not-data-disabled:hover:bg-[color-mix(in_oklab,var(--button-face,var(--accent)),var(--destructive)_14%)]",
  ],
}

const sizes: Record<ButtonSize, string> = {
  sm: "h-[var(--button-height,1.75rem)] gap-1.5 rounded-[var(--button-radius,8px)] px-2.5 text-[length:var(--button-font,12px)] [&_svg]:size-3.5",
  md: "h-[var(--button-height,2rem)] gap-1.5 rounded-[var(--button-radius,9px)] px-3 text-[length:var(--button-font,13px)] [&_svg]:size-4",
  lg: "h-[var(--button-height,2.25rem)] gap-2 rounded-[var(--button-radius,10px)] px-4 text-[length:var(--button-font,14px)] [&_svg]:size-4",
  "icon-sm": "size-[var(--button-height,1.75rem)] rounded-[var(--button-radius,8px)] [&_svg]:size-3.5",
  icon: "size-[var(--button-height,2rem)] rounded-[var(--button-radius,9px)] [&_svg]:size-4",
  "icon-lg": "size-[var(--button-height,2.25rem)] rounded-[var(--button-radius,10px)] [&_svg]:size-4",
}

function ButtonButton({
  speed,
  className,
  variant = "default",
  size = "md",
  ...props
}: React.ComponentProps<typeof Button> & {
  variant?: ButtonVariant
  size?: ButtonSize
} & SpeedProps) {
  return (
    <Speed speed={speed}>
      <Button
        data-variant={variant}
        data-size={size}
        className={withClassButton(
          cn(
            "group/button relative inline-flex shrink-0 cursor-pointer items-center justify-center leading-none font-medium whitespace-nowrap outline-none select-none",
            "[&_svg]:pointer-events-none [&_svg]:shrink-0",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-pending:cursor-progress",
            /* An image overlay leaves variant and consumer background colours independent. */
            "bg-[image:linear-gradient(to_bottom,rgb(255_255_255/0.12),rgb(0_0_0/0.045))] dark:bg-[image:linear-gradient(to_bottom,rgb(255_255_255/0.07),rgb(0_0_0/0.1))]",
            /* UI SDK's convention for content that belongs to one state only. */
            "[&:not([data-pending])_[data-show=pending]]:hidden [&[data-pending]_[data-show=idle]]:hidden",
            variants[variant],
            sizes[size],
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

/* Holds a leading icon. While the button is pending it rises out with the label,
   and the primitive's spinner takes the middle. */
function ButtonIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="button-icon"
      aria-hidden
      className={cn("inline-grid shrink-0 place-items-center", className)}
      {...props}
    />
  )
}

export { ButtonButton, ButtonIcon }
// ---- inlined from registry/components/keyframery/primitives/input.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesInput<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The focus ring is the outline. It starts 10px out and 0px wide and closes in onto the field
   on a spring, easing from its resting colour to its focus colour as it lands, while the hairline
   (a box-shadow) changes colour on a short clock of its own. On blur it lets go fast. Give the
   outline a strong colour at rest and a soft one on focus: `outline-ring focus-visible:outline-[3px] focus-visible:outline-ring/30`.
   The 10px close-in and the long spring scale with --kf-flourish; at 0 the ring simply fades on. */
const ringMotionPrimitivesInput =
  "outline-offset-[calc(10px*var(--kf-flourish,1))] " +
  "[transition:outline-offset_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--kf-speed,1)),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] " +
  "motion-reduce:[transition:none]!"

function Input({ className, ...props }: React.ComponentProps<typeof InputPart>) {
  return (
    <InputPart className={withClassPrimitivesInput(
      cn(
        ringMotionPrimitivesInput, "focus-visible:outline-offset-0 focus-visible:[transition:outline-offset_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-width_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-color_calc((150ms+550ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
      ),
      className,
    )} {...props} />
  )
}

/* In a group the ring belongs to the group and follows the input's focus. */
function InputGroupPrimitivesInput({ className, ...props }: React.ComponentProps<typeof InputGroupPart>) {
  return (
    <InputGroupPart
      className={withClassPrimitivesInput(
        cn(
          ringMotionPrimitivesInput, "has-[input:focus-visible]:outline-offset-0 has-[input:focus-visible]:[transition:outline-offset_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-width_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-color_calc((150ms+550ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Only in the page while there is text to clear: it pops in, and presses with a pop release.
   The pop (scale, turn) and the press scale with --kf-flourish; at 0 it fades in. */
function InputClear({ className, ...props }: React.ComponentProps<typeof InputClearPart>) {
  return (
    <InputClearPart
      className={withClassPrimitivesInput(
        cn(
          "[transition:scale_calc(300ms*var(--kf-speed,1))_var(--ease-pop),opacity_calc(200ms*var(--kf-speed,1))_var(--ease-house),rotate_calc(300ms*var(--kf-speed,1))_var(--ease-pop),color_calc(150ms*var(--kf-speed,1)),background-color_calc(150ms*var(--kf-speed,1))]",
          "starting:scale-[calc(1-0.5*var(--kf-flourish,1))] starting:rotate-[calc(-45deg*var(--kf-flourish,1))] starting:opacity-0 active:scale-[calc(1-0.15*var(--kf-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Input, InputClear, InputGroupPrimitivesInput }
// ---- inlined from registry/components/keyframery/input.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassInput<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The field look: a hairline and a small drop shadow. The hairline's colour is one
   variable, so hover, focus and invalid each change a single value. The focus ring is the
   outline; the primitive makes it close in on a spring. */
const fieldBox =
  "rounded-[var(--input-radius,10px)] bg-[var(--input-surface,var(--background))] text-[13px] " +
  "outline-0 outline-[color:var(--input-focus,var(--ring))] aria-invalid:outline-[color:var(--input-invalid,var(--destructive))] " +
  "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)] " +
  "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)] " +
  "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)]"

function InputInput({ speed, className, ...props }: React.ComponentProps<typeof Input> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <Input
        className={withClassInput(
          cn(
            fieldBox,
            "h-[var(--input-height,2.25rem)] w-full min-w-0 px-3 text-[color:var(--input-ink,var(--foreground))] placeholder:text-[color:var(--input-hint,color-mix(in_oklab,var(--muted-foreground)_70%,transparent))]",
            "focus-visible:outline-[3px] focus-visible:outline-[color:color-mix(in_oklab,var(--input-focus,var(--ring))_30%,transparent)] focus-visible:[--field-line:var(--input-focus,var(--ring))] dark:focus-visible:[--field-line:var(--input-focus,var(--ring))]",
            "aria-invalid:focus-visible:outline-[color:color-mix(in_oklab,var(--input-invalid,var(--destructive))_30%,transparent)] aria-invalid:[--field-line:var(--input-invalid,var(--destructive))] dark:aria-invalid:[--field-line:var(--input-invalid,var(--destructive))]",
            "data-readonly:bg-muted/50",
            "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:text-muted-foreground data-disabled:[--field-line:rgb(0_0_0/0.06)] dark:data-disabled:[--field-line:rgb(255_255_255/0.06)]",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

/* The group is the field: text, icons and buttons sit around the input inside one box,
   and the input gives up its own. The ring follows the input's focus, not a button's. */
function InputGroupInput2({ className, ...props }: React.ComponentProps<typeof InputGroupPrimitivesInput>) {
  return (
    <InputGroupPrimitivesInput
      className={withClassInput(
        cn(
          fieldBox,
          "flex h-[var(--input-height,2.25rem)] w-full min-w-0 cursor-text items-center gap-2 px-3 text-muted-foreground select-none",
          "[&_svg]:size-4 [&_svg]:shrink-0",
          "has-[input:focus-visible]:outline-[3px] has-[input:focus-visible]:outline-[color:color-mix(in_oklab,var(--input-focus,var(--ring))_30%,transparent)] has-[input:focus-visible]:[--field-line:var(--input-focus,var(--ring))] dark:has-[input:focus-visible]:[--field-line:var(--input-focus,var(--ring))]",
          "has-aria-invalid:outline-[color:var(--input-invalid,var(--destructive))] has-aria-invalid:has-[input:focus-visible]:outline-[color:color-mix(in_oklab,var(--input-invalid,var(--destructive))_30%,transparent)] has-aria-invalid:[--field-line:var(--input-invalid,var(--destructive))] dark:has-aria-invalid:[--field-line:var(--input-invalid,var(--destructive))]",
          "data-readonly:bg-muted/50",
          "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:[--field-line:rgb(0_0_0/0.06)] dark:data-disabled:[--field-line:rgb(255_255_255/0.06)]",
          "*:data-[slot=input]:h-full! *:data-[slot=input]:flex-1 *:data-[slot=input]:rounded-none! *:data-[slot=input]:bg-transparent! *:data-[slot=input]:px-0! *:data-[slot=input]:[box-shadow:none]! *:data-[slot=input]:outline-0! *:data-[slot=input]:select-text",
        ),
        className,
      )}
      {...props}
    />
  )
}

function InputClearInput({
  className,
  children,
  ...props
}: React.ComponentProps<typeof InputClear>) {
  return (
    <InputClear
      className={withClassInput(
        cn(
          "-mr-1.5 grid size-6 shrink-0 cursor-pointer place-items-center rounded-[7px] text-muted-foreground outline-none",
          "hover:bg-foreground/[0.06] hover:text-foreground",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "[&_svg]:size-3.5",
        ),
        className,
      )}
      {...props}
    >
      {children ?? (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m4.5 4.5 7 7m0-7-7 7" />
        </svg>
      )}
    </InputClear>
  )
}

export { InputInput, InputClearInput, InputGroupInput2, createInputController }
// ---- inlined from registry/components/keyframery/primitives/textarea.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesTextarea<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The focus ring is the outline. It starts 10px out and 0px wide and closes in onto the box
   on a spring, easing from its resting colour to its focus colour as it lands. On blur it lets
   go fast. Give the outline a strong colour at rest and a soft one on focus: `outline-ring focus-visible:outline-[3px] focus-visible:outline-ring/30`.
   The 10px close-in scales with --kf-flourish; at 0 the ring simply fades in on the box. */
function Textarea({ className, ...props }: React.ComponentProps<typeof TextareaPart>) {
  return (
    <TextareaPart
      className={withClassPrimitivesTextarea(
        cn(
          "outline-offset-[calc(10px*var(--kf-flourish,1))] focus-visible:outline-offset-0",
          "[transition:outline-offset_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--kf-speed,1)),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] focus-visible:[transition:outline-offset_calc(900ms*var(--kf-speed,1))_var(--ease-spring),outline-width_calc(900ms*var(--kf-speed,1))_var(--ease-spring),outline-color_calc(700ms*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Textarea }
// ---- inlined from registry/components/keyframery/textarea.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassTextarea<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The field look, with room for a few lines. It grows with its text between
   min-height and max-height, then scrolls. Pass autoResize={false} for a fixed box. */
function TextareaTextarea({
  speed,
  className,
  autoResize = true,
  ...props
}: React.ComponentProps<typeof Textarea> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <Textarea
        autoResize={autoResize}
        className={withClassTextarea(
          cn(
            "block max-h-[var(--textarea-max-height,220px)] min-h-[var(--textarea-min-height,76px)] w-full min-w-0 resize-none rounded-[var(--textarea-radius,10px)] bg-[var(--textarea-face,var(--background))] px-3 py-2 text-[13px] leading-5 text-[color:var(--textarea-ink,var(--foreground))] placeholder:text-[color:var(--textarea-ink,color-mix(in_oklab,var(--muted-foreground)_70%,transparent))]",
            "outline-0 outline-[color:var(--textarea-ring,var(--ring))] aria-invalid:outline-destructive focus-visible:outline-[3px] focus-visible:outline-[color:color-mix(in_oklab,var(--textarea-ring,var(--ring))_30%,transparent)] aria-invalid:focus-visible:outline-destructive/30",
            "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)]",
            "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)]",
            "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)]",
            "focus-visible:[--field-line:var(--textarea-ring,var(--ring))] dark:focus-visible:[--field-line:var(--textarea-ring,var(--ring))]",
            "aria-invalid:[--field-line:var(--destructive)] dark:aria-invalid:[--field-line:var(--destructive)]",
            "data-readonly:bg-[var(--textarea-face,color-mix(in_oklab,var(--muted)_50%,transparent))]",
            "data-disabled:cursor-not-allowed data-disabled:bg-[var(--textarea-face,var(--muted))] data-disabled:text-[color:var(--textarea-ink,var(--muted-foreground))] data-disabled:[--field-line:rgb(0_0_0/0.06)] dark:data-disabled:[--field-line:rgb(255_255_255/0.06)]",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

export { TextareaTextarea, createInputController2 }
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function InputGroup({ speed, className, ...props }: React.ComponentProps<typeof InputGroupPrimitivesInputGroup> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <InputGroupPrimitivesInputGroup
        className={withClass(
          cn(
            "flex min-h-9 w-full min-w-0 items-center rounded-[var(--input-group-radius,10px)] bg-[var(--input-group-face,var(--background))] text-[length:var(--input-group-font,13px)] text-[color:var(--input-group-ink,var(--foreground))]",
            "has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-end]]:flex-col data-multiline:flex-col",
            "outline-0 outline-ring data-focus-visible:outline-[3px] data-focus-visible:outline-ring/30",
            "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)]",
            "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)]",
            "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)]",
            "data-focus-visible:[--field-line:var(--ring)] dark:data-focus-visible:[--field-line:var(--ring)]",
            "data-invalid:outline-destructive data-invalid:data-focus-visible:outline-destructive/30 data-invalid:[--field-line:var(--destructive)] dark:data-invalid:[--field-line:var(--destructive)]",
            "data-disabled:cursor-not-allowed data-disabled:bg-muted data-disabled:[--field-line:rgb(0_0_0/0.06)] dark:data-disabled:[--field-line:rgb(255_255_255/0.06)]",
            /* The control gives up its own field look to the group. */
            "*:data-[slot=input]:h-[var(--input-group-height,2.25rem)] *:data-[slot=input]:flex-1 *:data-[slot=input]:self-stretch *:data-[slot=input]:rounded-none! *:data-[slot=input]:bg-transparent! *:data-[slot=input]:[box-shadow:none]! *:data-[slot=input]:outline-0!",
            "*:data-[slot=textarea]:w-full *:data-[slot=textarea]:min-h-[64px] *:data-[slot=textarea]:rounded-none! *:data-[slot=textarea]:bg-transparent! *:data-[slot=textarea]:py-2.5 *:data-[slot=textarea]:[box-shadow:none]! *:data-[slot=textarea]:outline-0!",
            "has-[>[data-align=inline-start]]:*:data-[slot=input]:ps-1.5 has-[>[data-align=inline-end]]:*:data-[slot=input]:pe-1.5",
            "has-[>[data-align=block-start]]:*:data-[slot=textarea]:pt-1 has-[>[data-align=block-end]]:*:data-[slot=textarea]:pb-1",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function InputGroupAddon({ className, ...props }: React.ComponentProps<typeof InputGroupAddonPrimitivesInputGroup>) {
  return (
    <InputGroupAddonPrimitivesInputGroup
      className={withClass(
        cn(
          "flex shrink-0 cursor-text items-center gap-2 text-[length:var(--input-group-font,13px)] leading-none text-[color:var(--input-group-muted,var(--muted-foreground))] select-none",
          "[&>svg]:size-4 [&>svg]:shrink-0 group-data-focused/input-group:[&>svg]:text-[color:var(--input-group-ink,var(--foreground))]",
          "group-data-disabled/input-group:opacity-50",
          "data-[align=inline-start]:ps-3 data-[align=inline-start]:has-[>button]:ps-1.5",
          "data-[align=inline-end]:pe-3 data-[align=inline-end]:has-[>button]:pe-1.5",
          "data-[align=block-start]:w-full data-[align=block-start]:px-[var(--input-group-inset-x,0.75rem)] data-[align=block-start]:pt-2.5",
          "data-[align=block-end]:w-full data-[align=block-end]:px-[var(--input-group-inset-x,0.75rem)] data-[align=block-end]:pb-2.5 data-[align=block-end]:has-[>button]:pe-2 data-[align=block-end]:has-[>button]:pb-2",
        ),
        className,
      )}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<typeof InputGroupTextPrimitivesInputGroup>) {
  return (
    <InputGroupTextPrimitivesInputGroup
      className={withClass("inline-flex items-center gap-1.5 whitespace-nowrap text-[color:var(--input-group-muted,var(--muted-foreground))] [&_svg]:size-4", className)}
      {...props}
    />
  )
}

function InputGroupCount({ className, ...props }: React.ComponentProps<typeof InputGroupCountPrimitivesInputGroup>) {
  return (
    <InputGroupCountPrimitivesInputGroup
      className={withClass(
        cn(
          "text-[12px] leading-4 text-[color:var(--input-group-muted,var(--muted-foreground))]",
          "[transition:color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] data-near-limit:text-destructive motion-reduce:[transition:none]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Keyframery's Input, for a group. */
function InputGroupInput({ className, ...props }: React.ComponentProps<typeof InputInput>) {
  return <InputInput className={withClass("min-w-0 text-[length:var(--input-group-font,var(--input-font,13px))] text-[color:var(--input-group-ink,var(--input-ink,var(--foreground)))]", className)} {...props} />
}

/* Keyframery's Textarea, for a group. It still grows with its text. */
function InputGroupTextarea({ className, ...props }: React.ComponentProps<typeof TextareaTextarea>) {
  return <TextareaTextarea className={withClass("resize-none text-[length:var(--input-group-font,var(--textarea-font,13px))] text-[color:var(--input-group-ink,var(--textarea-ink,var(--foreground)))]", className)} {...props} />
}

type InputGroupButtonSize = "xs" | "sm" | "icon-xs" | "icon-sm"

const buttonSizes: Record<InputGroupButtonSize, { size: "sm" | "icon-sm"; className: string }> = {
  xs: { size: "sm", className: "h-6 rounded-[7px] px-2 text-[12px]" },
  sm: { size: "sm", className: "" },
  "icon-xs": { size: "icon-sm", className: "size-6 rounded-[7px]" },
  "icon-sm": { size: "icon-sm", className: "" },
}

/* Keyframery's Button, sized for a group: `xs` (24px) by default, ghost unless you pick a variant. */
function InputGroupButton({
  size = "xs",
  variant = "ghost",
  className,
  type = "button",
  ...props
}: Omit<React.ComponentProps<typeof ButtonButton>, "size"> & { size?: InputGroupButtonSize }) {
  return (
    <ButtonButton
      type={type}
      variant={variant}
      size={buttonSizes[size].size}
      data-size={size}
      className={withClass(buttonSizes[size].className, className)}
      {...props}
    />
  )
}

export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupCount, InputGroupInput, InputGroupText, InputGroupTextarea }

export default InputGroup
