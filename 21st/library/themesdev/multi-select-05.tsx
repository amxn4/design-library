"use client"

import * as React from "react"
import { CircleAlert, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

export type MultiSelectTagsProps = {
  id: string
  /** form name; the tags are sent as one comma-separated value */
  name: string
  label: string
  /** a line under the field; the count of tags follows it */
  description?: string
  placeholder: string
  /** the tags to start with */
  defaultValue: string[]
  /** most tags allowed */
  max: number
  /** compare tags without regard to case when refusing duplicates */
  ignoreCase: boolean
  /** called with the new list after every add or remove */
  onChange?: (tags: string[]) => void
  /** an error from outside (a server check), shown until the tags change */
  error?: string
  disabled?: boolean
  className?: string
}

export const multiSelectTagsDefaults: MultiSelectTagsProps = {
  id: "project-tags",
  name: "tags",
  label: "Tags",
  description: "Press Enter or a comma after each tag.",
  placeholder: "Add a tag",
  defaultValue: ["research", "interviews"],
  max: 5,
  ignoreCase: true,
}

/** A tag input: type and press Enter or a comma to add, Backspace to remove, with duplicates refused and a maximum. */
export function MultiSelectTags(props: Partial<MultiSelectTagsProps>) {
  const c = { ...multiSelectTagsDefaults, ...props }
  const [tags, setTags] = React.useState<string[]>(c.defaultValue)
  const [draft, setDraft] = React.useState("")
  const [error, setError] = React.useState<string | undefined>(c.error)
  const [announce, setAnnounce] = React.useState("")
  const input = React.useRef<HTMLInputElement>(null)
  const descId = `${c.id}-description`
  const errId = `${c.id}-error`
  const full = tags.length >= c.max

  const update = (next: string[], said: string) => {
    setTags(next)
    setError(undefined)
    setAnnounce(`${said} ${next.length} of ${c.max} tags.`)
    c.onChange?.(next)
  }

  /** adds each part that is new; refuses duplicates and anything over the maximum */
  const add = (...raw: string[]) => {
    const next = [...tags]
    const added: string[] = []
    let refused: string | undefined
    for (const r of raw) {
      const t = r.trim().replace(/\s+/g, " ")
      if (!t) continue
      const same = (a: string) => (c.ignoreCase ? a.toLowerCase() === t.toLowerCase() : a === t)
      if (next.some(same)) refused = `“${t}” is already added.`
      else if (next.length >= c.max) refused = `You can add up to ${c.max} tags. Remove one first.`
      else {
        next.push(t)
        added.push(t)
      }
    }
    if (added.length) update(next, `Added ${added.join(", ")}.`)
    if (refused) setError(refused)
    return !refused
  }

  const remove = (i: number, refocus: boolean) => {
    const t = tags[i]
    update(tags.filter((_, j) => j !== i), `Removed ${t}.`)
    if (refocus) input.current?.focus()
  }

  const describedBy = [descId, error ? errId : null].filter(Boolean).join(" ")

  return (
    <Field data-disabled={c.disabled || undefined} className={cn("gap-2", c.className)}>
      <FieldLabel htmlFor={c.id}>{c.label}</FieldLabel>
      <InputGroup
        data-disabled={c.disabled || undefined}
        className="h-9 border-muted-foreground/80 has-[[data-slot=input-group-control]:focus-visible]:border-foreground"
      >
        <InputGroupAddon
          align="block-start"
          className="flex-wrap gap-1 px-[3px] pt-[3px] pb-[3px] font-normal text-foreground group-has-[>input]/input-group:pt-[3px]"
        >
          <ul aria-label={`${c.label}, ${tags.length} of ${c.max}`} className="contents">
            {tags.map((t, i) => (
              <li
                key={t}
                className="inline-flex h-7 max-w-full items-center gap-0.5 rounded-md border border-border bg-secondary pl-2 text-sm text-secondary-foreground"
              >
                <span className="truncate">{t}</span>
                <InputGroupButton
                  size="icon-xs"
                  aria-label={`Remove ${t}`}
                  disabled={c.disabled}
                  onClick={() => remove(i, true)}
                  className="mr-px hover:bg-background"
                >
                  <X aria-hidden="true" className="size-4" />
                </InputGroupButton>
              </li>
            ))}
          </ul>
          <InputGroupInput
            ref={input}
            id={c.id}
            value={draft}
            placeholder={full ? "" : c.placeholder}
            disabled={c.disabled}
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="enter"
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            onChange={(e) => {
              const v = e.target.value
              // A pasted or typed comma ends a tag.
              if (v.includes(",")) {
                const parts = v.split(",")
                const rest = parts.pop() ?? ""
                add(...parts)
                setDraft(rest)
                return
              }
              setDraft(v)
              if (error) setError(undefined)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                if (add(draft)) setDraft("")
              } else if (e.key === "Backspace" && draft === "" && tags.length) {
                e.preventDefault()
                remove(tags.length - 1, false)
              }
            }}
            onBlur={() => {
              if (draft.trim() && add(draft)) setDraft("")
            }}
            className="h-7 min-w-24 flex-1 px-1.5"
          />
        </InputGroupAddon>
      </InputGroup>
      <input type="hidden" name={c.name} value={tags.join(",")} />
      <FieldDescription id={descId}>
        {c.description ? `${c.description} ` : null}
        <span className="tabular-nums">
          {tags.length} of {c.max}
        </span>
      </FieldDescription>
      {error ? (
        <FieldError id={errId} className="flex items-start gap-1.5">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </FieldError>
      ) : null}
      <span role="status" className="sr-only">
        {announce}
      </span>
    </Field>
  )
}
