"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button as ButtonPart } from "@ui-sdk/react/button"
import { announce, definePrimitive, isComposing, animateIn, type ChangeDetails, createChange, css, elements, animateOut, dispatch } from "@ui-sdk/core"
import { FileInputDropzone as FileInputDropzone2, FileInputItem as FileInputItemPart, FileInputItemRemove as FileInputItemRemovePart, FileInputTrigger as FileInputTriggerPart, FileInput, createFileInputController, formatFileSize } from "@ui-sdk/react/file-input"
import { createParts, type PartProps } from "@ui-sdk/react/primitive"
import { Textarea } from "@ui-sdk/react/textarea"
import { TriggerMenuInput as TriggerMenuInput2, TriggerMenuContent as TriggerMenuContentPart, TriggerMenuItem as TriggerMenuItemPart, TriggerMenuList as TriggerMenuListPart, createTriggerMenuController, textFieldAdapter, TriggerMenu as TriggerMenu2, TriggerMenuData, TriggerMenuEmpty as TriggerMenuEmpty2, TriggerMenuGroup as TriggerMenuGroup2, TriggerMenuGroupLabel as TriggerMenuGroupLabel2, TriggerMenuHint as TriggerMenuHint2, TriggerMenuItemIcon as TriggerMenuItemIcon2, TriggerMenuProps, TriggerMenuSeparator as TriggerMenuSeparator2, TriggerMenuStatus as TriggerMenuStatus2, TriggerDefinition } from "@ui-sdk/react/trigger-menu"
import { SelectContent as SelectContentPart, SelectItem as SelectItemPart, SelectItemIndicator as SelectItemIndicatorPart, SelectSelectAll as SelectSelectAllPart, SelectTrigger as SelectTriggerPart, SelectValue as SelectValuePart, createSelectController, ListData, Select as Select2, SelectArrow as SelectArrow2, SelectClear as SelectClear2, SelectEmpty as SelectEmpty2, SelectGroup as SelectGroup2, SelectGroupLabel as SelectGroupLabel2, SelectInput as SelectInput2, SelectItemIcon as SelectItemIcon2, SelectItemText as SelectItemText2, SelectLabel as SelectLabel2, SelectList as SelectList2, SelectProps, SelectSeparator as SelectSeparator2, SelectStatus as SelectStatus2, SelectValueIcon as SelectValueIcon2 } from "@ui-sdk/react/select"
import { TooltipContent as TooltipContentPart, TooltipTrigger as TooltipTriggerPart, Tooltip as Tooltip2, TooltipArrow as TooltipArrow2, TooltipShortcut as TooltipShortcut2 } from "@ui-sdk/react/tooltip"

// ---- inlined from registry/components/keyframery/primitives/button.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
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
      className={withClass(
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
// ---- inlined from registry/components/keyframery/core/prompt-composer-core.ts ----
type PromptComposerStatus = "ready" | "submitted" | "streaming" | "error"

type PromptComposerSubmitOn = "enter" | "mod+enter"

type PromptComposerOptions = {
  /** Where the conversation is: `"ready"`, `"submitted"` (sent, waiting for the reply), `"streaming"` (the reply is coming in) or `"error"`. */
  status?: PromptComposerStatus
  /** Which key sends: `"enter"` (Shift+Enter for a new line) or `"mod+enter"` (Enter for a new line). Cmd/Ctrl+Enter always sends. */
  submitOn?: PromptComposerSubmitOn
  /** Nothing to send: no text and no files. */
  empty?: boolean
  /** Turns the whole composer off. */
  disabled?: boolean
  /** Asked to send: a key, the agent, or `submit()`. */
  onSubmit?: (details: { event?: Event }) => void
  /** Asked to stop the reply. */
  onStop?: (details: { event?: Event }) => void
}

type PromptComposerState = {
  status: PromptComposerStatus
  empty: boolean
  disabled: boolean
}

const statusOf = (status: string | undefined): PromptComposerStatus =>
  status === "submitted" || status === "streaming" || status === "error" ? status : "ready"

/* Enter pressed while a suggestion list was open at the caret belongs to that list, even when the
   list has closed by the time the key reaches the root (it chose an item). Noted on the way down. */
const menuKeys = new WeakSet<Event>()
const listOpen = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.hasAttribute("data-open") || target.getAttribute("aria-expanded") === "true")

const busy = (status: PromptComposerStatus) => status === "submitted" || status === "streaming"

const isApple = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)

