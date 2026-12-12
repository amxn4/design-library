"use client"

// Tags for a blog post with inline completion: type "re" and the most used tag that starts with it appears in
// the field as "re|act", the rest selected, so the next letter replaces it, Backspace drops it and Enter (or
// End, or ArrowRight) accepts it. mode="both" makes the list follow the typed text and, while ArrowDown and
// ArrowUp move through it, puts the highlighted tag in the field (aria-autocomplete="both"). The field is
// controlled: what's typed is kept apart from the completion, and the list is filtered on what's typed. A tag
// that isn't in the list can be added too.
import * as React from "react"
import { XIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Kbd } from "@/components/ui/kbd"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteHighlight,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/components/ui/autocomplete"

type Tag = { name: string; posts: number }

// Most used first: the first tag that starts with what's typed is the one that completes.
const TAGS: Tag[] = [
  { name: "react", posts: 48 },
  { name: "typescript", posts: 41 },
  { name: "css", posts: 37 },
  { name: "design-systems", posts: 29 },
  { name: "accessibility", posts: 26 },
  { name: "nextjs", posts: 24 },
  { name: "tailwind", posts: 22 },
  { name: "performance", posts: 19 },
  { name: "testing", posts: 17 },
  { name: "react-native", posts: 12 },
  { name: "release-notes", posts: 11 },
  { name: "career", posts: 9 },
  { name: "animation", posts: 8 },
  { name: "tooling", posts: 7 },
  { name: "postgres", posts: 6 },
  { name: "remote-work", posts: 5 },
]

const clean = (text: string) => text.trim().toLowerCase().replace(/\s+/g, "-")

export default function AutocompleteInlineExample() {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [typed, setTyped] = React.useState("")
  // The whole tag the field shows while a completion is offered, e.g. "react" for "re".
  const [completion, setCompletion] = React.useState<string | null>(null)
  const [tags, setTags] = React.useState<string[]>(["react", "accessibility"])

  const available = TAGS.filter((t) => !tags.includes(t.name))
  const query = clean(typed)
  const matches = query ? available.filter((t) => t.name.includes(query)) : available

  // Select the completed part, so typing goes on over it.
  React.useLayoutEffect(() => {
    const input = inputRef.current
    if (!input || !completion || input.ownerDocument.activeElement !== input || input.value !== completion) return
    input.setSelectionRange(typed.length, completion.length)
  }, [completion, typed])

  function addTag(text: string) {
    const tag = clean(text)
    if (tag && !tags.includes(tag)) setTags((list) => [...list, tag])
    setTyped("")
    setCompletion(null)
  }

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>Tags</CardTitle>
        <CardDescription>Shown on “Shipping a design system in a week”. Up to 6.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <ul aria-label="Tags on this post" className="flex min-h-6 flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li key={tag}>
              <Badge variant="secondary" className="h-6 gap-1 pr-0.5 pl-2">
                {tag}
                <button
                  type="button"
                  aria-label={`Remove ${tag}`}
                  onClick={() => setTags((list) => list.filter((t) => t !== tag))}
                  className="flex size-5 items-center justify-center rounded-full opacity-60 outline-none hover:bg-foreground/10 hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <XIcon aria-hidden="true" className="size-3" />
                </button>
              </Badge>
            </li>
          ))}
        </ul>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            addTag(completion ?? typed)
          }}
        >
          <label htmlFor="inline-tag" className="sr-only">
            Add a tag
          </label>
          <div className="flex gap-2">
            <Autocomplete
              mode="both"
              items={available}
              filteredItems={matches}
              itemToStringValue={(t: Tag) => t.name}
              value={completion ?? typed}
              onValueChange={(next, details) => {
                if (details.reason === "item-press") return addTag(next)
                setTyped(next)
                const inputType = (details.event as InputEvent).inputType ?? ""
                // Offer a completion while letters are added, not while they're deleted.
                const adding = details.reason === "input-change" && !inputType.startsWith("delete") && next.trim() !== "" && next === next.trimStart()
                const top = adding ? available.find((t) => t.name.startsWith(clean(next))) : undefined
                setCompletion(top && top.name.length > next.length ? next + top.name.slice(next.length) : null)
              }}
              onOpenChange={(open, details) => {
                if (!open && details.reason === "escape-key") setCompletion(null)
              }}
              disabled={tags.length >= 6}
            >
              <AutocompleteInput
                ref={inputRef}
                id="inline-tag"
                placeholder={tags.length >= 6 ? "Six tags is the limit" : "Add a tag"}
                aria-describedby="inline-tag-hint"
                className="min-w-0 flex-1"
              />
              <AutocompleteContent>
                <AutocompleteStatus className="sr-only">
                  {query ? `${matches.length} ${matches.length === 1 ? "tag matches" : "tags match"}` : ""}
                </AutocompleteStatus>
                <AutocompleteList>
                  {(t: Tag) => (
                    <AutocompleteItem key={t.name} value={t}>
                      <AutocompleteHighlight text={t.name} query={query} className="truncate" />
                      <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">{t.posts} posts</span>
                    </AutocompleteItem>
                  )}
                </AutocompleteList>
              </AutocompleteContent>
            </Autocomplete>
            <Button type="submit" variant="outline" disabled={tags.length >= 6}>
              Add
            </Button>
          </div>
          <p id="inline-tag-hint" className="mt-2 text-xs text-muted-foreground">
            <Kbd>Enter</Kbd> adds the tag in the field, new ones too. <Kbd>Backspace</Kbd> drops the suggestion, <Kbd>↓</Kbd> shows the others.
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
