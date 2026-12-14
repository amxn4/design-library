"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

// A ranked price list that re-prices and re-orders as the reader filters: every policy is one row of an ordered
// list, cheapest first (place, insurer and policy, customer score, the yearly saving against the average, the
// monthly price, a link, the cover it includes as tags). The excess switch, the cover select, the must-have chips and
// the minimum score all live in React state here, so no page script is needed. The address keeps the choice
// (?cover=family&excess=high&need=cancel&score=4), and the row and root data hooks (data-rank, data-row, data-no,
// data-price, data-save, data-count, data-empty) are kept so a page script or a test can still read the list.
export type Excess = "low" | "high"
export type RankPolicy = {
  insurer: string
  policy: string
  href: string
  /** Customer score, and how many reviews it rests on (as written). */
  score: number
  reviews: string
  /** The monthly price at each excess step, for the base cover. */
  price: Record<Excess, number>
  /** Keys of the must-haves this policy includes. */
  includes: string[]
  /** Optional extras, shown as outlined tags. */
  addons?: string[]
  /** data-* attributes on the row (name without the data- prefix). */
  data?: Record<string, string | number>
}
export type FilterOption = { value: string; label: string }
/** `share` multiplies every price and the average: family cover costs more than solo. */
export type CoverOption = FilterOption & { share: number }

export type ComparisonMarenveldProps = {
  id?: string
  kicker: string
  title: string
  body: string
  /** The two excess steps as they read; low is chosen first. */
  excess: Record<Excess, string>
  /** The average monthly premium at each step for the base cover: the saving is measured against it. */
  average: Record<Excess, number>
  scoreOutOf: number
  currency: string
  locale: string
  cover: { label: string; options: CoverOption[] }
  needs: { legend: string; options: FilterOption[] }
  score: { legend: string; options: FilterOption[] }
  filtersLabel: string
  resetLabel: string
  /** "policy" / "policies". */
  noun: [string, string]
  /** What follows the count, e.g. "cheapest first". */
  statusText: string
  empty: string
  note: string
  policies: RankPolicy[]
  /** Show at most n matching rows. */
  limit?: number
  /** Attributes on the root (name without the data- prefix). */
  data?: Record<string, string | number>
}

export const comparisonMarenveldDefaults: ComparisonMarenveldProps = {
  kicker: "Travel insurance, compared",
  title: "Eight single-trip policies, cheapest first",
  body: "Prices for one adult travelling in Europe for up to two weeks. Pick the cover and the excess you can live with; the list re-orders itself.",
  excess: { low: "€50", high: "€150" },
  average: { low: 11.8, high: 10.6 },
  scoreOutOf: 5,
  currency: "EUR",
  locale: "en-IE",
  cover: {
    label: "Who is travelling",
    options: [
      { value: "solo", label: "One adult", share: 1 },
      { value: "couple", label: "Two adults", share: 1.7 },
      { value: "family", label: "Family of four", share: 2.4 },
    ],
  },
  needs: {
    legend: "Must include",
    options: [
      { value: "cancel", label: "Cancellation" },
      { value: "medical", label: "Unlimited medical" },
      { value: "bags", label: "Lost bags" },
      { value: "winter", label: "Winter sports" },
    ],
  },
  score: {
    legend: "Customer score",
    options: [
      { value: "0", label: "Any" },
      { value: "4", label: "4 and up" },
      { value: "4.5", label: "4.5 and up" },
    ],
  },
  filtersLabel: "Filter the policies",
  resetLabel: "Clear filters",
  noun: ["policy", "policies"],
  statusText: ", cheapest first, per month.",
  empty: "No policy has all of that. Take one must-have off, or lower the score.",
  note: "Monthly price of a single-trip policy spread over twelve months, as quoted on 1 November. Marenveld Compare is paid by insurers when you buy; that never changes the order.",
  policies: [
    { insurer: "Zeehaven", policy: "Reis Basis", href: "#", score: 4.2, reviews: "3,180", price: { low: 7.9, high: 6.9 }, includes: ["medical", "bags"] },
    { insurer: "Tolhuis", policy: "Compact", href: "#", score: 3.9, reviews: "1,420", price: { low: 8.4, high: 7.2 }, includes: ["medical"], addons: ["Bags from €4"] },
    { insurer: "Dijkzicht", policy: "Europa Plus", href: "#", score: 4.4, reviews: "2,260", price: { low: 9.6, high: 8.5 }, includes: ["cancel", "medical", "bags"] },
    { insurer: "Hoogwater", policy: "Weg & Terug", href: "#", score: 4.0, reviews: "980", price: { low: 10.2, high: 9.1 }, includes: ["cancel", "bags"], addons: ["Medical from €3"] },
    { insurer: "Kadewacht", policy: "Op Reis", href: "#", score: 4.6, reviews: "4,070", price: { low: 11.1, high: 9.8 }, includes: ["cancel", "medical", "bags"] },
    { insurer: "Boeierhof", policy: "Wintersport", href: "#", score: 4.3, reviews: "1,150", price: { low: 12.5, high: 11.0 }, includes: ["cancel", "medical", "bags", "winter"] },
    { insurer: "Zandloper", policy: "Alles Mee", href: "#", score: 4.5, reviews: "2,840", price: { low: 13.4, high: 12.0 }, includes: ["cancel", "medical", "bags", "winter"], addons: ["Sports gear"] },
    { insurer: "Veerpont", policy: "Reis Ruim", href: "#", score: 3.7, reviews: "640", price: { low: 14.8, high: 13.2 }, includes: ["cancel", "medical", "bags", "winter"] },
  ],
}

