import { ArrowDownRight, ArrowUpRight, Download, Minus } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export type LinkRef = { label: string; href: string }
export type Change = { direction: "up" | "down" | "same"; label: string }
export type TariffRow = {
  /** The cost item, bold in the first column. */
  item: string
  /** What the price is counted in: "per GJ", "per year". */
  unit: string
  price: string
  change: Change
  /** What the money pays for. */
  note: string
}
export type TariffGroup = { label: string; rows: TariffRow[] }

export type DataTableProps = {
  kicker: string
  title: string
  body: string
  effective: string
  download: LinkRef
  /** Column headings, in order: item, tariff, change, explanation. */
  columns: [string, string, string, string]
  groups: TariffGroup[]
  example: { label: string; value: string; note: string }
  caption: string
  footnote: string
}

export const dataTableDefaults: DataTableProps = {
  kicker: "Tariffs 2027",
  title: "What district heat costs from 1 January",
  body: "Vlietwarmte heats 41,200 homes in Leiden and Leiderdorp. These are the standard prices for a home connection, including 21% VAT. Your annual statement shows which ones apply to you.",
  effective: "Valid 1 Jan to 31 Dec 2027",
  download: { label: "Tariff sheet (PDF, 180 KB)", href: "/tariffs/vlietwarmte-2027.pdf" },
  columns: ["Cost item", "Tariff 2027", "Since 2026", "What it pays for"],
  groups: [
    {
      label: "What you use",
      rows: [
        { item: "Heat", unit: "per GJ", price: "€38.72", change: { direction: "down", label: "€2.25 lower" }, note: "Only the heat you use, read from your heat meter." },
        { item: "Hot tap water", unit: "per m³", price: "€9.84", change: { direction: "up", label: "€0.31 higher" }, note: "Water heated centrally in flats with a shared system." },
        { item: "Cooling", unit: "per GJ", price: "€21.10", change: { direction: "same", label: "No change" }, note: "Summer cooling through the same pipes, new-build only." },
      ],
    },
    {
      label: "Fixed charges",
      rows: [
        { item: "Standing charge", unit: "per year", price: "€514.20", change: { direction: "up", label: "€18.40 higher" }, note: "Upkeep of the network and the pipe to your front wall." },
        { item: "Heat meter", unit: "per year", price: "€29.88", change: { direction: "same", label: "No change" }, note: "Rent, remote reading and a new meter every ten years." },
        { item: "Delivery set", unit: "per year", price: "€152.40", change: { direction: "up", label: "€4.10 higher" }, note: "The heat exchanger in your home, servicing and repairs included." },
        { item: "Billing", unit: "per year", price: "€24.00", change: { direction: "down", label: "€6.00 lower" }, note: "Monthly instalments, annual statement and the online account." },
      ],
    },
    {
      label: "One-off costs",
      rows: [
        { item: "New connection", unit: "existing home", price: "€1,250.00", change: { direction: "same", label: "No change" }, note: "Pipe from the street, delivery set and first start-up." },
        { item: "Moving the delivery set", unit: "same room", price: "€395.00", change: { direction: "up", label: "€15.00 higher" }, note: "A fitter moves the set up to two metres, half a day's work." },
        { item: "Ending a connection", unit: "on request", price: "€0.00", change: { direction: "same", label: "No change" }, note: "We close and seal the pipe; removing it is free too." },
      ],
    },
  ],
  example: { label: "A typical terraced house, 30 GJ a year", value: "€1,882.08 a year", note: "€156.84 a month" },
  caption: "Vlietwarmte standard tariffs for a home connection in 2027, including VAT",
  footnote: "Prices stay below the maximum the national regulator sets for 2027. In some new-build projects your housing association pays part of the standing charge; your contract says so.",
}

const changeIcon = { up: ArrowUpRight, down: ArrowDownRight, same: Minus }

