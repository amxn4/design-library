import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export type AvatarStackPerson = { name: string; role?: string; src?: string }

export type AvatarStackProps = {
  /** Everyone in the group, in order. The first `max` are drawn; the rest are counted in the "+n" button. */
  people: AvatarStackPerson[]
  /** How many portraits to draw before the overflow count. */
  max: number
  /** Accessible name of the group. */
  label: string
  /** Visible text next to the stack. Empty string hides it. */
  caption: string
  /** Title of the popover that lists everyone. */
  listTitle: string
  /** Accessible name of the "+n" button. `{count}` is the number of people in the list. */
  overflowLabel: string
}

export const avatarStackDefaults: AvatarStackProps = {
  people: [
    { name: "Anders Lindqvist", role: "Project lead", src: "https://www.themes.dev/r/ui/media/components/people/anders.webp" },
    { name: "Aisha Rahman", role: "Design", src: "https://www.themes.dev/r/ui/media/components/people/aisha.webp" },
    { name: "Samuel Mensah", role: "Engineering", src: "https://www.themes.dev/r/ui/media/components/people/samuel.webp" },
    { name: "Linnea Berg", role: "Nursing liaison", src: "https://www.themes.dev/r/ui/media/components/people/linnea.webp" },
    { name: "Willem Tan", role: "Finance", src: "https://www.themes.dev/r/ui/media/components/people/willem.webp" },
    { name: "Erik Holm", role: "Legal", src: "https://www.themes.dev/r/ui/media/components/people/erik.webp" },
    { name: "Karin Vos", role: "Medical advisor", src: "https://www.themes.dev/r/ui/media/components/people/karin.webp" },
  ],
  max: 4,
  label: "Project members",
  caption: "7 people on this project",
  listTitle: "Project members",
  overflowLabel: "Show all {count} members",
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "")).toUpperCase()
}

const focusRing =
  "outline-none focus-visible:ring-3 focus-visible:ring-ring/50"

export function AvatarStack(props: Partial<AvatarStackProps>) {
  const { people, max, label, caption, listTitle, overflowLabel } = { ...avatarStackDefaults, ...props }
  const shown = people.slice(0, Math.max(1, max))
  const extra = people.length - shown.length

  return (
    <div className="flex items-center gap-3 font-sans">
      <div role="group" aria-label={label} className="flex items-center -space-x-2.5">
        {shown.map((p) => (
          <Avatar
            key={p.name}
            role="img"
            aria-label={p.name}
            title={p.name}
            className="size-10 ring-2 ring-background transition-transform duration-150 hover:z-10 hover:-translate-y-0.5 motion-reduce:transition-none"
          >
            {p.src ? <AvatarImage src={p.src} alt={p.name} width={400} height={400} /> : null}
            <AvatarFallback className="text-xs font-medium text-foreground">{initials(p.name)}</AvatarFallback>
          </Avatar>
        ))}
        {extra > 0 && (
          <Popover>
            <PopoverTrigger
              aria-label={overflowLabel.replace("{count}", String(people.length))}
              className={cn(
                "relative flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-foreground tabular-nums ring-2 ring-background transition-colors hover:bg-accent data-popup-open:bg-accent",
                focusRing,
              )}
            >
              +{extra}
            </PopoverTrigger>
            <PopoverContent align="center" className="w-72 gap-0 p-0">
              <div className="flex flex-col gap-0.5 border-b border-border px-3.5 py-3">
                <PopoverTitle className="text-sm font-medium text-foreground">{listTitle}</PopoverTitle>
                <PopoverDescription className="text-xs">{people.length} people</PopoverDescription>
              </div>
              <ul className="max-h-96 overflow-y-auto p-1.5">
                {people.map((p) => (
                  <li key={p.name} className="flex items-center gap-3 rounded-md px-2 py-1.5">
                    <Avatar className="size-8">
                      {p.src ? <AvatarImage src={p.src} alt="" width={400} height={400} /> : null}
                      <AvatarFallback className="text-xs font-medium text-foreground">{initials(p.name)}</AvatarFallback>
                    </Avatar>
                    <span className="flex min-w-0 flex-col leading-tight">
                      <span className="truncate text-sm font-medium text-foreground">{p.name}</span>
                      {p.role && <span className="truncate text-xs text-muted-foreground">{p.role}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </PopoverContent>
          </Popover>
        )}
      </div>
      {caption && <span className="text-sm text-muted-foreground">{caption}</span>}
    </div>
  )
}
