"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { type ChangeDetails, createChange, createRovingFocus, definePrimitive, type StateOf } from "@ui-sdk/core"
import { type PartProps, usePart, usePrimitive } from "@ui-sdk/react/primitive"

// ---- inlined from registry/components/keyframery/core/stepper-core.ts ----
type StepperStepState = "complete" | "current" | "upcoming" | "error"

/** One step. */
type StepperStepCoreStepperCore = {
  /** Unique, and what `value` holds while this step is current. */
  value: string
  /** The step's name: "Shipping". */
  label: string
  /** A line under the name. */
  description?: string
  /** Something on this step needs fixing. Shown as the error state wherever the step is. */
  error?: boolean
  /** Can't be chosen. */
  disabled?: boolean
}

/* "previous-press", "next-press" and "imperative" aren't in the shared vocabulary. */
type StepperValueChangeReason = "item-press" | "previous-press" | "next-press" | "imperative"

type StepperOptions = {
  /** The steps, in order. */
  steps?: readonly StepperStepCoreStepperCore[]
  /** The current step's value, controlled. */
  value?: string
  /** The current step at first, when uncontrolled. Defaults to the first step. */
  defaultValue?: string
  /** Runs when the current step wants to change. `details.cancel()` stays put, like a step that doesn't validate. */
  onValueChange?: (value: string, details: ChangeDetails<StepperValueChangeReason>) => void
  /** The steps that are done. Defaults to every step before the furthest one reached. Pass every value for a finished flow. */
  completed?: string[]
  /** Steps are buttons people can choose (the default). Off, the stepper is a read-only progress strip. */
  interactive?: boolean
  /** Forward only through `next`; back to any step already reached (the default). Off, any step can be chosen. */
  linear?: boolean
  /** "horizontal" (the default) or "vertical". */
  orientation?: "horizontal" | "vertical"
}

type StepperSummary = { value: string; label: string; state: StepperStepState }

type StepperState = {
  steps: readonly StepperStepCoreStepperCore[]
  value: string
  /** The furthest step reached, by index. */
  reached: number
  completed: string[] | undefined
  interactive: boolean
  linear: boolean
  orientation: "horizontal" | "vertical"
  /** Which way the last move went, for panels that arrive from that side. */
  direction: "forward" | "backward"
  /** The step with the tab stop. */
  focused: string | null
  /** Every step with its state, for agents and for anyone reading the state. */
  progress: StepperSummary[]
}

const indexOf = (state: Pick<StepperState, "steps">, value: string | null | undefined) =>
  state.steps.findIndex((step) => step.value === value)

/** A step's state: error wins, then current, then complete, else upcoming. */
function stepState(state: StepperState, value: string): StepperStepState {
  const index = indexOf(state, value)
  const step = state.steps[index]
  if (!step) return "upcoming"
  if (step.error) return "error"
  if (value === state.value) return "current"
  if (state.completed) return state.completed.includes(value) ? "complete" : "upcoming"
  return index < state.reached ? "complete" : "upcoming"
}

/** Whether someone can go to this step now. */
function reachable(state: StepperState, value: string) {
  const index = indexOf(state, value)
  const step = state.steps[index]
  if (!state.interactive || !step || step.disabled) return false
  if (!state.linear) return true
  return index <= state.reached || (state.completed?.includes(value) ?? false)
}

const progressOf = (state: StepperState): StepperSummary[] =>
  state.steps.map((step) => ({ value: step.value, label: step.label, state: stepState(state, step.value) }))

