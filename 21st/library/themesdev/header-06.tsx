"use client"

import { useEffect, useId, useState } from "react"
import { CalendarDays, ChevronRight, Globe, Landmark, Menu, Phone, Search, UserRound, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

export type LinkRef = { label: string; href: string }
export type MenuLink = { label: string; href: string; description?: string; badge?: string }
export type MenuGroup = { label: string; links: MenuLink[] }

export type HeaderBasisfondsProps = {
  brand: { name: string; line: string; href: string }
  account: LinkRef
  phone: LinkRef
  language: LinkRef
  search: { label: string; placeholder: string; action: string }
  /** The first item in the drawer, set apart with an icon. */
  home: LinkRef
  /** The drawer's lists, top to bottom. */
  groups: MenuGroup[]
  /** The next payment shown at the foot of the drawer. */
  payment: { label: string; date: string; link: LinkRef }
}

export const headerBasisfondsDefaults: HeaderBasisfondsProps = {
  brand: { name: "Basisfonds", line: "National benefits fund", href: "#" },
  account: { label: "Log in to My Basisfonds", href: "#login" },
  phone: { label: "0800 227 4700", href: "tel:08002274700" },
  language: { label: "English", href: "#language" },
  search: { label: "Search Basisfonds", placeholder: "What are you looking for?", action: "/search" },
  home: { label: "My Basisfonds", href: "#my" },
  groups: [
    {
      label: "Benefits and allowances",
      links: [
        { label: "State pension", href: "#pension" },
        { label: "Child benefit", href: "#child" },
        { label: "Personal care budget", href: "#care-budget" },
        { label: "Survivor's benefit", href: "#survivor" },
        { label: "Orphan's benefit", href: "#orphan" },
        { label: "Pension top-up for low incomes", href: "#top-up" },
        { label: "Bridging benefit", href: "#bridging" },
        { label: "Energy allowance 2027", href: "#energy", badge: "New" },
        { label: "Long-term care contributions", href: "#long-term-care" },
      ],
    },
    {
      label: "Living or working abroad",
      links: [
        { label: "Working abroad for a Dutch employer", href: "#posted" },
        { label: "Voluntary insurance", href: "#voluntary" },
        { label: "Moving back to your country of birth", href: "#remigration" },
      ],
    },
  ],
  payment: {
    label: "Next payment: State pension",
    date: "Fri 21 November",
    link: { label: "All payment dates", href: "#payment-dates" },
  },
}

export function HeaderBasisfonds(props: HeaderBasisfondsProps | Partial<Record<keyof HeaderBasisfondsProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as HeaderBasisfondsProps) : headerBasisfondsDefaults)
  const [open, setOpen] = useState(false)
  const id = useId()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  const searchForm = (key: string, className?: string) => (
    <form action={c.search.action} role="search" className={cn("relative flex", className)}>
      <Label htmlFor={`${id}-${key}`} className="sr-only">
        {c.search.label}
      </Label>
      <Input
        id={`${id}-${key}`}
        name="q"
        placeholder={c.search.placeholder}
        className="h-11 rounded-r-none border-r-0 bg-background pl-4 text-[15px] md:text-[15px]"
      />
      <button
        type="submit"
        className="grid size-11 shrink-0 place-items-center rounded-r-md bg-primary text-primary-foreground outline-none hover:bg-primary/85 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Search className="size-[18px]" aria-hidden />
        <span className="sr-only">Search</span>
      </button>
    </form>
  )

  return (
    <header className="relative z-40 bg-background">
      {/* Row one: the fund's wordmark and the log-in */}
      <div className="mx-auto flex h-20 max-w-[1280px] items-center gap-6 px-6 lg:px-10">
        <a href={c.brand.href} className="flex items-center gap-3 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <span className="grid size-10 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Landmark className="size-5" aria-hidden />
          </span>
          <span className="leading-none">
            <span className="block text-[21px] font-semibold tracking-[-0.01em]">{c.brand.name}</span>
            <span className="mt-1 block text-[13px] text-muted-foreground">{c.brand.line}</span>
          </span>
        </a>
        <a
          href={c.phone.href}
          className="ml-auto hidden items-center gap-2 text-[14px] text-muted-foreground hover:text-foreground lg:flex"
        >
          <Phone className="size-4" aria-hidden />
          {c.phone.label}
        </a>
        <a
          href={c.account.href}
          className={cn(buttonVariants(), "ml-auto h-10 gap-2 px-4 text-[15px] lg:ml-0")}
        >
          <UserRound className="size-4" aria-hidden />
          <span className="hidden sm:inline">{c.account.label}</span>
          <span className="sm:hidden">Log in</span>
        </a>
      </div>

      {/* Row two: the menu toggle, search and language on a tinted band */}
      <div className="border-y border-border bg-muted">
        <div className="relative mx-auto flex h-16 max-w-[1280px] items-stretch gap-4 px-0 lg:px-10">
          <nav aria-label="Main" className="flex">
            <button
              type="button"
              data-shot-open=""
              aria-expanded={open}
              aria-controls={`${id}-drawer`}
              onClick={() => setOpen((o) => !o)}
              className={cn(
                "flex w-[124px] items-center justify-center gap-2.5 text-[15px] font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
                open ? "bg-primary text-primary-foreground" : "bg-background text-foreground hover:bg-background/70 lg:border-x lg:border-border"
              )}
            >
              {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
              Menu
            </button>

            {open && (
              <div
                id={`${id}-drawer`}
                className="absolute top-full left-0 z-20 flex max-h-[calc(100vh-9rem)] w-full flex-col lg:max-h-none overflow-y-auto border border-t-0 border-border bg-background shadow-[0_24px_48px_-16px_rgb(0_0_0/0.3)] sm:w-[380px] lg:left-10"
              >
                <div className="px-6 pt-5 pb-2 lg:hidden">{searchForm("mq")}</div>
                <p className="border-b border-border px-6 py-4 text-[15px] text-muted-foreground">
                  {c.brand.name} · {c.brand.line}
                </p>
                <a
                  href={c.home.href}
                  className="mx-3 mt-3 flex h-12 items-center gap-3 rounded-md px-3 text-[16px] font-semibold underline underline-offset-4 hover:bg-muted"
                >
                  <UserRound className="size-[18px]" aria-hidden />
                  {c.home.label}
                </a>
                {c.groups.map((g) => (
                  <div key={g.label} className="mt-4 px-3">
                    <p className="px-3 pb-1.5 text-[12px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                      {g.label}
                    </p>
                    <ul>
                      {g.links.map((l) => (
                        <li key={l.label}>
                          <a
                            href={l.href}
                            className="group flex min-h-10 items-center gap-3 rounded-md px-3 py-1.5 text-[15px] leading-[1.25] outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                          >
                            <span className="flex-1">{l.label}</span>
                            {l.badge && (
                              <Badge variant="secondary" className="h-5 px-1.5 text-[11px]">
                                {l.badge}
                              </Badge>
                            )}
                            <ChevronRight
                              className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                              aria-hidden
                            />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <Separator className="mt-4" />
                <a href={c.payment.link.href} className="group flex items-center gap-4 bg-muted/50 px-6 py-4 hover:bg-muted">
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg border border-border bg-background">
                    <CalendarDays className="size-5" aria-hidden />
                  </span>
                  <span className="flex-1 leading-[1.25]">
                    <span className="block text-[13px] text-muted-foreground">{c.payment.label}</span>
                    <span className="block text-[16px] font-semibold">{c.payment.date}</span>
                    <span className="mt-1 block text-[13px] font-medium underline underline-offset-4">{c.payment.link.label}</span>
                  </span>
                </a>
              </div>
            )}
          </nav>

          <div className="hidden flex-1 items-center justify-center lg:flex">{searchForm("q", "w-full max-w-[520px]")}</div>

          <a
            href={c.language.href}
            className="ml-auto hidden items-center gap-2 self-center rounded-md px-2 py-2 text-[14px] font-medium hover:bg-background lg:flex"
          >
            <Globe className="size-4" aria-hidden />
            {c.language.label}
          </a>
          <a
            href={c.search.action}
            className="ml-auto grid w-16 place-items-center border-l border-border bg-background lg:hidden"
          >
            <Search className="size-5" aria-hidden />
            <span className="sr-only">{c.search.label}</span>
          </a>
        </div>
      </div>

      {open && (
        <div
          aria-hidden
          onClick={() => setOpen(false)}
          className="absolute inset-x-0 top-full -z-10 h-[calc(100vh-9rem)] bg-black/35"
        />
      )}
    </header>
  )
}
