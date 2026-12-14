import type { LucideIcon } from "lucide-react"
import { ArrowRight, FileClock, ShieldCheck } from "lucide-react"

import { Card } from "@/components/ui/card"

/** Icons by name: icon props take a name, not a component, so the block also works as an island (Astro `client:*`) and in server components. Add a lucide icon here to use it. */
const ICONS = { "file-clock": FileClock, "shield-check": ShieldCheck } satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS

export type FeatureCardIconProps = {
  /** Any lucide-react icon, drawn in a muted square. */
  icon: IconName
  title: string
  /** One or two short lines. */
  body: string
  /** Optional link under the text. Leave out to hide it. */
  link?: { label: string; href: string }
}

export const featureCardIconDefaults: FeatureCardIconProps = {
  icon: "shield-check",
  title: "Encrypted by default",
  body: "Every file is encrypted at rest and in transit, with keys you can rotate yourself.",
}

export function FeatureCardIcon(props: Partial<FeatureCardIconProps>) {
  const c = { ...featureCardIconDefaults, ...props }
  const Icon = ICONS[c.icon]
  return (
    <Card className="w-full gap-0 px-5 py-5 font-sans">
      <span className="flex size-9 items-center justify-center rounded-md bg-muted text-foreground">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      <h3 className="mt-4 text-base leading-snug font-medium text-card-foreground">{c.title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
      {c.link ? (
        <a
          href={c.link.href}
          className="group/link mt-4 inline-flex items-center gap-1.5 self-start rounded-sm text-sm font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {c.link.label}
          <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover/link:translate-x-0.5 motion-reduce:transition-none" />
        </a>
      ) : null}
    </Card>
  )
}
