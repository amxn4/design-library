"use client"

// One modal for a whole list: click an expense to see its receipt large, step through the others with
// Previous and Next (or the arrow keys) without closing, and approve as you go. The open state and the index
// are both in React; when it closes, focus goes back to the row that opened it.
import * as React from "react"
import { Check, ChevronLeft, ChevronRight, Receipt } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

const RECEIPTS = [
  { id: "r1", merchant: "Fernhill Café", date: "Nov 28, 2026", by: "Leo Park", lines: [["Flat white × 3", "13.50"], ["Almond croissant × 2", "8.40"]], total: "21.90" },
  { id: "r2", merchant: "Northline Taxi", date: "Nov 27, 2026", by: "Maya Chen", lines: [["Airport to office", "46.00"], ["Tip", "6.00"]], total: "52.00" },
  { id: "r3", merchant: "Paper & Ink Supply", date: "Nov 25, 2026", by: "Ana Duarte", lines: [["A3 sketchbooks × 4", "36.00"], ["Fineliner set", "18.50"], ["Sales tax", "4.36"]], total: "58.86" },
  { id: "r4", merchant: "Harbor Hotel", date: "Nov 21, 2026", by: "Jonah Kim", lines: [["1 night, standard room", "189.00"], ["City tax", "5.00"]], total: "194.00" },
]

export default function DialogReceiptPreviewExample() {
  const [open, setOpen] = React.useState(false)
  const [index, setIndex] = React.useState(0)
  const [approved, setApproved] = React.useState<string[]>([])
  const r = RECEIPTS[index]
  const last = RECEIPTS.length - 1

  function step(by: number) {
    setIndex((i) => Math.min(last, Math.max(0, i + by)))
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Expenses to review</CardTitle>
        <CardDescription>
          {approved.length} of {RECEIPTS.length} approved this week.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="-mx-2 grid">
          {RECEIPTS.map((x, i) => (
            <li key={x.id}>
              <button
                type="button"
                onClick={() => {
                  setIndex(i)
                  setOpen(true)
                }}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <Receipt className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{x.merchant}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {x.by}, {x.date}
                  </span>
                </span>
                {approved.includes(x.id) ? <Badge variant="secondary">Approved</Badge> : null}
                <span className="tabular-nums">${x.total}</span>
              </button>
            </li>
          ))}
        </ul>
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1)
            if (e.key === "ArrowLeft") step(-1)
          }}
        >
          <DialogHeader>
            <DialogTitle>{r.merchant}</DialogTitle>
            <DialogDescription>
              Receipt {index + 1} of {RECEIPTS.length}, submitted by {r.by}.
            </DialogDescription>
          </DialogHeader>
          <div className="mx-auto grid w-full max-w-64 gap-3 rounded-md border border-dashed bg-muted/40 p-4 font-mono text-xs">
            <div className="text-center">
              <p className="font-medium">{r.merchant}</p>
              <p className="text-muted-foreground">{r.date}</p>
            </div>
            <dl className="grid gap-1">
              {r.lines.map(([item, price]) => (
                <div key={item} className="flex justify-between gap-3">
                  <dt>{item}</dt>
                  <dd className="tabular-nums">{price}</dd>
                </div>
              ))}
            </dl>
            <div className="flex justify-between border-t border-dashed pt-2 font-medium">
              <span>Total</span>
              <span className="tabular-nums">${r.total}</span>
            </div>
          </div>
          <DialogFooter className="flex-row items-center justify-between sm:justify-between">
            <div className="flex gap-1">
              <Button variant="outline" size="icon" aria-label="Previous receipt" focusableWhenDisabled className="data-disabled:opacity-50" disabled={index === 0} onClick={() => step(-1)}>
                <ChevronLeft />
              </Button>
              <Button variant="outline" size="icon" aria-label="Next receipt" focusableWhenDisabled className="data-disabled:opacity-50" disabled={index === last} onClick={() => step(1)}>
                <ChevronRight />
              </Button>
            </div>
            <Button
              variant={approved.includes(r.id) ? "secondary" : "default"}
              onClick={() => {
                setApproved((a) => (a.includes(r.id) ? a.filter((x) => x !== r.id) : [...a, r.id]))
                if (!approved.includes(r.id) && index < last) step(1)
              }}
            >
              {approved.includes(r.id) ? <Check data-icon="inline-start" /> : null}
              {approved.includes(r.id) ? "Approved" : "Approve"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
