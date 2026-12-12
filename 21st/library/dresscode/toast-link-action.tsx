"use client"

// A toast with a description and somewhere to go next. "Publish" passes a real link as the action (any
// React element works there, so it's an <a> styled as a small button, not a click handler). "Schedule"
// uses the cancel slot for Unschedule, which runs its handler and closes the toast.
import * as React from "react"
import { CalendarClock } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

type State = "draft" | "scheduled" | "published"

export default function ToastLinkActionExample() {
  const [state, setState] = React.useState<State>("draft")

  function publish() {
    setState("published")
    toast.success("Post published", {
      description: "“Winter menu is here” is live on your journal and in the RSS feed.",
      action: (
        <Button size="xs" className="ml-auto" nativeButton={false} render={<a href="#winter-menu" />}>
          View post
        </Button>
      ),
    })
  }

  function schedule() {
    setState("scheduled")
    toast("Scheduled for Friday, 9:00", {
      description: "We'll publish it and send it to 1,204 subscribers.",
      cancel: { label: "Unschedule", onClick: () => setState("draft") },
    })
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div className="flex items-center gap-2">
          <CardTitle>Winter menu is here</CardTitle>
          <Badge variant={state === "published" ? "default" : "secondary"}>
            {state === "published" ? "Published" : state === "scheduled" ? "Scheduled" : "Draft"}
          </Badge>
        </div>
        <CardDescription>Journal post by Ana Duarte, 640 words, 3 photos.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="line-clamp-3 text-sm text-muted-foreground">
          Braised short rib with celeriac, a blood orange salad and the return of the sticky toffee pudding. Here is
          everything new on the menu from December 5, and the two dishes we&apos;re saying goodbye to.
        </p>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2">
        <Button onClick={publish} disabled={state === "published"}>
          Publish now
        </Button>
        <Button variant="outline" onClick={schedule} disabled={state !== "draft"}>
          <CalendarClock data-icon="inline-start" />
          Schedule
        </Button>
        {state === "published" ? (
          <Button variant="ghost" className="ml-auto" onClick={() => setState("draft")}>
            Unpublish
          </Button>
        ) : null}
      </CardFooter>
    </Card>
  )
}