export function DataTable(props: Partial<DataTableProps>) {
  const c = { ...dataTableDefaults, ...props }

  return (
    <section aria-labelledby="data-table-title" className="bg-background py-20 text-foreground lg:py-28">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-10">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
          <div>
            <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
            <h2
              id="data-table-title"
              className="mt-4 max-w-[18ch] text-[34px] leading-[1.08] font-semibold tracking-[-0.018em] sm:text-[44px] sm:leading-[1.04] sm:tracking-[-0.024em] lg:text-[52px]"
            >
              {c.title}
            </h2>
            <p className="mt-5 max-w-[58ch] text-[17px] leading-[1.5] text-muted-foreground">{c.body}</p>
          </div>
          <div className="flex flex-col items-start gap-3 lg:items-end lg:pb-1">
            <p className="text-[14px] text-muted-foreground">{c.effective}</p>
            <a href={c.download.href} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 gap-2 rounded-lg px-4 text-[15px]")}>
              <Download className="size-4" aria-hidden />
              {c.download.label}
            </a>
          </div>
        </div>

        <div
          role="region"
          aria-labelledby="data-table-title"
          tabIndex={0}
          className="mt-12 hidden overflow-x-auto rounded-2xl border border-border bg-muted/40 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:block lg:mt-14"
        >
          <Table className="min-w-[860px] text-[15px]">
            <TableCaption className="sr-only">{c.caption}</TableCaption>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="h-14 w-[26%] pl-6 text-[14px] font-semibold text-foreground lg:pl-8">{c.columns[0]}</TableHead>
                <TableHead className="w-[17%] text-[14px] font-semibold text-foreground">{c.columns[1]}</TableHead>
                <TableHead className="w-[17%] text-[14px] font-semibold text-foreground">{c.columns[2]}</TableHead>
                <TableHead className="pr-6 text-[14px] font-semibold text-foreground lg:pr-8">{c.columns[3]}</TableHead>
              </TableRow>
            </TableHeader>
            {c.groups.map((g) => (
              <TableBody key={g.label} className="bg-background [&_tr:last-child]:border-b [&_tr:last-child]:border-border">
                <TableRow className="border-border bg-muted/40 hover:bg-muted/40">
                  <TableHead scope="colgroup" colSpan={4} className="h-10 pl-6 text-[12px] font-medium tracking-[0.08em] text-muted-foreground uppercase lg:pl-8">
                    {g.label}
                  </TableHead>
                </TableRow>
                {g.rows.map((r) => {
                  const Icon = changeIcon[r.change.direction]
                  return (
                    <TableRow key={r.item} className="border-border hover:bg-muted/30">
                      <TableHead scope="row" className="h-auto py-5 pl-6 align-top whitespace-normal lg:pl-8">
                        <span className="block text-[16px] leading-[1.25] font-semibold text-foreground">{r.item}</span>
                        <span className="mt-1 block text-[14px] font-normal text-muted-foreground">{r.unit}</span>
                      </TableHead>
                      <TableCell className="py-5 align-top text-[17px] font-semibold tabular-nums">{r.price}</TableCell>
                      <TableCell className="py-5 align-top">
                        <span className="inline-flex items-center gap-1.5 text-[14px] text-muted-foreground">
                          <Icon className="size-4 shrink-0 text-foreground" aria-hidden />
                          {r.change.label}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-[42ch] py-5 pr-6 align-top text-[15px] leading-[1.5] whitespace-normal text-muted-foreground lg:pr-8">
                        {r.note}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            ))}
            <TableFooter className="border-t-0 bg-transparent">
              <TableRow className="hover:bg-transparent">
                <TableHead scope="row" className="h-auto py-6 pl-6 text-[15px] font-medium whitespace-normal text-muted-foreground lg:pl-8">
                  Example
                </TableHead>
                <TableCell colSpan={3} className="py-6 pr-6 whitespace-normal lg:pr-8">
                  <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className="text-[15px] text-muted-foreground">{c.example.label}</span>
                    <span className="text-[22px] leading-[1.15] font-semibold tracking-[-0.01em] tabular-nums">{c.example.value}</span>
                    <span className="text-[15px] text-muted-foreground tabular-nums">{c.example.note}</span>
                  </span>
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
        <div className="mt-10 flex flex-col gap-8 md:hidden">
          {c.groups.map((g) => (
            <div key={g.label}>
              <h3 className="text-[12px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{g.label}</h3>
              <ul className="mt-3 overflow-hidden rounded-2xl border border-border">
                {g.rows.map((r) => {
                  const Icon = changeIcon[r.change.direction]
                  return (
                    <li key={r.item} className="border-b border-border bg-background px-5 py-4 last:border-b-0">
                      <div className="flex items-start justify-between gap-4">
                        <p>
                          <span className="block text-[16px] leading-[1.25] font-semibold">{r.item}</span>
                          <span className="mt-0.5 block text-[14px] text-muted-foreground">{r.unit}</span>
                        </p>
                        <p className="text-[17px] font-semibold tabular-nums">{r.price}</p>
                      </div>
                      <p className="mt-2 flex items-center gap-1.5 text-[14px] text-muted-foreground">
                        <Icon className="size-4 shrink-0 text-foreground" aria-hidden />
                        {r.change.label}
                      </p>
                      <p className="mt-1 text-[15px] leading-[1.5] text-muted-foreground">{r.note}</p>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
          <div className="rounded-2xl bg-muted/60 px-5 py-5">
            <p className="text-[14px] text-muted-foreground">{c.example.label}</p>
            <p className="mt-2 text-[24px] leading-[1.15] font-semibold tracking-[-0.01em] tabular-nums">{c.example.value}</p>
            <p className="mt-1 text-[14px] text-muted-foreground tabular-nums">{c.example.note}</p>
          </div>
        </div>
        <p className="mt-5 max-w-[78ch] text-[14px] leading-[1.5] text-muted-foreground">{c.footnote}</p>
      </div>
    </section>
  )
}
