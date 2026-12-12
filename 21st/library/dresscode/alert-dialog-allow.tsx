"use client"

// A small permission prompt. size="sm" centers the header and lays the two buttons side by side at equal
// width, which suits a short question; AlertDialogMedia puts an icon above the title. The answer is kept
// and shown under the button, and the browser's own permission prompt would come after "Allow".
import * as React from "react"
import { Bell, BellOff } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export default function AlertDialogAllowExample() {
  const [open, setOpen] = React.useState(false)
  const [answer, setAnswer] = React.useState<"allowed" | "declined" | null>(null)

  return (
    <div className="grid justify-items-center gap-3 text-center">
      <AlertDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o)
          if (!o && answer === null) setAnswer("declined")
        }}
      >
        <AlertDialogTrigger render={<Button variant="outline" />}>
          {answer === "allowed" ? <Bell data-icon="inline-start" /> : <BellOff data-icon="inline-start" />}
          Order updates
        </AlertDialogTrigger>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Bell />
            </AlertDialogMedia>
            <AlertDialogTitle>Get order updates?</AlertDialogTitle>
            <AlertDialogDescription>We&apos;ll tell you when your order ships and when it&apos;s out for delivery. Nothing else.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setAnswer("declined")}>Not now</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setAnswer("allowed")
                setOpen(false)
              }}
            >
              Allow
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p role="status" className="text-sm text-muted-foreground">
        {answer === "allowed" ? "Order updates are on." : answer === "declined" ? "No updates. Ask again from the button." : "Ask before turning on notifications."}
      </p>
    </div>
  )
}
