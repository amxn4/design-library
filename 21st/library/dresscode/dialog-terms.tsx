"use client"

// A long modal that scrolls inside itself. The popup is a three-row grid capped at the screen's height: the
// header and footer stay put and only the middle scrolls. Accept unlocks once the text has been scrolled to
// the end; the scroll box is focusable, so the arrow keys and Page Down reach the end too.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

const SECTIONS = [
  { title: "1. What changed", body: "We rewrote these terms in plain language and added the sections on shared boards and AI summaries. Nothing here changes what you pay." },
  { title: "2. Your content", body: "You own what you upload. You give us permission to store it, show it to the people you share it with and make the previews and backups the service needs." },
  { title: "3. Shared boards", body: "Anyone with an edit link can change a board. Owners can turn links off at any time, and every change is kept in the board's history for 90 days." },
  { title: "4. AI summaries", body: "Summaries are made only when you ask for one. Your boards are not used to train models, ours or anyone else's." },
  { title: "5. Payments and refunds", body: "Plans renew each month or year until you cancel. If you cancel within 14 days of a renewal, we refund that renewal in full." },
  { title: "6. Closing your account", body: "You can export everything and close your account from Settings. We delete your content within 30 days, and backups within 60." },
  { title: "7. Changes to these terms", body: "We'll email you 30 days before any change that affects your rights, and show this notice again the next time you sign in." },
  { title: "8. Contact", body: "Questions about these terms go to legal@northwind.example. A person reads every message." },
]

export default function DialogTermsExample() {
  const [read, setRead] = React.useState(false)
  const [accepted, setAccepted] = React.useState(false)

  function onScroll(e: React.UIEvent<HTMLDivElement>) {
    const el = e.currentTarget
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 8) setRead(true)
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>We&apos;ve updated our terms</CardTitle>
        <CardDescription>
          {accepted ? "You accepted the new terms on December 3, 2026. Thanks." : "They take effect on January 1, 2027. Please read and accept them to keep using shared boards."}
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Dialog onOpenChange={(o) => o && setRead(false)}>
          <DialogTrigger render={<Button variant={accepted ? "outline" : "default"} />}>{accepted ? "Read them again" : "Review terms"}</DialogTrigger>
          <DialogContent className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Terms of Service</DialogTitle>
              <DialogDescription>Updated December 1, 2026. About a three-minute read.</DialogDescription>
            </DialogHeader>
            <div
              tabIndex={0}
              role="region"
              aria-label="Terms of Service text"
              onScroll={onScroll}
              className="-mx-4 grid content-start gap-4 overflow-y-auto border-y px-4 py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {SECTIONS.map((s) => (
                <section key={s.title} className="grid gap-1">
                  <h3 className="font-medium">{s.title}</h3>
                  <p className="text-muted-foreground">{s.body}</p>
                </section>
              ))}
            </div>
            <DialogFooter className="border-t-0 sm:items-center">
              <p className="text-xs text-muted-foreground sm:mr-auto" aria-live="polite">
                {read ? "Thanks for reading to the end." : "Scroll to the end to accept."}
              </p>
              <DialogClose render={<Button variant="outline" />}>Not now</DialogClose>
              <DialogClose render={<Button disabled={!read} />} onClick={() => setAccepted(true)}>
                Accept
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  )
}
