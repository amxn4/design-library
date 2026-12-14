// Bento icon feature tile: the plain workhorse. An icon in a muted rounded square, a title, two lines and an optional
// small link. Fills whatever grid cell it is placed in; the icon stays at the top and the copy sits at the bottom, so a
// tall cell stays balanced.
import { CloudRain, type LucideProps, Luggage, Anchor } from "lucide-react"
import type { LucideIcon } from "lucide-react"

/** Icons by name: icon props take a name, not a component, so the block also works as an island (Astro `client:*`) and in server components. Add a lucide icon here to use it. */
const ICONS = { anchor: Anchor, "cloud-rain": CloudRain, luggage: Luggage } satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS
function NamedIcon({ name, ...props }: Omit<LucideProps, "name"> & { name?: IconName }) {
  const I = name ? ICONS[name] : undefined
  return I ? <I {...props} /> : null
}

export type LinkRef = { label: string; href: string }

export type BentoIconFeatureProps = {
  icon: IconName
  title: string
  body: string
  link?: LinkRef | null
}

export const bentoIconFeatureDefaults: BentoIconFeatureProps = {
  icon: "cloud-rain",
  title: "Rain moves the job",
  body: "Visits shift to the next dry day and customers get a text.",
  link: { label: "How rescheduling works", href: "#rescheduling" },
}

export function BentoIconFeature(props: Partial<BentoIconFeatureProps>) {
  const c = { ...bentoIconFeatureDefaults, ...props }
  return (
    <article className="@container flex h-full flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 text-card-foreground @md:p-8">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
        <NamedIcon name={c.icon} aria-hidden="true" className="size-5" strokeWidth={1.75} />
      </span>
      <div>
        <h3 className="text-lg font-semibold leading-[1.25] @md:text-xl @md:leading-[1.15] @md:tracking-[-0.01em]">{c.title}</h3>
        <p className="mt-2 max-w-[44ch] text-sm leading-[1.5] text-muted-foreground">{c.body}</p>
        {c.link ? (
          <a href={c.link.href} className="mt-4 inline-flex items-center gap-1.5 rounded-md text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
            {c.link.label}
            <span aria-hidden="true">→</span>
          </a>
        ) : null}
      </div>
    </article>
  )
}
