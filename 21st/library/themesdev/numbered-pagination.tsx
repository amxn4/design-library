import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink } from "@/components/ui/pagination"

export type NumberedPaginationProps = {
  /** The page on screen now, from 1. */
  current: number
  /** Items in the whole list. */
  totalItems: number
  perPage: number
  /** What the items are called, plural: "news items". */
  noun: string
  /** The address of a page; {page} is replaced by its number. */
  href: string
  /** The form field that takes a page number (the form sends ?page=…). */
  jump: { label: string; action: string; button: string }
  /** The accessible name of the nav; give each pager on a page its own. */
  label: string
}

export const numberedPaginationDefaults: NumberedPaginationProps = {
  current: 4,
  totalItems: 214,
  perPage: 10,
  noun: "news items",
  href: "/news?page={page}",
  jump: { label: "Go to page", action: "/news", button: "Go" },
  label: "News pages",
}

type Slot = number | "gap"

/** First, last, the current page and one on each side; a gap where pages are skipped. */
function pages(current: number, total: number): Slot[] {
  const keep = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total))
  const sorted = [...keep].sort((a, b) => a - b)
  const out: Slot[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] === 2) out.push(p - 1)
    else if (i > 0 && p - sorted[i - 1] > 2) out.push("gap")
    out.push(p)
  })
  return out
}

const round = "size-11 rounded-full text-[15px] font-medium tabular-nums"

export function NumberedPagination(props: Partial<NumberedPaginationProps>) {
  const c = { ...numberedPaginationDefaults, ...props }
  const total = Math.max(1, Math.ceil(c.totalItems / c.perPage))
  const current = Math.min(Math.max(1, c.current), total)
  const url = (p: number) => c.href.replace("{page}", String(p))
  const from = (current - 1) * c.perPage + 1
  const to = Math.min(current * c.perPage, c.totalItems)
  const first = current === 1
  const last = current === total
  const fmt = (n: number) => n.toLocaleString("en-GB")

  return (
    <div className="flex flex-col items-center gap-6 text-foreground">
      <Pagination aria-label={c.label}>
        <PaginationContent className="gap-1.5 sm:gap-2">
          <PaginationItem className="mr-1 sm:mr-3">
            <PaginationLink
              href={first ? undefined : url(current - 1)}
              aria-label="Previous page"
              aria-disabled={first || undefined}
              className={cn(round, "border border-border", first && "pointer-events-none opacity-40")}
            >
              <ChevronLeft className="size-5" aria-hidden />
            </PaginationLink>
          </PaginationItem>
          {pages(current, total).map((p, i) =>
            p === "gap" ? (
              <PaginationItem key={`gap-${i}`}>
                <PaginationEllipsis className="size-11 text-muted-foreground" />
              </PaginationItem>
            ) : (
              <PaginationItem key={p} className={cn(Math.abs(p - current) === 1 && p !== 1 && p !== total && "hidden sm:list-item")}>
                <PaginationLink
                  href={url(p)}
                  isActive={p === current}
                  aria-label={`Page ${p}`}
                  className={cn(round, p === current && "border-foreground! bg-foreground! text-background! hover:bg-foreground/90!")}
                >
                  {p}
                </PaginationLink>
              </PaginationItem>
            )
          )}
          <PaginationItem className="ml-1 sm:ml-3">
            <PaginationLink
              href={last ? undefined : url(current + 1)}
              aria-label="Next page"
              aria-disabled={last || undefined}
              className={cn(round, "border border-border", last && "pointer-events-none opacity-40")}
            >
              <ChevronRight className="size-5" aria-hidden />
            </PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>

      <div className="flex flex-col items-center gap-4 text-[15px] text-muted-foreground sm:flex-row sm:gap-6">
        <p>
          Showing <span className="font-medium text-foreground tabular-nums">{from}–{to}</span> of{" "}
          <span className="tabular-nums">{fmt(c.totalItems)}</span> {c.noun}
        </p>
        <span className="hidden h-5 w-px bg-border sm:block" aria-hidden />
        <form action={c.jump.action} method="get" className="flex items-center gap-2">
          <Label htmlFor="numbered-pagination-jump" className="text-[15px] font-normal text-muted-foreground">
            {c.jump.label}
          </Label>
          <Input
            id="numbered-pagination-jump"
            name="page"
            type="number"
            inputMode="numeric"
            min={1}
            max={total}
            defaultValue={current}
            className="h-10 w-16 text-center text-[15px] tabular-nums"
          />
          <span className="tabular-nums">of {total}</span>
          <Button type="submit" variant="outline" className="h-10 px-4 text-[15px]">
            {c.jump.button}
          </Button>
        </form>
      </div>
    </div>
  )
}