const stepper = definePrimitive({
  name: "stepper",
  options: {
    steps: "value",
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
    completed: "list",
    interactive: "boolean",
    linear: "boolean",
    orientation: "string",
  },
  state: (options: StepperOptions): StepperState => {
    const steps = options.steps ?? []
    const value = options.value ?? options.defaultValue ?? steps[0]?.value ?? ""
    const base: StepperState = {
      steps,
      value,
      reached: Math.max(0, steps.findIndex((step) => step.value === value)),
      completed: options.completed,
      interactive: options.interactive ?? true,
      linear: options.linear ?? true,
      orientation: options.orientation ?? "horizontal",
      direction: "forward",
      focused: null,
      progress: [],
    }
    return { ...base, progress: progressOf(base) }
  },
  sync: (options) => ({
    steps: options.steps ?? [],
    completed: options.completed,
    interactive: options.interactive ?? true,
    linear: options.linear ?? true,
    orientation: options.orientation ?? "horizontal",
    ...(options.value === undefined ? {} : { value: options.value }),
  }),
  controlled: ["value", "progress"],
  api: (context) => {
    const { store } = context
    const change = createChange(context)

    /* However the value or the steps change (a click, a controlled parent, new data), keep how far
       someone got, which way they went and every step's state current. */
    let from = { value: store.get().value, steps: store.get().steps, completed: store.get().completed }
    context.onDestroy(
      store.subscribe(() => {
        const state = store.get()
        if (state.value === from.value && state.steps === from.steps && state.completed === from.completed) return
        const before = indexOf({ steps: from.steps }, from.value)
        const now = indexOf(state, state.value)
        from = { value: state.value, steps: state.steps, completed: state.completed }
        const next = { ...state, reached: Math.max(state.reached, now), direction: now < before ? ("backward" as const) : ("forward" as const) }
        store.set({ reached: next.reached, direction: next.direction, progress: progressOf(next) })
      }),
    )

    const roving = createRovingFocus(context, {
      slot: "step",
      key: "focused",
      orientation: () => store.get().orientation,
      preferred: (step) => step.key === store.get().value,
      claims: (state, step) => step.key === state.value,
    })

    const go = (value: string, reason: StepperValueChangeReason, event?: Event) => {
      const state = store.get()
      if (value === state.value || indexOf(state, value) < 0) return false
      return change("value", value, { reason, event })
    }

    return {
      roving,
      /** Goes to a step, by value or label, if it can be reached now. */
      goTo(step: string, event?: Event) {
        const state = store.get()
        const lower = step.trim().toLowerCase()
        const value = state.steps.find((entry) => entry.value === step || entry.label.toLowerCase() === lower)?.value ?? step
        if (!reachable(state, value)) return false
        return go(value, "item-press", event)
      },
      /** Goes on to the next step (in a linear stepper, the only way forward). */
      next(event?: Event) {
        const state = store.get()
        if (!state.interactive) return false
        const following = state.steps.slice(indexOf(state, state.value) + 1).find((step) => !step.disabled)
        return following ? go(following.value, "next-press", event) : false
      },
      /** Goes back to the step before. */
      previous(event?: Event) {
        const state = store.get()
        if (!state.interactive) return false
        const before = state.steps.slice(0, Math.max(0, indexOf(state, state.value))).reverse().find((step) => !step.disabled)
        return before ? go(before.value, "previous-press", event) : false
      },
      /** The steps, for agents to choose from. */
      items() {
        return store.get().steps.map((step) => ({ value: step.value, label: step.label }))
      },
      /** @internal */
      stateOf: (state: StepperState, value: string) => stepState(state, value),
      /** @internal */
      reachable: (state: StepperState, value: string) => reachable(state, value),
    }
  },
  slots: (slot) => ({
    root: slot<{}, { value: string; orientation: "horizontal" | "vertical"; direction: "forward" | "backward"; interactive: boolean }>({
      role: "group",
      state: (state) => ({ value: state.value, orientation: state.orientation, direction: state.direction, interactive: state.interactive }),
      attrs: (state) => ({
        "data-orientation": state.orientation,
        "data-direction": state.direction,
        "data-interactive": state.interactive ? "" : undefined,
      }),
    }),
    list: slot<{}, { orientation: "horizontal" | "vertical"; steps: readonly StepperStepCoreStepperCore[] }>({
      state: (state) => ({ orientation: state.orientation, steps: state.steps }),
      attrs: (state) => ({ "data-orientation": state.orientation }),
    }),
    /* One step's place in the list: indicator, text and the connector to the next step. */
    item: slot<{ value: string }, { state: StepperStepState; index: number; last: boolean; orientation: "horizontal" | "vertical" }>({
      props: { value: "string" },
      state: (state, part) => ({
        state: part.api.stateOf(state, part.key),
        index: indexOf(state, part.key),
        last: indexOf(state, part.key) === state.steps.length - 1,
        orientation: state.orientation,
      }),
      attrs: (state, part) => ({
        "data-state": part.api.stateOf(state, part.key),
        "data-orientation": state.orientation,
        "data-last": indexOf(state, part.key) === state.steps.length - 1 ? "" : undefined,
        "aria-current": !state.interactive && state.value === part.key ? "step" : undefined,
      }),
    }),
    /* The step itself: a button in an interactive stepper, plain text in a progress strip. */
    step: slot<{ value: string }, { state: StepperStepState; index: number; reachable: boolean; interactive: boolean }>({
      props: { value: "string" },
      role: (state) => (state.interactive ? "button" : "none"),
      roles: ["button", "none"],
      focus: (state) => (state.interactive ? "roving" : { none: "A read-only progress strip takes no focus." }),
      keys: (state) => (state.orientation === "vertical" ? ["ArrowUp", "ArrowDown", "Home", "End"] : ["ArrowLeft", "ArrowRight", "Home", "End"]),
      state: (state, part) => ({
        state: part.api.stateOf(state, part.key),
        index: indexOf(state, part.key),
        reachable: part.api.reachable(state, part.key),
        interactive: state.interactive,
      }),
      attrs: (state, part) => ({
        type: state.interactive ? "button" : undefined,
        tabindex: state.interactive ? part.api.roving.tabIndex(state, part) : undefined,
        "aria-current": state.interactive && state.value === part.key ? "step" : undefined,
        "aria-disabled": state.interactive && !part.api.reachable(state, part.key) ? "true" : undefined,
        "data-state": part.api.stateOf(state, part.key),
        "data-reachable": part.api.reachable(state, part.key) ? "" : undefined,
      }),
      press: ({ api, key }, event) => void api.goTo(key, event),
      on: {
        keydown: (event, { el, api, store }) => {
          if (el && store.get().interactive) api.roving.keydown(event as KeyboardEvent, el)
        },
      },
      bind: (el, part) => part.api.roving.bind(el, part),
    }),
    indicator: slot<{ value: string }, { state: StepperStepState; index: number }>({
      props: { value: { kind: "string", from: "item" } },
      state: (state, part) => ({ state: part.api.stateOf(state, part.key), index: indexOf(state, part.key) }),
      attrs: (state, part) => ({ "aria-hidden": "true", "data-state": part.api.stateOf(state, part.key) }),
    }),
    title: slot({}),
    description: slot({}),
    /* The line to the next step. `data-filled` once the next step is reached, so it can draw itself. */
    connector: slot<{ value: string }, { filled: boolean }>({
      props: { value: { kind: "string", from: "item" } },
      present: (state, part) => indexOf(state, part.key) < state.steps.length - 1,
      state: (state, part) => {
        const next = state.steps[indexOf(state, part.key) + 1]
        return { filled: !!next && ["complete", "current"].includes(part.api.stateOf(state, next.value)) }
      },
      attrs: (state, part) => {
        const next = state.steps[indexOf(state, part.key) + 1]
        const filled = !!next && ["complete", "current"].includes(part.api.stateOf(state, next.value))
        return { "aria-hidden": "true", "data-filled": filled ? "" : undefined, "data-orientation": state.orientation }
      },
    }),
    /* A step's content, shown while it is current. `data-direction` says which way the move went. */
    panel: slot<{ value: string }, { direction: "forward" | "backward" }>({
      props: { value: "string" },
      present: (state, part) => state.value === part.key,
      state: (state) => ({ direction: state.direction }),
      attrs: (state) => ({ "data-direction": state.direction, "data-orientation": state.orientation }),
    }),
  }),
  agent: { actions: ["goTo", "next", "previous"], closed: true, items: (api) => api.items() },
})

