"use client"

import * as React from "react"
import { ChevronRight, Clock, MapPin, Navigation, Phone } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type MapCardStore = {
  id: string
  name: string
  street: string
  city: string
  /** one line, for example "Mon to Sat 9:00 to 18:00" */
  hours: string
  phone?: string
  /** distance from the visitor, shown when given */
  distance?: string
  /** link for the Directions button (your own maps URL) */
  directionsHref?: string
}

export type MapCardStoreListProps = {
  heading?: string
  stores?: MapCardStore[]
  /** how many stores show before "Show more" */
  initialCount?: number
  /** id of the store selected on mount; none shows the empty prompt */
  defaultSelectedId?: string
  emptyTitle?: string
  emptyText?: string
  moreLabel?: string
  lessLabel?: string
  directionsLabel?: string
  onSelect?: (store: MapCardStore) => void
  className?: string
}

export const mapCardStoreListDefaults = {
  heading: "Our shops",
  stores: [
    { id: "harbour", name: "Harbour Street", street: "14 Harbour Street", city: "Bristol", hours: "Mon to Sat 9:00 to 18:00, Sun 11:00 to 16:00", phone: "0117 496 0142", distance: "0.8 mi", directionsHref: "#" },
    { id: "old-market", name: "Old Market", street: "3 Market Row", city: "Bristol", hours: "Mon to Sat 9:30 to 17:30", phone: "0117 496 0178", distance: "1.4 mi", directionsHref: "#" },
    { id: "clifton", name: "Clifton Village", street: "22 Princess Lane", city: "Bristol", hours: "Tue to Sat 10:00 to 17:00", phone: "0117 496 0119", distance: "2.9 mi", directionsHref: "#" },
    { id: "bath", name: "Bath Abbey Yard", street: "8 Abbey Yard", city: "Bath", hours: "Mon to Sun 10:00 to 17:30", phone: "01225 496 031", distance: "12 mi", directionsHref: "#" },
    { id: "cheltenham", name: "The Promenade", street: "41 Montpellier Walk", city: "Cheltenham", hours: "Mon to Sat 9:00 to 17:30", phone: "01242 496 077", distance: "34 mi", directionsHref: "#" },
    { id: "exeter", name: "Cathedral Green", street: "6 South Street", city: "Exeter", hours: "Mon to Sat 9:00 to 17:30", phone: "01392 496 052", distance: "76 mi", directionsHref: "#" },
  ] as MapCardStore[],
  initialCount: 4,
  emptyTitle: "Choose a shop",
  emptyText: "Pick one from the list to see its opening hours and how to get there.",
  moreLabel: "Show more shops",
  lessLabel: "Show fewer shops",
  directionsLabel: "Get directions",
}

/** Calm street map drawn with tokens only. `pin` places the marker (percent of the box). */
function CalmMap({ pin }: { pin?: { x: number; y: number } }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-muted" aria-hidden="true">
      <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full fill-none">
        <path d="M0 190 C70 170 120 215 190 200 S330 150 400 170 L400 240 L0 240 Z" className="fill-chart-1/15 stroke-none" />
        <rect x="236" y="26" width="104" height="62" rx="14" className="fill-chart-2/15 stroke-none" />
        <g className="stroke-background" strokeWidth="9" strokeLinecap="round">
          <path d="M-10 70 L410 110" />
          <path d="M130 -10 L170 250" />
          <path d="M300 -10 L262 250" />
        </g>
        <g className="stroke-border" strokeWidth="5" strokeLinecap="round">
          <path d="M-10 70 L410 110" />
          <path d="M130 -10 L170 250" />
          <path d="M300 -10 L262 250" />
        </g>
        <g className="stroke-border" strokeWidth="2.5" strokeLinecap="round">
          <path d="M-10 150 L130 140" />
          <path d="M170 160 L410 190" />
          <path d="M210 -10 L218 100" />
          <path d="M50 -10 L62 80" />
        </g>
      </svg>
      {pin && (
        <span className="absolute -translate-x-1/2 -translate-y-full text-foreground" style={{ left: `${pin.x}%`, top: `${pin.y}%` }}>
          <MapPin className="size-9 fill-background stroke-[1.75]" />
        </span>
      )}
    </div>
  )
}

export function MapCardStoreList(props: MapCardStoreListProps) {
  const c = { ...mapCardStoreListDefaults, ...props }
  const [selectedId, setSelectedId] = React.useState<string | undefined>(props.defaultSelectedId)
  const [expanded, setExpanded] = React.useState(false)
  const shown = expanded ? c.stores : c.stores.slice(0, c.initialCount)
  const selected = c.stores.find((s) => s.id === selectedId)
  const hidden = c.stores.length - c.initialCount

  return (
    <section aria-label={c.heading} className={cn("grid w-full overflow-hidden rounded-xl border bg-card text-card-foreground sm:grid-cols-[18.75rem_1fr]", props.className)}>
      <div className="flex flex-col border-b sm:border-r sm:border-b-0">
        <h3 className="px-4 pt-4 pb-2 text-sm font-medium">{c.heading}</h3>
        <ul className="flex flex-col">
          {shown.map((s) => {
            const active = s.id === selectedId
            return (
              <li key={s.id} className="border-t">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => { setSelectedId(s.id); c.onSelect?.(s) }}
                  className={cn(
                    "flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left text-sm outline-none transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50",
                    active && "bg-muted"
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{s.name}</span>
                    <span className="block truncate text-muted-foreground">{s.street}, {s.city}</span>
                  </span>
                  <ChevronRight aria-hidden="true" className={cn("size-4 shrink-0 text-muted-foreground", active && "text-foreground")} />
                </button>
              </li>
            )
          })}
        </ul>
        {hidden > 0 && (
          <div className="border-t px-1.5 py-2">
            <Button type="button" variant="link" size="lg" aria-expanded={expanded} onClick={() => setExpanded((e) => !e)}>
              {expanded ? c.lessLabel : c.moreLabel}
            </Button>
          </div>
        )}
      </div>

      <div className="relative min-h-72 sm:min-h-0">
        {selected ? (
          <>
            <div className="relative h-36 border-b">
              <CalmMap pin={{ x: 52, y: 62 }} />
            </div>
            <div className="flex flex-col gap-3 p-5" aria-live="polite">
              <div>
                <h4 className="text-lg font-semibold tracking-tight">{selected.name}</h4>
                <p className="text-sm text-muted-foreground">{selected.street}, {selected.city}{selected.distance ? ` · ${selected.distance} away` : ""}</p>
              </div>
              <p className="flex items-start gap-2 text-sm"><Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />{selected.hours}</p>
              {selected.phone && (
                <p className="flex items-center gap-2 text-sm"><Phone aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" /><a href={`tel:${selected.phone.replace(/\s/g, "")}`} className="underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">{selected.phone}</a></p>
              )}
              <div>
                <a href={selected.directionsHref ?? "#"} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-2.5 text-sm font-medium text-primary-foreground outline-none transition-colors hover:bg-primary/80 focus-visible:ring-3 focus-visible:ring-ring/50">
                  <Navigation aria-hidden="true" className="size-4" />{c.directionsLabel}
                </a>
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center" aria-live="polite">
            <div className="relative size-24 overflow-hidden rounded-2xl border">
              <CalmMap pin={{ x: 50, y: 66 }} />
            </div>
            <div className="max-w-64">
              <p className="font-medium">{c.emptyTitle}</p>
              <p className="text-sm text-muted-foreground">{c.emptyText}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

