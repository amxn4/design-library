"use client"

// Avatars in a comment thread. The name is printed next to each avatar, so the photo's alt is empty and
// screen readers hear the name once, not twice. Replies are indented under the comment they answer, and
// your own avatar sits beside the reply box; posting adds your comment to the end.
import * as React from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

const PHOTO = "https://dresscodeui.com/realestate"
type Comment = { id: string; name: string; initials: string; src?: string; when: string; text: string; reply?: boolean }

const START: Comment[] = [
  {
    id: "c1",
    name: "Maya Lin",
    initials: "ML",
    src: `${PHOTO}/agent-maya.webp`,
    when: "2 hours ago",
    text: "Can we move the launch email to Tuesday? Monday is a holiday in two of our markets.",
  },
  { id: "c2", name: "Tom Becker", initials: "TB", src: `${PHOTO}/agent-tom.webp`, when: "1 hour ago", text: "Tuesday works. I'll update the schedule.", reply: true },
  { id: "c3", name: "Jonas Weber", initials: "JW", when: "35 minutes ago", text: "Then the landing page goes live Monday night, so links in the email work.", reply: true },
]

export default function AvatarCommentsExample() {
  const [comments, setComments] = React.useState(START)
  const [draft, setDraft] = React.useState("")

  function post(e: React.FormEvent) {
    e.preventDefault()
    if (!draft.trim()) return
    setComments((c) => [...c, { id: `c${c.length + 1}`, name: "You", initials: "YO", when: "Just now", text: draft.trim() }])
    setDraft("")
  }

  return (
    <div className="grid w-full max-w-md gap-5">
      <ul className="grid gap-4">
        {comments.map((c) => (
          <li key={c.id} className={cn("flex gap-3", c.reply && "pl-11")}>
            <Avatar size={c.reply ? "sm" : "default"}>
              {c.src ? <AvatarImage src={c.src} alt="" className="object-top" /> : null}
              <AvatarFallback>{c.initials}</AvatarFallback>
            </Avatar>
            <div className="grid flex-1 gap-0.5 text-sm">
              <p>
                <span className="font-medium">{c.name}</span> <span className="text-xs text-muted-foreground">{c.when}</span>
              </p>
              <p className="text-muted-foreground">{c.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <form onSubmit={post} className="flex gap-3">
        <Avatar>
          <AvatarFallback>YO</AvatarFallback>
        </Avatar>
        <div className="grid flex-1 gap-2">
          <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a comment" aria-label="Add a comment" rows={2} />
          <Button type="submit" size="sm" className="justify-self-end" disabled={!draft.trim()}>
            Comment
          </Button>
        </div>
      </form>
    </div>
  )
}
