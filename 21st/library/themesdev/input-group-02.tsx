import { CircleAlert } from "lucide-react"

import { cn } from "@/lib/utils"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"

export type InputGroupAffixProps = {
  /** id of the input; the label, description and error hang off it */
  id: string
  name: string
  label: string
  description?: string
  /** fixed text before the value, e.g. "https://" */
  prefix: string
  /** fixed text after the value, e.g. ".com" */
  suffix: string
  placeholder?: string
  defaultValue?: string
  required?: boolean
  disabled?: boolean
  /** an error message turns the field invalid and is read out with it */
  error?: string
  className?: string
}

export const inputGroupAffixDefaults: InputGroupAffixProps = {
  id: "website",
  name: "website",
  label: "Website",
  description: "Where customers can read more about you.",
  prefix: "https://",
  suffix: ".com",
  placeholder: "yourshop",
}

/** A text field with fixed text add-ons on both sides, set off by a hairline and a muted tint. */
export function InputGroupAffix(props: Partial<InputGroupAffixProps>) {
  const c = { ...inputGroupAffixDefaults, ...props }
  const descId = `${c.id}-description`
  const errId = `${c.id}-error`
  const describedBy = [c.error ? errId : null, c.description ? descId : null].filter(Boolean).join(" ") || undefined
  return (
    <Field data-disabled={c.disabled || undefined} className={cn("gap-2", c.className)}>
      <FieldLabel htmlFor={c.id}>
        {c.label}
        {c.required ? <span aria-hidden="true" className="text-muted-foreground">*</span> : null}
      </FieldLabel>
      <InputGroup className="h-9 overflow-hidden border-muted-foreground/80 has-[[data-slot=input-group-control]:focus-visible]:border-foreground">
        <InputGroupAddon className="h-full self-stretch border-r border-muted-foreground/30 bg-muted/60 pr-3 pl-3">
          <InputGroupText className="font-mono text-xs text-muted-foreground">{c.prefix}</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          id={c.id}
          name={c.name}
          placeholder={c.placeholder}
          defaultValue={c.defaultValue}
          required={c.required}
          disabled={c.disabled}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={c.error ? true : undefined}
          aria-describedby={describedBy}
          className="h-full px-3"
        />
        <InputGroupAddon align="inline-end" className="h-full self-stretch border-l border-muted-foreground/30 bg-muted/60 pr-3 pl-3">
          <InputGroupText className="font-mono text-xs text-muted-foreground">{c.suffix}</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      {c.description ? <FieldDescription id={descId}>{c.description}</FieldDescription> : null}
      {c.error ? (
        <FieldError id={errId} className="flex items-start gap-1.5">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{c.error}</span>
        </FieldError>
      ) : null}
    </Field>
  )
}