export { stepper, StepperOptions, StepperStepCoreStepperCore, StepperStepState, StepperSummary }
// ---- inlined from registry/components/keyframery/primitives/stepper.tsx ----
/* UI SDK parts take a class name or a function of the part's state. Keep both working. */
function withClassPrimitivesStepper<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes = "@keyframes kf-stepper-check{from{stroke-dashoffset:1}}"

type StepperProps = StepperOptions & Omit<PartProps<"div", StateOf<typeof stepper, "root">>, "defaultValue">

/* The stepper. Put a `StepperList` (it renders every step from `steps` unless you give it items) and
   any `StepperPanel`s inside. */
function StepperPrimitivesStepper({ steps, value, defaultValue, onValueChange, completed, interactive, linear, orientation, ...props }: StepperProps) {
  const handle = usePrimitive(stepper, { steps, value, defaultValue, onValueChange, completed, interactive, linear, orientation })
  const root = usePart(handle, "root", {}, props, "div")
  return (
    <>
      <style href="kf-stepper" precedence="default">
        {keyframes}
      </style>
      {root}
    </>
  )
}

/* The ordered list of steps. Its children can be a function of the steps; without children it
   renders each one bare (indicator, title, description, connector). */
function StepperListPrimitivesStepper({ className, children, ...props }: PartProps<"ol", StateOf<typeof stepper, "list">>) {
  return usePart(
    stepper,
    "list",
    {},
    {
      ...props,
      className,
      children:
        children ??
        ((state) =>
          state.steps.map((step) => (
            <StepperItemPrimitivesStepper key={step.value} value={step.value}>
              <StepperStepPrimitivesStepper value={step.value}>
                <StepperIndicatorPrimitivesStepper value={step.value} />
                <span>
                  <StepperTitlePrimitivesStepper>{step.label}</StepperTitlePrimitivesStepper>{" "}
                  {step.description && <StepperDescriptionPrimitivesStepper>{step.description}</StepperDescriptionPrimitivesStepper>}
                </span>
              </StepperStepPrimitivesStepper>
              <StepperConnectorPrimitivesStepper value={step.value} />
            </StepperItemPrimitivesStepper>
          ))),
    },
    "ol",
  )
}

