"use client"

// A recipe site's search that remembers. Focusing the bar opens a list under it: your recent searches and what
// people look for this week; typing narrows the recent ones and suggests matching recipes. SearchBarInput takes the
// ARIA combobox pattern: Down and Up move through the list, Enter searches the highlighted entry (or the text as
// typed), Escape closes the list before it clears, and Delete removes a highlighted recent search, as the × does
// for the mouse. Every search goes to the top of the recent list.
import * as React from "react"
import { ChefHat, History, TrendingUp, X } from "lucide-react"

import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import { SearchBar, SearchBarClear, SearchBarField, SearchBarIcon, SearchBarInput } from "@/components/ui/search-bar"

const RECIPES = [
  { title: "Miso glazed salmon", time: "25 min" },
  { title: "Weeknight tomato pasta", time: "20 min" },
  { title: "Sourdough focaccia", time: "1 day" },
  { title: "Pumpkin and sage risotto", time: "45 min" },
  { title: "Lemon olive oil cake", time: "1 h 10 min" },
  { title: "Chickpea and spinach curry", time: "35 min" },
  { title: "Mushroom miso soup", time: "30 min" },
  { title: "Roast chicken with lemon", time: "1 h 30 min" },
  { title: "Apple and almond crumble", time: "55 min" },
  { title: "Ginger noodle soup", time: "25 min" },
  { title: "Black bean tacos", time: "30 min" },
  { title: "Pumpkin soup with crispy sage", time: "40 min" },
]
const POPULAR = ["soup", "pumpkin", "pasta", "curry"]
const ICONS = { recent: History, popular: TrendingUp, recipe: ChefHat }

type Kind = keyof typeof ICONS
type Option = { kind: Kind; text: string; hint?: string }

const LISTBOX_ID = "recent-search-listbox"
const optionId = (index: number) => `recent-search-option-${index}`

function findRecipes(query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  return RECIPES.filter((r) => words.every((w) => r.title.toLowerCase().includes(w)))
}

