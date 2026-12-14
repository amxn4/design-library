"use client"

import * as React from "react"
import { CircleAlertIcon, CircleCheckIcon, XIcon } from "lucide-react"
import { toast } from "sonner"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// Self-contained for 21st CLI drafts (they don't accept shadcn registry deps yet):
// cn and the shadcn input/label/button base classes are inlined below, unchanged.
const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))
const SHADCN_INPUT =
  "h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40"
const SHADCN_LABEL =
  "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
const SHADCN_GHOST_ICON_BUTTON =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50 size-8"

/*
 * No Green Tick: a form field with no green tick, on purpose.
 * Two states only: default and error. A corrected field goes straight back to default:
 * no green border, no success icon, and the error message is removed.
 * Success green is kept for completed actions (see showActionSuccessToast).
 * Rule: proposed, pending clinical sign-off.
 * Colours are Clinical Precision DS tokens (light only), written as Tailwind arbitrary values:
 *   label/hint   form-field.label.text      #5E6477  neutral.600
 *   value        form-field.filled.input-text #1D1F25 neutral.900
 *   border       form-field.default.input-border #81889C neutral.500
 *   hover        form-field.hover.input-border #5E6477, input-bg #EFF6FB azure.50
 *   focus        form-field.focus.input-border + focus.ring.default #304AD5 brand.600, 2px #FFFFFF gap
 *   error        form-field.error.input-border/icon #C34B36 red.600, error.text #9C3A2A red.700,
 *                focus.ring.destructive #C34B36, message tint surface.error.softest #F9EEED red.50
 * Error is the red family. Critical (rose) is a separate family and is not used here.
 */

export type NoGreenTickFieldProps = Omit<React.ComponentProps<"input">, "children"> & {
  label: React.ReactNode
  /** Helper text under the field. Stays visible in both states. */
  hint?: React.ReactNode
  /** Error message. When empty the field is in the default state. There is deliberately no success state. */
  error?: React.ReactNode
  /** Unit shown after the value, e.g. "mg". Read with the label by screen readers. */
  unit?: string
}

export function NoGreenTickField({ label, hint, error, unit, id, className, ...props }: NoGreenTickFieldProps) {
  const autoId = React.useId()
  const inputId = id ?? autoId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const unitId = unit ? `${inputId}-unit` : undefined

  return (
    <div data-slot="no-green-tick-field" data-state={error ? "error" : "default"} className={cn("flex flex-col gap-1.5", className)}>
      <label data-slot="label" htmlFor={inputId} className={cn(SHADCN_LABEL, "text-sm leading-5 font-medium text-[#5E6477]")}>
        {label}
      </label>
      <div className="relative">
        <input
          data-slot="input"
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={[unitId, errorId, hintId].filter(Boolean).join(" ") || undefined}
          className={cn(
            SHADCN_INPUT,
            "h-10 rounded-none border-[#81889C] bg-[#FFFFFF] px-3 text-[15px] text-[#1D1F25] shadow-none md:text-[15px]",
            "placeholder:text-[#5E6477] hover:border-[#5E6477] hover:bg-[#EFF6FB]",
            "focus-visible:border-[#304AD5] focus-visible:ring-0 focus-visible:shadow-[0_0_0_2px_#FFFFFF,0_0_0_5px_#304AD5]",
            "aria-invalid:border-[#C34B36] aria-invalid:ring-0 aria-invalid:hover:border-[#C34B36] aria-invalid:focus-visible:shadow-[0_0_0_2px_#FFFFFF,0_0_0_5px_#C34B36]",
            unit && "pr-12",
          )}
          {...props}
        />
        {unit && (
          <span id={unitId} className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-[#5E6477]">
            {unit}
          </span>
        )}
      </div>
      {/* role=alert announces the message when it appears; it is removed (not turned green) once the value is valid. */}
      {error && (
        <p id={errorId} role="alert" className="flex items-start gap-1.5 self-start bg-[#F9EEED] px-1.5 py-0.5 text-sm leading-5 text-[#9C3A2A]">
          <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#C34B36]" />
          <span>{error}</span>
        </p>
      )}
      {hint && (
        <p id={hintId} className="text-sm leading-5 text-[#5E6477]">
          {hint}
        </p>
      )}
    </div>
  )
}

/* ---------- Success is for completed actions ---------- */

// Toast border uses color.border.success.strongest (#3E682B, green.900): the DS border #6EB350 measured 2.55:1 on white.
export function ActionSuccessToast({ id, title, description }: { id: string | number; title: React.ReactNode; description?: React.ReactNode }) {
  return (
    <div className="flex w-[var(--width)] items-start gap-3 rounded-xl border border-[#3E682B] bg-[#F2FCF0] p-3.5 shadow-md">
      <CircleCheckIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#3E682B]" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-[15px] font-semibold text-[#3E682B]">{title}</p>
        {description && <p className="text-sm text-pretty text-[#1D1F25]">{description}</p>}
      </div>
      <button
        type="button"
        data-slot="button"
        aria-label="Dismiss"
        onClick={() => toast.dismiss(id)}
        className={cn(SHADCN_GHOST_ICON_BUTTON, "-my-1 text-[#3E682B] hover:bg-[#E5FBE0] hover:text-[#3E682B] focus-visible:ring-0 focus-visible:shadow-[0_0_0_2px_#FFFFFF,0_0_0_5px_#304AD5]")}
      >
        <XIcon />
      </button>
    </div>
  )
}

/** Confirm a completed action (e.g. "Order saved"). Render shadcn's <Toaster /> once in your app. */
export function showActionSuccessToast(opts: { title: React.ReactNode; description?: React.ReactNode; duration?: number }) {
  return toast.custom((id) => <ActionSuccessToast id={id} title={opts.title} description={opts.description} />, { duration: opts.duration ?? 6000 })
}
