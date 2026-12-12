"use client"

// A meal-kit help center whose search shows its work. Results update as you type (debounce={150}), best matches
// first, with every word you typed marked in the title and summary. The count sits in a polite live region, so it is
// read out once you pause. When nothing matches, “No results for …” offers searches that do work. The field is taller
// here (h-10) and SearchBarSubmit runs the search at once.
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  SearchBar,
  SearchBarClear,
  SearchBarField,
  SearchBarIcon,
  SearchBarInput,
  SearchBarSubmit,
} from "@/components/ui/search-bar"

const ARTICLES = [
  { section: "Deliveries", title: "Skip a delivery week", summary: "Skip any week up to five days before it ships. You are not charged for a skipped week." },
  { section: "Deliveries", title: "Change your delivery day", summary: "Move your regular delivery day or time window in Account, then Deliveries." },
  { section: "Plans", title: "Pause or cancel your plan", summary: "Pause for up to eight weeks, or cancel any time before your next box is charged." },
  { section: "Orders", title: "Report a missing or damaged ingredient", summary: "Tell us within 48 hours of delivery and we credit the ingredient to your account." },
  { section: "Recipes", title: "Allergens and dietary filters", summary: "Every recipe lists the 14 major allergens, and filters hide recipes with ingredients you avoid." },
  { section: "Packaging", title: "Recycle the ice packs and box liners", summary: "The gel in the ice packs can go down the drain; the liners go out with paper recycling." },
  { section: "Billing", title: "Update your payment card", summary: "Change the card we charge in Account, then Payment. Your next box uses the new card." },
  { section: "Plans", title: "Send a box as a gift", summary: "Send a single box with a note. It doesn't start a plan for the person you send it to." },
  { section: "Recipes", title: "Swap a recipe after ordering", summary: "Swap any recipe until your order locks, five days before your delivery day." },
  { section: "Billing", title: "Get a refund for a late delivery", summary: "If your box arrives after its time window, ask for a refund of the delivery fee." },
]
const TRY = ["skip a week", "refund", "allergens"]

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
const wordsOf = (query: string) => query.toLowerCase().split(/\s+/).filter(Boolean)

/** Every article that has all the words, titles that match first. */
function find(query: string) {
  const words = wordsOf(query)
  if (!words.length) return []
  const titleHits = (a: (typeof ARTICLES)[number]) => words.filter((w) => a.title.toLowerCase().includes(w)).length
  return ARTICLES.filter((a) => {
    const text = `${a.title} ${a.summary} ${a.section}`.toLowerCase()
    return words.every((w) => text.includes(w))
  }).sort((a, b) => titleHits(b) - titleHits(a))
}

/** The text with each of the words wrapped in <mark>; the longest words win where they overlap. */
function Highlight({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return text
  const pattern = new RegExp(`(${[...words].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")})`, "gi")
  return text.split(pattern).map((part, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-[3px] bg-primary/15 text-foreground ring-2 ring-primary/15">
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

export default function SearchBarResultsExample() {
  const [text, setText] = React.useState("delivery")
  const [query, setQuery] = React.useState("delivery")
  const results = find(query)
  const words = wordsOf(query)
  const shown = results.slice(0, 4)
  const q = query.trim()

  const trySearch = (term: string) => {
    setText(term)
    setQuery(term)
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <h2 className="font-heading text-xl font-semibold tracking-tight">How can we help?</h2>
      <p className="mt-1 text-sm text-muted-foreground">Answers about deliveries, recipes, billing and your plan.</p>

      <SearchBar label="Search help articles" value={text} onValueChange={setText} debounce={150} onQueryChange={setQuery} onSearch={setQuery} className="mt-4">
        <SearchBarField className="h-10 bg-background">
          <SearchBarIcon />
          <SearchBarInput id="results-search-input" placeholder="Skip a week, refund, allergens…" aria-describedby="results-count" />
          <SearchBarClear />
          <SearchBarSubmit size="sm" className="px-3">
            Search
          </SearchBarSubmit>
        </SearchBarField>
      </SearchBar>

      <p id="results-count" role="status" className="mt-3 text-sm text-muted-foreground">
        {q ? `${results.length} ${results.length === 1 ? "article" : "articles"} for “${q}”` : `${ARTICLES.length} articles`}
      </p>

      {q && results.length === 0 ? (
        <div className="mt-3 rounded-lg border border-dashed px-4 py-8 text-center">
          <p className="font-medium text-balance">No results for “{q}”</p>
          <p className="mt-1 text-sm text-muted-foreground">Check the spelling, or try one of these:</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {TRY.map((term) => (
              <Button key={term} variant="outline" size="sm" onClick={() => trySearch(term)}>
                {term}
              </Button>
            ))}
          </div>
        </div>
      ) : (
        <ul className="mt-2 grid gap-1">
          {(q ? shown : ARTICLES.slice(0, 4)).map((a) => (
            <li key={a.title}>
              <a
                href={`#results-${a.title.toLowerCase().replace(/\W+/g, "-")}`}
                className="block rounded-lg px-3 py-2.5 transition-colors outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="block text-xs text-muted-foreground">{a.section}</span>
                <span className="mt-0.5 block font-medium">
                  <Highlight text={a.title} words={words} />
                </span>
                <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                  <Highlight text={a.summary} words={words} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {q && results.length > shown.length ? (
        <a href="#results-all" className="mt-1 inline-block rounded-sm px-3 text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
          See all {results.length} articles
        </a>
      ) : null}
    </div>
  )
}
