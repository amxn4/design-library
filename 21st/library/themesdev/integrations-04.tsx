import { ArrowRight } from "lucide-react"

import { Badge } from "@/components/ui/badge"

export type ImageRef = { src: string; alt: string; width: number; height: number }
export type LinkRef = { label: string; href: string }
export type App = { name: string; category: string; icon: ImageRef }

export type IntegrationsWielpostProps = {
  kicker: string
  title: string
  body: string
  link: LinkRef
  /** stat model: value, label. */
  stats: { value: string; label: string }[]
  /** Up to twelve tiles on the diagonal; the thirteenth place shows `more`. */
  apps: App[]
  more: { value: string; label: string }
  /** The one link shown as live, pinned under the scatter. */
  live: { app: App; status: string; detail: string }
}

const app = (name: string, category: string, file: string): App => ({
  name,
  category,
  icon: { src: `https://www.themes.dev/r/ui/media/integrations/wielpost/logos/${file}.svg`, alt: "", width: 64, height: 64 },
})

export const integrationsWielpostDefaults: IntegrationsWielpostProps = {
  kicker: "Wielpost for fleets",
  title: "Every fleet tool, one logbook",
  body: "Fuel cards, tolls, tyres, charging and claims report into the same vehicle record, so a van's full cost is on one screen.",
  link: { label: "Browse all integrations", href: "#integrations" },
  stats: [
    { value: "48", label: "integrations, none at extra cost" },
    { value: "2 min", label: "from a fuel receipt to the van's record" },
    { value: "6,200", label: "vans and trucks synced each night" },
  ],
  apps: [
    app("Pumpline", "Fuel cards", "pumpline"),
    app("Tollway", "Road tolls", "tollway"),
    app("Tyrebase", "Tyre service", "tyrebase"),
    app("Chargegrid", "EV charging", "chargegrid"),
    app("Mapstack", "Routing", "mapstack"),
    app("Ledgerfox", "Accounting", "ledgerfox"),
    app("Claimwise", "Damage claims", "claimwise"),
    app("Telemo", "Telematics", "telemo"),
    app("Shiftboard", "Driver rota", "shiftboard"),
    app("Docklet", "Documents", "docklet"),
    app("Signbook", "E-signatures", "signbook"),
    app("Servicebay", "Workshops", "servicebay"),
  ],
  more: { value: "+36", label: "more" },
  live: {
    app: app("Pumpline", "Fuel cards", "pumpline"),
    status: "Synced 2 min ago",
    detail: "412 fuel receipts matched to 58 vans this week",
  },
}

/** Cells on a 6×5 board, chequered, so the tiles step down a diagonal. */
const CELLS: [number, number][] = [
  [0, 2], [0, 4],
  [1, 1], [1, 3], [1, 5],
  [2, 0], [2, 2], [2, 4],
  [3, 1], [3, 3], [3, 5],
  [4, 2], [4, 4],
]

export function IntegrationsWielpost(props: IntegrationsWielpostProps | Partial<Record<keyof IntegrationsWielpostProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as IntegrationsWielpostProps) : integrationsWielpostDefaults)
  const tiles = c.apps.slice(0, CELLS.length - 1)
  const moreCell = CELLS[tiles.length]
  return (
    <section aria-labelledby="integrations-wielpost-title" className="bg-muted/40 py-24 lg:py-32">
      <div className="mx-auto grid max-w-[1280px] items-center gap-16 px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-5">
          <p className="text-[13px] font-medium uppercase tracking-[0.08em] text-muted-foreground">{c.kicker}</p>
          <h2
            id="integrations-wielpost-title"
            className="mt-5 max-w-[9ch] text-5xl font-extrabold leading-none tracking-[-0.03em] text-foreground lg:text-[72px]"
          >
            {c.title}
          </h2>
          <p className="mt-7 max-w-[44ch] text-[18px] leading-[1.5] text-muted-foreground">{c.body}</p>
          <a
            href={c.link.href}
            className="mt-7 inline-flex items-center gap-2 rounded-sm text-[16px] font-semibold text-foreground underline-offset-4 hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {c.link.label}
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
          <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-border pt-8">
            {c.stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-[32px] font-bold tabular-nums leading-[0.9] tracking-[-0.035em] text-foreground">{s.value}</dd>
                <dd className="mt-3 text-[14px] leading-[1.25] text-muted-foreground">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7">
          <ul aria-label="Apps that connect to Wielpost" className="mx-auto grid max-w-[660px] grid-cols-6 grid-rows-5 gap-1.5 sm:gap-3">
            {tiles.map((a, i) => (
              <li
                key={a.name}
                style={{ gridRow: CELLS[i][0] + 1, gridColumn: CELLS[i][1] + 1 }}
                className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl bg-card p-1 text-center shadow-sm ring-1 ring-border/70 sm:rounded-2xl"
              >
                <img src={a.icon.src} alt={a.icon.alt} width={a.icon.width} height={a.icon.height} className="size-[46%] rounded-[22%]" />
                <span className="hidden text-[13px] font-medium leading-[1.25] text-foreground sm:block">{a.name}</span>
                <span className="sr-only">, {a.category}</span>
              </li>
            ))}
            {moreCell && (
              <li
                style={{ gridRow: moreCell[0] + 1, gridColumn: moreCell[1] + 1 }}
                className="flex aspect-square flex-col items-center justify-center rounded-xl bg-primary text-primary-foreground sm:rounded-2xl"
              >
                <span className="text-[20px] font-bold tabular-nums leading-[0.9] tracking-[-0.035em] sm:text-[28px]">{c.more.value}</span>
                <span className="mt-1.5 text-[12px] leading-[1.25] opacity-80 sm:text-[13px]">{c.more.label}</span>
              </li>
            )}
          </ul>

          <div className="mx-auto mt-6 flex max-w-[660px] items-center gap-4 rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6">
            <img src={c.live.app.icon.src} alt="" width={64} height={64} className="size-12 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h3 className="text-[20px] font-semibold leading-[1.25] text-foreground">{c.live.app.name}</h3>
                <Badge variant="secondary" className="gap-1.5">
                  <span className="size-1.5 rounded-full bg-foreground" aria-hidden="true" />
                  {c.live.status}
                </Badge>
              </div>
              <p className="mt-1 text-[15px] leading-[1.4] text-muted-foreground">{c.live.detail}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