const promptComposer = definePrimitive({
  name: "prompt-composer",
  options: {
    status: "string",
    submitOn: "string",
    empty: "boolean",
    disabled: "boolean",
    onSubmit: "callback",
    onStop: "callback",
  },
  state: (options: PromptComposerOptions): PromptComposerState => ({
    status: statusOf(options.status),
    empty: options.empty ?? true,
    disabled: options.disabled ?? false,
  }),
  sync: (options) => ({
    status: statusOf(options.status),
    empty: options.empty ?? true,
    disabled: options.disabled ?? false,
  }),
  controlled: ["status", "empty"],
  api: (context) => {
    const canSubmit = () => {
      const { status, empty, disabled } = context.store.get()
      return !disabled && !empty && !busy(status)
    }
    return {
      /** Sends what is in the composer, unless it is empty, disabled or a reply is on its way. */
      submit(event?: Event) {
        if (!canSubmit()) return false
        context.options().onSubmit?.({ event })
        return true
      },
      /** Stops the reply that is on its way. */
      stop(event?: Event) {
        const { status, disabled } = context.store.get()
        if (disabled || !busy(status)) return false
        context.options().onStop?.({ event })
        return true
      },
      internal: {
        /* Enter, from the field inside. A part that used the key already prevented it. */
        keydown(event: KeyboardEvent, submit: (event?: Event) => boolean) {
          if (event.key !== "Enter" || event.defaultPrevented || menuKeys.has(event)) return
          if (isComposing(event) || event.keyCode === 229) return
          if (!(event.target instanceof HTMLTextAreaElement)) return
          const mod = isApple() ? event.metaKey : event.ctrlKey
          const submitOn = context.options().submitOn === "mod+enter" ? "mod+enter" : "enter"
          const sends = mod ? !event.shiftKey : submitOn === "enter" && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey
          if (!sends) return
          /* The send key never adds a line, even when there is nothing to send yet. */
          event.preventDefault()
          submit(event)
        },
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, PromptComposerState>({
      role: "group",
      state: (state) => ({ ...state }),
      attrs: (state) => ({
        "data-status": state.status,
        "data-empty": state.empty ? "" : undefined,
        "data-disabled": state.disabled ? "" : undefined,
        "aria-busy": busy(state.status) ? "true" : undefined,
      }),
      on: { keydown: (event, { api }) => api.internal.keydown(event as KeyboardEvent, api.submit) },
      /* Says when a reply starts or fails, and notes keys meant for an open suggestion list. */
      bind: (el) => {
        const noteMenuKey = (event: KeyboardEvent) => {
          if (event.key === "Enter" && listOpen(event.target)) menuKeys.add(event)
        }
        el.addEventListener("keydown", noteMenuKey, true)
        let was = el.getAttribute("data-status")
        const observer = new MutationObserver(() => {
          const now = el.getAttribute("data-status")
          if (now === was) return
          const before = was
          was = now
          if (now === "streaming" && before !== "streaming") announce(el.getAttribute("data-announce-streaming") ?? "Replying", { priority: "polite" })
          if (now === "error") announce(el.getAttribute("data-announce-error") ?? "The reply failed", { priority: "assertive" })
        })
        observer.observe(el, { attributes: true, attributeFilter: ["data-status"] })
        return () => {
          observer.disconnect()
          el.removeEventListener("keydown", noteMenuKey, true)
        }
      },
    }),
    /* The files above the text. It holds attachments, which name themselves. */
    attachments: slot({}),
    /* The row of actions along the foot: attach, the model, your own, the count and Send. */
    toolbar: slot({}),
    /* What shows over the box while files are dragged over it. Decorative: the drop zone is announced by the file input. */
    drop: slot({
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    /* The length of the message, beside Send. `near` and `over` the limit show as data attributes. */
    count: slot<{ near?: boolean; over?: boolean }>({
      props: { near: "boolean", over: "boolean" },
      attrs: (_state, part) => ({
        "data-near": part.props.near ? "" : undefined,
        "data-over": part.props.over ? "" : undefined,
        "aria-live": part.props.near || part.props.over ? "polite" : undefined,
      }),
    }),
  }),
  agent: { actions: ["submit", "stop"] },
})

export { promptComposer, PromptComposerOptions, PromptComposerStatus, PromptComposerSubmitOn }
// ---- inlined from registry/components/keyframery/primitives/prompt-composer.tsx ----
const parts = createParts(promptComposer, { root: "div", attachments: "div", toolbar: "div", drop: "div", count: "span" })

type ClassName<S> = string | ((state: S) => string | undefined) | undefined
function withClassPrimitivesPromptComposer<S>(base: string, className: ClassName<S>) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The root. Everything that follows the status is styled from it (`group/prompt-composer`). */
function PromptComposerPrimitivesPromptComposer({ className, ...props }: React.ComponentProps<typeof parts.Root>) {
  return <parts.Root className={withClassPrimitivesPromptComposer("group/prompt-composer relative", className)} {...props} />
}

/* The box: a UI SDK drop zone, so files dropped on it or pasted into the text are attached.
   It leans toward files dragged over it. */
function PromptComposerDropzone({ className, ...props }: React.ComponentProps<typeof FileInputDropzone2>) {
  return (
    <FileInputDropzone2
      data-composer-part="box"
      className={withClassPrimitivesPromptComposer(
        cn(
          "group/prompt-composer-box relative isolate",
          "[transition:scale_calc(420ms*var(--kf-speed,1))_var(--ease-spring),box-shadow_calc(180ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(180ms*var(--kf-speed,1))_var(--ease-house)]",
          "data-dragging:scale-[calc(1+0.012*var(--kf-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Shown over the box while files are dragged over it. Fades in; its content rises a little. */
function PromptComposerDrop({ className, ...props }: React.ComponentProps<typeof parts.Drop>) {
  return (
    <parts.Drop
      className={withClassPrimitivesPromptComposer(
        cn(
          "pointer-events-none absolute inset-0 z-20 opacity-0",
          "transition-opacity duration-[calc(160ms*var(--kf-speed,1))] ease-house",
          "group-data-dragging/prompt-composer-box:opacity-100 group-data-dragging/prompt-composer-box:duration-[calc(220ms*var(--kf-speed,1))]",
          "*:translate-y-[calc(0.375rem*var(--kf-flourish,1))] *:transition-[translate] *:duration-[calc(420ms*var(--kf-speed,1))] *:ease-spring",
          "group-data-dragging/prompt-composer-box:*:translate-y-0",
          "motion-reduce:transition-none! motion-reduce:*:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The row of files above the text. It opens to its height when the first file arrives and closes
   as the last one leaves, so the text below moves instead of jumping. Put the files inside. */
function PromptComposerAttachments({ className, children, ...props }: React.ComponentProps<typeof parts.Attachments>) {
  return (
    <parts.Attachments
      className={withClassPrimitivesPromptComposer(
        cn(
          "grid grid-rows-[0fr] [transition:grid-template-rows_calc(320ms*var(--kf-speed,1))_var(--ease-house)]",
          "has-[[data-slot=attachment]:not([data-removing])]:grid-rows-[1fr] has-[[data-slot=attachment]:not([data-removing])]:[transition-duration:calc(380ms*var(--kf-speed,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    >
      {(state) => <div className="min-h-0 overflow-hidden">{typeof children === "function" ? children(state) : children}</div>}
    </parts.Attachments>
  )
}

const PromptComposerToolbar = parts.Toolbar

/* The text field: UI SDK's trigger menu input (so @ and / open suggestions at the caret) rendered as
   UI SDK's textarea (so it grows with its text and an agent can read and set it). */
function PromptComposerInput({
  className,
  ...props
}: React.ComponentProps<typeof Textarea>) {
  const { value, defaultValue, onValueChange, autoResize = true, controller, ...rest } = props
  return (
    <TriggerMenuInput2
      {...(rest as React.ComponentProps<typeof TriggerMenuInput2>)}
      data-slot="prompt-composer-input"
      render={<Textarea autoResize={autoResize} value={value} defaultValue={defaultValue} onValueChange={onValueChange} controller={controller} />}
      className={withClassPrimitivesPromptComposer("transition-[color] duration-[calc(150ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!", className as ClassName<unknown>)}
    />
  )
}

/* One glyph of the send button. All three are there; `--kf-glyph` (1 shown, 0 hidden) follows the
   root's `data-status`. A glyph leaves quickly and the next one arrives a beat later. */
const glyph = cn(
  "absolute inset-0 grid place-items-center",
  "opacity-(--kf-glyph) [scale:calc(1-(1-var(--kf-glyph))*(0.1+0.4*var(--kf-flourish,1)))] [rotate:calc((1-var(--kf-glyph))*-45deg*var(--kf-flourish,1))] [filter:blur(calc((1-var(--kf-glyph))*3px*var(--kf-flourish,1)))]",
  "[transition-property:opacity,scale,rotate,filter] [transition-timing-function:var(--ease-house),var(--ease-pop),var(--ease-spring),var(--ease-house)]",
  "[transition-duration:calc((140ms+var(--kf-glyph)*80ms)*var(--kf-speed,1)),calc((160ms+var(--kf-glyph)*260ms)*var(--kf-speed,1)),calc((160ms+var(--kf-glyph)*260ms)*var(--kf-speed,1)),calc((140ms+var(--kf-glyph)*100ms)*var(--kf-speed,1))]",
  "[transition-delay:calc(var(--kf-glyph)*60ms*var(--kf-speed,1))]",
  "motion-reduce:[transition:none]!",
)

function SendGlyphs() {
  return (
    <>
      <span
        data-slot="prompt-composer-send-icon"
        data-icon="send"
        className={cn(glyph, "[--kf-glyph:1] group-data-[status=submitted]/prompt-composer:[--kf-glyph:0] group-data-[status=streaming]/prompt-composer:[--kf-glyph:0]")}
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 13V3.5M3.75 7.5 8 3.25l4.25 4.25" />
        </svg>
      </span>
      <span data-slot="prompt-composer-send-icon" data-icon="wait" className={cn(glyph, "[--kf-glyph:0] group-data-[status=submitted]/prompt-composer:[--kf-glyph:1]")}>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          className="animate-spin [animation-duration:calc(800ms*var(--kf-speed,1))] motion-reduce:[animation-duration:calc(2400ms*var(--kf-speed,1))]"
        >
          <circle cx="8" cy="8" r="5.25" opacity="0.3" />
          <path d="M8 2.75A5.25 5.25 0 0 1 13.25 8" />
        </svg>
      </span>
      <span data-slot="prompt-composer-send-icon" data-icon="stop" className={cn(glyph, "[--kf-glyph:0] group-data-[status=streaming]/prompt-composer:[--kf-glyph:1]")}>
        <svg viewBox="0 0 16 16" fill="currentColor">
          <rect x="4.25" y="4.25" width="7.5" height="7.5" rx="1.75" />
        </svg>
      </span>
    </>
  )
}

/* Send, which becomes Stop while a reply is on its way. A UI SDK button; with no children it shows
   the arrow, the spinner ("submitted") or the stop square ("streaming"), from the root's status. */
function PromptComposerSend({ className, children, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <Button data-slot="prompt-composer-send" pendingIndicator={null} className={withClassPrimitivesPromptComposer("relative", className)} {...props}>
      {children ?? <SendGlyphs />}
    </Button>
  )
}

/* The count beside Send. Its colour eases as it nears the limit (`data-near`, `data-over`). */
function PromptComposerCount({ className, ...props }: React.ComponentProps<typeof parts.Count>) {
  return (
    <parts.Count
      className={withClassPrimitivesPromptComposer("transition-[color,opacity] duration-[calc(200ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

export { PromptComposerPrimitivesPromptComposer, PromptComposerAttachments, PromptComposerCount, PromptComposerDrop, PromptComposerDropzone, PromptComposerInput, PromptComposerSend, PromptComposerToolbar }
// ---- inlined from registry/components/keyframery/primitives/file-input.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesFileInput<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* While files are over it, the zone lifts toward them on a spring. The lift scales with --kf-flourish;
   the colour change stays. */
function FileInputDropzone({
  className,
  ...props
}: React.ComponentProps<typeof FileInputDropzone2>) {
  return (
    <FileInputDropzone2
      className={withClassPrimitivesFileInput(
        cn(
          "[transition:translate_calc(460ms*var(--kf-speed,1))_var(--ease-spring),scale_calc(460ms*var(--kf-speed,1))_var(--ease-spring),border-color_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house),box-shadow_calc(200ms*var(--kf-speed,1))_var(--ease-house)]",
          "data-dragging:-translate-y-[calc(0.375rem*var(--kf-flourish,1))] data-dragging:scale-[calc(1+0.02*var(--kf-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function FileInputTrigger({ className, ...props }: React.ComponentProps<typeof FileInputTriggerPart>) {
  return (
    <FileInputTriggerPart
      className={withClassPrimitivesFileInput(
        cn(
          "[transition:scale_calc(260ms*var(--kf-speed,1))_var(--ease-pop),translate_calc(260ms*var(--kf-speed,1))_var(--ease-pop),box-shadow_calc(120ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(120ms*var(--kf-speed,1))_var(--ease-house)] active:scale-[calc(1-0.04*var(--kf-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Cascade: rows rise in out of a blur, each one 32ms after the row above it. Only opacity,
   translate and filter transition here, so the delay never slows anything else. The rise, blur and
   stagger scale with --kf-flourish; the fade stays. */
function FileInputItem({ className, ...props }: React.ComponentProps<typeof FileInputItemPart>) {
  return (
    <FileInputItemPart
      className={withClassPrimitivesFileInput(
        cn(
          "transition-[opacity,translate,filter] duration-[calc(420ms*var(--kf-speed,1))] ease-spring [transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1)*var(--kf-flourish,1)))]",
          "starting:translate-y-[calc(0.5rem*var(--kf-flourish,1))] starting:opacity-0 starting:blur-[calc(4px*var(--kf-flourish,1))]",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function FileInputItemRemove({
  className,
  ...props
}: React.ComponentProps<typeof FileInputItemRemovePart>) {
  return (
    <FileInputItemRemovePart
      className={withClassPrimitivesFileInput(
        cn(
          "[transition:scale_calc(260ms*var(--kf-speed,1))_var(--ease-pop),color_calc(150ms*var(--kf-speed,1)),background-color_calc(150ms*var(--kf-speed,1))] active:scale-[calc(1-0.18*var(--kf-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { FileInputDropzone, FileInputItem, FileInputItemRemove, FileInputTrigger }
// ---- inlined from registry/components/keyframery/core/message-scroller-core.ts ----
/** What the scroller reads from the scroll area it follows: UI SDK's scroll-area controller. */
type MessageScrollerScroller = {
  scrollToEnd(options?: { behavior?: "instant" | "smooth" }): void
  isAtEnd(): boolean
  isSticking(): boolean
}

/* None of these is in the shared vocabulary: a message arrived while the reader was away, the
   reader asked for the end, the reader scrolled back down by themselves. */
type MessageScrollerUnreadReason = "item-arrived" | "scroll-to-end" | "scroll"

type MessageScrollerOptions = {
  /** The scroll area's controller, from `createScrollAreaController()`. */
  scroller?: MessageScrollerScroller
  /** How many messages arrived while the reader was away from the end. */
  unread?: number
  defaultUnread?: number
  onUnreadChange?: (unread: number, details: ChangeDetails<MessageScrollerUnreadReason>) => void
}

type MessageScrollerState = {
  unread: number
  /** False until the first frame after the scroller binds: what is there by then is history. */
  ready: boolean
  /** The items that were there when the scroller first showed. */
  history: string[]
}

/* Elements that have played their entrance. A binding can run again for the same element (React's
   strict mode, a re-render with new part props), and the entrance must not replay. */
const entered = new WeakSet<HTMLElement>()

/** Plays a part's entrance (`data-starting-style` for its first frame) once per element, unless it
    sits in a message that was already there when its message scroller first showed. */
function enter(el: HTMLElement) {
  if (entered.has(el)) return
  entered.add(el)
  if (el.closest("[data-history]")) return
  animateIn(el)
}

const messageScroller = definePrimitive({
  name: "message-scroller",
  options: { scroller: "value", unread: "number", defaultUnread: "number", onUnreadChange: "callback" },
  controlled: ["unread"],
  state: (options: MessageScrollerOptions): MessageScrollerState => ({
    unread: options.unread ?? options.defaultUnread ?? 0,
    ready: false,
    history: [],
  }),
  sync: (options) => (options.unread === undefined ? {} : { unread: options.unread }),
  api: (context) => {
    const change = createChange(context)
    /* Items already counted or followed, so a binding that runs twice (React's strict mode, a
       remount) never counts a message twice. */
    const arrived = new Set<string>()
    const scroller = () => context.options().scroller
    /* With `stickToEnd` the view follows growth after it happens, so "at the end" right after a
       message is added reads as sticking, not as the scroll position. */
    const following = () => {
      const s = scroller()
      return s ? s.isSticking() || s.isAtEnd() : true
    }

    return {
      /** Brings the view down to the newest message and clears the unread count. */
      scrollToEnd(event?: Event) {
        scroller()?.scrollToEnd({ behavior: "smooth" })
        if (context.store.get().unread) change("unread", 0, { reason: "scroll-to-end", event })
      },
      /** The root's binding: marks the history once the first frame is out, and clears the count
          when the reader scrolls back to the end. Scroll events do not bubble, so it listens in
          the capture phase. */
      watch(el: HTMLElement) {
        const frame = requestAnimationFrame(() => {
          context.store.set({ ready: true, history: elements(context, "item").map((item) => item.key) })
        })
        const onScroll = (event: Event) => {
          if (context.store.get().unread && scroller()?.isAtEnd()) change("unread", 0, { reason: "scroll", event })
        }
        el.addEventListener("scroll", onScroll, { capture: true, passive: true })
        return () => {
          cancelAnimationFrame(frame)
          el.removeEventListener("scroll", onScroll, { capture: true })
        }
      },
      /** An item's binding: a message that arrives after the first frame plays its entrance, counts
          as unread while the reader is away, or brings the view down when it is the person's own. */
      arrive(el: HTMLElement, key: string, follow: boolean | undefined) {
        if (!context.store.get().ready) {
          /* History: remembered, so a later binding of the same item never counts it. */
          arrived.add(key)
          entered.add(el)
        } else if (!arrived.has(key)) {
          arrived.add(key)
          if (follow) scroller()?.scrollToEnd({ behavior: "smooth" })
          else if (!following()) change("unread", context.store.get().unread + 1, { reason: "item-arrived" })
        }
        enter(el)
        return () => {
          /* Forget it once it has really left, so the same message can arrive again later. */
          requestAnimationFrame(() => {
            if (!el.isConnected) arrived.delete(key)
          })
        }
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { unread: number }>({
      state: (state) => ({ unread: state.unread }),
      attrs: (state) => ({
        "data-unread": state.unread ? String(state.unread) : undefined,
        style: css({ "--message-scroller-unread": String(state.unread) }),
      }),
      bind: (el, part) => part.api.watch(el),
    }),
    item: slot<{ value: string; follow?: boolean }, { history: boolean }>({
      props: { value: "string", follow: "boolean" },
      state: (state, part) => ({ history: !state.ready || state.history.includes(part.key) }),
      attrs: (state, part) => ({
        "data-history": !state.ready || state.history.includes(part.key) ? "" : undefined,
      }),
      bind: (el, part) => part.api.arrive(el, part.key, part.props.follow),
    }),
    /* The words on the jump-to-latest button. */
    label: slot<{}, { unread: number }>({
      state: (state) => ({ unread: state.unread }),
      attrs: (state) => ({ "data-unread": state.unread ? String(state.unread) : undefined }),
    }),
  }),
  /* Keep the unread count readable even at zero; an agent can bring the view to the end. */
  agent: { actions: ["scrollToEnd"] },
})

export { enter, messageScroller, MessageScrollerOptions, MessageScrollerScroller, MessageScrollerUnreadReason }
// ---- inlined from registry/components/keyframery/core/attachment-core.ts ----
type AttachmentStatus = "idle" | "uploading" | "processing" | "error" | "done"

/* Not in the shared vocabulary: the person pressed the attachment's remove action. */
type AttachmentRemoveReason = "remove-press" | "imperative"

type AttachmentOptions = {
  /** Where the file is: `"idle"` (not sent yet), `"uploading"`, `"processing"`, `"error"` or `"done"`. */
  status?: AttachmentStatus
  /** How much of the upload is done, from 0 to 100. Drawn while uploading. */
  progress?: number
  /** `"default"`, `"sm"` or `"xs"`. */
  size?: "default" | "sm" | "xs"
  /** `"horizontal"`: a chip with the media at the start. `"vertical"`: a tile with the media on top. */
  orientation?: "horizontal" | "vertical"
  /** What `onRemove` reports, like the file's id. */
  value?: string
  /** Called once the attachment has left, so the app can drop it. Cancel to keep it. */
  onRemove?: (value: string | undefined, details: { reason: AttachmentRemoveReason; event?: Event; cancel(): void }) => void
}

type AttachmentState = {
  status: AttachmentStatus
  progress: number
  size: "default" | "sm" | "xs"
  orientation: "horizontal" | "vertical"
  removing: boolean
}

const focusable = "button:not([disabled]), a[href], input, [tabindex]:not([tabindex='-1'])"

const attachment = definePrimitive({
  name: "attachment",
  options: {
    status: "string",
    progress: "number",
    size: "string",
    orientation: "string",
    value: "string",
    onRemove: "callback",
  },
  state: (options: AttachmentOptions): AttachmentState => ({
    status: options.status ?? "done",
    progress: options.progress ?? 0,
    size: options.size ?? "default",
    orientation: options.orientation ?? "horizontal",
    removing: false,
  }),
  sync: (options) => ({
    status: options.status ?? "done",
    progress: options.progress ?? 0,
    size: options.size ?? "default",
    orientation: options.orientation ?? "horizontal",
  }),
  controlled: ["status", "progress", "removing"],
  api: (context) => {
    let stop: (() => void) | undefined
    context.onDestroy(() => stop?.())

    /* When focus is inside the attachment that leaves, hand it to the next one in its group (or
       the one before), so a keyboard user can keep removing. */
    const recoverFocus = (el: HTMLElement) => {
      if (!el.contains(document.activeElement)) return
      const group = el.closest("[data-slot='attachment-group']")
      const all = group ? Array.from(group.querySelectorAll<HTMLElement>("[data-slot='attachment']:not([data-removing])")) : []
      const at = all.indexOf(el)
      const next = all.slice(at + 1).find((other) => other !== el) ?? all.slice(0, Math.max(at, 0)).reverse()[0]
      const target = next?.querySelector<HTMLElement>(focusable)
      if (target) target.focus()
      else (document.activeElement as HTMLElement | null)?.blur()
    }

    return {
      /** Plays the exit, then calls `onRemove`. */
      remove(event?: Event) {
        if (context.store.get().removing) return
        const finish = () => {
          const canceled = dispatch(context, "onRemove", context.options().value, {
            reason: event ? "remove-press" : "imperative",
            event,
          })
          if (canceled) context.store.set({ removing: false })
        }
        const el = context.element("root")
        context.store.set({ removing: true })
        if (!el) return finish()
        recoverFocus(el)
        stop?.()
        stop = animateOut(el, finish)
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, AttachmentState>({
      role: "group",
      state: (state) => ({ ...state }),
      attrs: (state, part) => ({
        "aria-labelledby": `${part.id}-title`,
        "aria-describedby": `${part.id}-description`,
        "aria-busy": state.status === "uploading" || state.status === "processing" ? "true" : undefined,
        "data-status": state.status,
        "data-size": state.size,
        "data-orientation": state.orientation,
        "data-removing": state.removing ? "" : undefined,
        style: css({ "--attachment-progress": String(Math.min(100, Math.max(0, state.progress)) / 100) }),
      }),
      /* Entrance, and the size the exit collapses from (so the ones after it slide over). */
      bind: (el) => {
        enter(el)
        const measure = () => {
          el.style.setProperty("--attachment-width", `${el.offsetWidth}px`)
          el.style.setProperty("--attachment-height", `${el.offsetHeight}px`)
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(el)
        return () => {
          observer.disconnect()
        }
      },
    }),
    media: slot<{ variant?: "icon" | "image" }>({
      props: { variant: "string" },
      attrs: (_state, part) => ({ "data-variant": part.props.variant ?? "icon" }),
    }),
    content: slot({}),
    title: slot({
      attrs: (_state, part) => ({ id: `${part.id}-title` }),
    }),
    description: slot({
      attrs: (_state, part) => ({ id: `${part.id}-description` }),
    }),
    /* The upload line. Screen readers hear `aria-busy` on the group instead. */
    progress: slot({
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    actions: slot({
      on: {
        click: (event, { api }) => {
          if ((event.target as HTMLElement | null)?.closest("[data-action='remove']")) api.remove(event)
        },
      },
    }),
    /* A button over the whole attachment, to open or preview it. */
    trigger: slot({
      attrs: () => ({ type: "button" }),
    }),
  }),
  agent: { actions: ["remove"] },
})

const attachmentGroup = definePrimitive({
  name: "attachment-group",
  state: () => ({}),
  controlled: [],
  api: () => ({}),
  slots: (slot) => ({
    root: slot({}),
  }),
  agent: { actions: [] },
})

export { attachment, attachmentGroup, AttachmentOptions, AttachmentStatus }
// ---- inlined from registry/components/keyframery/primitives/attachment.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesAttachment<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const {
  Root: AttachmentRoot,
  Media: AttachmentMediaPart,
  Content: AttachmentContentPart,
  Title: AttachmentTitlePart,
  Description: AttachmentDescriptionPart,
  Progress: AttachmentProgressPart,
  Actions: AttachmentActionsPart,
  Trigger: AttachmentTriggerPart,
} = createParts(attachment, {
  root: "div",
  media: "div",
  content: "div",
  title: "span",
  description: "span",
  progress: "span",
  actions: "div",
  trigger: "button",
})
const { Root: AttachmentGroupRoot } = createParts(attachmentGroup, { root: "div" })

function Attachment({ className, ...props }: React.ComponentProps<typeof AttachmentRoot>) {
  return (
    <AttachmentRoot
      className={withClassPrimitivesAttachment(
        cn(
          "group/attachment origin-center",
          "[transition:scale_calc(520ms*var(--kf-speed,1))_var(--ease-pop),translate_calc(520ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(220ms*var(--kf-speed,1))_var(--ease-house),filter_calc(300ms*var(--kf-speed,1))_var(--ease-house)]",
          "data-starting-style:scale-[calc(0.95-0.15*var(--kf-flourish,1))] data-starting-style:translate-y-1.5 data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--kf-flourish,1))] data-starting-style:transition-none",
          /* Leave: shrink and fade, then give its room back. */
          "data-ending-style:scale-[calc(0.95-0.09*var(--kf-flourish,1))] data-ending-style:opacity-0 data-ending-style:blur-[calc(4px*var(--kf-flourish,1))]",
          "data-ending-style:[margin-inline-end:calc((var(--attachment-width,0px)+var(--attachment-gap,0px))*-1*var(--attachment-collapse-x,1))]",
          "data-ending-style:[margin-block-end:calc((var(--attachment-height,0px)+var(--attachment-gap,0px))*-1*var(--attachment-collapse-y,0))]",
          "data-ending-style:[transition:scale_calc(200ms*var(--kf-speed,1))_var(--ease-house),opacity_calc(180ms*var(--kf-speed,1))_var(--ease-house),filter_calc(180ms*var(--kf-speed,1))_var(--ease-house),margin-inline-end_calc(320ms*var(--kf-speed,1))_var(--ease-house)_calc(90ms*var(--kf-speed,1)),margin-block-end_calc(320ms*var(--kf-speed,1))_var(--ease-house)_calc(90ms*var(--kf-speed,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* An image dims and softens while its file uploads, and clears when it is done. */
function AttachmentMedia({ className, ...props }: React.ComponentProps<typeof AttachmentMediaPart>) {
  return (
    <AttachmentMediaPart
      className={withClassPrimitivesAttachment(
        cn(
          "data-[variant=image]:[&_img]:transition-[opacity,filter] data-[variant=image]:[&_img]:duration-[calc(420ms*var(--kf-speed,1))] data-[variant=image]:[&_img]:ease-house",
          "group-data-[status=uploading]/attachment:data-[variant=image]:[&_img]:opacity-60 group-data-[status=uploading]/attachment:data-[variant=image]:[&_img]:blur-[2px]",
          "group-data-[status=processing]/attachment:data-[variant=image]:[&_img]:opacity-75",
          "motion-reduce:[&_img]:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AttachmentContent(props: React.ComponentProps<typeof AttachmentContentPart>) {
  return <AttachmentContentPart {...props} />
}

function AttachmentTitle(props: React.ComponentProps<typeof AttachmentTitlePart>) {
  return <AttachmentTitlePart {...props} />
}

function AttachmentDescription(props: React.ComponentProps<typeof AttachmentDescriptionPart>) {
  return <AttachmentDescriptionPart {...props} />
}

/* The upload line: fills on a spring to `progress`, fades once the upload is over. */
function AttachmentProgress({ className, ...props }: React.ComponentProps<typeof AttachmentProgressPart>) {
  return (
    <AttachmentProgressPart
      className={withClassPrimitivesAttachment(
        cn(
          "origin-left rtl:origin-right [scale:var(--attachment-progress,0)_1]",
          "[transition:scale_calc(620ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(260ms*var(--kf-speed,1))_var(--ease-house)_calc(200ms*var(--kf-speed,1))]",
          "opacity-0 group-data-[status=uploading]/attachment:opacity-100",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AttachmentActions(props: React.ComponentProps<typeof AttachmentActionsPart>) {
  return <AttachmentActionsPart {...props} />
}

/* One action: a UI SDK button. Mark it `data-action="remove"` to remove the attachment with it,
   or use `AttachmentRemove`. */
function AttachmentAction(props: React.ComponentProps<typeof Button>) {
  return <Button data-slot="attachment-action" {...props} />
}

function XIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m4.5 4.5 7 7m0-7-7 7" />
    </svg>
  )
}

/* The remove action: plays the attachment's exit, then calls its `onRemove`. */
function AttachmentRemove({ children, ...props }: React.ComponentProps<typeof Button>) {
  return (
    <AttachmentAction data-action="remove" aria-label="Remove" {...props}>
      {children ?? <XIcon />}
    </AttachmentAction>
  )
}

function AttachmentTrigger(props: PartProps<"button">) {
  return <AttachmentTriggerPart {...props} />
}

function AttachmentGroup({ className, ...props }: React.ComponentProps<typeof AttachmentGroupRoot>) {
  return <AttachmentGroupRoot className={className} {...props} />
}

export { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentGroup, AttachmentMedia, AttachmentProgress, AttachmentRemove, AttachmentTitle, AttachmentTrigger }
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
// ---- inlined from registry/components/keyframery/attachment.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassAttachment<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function AttachmentAttachment({ speed, className, children, ...props }: React.ComponentProps<typeof Attachment> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <Attachment
        className={withClassAttachment(
          cn(
            "relative isolate flex w-fit max-w-full min-w-0 shrink-0 overflow-hidden rounded-[var(--attachment-radius,12px)] bg-[var(--attachment-face,var(--background))] text-[color:var(--attachment-ink,var(--foreground))]",
            "shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.05)] dark:bg-[var(--attachment-face,color-mix(in_oklab,var(--accent)_40%,transparent))] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]",
            "has-[>[data-slot=attachment-trigger]:hover]:bg-[color-mix(in_oklab,var(--background),var(--foreground)_3%)]",
            "has-[>[data-slot=attachment-trigger]:focus-visible]:ring-2 has-[>[data-slot=attachment-trigger]:focus-visible]:ring-ring has-[>[data-slot=attachment-trigger]:focus-visible]:ring-offset-2 has-[>[data-slot=attachment-trigger]:focus-visible]:ring-offset-background",
            /* Not sent yet: a dashed line instead of the hairline. */
            "data-[status=idle]:bg-transparent data-[status=idle]:shadow-none data-[status=idle]:outline data-[status=idle]:outline-1 data-[status=idle]:-outline-offset-1 data-[status=idle]:outline-dashed data-[status=idle]:outline-foreground/20",
            "data-[status=error]:shadow-[0_0_0_1px_color-mix(in_oklab,var(--destructive)_45%,transparent),0_1px_2px_rgb(0_0_0/0.05)]",
            /* Sizes and the two shapes. */
            "data-[orientation=horizontal]:min-w-44 data-[orientation=horizontal]:items-center",
            "data-[orientation=horizontal]:data-[size=default]:gap-[var(--attachment-gap,0.625rem)] data-[orientation=horizontal]:data-[size=default]:p-[var(--attachment-padding,0.375rem)] data-[orientation=horizontal]:data-[size=default]:pe-2",
            "data-[orientation=horizontal]:data-[size=sm]:gap-2 data-[orientation=horizontal]:data-[size=sm]:p-1 data-[orientation=horizontal]:data-[size=sm]:pe-1.5",
            "data-[size=xs]:min-w-0 data-[size=xs]:gap-1.5 data-[size=xs]:rounded-[9px] data-[size=xs]:p-1 data-[size=xs]:pe-1.5",
            "data-[orientation=vertical]:w-40 data-[orientation=vertical]:data-[size=sm]:w-34 data-[orientation=vertical]:data-[size=xs]:w-28 data-[orientation=vertical]:flex-col data-[orientation=vertical]:gap-2 data-[orientation=vertical]:p-[var(--attachment-padding,0.375rem)] data-[orientation=vertical]:pb-2",
          ),
          className,
        )}
        {...props}
      >
        {children}
      </Attachment>
    </Speed>
  )
}

/* The picture or the file-type icon, in a well. */
function AttachmentMediaAttachment({ className, ...props }: React.ComponentProps<typeof AttachmentMedia>) {
  return (
    <AttachmentMedia
      className={withClassAttachment(
        cn(
          "relative flex aspect-square size-[var(--attachment-media-size,2.5rem)] shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-muted text-[color:var(--attachment-muted,var(--muted-foreground))]",
          "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.05)]",
          "group-data-[orientation=horizontal]/attachment:group-data-[size=sm]/attachment:size-8 group-data-[size=sm]/attachment:rounded-[7px]",
          "group-data-[orientation=horizontal]/attachment:group-data-[size=xs]/attachment:size-6 group-data-[size=xs]/attachment:rounded-[6px]",
          "group-data-[orientation=vertical]/attachment:size-auto group-data-[orientation=vertical]/attachment:w-full",
          "group-data-[status=error]/attachment:bg-destructive/10 group-data-[status=error]/attachment:text-destructive",
          "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 group-data-[orientation=vertical]/attachment:[&_svg:not([class*='size-'])]:size-6 group-data-[size=xs]/attachment:[&_svg:not([class*='size-'])]:size-3.5",
          "data-[variant=image]:[&_img]:size-full data-[variant=image]:[&_img]:object-cover",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AttachmentContentAttachment({ className, ...props }: React.ComponentProps<typeof AttachmentContent>) {
  return (
    <AttachmentContent
      className={withClassAttachment("flex max-w-full min-w-0 flex-1 flex-col gap-1 group-data-[orientation=vertical]/attachment:px-1", className)}
      {...props}
    />
  )
}

function AttachmentTitleAttachment({ className, ...props }: React.ComponentProps<typeof AttachmentTitle>) {
  return (
    <AttachmentTitle
      className={withClassAttachment(
        cn(
          "block max-w-full min-w-0 truncate text-[length:var(--attachment-font,13px)] leading-none font-medium",
          "group-data-[size=xs]/attachment:text-[12px]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function AttachmentDescriptionAttachment({ className, ...props }: React.ComponentProps<typeof AttachmentDescription>) {
  return (
    <AttachmentDescription
      className={withClassAttachment(
        cn(
          "block max-w-full min-w-0 truncate text-[11.5px] leading-none text-[color:var(--attachment-muted,var(--muted-foreground))] tabular-nums",
          "group-data-[status=error]/attachment:text-destructive group-data-[size=xs]/attachment:hidden",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The upload line along the foot. Put it anywhere inside the attachment. */
function AttachmentProgressAttachment({ className, ...props }: React.ComponentProps<typeof AttachmentProgress>) {
  return (
    <AttachmentProgress
      className={withClassAttachment("pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-foreground/70", className)}
      {...props}
    />
  )
}

function AttachmentActionsAttachment({ className, ...props }: React.ComponentProps<typeof AttachmentActions>) {
  return (
    <AttachmentActions
      className={withClassAttachment(
        cn(
          "relative z-20 flex shrink-0 items-center gap-0.5",
          "group-data-[orientation=vertical]/attachment:absolute group-data-[orientation=vertical]/attachment:top-2.5 group-data-[orientation=vertical]/attachment:right-2.5",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A Keyframery button, ghost and small unless you say otherwise. On a picture tile it sits on a
   key so it reads over the image. */
function AttachmentActionAttachment({
  variant,
  size = "icon-sm",
  className,
  ...props
}: React.ComponentProps<typeof ButtonButton>) {
  return (
    <ButtonButton
      data-slot="attachment-action"
      variant={variant ?? "ghost"}
      size={size}
      className={withClassAttachment(
        cn(
          "text-[color:var(--attachment-muted,var(--muted-foreground))] hover:text-[color:var(--attachment-ink,var(--foreground))]",
          "group-data-[orientation=vertical]/attachment:bg-background/90 group-data-[orientation=vertical]/attachment:text-[color:var(--attachment-ink,var(--foreground))] group-data-[orientation=vertical]/attachment:backdrop-blur-sm",
          "group-data-[orientation=vertical]/attachment:shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.2)]",
          "group-data-[size=xs]/attachment:size-5 group-data-[size=xs]/attachment:rounded-[6px]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function XIconAttachment() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m4.5 4.5 7 7m0-7-7 7" />
    </svg>
  )
}

/* The remove action: the attachment leaves, then calls its `onRemove`. */
function AttachmentRemoveAttachment({ children, ...props }: React.ComponentProps<typeof AttachmentActionAttachment>) {
  return (
    <AttachmentActionAttachment data-action="remove" aria-label="Remove" {...props}>
      {children ?? <XIconAttachment />}
    </AttachmentActionAttachment>
  )
}

/* A button over the whole attachment, to open or preview the file. */
function AttachmentTriggerAttachment({ className, ...props }: React.ComponentProps<typeof AttachmentTrigger>) {
  return <AttachmentTrigger className={withClassAttachment("absolute inset-0 z-10 cursor-pointer rounded-[inherit] outline-none", className)} {...props} />
}

/* A row that scrolls sideways when the files do not fit. */
function AttachmentGroupAttachment({ speed, className, ...props }: React.ComponentProps<typeof AttachmentGroup> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <AttachmentGroup
        className={withClassAttachment(
          cn(
            "flex min-w-0 gap-2 overflow-x-auto overscroll-x-contain p-1 [--attachment-gap:0.5rem] [scrollbar-width:none]",
            "*:data-[slot=attachment]:flex-none",
          ),
          className,
        )}
        {...props}
      />
    </Speed>
  )
}

export { AttachmentAttachment, AttachmentActionAttachment, AttachmentActionsAttachment, AttachmentContentAttachment, AttachmentDescriptionAttachment, AttachmentGroupAttachment, AttachmentMediaAttachment, AttachmentProgressAttachment, AttachmentRemoveAttachment, AttachmentTitleAttachment, AttachmentTriggerAttachment }
// ---- inlined from registry/components/keyframery/primitives/select.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesSelect<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const keyframes = "@keyframes kf-value-up{from{translate:0 0.75em;opacity:0;filter:blur(3px)}}"

function SelectTrigger({ className, ...props }: React.ComponentProps<typeof SelectTriggerPart>) {
  return (
    <SelectTriggerPart
      className={withClassPrimitivesSelect("transition-[scale] duration-[calc(200ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.02*var(--kf-flourish,1))] motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

/* The value text is wrapped in a span keyed by its label, so a new value mounts fresh and rises in.
   A readiness gate keeps the first value still on load. Pass `render` to take over. */
function SelectValue({ className, render, ...props }: React.ComponentProps<typeof SelectValuePart>) {
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    const timer = setTimeout(() => setReady(true), 150)
    return () => clearTimeout(timer)
  }, [])
  return (
    <>
      <style href="kf-select-value" precedence="default">
        {keyframes}
      </style>
      <SelectValuePart
        className={withClassPrimitivesSelect("overflow-hidden", className)}
        render={
          render ??
          ((partProps, state) => (
            <span {...partProps}>
              <span
                key={state.placeholder ? "\u0000placeholder" : state.label}
                className={cn(
                  "block truncate",
                  ready && "[animation:kf-value-up_calc(460ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-spring)] motion-reduce:animate-none!",
                )}
              >
                {partProps.children}
              </span>
            </span>
          ))
        }
        {...props}
      />
    </>
  )
}

/* Unfold + Cascade + Glide. Rows cascade whether they sit in the content or in a SelectList. */
function SelectContent({ className, ...props }: React.ComponentProps<typeof SelectContentPart>) {
  return (
    <SelectContentPart
      className={withClassPrimitivesSelect(
        cn(
          "group/kf-select origin-(--transform-origin)",
          "[transition:opacity_calc(380ms*var(--kf-speed,1))_var(--ease-spring),scale_calc(380ms*var(--kf-speed,1))_var(--ease-spring),translate_calc(380ms*var(--kf-speed,1))_var(--ease-spring),filter_calc(380ms*var(--kf-speed,1))_var(--ease-spring)]",
          "data-[side=bottom]:[--kf-from:0_-8px] data-[side=top]:[--kf-from:0_8px] data-[side=left]:[--kf-from:8px_0] data-[side=right]:[--kf-from:-8px_0]",
          "data-starting-style:[translate:var(--kf-from,0_0)] data-starting-style:scale-[calc(0.95-0.09*var(--kf-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--kf-flourish,1))]",
          /* As a sheet it slides up from the bottom edge instead, so no unfold, blur or nudge toward a trigger. */
          "data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:blur-none data-[presentation=sheet]:data-starting-style:translate-none data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:blur-none data-[presentation=sheet]:data-ending-style:translate-none",
          "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:blur-[calc(2px*var(--kf-flourish,1))]",
          "data-ending-style:[transition:opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house),scale_calc(150ms*var(--kf-speed,1))_var(--ease-house),translate_calc(150ms*var(--kf-speed,1))_var(--ease-house),filter_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
          /* Cascade */
          "[&>*:not([data-slot=select-list])]:transition-[opacity,translate,filter] [&>*:not([data-slot=select-list])]:duration-[calc(420ms*var(--kf-speed,1))] [&>*:not([data-slot=select-list])]:ease-spring",
          "[&>*:not([data-slot=select-list])]:[transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
          "data-starting-style:[&>*:not([data-slot=select-list])]:translate-y-[calc(0.5rem*var(--kf-flourish,1))] data-starting-style:[&>*:not([data-slot=select-list])]:opacity-0 data-starting-style:[&>*:not([data-slot=select-list])]:blur-[calc(4px*var(--kf-flourish,1))]",
          "[&>[data-slot=select-list]>*]:transition-[opacity,translate,filter] [&>[data-slot=select-list]>*]:duration-[calc(420ms*var(--kf-speed,1))] [&>[data-slot=select-list]>*]:ease-spring",
          "[&>[data-slot=select-list]>*]:[transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
          "data-starting-style:[&>[data-slot=select-list]>*]:translate-y-[calc(0.5rem*var(--kf-flourish,1))] data-starting-style:[&>[data-slot=select-list]>*]:opacity-0 data-starting-style:[&>[data-slot=select-list]>*]:blur-[calc(4px*var(--kf-flourish,1))]",
          "data-ending-style:[&>*]:[transition-delay:0ms] data-ending-style:[&>[data-slot=select-list]>*]:[transition-delay:0ms]",
          "motion-reduce:[&>*:not([data-slot=select-list])]:[translate:none]! motion-reduce:[&>*:not([data-slot=select-list])]:[filter:none]! data-starting-style:[&>*:not([data-slot=select-list])]:[transition:none] data-starting-style:[&>[data-slot=select-list]>*]:[transition:none]",
          /* Glide */
          "relative isolate [anchor-scope:--kf-hl]",
          "before:pointer-events-none before:absolute before:-z-10 before:hidden before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "before:[position-anchor:--kf-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:[transition:top_calc(260ms*var(--kf-speed,1))_var(--ease-spring),right_calc(260ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(260ms*var(--kf-speed,1))_var(--ease-spring),left_calc(260ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
          "has-[[data-highlighted]]:before:block starting:before:opacity-0",
          "motion-reduce:[transition:none]! motion-reduce:before:[transition:none]! motion-reduce:[&>*]:[transition:none] motion-reduce:[&>[data-slot=select-list]>*]:[transition:none]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function SelectItem<T = string>({ className, ...props }: React.ComponentProps<typeof SelectItemPart<T>>) {
  return <SelectItemPart<T> className={withClassPrimitivesSelect("data-highlighted:[anchor-name:--kf-hl]", className)} {...props} />
}

function SelectSelectAll({ className, ...props }: React.ComponentProps<typeof SelectSelectAllPart>) {
  return <SelectSelectAllPart className={withClassPrimitivesSelect("data-highlighted:[anchor-name:--kf-hl]", className)} {...props} />
}

/* Draw: the check's stroke draws in when its item is chosen, and again as the list unfolds.
   Works with any check path up to 24 units long. */
function SelectItemIndicator({ className, ...props }: React.ComponentProps<typeof SelectItemIndicatorPart>) {
  return (
    <SelectItemIndicatorPart
      className={withClassPrimitivesSelect(
        cn(
          "[&_:is(path,polyline)]:[stroke-dasharray:24] [&_:is(path,polyline)]:[stroke-dashoffset:24]",
          "[&_:is(path,polyline)]:transition-[stroke-dashoffset] [&_:is(path,polyline)]:duration-[calc(260ms*var(--kf-speed,1)*var(--kf-flourish,1))] [&_:is(path,polyline)]:ease-house",
          "data-selected:[&_:is(path,polyline)]:[stroke-dashoffset:0] data-selected:[&_:is(path,polyline)]:delay-[calc(100ms*var(--kf-speed,1)*var(--kf-flourish,1))]",
          "data-selected:[&_:is(path,polyline)]:starting:[stroke-dashoffset:24]",
          "group-data-starting-style/kf-select:[&_:is(path,polyline)]:[stroke-dashoffset:24]!",
          "motion-reduce:[&_:is(path,polyline)]:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { SelectContent, SelectItem, SelectItemIndicator, SelectSelectAll, SelectTrigger, SelectValue }
// ---- inlined from registry/components/keyframery/select.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassSelect<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The sheet. Its motion (unfold, cascade, the gliding highlight) comes from the primitive. */
const sheet = cn(
  "group/content m-0 flex min-w-(--anchor-width) flex-col border-0 p-0 outline-none",
  "[--list-height:var(--available-height)]",
  /* Items placed straight in the sheet get the list's padding and scrolling. */
  "not-has-[[data-slot=select-list]]:max-h-[min(calc(var(--list-height,100vh)-8px),18rem)] not-has-[[data-slot=select-list]]:scroll-py-1.5 not-has-[[data-slot=select-list]]:overflow-y-auto not-has-[[data-slot=select-list]]:overscroll-contain not-has-[[data-slot=select-list]]:p-1.5",
  "rounded-[14px] bg-[var(--select-face,var(--popover))] text-[color:var(--select-ink,var(--popover-foreground))]",
  "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
  "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
  "before:rounded-[8px] before:bg-[var(--select-accent,var(--accent))] has-[[data-disabled][data-highlighted]]:before:bg-[color-mix(in_oklab,var(--select-accent,var(--accent))_50%,transparent)]",
  /* As a sheet (presentation="sheet", or "auto" on small touch screens): UI SDK stretches it across
     the bottom of the screen, so it drops its own width, squares its bottom edge, leaves room for the
     home indicator and shows a grip. */
  "data-[presentation=sheet]:m-0 data-[presentation=sheet]:w-auto! data-[presentation=sheet]:min-w-0! data-[presentation=sheet]:max-w-none! data-[presentation=sheet]:rounded-b-none",
  "data-[presentation=sheet]:pt-6 data-[presentation=sheet]:pb-[calc(0.75rem+env(safe-area-inset-bottom))]",
  "data-[presentation=sheet]:after:pointer-events-none data-[presentation=sheet]:after:absolute data-[presentation=sheet]:after:top-2 data-[presentation=sheet]:after:left-1/2 data-[presentation=sheet]:after:h-1 data-[presentation=sheet]:after:w-9 data-[presentation=sheet]:after:-translate-x-1/2 data-[presentation=sheet]:after:rounded-full data-[presentation=sheet]:after:bg-foreground/15 data-[presentation=sheet]:after:content-['']",
)

/* One row for items and the select-all row. No background of its own: the gliding highlight sits under it. */
const row = cn(
  "group/item relative flex min-h-8 cursor-default items-center gap-2 rounded-[8px] px-2 py-1.5 text-[13px] leading-4 outline-none select-none",
  "data-highlighted:text-[color:var(--select-ink,var(--accent-foreground))]",
  "data-disabled:pointer-events-none data-disabled:text-muted-foreground/60",
  /* Rows without an icon keep the icon column when another row in the list has one. */
  "[[data-has-icons]_&:not([data-has-icon])]:ps-8",
)

const field = cn(
  "flex h-[var(--select-height,2.25rem)] w-full min-w-0 items-center gap-2 rounded-[var(--select-radius,10px)] bg-[var(--select-face,var(--background))] px-3 text-[13px] text-[color:var(--select-ink,var(--foreground))] outline-none",
  "shadow-[0_0_0_1px_rgb(0_0_0/0.09),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]",
  "[transition:box-shadow_calc(150ms*var(--kf-speed,1)),background-color_calc(150ms*var(--kf-speed,1)),scale_calc(200ms*var(--kf-speed,1))_var(--ease-pop)] motion-reduce:transition-none!",
)

function ChevronIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 6.5 3-3 3 3M5 9.5l3 3 3-3" />
    </svg>
  )
}

function XIconSelect() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m4.5 4.5 7 7m0-7-7 7" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="7" cy="7" r="4.25" />
      <path d="m10.25 10.25 3.25 3.25" />
    </svg>
  )
}

/* A popover on wide screens and a sheet from the bottom edge on small touch screens (UI SDK's
   presentation="auto"). Pass presentation="popover" to keep it floating everywhere. */
function Select<T = string, Multiple extends boolean | undefined = false>(
  { speed, presentation = "auto", ...props }: SelectProps<T, Multiple> & SpeedProps,
) {
  return (
    <Speed speed={speed}>
      <Select2<T, Multiple> presentation={presentation} {...(props as SelectProps<T, Multiple>)} />
    </Speed>
  )
}

function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectLabel2>) {
  return (
    <SelectLabel2
      className={withClassSelect("mb-2 block text-[13px] leading-none font-medium text-foreground data-disabled:opacity-50", className)}
      {...props}
    />
  )
}

/* The field. Its chevron sits at the end; pass a SelectValue (and a SelectValueIcon) inside. */
function SelectTriggerSelect({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectTrigger>) {
  return (
    <SelectTrigger
      className={withClassSelect(
        cn(
          field,
          "cursor-pointer text-start select-none",
          "hover:shadow-[0_0_0_1px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.05)] dark:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.16)]",
          "data-open:shadow-[0_0_0_1px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.05)] dark:data-open:shadow-[0_0_0_1px_rgb(255_255_255/0.16)]",
          "focus-visible:shadow-[0_0_0_1px_var(--ring)] focus-visible:ring-[3px] focus-visible:ring-ring/25 dark:focus-visible:shadow-[0_0_0_1px_var(--ring)]",
          "aria-invalid:shadow-[0_0_0_1px_var(--destructive)] aria-invalid:focus-visible:ring-destructive/25 dark:aria-invalid:shadow-[0_0_0_1px_var(--destructive)]",
          "data-invalid:shadow-[0_0_0_1px_var(--destructive)] dark:data-invalid:shadow-[0_0_0_1px_var(--destructive)]",
          "active:bg-[color-mix(in_oklab,var(--select-face,var(--background)),var(--select-ink,var(--foreground))_2%)]",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:cursor-default data-readonly:bg-muted/40",
          "[&>svg:last-child]:ms-auto [&>svg:last-child]:size-4 [&>svg:last-child]:shrink-0 [&>svg:last-child]:text-muted-foreground",
        ),
        className,
      )}
      {...props}
    >
      {mapChildren(children, (content) => (
        <>
          {content}
          <ChevronIcon />
        </>
      ))}
    </SelectTrigger>
  )
}

function SelectValueSelect({
  className,
  ...props
}: React.ComponentProps<typeof SelectValue>) {
  return (
    <SelectValue
      className={withClassSelect("min-w-0 flex-1 truncate data-placeholder:text-muted-foreground", className)}
      {...props}
    />
  )
}

/* Shows the chosen item's icon inside the field. */
function SelectValueIcon({
  className,
  ...props
}: React.ComponentProps<typeof SelectValueIcon2>) {
  return (
    <SelectValueIcon2
      className={withClassSelect("-ms-0.5 grid size-4 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4", className)}
      {...props}
    />
  )
}

function SelectClear({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectClear2>) {
  return (
    <SelectClear2
      className={withClassSelect(
        cn(
          "grid size-6 shrink-0 cursor-pointer place-items-center rounded-[6px] text-muted-foreground outline-none [&_svg]:size-3.5",
          "transition-[color,background-color,scale] duration-[calc(150ms*var(--kf-speed,1))] hover:bg-foreground/[0.06] hover:text-foreground active:scale-[calc(1-0.06*var(--kf-flourish,1))]",
          "focus-visible:ring-2 focus-visible:ring-ring data-disabled:pointer-events-none data-disabled:opacity-40 motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    >
      {children ?? <XIconSelect />}
    </SelectClear2>
  )
}

function SelectContentSelect({
  className,
  children,
  sideOffset = 6,
  style,
  ...props
}: React.ComponentProps<typeof SelectContent>) {
  return (
    <SelectContent
      sideOffset={sideOffset}
      className={withClassSelect(sheet, className)}
      {...props} style={useSpeedStyle(style)}
    >
      {children ?? <SelectList />}
    </SelectContent>
  )
}

function SelectList({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectList2>) {
  return (
    <SelectList2
      className={withClassSelect(
        cn(
          "max-h-[min(calc(var(--list-height,100vh)-8px),18rem)] scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 outline-none",
          "aria-busy:opacity-60",
          "group-has-[[data-slot=select-empty][data-empty]]/content:hidden",
        ),
        className,
      )}
      {...props}
    >
      {children ?? ((state) => <SelectItems items={state.items} />)}
    </SelectList2>
  )
}

/* A search field at the top of the sheet. */
function SelectInput({
  className,
  ...props
}: React.ComponentProps<typeof SelectInput2>) {
  return (
    <div data-slot="select-input-row" className="relative flex items-center border-b border-border">
      <span className="pointer-events-none absolute start-3 grid size-4 place-items-center text-muted-foreground [&_svg]:size-4">
        <SearchIcon />
      </span>
      <SelectInput2
        className={withClassSelect("h-10 w-full min-w-0 bg-transparent ps-9 pe-3 text-[13px] text-[color:var(--select-ink,var(--foreground))] outline-none placeholder:text-muted-foreground", className)}
        {...props}
      />
    </div>
  )
}

function SelectItemSelect<T = string>({
  className,
  ...props
}: React.ComponentProps<typeof SelectItem<T>>) {
  return <SelectItem<T> className={withClassSelect(row, className)} {...props} />
}

/* The label of an item. It takes the free space, so hints and the check line up at the end.
   While searching, the matched part reads stronger. */
function SelectItemText({
  className,
  ...props
}: React.ComponentProps<typeof SelectItemText2>) {
  return (
    <SelectItemText2
      className={withClassSelect("min-w-0 flex-1 truncate data-matched:text-muted-foreground [&_mark]:bg-transparent [&_mark]:font-medium [&_mark]:text-foreground", className)}
      {...props}
    />
  )
}

/* The check. It stays mounted, so the primitive can draw it in when its item is chosen and
   when the sheet opens on the chosen item. */
function SelectItemIndicatorSelect({
  className,
  children,
  keepMounted = true,
  ...props
}: React.ComponentProps<typeof SelectItemIndicator>) {
  return (
    <SelectItemIndicator
      keepMounted={keepMounted}
      className={withClassSelect("ms-auto grid size-4 shrink-0 place-items-center text-foreground [&_svg]:size-4", className)}
      {...props}
    >
      {children ?? <CheckIcon />}
    </SelectItemIndicator>
  )
}

function SelectItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof SelectItemIcon2>) {
  return (
    <SelectItemIcon2
      className={withClassSelect(
        cn(
          "grid size-4 shrink-0 place-items-center text-muted-foreground [&_svg]:size-4",
          "group-data-highlighted/item:text-current",
          "rtl:data-mirror:-scale-x-100",
        ),
        className,
      )}
      {...props}
    />
  )
}

function SelectGroup({
  className,
  ...props
}: React.ComponentProps<typeof SelectGroup2>) {
  return <SelectGroup2 className={withClassSelect("flex flex-col", className)} {...props} />
}

function SelectGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectGroupLabel2>) {
  return (
    <SelectGroupLabel2
      className={withClassSelect(
        cn(
          "px-2 pt-1.5 pb-1 text-[11px] leading-4 font-medium text-muted-foreground select-none",
          "[[data-has-icons]_&]:ps-8",
        ),
        className,
      )}
      {...props}
    />
  )
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectSeparator2>) {
  return (
    <SelectSeparator2
      className={withClassSelect("-mx-1.5 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectEmpty({
  className,
  ...props
}: React.ComponentProps<typeof SelectEmpty2>) {
  return (
    <SelectEmpty2
      className={withClassSelect("hidden px-3 py-6 text-center text-[13px] text-muted-foreground data-empty:block data-loading:block", className)}
      {...props}
    />
  )
}

function SelectStatus({
  className,
  ...props
}: React.ComponentProps<typeof SelectStatus2>) {
  return (
    <SelectStatus2
      className={withClassSelect("px-3.5 pt-2.5 pb-0.5 text-[12px] text-muted-foreground empty:hidden", className)}
      {...props}
    />
  )
}

function SelectSelectAllSelect({
  className,
  ...props
}: React.ComponentProps<typeof SelectSelectAll>) {
  return (
    <SelectSelectAll
      className={withClassSelect(
        cn(
          row, "font-medium data-unchecked:font-normal",
        ),
        className,
      )}
      {...props}
    />
  )
}

function SelectArrow({
  className,
  ...props
}: React.ComponentProps<typeof SelectArrow2>) {
  return (
    <SelectArrow2
      className={withClassSelect("size-2.5 rotate-45 rounded-[2px] bg-[var(--select-face,var(--popover))]", className)}
      {...props}
    />
  )
}

/* Renders items passed as data with the styled parts above. */
function SelectItems({ items }: { items?: ListData<unknown> }) {
  return (items ?? []).map((entry, index) => {
    if (typeof entry === "string") {
      return (
        <SelectItemSelect key={entry} value={entry}>
          <SelectItemText>{entry}</SelectItemText>
          <SelectItemIndicatorSelect />
        </SelectItemSelect>
      )
    }
    if ("type" in entry && entry.type === "separator") {
      return <SelectSeparator key={`separator-${index}`} />
    }
    if ("type" in entry && entry.type === "group") {
      return (
        <SelectGroup key={`group-${entry.label ?? index}`}>
          {entry.label && <SelectGroupLabel>{entry.label}</SelectGroupLabel>}
          <SelectItems items={entry.items} />
        </SelectGroup>
      )
    }
    const { value, label, disabled } = entry
    return (
      <SelectItemSelect<unknown>
        key={typeof value === "string" ? value : index}
        value={value}
        label={label}
        disabled={disabled}
      >
        <SelectItemText>{label}</SelectItemText>
        <SelectItemIndicatorSelect />
      </SelectItemSelect>
    )
  })
}
export { createSelectController, Select, SelectArrow, SelectClear, SelectContentSelect, SelectEmpty, SelectGroup, SelectGroupLabel, SelectInput, SelectItemSelect, SelectItemIcon, SelectItemIndicatorSelect, SelectItems, SelectItemText, SelectLabel, SelectList, SelectSelectAllSelect, SelectSeparator, SelectStatus, SelectTriggerSelect, SelectValueSelect, SelectValueIcon }
// ---- inlined from registry/components/keyframery/primitives/tooltip.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesTooltip<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* Press: a trigger gives under the finger and springs back on release. */
function TooltipTrigger({ className, ...props }: React.ComponentProps<typeof TooltipTriggerPart>) {
  return (
    <TooltipTriggerPart
      className={withClassPrimitivesTooltip("transition-[scale] duration-[calc(200ms*var(--kf-speed,1))] ease-pop not-data-disabled:active:scale-[calc(1-0.04*var(--kf-flourish,1))] motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

/* Unfold, small: the tip pops out of its trigger from 0.7, 8px closer to it, with a little
   overshoot. When it opens at once because a neighbour was just showing, it simply appears, so
   moving along a toolbar reads as one tip following the pointer. The pop below 0.95 and the blur
   scale with --kf-flourish. */
function TooltipContent<Payload = unknown>({
  className,
  ...props
}: React.ComponentProps<typeof TooltipContentPart<Payload>>) {
  return (
    <TooltipContentPart<Payload>
      className={withClassPrimitivesTooltip(
        cn(
          "origin-(--transform-origin) transition-[opacity,scale,translate,filter] duration-[calc(300ms*var(--kf-speed,1))] ease-pop",
          "data-[side=bottom]:[--kf-from:0_-8px] data-[side=left]:[--kf-from:8px_0] data-[side=right]:[--kf-from:-8px_0] data-[side=top]:[--kf-from:0_8px]",
          "data-starting-style:[translate:var(--kf-from,0_0)] data-starting-style:scale-[calc(0.95-0.25*var(--kf-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(4px*var(--kf-flourish,1))]",
          "data-ending-style:scale-[calc(0.95-0.05*var(--kf-flourish,1))] data-ending-style:opacity-0 data-ending-style:duration-[calc(150ms*var(--kf-speed,1))] data-ending-style:ease-house",
          "data-instant:transition-none",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { TooltipContent, TooltipTrigger }
// ---- inlined from registry/components/keyframery/tooltip.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassTooltip<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function Tooltip({ speed, ...props }: React.ComponentProps<typeof Tooltip2> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <Tooltip2 {...props} />
    </Speed>
  )
}

/* No look of its own: the trigger is usually your button, passed with `render`, or plain
   content. It only adds the focus ring. */
function TooltipTriggerTooltip({
  className,
  ...props
}: React.ComponentProps<typeof TooltipTrigger>) {
  return (
    <TooltipTrigger
      className={withClassTooltip("outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", className)}
      {...props}
    />
  )
}

/* The one dark sheet. The primitive pops it out of its trigger, and skips that when it opens
   at once because a neighbour was just showing. */
function TooltipContentTooltip<Payload = unknown>({
  className,
  sideOffset = 6,
  style,
  ...props
}: React.ComponentProps<typeof TooltipContent<Payload>>) {
  return (
    <TooltipContent<Payload>
      sideOffset={sideOffset}
      className={withClassTooltip(
        cn(
          "m-0 flex max-w-[var(--tooltip-width,16rem)] items-center gap-[var(--tooltip-gap,0.5rem)] border-0 px-2 py-1.5 text-[length:var(--tooltip-font,12px)] leading-4 font-medium text-balance outline-none",
          "rounded-[var(--tooltip-radius,8px)] bg-[var(--tooltip-face,var(--foreground))] text-[color:var(--tooltip-ink,var(--background))]",
          "shadow-[0_1px_2px_rgb(0_0_0/0.12),0_6px_16px_-4px_rgb(0_0_0/0.24)]",
          "dark:shadow-[0_0_0_1px_rgb(0_0_0/0.4),0_6px_16px_-4px_rgb(0_0_0/0.7)]",
        ),
        className,
      )}
      {...props} style={useSpeedStyle(style)}
    />
  )
}

/* A small point toward the trigger, in the tooltip's own colour. */
function TooltipArrow({
  className,
  ...props
}: React.ComponentProps<typeof TooltipArrow2>) {
  return (
    <TooltipArrow2
      className={withClassTooltip(
        cn(
          "pointer-events-none h-[5px] w-2.5 text-[color:var(--tooltip-face,var(--foreground))]",
          "data-[side=bottom]:bottom-full data-[side=top]:top-full",
          "data-[side=left]:left-full data-[side=left]:h-2.5 data-[side=left]:w-[5px] data-[side=right]:right-full data-[side=right]:h-2.5 data-[side=right]:w-[5px]",
          "[&>svg]:absolute [&>svg]:top-1/2 [&>svg]:left-1/2 [&>svg]:h-[5px] [&>svg]:w-2.5 [&>svg]:-translate-1/2",
          "data-[side=top]:[&>svg]:rotate-180 data-[side=left]:[&>svg]:rotate-90 data-[side=right]:[&>svg]:-rotate-90",
        ),
        className,
      )}
      {...props}
    >
      <svg viewBox="0 0 10 5" aria-hidden className="overflow-visible">
        <path d="M0 5.5 L3.9 1 Q5 -0.1 6.1 1 L10 5.5 Z" fill="currentColor" />
      </svg>
    </TooltipArrow2>
  )
}

/* The keys, quieter than the label, in a small inset. */
function TooltipShortcut({
  className,
  ...props
}: React.ComponentProps<typeof TooltipShortcut2>) {
  return (
    <TooltipShortcut2
      className={withClassTooltip("-my-0.5 -me-0.5 rounded-[5px] bg-[color-mix(in_oklab,var(--tooltip-ink,var(--background))_15%,transparent)] px-1 py-0.5 text-[11px] leading-[14px] font-medium tracking-[0.04em] text-[color:color-mix(in_oklab,var(--tooltip-ink,var(--background))_70%,transparent)] tabular-nums", className)}
      {...props}
    />
  )
}

export { Tooltip, TooltipArrow, TooltipContentTooltip, TooltipShortcut, TooltipTriggerTooltip }
// ---- inlined from registry/components/keyframery/primitives/trigger-menu.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesTriggerMenu<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

function TriggerMenuContent({ className, ...props }: React.ComponentProps<typeof TriggerMenuContentPart>) {
  return (
    <TriggerMenuContentPart
      className={withClassPrimitivesTriggerMenu(
        cn(
          "group/kf-tm origin-(--transform-origin)",
          "[transition:opacity_calc(380ms*var(--kf-speed,1))_var(--ease-spring),scale_calc(380ms*var(--kf-speed,1))_var(--ease-spring),translate_calc(380ms*var(--kf-speed,1))_var(--ease-spring),filter_calc(380ms*var(--kf-speed,1))_var(--ease-spring)]",
          "data-[side=bottom]:[--kf-from:0_-8px] data-[side=top]:[--kf-from:0_8px] data-[side=left]:[--kf-from:8px_0] data-[side=right]:[--kf-from:-8px_0]",
          "data-starting-style:[translate:var(--kf-from,0_0)] data-starting-style:scale-[calc(0.95-0.09*var(--kf-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--kf-flourish,1))]",
          "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:blur-[calc(2px*var(--kf-flourish,1))]",
          "data-ending-style:[transition:opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house),scale_calc(150ms*var(--kf-speed,1))_var(--ease-house),translate_calc(150ms*var(--kf-speed,1))_var(--ease-house),filter_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TriggerMenuList({ className, ...props }: React.ComponentProps<typeof TriggerMenuListPart>) {
  return (
    <TriggerMenuListPart
      className={withClassPrimitivesTriggerMenu(
        cn(
          /* Cascade: the list's children, one after another, while the content unfolds. */
          "[&>*]:transition-[opacity,translate,filter] [&>*]:duration-[calc(420ms*var(--kf-speed,1))] [&>*]:ease-spring",
          "[&>*]:[transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
          "group-data-starting-style/kf-tm:[&>*]:translate-y-[calc(0.5rem*var(--kf-flourish,1))] group-data-starting-style/kf-tm:[&>*]:opacity-0 group-data-starting-style/kf-tm:[&>*]:blur-[calc(4px*var(--kf-flourish,1))]",
          "group-data-ending-style/kf-tm:[&>*]:[transition-delay:0ms]",
          "group-data-starting-style/kf-tm:[&>*]:[transition:none]",
          /* Glide */
          "relative isolate [anchor-scope:--kf-hl]",
          "before:pointer-events-none before:absolute before:-z-10 before:hidden before:bg-[color-mix(in_oklch,currentColor_9%,transparent)]",
          "before:[position-anchor:--kf-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:[transition:top_calc(260ms*var(--kf-speed,1))_var(--ease-spring),right_calc(260ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(260ms*var(--kf-speed,1))_var(--ease-spring),left_calc(260ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(150ms*var(--kf-speed,1))_var(--ease-house)]",
          "has-[[data-highlighted]]:before:block starting:before:opacity-0",
          "motion-reduce:[&>*]:[transition:none] motion-reduce:before:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TriggerMenuItem<T = string>({ className, ...props }: React.ComponentProps<typeof TriggerMenuItemPart<T>>) {
  return <TriggerMenuItemPart<T> className={withClassPrimitivesTriggerMenu("data-highlighted:[anchor-name:--kf-hl]", className)} {...props} />
}

export { TriggerMenuContent, TriggerMenuItem, TriggerMenuList }
// ---- inlined from registry/components/keyframery/trigger-menu.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassTriggerMenu<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The sheet. Its motion comes from the primitive. */
const sheetTriggerMenu = cn(
  "group/content m-0 flex w-[var(--trigger-menu-width,16rem)] flex-col border-0 p-0 outline-none",
  "[--list-height:var(--available-height)]",
  "rounded-[var(--trigger-menu-radius,14px)] bg-[var(--trigger-menu-face,var(--popover))] text-[color:var(--trigger-menu-ink,var(--popover-foreground))]",
  "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
  "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
)

/* One row per suggestion. Focus stays in the field; the list's gliding highlight is the cursor. */
const rowTriggerMenu = cn(
  "group/item relative flex min-h-8 cursor-default items-center gap-2 rounded-[var(--trigger-menu-item-radius,8px)] px-2 py-1.5 text-[13px] leading-4 outline-none select-none",
  "data-highlighted:text-[color:var(--trigger-menu-ink,var(--accent-foreground))]",
  "data-disabled:text-muted-foreground/60 data-disabled:data-highlighted:text-muted-foreground/60",
  /* Rows without an icon keep the icon column when another row in the list has one. */
  "[[data-has-icons]_&:not([data-has-icon])]:ps-8",
)

function TriggerMenu<T = string>({ speed, ...props }: TriggerMenuProps<T> & SpeedProps) {
  return (
    <Speed speed={speed}>
      <TriggerMenu2<T> {...props} />
    </Speed>
  )
}

/* The field people type in: a textarea by default, an input through `render`. */
function TriggerMenuInput({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuInput2>) {
  return (
    <TriggerMenuInput2
      className={withClassTriggerMenu(
        cn(
          "block min-h-9 w-full min-w-0 resize-none rounded-[10px] bg-[var(--trigger-menu-face,var(--background))] px-3 py-2 text-[13px] leading-5 text-[color:var(--trigger-menu-ink,var(--foreground))] outline-none placeholder:text-muted-foreground",
          "[field-sizing:content] [&:is(textarea)]:min-h-[var(--trigger-menu-height,84px)]",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.09),0_1px_2px_rgb(0_0_0/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)]",
          "transition-shadow duration-[calc(150ms*var(--kf-speed,1))] motion-reduce:transition-none!",
          "hover:shadow-[0_0_0_1px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.05)] dark:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.16)]",
          "focus-visible:shadow-[0_0_0_1px_var(--ring)] focus-visible:ring-[3px] focus-visible:ring-ring/25 dark:focus-visible:shadow-[0_0_0_1px_var(--ring)]",
          "aria-invalid:shadow-[0_0_0_1px_var(--destructive)] aria-invalid:focus-visible:ring-destructive/25 dark:aria-invalid:shadow-[0_0_0_1px_var(--destructive)]",
          "disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-[var(--trigger-menu-face,color-mix(in_oklab,var(--muted)_40%,transparent))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TriggerMenuContentTriggerMenu({
  className,
  children,
  sideOffset = 6,
  style,
  ...props
}: React.ComponentProps<typeof TriggerMenuContent>) {
  return (
    <TriggerMenuContent
      sideOffset={sideOffset}
      className={withClassTriggerMenu(sheetTriggerMenu, className)}
      {...props} style={useSpeedStyle(style)}
    >
      {children ?? <TriggerMenuListTriggerMenu />}
    </TriggerMenuContent>
  )
}

function TriggerMenuListTriggerMenu({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TriggerMenuList>) {
  return (
    <TriggerMenuList
      className={withClassTriggerMenu(
        cn(
          "max-h-[min(calc(var(--list-height,100vh)-8px),18rem)] scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 outline-none",
          "aria-busy:opacity-60 before:rounded-[var(--trigger-menu-item-radius,8px)] before:bg-[var(--trigger-menu-accent,var(--accent))]",
          "has-[[data-disabled][data-highlighted]]:before:bg-[color-mix(in_oklab,var(--trigger-menu-accent,var(--accent))_50%,transparent)]",
          "group-has-[[data-slot=trigger-menu-empty][data-empty]]/content:hidden",
        ),
        className,
      )}
      {...props}
    >
      {children ?? ((state) => <TriggerMenuItems items={state.items} />)}
    </TriggerMenuList>
  )
}

function TriggerMenuItemTriggerMenu<T = string>({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuItem<T>>) {
  return <TriggerMenuItem<T> className={withClassTriggerMenu(rowTriggerMenu, className)} {...props} />
}

function TriggerMenuItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuItemIcon2>) {
  return (
    <TriggerMenuItemIcon2
      className={withClassTriggerMenu(
        cn(
          "flex size-4 shrink-0 items-center justify-center text-muted-foreground [&>svg]:size-4",
          "group-data-highlighted/item:text-current",
          "rtl:data-mirror:-scale-x-100",
        ),
        className,
      )}
      {...props}
    />
  )
}

function TriggerMenuGroup({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuGroup2>) {
  return <TriggerMenuGroup2 className={withClassTriggerMenu("flex flex-col", className)} {...props} />
}

function TriggerMenuGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuGroupLabel2>) {
  return (
    <TriggerMenuGroupLabel2
      className={withClassTriggerMenu("px-2 pt-1.5 pb-1 text-[11px] leading-4 font-medium text-muted-foreground select-none", className)}
      {...props}
    />
  )
}

function TriggerMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuSeparator2>) {
  return (
    <TriggerMenuSeparator2
      className={withClassTriggerMenu("-mx-1.5 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

/* Shown while nothing matches. Rendering it keeps the menu open with no matches. */
function TriggerMenuEmpty({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuEmpty2>) {
  return (
    <TriggerMenuEmpty2
      className={withClassTriggerMenu("hidden px-3 py-5 text-center text-[13px] text-muted-foreground data-empty:block data-loading:block", className)}
      {...props}
    />
  )
}

/* A polite live region. Hidden from sight by default, heard by screen readers. */
function TriggerMenuStatus({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuStatus2>) {
  return <TriggerMenuStatus2 className={withClassTriggerMenu("sr-only", className)} {...props} />
}

/* Ghost text at the caret for the arguments still to type. */
function TriggerMenuHint({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuHint2>) {
  return (
    <TriggerMenuHint2
      className={withClassTriggerMenu("pointer-events-none text-[13px] text-muted-foreground/70 select-none", className)}
      {...props}
    />
  )
}

/* Renders suggestions passed as data with the styled parts above. */
function TriggerMenuItems({ items }: { items?: TriggerMenuData<unknown> }) {
  return (items ?? []).map((entry, index) => {
    if (typeof entry === "string") {
      return (
        <TriggerMenuItemTriggerMenu key={entry} value={entry} label={entry}>
          {entry}
        </TriggerMenuItemTriggerMenu>
      )
    }
    if ("type" in entry && entry.type === "separator") {
      return <TriggerMenuSeparator key={`separator-${index}`} />
    }
    if ("type" in entry && entry.type === "group") {
      return (
        <TriggerMenuGroup key={`group-${entry.label ?? index}`}>
          {entry.label && <TriggerMenuGroupLabel>{entry.label}</TriggerMenuGroupLabel>}
          <TriggerMenuItems items={entry.items} />
        </TriggerMenuGroup>
      )
    }
    const { value, label, disabled, keywords } = entry
    return (
      <TriggerMenuItemTriggerMenu<unknown>
        key={typeof value === "string" ? value : index}
        value={value}
        label={label}
        disabled={disabled}
        keywords={keywords}
      >
        {label}
      </TriggerMenuItemTriggerMenu>
    )
  })
}
export { createTriggerMenuController, textFieldAdapter, TriggerMenu, TriggerMenuContentTriggerMenu, TriggerMenuEmpty, TriggerMenuGroup, TriggerMenuGroupLabel, TriggerMenuHint, TriggerMenuInput, TriggerMenuItemTriggerMenu, TriggerMenuItemIcon, TriggerMenuItems, TriggerMenuListTriggerMenu, TriggerMenuSeparator, TriggerMenuStatus }
/** Something @ or / suggests: a person, an order, a file, a command. */
type PromptComposerItem = {
  value: string
  /** What the menu shows and what is inserted after the trigger. */
  label: string
  /** A short detail at the end of the row. */
  description?: string
  icon?: React.ReactNode
  /** Rows with the same group are listed under it. */
  group?: string
  keywords?: string[]
}

type PromptComposerModel = {
  value: string
  label: string
  description?: string
}

type PromptComposerSubmit = {
  /** The message, trimmed. */
  text: string
  /** The files attached to it. */
  attachments: File[]
  /** The chosen model, when there is a model picker. */
  model?: string
}

type UploadContext = { onProgress: (percent: number) => void; signal: AbortSignal }

type FileMeta = { id: string; status: "uploading" | "error" | "done"; progress: number; url?: string; error?: string; abort?: AbortController }

type PromptComposerProps = Omit<React.ComponentProps<"div">, "onSubmit" | "defaultValue" | "children"> &
  SpeedProps & {
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    /** Send was asked for, with something to send. The composer empties itself afterwards. */
    onSubmit?: (message: PromptComposerSubmit) => void
    /** Stop was pressed while a reply was on its way. */
    onStop?: () => void
    /** `"ready"`, `"submitted"` (spinner), `"streaming"` (Send becomes Stop) or `"error"`. */
    status?: PromptComposerStatus
    placeholder?: string
    /** `"enter"`: Enter sends, Shift+Enter adds a line. `"mod+enter"`: Enter adds a line. Cmd/Ctrl+Enter always sends. */
    submitOn?: PromptComposerSubmitOn
    /** Shows a model picker in the toolbar. */
    models?: PromptComposerModel[]
    model?: string
    defaultModel?: string
    onModelChange?: (model: string) => void
    /** What @ suggests. */
    mentions?: PromptComposerItem[]
    /** What / suggests at the start of the message. */
    commands?: PromptComposerItem[]
    /** Which files can be attached, like `"image/*,.pdf"`. Pass `false` for no attachments. */
    accept?: string | false
    /** The most files at once. */
    maxFiles?: number
    /** Uploads a file as soon as it is attached; the card shows its progress, and Send waits for it. */
    upload?: (file: File, context: UploadContext) => Promise<void>
    /** The most lines before the text scrolls. */
    maxRows?: number
    /** The longest message. */
    maxLength?: number
    /** The count beside Send: characters, an estimate of tokens, or nothing. */
    counter?: "characters" | "tokens" | "none"
    /** Your own buttons, after attach and the model. */
    actions?: React.ReactNode
    /** Shown in the toolbar while `status` is "error". */
    errorMessage?: React.ReactNode
    disabled?: boolean
    /** Reaches the text field, for a controller or focus. */
    inputRef?: React.Ref<HTMLTextAreaElement>
    /** Reaches the trigger menu, to open @ or / from a button. */
    menuController?: ReturnType<typeof createTriggerMenuController>
  }

let nextId = 0
const ids = new WeakMap<File, string>()
const idOf = (file: File) => {
  let id = ids.get(file)
  if (!id) ids.set(file, (id = `kf-file-${++nextId}`))
  return id
}

/* 16px glyphs, drawn like the rest of the library. */
const svg = (d: React.ReactNode) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {d}
  </svg>
)
const PaperclipIcon = () => svg(<path d="m13.25 7.4-5.1 5.1a3.18 3.18 0 0 1-4.5-4.5l5.43-5.43a2.12 2.12 0 0 1 3 3l-5.42 5.42a1.06 1.06 0 0 1-1.5-1.5l4.84-4.84" />)
const FileIcon = () => svg(<path d="M9.25 1.75h-4.5a1.5 1.5 0 0 0-1.5 1.5v9.5a1.5 1.5 0 0 0 1.5 1.5h6.5a1.5 1.5 0 0 0 1.5-1.5v-7.5ZM9.25 1.75v4h4" />)
const DropIcon = () => svg(<path d="M8 10.25V2.75M4.75 6 8 2.75 11.25 6M2.75 10.5v1.25c0 .83.67 1.5 1.5 1.5h7.5c.83 0 1.5-.67 1.5-1.5V10.5" />)

/* Grouped trigger data for UI SDK, from the flat items given as props. */
function toData(items: PromptComposerItem[]): TriggerMenuData<string> {
  const plain = (item: PromptComposerItem) => ({ value: item.value, label: item.label, keywords: item.keywords })
  if (!items.some((item) => item.group)) return items.map(plain)
  const groups: { type: "group"; label: string; items: ReturnType<typeof plain>[] }[] = []
  for (const item of items) {
    const label = item.group ?? ""
    let group = groups.find((g) => g.label === label)
    if (!group) groups.push((group = { type: "group", label, items: [] }))
    group.items.push(plain(item))
  }
  return groups as TriggerMenuData<string>
}

/* One suggestion row: icon, label, detail. */
function MenuRows({ items, lookup }: { items: TriggerMenuData<unknown> | undefined; lookup: (value: string) => PromptComposerItem | undefined }) {
  return (items ?? []).map((entry, index) => {
    if (typeof entry === "string") return null
    if ("type" in entry && entry.type === "separator") return null
    if ("type" in entry && entry.type === "group") {
      return (
        <TriggerMenuGroup key={`group-${entry.label ?? index}`}>
          {entry.label && <TriggerMenuGroupLabel>{entry.label}</TriggerMenuGroupLabel>}
          <MenuRows items={entry.items} lookup={lookup} />
        </TriggerMenuGroup>
      )
    }
    const value = String(entry.value)
    const item = lookup(value)
    return (
      <TriggerMenuItemTriggerMenu<unknown> key={value} value={entry.value} label={entry.label} keywords={entry.keywords}>
        {item?.icon && <TriggerMenuItemIcon>{item.icon}</TriggerMenuItemIcon>}
        <span className="min-w-0 flex-1 truncate">{entry.label}</span>
        {item?.description && (
          <span className="shrink-0 text-[12px] text-muted-foreground tabular-nums group-data-highlighted/item:text-current/70">{item.description}</span>
        )}
      </TriggerMenuItemTriggerMenu>
    )
  })
}

function useControllable<T>(value: T | undefined, fallback: T, onChange?: (value: T) => void) {
  const [own, setOwn] = React.useState(fallback)
  const controlled = value !== undefined
  const current = controlled ? value : own
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setOwn(next)
      onChange?.(next)
    },
    [controlled, onChange],
  )
  return [current, set] as const
}

function PromptComposer({
  speed,
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onStop,
  status = "ready",
  placeholder = "Write a message…",
  submitOn = "enter",
  models,
  model,
  defaultModel,
  onModelChange,
  mentions,
  commands,
  accept,
  maxFiles,
  upload,
  maxRows = 8,
  maxLength,
  counter = "characters",
  actions,
  errorMessage = "Something went wrong. Send it again.",
  disabled = false,
  inputRef,
  menuController,
  className,
  style,
  "aria-label": ariaLabel = "Message composer",
  ...props
}: PromptComposerProps) {
  const [text, setText] = useControllable(value, defaultValue, onValueChange)
  const [chosenModel, setChosenModel] = useControllable(model, defaultModel ?? models?.[0]?.value ?? "", onModelChange)
  const [files, setFiles] = React.useState<File[]>([])
  const [meta, setMeta] = React.useState<Record<string, FileMeta>>({})
  const fileInput = React.useMemo(() => createFileInputController(), [])
  const metaRef = React.useRef(meta)
  metaRef.current = meta

  /* Free the previews when the composer goes. */
  React.useEffect(
    () => () => {
      for (const m of Object.values(metaRef.current)) {
        m.abort?.abort()
        if (m.url) URL.revokeObjectURL(m.url)
      }
    },
    [],
  )

  const patch = (id: string, change: Partial<FileMeta>) => setMeta((all) => (all[id] ? { ...all, [id]: { ...all[id], ...change } } : all))

  /* New files get an id, a preview if they are pictures, and an upload if there is one. */
  const onFilesChange = (next: File[]) => {
    const added = next.filter((file) => !metaRef.current[idOf(file)])
    setFiles(next)
    if (!added.length) return
    const entries: Record<string, FileMeta> = {}
    for (const file of added) {
      const id = idOf(file)
      const abort = upload ? new AbortController() : undefined
      entries[id] = {
        id,
        status: upload ? "uploading" : "done",
        progress: 0,
        url: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
        abort,
      }
      if (upload && abort) {
        upload(file, { signal: abort.signal, onProgress: (p) => patch(id, { progress: Math.max(0, Math.min(100, p)) }) })
          .then(() => patch(id, { status: "done", progress: 100 }))
          .catch((error: unknown) => {
            if (abort.signal.aborted) return
            patch(id, { status: "error", error: error instanceof Error ? error.message : "Upload failed" })
          })
      }
    }
    setMeta((all) => ({ ...all, ...entries }))
  }

  /* After its card has left: drop the file and its preview. */
  const removeFile = (id: string | undefined) => {
    const file = files.find((f) => idOf(f) === id)
    if (!file) return
    const m = metaRef.current[idOf(file)]
    m?.abort?.abort()
    if (m?.url) URL.revokeObjectURL(m.url)
    setMeta((all) => {
      const { [idOf(file)]: _gone, ...rest } = all
      return rest
    })
    fileInput.removeFile(file)
  }

  const trimmed = text.trim()
  const uploading = files.some((f) => meta[idOf(f)]?.status === "uploading")
  const failed = files.some((f) => meta[idOf(f)]?.status === "error")
  const over = maxLength !== undefined && text.length > maxLength
  const empty = (!trimmed && files.length === 0) || uploading || failed || over
  const busy = status === "submitted" || status === "streaming"

  const send = () => {
    if (disabled || empty || busy) return
    onSubmit?.({ text: trimmed, attachments: files, ...(models?.length ? { model: chosenModel } : null) })
    setText("")
    for (const f of files) {
      const m = metaRef.current[idOf(f)]
      if (m?.url) URL.revokeObjectURL(m.url)
    }
    setMeta({})
    fileInput.clear()
  }

  /* The suggestions, and how to find a row's icon and detail again. */
  const triggers = React.useMemo(() => {
    const list: TriggerDefinition<string>[] = []
    if (mentions?.length) list.push({ char: "@", spaces: 1, items: toData(mentions) })
    if (commands?.length) list.push({ char: "/", boundary: "start", items: toData(commands) })
    return list
  }, [mentions, commands])
  const lookup = (trigger: string | null) => (v: string) => (trigger === "/" ? commands : mentions)?.find((item) => item.value === v)

  const count =
    counter === "tokens"
      ? `≈ ${Math.ceil(text.length / 4).toLocaleString()} ${Math.ceil(text.length / 4) === 1 ? "token" : "tokens"}`
      : maxLength !== undefined
        ? `${text.length.toLocaleString()} / ${maxLength.toLocaleString()}`
        : text.length.toLocaleString()
  const near = maxLength !== undefined && text.length >= maxLength * 0.9

  const sendLabel = busy ? "Stop" : "Send"
  const canPress = busy ? Boolean(onStop) && !disabled : !empty && !disabled

  const field = (
    <PromptComposerInput
      ref={inputRef}
      aria-label="Message"
      placeholder={placeholder}
      value={text}
      onValueChange={(next) => setText(next)}
      disabled={disabled}
      rows={1}
      className={cn(
        "block w-full min-w-0 resize-none border-0 bg-transparent px-2 pt-1.5 pb-1 text-[length:var(--prompt-composer-font,14px)] leading-[1.45] text-[color:var(--prompt-composer-ink,var(--foreground))] outline-none",
        "min-h-[calc(1.45em+0.625rem)] max-h-[calc(var(--prompt-composer-rows,8)*1.45em+0.625rem)] overflow-y-auto [scrollbar-width:thin]",
        "placeholder:text-muted-foreground/80 disabled:cursor-not-allowed",
      )}
    />
  )

  return (
    <Speed speed={speed}>
      <FileInput
        multiple
        accept={accept || undefined}
        maxFiles={maxFiles}
        value={files}
        onValueChange={(next) => onFilesChange([...next])}
        disabled={disabled || accept === false}
        controller={fileInput}
        className={cn("@container/prompt-composer w-full min-w-0", className)}
        style={{ ...style, "--prompt-composer-rows": maxRows } as React.CSSProperties}
        {...props}
      >
        <TriggerMenu<string> triggers={triggers} controller={menuController}>
          <PromptComposerPrimitivesPromptComposer
            aria-label={ariaLabel}
            status={status}
            submitOn={submitOn}
            empty={empty}
            disabled={disabled}
            onSubmit={send}
            onStop={() => onStop?.()}
            className="w-full"
          >
            <PromptComposerDropzone
              className={cn(
                "flex flex-col gap-1 rounded-[var(--prompt-composer-radius,18px)] bg-[var(--prompt-composer-face,var(--background))] p-[var(--prompt-composer-padding,0.5rem)] dark:bg-[var(--prompt-composer-face,var(--card))]",
                "[--line:rgb(0_0_0/0.1)] dark:[--line:rgb(255_255_255/0.1)]",
                "shadow-[0_0_0_1px_var(--line),0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.12)] dark:shadow-[0_0_0_1px_var(--line),0_8px_24px_-12px_rgb(0_0_0/0.6)]",
                "hover:[--line:rgb(0_0_0/0.16)] dark:hover:[--line:rgb(255_255_255/0.16)]",
                "has-[textarea:focus-visible]:[--line:var(--ring)] has-[textarea:focus-visible]:ring-[3px] has-[textarea:focus-visible]:ring-ring/20",
                "data-dragging:[--line:color-mix(in_oklab,var(--foreground)_35%,transparent)]",
                "group-data-disabled/prompt-composer:opacity-60",
              )}
            >
              <PromptComposerAttachments>
                <AttachmentGroupAttachment aria-label="Attached files" className="pb-1.5">
                  {files.map((file) => {
                    const m = meta[idOf(file)]
                    const id = idOf(file)
                    return (
                      <AttachmentAttachment
                        key={id}
                        value={id}
                        size="sm"
                        status={m?.status ?? "done"}
                        progress={m?.progress ?? 0}
                        onRemove={removeFile}
                        className="max-w-60"
                      >
                        <AttachmentMediaAttachment variant={m?.url ? "image" : "icon"}>{m?.url ? <img src={m.url} alt="" /> : <FileIcon />}</AttachmentMediaAttachment>
                        <AttachmentContentAttachment>
                          <AttachmentTitleAttachment>{file.name}</AttachmentTitleAttachment>
                          <AttachmentDescriptionAttachment>
                            {m?.status === "uploading" ? `Uploading · ${Math.round(m.progress)}%` : m?.status === "error" ? (m.error ?? "Upload failed") : formatFileSize(file.size)}
                          </AttachmentDescriptionAttachment>
                        </AttachmentContentAttachment>
                        <AttachmentProgressAttachment />
                        <AttachmentActionsAttachment>
                          <AttachmentRemoveAttachment aria-label={`Remove ${file.name}`} />
                        </AttachmentActionsAttachment>
                      </AttachmentAttachment>
                    )
                  })}
                </AttachmentGroupAttachment>
              </PromptComposerAttachments>

              {field}

              <PromptComposerToolbar className="flex min-w-0 items-center gap-1">
                {accept !== false && (
                  <Tooltip>
                    <TooltipTriggerTooltip
                      render={
                        <FileInputTrigger
                          render={<ButtonButton variant="ghost" size="icon" className="bg-none text-muted-foreground shadow-none hover:text-foreground dark:bg-none dark:shadow-none" />}
                        />
                      }
                      aria-label="Attach files"
                    >
                      <PaperclipIcon />
                    </TooltipTriggerTooltip>
                    <TooltipContentTooltip>Attach files</TooltipContentTooltip>
                  </Tooltip>
                )}
                {models && models.length > 0 && (
                  <Select<string> value={chosenModel} onValueChange={(v) => v != null && setChosenModel(v)} items={models.map((m) => ({ value: m.value, label: m.label }))} disabled={disabled}>
                    <SelectTriggerSelect
                      aria-label="Model"
                      className={cn(
                        "h-8 w-auto max-w-44 shrink-0 gap-1 rounded-[9px] bg-transparent px-2.5 text-[13px] font-medium text-muted-foreground shadow-none dark:bg-transparent dark:shadow-none",
                        "hover:bg-accent hover:text-foreground hover:shadow-none dark:hover:shadow-none data-open:bg-accent data-open:text-foreground data-open:shadow-none dark:data-open:shadow-none",
                        "[&>svg:last-child]:size-3.5",
                      )}
                    >
                      <SelectValueSelect />
                    </SelectTriggerSelect>
                    <SelectContentSelect className="w-64">
                      {models.map((m) => (
                        <SelectItemSelect key={m.value} value={m.value} label={m.label} className="items-start py-2">
                          <span className="flex min-w-0 flex-1 flex-col gap-1">
                            <SelectItemText className="flex-none">{m.label}</SelectItemText>
                            {m.description && <span className="text-[12px] leading-4 text-muted-foreground">{m.description}</span>}
                          </span>
                          <SelectItemIndicatorSelect className="mt-px" />
                        </SelectItemSelect>
                      ))}
                    </SelectContentSelect>
                  </Select>
                )}
                {actions}

                <span className="ms-auto flex min-w-0 items-center gap-2.5 ps-2">
                  {status === "error" ? (
                    <span role="alert" className="truncate text-[12px] text-destructive">
                      {errorMessage}
                    </span>
                  ) : (
                    counter !== "none" && (
                      <PromptComposerCount
                        near={near}
                        over={over}
                        aria-hidden={text.length === 0 || undefined}
                        className={cn(
                          "truncate text-[12px] text-muted-foreground/80 tabular-nums @max-[24rem]/prompt-composer:hidden",
                          text.length === 0 && "opacity-0",
                          "data-near:text-foreground data-over:text-destructive",
                        )}
                      >
                        {count}
                      </PromptComposerCount>
                    )
                  )}
                  <Tooltip shortcut={busy ? undefined : submitOn === "enter" ? "enter" : "mod+enter"}>
                    <TooltipTriggerTooltip
                      render={
                        <PromptComposerSend
                          className={cn(
                            "size-8 shrink-0 cursor-pointer rounded-full bg-[var(--prompt-composer-send,var(--primary))] text-primary-foreground outline-none",
                            "shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.22)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.5)]",
                            "not-data-disabled:hover:bg-[color-mix(in_oklab,var(--prompt-composer-send,var(--primary)),var(--background)_12%)]",
                            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                            "data-disabled:cursor-not-allowed data-disabled:opacity-35 data-disabled:shadow-none",
                            "[&_svg]:size-4",
                          )}
                          aria-label={sendLabel}
                          data-composer-part="send"
                          disabled={!canPress}
                          focusableWhenDisabled
                          onClick={busy ? () => onStop?.() : send}
                        />
                      }
                    />
                    <TooltipContentTooltip>
                      {busy ? "Stop the reply" : "Send"}
                      {!busy && <TooltipShortcut />}
                    </TooltipContentTooltip>
                  </Tooltip>
                </span>
              </PromptComposerToolbar>

              <PromptComposerDrop className="grid place-items-center rounded-[inherit] outline-1 -outline-offset-[5px] outline-dashed outline-foreground/25 bg-[color-mix(in_oklab,var(--prompt-composer-face,var(--background))_88%,transparent)] backdrop-blur-[2px] dark:bg-[color-mix(in_oklab,var(--prompt-composer-face,var(--card))_88%,transparent)]">
                <span className="flex items-center gap-2 text-[13px] font-medium text-foreground [&_svg]:size-4 [&_svg]:text-muted-foreground">
                  <DropIcon />
                  Drop files to attach
                </span>
              </PromptComposerDrop>
            </PromptComposerDropzone>
          </PromptComposerPrimitivesPromptComposer>

          <TriggerMenuContentTriggerMenu className="w-72">
            <TriggerMenuEmpty>Nothing matches</TriggerMenuEmpty>
            <TriggerMenuListTriggerMenu>{(state) => <MenuRows items={state.items} lookup={lookup(state.trigger)} />}</TriggerMenuListTriggerMenu>
          </TriggerMenuContentTriggerMenu>
          <TriggerMenuStatus />
        </TriggerMenu>
      </FileInput>
    </Speed>
  )
}

export { PromptComposer, createTriggerMenuController as createPromptComposerMenuController }
export type { PromptComposerItem, PromptComposerModel, PromptComposerProps, PromptComposerSubmit }

export default PromptComposer
