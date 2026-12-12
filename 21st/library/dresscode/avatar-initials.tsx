// Initials with a color per person, for a customer list where nobody has a photo. The color is picked from
// the theme's chart colors by the name, so a person keeps theirs everywhere; it is mixed into the page
// color so the initials in the text color stay readable in light and dark. The name is printed beside each
// avatar, so the initials are hidden from screen readers.
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

const CUSTOMERS = [
  { name: "Harbor & Pine Co.", email: "billing@harborpine.example", plan: "Team" },
  { name: "Fennel Bakery", email: "hello@fennel.example", plan: "Pro" },
  { name: "Atlas Climbing Gym", email: "front.desk@atlas.example", plan: "Pro" },
  { name: "Oak Street Dental", email: "office@oakstreet.example", plan: "Starter" },
  { name: "Northwind Studio", email: "studio@northwind.example", plan: "Team" },
]

const initials = (name: string) =>
  name
    .replace(/&/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("")

// The same name always gives the same chart color.
const tint = (name: string) => {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return `color-mix(in oklab, var(--chart-${(h % 5) + 1}) 28%, var(--background))`
}

export default function AvatarInitialsExample() {
  return (
    <ul className="grid w-full max-w-md divide-y rounded-lg border">
      {CUSTOMERS.map((c) => (
        <li key={c.name} className="flex items-center gap-3 px-3 py-2.5">
          <Avatar aria-hidden>
            <AvatarFallback className="text-xs font-medium text-foreground" style={{ background: tint(c.name) }}>
              {initials(c.name)}
            </AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 flex-1 text-sm">
            <span className="truncate font-medium">{c.name}</span>
            <span className="truncate text-muted-foreground">{c.email}</span>
          </div>
          <Badge variant="outline">{c.plan}</Badge>
        </li>
      ))}
    </ul>
  )
}