function StepperItemPrimitivesStepper({ className, ...props }: { value: string } & PartProps<"li", StateOf<typeof stepper, "item">>) {
  return usePart(stepper, "item", { value: props.value }, { ...props, className }, "li")
}

/* The step: a button in an interactive stepper, a span in a progress strip. */
function StepperStepPrimitivesStepper({ value, className, ...props }: { value: string } & PartProps<"button", StateOf<typeof stepper, "step">>) {
  return usePart(
    stepper,
    "step",
    { value },
    {
      ...props,
      className: withClassPrimitivesStepper("transition-[scale] duration-[calc(240ms*var(--kf-speed,1))] ease-pop data-reachable:active:scale-[calc(1-0.03*var(--kf-flourish,1))] motion-reduce:transition-none!", className),
    },
    "button",
  )
}

/* The number, or once finished a check that draws itself. With no children it renders both and lets
   `data-state` choose. */
function StepperIndicatorPrimitivesStepper({ value, className, children, ...props }: { value?: string } & PartProps<"span", StateOf<typeof stepper, "indicator">>) {
  return usePart(
    stepper,
    "indicator",
    (value === undefined ? {} : { value }) as { value: string },
    {
      ...props,
      className: withClassPrimitivesStepper(
        cn(
          "relative grid place-items-center *:[grid-area:1/1]",
          "transition-[background-color,color,box-shadow,scale] duration-[calc(420ms*var(--kf-speed,1))] ease-pop",
          "data-[state=current]:animate-none data-[state=complete]:[&_[data-check]]:opacity-100",
          "motion-reduce:transition-none!",
        ),
        className,
      ),
      children:
        children ??
        ((state) => (
          <>
            <span
              className={cn(
                "tabular-nums transition-[opacity,scale,filter] duration-[calc(260ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!",
                state.state === "complete" || state.state === "error" ? "scale-[calc(1-0.5*var(--kf-flourish,1))] opacity-0 blur-[calc(2px*var(--kf-flourish,1))]" : "",
              )}
            >
              {state.index + 1}
            </span>
            {state.state === "complete" && (
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="size-3.5">
                <path
                  d="M3.5 8.5 6.5 11.5 12.5 4.75"
                  pathLength={1}
                  className="[stroke-dasharray:1] animate-[kf-stepper-check_calc(320ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(120ms*var(--kf-speed,1)*var(--kf-flourish,1))_backwards] motion-reduce:animate-none"
                />
              </svg>
            )}
            {state.state === "error" && (
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden className="size-3.5">
                <path d="M8 4.5v4.25" />
                <path d="M8 11.5h.01" />
              </svg>
            )}
          </>
        )),
    },
    "span",
  )
}

