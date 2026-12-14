"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button as ButtonPart } from "@ui-sdk/react/button"
import { Checkbox as CheckboxPart, CheckboxIndicator as CheckboxIndicatorPart, CheckboxGroup as CheckboxGroup2 } from "@ui-sdk/react/checkbox"
import { Input as InputPart, InputClear as InputClearPart, InputGroup as InputGroupPart, createInputController } from "@ui-sdk/react/input"
import { Radio as RadioPart, RadioGroup as RadioGroupPart, RadioIndicator as RadioIndicatorPart } from "@ui-sdk/react/radio"
import { type ChangeDetails, createChange, css, definePrimitive, dispatch, idPart, type StateOf } from "@ui-sdk/core"
import { type PartProps, usePart, usePrimitive, type PrimitiveHandle } from "@ui-sdk/react/primitive"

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
// ---- inlined from registry/components/keyframery/primitives/checkbox.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesCheckbox<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Press: the box gives under the finger and springs back on release. How far scales with --kf-flourish. */
function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPart>) {
  return (
    <CheckboxPart
      className={withClassPrimitivesCheckbox(
        cn(
          "transition-[scale] duration-[calc(200ms*var(--kf-speed,1))] ease-pop motion-reduce:transition-none!",
          "not-data-disabled:not-data-readonly:active:scale-[calc(1-0.14*var(--kf-flourish,1))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The indicator pops in from 0.6 with an overshoot and shrinks away on the way out.
   Any stroke inside it draws itself once it appears, a beat after the pop: with your own
   icon (24px strokes) nothing else is needed; for paths with pathLength={1}, set
   `[--kf-dash:1]` on the indicator. The pop's size change and the draw scale with --kf-flourish: at 0
   the check fades in already drawn. */
function CheckboxIndicator({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxIndicatorPart>) {
  return (
    <CheckboxIndicatorPart
      className={withClassPrimitivesCheckbox(
        cn(
          "transition-[scale,opacity] duration-[calc(480ms*var(--kf-speed,1))] ease-pop",
          "data-starting-style:scale-[calc(1-0.5*var(--kf-flourish,1))] data-starting-style:opacity-0",
          "data-ending-style:scale-[calc(1-0.4*var(--kf-flourish,1))] data-ending-style:opacity-0 data-ending-style:duration-[calc(150ms*var(--kf-speed,1))] data-ending-style:ease-house",
          "[&_:is(path,line,polyline)]:[stroke-dasharray:var(--kf-dash,30)] [&_:is(path,line,polyline)]:[stroke-dashoffset:0]",
          "[&_:is(path,line,polyline)]:starting:[stroke-dashoffset:var(--kf-dash,30)]",
          "[&_:is(path,line,polyline)]:[transition:stroke-dashoffset_calc(260ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)_calc(70ms*var(--kf-speed,1)*var(--kf-flourish,1))]",
          "motion-reduce:transition-none! motion-reduce:[&_:is(path,line,polyline)]:[transition:none]",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Checkbox, CheckboxIndicator }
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
const ringMotion =
  "outline-offset-[calc(10px*var(--kf-flourish,1))] " +
  "[transition:outline-offset_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-width_calc(160ms*var(--kf-speed,1))_var(--ease-house),outline-color_0s_linear_calc(160ms*var(--kf-speed,1)),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] " +
  "motion-reduce:[transition:none]!"

function Input({ className, ...props }: React.ComponentProps<typeof InputPart>) {
  return (
    <InputPart className={withClassPrimitivesInput(
      cn(
        ringMotion, "focus-visible:outline-offset-0 focus-visible:[transition:outline-offset_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-width_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-color_calc((150ms+550ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
      ),
      className,
    )} {...props} />
  )
}

/* In a group the ring belongs to the group and follows the input's focus. */
function InputGroup({ className, ...props }: React.ComponentProps<typeof InputGroupPart>) {
  return (
    <InputGroupPart
      className={withClassPrimitivesInput(
        cn(
          ringMotion, "has-[input:focus-visible]:outline-offset-0 has-[input:focus-visible]:[transition:outline-offset_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-width_calc((150ms+750ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-spring),outline-color_calc((150ms+550ms*var(--kf-flourish,1))*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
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

export { Input, InputClear, InputGroup }
// ---- inlined from registry/components/keyframery/primitives/radio.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesRadio<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Glide: one selection ring follows the checked radio from option to option, positioned with
   CSS anchors. By default it is a soft halo around the checked radio, `--kf-radio-pad` outside
   it; restyle it with `before:` classes. To ring a whole row instead, give the row
   `has-data-checked:[anchor-name:--kf-radio]` and the radio `data-checked:[anchor-name:none]`. */
function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPart>) {
  return (
    <RadioGroupPart
      className={withClassPrimitivesRadio(
        cn(
          "relative isolate [anchor-scope:--kf-radio] [--kf-radio-pad:5px]",
          "before:pointer-events-none before:absolute before:-z-10 before:rounded-full before:content-['']",
          "before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "before:[position-anchor:--kf-radio]",
          "before:top-[calc(anchor(top)-var(--kf-radio-pad))] before:right-[calc(anchor(right)-var(--kf-radio-pad))]",
          "before:bottom-[calc(anchor(bottom)-var(--kf-radio-pad))] before:left-[calc(anchor(left)-var(--kf-radio-pad))]",
          "before:transition-[top,right,bottom,left,opacity] before:duration-[calc(460ms*var(--kf-speed,1))] before:ease-spring",
          "not-has-data-checked:before:opacity-0",
          "motion-reduce:before:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Press: gives under the finger, springs back (scales with --kf-flourish). The checked radio is the
   anchor the ring follows. */
function Radio({ className, ...props }: React.ComponentProps<typeof RadioPart>) {
  return (
    <RadioPart
      className={withClassPrimitivesRadio(
        cn(
          "data-checked:[anchor-name:--kf-radio]",
          "transition-[scale] duration-[calc(200ms*var(--kf-speed,1))] ease-pop motion-reduce:transition-none!",
          "not-data-disabled:not-data-readonly:active:scale-[calc(1-0.14*var(--kf-flourish,1))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The dot pops in from 0.3 with an overshoot and shrinks away on the way out. The fade is feedback;
   the grow and shrink scale with --kf-flourish. */
function RadioIndicator({ className, ...props }: React.ComponentProps<typeof RadioIndicatorPart>) {
  return (
    <RadioIndicatorPart
      className={withClassPrimitivesRadio(
        cn(
          "transition-[scale,opacity] duration-[calc(480ms*var(--kf-speed,1))] ease-pop",
          "data-starting-style:scale-[calc(1-0.7*var(--kf-flourish,1))] data-starting-style:opacity-0",
          "data-ending-style:scale-[calc(1-0.6*var(--kf-flourish,1))] data-ending-style:opacity-0 data-ending-style:duration-[calc(150ms*var(--kf-speed,1))] data-ending-style:ease-house",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { Radio, RadioGroup, RadioIndicator }
// ---- inlined from registry/components/keyframery/core/questionnaire-core.ts ----
type QuestionnaireChoiceDefinition = string | { value: string; disabled?: boolean }

type QuestionnaireItemDefinition = {
  /** Unique; also the native form field name of its answers. */
  name: string
  /** Needs an answer to go on, and can't be skipped. */
  required?: boolean
  /** Answers with checkboxes instead of radios. */
  multiple?: boolean
  /** Left out of progress and navigation. */
  disabled?: boolean
  /** The choices' values in order, for shortcuts. */
  choices?: readonly QuestionnaireChoiceDefinition[]
}

/** A radio item's answer is a string (a choice's value or typed text); a multiple item's a list. */
type QuestionnaireAnswer = string | string[]
type QuestionnaireValue = Record<string, QuestionnaireAnswer>
type QuestionnaireItemStatus = "unanswered" | "answered" | "skipped"

/* "next-press", "previous-press", "skip-press", "submit-press" and "validation" aren't in the shared vocabulary. */
type QuestionnaireItemChangeReason = "next-press" | "previous-press" | "skip-press" | "submit-press" | "keyboard" | "validation" | "imperative"
/* "shortcut-key" and "skip-press" aren't in the shared vocabulary. */
type QuestionnaireValueChangeReason = "item-press" | "input-change" | "shortcut-key" | "skip-press" | "imperative"

type QuestionnaireOptions = {
  /** The items, in order. Progress, navigation and shortcuts read them. */
  items?: readonly QuestionnaireItemDefinition[]
  /** The active item's name, to control it. */
  item?: string
  /** The item active at first. Defaults to the first enabled one. */
  defaultItem?: string
  onItemChange?: (item: string, details: ChangeDetails<QuestionnaireItemChangeReason>) => void
  /** The answers by item name, to control them. */
  value?: QuestionnaireValue
  /** The answers at first. */
  defaultValue?: QuestionnaireValue
  onValueChange?: (value: QuestionnaireValue, details: ChangeDetails<QuestionnaireValueChangeReason>) => void
  /** Gives each fixed choice a key: "letters" (A, B, C) or "numbers" (1, 2, 3). */
  shortcuts?: "letters" | "numbers"
  /** Called with the answers when the form submits after every item is valid. */
  onComplete?: (value: QuestionnaireValue, details: { reason: string; event?: Event }) => void
}

type QuestionnaireState = {
  items: readonly QuestionnaireItemDefinition[]
  item: string | null
  value: QuestionnaireValue
  skipped: string[]
  invalid: string[]
  shortcuts: "letters" | "numbers" | undefined
}

const enabledOf = (state: Pick<QuestionnaireState, "items">) => state.items.filter((item) => !item.disabled)
const definitionOf = (state: QuestionnaireState, name: string) => state.items.find((item) => item.name === name)
const activeOf = (state: QuestionnaireState) => state.item ?? enabledOf(state)[0]?.name ?? null
const filled = (answer: QuestionnaireAnswer | undefined) =>
  Array.isArray(answer) ? answer.length > 0 : typeof answer === "string" && answer.trim() !== ""
const statusOf = (state: QuestionnaireState, name: string): QuestionnaireItemStatus =>
  filled(state.value[name]) ? "answered" : state.skipped.includes(name) ? "skipped" : "unanswered"
const choiceValue = (choice: QuestionnaireChoiceDefinition) => (typeof choice === "string" ? choice : choice.value)
const choiceDisabled = (choice: QuestionnaireChoiceDefinition) => typeof choice !== "string" && !!choice.disabled

/* The key for a choice: its place among the item's enabled choices. */
function shortcutOf(state: QuestionnaireState, name: string, value: string) {
  if (!state.shortcuts) return undefined
  const choices = (definitionOf(state, name)?.choices ?? []).filter((choice) => !choiceDisabled(choice))
  const index = choices.findIndex((choice) => choiceValue(choice) === value)
  if (index < 0 || index > 25) return undefined
  return state.shortcuts === "numbers" ? (index < 9 ? String(index + 1) : undefined) : String.fromCharCode(65 + index)
}

const position = (state: QuestionnaireState, name: string) => {
  const enabled = enabledOf(state)
  const at = enabled.findIndex((item) => item.name === name)
  const active = enabled.findIndex((item) => item.name === activeOf(state))
  return at < active ? "before" : at === active ? "active" : "after"
}

const ids = (id: string, name: string) => ({
  title: `${id}-${idPart(name)}-title`,
  description: `${id}-${idPart(name)}-description`,
  error: `${id}-${idPart(name)}-error`,
})

type NameProps = { name: string }

const questionnaire = definePrimitive({
  name: "questionnaire",
  options: {
    items: "value",
    item: "string",
    defaultItem: "string",
    onItemChange: "callback",
    value: "value",
    defaultValue: "value",
    onValueChange: "callback",
    shortcuts: "string",
    onComplete: "callback",
  },
  controlled: ["item", "value"],
  state: (options: QuestionnaireOptions): QuestionnaireState => ({
    items: options.items ?? [],
    item: options.item ?? options.defaultItem ?? null,
    value: options.value ?? options.defaultValue ?? {},
    skipped: [],
    invalid: [],
    shortcuts: options.shortcuts,
  }),
  sync: (options) => ({
    items: options.items ?? [],
    shortcuts: options.shortcuts,
    ...(options.item === undefined ? {} : { item: options.item }),
    ...(options.value === undefined ? {} : { value: options.value }),
  }),
  api: (context) => {
    const { store } = context
    const change = createChange(context)
    let focusTimer: ReturnType<typeof setTimeout> | undefined
    context.onDestroy(() => clearTimeout(focusTimer))

    const root = () => context.element("root") as HTMLFormElement | undefined
    const itemEl = (name: string) => context.element("item", name) as HTMLElement | undefined
    const focusInside = () => {
      const el = root()
      return !!el && (el.contains(document.activeElement) || document.activeElement === document.body)
    }
    /* After the attributes have moved (inert comes off the new item), so focus can land. */
    const later = (run: () => void) => {
      clearTimeout(focusTimer)
      focusTimer = setTimeout(run, 0)
    }
    const firstControl = (name: string) =>
      itemEl(name)?.querySelector<HTMLElement>(
        '[role=radio][tabindex="0"], [role=radio]:not([tabindex="-1"]), [role=checkbox], input:not([type=hidden]):not([aria-hidden=true]), textarea',
      )

    const setInvalid = (name: string, invalid: boolean) => {
      const list = store.get().invalid
      if (invalid === list.includes(name)) return
      store.set({ invalid: invalid ? [...list, name] : list.filter((n) => n !== name) })
    }
    const isValid = (name: string) => {
      const state = store.get()
      return !definitionOf(state, name)?.required || filled(state.value[name])
    }

    const goTo = (name: string, reason: QuestionnaireItemChangeReason, event?: Event) => {
      const had = focusInside()
      const moved = change("item", name, { reason, event })
      if (moved && had) later(() => itemEl(name)?.focus())
      return moved
    }
    const neighbour = (step: 1 | -1) => {
      const state = store.get()
      const enabled = enabledOf(state)
      const at = enabled.findIndex((item) => item.name === activeOf(state))
      return enabled[at + step]?.name
    }
    /* Shows the error on an item that can't go on and puts focus on its first answer. */
    const refuse = (name: string) => {
      setInvalid(name, true)
      later(() => firstControl(name)?.focus())
      return false
    }

    const api = {
      /** Moves to the next item, once the active one is answered or optional. */
      next(event?: Event, reason: QuestionnaireItemChangeReason = "next-press") {
        const name = activeOf(store.get())
        if (!name) return false
        if (!isValid(name)) return refuse(name)
        const to = neighbour(1)
        return to ? goTo(to, reason, event) : false
      },
      /** Moves back one item. */
      previous(event?: Event, reason: QuestionnaireItemChangeReason = "previous-press") {
        const to = neighbour(-1)
        return to ? goTo(to, reason, event) : false
      },
      /** Leaves an optional item unanswered on purpose, and moves on. */
      skip(event?: Event) {
        const state = store.get()
        const name = activeOf(state)
        if (!name || definitionOf(state, name)?.required) return false
        if (state.value[name] !== undefined) {
          const { [name]: _dropped, ...rest } = state.value
          change("value", rest, { reason: "skip-press", event })
        }
        if (!store.get().skipped.includes(name)) store.set({ skipped: [...store.get().skipped, name] })
        setInvalid(name, false)
        const to = neighbour(1)
        return to ? goTo(to, "skip-press", event) : true
      },
      /** Goes straight to an item. */
      goTo(name: string, event?: Event) {
        return goTo(name, "imperative", event)
      },
      /** Sets an item's answer. */
      answer(name: string, answer: QuestionnaireAnswer, event?: Event, reason: QuestionnaireValueChangeReason = "item-press") {
        const state = store.get()
        const next = { ...state.value, [name]: answer }
        const changed = change("value", next, { reason, event })
        if (filled(answer)) {
          setInvalid(name, false)
          if (store.get().skipped.includes(name)) store.set({ skipped: store.get().skipped.filter((n) => n !== name) })
        }
        return changed
      },
      /** Checks every item; the first that needs an answer becomes active and shows its error. */
      validate(event?: Event) {
        const state = store.get()
        const failing = enabledOf(state).filter((item) => !isValid(item.name)).map((item) => item.name)
        store.set({ invalid: failing })
        if (failing.length === 0) return true
        if (activeOf(store.get()) !== failing[0]) change("item", failing[0], { reason: "validation", event })
        later(() => firstControl(failing[0])?.focus())
        return false
      },
      /** Validates, then submits the form. */
      submit(event?: Event) {
        if (!api.validate(event)) return false
        root()?.requestSubmit()
        return true
      },
      /** The Submit button's press: stops the native submit while something needs an answer. */
      submitPress(event?: Event) {
        if (!api.validate(event)) event?.preventDefault()
      },
      /** The form's submit, after validation: reports the answers. */
      completed(event: Event) {
        if (!api.validate(event)) {
          event.preventDefault()
          return
        }
        dispatch(context, "onComplete", store.get().value, { reason: "submit", event })
      },
      /** The root's keys. A handler of the page's that prevents the event turns them off. */
      keydown(event: KeyboardEvent) {
        if (event.defaultPrevented || event.isComposing) return
        const state = store.get()
        const name = activeOf(state)
        if (!name) return
        const target = event.target as HTMLElement
        const role = target.getAttribute("role")
        const typing = target.matches('input:not([type=radio]):not([type=checkbox]):not([type=hidden]), textarea, [contenteditable="true"]')
        const last = !neighbour(1)
        const goOn = () => (last ? api.submit(event) : api.next(event, "keyboard"))

        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          event.preventDefault()
          goOn()
          return
        }
        if (typing) {
          if (event.key === "Enter") {
            event.preventDefault()
            if (filled((target as HTMLInputElement).value)) goOn()
          }
          return
        }
        if (event.key === "Enter" && (role === "radio" || role === "checkbox")) {
          event.preventDefault()
          if (statusOf(state, name) === "answered") goOn()
          else refuse(name)
          return
        }
        if ((event.key === "ArrowLeft" || event.key === "ArrowRight") && role !== "radio") {
          const rtl = getComputedStyle(target).direction === "rtl"
          const back = (event.key === "ArrowLeft") !== rtl
          event.preventDefault()
          if (back) api.previous(event, "keyboard")
          else if (statusOf(state, name) !== "unanswered" || !definitionOf(state, name)?.required) api.next(event, "keyboard")
          return
        }
        if ((event.key === "ArrowDown" || event.key === "ArrowUp") && role === "checkbox") {
          const boxes = [...(itemEl(name)?.querySelectorAll<HTMLElement>("[role=checkbox]:not([data-disabled]), input:not([type=hidden])") ?? [])]
          const at = boxes.indexOf(target)
          const to = boxes[at + (event.key === "ArrowDown" ? 1 : -1)]
          if (to) {
            event.preventDefault()
            to.focus()
          }
          return
        }
        /* Answer shortcuts. */
        if (state.shortcuts && event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
          const definition = definitionOf(state, name)
          const choices = (definition?.choices ?? []).filter((choice) => !choiceDisabled(choice))
          const key = event.key.toUpperCase()
          const index = state.shortcuts === "numbers" ? Number(key) - 1 : key.charCodeAt(0) - 65
          const choice = choices[index]
          if (!choice || Number.isNaN(index)) return
          event.preventDefault()
          const value = choiceValue(choice)
          if (definition?.multiple) {
            const current = (state.value[name] as string[] | undefined) ?? []
            api.answer(name, current.includes(value) ? current.filter((v) => v !== value) : [...current, value], event, "shortcut-key")
          } else api.answer(name, value, event, "shortcut-key")
          later(() => itemEl(name)?.querySelector<HTMLElement>(`[data-slot=questionnaire-choice][data-value="${CSS.escape(value)}"] [role=radio], [data-slot=questionnaire-choice][data-value="${CSS.escape(value)}"] [role=checkbox]`)?.focus())
        }
      },
      /** Each item's status: answered, skipped or unanswered. */
      statusOf: (state: QuestionnaireState, name: string) => statusOf(state, name),
      /** The active item's name. */
      active: (state: QuestionnaireState) => activeOf(state),
    }
    return api
  },
  slots: (slot) => {
    /* Shown only while it applies to the active item. */
    const action = (
      applies: (state: QuestionnaireState, last: boolean, first: boolean) => boolean,
      kind: "previous" | "skip" | "next" | "submit",
    ) =>
      slot<{}, { visible: boolean; status: QuestionnaireItemStatus }>({
        /* The part wraps a button: its click bubbles here, so keys and screen readers work too. */
        press: ({ api }, event) => {
          if (kind === "submit") api.submitPress(event)
          else void api[kind](event)
        },
        state: (state) => {
          const enabled = enabledOf(state)
          const name = activeOf(state)
          const at = enabled.findIndex((item) => item.name === name)
          return {
            visible: applies(state, at === enabled.length - 1, at <= 0),
            status: name ? statusOf(state, name) : "unanswered",
          }
        },
        attrs: (state) => {
          const enabled = enabledOf(state)
          const name = activeOf(state)
          const at = enabled.findIndex((item) => item.name === name)
          const visible = applies(state, at === enabled.length - 1, at <= 0)
          return {
            hidden: visible ? undefined : "",
            "data-visible": visible ? "" : undefined,
            "data-hidden": visible ? undefined : "",
            "data-status": name ? statusOf(state, name) : "unanswered",
          }
        },
      })

    return {
      root: slot<{}, { current: number; total: number; first: boolean; last: boolean }>({
        state: (state) => {
          const enabled = enabledOf(state)
          const at = enabled.findIndex((item) => item.name === activeOf(state))
          return { current: at + 1, total: enabled.length, first: at <= 0, last: at === enabled.length - 1 }
        },
        attrs: (state) => {
          const enabled = enabledOf(state)
          const at = enabled.findIndex((item) => item.name === activeOf(state))
          return {
            "data-current": String(at + 1),
            "data-total": String(enabled.length),
            "data-first": at <= 0 ? "" : undefined,
            "data-last": at === enabled.length - 1 ? "" : undefined,
            "data-shortcuts": state.shortcuts,
            "aria-keyshortcuts": "Control+Enter Meta+Enter",
          }
        },
        on: {
          keydown: (event, { api }) => api.keydown(event as KeyboardEvent),
          submit: (event, { api }) => api.completed(event),
        },
      }),
      progress: slot<{}, { current: number; total: number; answered: number; first: boolean; last: boolean }>({
        role: "progressbar",
        state: (state) => {
          const enabled = enabledOf(state)
          const at = enabled.findIndex((item) => item.name === activeOf(state))
          return {
            current: at + 1,
            total: enabled.length,
            answered: enabled.filter((item) => statusOf(state, item.name) !== "unanswered").length,
            first: at <= 0,
            last: at === enabled.length - 1,
          }
        },
        attrs: (state) => {
          const enabled = enabledOf(state)
          const at = enabled.findIndex((item) => item.name === activeOf(state))
          return {
            "aria-label": "Questionnaire progress",
            "aria-valuemin": "1",
            "aria-valuemax": String(enabled.length),
            "aria-valuenow": String(at + 1),
            "aria-valuetext": `Question ${at + 1} of ${enabled.length}`,
            "data-current": String(at + 1),
            "data-total": String(enabled.length),
            style: css({ "--questionnaire-progress": enabled.length ? (at + 1) / enabled.length : 0 }),
          }
        },
      }),
      item: slot<NameProps, { active: boolean; status: QuestionnaireItemStatus; invalid: boolean; position: "before" | "active" | "after" }>({
        props: { name: "string" },
        state: (state, part) => ({
          active: activeOf(state) === part.props.name,
          status: statusOf(state, part.props.name),
          invalid: state.invalid.includes(part.props.name),
          position: position(state, part.props.name),
        }),
        attrs: (state, part) => {
          const definition = definitionOf(state, part.props.name)
          const active = activeOf(state) === part.props.name
          const invalid = state.invalid.includes(part.props.name)
          const id = ids(part.id, part.props.name)
          return {
            tabindex: "-1",
            inert: active ? undefined : "true",
            "aria-hidden": active ? undefined : "true",
            "aria-describedby": [id.description, invalid ? id.error : ""].filter(Boolean).join(" "),
            "aria-invalid": invalid ? "true" : undefined,
            "data-active": active ? "" : undefined,
            "data-position": position(state, part.props.name),
            "data-status": statusOf(state, part.props.name),
            "data-required": definition?.required ? "" : undefined,
            "data-multiple": definition?.multiple ? "" : undefined,
            "data-disabled": definition?.disabled ? "" : undefined,
            "data-invalid": invalid ? "" : undefined,
          }
        },
      }),
      /* Optional: holds the items so the one leaving and the one arriving overlap. */
      items: slot({}),
      /* A row for Previous, Skip, Next and Submit. */
      actions: slot({}),
      title: slot<NameProps>({
        props: { name: { kind: "string", from: "item", required: true } },
        attrs: (_state, part) => ({ id: ids(part.id, part.props.name).title }),
      }),
      description: slot<NameProps>({
        props: { name: { kind: "string", from: "item", required: true } },
        attrs: (_state, part) => ({ id: ids(part.id, part.props.name).description }),
      }),
      choices: slot<NameProps, { name: string; value: QuestionnaireAnswer | undefined; multiple: boolean; invalid: boolean; required: boolean; labelledBy: string }>({
        props: { name: { kind: "string", from: "item", required: true } },
        state: (state, part) => ({
          name: part.props.name,
          value: state.value[part.props.name],
          multiple: !!definitionOf(state, part.props.name)?.multiple,
          invalid: state.invalid.includes(part.props.name),
          required: !!definitionOf(state, part.props.name)?.required,
          labelledBy: ids(part.id, part.props.name).title,
        }),
        attrs: (state) => ({ "data-shortcuts": state.shortcuts }),
      }),
      choice: slot<{ value: string; name: string }, { checked: boolean; type: "radio" | "checkbox"; shortcut: string | undefined; invalid: boolean; disabled: boolean }>({
        props: { value: "string", name: { kind: "string", from: "item", required: true } },
        state: (state, part) => {
          const answer = state.value[part.props.name]
          const definition = definitionOf(state, part.props.name)
          return {
            checked: Array.isArray(answer) ? answer.includes(part.key) : answer === part.key,
            type: definition?.multiple ? "checkbox" : "radio",
            shortcut: shortcutOf(state, part.props.name, part.key),
            invalid: state.invalid.includes(part.props.name),
            disabled: !!definition?.choices?.some((choice) => choiceValue(choice) === part.key && choiceDisabled(choice)),
          }
        },
        attrs: (state, part) => {
          const answer = state.value[part.props.name]
          const checked = Array.isArray(answer) ? answer.includes(part.key) : answer === part.key
          const shortcut = shortcutOf(state, part.props.name, part.key)
          return {
            "data-value": part.key,
            "data-type": definitionOf(state, part.props.name)?.multiple ? "checkbox" : "radio",
            "data-checked": checked ? "" : undefined,
            "data-unchecked": checked ? undefined : "",
            "data-invalid": state.invalid.includes(part.props.name) ? "" : undefined,
            "data-shortcut": shortcut,
            "aria-keyshortcuts": shortcut,
          }
        },
      }),
      "choice-label": slot({}),
      "choice-shortcut": slot<{ value: string; name: string }, { shortcut: string | undefined }>({
        props: { value: { kind: "string", from: "choice", required: true }, name: { kind: "string", from: "item", required: true } },
        present: (state, part) => !!shortcutOf(state, part.props.name, part.props.value),
        state: (state, part) => ({ shortcut: shortcutOf(state, part.props.name, part.props.value) }),
        attrs: () => ({ "aria-hidden": "true" }),
      }),
      input: slot<NameProps, { name: string; value: string; filled: boolean; invalid: boolean }>({
        props: { name: { kind: "string", from: "item", required: true } },
        state: (state, part) => {
          const answer = state.value[part.props.name]
          const text = typeof answer === "string" && !(definitionOf(state, part.props.name)?.choices ?? []).some((c) => choiceValue(c) === answer) ? answer : ""
          return { name: part.props.name, value: text, filled: text.trim() !== "", invalid: state.invalid.includes(part.props.name) }
        },
        attrs: (state, part) => {
          const answer = state.value[part.props.name]
          const text = typeof answer === "string" && !(definitionOf(state, part.props.name)?.choices ?? []).some((c) => choiceValue(c) === answer) ? answer : ""
          return {
            "data-filled": text.trim() ? "" : undefined,
            "data-empty": text.trim() ? undefined : "",
            "data-invalid": state.invalid.includes(part.props.name) ? "" : undefined,
          }
        },
      }),
      error: slot<NameProps, { invalid: boolean }>({
        props: { name: { kind: "string", from: "item", required: true } },
        present: (state, part) => state.invalid.includes(part.props.name),
        state: (state, part) => ({ invalid: state.invalid.includes(part.props.name) }),
        attrs: (_state, part) => ({ id: ids(part.id, part.props.name).error, "aria-live": "polite", "data-invalid": "" }),
      }),
      previous: action((_state, _last, first) => !first, "previous"),
      skip: action(
        (state) => {
          const name = activeOf(state)
          return !!name && !definitionOf(state, name)?.required
        },
        "skip",
      ),
      next: action((_state, last) => !last, "next"),
      submit: action((_state, last) => last, "submit"),
    }
  },
  agent: { actions: ["answer", "next", "previous", "skip", "goTo", "submit"] },
})

export { questionnaire, QuestionnaireAnswer, QuestionnaireChoiceDefinition, QuestionnaireItemChangeReason, QuestionnaireItemDefinition, QuestionnaireItemStatus, QuestionnaireOptions, QuestionnaireValue, QuestionnaireValueChangeReason }
// ---- inlined from registry/components/keyframery/primitives/questionnaire.tsx ----
type ClassName<S> = string | ((state: S) => string | undefined) | undefined
function withClassPrimitivesQuestionnaire<S>(base: string, className: ClassName<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The instance, for the parts that render one of UI SDK's own controls and hand its changes back:
   the radio group's `onValueChange` calls the questionnaire's `answer`. Behaviour stays in core. */
const HandleContext = React.createContext<PrimitiveHandle<typeof questionnaire> | null>(null)
function useQuestionnaire() {
  const handle = React.use(HandleContext)
  if (!handle) throw new Error("Questionnaire parts must be inside <Questionnaire>.")
  return handle
}

const keyframes = "@keyframes kf-questionnaire-error{from{opacity:0;translate:0 -4px;filter:blur(calc(3px*var(--kf-flourish,1)))}}"

type RootProps = QuestionnaireOptions &
  Omit<PartProps<"form", StateOf<typeof questionnaire, "root">>, "defaultValue" | "onSubmit"> & {
    /** The native submit, after every item validated. Prefer `onComplete`, which gets the answers. */
    onSubmit?: React.FormEventHandler<HTMLFormElement>
  }

function QuestionnairePrimitivesQuestionnaire({
  items,
  item,
  defaultItem,
  onItemChange,
  value,
  defaultValue,
  onValueChange,
  shortcuts,
  onComplete,
  ...props
}: RootProps) {
  const handle = usePrimitive(questionnaire, { items, item, defaultItem, onItemChange, value, defaultValue, onValueChange, shortcuts, onComplete })
  /* The questionnaire validates on its own; the browser's bubbles would only get in the way. */
  const root = usePart(handle, "root", {}, { noValidate: true, ...props }, "form")
  return (
    <HandleContext value={handle}>
      <style href="kf-questionnaire" precedence="default">
        {keyframes}
      </style>
      {root}
    </HandleContext>
  )
}

/* Roll: each digit is a column of 0 to 9 that slides to its value. */
function Roll({ value }: { value: number }) {
  return (
    <span className="inline-flex h-[1lh] overflow-hidden align-top tabular-nums">
      <span className="sr-only">{value}</span>
      {String(value)
        .split("")
        .map((digit, index) => (
          <span
            key={index}
            aria-hidden
            style={{ "--d": Number(digit) } as React.CSSProperties}
            className="flex flex-col [translate:0_calc(var(--d)*-1lh)] transition-[translate] duration-[calc(520ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-spring motion-reduce:transition-none"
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

/* "Question 2 of 3", the number rolling. A fill drawn with `after:` grows to the share done on a
   spring: give it `after:content-['']` and a surface. */
function QuestionnaireProgressPrimitivesQuestionnaire({ className, children, ...props }: PartProps<"div", StateOf<typeof questionnaire, "progress">>) {
  return usePart(
    questionnaire,
    "progress",
    {},
    {
      ...props,
      className: withClassPrimitivesQuestionnaire(
        cn(
          "after:origin-left after:[scale:var(--questionnaire-progress,0)_1] rtl:after:origin-right",
          "after:transition-[scale] after:duration-[calc(620ms*var(--kf-speed,1))] after:ease-spring motion-reduce:after:transition-none",
        ),
        className,
      ),
      children:
        children ??
        ((state) => (
          <span className="inline-flex">
            Question&nbsp;<Roll value={state.current} />&nbsp;of {state.total}
          </span>
        )),
    },
    "div",
  )
}

/* Holds the items in one cell, so the question leaving and the one arriving overlap. */
function QuestionnaireItemsPrimitivesQuestionnaire({ className, ...props }: PartProps<"div">) {
  return usePart(questionnaire, "items", {}, { ...props, className: withClassPrimitivesQuestionnaire("grid min-w-0 [&>*]:[grid-area:1/1]", className) }, "div")
}

/* Direction and Cascade. Outside QuestionnaireItems an inactive item is simply hidden. */
const itemMotion = cn(
  "min-w-0 not-data-active:hidden in-data-[slot=questionnaire-items]:not-data-active:block",
  "transition-[opacity,translate,filter,visibility] duration-[calc(480ms*var(--kf-speed,1))] ease-spring",
  "data-[position=after]:invisible data-[position=after]:translate-x-[calc(2rem*var(--kf-flourish,1))] data-[position=after]:opacity-0 data-[position=after]:blur-[calc(6px*var(--kf-flourish,1))]",
  "data-[position=before]:invisible data-[position=before]:-translate-x-[calc(2rem*var(--kf-flourish,1))] data-[position=before]:opacity-0 data-[position=before]:blur-[calc(6px*var(--kf-flourish,1))]",
  "not-data-active:duration-[calc(220ms*var(--kf-speed,1))] not-data-active:ease-house",
  "rtl:data-[position=after]:-translate-x-[calc(2rem*var(--kf-flourish,1))] rtl:data-[position=before]:translate-x-[calc(2rem*var(--kf-flourish,1))]",
  /* Children rise in one after another on arrival, and leave together. */
  "*:transition-[opacity,translate,filter] *:duration-[calc(460ms*var(--kf-speed,1))] *:ease-spring",
  "data-active:*:[transition-delay:calc(((min(sibling-index(),8)-1)*calc(45ms*var(--kf-speed,1))+calc(70ms*var(--kf-speed,1)))*var(--kf-flourish,1))]",
  "not-data-active:*:translate-y-[calc(0.5rem*var(--kf-flourish,1))] not-data-active:*:opacity-0 not-data-active:*:blur-[calc(4px*var(--kf-flourish,1))] not-data-active:*:duration-[calc(160ms*var(--kf-speed,1))]",
  "motion-reduce:transition-none! motion-reduce:*:transition-none!",
)

/* The item's name, for the parts inside it. The core declares those props as inherited from the
   item (`from: "item"`), but in this adapter version the inheritance didn't reach parts rendered
   with `usePart`, so the name is passed down explicitly. */
const ItemContext = React.createContext<string | undefined>(undefined)
function useItemName(part: string) {
  const name = React.use(ItemContext)
  if (name === undefined) throw new Error(`${part} must be inside <QuestionnaireItem>.`)
  return name
}

function QuestionnaireItemPrimitivesQuestionnaire({
  name,
  className,
  ...props
}: { name: string } & Omit<PartProps<"fieldset", StateOf<typeof questionnaire, "item">>, "name">) {
  const item = usePart(questionnaire, "item", { name }, { ...props, className: withClassPrimitivesQuestionnaire(itemMotion, className) }, "fieldset")
  return <ItemContext value={name}>{item}</ItemContext>
}

function QuestionnaireTitlePrimitivesQuestionnaire(props: PartProps<"legend">) {
  return usePart(questionnaire, "title", { name: useItemName("QuestionnaireTitle") }, props, "legend")
}

function QuestionnaireDescriptionPrimitivesQuestionnaire(props: PartProps<"p">) {
  return usePart(questionnaire, "description", { name: useItemName("QuestionnaireDescription") }, props, "p")
}

/* The answers: a radio group, or a checkbox group for a `multiple` item, controlled by the
   questionnaire. `groupClassName` styles the group (and its gliding ring). */
function QuestionnaireChoicesPrimitivesQuestionnaire({
  className,
  children,
  groupClassName,
  ...props
}: PartProps<"div", StateOf<typeof questionnaire, "choices">> & {
  /** Classes for the radio or checkbox group inside. */
  groupClassName?: string
}) {
  const handle = useQuestionnaire()
  const name = useItemName("QuestionnaireChoices")
  return usePart(
    questionnaire,
    "choices",
    { name },
    {
      ...props,
      className,
      children: (state) => {
        const content = typeof children === "function" ? children(state) : children
        return state.multiple ? (
          <CheckboxGroup2
            name={state.name}
            aria-labelledby={state.labelledBy}
            aria-invalid={state.invalid || undefined}
            value={Array.isArray(state.value) ? state.value : []}
            onValueChange={(next, details) => handle.api.answer(state.name, next as string[], details.event)}
            className={groupClassName}
          >
            {content}
          </CheckboxGroup2>
        ) : (
          <RadioGroup
            name={state.name}
            aria-labelledby={state.labelledBy}
            aria-invalid={state.invalid || undefined}
            value={typeof state.value === "string" ? state.value : null}
            onValueChange={(next, details) => handle.api.answer(state.name, (next as string | null) ?? "", details.event)}
            className={cn(
              /* Glide: the ring anchors to the chosen row rather than the radio. */
              "[&_[data-slot=questionnaire-choice][data-checked]]:[anchor-name:--kf-radio] [&_[data-slot=radio]]:data-checked:[anchor-name:none]",
              groupClassName,
            )}
          >
            {content}
          </RadioGroup>
        )
      },
    },
    "div",
  )
}

/* The radio or checkbox for the choice around it, with the motion of Keyframery's radio and
   checkbox primitives. Pass your own styled one as the choice's `control` instead. */
function QuestionnaireChoiceControl({ value, type }: { value: string; type: "radio" | "checkbox" }) {
  return type === "checkbox" ? (
    <Checkbox value={value}>
      <CheckboxIndicator />
    </Checkbox>
  ) : (
    <Radio value={value}>
      <RadioIndicator />
    </Radio>
  )
}

function QuestionnaireChoiceLabel(props: PartProps<"span">) {
  return usePart(questionnaire, "choice-label", {}, props, "span")
}

/* The choice's key, from `shortcuts`. Renders nothing for a choice without one. */
function QuestionnaireChoiceShortcut({
  value,
  className,
  children,
  ...props
}: { value: string } & Omit<PartProps<"kbd", StateOf<typeof questionnaire, "choice-shortcut">>, "value">) {
  return usePart(
    questionnaire,
    "choice-shortcut",
    { value, name: useItemName("QuestionnaireChoiceShortcut") },
    { ...props, className, children: children ?? ((state) => state.shortcut) },
    "kbd",
  )
}

/* A fixed answer: a label holding its control, its text and its key. Press: the row gives a little. */
function QuestionnaireChoicePrimitivesQuestionnaire({
  value,
  control,
  className,
  children,
  ...props
}: { value: string; control?: (state: StateOf<typeof questionnaire, "choice">) => React.ReactNode } & Omit<
  PartProps<"label", StateOf<typeof questionnaire, "choice">>,
  "value"
>) {
  return usePart(
    questionnaire,
    "choice",
    { value, name: useItemName("QuestionnaireChoice") },
    {
      ...props,
      className: withClassPrimitivesQuestionnaire(
        "transition-[scale] duration-[calc(240ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.015*var(--kf-flourish,1))] motion-reduce:transition-none!",
        className,
      ),
      children: (state) => (
        <>
          {control ? control(state) : <QuestionnaireChoiceControl value={value} type={state.type} />}
          <QuestionnaireChoiceLabel>{typeof children === "function" ? children(state) : children}</QuestionnaireChoiceLabel>
          <QuestionnaireChoiceShortcut value={value} />
        </>
      ),
    },
    "label",
  )
}

/* A freeform answer: UI SDK's input, controlled by the questionnaire. Typing replaces a chosen
   radio answer; choosing a radio clears the text. For single-answer items. */
function QuestionnaireInputPrimitivesQuestionnaire({
  className,
  inputClassName,
  control: Control = Input,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onValueChange" | "name" | "className"> & {
  className?: string
  /** Classes for the input inside. */
  inputClassName?: string
  /** The input component to render, such as a styled one. Defaults to UI SDK's input. */
  control?: React.ComponentType<React.ComponentProps<typeof Input>>
}) {
  const handle = useQuestionnaire()
  return usePart(
    questionnaire,
    "input",
    { name: useItemName("QuestionnaireInput") },
    {
      className,
      children: (state) => (
        <Control
          {...props}
          value={state.value}
          aria-invalid={state.invalid || undefined}
          onValueChange={(next, details) => handle.api.answer(state.name, next, details.event, "input-change")}
          className={inputClassName}
        />
      ),
    },
    "div",
  )
}

/* Shown while the item failed validation; it drops in from under the answers. */
function QuestionnaireErrorPrimitivesQuestionnaire({ className, children, ...props }: PartProps<"p", StateOf<typeof questionnaire, "error">>) {
  return usePart(
    questionnaire,
    "error",
    { name: useItemName("QuestionnaireError") },
    {
      ...props,
      className: withClassPrimitivesQuestionnaire(
        "animate-[kf-questionnaire-error_calc(380ms*var(--kf-speed,1))_var(--ease-spring)_backwards] motion-reduce:animate-none",
        className,
      ),
      children: children ?? "Choose an answer to continue.",
    },
    "p",
  )
}

/* The row for the actions: layout only. */
function QuestionnaireActionsPrimitivesQuestionnaire(props: PartProps<"div">) {
  return usePart(questionnaire, "actions", {}, props, "div")
}

type ActionPropsPrimitivesQuestionnaire = PartProps<"span", StateOf<typeof questionnaire, "next">> & {
  /** Props for the button inside. */
  buttonProps?: React.ComponentProps<typeof Button>
}

/* Each action is a wrapper the questionnaire shows and hides, around a UI SDK button. The button
   keeps its own press; its click reaches the questionnaire as it bubbles. */
function action(slot: "previous" | "skip" | "next" | "submit", label: string) {
  return function QuestionnaireAction({ className, children, buttonProps, ...props }: ActionPropsPrimitivesQuestionnaire) {
    return usePart(
      questionnaire,
      slot,
      {},
      {
        ...props,
        className: withClassPrimitivesQuestionnaire("contents data-hidden:hidden", className),
        children:
          typeof children === "function"
            ? children
            : (children ?? (
                <Button type={slot === "submit" ? "submit" : "button"} {...buttonProps}>
                  {label}
                </Button>
              )),
      },
      "span",
    )
  }
}

const QuestionnairePreviousPrimitivesQuestionnaire = action("previous", "Previous")
const QuestionnaireSkipPrimitivesQuestionnaire = action("skip", "Skip")
const QuestionnaireNextPrimitivesQuestionnaire = action("next", "Next")
const QuestionnaireSubmitPrimitivesQuestionnaire = action("submit", "Submit")

export { QuestionnairePrimitivesQuestionnaire, QuestionnaireActionsPrimitivesQuestionnaire, QuestionnaireChoicePrimitivesQuestionnaire, QuestionnaireChoiceControl, QuestionnaireChoiceLabel, QuestionnaireChoiceShortcut, QuestionnaireChoicesPrimitivesQuestionnaire, QuestionnaireDescriptionPrimitivesQuestionnaire, QuestionnaireErrorPrimitivesQuestionnaire, QuestionnaireInputPrimitivesQuestionnaire, QuestionnaireItemPrimitivesQuestionnaire, QuestionnaireItemsPrimitivesQuestionnaire, QuestionnaireNextPrimitivesQuestionnaire, QuestionnairePreviousPrimitivesQuestionnaire, QuestionnaireProgressPrimitivesQuestionnaire, QuestionnaireSkipPrimitivesQuestionnaire, QuestionnaireSubmitPrimitivesQuestionnaire, QuestionnaireTitlePrimitivesQuestionnaire }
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
// ---- inlined from registry/components/keyframery/checkbox.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassCheckbox<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function CheckboxCheckbox({
  speed,
  className,
  children,
  ...props
}: React.ComponentProps<typeof Checkbox> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <Checkbox
        className={withClassCheckbox(
          cn(
            "relative inline-grid size-[var(--checkbox-size,18px)] shrink-0 cursor-pointer place-items-center rounded-[var(--checkbox-radius,5px)] outline-none select-none",
            /* Unchecked: a small field. The primary key is the indicator, which pops in on top. */
            "bg-[var(--checkbox-face,var(--background))] shadow-[0_0_0_1px_rgb(0_0_0/0.14),0_1px_2px_rgb(0_0_0/0.05)]",
            "dark:bg-[var(--checkbox-face,color-mix(in_oklab,var(--accent)_40%,transparent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.14)]",
            "not-data-disabled:not-data-readonly:hover:shadow-[0_0_0_1px_rgb(0_0_0/0.24),0_1px_2px_rgb(0_0_0/0.06)]",
            "dark:not-data-disabled:not-data-readonly:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.24)]",
            "transition-[box-shadow,scale] motion-reduce:transition-none!",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default",
          ),
          className,
        )}
        {...props}
      >
        {children ?? <CheckboxIndicatorCheckbox />}
      </Checkbox>
    </Speed>
  )
}

/* The primary key with a check, or a dash while mixed. A new mark mounts each time the state
   changes, so going from mixed to checked draws the check too. */
function CheckboxIndicatorCheckbox({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CheckboxIndicator>) {
  return (
    <CheckboxIndicator
      aria-hidden
      className={withClassCheckbox(
        cn(
          "pointer-events-none absolute inset-0 grid place-items-center rounded-[inherit] [--kf-dash:1] [&_svg]:size-3",
          "bg-[var(--checkbox-accent,var(--primary))] text-[color:var(--checkbox-ink,var(--primary-foreground))] shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.25)]",
          "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_1px_2px_rgb(0_0_0/0.5)]",
          "[[data-slot=checkbox]:not([data-disabled]):not([data-readonly]):hover>&]:bg-[color-mix(in_oklab,var(--checkbox-accent,var(--primary)),var(--background)_10%)]",
        ),
        className,
      )}
      {...props}
    >
      {children ??
        ((state: { indeterminate: boolean }) => (
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {state.indeterminate ? (
              <path key="dash" d="M3 6h6" pathLength={1} />
            ) : (
              <path key="check" d="M2.75 6.25 5 8.5l4.25-5" pathLength={1} />
            )}
          </svg>
        ))}
    </CheckboxIndicator>
  )
}

function CheckboxGroup({
  speed,
  className,
  ...props
}: React.ComponentProps<typeof CheckboxGroup2> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <CheckboxGroup2 className={withClassCheckbox("flex flex-col gap-[var(--checkbox-gap,0.625rem)]", className)} {...props} />
    </Speed>
  )
}

export { CheckboxCheckbox, CheckboxGroup, CheckboxIndicatorCheckbox }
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
function InputGroupInput({ className, ...props }: React.ComponentProps<typeof InputGroup>) {
  return (
    <InputGroup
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

export { InputInput, InputClearInput, InputGroupInput, createInputController }
// ---- inlined from registry/components/keyframery/radio.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassRadio<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The gliding selection ring: a thin primary ring 4px outside the checked radio. */
function RadioGroupRadio({ speed, className, ...props }: React.ComponentProps<typeof RadioGroup> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <RadioGroup
        className={withClassRadio(
          cn(
            "flex flex-col gap-[var(--radio-gap,0.625rem)] outline-none [--kf-radio-pad:4px]",
            "before:bg-transparent before:shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--radio-ring,var(--primary))_28%,transparent)]",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

function RadioRadio({
  speed,
  className,
  children,
  ...props
}: React.ComponentProps<typeof Radio> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <Radio
        className={withClassRadio(
          cn(
            "relative inline-grid size-[var(--radio-size,18px)] shrink-0 cursor-pointer place-items-center rounded-[var(--radio-radius,9999px)] outline-none select-none",
            /* A small round field; the primary key is the indicator, which pops in on top. */
            "bg-[var(--radio-surface,var(--background))] shadow-[0_0_0_1px_rgb(0_0_0/0.14),0_1px_2px_rgb(0_0_0/0.05)]",
            "dark:bg-[var(--radio-surface,color-mix(in_oklab,var(--accent)_40%,transparent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.14)]",
            "not-data-disabled:not-data-readonly:hover:shadow-[0_0_0_1px_rgb(0_0_0/0.24),0_1px_2px_rgb(0_0_0/0.06)]",
            "dark:not-data-disabled:not-data-readonly:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.24)]",
            "transition-[box-shadow,scale] motion-reduce:transition-none!",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default",
          ),
          className,
        )}
        {...props}
      >
        {children ?? <RadioIndicatorRadio />}
      </Radio>
    </Speed>
  )
}

/* A primary disc holding a dot. */
function RadioIndicatorRadio({ className, ...props }: React.ComponentProps<typeof RadioIndicator>) {
  return (
    <RadioIndicator
      aria-hidden
      className={withClassRadio(
        cn(
          "pointer-events-none absolute inset-0 grid place-items-center rounded-[var(--radio-radius,9999px)]",
          "bg-[var(--radio-selected,var(--primary))] shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.25)]",
          "dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_1px_2px_rgb(0_0_0/0.5)]",
          "after:size-[var(--radio-dot-size,7px)] after:rounded-[var(--radio-radius,9999px)] after:bg-[var(--radio-dot,var(--primary-foreground))] after:content-['']",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { RadioRadio, RadioGroupRadio, RadioIndicatorRadio }
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Questionnaire({ speed, className, ...props }: React.ComponentProps<typeof QuestionnairePrimitivesQuestionnaire> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <QuestionnairePrimitivesQuestionnaire className={withClass("flex w-full min-w-0 flex-col gap-[var(--questionnaire-gap,1.25rem)]", className)} {...props} />
    </Speed>
  )
}

/* The count over a thin track; the fill grows on a spring as you go. */
function QuestionnaireProgress({ className, ...props }: React.ComponentProps<typeof QuestionnaireProgressPrimitivesQuestionnaire>) {
  return (
    <QuestionnaireProgressPrimitivesQuestionnaire
      className={withClass(
        cn(
          "relative pb-3 text-[12px] leading-[1.2] font-medium text-[color:var(--questionnaire-muted,var(--muted-foreground))] tabular-nums",
          "before:absolute before:inset-x-0 before:bottom-0 before:h-[3px] before:rounded-full before:bg-muted before:content-['']",
          "after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:rounded-full after:bg-[var(--questionnaire-accent,var(--primary))] after:content-['']",
        ),
        className,
      )}
      {...props}
    />
  )
}

function QuestionnaireItems(props: React.ComponentProps<typeof QuestionnaireItemsPrimitivesQuestionnaire>) {
  return <QuestionnaireItemsPrimitivesQuestionnaire {...props} />
}

function QuestionnaireItem({ className, ...props }: React.ComponentProps<typeof QuestionnaireItemPrimitivesQuestionnaire>) {
  return <QuestionnaireItemPrimitivesQuestionnaire className={withClass("m-0 min-w-0 border-0 p-0 outline-none", className)} {...props} />
}

function QuestionnaireTitle({ className, ...props }: React.ComponentProps<typeof QuestionnaireTitlePrimitivesQuestionnaire>) {
  return (
    <QuestionnaireTitlePrimitivesQuestionnaire
      className={withClass("float-left mb-1 w-full p-0 text-[15px] leading-snug font-semibold tracking-tight text-pretty", className)}
      {...props}
    />
  )
}

function QuestionnaireDescription({ className, ...props }: React.ComponentProps<typeof QuestionnaireDescriptionPrimitivesQuestionnaire>) {
  return (
    <QuestionnaireDescriptionPrimitivesQuestionnaire
      className={withClass("clear-left text-[length:var(--questionnaire-font,13px)] leading-snug text-pretty text-[color:var(--questionnaire-muted,var(--muted-foreground))]", className)}
      {...props}
    />
  )
}

/* The cards, with one primary ring that glides to the chosen card. */
function QuestionnaireChoices({ className, groupClassName, ...props }: React.ComponentProps<typeof QuestionnaireChoicesPrimitivesQuestionnaire>) {
  return (
    <QuestionnaireChoicesPrimitivesQuestionnaire
      className={withClass("clear-left mt-4 min-w-0", className)}
      groupClassName={cn(
        "grid gap-2 outline-none [--kf-radio-pad:0px]",
        "before:z-10 before:rounded-[var(--questionnaire-radius,12px)] before:bg-transparent before:shadow-[0_0_0_1.5px_var(--questionnaire-accent,var(--primary))]",
        groupClassName,
      )}
      {...props}
    />
  )
}

/* A card: control, text, and a key when shortcuts are on. */
function QuestionnaireChoice({ className, ...props }: React.ComponentProps<typeof QuestionnaireChoicePrimitivesQuestionnaire>) {
  return (
    <QuestionnaireChoicePrimitivesQuestionnaire
      control={(state) =>
        state.type === "checkbox" ? (
          <CheckboxCheckbox value={props.value} disabled={state.disabled} />
        ) : (
          <RadioRadio value={props.value} disabled={state.disabled} className="data-checked:[anchor-name:none]" />
        )
      }
      className={withClass(
        cn(
          "relative flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--questionnaire-radius,12px)] bg-[var(--questionnaire-face,var(--background))] px-[var(--questionnaire-inset-x,0.75rem)] py-2.5 text-[length:var(--questionnaire-font,13px)] select-none",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.04)] dark:bg-[var(--questionnaire-face,var(--card))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
          "transition-[box-shadow,background-color,scale] duration-[calc(150ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none",
          "hover:shadow-[0_0_0_1px_rgb(0_0_0/0.15),0_1px_2px_rgb(0_0_0/0.05)] dark:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.15)]",
          "data-checked:bg-[color-mix(in_oklab,var(--background),var(--foreground)_2.5%)] dark:data-checked:bg-accent/60",
          "data-[type=checkbox]:data-checked:shadow-[0_0_0_1.5px_var(--questionnaire-accent,var(--primary))]",
          "data-invalid:shadow-[0_0_0_1px_color-mix(in_oklab,var(--destructive)_55%,transparent)]",
          "*:data-[slot=questionnaire-choice-label]:flex *:data-[slot=questionnaire-choice-label]:min-w-0 *:data-[slot=questionnaire-choice-label]:flex-1 *:data-[slot=questionnaire-choice-label]:flex-col *:data-[slot=questionnaire-choice-label]:gap-1 *:data-[slot=questionnaire-choice-label]:leading-snug",
          "*:data-[slot=questionnaire-choice-shortcut]:ms-auto *:data-[slot=questionnaire-choice-shortcut]:grid *:data-[slot=questionnaire-choice-shortcut]:size-5 *:data-[slot=questionnaire-choice-shortcut]:shrink-0 *:data-[slot=questionnaire-choice-shortcut]:place-items-center *:data-[slot=questionnaire-choice-shortcut]:rounded-[5px]",
          "*:data-[slot=questionnaire-choice-shortcut]:font-sans *:data-[slot=questionnaire-choice-shortcut]:text-[10.5px] *:data-[slot=questionnaire-choice-shortcut]:font-medium *:data-[slot=questionnaire-choice-shortcut]:text-[color:var(--questionnaire-muted,var(--muted-foreground))]",
          "*:data-[slot=questionnaire-choice-shortcut]:shadow-[0_0_0_1px_rgb(0_0_0/0.1),0_1px_0_rgb(0_0_0/0.08)] dark:*:data-[slot=questionnaire-choice-shortcut]:shadow-[0_0_0_1px_rgb(255_255_255/0.12)]",
          "data-checked:*:data-[slot=questionnaire-choice-shortcut]:text-foreground",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Secondary text under a choice's label. */
function QuestionnaireChoiceDescription({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("text-[12px] text-[color:var(--questionnaire-muted,var(--muted-foreground))]", className)} {...props} />
}

/* A freeform answer, styled as Keyframery's input. Give it an `aria-label`. */
function QuestionnaireInput({ className, inputClassName, ...props }: React.ComponentProps<typeof QuestionnaireInputPrimitivesQuestionnaire>) {
  return (
    <QuestionnaireInputPrimitivesQuestionnaire
      className={cn("w-full min-w-0", className)}
      inputClassName={cn("h-11", inputClassName)}
      control={InputInput}
      {...props}
    />
  )
}

function QuestionnaireError({ className, ...props }: React.ComponentProps<typeof QuestionnaireErrorPrimitivesQuestionnaire>) {
  return <QuestionnaireErrorPrimitivesQuestionnaire className={withClass("mt-2.5 text-[12.5px] text-destructive", className)} {...props} />
}

function QuestionnaireActions({ className, ...props }: React.ComponentProps<typeof QuestionnaireActionsPrimitivesQuestionnaire>) {
  return (
    <QuestionnaireActionsPrimitivesQuestionnaire
      className={withClass("flex min-h-9 items-center justify-end gap-2 *:data-[slot=questionnaire-previous]:*:me-auto", className)}
      {...props}
    />
  )
}

type ActionProps = Omit<React.ComponentProps<typeof QuestionnaireNextPrimitivesQuestionnaire>, "children"> &
  Pick<React.ComponentProps<typeof ButtonButton>, "variant" | "size"> & { children?: React.ReactNode }

function QuestionnairePrevious({ children, variant = "ghost", size = "lg", buttonProps, ...props }: ActionProps) {
  return (
    <QuestionnairePreviousPrimitivesQuestionnaire {...props}>
      <ButtonButton type="button" variant={variant} size={size} {...buttonProps}>
        {children ?? "Back"}
      </ButtonButton>
    </QuestionnairePreviousPrimitivesQuestionnaire>
  )
}

function QuestionnaireSkip({ children, variant = "ghost", size = "lg", buttonProps, ...props }: ActionProps) {
  return (
    <QuestionnaireSkipPrimitivesQuestionnaire {...props}>
      <ButtonButton type="button" variant={variant} size={size} className="text-[color:var(--questionnaire-muted,var(--muted-foreground))]" {...buttonProps}>
        {children ?? "Skip"}
      </ButtonButton>
    </QuestionnaireSkipPrimitivesQuestionnaire>
  )
}

function QuestionnaireNext({ children, variant = "primary", size = "lg", buttonProps, ...props }: ActionProps) {
  return (
    <QuestionnaireNextPrimitivesQuestionnaire {...props}>
      <ButtonButton type="button" variant={variant} size={size} {...buttonProps}>
        {children ?? "Next"}
        <ButtonArrow />
      </ButtonButton>
    </QuestionnaireNextPrimitivesQuestionnaire>
  )
}

function QuestionnaireSubmit({ children, variant = "primary", size = "lg", buttonProps, ...props }: ActionProps) {
  return (
    <QuestionnaireSubmitPrimitivesQuestionnaire {...props}>
      <ButtonButton type="submit" variant={variant} size={size} {...buttonProps}>
        {children ?? "Submit"}
      </ButtonButton>
    </QuestionnaireSubmitPrimitivesQuestionnaire>
  )
}

export { Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoiceDescription, QuestionnaireChoices, QuestionnaireDescription, QuestionnaireError, QuestionnaireInput, QuestionnaireItem, QuestionnaireItems, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSkip, QuestionnaireSubmit, QuestionnaireTitle }


export default Questionnaire
