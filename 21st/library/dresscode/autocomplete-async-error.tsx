"use client"

// A help center search whose suggestions come from an API that isn't always quick or up. Switch the simulated
// network to Slow or Failing to see each state: AutocompleteStatus says "Searching…" (and, after a second,
// that it's taking a while), an error offers a "Try again" option you can reach with ArrowDown and Enter (its
// onClick calls preventBaseUIHandler, so choosing it retries instead of filling the field), and
// AutocompleteEmpty says when nothing matched. Suggestions are only help: Enter always searches the typed words.
import * as React from "react"
import { CircleAlertIcon, FileTextIcon, RotateCwIcon, SearchIcon } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { InputGroupAddon } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Autocomplete,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteHighlight,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/components/ui/autocomplete"

type Article = { id: string; title: string; section: string }
type Entry = Article | { id: "retry"; title: string }
type Network = "normal" | "slow" | "failing"
type Phase = "idle" | "loading" | "error" | "done"

const ARTICLES: Article[] = [
  { id: "h01", title: "Request a refund for a card payment", section: "Payments" },
  { id: "h02", title: "Refund part of an invoice", section: "Invoices" },
  { id: "h03", title: "Why was a payment declined?", section: "Payments" },
  { id: "h04", title: "Accept payments by bank transfer", section: "Payments" },
  { id: "h05", title: "Connect your bank account", section: "Payments" },
  { id: "h06", title: "Set up recurring invoices", section: "Invoices" },
  { id: "h07", title: "Send a payment reminder", section: "Invoices" },
  { id: "h08", title: "Export invoices to CSV", section: "Invoices" },
  { id: "h09", title: "Add VAT or sales tax to invoices", section: "Invoices" },
  { id: "h10", title: "Change your billing email", section: "Billing" },
  { id: "h11", title: "Change your plan or cancel", section: "Billing" },
  { id: "h12", title: "Download receipts for your subscription", section: "Billing" },
  { id: "h13", title: "Add a team member", section: "Team" },
  { id: "h14", title: "Remove a team member", section: "Team" },
  { id: "h15", title: "Turn on two-step sign-in", section: "Security" },
  { id: "h16", title: "Reset your password", section: "Security" },
]

/** Stands in for GET /api/help/search?q=… on a network that is fine, slow, or down. */
function searchArticles(q: string, network: Network): Promise<Article[]> {
  const typed = q.toLowerCase().split(/\s+/).filter(Boolean)
  return new Promise((resolve, reject) =>
    window.setTimeout(
      () => {
        if (network === "failing") return reject(new Error("503 Service Unavailable"))
        resolve(ARTICLES.filter((a) => typed.every((w) => `${a.title} ${a.section}`.toLowerCase().includes(w))).slice(0, 6))
      },
      network === "slow" ? 2800 : network === "failing" ? 900 : 350,
    ),
  )
}

