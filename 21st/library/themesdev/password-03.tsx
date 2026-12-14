"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { ArrowBigUp, CircleAlert, Eye, EyeOff } from "lucide-react"

import { cn } from "@/lib/utils"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

export type PasswordRevealProps = {
  id: string
  name: string
  label: string
  description?: string
  /** "current-password" on sign-in, "new-password" on sign-up */
  autoComplete: "current-password" | "new-password"
  placeholder?: string
  defaultValue?: string
  /** start with the password shown */
  revealed?: boolean
  /** start with the Caps Lock warning shown (previews); after that the keyboard decides */
  capsLock?: boolean
  required?: boolean
  disabled?: boolean
  error?: string
  className?: string
}

export const passwordRevealDefaults: PasswordRevealProps = {
  id: "password",
  name: "password",
  label: "Password",
  description: "At least 8 characters.",
  autoComplete: "current-password",
}

/** A password field with a show/hide button that keeps your place, and a warning when Caps Lock is on. */
export function PasswordReveal(props: Partial<PasswordRevealProps>) {
  const c = { ...passwordRevealDefaults, ...props }
  const [shown, setShown] = useState(!!c.revealed)
  const [caps, setCaps] = useState(!!c.capsLock)
  const input = useRef<HTMLInputElement>(null)
  const sel = useRef<[number, number] | null>(null)
  const descId = `${c.id}-description`
  const errId = `${c.id}-error`
  const capsId = `${c.id}-caps`

  // switching the input type resets the selection in some browsers: put it back
  useLayoutEffect(() => {
    if (!sel.current || !input.current) return
    input.current.setSelectionRange(sel.current[0], sel.current[1])
    sel.current = null
  }, [shown])

  function toggle() {
    const el = input.current
    if (el) sel.current = [el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length]
    setShown((s) => !s)
  }
  const readCaps = (e: React.KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState("CapsLock"))

  return (
    <Field data-disabled={c.disabled || undefined} className={cn("gap-2", c.className)}>
      <FieldLabel htmlFor={c.id}>
        {c.label}
        {c.required ? <span aria-hidden="true" className="text-muted-foreground">*</span> : null}
      </FieldLabel>
      <InputGroup className="h-9 border-muted-foreground/80 has-[[data-slot=input-group-control]:focus-visible]:border-foreground">
        <InputGroupInput
          ref={input}
          id={c.id}
          name={c.name}
          type={shown ? "text" : "password"}
          defaultValue={c.defaultValue}
          placeholder={c.placeholder}
          required={c.required}
          disabled={c.disabled}
          autoComplete={c.autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          onKeyDown={readCaps}
          onKeyUp={readCaps}
          onBlur={() => setCaps(false)}
          aria-invalid={c.error ? true : undefined}
          aria-describedby={[c.error ? errId : null, caps ? capsId : null, c.description ? descId : null].filter(Boolean).join(" ") || undefined}
          className="h-full px-3"
        />
        {/* the primitive pulls a button addon 0.3rem past the field edge (wider than its row); same spot without that */}
        <InputGroupAddon align="inline-end" className="pr-[0.2rem] has-[>button]:mr-0">
          <InputGroupButton
            size="icon-xs"
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            aria-controls={c.id}
            disabled={c.disabled}
            onMouseDown={(e) => e.preventDefault()}
            onClick={toggle}
            className="size-7 text-muted-foreground hover:text-foreground focus-visible:text-foreground"
          >
            {shown ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {c.description ? <FieldDescription id={descId}>{c.description}</FieldDescription> : null}
      <p id={capsId} role="status" className={cn("flex items-center gap-1.5 text-sm font-medium text-foreground", !caps && "sr-only")}>
        {caps ? (
          <>
            <ArrowBigUp aria-hidden="true" className="size-4 shrink-0" />
            Caps Lock is on.
          </>
        ) : null}
      </p>
      {c.error ? (
        <FieldError id={errId} className="flex items-start gap-1.5">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{c.error}</span>
        </FieldError>
      ) : null}
    </Field>
  )
}