export default function SearchBarRecentExample() {
  const [query, setQuery] = React.useState("")
  const [open, setOpen] = React.useState(false)
  const [active, setActive] = React.useState(-1)
  const [recent, setRecent] = React.useState(["focaccia", "miso", "lemon cake"])
  const [searched, setSearched] = React.useState<string | null>(null)
  const [announcement, setAnnouncement] = React.useState("")

  const q = query.trim().toLowerCase()
  const groups: { id: Kind; label: string; options: Option[] }[] = [
    { id: "recent" as const, label: "Recent searches", options: recent.filter((r) => r.toLowerCase().includes(q)).map((text) => ({ kind: "recent" as const, text })) },
    { id: "popular" as const, label: "Popular this week", options: q ? [] : POPULAR.map((text) => ({ kind: "popular" as const, text })) },
    {
      id: "recipe" as const,
      label: "Recipes",
      options: q ? findRecipes(q).slice(0, 5).map((r) => ({ kind: "recipe" as const, text: r.title, hint: r.time })) : [],
    },
  ].filter((g) => g.options.length > 0)
  const options = groups.flatMap((g) => g.options)
  const expanded = open && options.length > 0
  const activeIndex = expanded && active < options.length ? active : -1

  React.useEffect(() => {
    if (activeIndex >= 0) document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: "nearest" })
  }, [activeIndex])

  const close = () => {
    setOpen(false)
    setActive(-1)
  }

  const search = (text: string) => {
    const t = text.trim()
    close()
    if (!t) return
    setQuery(t)
    setRecent((list) => [t, ...list.filter((r) => r.toLowerCase() !== t.toLowerCase())].slice(0, 5))
    setSearched(t)
    const n = findRecipes(t).length
    setAnnouncement(`${n} ${n === 1 ? "recipe" : "recipes"} for “${t}”`)
  }

  const remove = (text: string) => {
    setRecent((list) => list.filter((r) => r !== text))
    setAnnouncement(`Removed “${text}” from recent searches`)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const count = options.length
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (!count) return
      event.preventDefault()
      const down = event.key === "ArrowDown"
      if (!expanded) {
        setOpen(true)
        setActive(down ? 0 : count - 1)
      } else if (down) setActive(activeIndex + 1 >= count ? 0 : activeIndex + 1)
      else setActive(activeIndex <= 0 ? count - 1 : activeIndex - 1)
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault()
      search(options[activeIndex].text)
    } else if (event.key === "Escape" && expanded) {
      // Close the list first; SearchBarInput clears on the next Escape and leaves the field on the one after.
      event.preventDefault()
      close()
    } else if (event.key === "Delete" && activeIndex >= 0 && options[activeIndex].kind === "recent") {
      event.preventDefault()
      remove(options[activeIndex].text)
    }
  }

  const results = searched ? findRecipes(searched) : []
  const list = searched === null ? RECIPES : results

  return (
    <div className="mx-auto w-full max-w-md">
      <div
        className="relative"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) close()
        }}
      >
        <SearchBar
          label="Search recipes"
          value={query}
          onValueChange={(value) => {
            setQuery(value)
            setOpen(true)
            setActive(-1)
          }}
          onSearch={search}
        >
          <SearchBarField className="bg-background">
            <SearchBarIcon />
            <SearchBarInput
              id="recent-search-input"
              placeholder="Search recipes"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={expanded}
              aria-controls={LISTBOX_ID}
              aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
              aria-describedby="recent-search-hint"
              onFocus={() => setOpen(true)}
              onClick={() => setOpen(true)}
              onKeyDown={onKeyDown}
            />
            <SearchBarClear />
          </SearchBarField>
        </SearchBar>
        <span id="recent-search-hint" className="sr-only">
          Suggestions appear below as you type. Delete removes a highlighted recent search.
        </span>

        <div
          hidden={!expanded}
          className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10"
        >
          <div id={LISTBOX_ID} role="listbox" aria-label="Search suggestions" className="max-h-72 overflow-y-auto p-1">
            {groups.map((group) => (
              <div key={group.id} role="group" aria-labelledby={`recent-search-${group.id}-label`}>
                <div id={`recent-search-${group.id}-label`} role="presentation" className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                  {group.label}
                </div>
                {group.options.map((option) => {
                  const index = options.indexOf(option)
                  const Icon = ICONS[option.kind]
                  return (
                    <div
                      key={option.text}
                      role="presentation"
                      onMouseMove={() => setActive(index)}
                      className={cn("flex items-center rounded-md", index === activeIndex && "bg-muted")}
                    >
                      <div
                        id={optionId(index)}
                        role="option"
                        aria-selected={index === activeIndex}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => search(option.text)}
                        className="flex min-w-0 flex-1 cursor-default items-center gap-2 px-2 py-1.5 text-sm"
                      >
                        <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span className="truncate">{option.text}</span>
                        {option.hint ? <span className="ml-auto shrink-0 pl-2 text-xs text-muted-foreground">{option.hint}</span> : null}
                      </div>
                      {option.kind === "recent" ? (
                        // Mouse only: keyboard users press Delete, and the hint tells screen reader users.
                        <button
                          type="button"
                          tabIndex={-1}
                          aria-hidden="true"
                          title="Remove from recent searches"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => remove(option.text)}
                          className="mr-1 flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
                        >
                          <X className="size-3.5" />
                        </button>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
          {recent.length ? (
            <div aria-hidden="true" className="hidden items-center gap-1.5 border-t px-3 py-2 text-xs text-muted-foreground sm:flex">
              <Kbd>Del</Kbd>
              removes a highlighted recent search
            </div>
          ) : null}
        </div>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>

      <section aria-labelledby="recent-results-title" className="mt-6">
        <h2 id="recent-results-title" className="text-sm font-medium">
          {searched === null ? "This week’s menu" : `${results.length} ${results.length === 1 ? "recipe" : "recipes"} for “${searched}”`}
        </h2>
        {list.length ? (
          <ul className="mt-2 divide-y rounded-lg border">
            {list.slice(0, 4).map((r) => (
              <li key={r.title} className="flex items-center gap-3 px-3 py-2.5 text-sm">
                <ChefHat className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{r.title}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{r.time}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-muted-foreground">Nothing yet. Try “soup” or “lemon”.</p>
        )}
      </section>
    </div>
  )
}