const params = { cover: "cover", excess: "excess", need: "need", score: "score" }

export function ComparisonMarenveld(props: ComparisonMarenveldProps | Partial<Record<keyof ComparisonMarenveldProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as ComparisonMarenveldProps) : comparisonMarenveldDefaults)
  const base = c.id ?? "marenveld"
  const headingId = `${base}-title`
  const [cover, setCover] = useState(c.cover.options[0].value)
  const [excess, setExcess] = useState<Excess>("low")
  const [needs, setNeeds] = useState<string[]>([])
  const [minScore, setMinScore] = useState("0")

  // Start from the address once the page is hydrated.
  useEffect(() => {
    const q = new URLSearchParams(location.search)
    const cv = q.get(params.cover)
    if (cv && c.cover.options.some((o) => o.value === cv)) setCover(cv)
    const ex = q.get(params.excess)
    if (ex === "low" || ex === "high") setExcess(ex)
    setNeeds(q.getAll(params.need).filter((n) => c.needs.options.some((o) => o.value === n)))
    const sc = q.get(params.score)
    if (sc && c.score.options.some((o) => o.value === sc)) setMinScore(sc)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const keep = (next: { cover?: string; excess?: Excess; needs?: string[]; score?: string }) => {
    // Keep any other parameters the page uses.
    const q = new URLSearchParams(location.search)
    for (const k of Object.values(params)) q.delete(k)
    const cv = next.cover ?? cover, ex = next.excess ?? excess, nd = next.needs ?? needs, sc = next.score ?? minScore
    if (cv !== c.cover.options[0].value) q.set(params.cover, cv)
    if (ex !== "low") q.set(params.excess, ex)
    for (const n of nd) q.append(params.need, n)
    if (sc !== "0") q.set(params.score, sc)
    history.replaceState(null, "", `${location.pathname}${q.size ? `?${q}` : ""}${location.hash}`)
  }

  const share = c.cover.options.find((o) => o.value === cover)?.share ?? 1
  const money = useMemo(() => new Intl.NumberFormat(c.locale, { style: "currency", currency: c.currency, minimumFractionDigits: 2 }), [c.locale, c.currency])
  const whole = useMemo(() => new Intl.NumberFormat(c.locale, { style: "currency", currency: c.currency, maximumFractionDigits: 0 }), [c.locale, c.currency])
  const average = c.average[excess] * share
  const needLabel = (k: string) => c.needs.options.find((o) => o.value === k)?.label ?? k

  const rows = useMemo(() => {
    const min = Number(minScore)
    return c.policies
      .map((p) => {
        const price = Math.round(p.price[excess] * share * 100) / 100
        const ok = p.score >= min && needs.every((n) => p.includes.includes(n))
        return { p, price, ok, save: Math.max(0, Math.round((average - price) * 12)) }
      })
      .filter((r) => r.ok)
      .sort((a, b) => a.price - b.price || b.p.score - a.p.score)
      .slice(0, c.limit ?? Infinity)
  }, [c.policies, c.limit, excess, share, needs, minScore, average])

  const count = `${rows.length} ${rows.length === 1 ? c.noun[0] : c.noun[1]}`
  const filtered = cover !== c.cover.options[0].value || excess !== "low" || needs.length > 0 || minScore !== "0"
  const focus = "outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
  const cols = "[--rank-cols:2.5rem_minmax(0,1fr)_11rem_9rem_8.5rem_5rem]"

  return (
    <section id={c.id} aria-labelledby={headingId} className="@container/rank bg-background py-16 lg:py-24" data-rank="" {...Object.fromEntries(Object.entries(c.data ?? {}).map(([k, v]) => [`data-${k}`, String(v)]))}>
      <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-6 lg:px-10">
        <div className="flex max-w-2xl flex-col gap-3">
          <p className="text-sm font-medium text-muted-foreground">{c.kicker}</p>
          <h2 id={headingId} className="text-[30px] leading-[1.12] font-semibold tracking-[-0.016em] text-balance lg:text-[40px] lg:leading-[1.08] lg:tracking-[-0.02em]">
            {c.title}
          </h2>
          <p className="text-[17px] leading-[1.5] text-pretty text-muted-foreground">{c.body}</p>
        </div>

        <form
          aria-label={c.filtersLabel}
          data-filters=""
          onReset={(e) => {
            e.preventDefault()
            setCover(c.cover.options[0].value); setExcess("low"); setNeeds([]); setMinScore("0")
            keep({ cover: c.cover.options[0].value, excess: "low", needs: [], score: "0" })
          }}
          className="flex flex-col gap-6 rounded-xl border bg-card p-5 @4xl/rank:flex-row @4xl/rank:flex-wrap @4xl/rank:items-end @4xl/rank:gap-x-8"
        >
          <label className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-muted-foreground">{c.cover.label}</span>
            <select
              name="cover"
              value={cover}
              onChange={(e) => { setCover(e.target.value); keep({ cover: e.target.value }) }}
              className={cn("h-10 min-w-56 rounded-lg border border-input bg-background px-3 text-sm", focus)}
            >
              {c.cover.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>

          <Segmented
            name={`${base}-excess`}
            legend="Excess"
            value={excess}
            onChange={(v) => { setExcess(v as Excess); keep({ excess: v as Excess }) }}
            options={(["low", "high"] as Excess[]).map((s) => ({ value: s, label: c.excess[s] }))}
          />

          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-2 text-[13px] font-medium text-muted-foreground">{c.needs.legend}</legend>
            <div className="flex flex-wrap gap-2">
              {c.needs.options.map((o) => (
                <span key={o.value} className="relative">
                  <input
                    type="checkbox"
                    id={`${base}-need-${o.value}`}
                    name="need"
                    value={o.value}
                    checked={needs.includes(o.value)}
                    onChange={(e) => {
                      const next = e.target.checked ? [...needs, o.value] : needs.filter((n) => n !== o.value)
                      setNeeds(next); keep({ needs: next })
                    }}
                    className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  />
                  <label
                    htmlFor={`${base}-need-${o.value}`}
                    className="pointer-events-none flex h-8 items-center rounded-full border border-border px-3 text-sm font-medium text-muted-foreground transition-colors peer-hover:border-foreground/40 peer-hover:text-foreground peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground"
                  >
                    {o.label}
                  </label>
                </span>
              ))}
            </div>
          </fieldset>

          <Segmented
            name={`${base}-score`}
            legend={c.score.legend}
            value={minScore}
            onChange={(v) => { setMinScore(v); keep({ score: v }) }}
            options={c.score.options}
          />

          <button type="reset" disabled={!filtered} className={cn(buttonVariants({ variant: "ghost" }), "h-10 self-start @4xl/rank:ml-auto @4xl/rank:self-end")}>
            {c.resetLabel}
          </button>
        </form>

        <div className={cols}>
          <p className="mb-4 text-[15px] text-muted-foreground" role="status" aria-live="polite">
            <b className="font-semibold text-foreground" data-count="">{count}</b>
            {c.statusText}
          </p>
          <div className="hidden gap-x-6 px-5 pb-2 text-xs font-medium text-muted-foreground @4xl/rank:grid @4xl/rank:grid-cols-(--rank-cols)" aria-hidden="true">
            <span></span><span>Insurer and policy</span><span>Customer score</span><span>Saving</span><span className="text-end">Price</span><span></span>
          </div>
          <ol role="list" className="flex flex-col gap-2" aria-labelledby={headingId} data-rank-list="">
            {rows.map((r, i) => (
              <li
                key={r.p.href + r.p.policy}
                className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-xl border bg-card p-4 text-card-foreground @4xl/rank:grid-cols-(--rank-cols) @4xl/rank:gap-x-6 @4xl/rank:px-5"
                data-row=""
                data-score={r.p.score}
                data-yes={r.p.includes.join(" ")}
                {...Object.fromEntries(Object.entries(r.p.data ?? {}).map(([k, v]) => [`data-${k}`, String(v)]))}
              >
                <span className="row-span-2 flex size-8 items-center justify-center self-start rounded-full bg-muted text-sm font-semibold tabular-nums @4xl/rank:row-span-1 @4xl/rank:self-center" data-no="">{i + 1}</span>
                <span className="col-start-2 row-start-1 flex min-w-0 flex-col @4xl/rank:col-start-auto @4xl/rank:row-start-auto">
                  <span className="font-semibold">{r.p.insurer}</span>
                  <span className="text-sm text-muted-foreground">{r.p.policy}</span>
                </span>
                <span className="col-start-2 row-start-2 flex flex-wrap items-center gap-x-4 gap-y-1 @4xl/rank:contents">
                  <span className="flex items-baseline gap-1.5 text-sm">
                    <span className="font-semibold tabular-nums">{r.p.score.toFixed(1)}</span>
                    <span className="whitespace-nowrap text-muted-foreground">/ {c.scoreOutOf} · {r.p.reviews} reviews</span>
                  </span>
                  <span className="flex">
                    {r.save ? (
                      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium whitespace-nowrap tabular-nums" data-save="">
                        Save <span data-save-value="">{whole.format(r.save)}</span> a year
                      </span>
                    ) : null}
                  </span>
                </span>
                <span className="col-start-3 row-start-1 flex items-baseline justify-end gap-1 whitespace-nowrap @4xl/rank:col-start-auto @4xl/rank:row-start-auto">
                  <span className="text-xl font-semibold tracking-[-0.02em] tabular-nums" data-price="">{money.format(r.price)}</span>
                  <span className="text-sm text-muted-foreground">a month</span>
                </span>
                <a href={r.p.href} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "col-start-3 row-start-2 justify-self-end @4xl/rank:col-start-auto @4xl/rank:row-start-auto")}>
                  View<span className="sr-only"> {r.p.insurer} {r.p.policy}</span>
                  <ArrowRight className="size-3.5" aria-hidden />
                </a>
                <ul role="list" className="col-span-2 col-start-2 flex flex-wrap gap-1.5 @4xl/rank:col-start-2 @4xl/rank:col-end-[-1]">
                  {r.p.includes.map((k) => (
                    <li key={k} className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-foreground">{needLabel(k)}</li>
                  ))}
                  {r.p.addons?.map((a) => (
                    <li key={a} className="rounded-md border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground">{a}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          {rows.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed p-6 text-center text-[15px] text-muted-foreground" data-empty="">{c.empty}</p>
          ) : null}
          <p className="mt-6 max-w-[70ch] text-sm leading-[1.5] text-muted-foreground">{c.note}</p>
        </div>
      </div>
    </section>
  )
}

/** Native radios drawn as one track: one Tab stop, arrows choose. */
function Segmented({ name, legend, options, value, onChange }: { name: string; legend: string; options: FilterOption[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset className="m-0 inline-flex min-w-0 flex-col gap-2 border-0 p-0">
      <legend className="mb-2 text-[13px] font-medium text-muted-foreground">{legend}</legend>
      <div className="inline-flex w-fit items-center gap-1 rounded-lg bg-muted p-1">
        {options.map((o) => (
          <span key={o.value} className="relative">
            <input
              type="radio"
              id={`${name}-${o.value}`}
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="peer absolute inset-0 size-full cursor-pointer appearance-none rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
            <label
              htmlFor={`${name}-${o.value}`}
              className="pointer-events-none flex h-8 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors peer-hover:text-foreground peer-checked:bg-background peer-checked:text-foreground peer-checked:shadow-sm peer-checked:ring-1 peer-checked:ring-border"
            >
              {o.label}
            </label>
          </span>
        ))}
      </div>
    </fieldset>
  )
}
