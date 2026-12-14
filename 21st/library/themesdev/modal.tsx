"use client"

import { useState } from "react"
import { Check, Film } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"

export type LinkRef = { label: string; href: string }
export type PlanGroup = { name: string; items: string[] }

export type ModalProps = {
  /** The button that opens the dialog. */
  trigger: string
  badge: string
  title: string
  description: string
  groups: PlanGroup[]
  price: { amount: string; period: string; note: string }
  confirm: LinkRef
  cancel: string
  /** Open on first render (used by the preview). */
  defaultOpen?: boolean
}

export const modalDefaults: ModalProps = {
  trigger: "Compare what's included",
  badge: "Bundle",
  title: "Everything in Avondfilm + Docs",
  description: "Two catalogues on one account. You keep your watchlist and your profiles.",
  groups: [
    { name: "Avondfilm Premium", items: ["1,900 arthouse and world cinema films", "Watch on 4 screens at once", "4K and Dolby Atmos where the film has it"] },
    { name: "Docs", items: ["620 documentaries, 40 new each month", "Download up to 50 titles to watch offline", "Festival premieres from IDFA and Hot Docs"] },
  ],
  price: { amount: "€11.99", period: "a month", note: "€4.48 less than both on their own. Cancel monthly." },
  confirm: { label: "Choose the bundle", href: "/subscribe?plan=bundle" },
  cancel: "Not now",
}

export function Modal(props: Partial<ModalProps>) {
  const c = { ...modalDefaults, ...props }
  const [open, setOpen] = useState(!!c.defaultOpen)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)} className="h-11 rounded-lg px-5 text-[15px]">
        {c.trigger}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-0 p-0 sm:max-w-[480px]">
          <DialogHeader className="gap-0 px-6 pt-7 pr-14 sm:px-8 sm:pt-8">
            <Badge variant="secondary" className="mb-4 h-6 gap-1.5 px-2.5 text-[12px]">
              <Film aria-hidden />
              {c.badge}
            </Badge>
            <DialogTitle className="text-[24px] leading-[1.15] font-semibold tracking-[-0.01em]">{c.title}</DialogTitle>
            <DialogDescription className="mt-2 text-[15px] leading-[1.5]">{c.description}</DialogDescription>
          </DialogHeader>

          <div className="mt-6 grid gap-6 px-6 sm:px-8">
            {c.groups.map((g) => (
              <div key={g.name}>
                <p className="text-[15px] leading-[1.25] font-semibold">{g.name}</p>
                <ul className="mt-3 grid gap-2.5">
                  {g.items.map((it) => (
                    <li key={it} className="flex gap-2.5 text-[15px] leading-[1.4] text-muted-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-7 border-t border-border bg-muted/50 px-6 py-6 sm:px-8">
            <p className="flex items-baseline gap-1.5">
              <span className="text-[28px] leading-[0.9] font-semibold tracking-[-0.035em] tabular-nums">{c.price.amount}</span>
              <span className="text-[15px] text-muted-foreground">{c.price.period}</span>
            </p>
            <p className="mt-2 text-[13px] leading-[1.5] text-muted-foreground">{c.price.note}</p>
            <div className="mt-5 grid gap-2">
              <a href={c.confirm.href} className={cn(buttonVariants(), "h-12 w-full rounded-lg text-[15px]")}>
                {c.confirm.label}
              </a>
              <Button variant="ghost" onClick={() => setOpen(false)} className="h-11 w-full rounded-lg text-[15px]">
                {c.cancel}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
