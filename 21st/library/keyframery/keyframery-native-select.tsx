"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Label as LabelPart } from "@ui-sdk/react/label"
import { type ChangeDetails, createChange, definePrimitive, elements, type StateOf } from "@ui-sdk/core"
import { createParts, type PartProps, usePart } from "@ui-sdk/react/primitive"

// ---- inlined from registry/components/keyframery/primitives/label.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesLabel<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const INVALID = '[aria-invalid="true"],[data-invalid]'

/* UI SDK's label carries no state of its own, so the label watches the control it names (its
   `htmlFor` target, or the control it wraps) and mirrors two facts as attributes for CSS:
   `data-focused` while focus is anywhere inside that control, `data-invalid` while the control, or
   a part of it, is marked invalid. It changes nothing about naming, focus or presses. */
function useControlState(htmlFor: string | undefined) {
  const [node, setNode] = React.useState<HTMLLabelElement | null>(null)
  const [focused, setFocused] = React.useState(false)
  const [invalid, setInvalid] = React.useState(false)

  React.useEffect(() => {
    if (!node) return
    const doc = node.ownerDocument
    const control = () => (htmlFor ? doc.getElementById(htmlFor) : null) ?? node
    const readFocus = () => {
      const active = doc.activeElement
      setFocused(!!active && active !== doc.body && (control().contains(active) || node.contains(active)))
    }
    const readInvalid = () => {
      const el = control()
      setInvalid(el.matches(INVALID) || !!el.querySelector(INVALID))
    }
    readFocus()
    readInvalid()
    doc.addEventListener("focusin", readFocus)
    doc.addEventListener("focusout", readFocus)
    const target = htmlFor ? doc.getElementById(htmlFor) : node
    const observer = new MutationObserver(readInvalid)
    if (target) observer.observe(target, { attributes: true, subtree: true, attributeFilter: ["aria-invalid", "data-invalid"] })
    return () => {
      doc.removeEventListener("focusin", readFocus)
      doc.removeEventListener("focusout", readFocus)
      observer.disconnect()
    }
  }, [node, htmlFor])

  return { setNode, focused, invalid }
}

/* The label's colour shifts on the house ease when its control takes focus or turns invalid. A
   `LabelMarker` inside it pops (ease-pop) at the same moment. */
function LabelPrimitivesLabel({ className, ref, htmlFor, ...props }: React.ComponentProps<typeof LabelPart>) {
  const { setNode, focused, invalid } = useControlState(htmlFor)
  const merged = React.useCallback(
    (el: HTMLLabelElement | null) => {
      setNode(el)
      if (typeof ref === "function") ref(el)
      else if (ref) ref.current = el
    },
    [ref, setNode],
  )
  return (
    <LabelPart
      ref={merged}
      htmlFor={htmlFor}
      data-focused={focused || undefined}
      data-invalid={invalid || undefined}
      className={withClassPrimitivesLabel(
        "group/kf-label transition-[color] duration-[calc(180ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!",
        className,
      )}
      {...props}
    />
  )
}

/* Extra: a required or optional marker. It rests small and quiet, and pops up to full size when
   the control is focused or invalid, and lifts a pixel while invalid. The size change and the lift
   scale with --kf-flourish; at 0 the marker stays full size and only its opacity and colour change. */
function LabelMarkerPrimitivesLabel({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="label-marker"
      className={cn(
        "inline-block origin-left scale-[calc(1-0.18*var(--kf-flourish,1))] opacity-60",
        "transition-[scale,opacity,translate] duration-[calc(420ms*var(--kf-speed,1))] ease-pop",
        "group-data-focused/kf-label:scale-100 group-data-focused/kf-label:opacity-100",
        "group-data-invalid/kf-label:scale-100 group-data-invalid/kf-label:opacity-100 group-data-invalid/kf-label:translate-y-[calc(-1px*var(--kf-flourish,1))]",
        "motion-reduce:transition-none!",
        className,
      )}
      {...props}
    />
  )
}

export { LabelPrimitivesLabel, LabelMarkerPrimitivesLabel }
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