function StepperTitlePrimitivesStepper({ className, ...props }: PartProps<"span">) {
  return usePart(stepper, "title", {}, { ...props, className }, "span")
}

function StepperDescriptionPrimitivesStepper({ className, ...props }: PartProps<"span">) {
  return usePart(stepper, "description", {}, { ...props, className }, "span")
}

/* The line to the next step. Its `::after` is the fill: give it a colour and it draws itself from
   the start (left, or the top in a vertical stepper) once the next step is reached. */
function StepperConnectorPrimitivesStepper({ value, className, ...props }: { value?: string } & PartProps<"span", StateOf<typeof stepper, "connector">>) {
  return usePart(
    stepper,
    "connector",
    (value === undefined ? {} : { value }) as { value: string },
    {
      ...props,
      className: withClassPrimitivesStepper(
        cn(
          "relative overflow-hidden after:absolute after:inset-0 after:content-['']",
          "after:origin-left rtl:after:origin-right after:scale-x-0 data-[orientation=vertical]:after:origin-top data-[orientation=vertical]:after:scale-x-100 data-[orientation=vertical]:after:scale-y-0",
          "after:transition-[scale] after:duration-[calc(300ms*var(--kf-speed,1))] after:ease-house",
          "data-filled:after:scale-x-100 data-[orientation=vertical]:data-filled:after:scale-y-100 data-filled:after:duration-[calc(560ms*var(--kf-speed,1))]",
          "motion-reduce:after:transition-none!",
        ),
        className,
      ),
    },
    "span",
  )
}

/* A step's content, shown while it is current. It arrives from the side someone moved toward. */
function StepperPanelPrimitivesStepper({ value, className, ...props }: { value: string } & PartProps<"div", StateOf<typeof stepper, "panel">>) {
  return usePart(
    stepper,
    "panel",
    { value },
    {
      ...props,
      className: withClassPrimitivesStepper(
        cn(
          "transition-[opacity,translate,filter] duration-[calc(460ms*var(--kf-speed,1))] ease-spring",
          "starting:opacity-0 starting:blur-[calc(6px*var(--kf-flourish,1))]",
          "data-[direction=forward]:starting:translate-x-[calc(2rem*var(--kf-flourish,1))] data-[direction=backward]:starting:-translate-x-[calc(2rem*var(--kf-flourish,1))]",
          "data-[orientation=vertical]:data-[direction=forward]:starting:translate-x-0 data-[orientation=vertical]:data-[direction=forward]:starting:translate-y-[calc(1.5rem*var(--kf-flourish,1))]",
          "data-[orientation=vertical]:data-[direction=backward]:starting:translate-x-0 data-[orientation=vertical]:data-[direction=backward]:starting:-translate-y-[calc(1.5rem*var(--kf-flourish,1))]",
          "motion-reduce:transition-none!",
        ),
        className,
      ),
    },
    "div",
  )
}

export { StepperPrimitivesStepper, StepperConnectorPrimitivesStepper, StepperDescriptionPrimitivesStepper, StepperIndicatorPrimitivesStepper, StepperItemPrimitivesStepper, StepperListPrimitivesStepper, StepperPanelPrimitivesStepper, StepperStepPrimitivesStepper, StepperTitlePrimitivesStepper }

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

