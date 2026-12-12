// Icon stat tile: a lucide icon in a muted rounded square, then the figure, what it counts and one short note.
import { Zap, type LucideProps } from "lucide-react"
import type { LucideIcon } from "lucide-react"

/** Icons by name: icon props take a name, not a component, so the block also works as an island (Astro `client:*`) and in server components. Add a lucide icon here to use it. */
const ICONS = { zap: Zap } satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS
function NamedIcon({ name, ...props }: Omit<LucideProps, "name"> & { name?: IconName }) {
  const I = name ? ICONS[name] : undefined
  return I ? <I {...props} /> : null
}

export type StatTileIconProps = {
  icon: IconName
  value: string
  label: string
  note: string
}

export const statTileIconDefaults: StatTileIconProps = {
  icon: "zap",
  value: "£412",
  label: "saved on heating per home, per year",
  note: "Average of 1,900 heat pump installs, 2024 to 2025.",
}

export function StatTileIcon(props: Partial<StatTileIconProps>) {
  const c = { ...statTileIconDefaults, ...props }
  return (
    <article className="@container rounded-2xl border border-border bg-card p-6 text-card-foreground">
      <span className="grid size-11 place-items-center rounded-xl bg-muted text-foreground">
        <NamedIcon name={c.icon} aria-hidden="true" className="size-5" strokeWidth={1.75} />
      </span>
      <p className="mt-6 text-5xl font-semibold leading-[0.9] tracking-[-0.035em] tabular-nums">{c.value}</p>
      <p className="mt-3 text-sm font-medium leading-[1.4]">{c.label}</p>
      <p className="mt-1 text-sm leading-[1.5] text-muted-foreground">{c.note}</p>
    </article>
  )
}
