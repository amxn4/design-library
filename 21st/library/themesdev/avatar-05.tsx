import { ChevronsUpDown } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export type AvatarListRowMember = {
  name: string
  email: string
  /** Missing for people who have not accepted yet: initials show instead. */
  photo?: string
  /** Shown on the role button of an active member. */
  role?: string
  /** `pending`: invited, not joined; shows an "Invited" badge and a Remove action. */
  status?: "active" | "pending"
}

export type AvatarListRowProps = {
  members: AvatarListRowMember[]
}

export const avatarListRowDefaults: AvatarListRowProps = {
  members: [
    { name: "Sophie Lindqvist", email: "sophie@northwind.example", photo: "https://www.themes.dev/r/ui/media/components/people/sophie.webp", role: "Owner" },
    { name: "Karin de Wit", email: "karin@northwind.example", photo: "https://www.themes.dev/r/ui/media/components/people/karin.webp", role: "Editor" },
    { name: "Joris Bakker", email: "joris@northwind.example", status: "pending" },
  ],
}

const initials = (name: string) => name.split(" ").map((w) => w[0]).slice(0, 2).join("")
const fallbackInitials = (m: AvatarListRowMember) => (m.name ? initials(m.name) : m.email.slice(0, 1).toUpperCase())

export function AvatarListRow(props: Partial<AvatarListRowProps>) {
  const { members } = { ...avatarListRowDefaults, ...props }
  return (
    <ul className="divide-y divide-border rounded-xl border border-border bg-card font-sans">
      {members.map((m) => {
        const pending = m.status === "pending"
        return (
          <li key={m.email} className="flex items-center gap-3 px-4 py-3 transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-muted/60">
            <Avatar className="size-10">
              {m.photo ? <AvatarImage src={m.photo} alt="" width={40} height={40} /> : null}
              <AvatarFallback className="text-foreground">{fallbackInitials(m)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 text-sm leading-tight font-medium text-foreground">
                <span className="truncate">{m.name}</span>
                {pending ? <Badge variant="secondary">Invited</Badge> : null}
              </p>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">{m.email}</p>
            </div>
            {pending ? (
              <Button type="button" variant="ghost" className="h-9 px-3 text-sm text-muted-foreground" aria-label={`Remove invitation for ${m.name}`}>
                Remove
              </Button>
            ) : (
              <Button type="button" variant="outline" className="h-9 gap-1.5 px-3 text-sm" aria-label={`Change role for ${m.name}, currently ${m.role}`}>
                {m.role}
                <ChevronsUpDown aria-hidden="true" className="text-muted-foreground" />
              </Button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
