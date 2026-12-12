"use client"

// What happens when a photo is slow or missing. Base UI renders AvatarImage only once the image has
// loaded; until then, or if it fails, AvatarFallback shows the initials. delay on the fallback waits a
// moment first, so a photo that loads quickly doesn't flash initials. The status under each person comes
// from onLoadingStatusChange. Each name is printed under its avatar, so the avatars are hidden from screen
// readers and the initials aren't spelled out.
import * as React from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

const PEOPLE = [
  { name: "Priya Shah", initials: "PS", src: "https://dresscodeui.com/realestate/agent-priya.webp", note: "Photo loads" },
  { name: "Tom Becker", initials: "TB", src: "https://dresscodeui.com/realestate/missing-photo.webp", note: "Photo missing" },
  { name: "Ana Ruiz", initials: "AR", src: "", note: "No photo set" },
]

type LoadStatus = "idle" | "loading" | "loaded" | "error"

function Person({ name, initials, src, note }: (typeof PEOPLE)[number]) {
  const [status, setStatus] = React.useState<LoadStatus>("idle")
  return (
    <li className="grid justify-items-center gap-2 text-center">
      <Avatar size="lg" className="size-14" aria-hidden>
        {src ? <AvatarImage src={src} alt="" className="object-top" onLoadingStatusChange={setStatus} /> : null}
        <AvatarFallback delay={src ? 400 : 0} className="text-base">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="grid gap-0.5">
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs text-muted-foreground">
          {note}
          {src ? `: ${status === "loaded" ? "shown" : status === "error" ? "initials" : "waiting"}` : ""}
        </p>
      </div>
    </li>
  )
}

export default function AvatarFallbackExample() {
  const [round, setRound] = React.useState(0)

  return (
    <div className="grid w-full max-w-md gap-5">
      <ul className="grid grid-cols-3 gap-4">
        {PEOPLE.map((p) => (
          <Person key={`${round}-${p.name}`} {...p} src={p.src ? `${p.src}?v=${round}` : ""} />
        ))}
      </ul>
      <Button variant="outline" size="sm" className="justify-self-center" onClick={() => setRound((r) => r + 1)}>
        Load the photos again
      </Button>
    </div>
  )
}