export default function AutocompleteAsyncErrorExample() {
  const [network, setNetwork] = React.useState<Network>("normal")
  const [value, setValue] = React.useState("")
  const [phase, setPhase] = React.useState<Phase>("idle")
  const [results, setResults] = React.useState<Article[]>([])
  const [searched, setSearched] = React.useState("")
  const [slow, setSlow] = React.useState(false)
  const [outcome, setOutcome] = React.useState<string | null>(null)
  const latest = React.useRef(0)
  const debounce = React.useRef<number | undefined>(undefined)
  const slowTimer = React.useRef<number | undefined>(undefined)
  React.useEffect(
    () => () => {
      window.clearTimeout(debounce.current)
      window.clearTimeout(slowTimer.current)
    },
    [],
  )

  function search(q: string, on: Network = network) {
    window.clearTimeout(debounce.current)
    window.clearTimeout(slowTimer.current)
    const ticket = ++latest.current
    const text = q.trim()
    setSlow(false)
    if (text.length < 2) {
      setPhase("idle")
      setResults([])
      setSearched("")
      return
    }
    setPhase("loading")
    debounce.current = window.setTimeout(() => {
      slowTimer.current = window.setTimeout(() => {
        if (ticket === latest.current) setSlow(true)
      }, 1200)
      const settle = (next: Phase, found: Article[]) => {
        // An older search that answers late must not replace the newer one.
        if (ticket !== latest.current) return
        window.clearTimeout(slowTimer.current)
        setSlow(false)
        setResults(found)
        setSearched(text)
        setPhase(next)
      }
      searchArticles(text, on).then(
        (found) => settle("done", found),
        () => settle("error", []),
      )
    }, 200)
  }

  const items: Entry[] = phase === "error" ? [{ id: "retry", title: value }] : results

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>Help center</CardTitle>
        <CardDescription>Find answers about invoices, payments and your account.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span id="async-error-network" className="text-sm text-muted-foreground">
            Simulate the network
          </span>
          <ToggleGroup
            aria-labelledby="async-error-network"
            variant="outline"
            size="sm"
            spacing={0}
            value={[network]}
            onValueChange={(values: string[]) => {
              const next = (values[0] as Network | undefined) ?? network
              setNetwork(next)
              if (value.trim()) search(value, next)
            }}
          >
            <ToggleGroupItem value="normal">Normal</ToggleGroupItem>
            <ToggleGroupItem value="slow">Slow</ToggleGroupItem>
            <ToggleGroupItem value="failing">Failing</ToggleGroupItem>
          </ToggleGroup>
        </div>
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault()
            if (value.trim()) setOutcome(`Showing every help result for “${value.trim()}”.`)
          }}
        >
          <Autocomplete
            items={items}
            filter={null}
            value={value}
            onValueChange={(next, details) => {
              setValue(next)
              if (details.reason === "input-change") search(next)
              else if (details.reason !== "item-press") search("")
            }}
            itemToStringValue={(entry: Entry) => entry.title}
          >
            <AutocompleteInput id="async-error-q" aria-label="Search help articles" placeholder="Try “refund” or “team”" showClear className="w-full">
              <InputGroupAddon>
                <SearchIcon aria-hidden="true" />
              </InputGroupAddon>
            </AutocompleteInput>
            <AutocompleteContent aria-busy={phase === "loading" || undefined}>
              <AutocompleteStatus className={phase === "done" ? "sr-only" : undefined}>
                {phase === "loading" ? (
                  <>
                    <Spinner aria-hidden="true" role="presentation" />
                    {slow ? "Still searching. The connection is slow." : "Searching…"}
                  </>
                ) : phase === "error" ? (
                  <>
                    <CircleAlertIcon aria-hidden="true" className="text-destructive" />
                    Couldn&apos;t load suggestions. You can still press Enter to search.
                  </>
                ) : phase === "done" ? (
                  `${results.length} ${results.length === 1 ? "article" : "articles"}`
                ) : null}
              </AutocompleteStatus>
              <AutocompleteEmpty>{phase === "done" && searched ? `No articles match “${searched}”. Press Enter to search all of help.` : null}</AutocompleteEmpty>
              <AutocompleteList>
                {(entry: Entry) =>
                  entry.id === "retry" ? (
                    <AutocompleteItem
                      key="retry"
                      value={entry}
                      onClick={(event) => {
                        // Retry without putting anything in the field or closing the list.
                        event.preventBaseUIHandler()
                        search(value)
                      }}
                    >
                      <RotateCwIcon aria-hidden="true" />
                      Try again
                    </AutocompleteItem>
                  ) : (
                    <AutocompleteItem key={entry.id} value={entry} onClick={() => setOutcome(`Opening “${entry.title}”.`)}>
                      <FileTextIcon aria-hidden="true" className="text-muted-foreground" />
                      <span className="grid min-w-0 flex-1">
                        <AutocompleteHighlight text={entry.title} query={searched} className="truncate" />
                        <span className="truncate text-xs text-muted-foreground">{"section" in entry ? entry.section : null}</span>
                      </span>
                    </AutocompleteItem>
                  )
                }
              </AutocompleteList>
            </AutocompleteContent>
          </Autocomplete>
        </form>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {outcome ?? "Pick a suggestion, or press Enter to search what you typed."}
        </p>
      </CardContent>
    </Card>
  )
}
