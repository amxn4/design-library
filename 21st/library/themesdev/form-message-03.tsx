import { CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export type FormMessageInlineErrorProps = {
  id: string
  name: string
  label: string
  description?: string
  type?: string
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"]
  autoComplete?: string
  placeholder?: string
  defaultValue?: string
  required?: boolean
  disabled?: boolean
  /** what is wrong; turns the field invalid */
  error?: string
  /** how to put it right, shown under the error */
  fix?: string
  className?: string
}

export const formMessageInlineErrorDefaults: FormMessageInlineErrorProps = {
  id: "start-date",
  name: "startDate",
  label: "Start date",
  description: "The first day you need the room, as DD/MM/YYYY.",
  inputMode: "numeric",
  autoComplete: "off",
  placeholder: "DD/MM/YYYY",
}

/** A field whose error says what is wrong and, under it, how to fix it, set off by a red rule on the left. */
export function FormMessageInlineError(props: Partial<FormMessageInlineErrorProps>) {
  const c = { ...formMessageInlineErrorDefaults, ...props }
  const descId = `${c.id}-description`
  const errId = `${c.id}-error`
  const describedBy = [c.error ? errId : null, c.description ? descId : null].filter(Boolean).join(" ") || undefined
  return (
    <Field data-disabled={c.disabled || undefined} className={cn("gap-2", c.className)}>
      <FieldLabel htmlFor={c.id}>
        {c.label}
        {c.required ? <span aria-hidden="true" className="text-muted-foreground">*</span> : null}
      </FieldLabel>
      {c.description ? <FieldDescription id={descId}>{c.description}</FieldDescription> : null}
      {c.error ? (
        <div id={errId} className="flex gap-2 border-l-2 border-destructive py-0.5 pl-3 text-sm">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-destructive" />
          <div className="flex flex-col gap-0.5">
            <p className="font-medium text-destructive">
              <span className="sr-only">Error: </span>
              {c.error}
            </p>
            {c.fix ? <p className="text-muted-foreground">{c.fix}</p> : null}
          </div>
        </div>
      ) : null}
      <Input
        id={c.id}
        name={c.name}
        type={c.type}
        inputMode={c.inputMode}
        autoComplete={c.autoComplete}
        placeholder={c.placeholder}
        defaultValue={c.defaultValue}
        required={c.required}
        disabled={c.disabled}
        aria-invalid={c.error ? true : undefined}
        aria-describedby={describedBy}
        className="h-9 border-muted-foreground/80 px-3 focus-visible:border-foreground"
      />
    </Field>
  )
}
