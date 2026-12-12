"use client"

// A confirmation that isn't about danger: publishing sends the post to RSS readers right away. Focus starts
// on Publish. People who publish often can tick "Don't ask me again", and the Ask before publishing switch
// on the card brings the question back. In an app, keep that choice in the user's settings.
import * as React from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export default function AlertDialogPublishExample() {
  const [ask, setAsk] = React.useState(true)
  const [open, setOpen] = React.useState(false)
  const [dontAsk, setDontAsk] = React.useState(false)
  const [published, setPublished] = React.useState(false)
  const publishRef = React.useRef<HTMLButtonElement>(null)

  function onButton() {
    if (published) return setPublished(false)
    if (!ask) return setPublished(true)
    setDontAsk(false)
    setOpen(true)
  }

  function publish() {
    setPublished(true)
    if (dontAsk) setAsk(false)
    setOpen(false)
  }

  return (
    <div className="grid w-full max-w-sm gap-4 rounded-xl border bg-card p-4 text-card-foreground">
      <div className="grid gap-1">
        <p className="font-medium">Our winter menu is here</p>
        <p className="text-sm text-muted-foreground">{published ? "Published at /blog/winter-menu" : "Draft, last edited a few minutes ago"}</p>
      </div>
      <div className="flex items-center gap-2">
        <Switch id="publish-ask" checked={ask} onCheckedChange={(on) => setAsk(on)} />
        <Label htmlFor="publish-ask" className="font-normal">
          Ask before publishing
        </Label>
      </div>
      <div className="flex items-center gap-3">
        <Button variant={published ? "outline" : "default"} onClick={onButton}>
          {published ? "Unpublish" : "Publish"}
        </Button>
        <p role="status" className="text-sm text-muted-foreground">
          {published ? "The post is live." : ""}
        </p>
      </div>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent initialFocus={publishRef}>
          <AlertDialogHeader>
            <AlertDialogTitle>Publish this post?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;Our winter menu is here&rdquo; goes live at /blog/winter-menu and appears in your RSS feed. You can unpublish it later, but feed readers may keep a copy.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex items-center gap-2">
            <Checkbox id="publish-dont-ask" checked={dontAsk} onCheckedChange={(on) => setDontAsk(on)} />
            <Label htmlFor="publish-dont-ask" className="font-normal">
              Don&apos;t ask me again
            </Label>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Not yet</AlertDialogCancel>
            <AlertDialogAction ref={publishRef} onClick={publish}>
              Publish
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
