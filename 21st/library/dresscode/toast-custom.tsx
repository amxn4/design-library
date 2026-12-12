"use client"

// toast.custom draws the whole toast yourself: here a new chat message with the sender, a preview and two
// buttons. It gets the toast's id, so its buttons can close it with toast.dismiss(id). The settings above it
// decide what it shows: turn previews off and the message text is hidden. w-(--width) gives it Sonner's own
// toast width (356px); on phones Sonner stretches it to the screen.
import * as React from "react"
import { X } from "lucide-react"
import { toast } from "sonner"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export default function ToastCustomExample() {
  const [preview, setPreview] = React.useState(true)
  const [last, setLast] = React.useState("")

  function notify() {
    toast.custom(
      (id) => (
        <div className="flex w-(--width) max-w-full items-start gap-3 rounded-xl border bg-popover p-3 text-popover-foreground shadow-lg">
          <Avatar>
            <AvatarFallback>PR</AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 flex-1 gap-1">
            <p className="text-sm">
              <span className="font-medium">Priya Raman</span> <span className="text-muted-foreground">in #launch</span>
            </p>
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {preview ? "Final cut is up. Can you check the captions before 4pm? Two of them run long." : "New message"}
            </p>
            <div className="mt-1 flex gap-2">
              <Button
                size="xs"
                onClick={() => {
                  toast.dismiss(id)
                  setLast("Opened #launch to reply to Priya.")
                }}
              >
                Reply
              </Button>
              <Button
                size="xs"
                variant="outline"
                onClick={() => {
                  toast.dismiss(id)
                  setLast("Marked Priya's message as read.")
                }}
              >
                Mark as read
              </Button>
            </div>
          </div>
          <Button variant="ghost" size="icon-xs" aria-label="Close notification" onClick={() => toast.dismiss(id)}>
            <X />
          </Button>
        </div>
      ),
      { duration: 8000 },
    )
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Message notifications</CardTitle>
        <CardDescription>How new messages appear while you work.</CardDescription>
      </CardHeader>
      <CardContent>
        <Label className="flex items-start justify-between gap-4 leading-snug font-normal">
          <span className="grid gap-1">
            <span className="font-medium">Show message preview</span>
            <span className="text-muted-foreground">Off hides the text on shared screens.</span>
          </span>
          <Switch checked={preview} onCheckedChange={setPreview} />
        </Label>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={notify}>
          Send a test notification
        </Button>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {last}
        </p>
      </CardFooter>
    </Card>
  )
}