/* UI SDK parts take a class name or a function of the part's state. Keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Stepper({ speed, className, ...props }: React.ComponentProps<typeof StepperPrimitivesStepper> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <StepperPrimitivesStepper className={withClass("group/stepper @container/stepper flex w-full min-w-0 flex-col gap-6", className)} {...props} />
    </Speed>
  )
}

function StepperItem({ className, ...props }: React.ComponentProps<typeof StepperItemPrimitivesStepper>) {
  return (
    <StepperItemPrimitivesStepper
      className={withClass(
        cn(
          "group/item relative flex min-w-0",
          /* Horizontal: equal columns; the indicator on top with the line running from it to the next
             step, the words underneath. */
          "data-[orientation=horizontal]:flex-1 data-[orientation=horizontal]:flex-col data-[orientation=horizontal]:pr-3 data-[orientation=horizontal]:data-last:w-max data-[orientation=horizontal]:data-last:max-w-[40%] data-[orientation=horizontal]:data-last:flex-none data-[orientation=horizontal]:data-last:pr-2",
          /* Vertical: the line hangs under the indicator, down to the next step. */
          "data-[orientation=vertical]:flex-col data-[orientation=vertical]:pb-6 data-[orientation=vertical]:data-last:pb-0",
        ),
        className,
      )}
      {...props}
    />
  )
}

