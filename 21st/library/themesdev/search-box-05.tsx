// Scoped search: one field with a native scope select sitting inside its right end ("All categories" and a chevron,
// after a thin divider), and a square arrow button after the field that submits. A plain form: the text and the scope
// go to `action` as two fields, so it works without JavaScript.
import { ArrowRight, ChevronDown, Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"

export type SearchBoxScopedScope = { value: string; label: string }

export type SearchBoxScopedProps = {
  /** Id prefix; make it unique on the page. */
  id: string
  /** Accessible name of the field. */
  label: string
  placeholder: string
  /** Where the form goes on submit. */
  action: string
  /** Form field name of the text. */
  name: string
  /** Form field name of the scope. */
  scopeName: string
  /** Accessible name of the scope select. */
  scopeLabel: string
  /** The scopes, in order; the first is the widest ("All categories"). */
  scopes: SearchBoxScopedScope[]
  /** Starting scope (a scope's value). */
  defaultScope?: string
  /** Starting text in the field. */
  defaultQuery?: string
  /** Accessible name of the submit button. */
  submitLabel: string
  disabled?: boolean
  className?: string
}

export const searchBoxScopedDefaults: SearchBoxScopedProps = {
  id: "scoped-search",
  label: "Search",
  placeholder: "What are you looking for?",
  action: "/search",
  name: "q",
  scopeName: "in",
  scopeLabel: "Search in",
  scopes: [
    { value: "all", label: "All categories" },
    { value: "cookware", label: "Cookware" },
    { value: "knives", label: "Knives" },
    { value: "tableware", label: "Tableware" },
    { value: "textiles", label: "Kitchen textiles" },
    { value: "storage", label: "Storage" },
  ],
  submitLabel: "Search",
}

/** A search field with a category select joined inside its end and an arrow button that submits. */
export function SearchBoxScoped(props: Partial<SearchBoxScopedProps>) {
  const c = { ...searchBoxScopedDefaults, ...props }
  return (
    <form role="search" action={c.action} className={cn("flex w-full items-center gap-2 text-sm", c.className)}>
      <InputGroup className="h-9 border-muted-foreground/80 has-[[data-slot=input-group-control]:focus-visible]:border-foreground">
        <InputGroupAddon className="pl-3">
          <Search aria-hidden="true" className="size-4 text-muted-foreground" />
        </InputGroupAddon>
        <InputGroupInput
          id={c.id}
          name={c.name}
          type="search"
          aria-label={c.label}
          autoComplete="off"
          placeholder={c.placeholder}
          defaultValue={c.defaultQuery}
          disabled={c.disabled}
          className="h-full min-w-0 pr-2 pl-1.5 [&::-webkit-search-cancel-button]:hidden"
        />
        <div className="relative flex h-full shrink-0 items-center">
          <span aria-hidden="true" className="h-5 w-px shrink-0 bg-border" />
          <select
            data-slot="input-group-control"
            id={`${c.id}-scope`}
            name={c.scopeName}
            aria-label={c.scopeLabel}
            defaultValue={c.defaultScope ?? c.scopes[0]?.value}
            disabled={c.disabled}
            className="h-full max-w-40 cursor-pointer appearance-none truncate rounded-r-lg bg-transparent pr-8 pl-3 text-sm font-medium text-foreground outline-none disabled:cursor-not-allowed [&>option]:bg-popover [&>option]:text-popover-foreground"
          >
            {c.scopes.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground" />
        </div>
      </InputGroup>
      <Button type="submit" size="icon-lg" aria-label={c.submitLabel} disabled={c.disabled} className="outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <ArrowRight aria-hidden="true" className="size-4" />
      </Button>
    </form>
  )
}
