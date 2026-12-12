"use client"

// A team workspace's search with a scope in front. ButtonGroup joins a Select (All, Docs, Issues, People), the bar
// and a Search button into one control. The Select has name="scope", so onSearch gets it in the form's FormData next
// to the query, the same as a server would. When a scope finds nothing, one click searches everywhere instead.
import * as React from "react"
import { CircleDot, FileText, Search, UserRound, type LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SearchBar, SearchBarClear, SearchBarField, SearchBarInput } from "@/components/ui/search-bar"

type Scope = "all" | "docs" | "issues" | "people"
type Item = { scope: Exclude<Scope, "all">; title: string; meta: string }

const SCOPES: { value: Scope; label: string }[] = [
  { value: "all", label: "All" },
  { value: "docs", label: "Docs" },
  { value: "issues", label: "Issues" },
  { value: "people", label: "People" },
]
const ICONS: Record<Item["scope"], LucideIcon> = { docs: FileText, issues: CircleDot, people: UserRound }

const ITEMS: Item[] = [
  { scope: "docs", title: "Deploying to staging", meta: "Docs · Platform · updated 2 days ago" },
  { scope: "docs", title: "Rotating API keys", meta: "Docs · Security · updated last week" },
  { scope: "docs", title: "Local setup on Windows", meta: "Docs · Getting started" },
  { scope: "docs", title: "Writing release notes", meta: "Docs · Releases" },
  { scope: "issues", title: "#482 Login fails with SSO on Safari", meta: "Issue · Open · Keiko Abe" },
  { scope: "issues", title: "#477 Staging deploy times out after 10 minutes", meta: "Issue · In progress · Ines Moreau" },
  { scope: "issues", title: "#469 API key list doesn't paginate", meta: "Issue · Open · Tomás Ruiz" },
  { scope: "issues", title: "#455 Release notes draft loses its formatting", meta: "Issue · Closed · Ravi Menon" },
  { scope: "people", title: "Ines Moreau", meta: "Platform · owns staging and deploys" },
  { scope: "people", title: "Tomás Ruiz", meta: "Frontend · API dashboard" },
  { scope: "people", title: "Keiko Abe", meta: "Security · SSO and API keys" },
  { scope: "people", title: "Ravi Menon", meta: "Release manager" },
]

function find(query: string, scope: Scope) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return ITEMS.filter((item) => {
    if (scope !== "all" && item.scope !== scope) return false
    const text = `${item.title} ${item.meta}`.toLowerCase()
    return words.every((w) => text.includes(w))
  })
}

const isScope = (value: unknown): value is Scope => SCOPES.some((s) => s.value === value)

export default function SearchBarScopedExample() {
  const [scope, setScope] = React.useState<Scope>("all")
  const [search, setSearch] = React.useState<{ query: string; scope: Scope }>({ query: "staging", scope: "all" })
  const results = find(search.query, search.scope)
  const scopeLabel = (value: Scope) => SCOPES.find((s) => s.value === value)?.label ?? "All"
  const where = search.scope === "all" ? "everywhere" : `in ${scopeLabel(search.scope)}`
  const summary = `${results.length} ${results.length === 1 ? "result" : "results"} ${where}${search.query ? ` for “${search.query}”` : ""}`

  const searchEverywhere = () => {
    setScope("all")
    setSearch({ query: search.query, scope: "all" })
  }

  return (
    <div className="mx-auto grid w-full max-w-xl grid-cols-1 gap-5">
      <SearchBar
        label="Search the workspace"
        defaultValue="staging"
        onSearch={(query, data) => {
          // The Select's hidden input sends its value with the form, like name="q" sends the text.
          const sent = data.get("scope")
          setSearch({ query, scope: isScope(sent) ? sent : "all" })
        }}
      >
        <ButtonGroup className="w-full">
          <Select name="scope" items={SCOPES} value={scope} onValueChange={(value) => {
              if (isScope(value)) setScope(value)
            }}>
            <SelectTrigger aria-label="Search in" className="w-24 bg-background sm:w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SCOPES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <SearchBarField className="relative flex-1 bg-background has-focus-visible:z-10">
            <SearchBarInput id="scoped-search-input" placeholder={scope === "all" ? "Search everything" : `Search ${scopeLabel(scope).toLowerCase()}`} />
            <SearchBarClear />
          </SearchBarField>
          <Button type="submit" variant="default">
            <Search aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Search</span>
          </Button>
        </ButtonGroup>
      </SearchBar>

      <section aria-labelledby="scoped-results-title">
        {/* A live region around the heading: a new search reads out its count once. */}
        <div role="status">
          <h2 id="scoped-results-title" className="text-sm font-medium">
            {summary}
          </h2>
        </div>
        {results.length ? (
          <ul className="mt-2 divide-y rounded-lg border">
            {results.slice(0, 5).map((item) => {
              const Icon = ICONS[item.scope]
              return (
                <li key={item.title}>
                  <a
                    href={`#scoped-${item.scope}`}
                    className="flex items-start gap-3 px-3 py-2.5 outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
                  >
                    <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{item.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">{item.meta}</span>
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="mt-2 rounded-lg border border-dashed px-4 py-6 text-center">
            <p className="text-sm text-muted-foreground">Nothing in {scopeLabel(search.scope)} matches.</p>
            {search.scope !== "all" ? (
              <Button variant="outline" size="sm" className="mt-3" onClick={searchEverywhere}>
                Search everywhere
              </Button>
            ) : null}
          </div>
        )}
        {results.length > 5 ? (
          <a
            href="#scoped-all"
            className="mt-2 inline-block rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            See all {results.length} results
          </a>
        ) : null}
      </section>
    </div>
  )
}
