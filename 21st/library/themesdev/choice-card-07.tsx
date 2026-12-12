import { CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field"

export type ChoiceCardRadioListOption = {
  value: string
  title: string
  /** one line under the title */
  description?: string
  disabled?: boolean
}

export type ChoiceCardRadioListProps = {
  /** id prefix for the group; each option is `${id}-${value}` */
  id: string
  name: string
  legend: string
  description?: string
  options: ChoiceCardRadioListOption[]
  defaultValue?: string
  required?: boolean
  disabled?: boolean
  /** an error message marks the group invalid and is read out with it */
  error?: string
  className?: string
}

export const choiceCardRadioListDefaults: ChoiceCardRadioListProps = {
  id: "radio-list",
  name: "radio-list",
  legend: "How should we contact you?",
  description: "Pick the one you check most often.",
  defaultValue: "email",
  options: [
    { value: "email", title: "Email", description: "A message to your inbox, usually within a day." },
    { value: "phone", title: "Phone call", description: "We call on weekdays between 9:00 and 17:00." },
    { value: "text", title: "Text message", description: "Short updates only, no attachments." },
    { value: "post", title: "Letter", description: "Arrives in 3 to 5 working days." },
  ],
}

/** One bordered list of radio options, each with a title and a description line. */
export function ChoiceCardRadioList(props: Partial<ChoiceCardRadioListProps>) {
  const c = { ...choiceCardRadioListDefaults, ...props }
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
      <div
        className={cn(
          "flex flex-col divide-y divide-muted-foreground/40 overflow-hidden rounded-xl border border-muted-foreground/40 bg-card text-card-foreground",
          c.error && "border-destructive divide-destructive/40",
        )}
      >
        {c.options.map((o) => {
          const oid = `${c.id}-${o.value}`
          return (
            <label
              key={o.value}
              htmlFor={oid}
              className={cn(
                "group flex cursor-pointer items-start gap-3 px-4 py-3.5 transition-colors motion-reduce:transition-none",
                "hover:bg-muted/40",
                "has-checked:bg-muted/60 has-checked:inset-ring-1 has-checked:inset-ring-foreground",
                "has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-foreground",
                "has-disabled:cursor-not-allowed has-disabled:opacity-60 has-disabled:hover:bg-transparent",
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
                aria-describedby={[o.description ? `${oid}-description` : null, c.error ? errId : null].filter(Boolean).join(" ") || undefined}
                className="sr-only"
              />
              <span
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 rounded-full border border-muted-foreground/80 bg-background transition-[border-width] group-has-checked:border-[6px] group-has-checked:border-foreground motion-reduce:transition-none"
              />
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{o.title}</span>
                {o.description ? <span id={`${oid}-description`} className="text-sm text-muted-foreground">{o.description}</span> : null}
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
