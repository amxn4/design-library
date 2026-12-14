"use client"

import { useRef, useState } from "react"
import { CircleAlert, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

export type InputGroupClearableProps = {
  id: string
  name: string
  label: string
  description?: string
  placeholder?: string
  defaultValue?: string
  /** called with the new value on every change, and with "" when cleared */
  onValueChange?: (value: string) => void
  required?: boolean
  disabled?: boolean
  error?: string
  className?: string
}

export const inputGroupClearableDefaults: InputGroupClearableProps = {
  id: "company",
  name: "company",
  label: "Company name",
  description: "As it appears on your invoices.",
  placeholder: "e.g. Harbour & Finch Ltd",
}

/** A field whose round clear button appears once it has content; Escape clears too, and focus stays in the field. */
export function InputGroupClearable(props: Partial<InputGroupClearableProps>) {
  const c = { ...inputGroupClearableDefaults, ...props }
  const [value, setValue] = useState(c.defaultValue ?? "")
  const input = useRef<HTMLInputElement>(null)
  const descId = `${c.id}-description`
  const errId = `${c.id}-error`

  function change(v: string) {
    setValue(v)
    c.onValueChange?.(v)
  }
  function clear() {
    change("")
    input.current?.focus()
  }

  return (
    <Field data-disabled={c.disabled || undefined} className={cn("gap-2", c.className)}>
      <FieldLabel htmlFor={c.id}>{c.label}</FieldLabel>
      <InputGroup className="h-9 border-muted-foreground/80 has-[[data-slot=input-group-control]:focus-visible]:border-foreground">
        <InputGroupInput
          ref={input}
          id={c.id}
          name={c.name}
          value={value}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && value) {
              e.preventDefault()
              change("")
            }
          }}
          placeholder={c.placeholder}
          required={c.required}
          disabled={c.disabled}
          aria-invalid={c.error ? true : undefined}
          aria-describedby={[c.error ? errId : null, c.description ? descId : null].filter(Boolean).join(" ") || undefined}
          className="h-full px-3"
        />
        {value && !c.disabled ? (
          <InputGroupAddon align="inline-end" className="pr-2">
            <InputGroupButton
              size="icon-xs"
              aria-label={`Clear ${c.label.toLowerCase()}`}
              onClick={clear}
              className="size-6 rounded-full bg-muted-foreground/15 text-foreground hover:bg-muted-foreground/30"
            >
              <X aria-hidden="true" className="size-4" strokeWidth={2.5} />
            </InputGroupButton>
          </InputGroupAddon>
        ) : null}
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
