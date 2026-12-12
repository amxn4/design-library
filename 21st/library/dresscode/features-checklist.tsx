// Features, checklist: a heading and six points, each a check, a short title and one line, on one side;
// on the other, the client portal the points add up to, on a soft accent panel with the receipt the
// client just got resting on its corner. The picture is drawn in markup so it wears the theme; it is
// hidden from screen readers and the list says what it shows. On phones the picture follows the list.
import { Check, Download, Receipt } from "lucide-react"

import { cn } from "@/lib/utils"

const POINTS = [
  { title: "Invoices in your brand", body: "Your logo, colors and terms on every page." },
  { title: "Tax worked out", body: "VAT, GST or sales tax, set once per client." },
  { title: "Deposits up front", body: "Take half now and the rest on delivery." },
  { title: "Late fees, politely", body: "Optional, and only after a reminder went out." },
  { title: "Receipts sent for you", body: "The client gets one the moment they pay." },
  { title: "A portal for every client", body: "Every invoice in one place, no account needed." },
]

const ROWS = [
  { id: "INV-1043", what: "Brand identity, phase 2", amount: "$4,200.00", status: "Part paid" },
  { id: "INV-1040", what: "Website retainer, October", amount: "$1,200.00", status: "Paid" },
  { id: "INV-1036", what: "Workshop and notes", amount: "$950.00", status: "Paid" },
] as const

function Portal() {
  return (
    <div aria-hidden="true" className="relative rounded-[var(--dc-radius-card)] bg-[color:color-mix(in_oklab,var(--dc-accent)_8%,var(--background))] p-4 text-[13px] sm:p-10">
      <div className="dc-card overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-border p-4 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-[var(--radius)] bg-primary text-[12px] font-bold text-primary-foreground">AS</span>
            <div className="min-w-0">
              <p className="truncate font-semibold">Ada Studio</p>
              <p className="truncate text-muted-foreground">Invoices for Fernwood Studio</p>
            </div>
          </div>
          <span className="dc-pill dc-pill-line hidden sm:inline-flex">3 invoices</span>
        </div>
        <div className="p-4 sm:p-5">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-muted-foreground">INV-1043, due Dec 8</p>
              <p className="dc-num mt-1 text-[24px] font-semibold tracking-tight">$2,940.00 left</p>
            </div>
            <span className="dc-pill dc-pill-hl">Deposit paid</span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-[30%] rounded-full bg-[color:var(--dc-accent)]" />
          </div>
          <p className="mt-2 flex justify-between text-[12px] text-muted-foreground">
            <span className="dc-num">$1,260.00 paid</span>
            <span className="dc-num">of $4,200.00</span>
          </p>
          <span className="mt-4 flex h-9 items-center justify-center rounded-[var(--radius)] bg-primary font-semibold text-primary-foreground">Pay the rest</span>
        </div>
        <ul className="border-t border-border">
          {ROWS.map((r) => (
            <li key={r.id} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0 sm:px-5">
              <span className="dc-num hidden text-muted-foreground sm:inline">{r.id}</span>
              <span className="min-w-0 flex-1 truncate">{r.what}</span>
              <span className={cn("dc-pill", r.status === "Paid" ? "dc-pill-muted" : "dc-pill-line")}>{r.status}</span>
              <Download className="size-4 shrink-0 text-muted-foreground" />
            </li>
          ))}
        </ul>
      </div>
      <div className="dc-card mt-3 flex items-center gap-3 p-3.5 sm:absolute sm:right-4 sm:-bottom-7 sm:mt-0 sm:w-[270px]">
        <span className="dc-icon size-8 shrink-0">
          <Receipt className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="font-semibold">Receipt sent</p>
          <p className="truncate text-muted-foreground">to maya@fernwood.studio</p>
        </div>
      </div>
    </div>
  )
}

export default function FeaturesChecklist() {
  return (
    <section aria-labelledby="features-checklist-title" className="py-16 sm:py-24">
      <div className="mx-auto grid grid-cols-1 w-full max-w-[1200px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
        <div>
          <p className="text-sm font-semibold text-[color:var(--dc-accent)]">For your clients</p>
          <h2 id="features-checklist-title" className="dc-h mt-3 max-w-[520px] text-[32px] leading-[1.1] sm:text-[42px]">
            Everything a client needs to pay you
          </h2>
          <p className="mt-4 max-w-[520px] text-[17px] leading-relaxed text-muted-foreground">
            A clear invoice, a way to pay that suits them and a receipt afterwards. Acme handles the details you would forget.
          </p>
          <ul className="mt-9 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
            {POINTS.map((p) => (
              <li key={p.title} className="flex gap-3">
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[color:var(--dc-highlight)] text-[color:var(--dc-highlight-fg)]">
                  <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-semibold">{p.title}</span>
                  <span className="mt-0.5 block text-[15px] leading-snug text-muted-foreground">{p.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <Portal />
      </div>
    </section>
  )
}