function StepperStep({ className, ...props }: React.ComponentProps<typeof StepperStepPrimitivesStepper>) {
  return (
    <StepperStepPrimitivesStepper
      className={withClass(
        cn(
          "-m-1 flex min-w-0 shrink-0 items-center gap-3 rounded-[10px] p-1 text-left outline-none select-none",
          "group-data-[orientation=vertical]/item:items-start",
          "group-data-[orientation=horizontal]/item:max-w-full group-data-last/item:max-w-none group-data-[orientation=horizontal]/item:flex-col group-data-[orientation=horizontal]/item:items-start group-data-[orientation=horizontal]/item:gap-2.5",
          "focus-visible:ring-2 focus-visible:ring-ring",
          "data-reachable:cursor-pointer aria-disabled:cursor-default",
          "data-reachable:not-aria-[current=step]:hover:[&_[data-slot=stepper-indicator]]:shadow-[inset_0_0_0_1.5px_var(--stepper-accent,var(--primary))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function StepperIndicator({ className, ...props }: React.ComponentProps<typeof StepperIndicatorPrimitivesStepper>) {
  return (
    <StepperIndicatorPrimitivesStepper
      className={withClass(
        cn(
          "size-[var(--stepper-size,1.75rem)] shrink-0 rounded-full text-[12px] leading-none font-medium",
          /* Upcoming: a quiet rim. */
          "bg-background text-[color:var(--stepper-muted,var(--muted-foreground))] shadow-[inset_0_0_0_1px_var(--stepper-track,var(--border))] dark:bg-transparent",
          /* Current: a key ringed in the accent, popping a touch larger (the pop scales with --kf-flourish). */
          "data-[state=current]:scale-[calc(1+0.05*var(--kf-flourish,1))] data-[state=current]:text-[color:var(--stepper-ink,var(--foreground))] data-[state=current]:shadow-[inset_0_0_0_1.5px_var(--stepper-accent,var(--primary)),0_0_0_4px_color-mix(in_oklab,var(--stepper-accent,var(--primary))_12%,transparent)]",
          /* Complete: filled, with the check. */
          "data-[state=complete]:bg-[var(--stepper-accent,var(--primary))] data-[state=complete]:text-primary-foreground data-[state=complete]:shadow-none",
          /* Error. */
          "data-[state=error]:bg-[color-mix(in_oklab,var(--stepper-error,var(--destructive))_12%,transparent)] data-[state=error]:text-[color:var(--stepper-error,var(--destructive))] data-[state=error]:shadow-[inset_0_0_0_1.5px_var(--stepper-error,var(--destructive))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function StepperTitle({ className, ...props }: React.ComponentProps<typeof StepperTitlePrimitivesStepper>) {
  return (
    <StepperTitlePrimitivesStepper
      className={withClass(
        cn(
          "truncate text-[13px] leading-[1.35] font-medium @max-md/stepper:overflow-visible @max-md/stepper:text-clip text-[color:var(--stepper-ink,var(--foreground))] transition-colors duration-[calc(200ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none",
          "group-data-[state=upcoming]/item:text-[color:var(--stepper-muted,var(--muted-foreground))] group-data-[state=error]/item:text-[color:var(--stepper-error,var(--destructive))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function StepperDescription({ className, ...props }: React.ComponentProps<typeof StepperDescriptionPrimitivesStepper>) {
  return (
    <StepperDescriptionPrimitivesStepper
      className={withClass("truncate text-[12px] leading-[1.35] text-[color:var(--stepper-muted,var(--muted-foreground))]", className)}
      {...props}
    />
  )
}

function StepperConnector({ className, ...props }: React.ComponentProps<typeof StepperConnectorPrimitivesStepper>) {
  return (
    <StepperConnectorPrimitivesStepper
      className={withClass(
        cn(
          "rounded-full bg-[var(--stepper-track,var(--border))] after:rounded-full after:bg-[var(--stepper-accent,var(--primary))]",
          "data-[orientation=horizontal]:absolute data-[orientation=horizontal]:top-[calc(var(--stepper-size,1.75rem)/2-0.75px)] data-[orientation=horizontal]:right-[10px] data-[orientation=horizontal]:left-[calc(var(--stepper-size,1.75rem)+10px)] @max-md/stepper:data-[orientation=horizontal]:right-[4px] @max-md/stepper:data-[orientation=horizontal]:left-[calc(var(--stepper-size,1.75rem)+4px)] data-[orientation=horizontal]:h-[1.5px]",
          "data-[orientation=vertical]:absolute data-[orientation=vertical]:top-[calc(var(--stepper-size,1.75rem)+6px)] data-[orientation=vertical]:bottom-[6px] data-[orientation=vertical]:left-[calc(var(--stepper-size,1.75rem)/2-0.75px)] data-[orientation=vertical]:w-[1.5px]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The steps from `steps`, with titles and descriptions. Pass children to lay them out yourself. */
function StepperList({ className, children, ...props }: React.ComponentProps<typeof StepperListPrimitivesStepper>) {
  return (
    <StepperListPrimitivesStepper
      className={withClass(
        cn("flex w-full min-w-0 data-[orientation=horizontal]:items-start data-[orientation=vertical]:flex-col"),
        className,
      )}
      {...props}
    >
      {children ??
        ((state) =>
          state.steps.map((step) => (
            <StepperItem key={step.value} value={step.value}>
              <StepperStep value={step.value}>
                <StepperIndicator value={step.value} />
                <span
                  className={cn(
                    "flex min-w-0 max-w-full flex-col gap-0.5 group-data-last/item:max-w-none",
                    /* Narrow and horizontal: only the current step keeps its words. */
                    "@max-md/stepper:group-data-[orientation=horizontal]/stepper:not-group-data-[state=current]/item:sr-only",
                    "group-data-[orientation=vertical]/item:pt-[calc((var(--stepper-size,1.75rem)-18px)/2)]",
                  )}
                >
                  <StepperTitle>{step.label}</StepperTitle>{" "}
                  {step.description && (
                    <StepperDescription className="@max-md/stepper:group-data-[orientation=horizontal]/stepper:hidden">{step.description}</StepperDescription>
                  )}
                </span>
              </StepperStep>
              <StepperConnector value={step.value} />
            </StepperItem>
          )))}
    </StepperListPrimitivesStepper>
  )
}

function StepperPanel({ className, ...props }: React.ComponentProps<typeof StepperPanelPrimitivesStepper>) {
  return <StepperPanelPrimitivesStepper className={withClass("min-w-0 outline-none", className)} {...props} />
}

export { Stepper, StepperConnector, StepperDescription, StepperIndicator, StepperItem, StepperList, StepperPanel, StepperStep, StepperTitle }

export default Stepper
