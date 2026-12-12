"use client"

// A skeleton as a Suspense fallback. Comments read a promise with React's use(); while it is pending,
// Suspense shows CommentsSkeleton, which has the same rows as the comments. In a Next.js app the same
// skeleton can live in loading.tsx, or wrap a server component that awaits its data.
import * as React from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

// bg-muted can match a card's own color in dark themes, so the bones use a tint of the text color, and
// they stop pulsing for people who ask the system for reduced motion.
function Bone({ className }: { className?: string }) {
  return <Skeleton className={cn("bg-foreground/10 motion-reduce:animate-none", className)} />
}

type Comment = { id: string; name: string; initials: string; when: string; text: string }

const COMMENTS: Comment[] = [
  { id: "c1", name: "Priya Shah", initials: "PS", when: "2h", text: "The new onboarding cut our setup calls in half. Shipping it to everyone this week." },
  { id: "c2", name: "Tom Becker", initials: "TB", when: "1h", text: "Can we keep the old import screen behind a flag for a month?" },
  { id: "c3", name: "Maya Lin", initials: "ML", when: "20m", text: "Yes, I'll add the flag and note it in the release." },
]

function fetchComments(): Promise<Comment[]> {
  return new Promise((resolve) => setTimeout(() => resolve(COMMENTS), 1500))
}

function Comments({ promise }: { promise: Promise<Comment[]> }) {
  const comments = React.use(promise)
  return (
    <ul className="grid gap-4">
      {comments.map((c) => (
        <li key={c.id} className="flex gap-3">
          <Avatar size="sm">
            <AvatarFallback>{c.initials}</AvatarFallback>
          </Avatar>
          <div className="grid gap-1 text-sm">
            <p>
              <span className="font-medium">{c.name}</span> <span className="text-muted-foreground">{c.when}</span>
            </p>
            <p className="text-muted-foreground">{c.text}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

function CommentsSkeleton() {
  return (
    <div className="grid gap-4" aria-busy>
      {["w-4/5", "w-3/5", "w-2/3"].map((w) => (
        <div key={w} className="flex gap-3">
          <Bone className="size-6 shrink-0 rounded-full" />
          <div className="grid flex-1 gap-2">
            <Bone className="h-3.5 w-24" />
            <Bone className={cn("h-3.5", w)} />
          </div>
        </div>
      ))}
      <p role="status" className="sr-only">
        Loading comments
      </p>
    </div>
  )
}

export default function SkeletonSuspenseExample() {
  const [promise, setPromise] = React.useState<Promise<Comment[]> | null>(null)

  return (
    <div className="grid w-full max-w-md gap-4 rounded-xl border p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="font-medium">Comments</p>
        <Button size="sm" variant="outline" onClick={() => setPromise(fetchComments())}>
          {promise ? "Load again" : "Load comments"}
        </Button>
      </div>
      {promise ? (
        <React.Suspense fallback={<CommentsSkeleton />}>
          <Comments promise={promise} />
        </React.Suspense>
      ) : (
        <p className="text-sm text-muted-foreground">Comments load when you open them.</p>
      )}
    </div>
  )
}
