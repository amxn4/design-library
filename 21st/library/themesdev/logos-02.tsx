import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type ImageRef = { src: string; alt: string; width: number; height: number }
export type LinkRef = { label: string; href: string }
/** A client on the wall; `panel` marks the ones that appointed the firm to their legal panel (shown filled). */
export type Client = { logo: ImageRef; panel?: boolean }
export type Count = { label: string; value: string }

export type LogosAshgroveKerrProps = {
  kicker: string
  title: string
  body: string
  /** The client count per sector, beside the wall. */
  counts: Count[]
  panelNote: string
  link: LinkRef
  /** Twenty-four fill the 4 × 6 wall at 1440. */
  clients: Client[]
}

const logo = (file: string, name: string, width: number, height: number): ImageRef => ({
  src: `https://www.themes.dev/r/ui/media/logos/ashgrove-kerr/logos/${file}.svg`,
  alt: name,
  width,
  height,
})

export const logosAshgroveKerrDefaults: LogosAshgroveKerrProps = {
  kicker: "Who we act for",
  title: "Counsel to 140 public bodies",
  body: "Since 1998 Ashgrove Kerr has advised councils, housing associations, colleges and charities across the North West on procurement, property and employment law.",
  counts: [
    { label: "Housing associations", value: "44" },
    { label: "Councils and combined authorities", value: "31" },
    { label: "Health and care trusts", value: "27" },
    { label: "Charities and foundations", value: "20" },
    { label: "Universities and colleges", value: "18" },
  ],
  panelNote: "On their appointed legal panel",
  link: { label: "Read our public sector work", href: "#public-sector" },
  clients: [
    { logo: logo("pennine", "Pennine Council", 250, 26), panel: true },
    { logo: logo("irwell", "Irwell Homes", 231, 33) },
    { logo: logo("northgate", "Northgate", 197, 26) },
    { logo: logo("marshfield", "Marshfield", 184, 32) },
    { logo: logo("moorside", "Moorside", 182, 33) },
    { logo: logo("calder", "Calder", 131, 27) },
    { logo: logo("brindle", "Brindle Arts", 188, 25) },
    { logo: logo("ribble", "Ribble Water", 240, 32), panel: true },
    { logo: logo("holcombe", "Holcombe College", 193, 33) },
    { logo: logo("fellside", "Fellside Care", 244, 34) },
    { logo: logo("ardwick", "Ardwick CU", 261, 32) },
    { logo: logo("wharfside", "Wharfside Port", 236, 26) },
    { logo: logo("kersal", "Kersal", 128, 24) },
    { logo: logo("thornley", "Thornley Hospice", 250, 32) },
    { logo: logo("bowland", "Bowland Rail", 225, 32), panel: true },
    { logo: logo("etherow", "Etherow Energy", 247, 32) },
    { logo: logo("greyfriars", "Greyfriars", 207, 26) },
    { logo: logo("ladybarn", "Ladybarn", 175, 35) },
    { logo: logo("dovestone", "Dovestone", 185, 25) },
    { logo: logo("haughton", "Haughton", 186, 37) },
    { logo: logo("cheetwood", "Cheetwood", 228, 34) },
    { logo: logo("pomona", "Pomona Labs", 237, 35) },
    { logo: logo("weaver", "Weaver Freight", 261, 34), panel: true },
    { logo: logo("rookwood", "Rookwood", 155, 27) },
  ],
}

/** Equal optical weight: wide wordmarks get less height, compact marks more. */
function logoHeight(l: ImageRef, area = 3400) {
  return Math.round(Math.min(30, Math.max(18, Math.sqrt(area / (l.width / l.height)))))
}

export function LogosAshgroveKerr(props: LogosAshgroveKerrProps | Partial<Record<keyof LogosAshgroveKerrProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as LogosAshgroveKerrProps) : logosAshgroveKerrDefaults)

  return (
    <section aria-labelledby="ashgrove-kerr-title" className="bg-background py-20">
      <div className="mx-auto grid max-w-[1280px] gap-14 px-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-16 lg:px-10">
        <div className="flex flex-col">
          <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
          <h2
            id="ashgrove-kerr-title"
            className="mt-4 text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[48px] lg:leading-[1.04] lg:tracking-[-0.024em]"
          >
            {c.title}
          </h2>
          <p className="mt-5 text-lg leading-[1.5] text-muted-foreground">{c.body}</p>

          <dl className="mt-10 border-t border-border">
            {c.counts.map((n) => (
              <div key={n.label} className="flex items-baseline justify-between gap-6 border-b border-border py-3.5">
                <dt className="text-base leading-[1.25]">{n.label}</dt>
                <dd className="text-[22px] leading-[0.9] font-semibold tracking-[-0.02em] tabular-nums">{n.value}</dd>
              </div>
            ))}
          </dl>

          <p className="mt-6 flex items-center gap-3 text-[15px] leading-[1.25] text-muted-foreground">
            <span className="size-4 shrink-0 rounded-[4px] bg-foreground" aria-hidden />
            {c.panelNote}
          </p>

          <a
            href={c.link.href}
            className={cn(buttonVariants({ variant: "outline", size: "lg" }), "mt-10 h-11 self-start px-5 text-[15px]")}
          >
            {c.link.label}
            <ArrowRight data-icon="inline-end" aria-hidden />
          </a>
        </div>

        <ul className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-3xl border border-border bg-border sm:grid-cols-3 lg:grid-cols-4">
          {c.clients.map(({ logo: l, panel }) => (
            <li
              key={l.src}
              className={cn(
                "flex h-20 items-center justify-center px-4 sm:h-[104px] sm:px-5",
                panel ? "bg-foreground" : "bg-background"
              )}
            >
              <img
                src={l.src}
                alt={panel ? `${l.alt}, ${c.panelNote.toLowerCase()}` : l.alt}
                width={l.width}
                height={l.height}
                style={{ height: logoHeight(l) }}
                className={cn(
                  "w-auto max-w-full object-contain",
                  panel ? "invert dark:invert-0" : "opacity-70 dark:invert"
                )}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
