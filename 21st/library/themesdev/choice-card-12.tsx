import { Check, CircleAlert, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field"

export type ChoiceCardYesNoOption = {
  value: string
  /** the short answer, e.g. "Yes" */
  title: string
  /** one line on what the answer means */
  detail: string
  disabled?: boolean
}

export type ChoiceCardYesNoProps = {
  /** id prefix for the group; each option is `${id}-${value}` */
  id: string
  name: string
  /** the binary question */
  legend: string
  description?: string
  /** exactly two answers, the first is "yes" */
  options: [ChoiceCardYesNoOption, ChoiceCardYesNoOption]
  /** draws a tick on the first card and a cross on the second */
  showIcons: boolean
  defaultValue?: string
  required?: boolean
  disabled?: boolean
  /** an error message marks the group invalid and is read out with it */
  error?: string
  className?: string
}

export const choiceCardYesNoDefaults: ChoiceCardYesNoProps = {
  id: "yes-no",
  name: "yes-no",
  legend: "Do you need step-free access?",
  description: "We use this to pick the right entrance and seats.",
  showIcons: true,
  options: [
    { value: "yes", title: "Yes", detail: "Show me rooms with a ramp or lift only." },
    { value: "no", title: "No", detail: "Any room is fine, stairs included." },
  ],
}

/** Two large cards for one binary question: a short answer and one line on what it means. */
export function ChoiceCardYesNo(props: Partial<ChoiceCardYesNoProps>) {
  const c = { ...choiceCardYesNoDefaults, ...props }
  const descId = `${c.id}-description`
  const errId = `${c.id}-error`
  const describedBy = [c.description ? descId : null, c.error ? errId : null].filter(Boolean).join(" ") || undefined

  return (
    <FieldSet aria-describedby={describedBy} disabled={c.disabled} className={cn("w-full gap-3", c.className)}>
      <FieldLegend className="mb-0">
        {c.legend}
        {c.required ? <span aria-hidden="true" className="text-muted-foreground"> *</span> : null}
      </FieldLegend>
      {c.description ? <FieldDescription id={descId} className="-mt-1">{c.description}</FieldDescription> : null}
      <div className="grid grid-cols-2 gap-3">
        {c.options.map((o, i) => {
          const oid = `${c.id}-${o.value}`
          const Icon = i === 0 ? Check : X
          return (
            <label
              key={o.value}
              htmlFor={oid}
              className={cn(
                "group relative flex min-h-36 cursor-pointer flex-col gap-3 rounded-xl border border-muted-foreground/40 bg-card p-4 text-card-foreground transition-colors motion-reduce:transition-none sm:p-5",
                "hover:border-muted-foreground",
                "has-checked:border-foreground has-checked:inset-ring-1 has-checked:inset-ring-foreground",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground",
                "has-disabled:cursor-not-allowed has-disabled:opacity-60 has-disabled:hover:border-muted-foreground/40",
                c.error && "border-destructive hover:border-destructive",
              )}
            >
              <input
                type="radio"
                id={oid}
                name={c.name}
                value={o.value}
                defaultChecked={c.defaultValue === o.value}
                required={c.required}
                disabled={o.disabled}
                aria-invalid={c.error ? true : undefined}
                aria-describedby={[`${oid}-detail`, c.error ? errId : null].filter(Boolean).join(" ")}
                className="sr-only"
              />
              <span className="flex items-start justify-between gap-3">
                {c.showIcons ? (
                  <span
                    aria-hidden="true"
                    className="flex size-10 items-center justify-center rounded-full bg-muted text-foreground transition-colors group-has-checked:bg-foreground group-has-checked:text-background motion-reduce:transition-none"
                  >
                    <Icon className="size-5" />
                  </span>
                ) : (
                  <span />
                )}
                <span
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 rounded-full border border-muted-foreground/80 bg-background transition-[border-width] group-has-checked:border-[6px] group-has-checked:border-foreground motion-reduce:transition-none"
                />
              </span>
              <span className="mt-auto flex flex-col gap-1">
                <span className="text-xl font-semibold tracking-tight">{o.title}</span>
                <span id={`${oid}-detail`} className="text-sm text-muted-foreground">{o.detail}</span>
              </span>
            </label>
          )
        })}
      </div>
      {c.error ? (
        <FieldError id={errId} className="flex items-start gap-1.5">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{c.error}</span>
        </FieldError>
      ) : null}
    </FieldSet>
  )
}