// ---- inlined from registry/components/keyframery/label.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassLabel<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Quiet at rest, full ink while its control has focus, destructive while the control is invalid. */
function Label({ speed, className, ...props }: React.ComponentProps<typeof LabelPrimitivesLabel> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <LabelPrimitivesLabel
        className={withClassLabel(
          cn(
            "inline-flex items-center gap-[var(--label-gap,0.375rem)] text-[length:var(--label-font,13px)] leading-none font-medium text-[color:var(--label-ink,var(--muted-foreground))] select-none",
            "data-focused:text-[color:var(--label-focus,var(--foreground))] data-invalid:text-[color:var(--label-invalid,var(--destructive))]",
            "has-[[data-disabled]]:opacity-50",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

/* A small pill for "Required" or "Optional" that pops when the control is focused or invalid. */
function LabelMarker({ className, ...props }: React.ComponentProps<typeof LabelMarkerPrimitivesLabel>) {
  return (
    <LabelMarkerPrimitivesLabel
      className={cn(
        "rounded-[var(--label-marker-radius,9999px)] bg-[var(--label-marker,var(--muted))] px-1.5 py-[3px] text-[10.5px] leading-none font-medium text-[color:var(--label-marker-ink,var(--muted-foreground))]",
        /* The pop stays on scale, opacity and lift; the colours shift on the house ease. */
        "[transition:scale_calc(420ms*var(--kf-speed,1))_var(--ease-pop),opacity_calc(420ms*var(--kf-speed,1))_var(--ease-pop),translate_calc(420ms*var(--kf-speed,1))_var(--ease-pop),color_calc(180ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(180ms*var(--kf-speed,1))_var(--ease-house)]",
        "motion-reduce:[transition:none]!",
        "group-data-focused/kf-label:bg-[color-mix(in_oklab,var(--label-marker,var(--foreground))_7%,transparent)] group-data-focused/kf-label:text-[color:var(--label-focus,var(--foreground))]",
        "group-data-invalid/kf-label:bg-[color-mix(in_oklab,var(--label-invalid,var(--destructive))_10%,transparent)] group-data-invalid/kf-label:text-[color:var(--label-invalid,var(--destructive))]",
        className,
      )}
      {...props}
    />
  )
}

export { Label, LabelMarker }
// ---- inlined from registry/components/keyframery/core/native-select-core.ts ----
// "input-change" isn't in the shared vocabulary: the browser reports a native pick as a `change` event.
type NativeSelectValueChangeReason = "input-change" | "imperative"

type NativeSelectOptions = {
  /** The chosen option's value, for a controlled select. */
  value?: string
  /** The value it starts with. */
  defaultValue?: string
  /** Called when the chosen option changes: picked in the browser's menu (`"input-change"`) or set from code (`"imperative"`). `details.cancel()` keeps the old one. */
  onValueChange?: (value: string, details: ChangeDetails<NativeSelectValueChangeReason>) => void
  /** `"sm"` is 32px tall, `"default"` 36px. */
  size?: "sm" | "default"
  /** Disables the select. */
  disabled?: boolean
  /** Marks the value as wrong: the select gets `aria-invalid`. */
  invalid?: boolean
}

type NativeSelectState = {
  /** Null until the select is in the page and the browser has said which option it shows. */
  value: string | null
  /** The chosen option's text. */
  label: string
  /** The label before the last change, so a value part can show it leaving. */
  previous: string
  /** Counts changes, so the value part can replay its motion on each one. */
  changes: number
  size: "sm" | "default"
  disabled: boolean
  invalid: boolean
}

const optionLabel = (select: HTMLSelectElement) => select.selectedOptions[0]?.text.trim() ?? ""

const nativeSelect = definePrimitive({
  name: "native-select",
  options: {
    value: "string",
    defaultValue: "string",
    onValueChange: "callback",
    size: "string",
    disabled: "boolean",
    invalid: "boolean",
  },
  controlled: ["value"],
  state: (options: NativeSelectOptions): NativeSelectState => ({
    value: options.value ?? options.defaultValue ?? null,
    label: "",
    previous: "",
    changes: 0,
    size: options.size ?? "default",
    disabled: options.disabled ?? false,
    invalid: options.invalid ?? false,
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { value: options.value }),
    size: options.size ?? "default",
    disabled: options.disabled ?? false,
    invalid: options.invalid ?? false,
  }),
  api: (context) => {
    const change = createChange(context)
    const { store } = context
    const control = () => context.element("control") as HTMLSelectElement | null

    /* The select shows what state says, and state keeps the label of what it shows. A new label
       after the first one counts as a change, from a pick, from code or from a controlled value. */
    const show = () => {
      const select = control()
      if (!select) return
      const { value, label } = store.get()
      if (value === null) {
        store.set({ value: select.value, label: optionLabel(select) })
        return
      }
      if (select.value !== value) select.value = value
      const next = optionLabel(select)
      if (next !== label) store.set(label ? { label: next, previous: label, changes: store.get().changes + 1 } : { label: next })
    }

    return {
      show,
      /** Chooses the option with this value. */
      setValue(value: string) {
        return change("value", value, { reason: "imperative" })
      },
      /** Handles a pick in the browser's menu. A refused or controlled change puts the old option back. */
      pick(event: Event) {
        const select = event.target as HTMLSelectElement
        change("value", select.value, { reason: "input-change", event })
        show()
      },
      focus() {
        control()?.focus()
      },
      /** The options on the page, for an agent. */
      items() {
        return elements<{ value: string }>(context, "option").map((option) => ({
          value: option.key,
          label: option.el.textContent?.trim() || option.key,
        }))
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { disabled: boolean; invalid: boolean }>({
      state: (state) => ({ disabled: state.disabled, invalid: state.invalid }),
      attrs: (state) => ({
        "data-size": state.size,
        "data-disabled": state.disabled ? "" : undefined,
        "data-invalid": state.invalid ? "" : undefined,
      }),
    }),
    control: slot<{}, { value: string | null; disabled: boolean; invalid: boolean }>({
      state: (state) => ({ value: state.value, disabled: state.disabled, invalid: state.invalid }),
      attrs: (state) => ({
        "data-size": state.size,
        disabled: state.disabled ? "" : undefined,
        "aria-invalid": state.invalid ? "true" : undefined,
        "data-placeholder": state.value === "" ? "" : undefined,
      }),
      on: { change: (event, { api }) => api.pick(event) },
      bind: (_el, part) => {
        part.api.show()
        return part.store.subscribe(() => part.api.show())
      },
    }),
    value: slot<{}, { label: string; previous: string; changes: number; placeholder: boolean }>({
      state: (state) => ({
        label: state.label,
        previous: state.previous,
        changes: state.changes,
        placeholder: state.value === "",
      }),
      attrs: (state) => ({
        "aria-hidden": "true",
        "data-placeholder": state.value === "" ? "" : undefined,
        "data-changed": state.changes ? "" : undefined,
      }),
    }),
    icon: slot<{}, { changes: number }>({
      state: (state) => ({ changes: state.changes }),
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    option: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (_state, part) => ({ value: part.key }),
    }),
    optgroup: slot({}),
  }),
  /* The value is always one of its options. */
  agent: { actions: ["setValue"], closed: true, items: (api) => api.items() },
})

export { nativeSelect, NativeSelectOptions, NativeSelectValueChangeReason }
// ---- inlined from registry/components/keyframery/primitives/native-select.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesNativeSelect<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const {
  Root: NativeSelectRoot,
  Control: NativeSelectControlPart,
  Icon: NativeSelectIconPart,
  Option: NativeSelectOptionPart,
  Optgroup: NativeSelectOptGroupPart,
} = createParts(nativeSelect, {
  root: "div",
  control: "select",
  icon: "span",
  option: "option",
  optgroup: "optgroup",
})

const keyframes =
  "@keyframes kf-native-select-in{from{opacity:0;translate:0 .75em;filter:blur(3px)}}" +
  "@keyframes kf-native-select-out{to{opacity:0;translate:0 -.75em;filter:blur(3px)}}" +
  "@keyframes kf-native-select-dip{40%{translate:0 3px}}"

/* The focus ring is the outline: it starts 10px out and closes in on a spring (Keyframery's Input recipe). */
const ringMotion = cn(
  "outline-offset-[calc(10px*var(--kf-flourish,1))] focus-visible:outline-offset-0",
  "[transition:outline-offset_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--kf-speed,1)),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
  "focus-visible:[transition:outline-offset_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-width_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-color_calc((150ms+550ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
  "motion-reduce:[transition:none]!",
)

/* The <select> itself. Its own text is transparent: the value part draws the label. Options get the
   system's colours back, so the menu stays readable where the browser styles it. */
function NativeSelectControl({ className, ...props }: React.ComponentProps<typeof NativeSelectControlPart>) {
  return (
    <NativeSelectControlPart
      className={withClassPrimitivesNativeSelect(
        cn(
          "w-full min-w-0 appearance-none text-transparent", ringMotion,
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The chosen option's label, over the select. Each change replays: the old label rises out, the new
   one rises in. Before the first change it simply sits there. */
function NativeSelectValue({
  className,
  ...props
}: PartProps<"span", StateOf<typeof nativeSelect, "value">>) {
  return usePart(
    nativeSelect,
    "value",
    {},
    {
      ...props,
      className: withClassPrimitivesNativeSelect("pointer-events-none absolute inset-0 grid items-center overflow-hidden *:[grid-area:1/1] *:truncate", className),
      children: (state) => (
        <>
          {state.changes > 0 && state.previous ? (
            <span
              key={`out-${state.changes}`}
              data-slot="native-select-value-previous"
              className="animate-[kf-native-select-out_calc(220ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_forwards] motion-reduce:hidden"
            >
              {state.previous}
            </span>
          ) : null}
          <span
            key={`in-${state.changes}`}
            className={cn(
              state.changes > 0 &&
                "animate-[kf-native-select-in_calc(480ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)_both] motion-reduce:animate-none",
            )}
          >
            {state.label}
          </span>
        </>
      ),
    },
    "span",
  )
}

function ChevronDown() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m4.5 6.25 3.5 3.5 3.5-3.5" />
    </svg>
  )
}

/* The chevron. It dips once each time the value changes. */
function NativeSelectIcon({ className, children, ...props }: React.ComponentProps<typeof NativeSelectIconPart>) {
  return (
    <NativeSelectIconPart className={withClassPrimitivesNativeSelect("pointer-events-none absolute grid place-items-center", className)} {...props}>
      {children ?? <ChevronDown />}
    </NativeSelectIconPart>
  )
}

function NativeSelectOptionPrimitivesNativeSelect({ className, ...props }: React.ComponentProps<typeof NativeSelectOptionPart>) {
  return <NativeSelectOptionPart className={withClassPrimitivesNativeSelect("bg-[Canvas] text-[CanvasText]", className)} {...props} />
}

function NativeSelectOptGroupPrimitivesNativeSelect({ className, ...props }: React.ComponentProps<typeof NativeSelectOptGroupPart>) {
  return <NativeSelectOptGroupPart className={withClassPrimitivesNativeSelect("bg-[Canvas] text-[CanvasText]", className)} {...props} />
}

type NativeSelectProps = NativeSelectOptions &
  Omit<React.ComponentProps<typeof NativeSelectControlPart>, keyof NativeSelectOptions> & {
    /** Class names for the wrapper that holds the select, its label and the chevron. */
    wrapperClassName?: string
    /** Class names for the label drawn over the select. */
    valueClassName?: string
    /** Class names for the chevron. */
    iconClassName?: string
    /** Your own chevron. */
    icon?: React.ReactNode
  }

/* The whole field: wrapper, select, label and chevron. Props for the <select> (`name`, `id`,
   `aria-label`, `required`, `className`) go to the select. */
function NativeSelectPrimitivesNativeSelect({
  value,
  defaultValue,
  onValueChange,
  size,
  disabled,
  invalid,
  wrapperClassName,
  valueClassName,
  iconClassName,
  icon,
  ...props
}: NativeSelectProps) {
  return (
    <NativeSelectRoot
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      size={size}
      disabled={disabled}
      invalid={invalid}
      className={cn(
        "group/native-select relative isolate",
        "[transition:scale_calc(260ms*var(--kf-speed,1))_var(--ease-pop)] not-data-disabled:has-[select:active]:scale-[calc(1-0.015*var(--kf-flourish,1))] not-data-disabled:has-[select:active]:[transition-duration:calc(100ms*var(--kf-speed,1))]",
        "motion-reduce:[transition:none]!",
        wrapperClassName,
      )}
    >
      <style href="kf-native-select" precedence="default">
        {keyframes}
      </style>
      <NativeSelectControl {...props} />
      <NativeSelectValue className={valueClassName} />
      <NativeSelectIcon className={iconClassName}>
        {(state) =>
          icon ?? (
            <span
              key={state.changes}
              className={cn(
                "grid place-items-center",
                state.changes > 0 &&
                  "animate-[kf-native-select-dip_calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)] motion-reduce:animate-none",
              )}
            >
              <ChevronDown />
            </span>
          )
        }
      </NativeSelectIcon>
    </NativeSelectRoot>
  )
}

export { NativeSelectPrimitivesNativeSelect, NativeSelectControl, NativeSelectIcon, NativeSelectOptGroupPrimitivesNativeSelect, NativeSelectOptionPrimitivesNativeSelect, NativeSelectRoot, NativeSelectValue }
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The field look. The hairline's colour is one variable, so hover, focus and invalid each change a
   single value; the focus ring is the outline, which the primitive closes in on a spring. */
const field = cn(
  "h-[var(--native-select-height,2.25rem)] cursor-pointer rounded-[var(--native-select-radius,10px)] bg-[var(--native-select-face,var(--background))] ps-[var(--native-select-inset-start,0.75rem)] pe-9 text-[length:var(--native-select-font,13px)] outline-0 outline-ring",
  "data-[size=sm]:h-8 data-[size=sm]:rounded-[9px] data-[size=sm]:ps-2.5 data-[size=sm]:pe-8 data-[size=sm]:text-[12.5px]",
  "[--field-line:rgb(0_0_0/0.09)] dark:[--field-line:rgb(255_255_255/0.1)]",
  "shadow-[0_0_0_1px_var(--field-line),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_var(--field-line)]",
  "hover:[--field-line:rgb(0_0_0/0.16)] dark:hover:[--field-line:rgb(255_255_255/0.18)]",
  "focus-visible:outline-[3px] focus-visible:outline-ring/30 focus-visible:[--field-line:var(--ring)] dark:focus-visible:[--field-line:var(--ring)]",
  "aria-invalid:outline-destructive aria-invalid:focus-visible:outline-destructive/30 aria-invalid:[--field-line:var(--destructive)] dark:aria-invalid:[--field-line:var(--destructive)]",
  "disabled:cursor-not-allowed disabled:bg-muted disabled:[--field-line:rgb(0_0_0/0.06)] dark:disabled:[--field-line:rgb(255_255_255/0.06)]",
)

function NativeSelect({
  speed,
  className,
  wrapperClassName,
  valueClassName,
  iconClassName,
  ...props
}: React.ComponentProps<typeof NativeSelectPrimitivesNativeSelect> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <NativeSelectPrimitivesNativeSelect
        wrapperClassName={cn("w-fit min-w-0 text-[color:var(--native-select-ink,var(--foreground))] data-disabled:opacity-60", wrapperClassName)}
        className={withClass(field, className)}
        valueClassName={cn(
          "ps-[var(--native-select-inset-start,0.75rem)] pe-9 text-[length:var(--native-select-font,13px)] leading-none group-data-[size=sm]/native-select:ps-2.5 group-data-[size=sm]/native-select:pe-8 group-data-[size=sm]/native-select:text-[12.5px]",
          "data-placeholder:text-[color:var(--native-select-muted,var(--muted-foreground))] group-data-disabled/native-select:text-[color:var(--native-select-muted,var(--muted-foreground))]",
          valueClassName,
        )}
        iconClassName={cn(
          "inset-y-0 end-3 text-[color:var(--native-select-muted,var(--muted-foreground))] [&_svg]:size-4 group-data-[size=sm]/native-select:end-2.5 group-data-[size=sm]/native-select:[&_svg]:size-3.5",
          iconClassName,
        )}
        {...props}
      />
    </Speed>
  )
}

function NativeSelectOption(props: React.ComponentProps<typeof NativeSelectOptionPrimitivesNativeSelect>) {
  return <NativeSelectOptionPrimitivesNativeSelect {...props} />
}

function NativeSelectOptGroup(props: React.ComponentProps<typeof NativeSelectOptGroupPrimitivesNativeSelect>) {
  return <NativeSelectOptGroupPrimitivesNativeSelect {...props} />
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption }

export default NativeSelect
