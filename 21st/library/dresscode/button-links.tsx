"use client"

// Plan cards whose calls to action go to other pages, so they are links, not buttons: render={<a />} with
// nativeButton={false} draws an <a> with the button's look (it opens in a new tab, shows its address on hover
// and search engines follow it). In Next.js, render a <Link> the same way.
import { Check } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

const PLANS = [
  { name: "Starter", price: "$0", note: "For trying it out", features: ["3 projects", "Email support"], href: "#signup", cta: "Start free", variant: "outline" as const },
  { name: "Team", price: "$24", note: "Per seat, per month", features: ["Unlimited projects", "Shared libraries", "Priority support"], href: "#checkout", cta: "Choose Team", variant: "default" as const, popular: true },
]

export default function ButtonLinksExample() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      {PLANS.map((p) => (
        <Card key={p.name} className={p.popular ? "ring-2 ring-primary" : undefined}>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CardTitle>{p.name}</CardTitle>
              {p.popular ? <Badge>Popular</Badge> : null}
            </div>
            <CardDescription>{p.note}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <p className="font-heading text-3xl font-medium">{p.price}</p>
            <ul className="grid gap-1.5 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="size-4 text-muted-foreground" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter className="mt-auto flex-col items-stretch gap-2">
            <Button nativeButton={false} render={<a href={p.href} />} variant={p.variant}>
              {p.cta}
            </Button>
            <Button nativeButton={false} render={<a href="#compare" />} variant="link" size="sm">
              Compare plans
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
