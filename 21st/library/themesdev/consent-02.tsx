"use client"

import * as React from "react"
import { CircleCheck } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type ConsentCookieBarChoice = "accept-all" | "reject-all"

export type ConsentCookieBarProps = {
  id: string
  title: string
  message: string
  policyLabel: string
  policyHref: string
  acceptLabel: string
  rejectLabel: string
  settingsLabel: string
  /** shown in place of the buttons once a choice is made */
  savedMessage: string
  /** start in the "saved" state (for previews); normally "ask" */
  status?: "ask" | "saved"
  /** called with the choice; the bar stores nothing itself */
  onChoice?: (choice: ConsentCookieBarChoice) => void
  /** opens your cookie settings (for example the cookie preferences dialog) */
  onSettings?: () => void
  className?: string
}

export const consentCookieBarDefaults: ConsentCookieBarProps = {
  id: "cookie-bar",
  title: "Cookies on this site",
  message:
    "We use necessary cookies to make the site work. With your permission we'd also like to measure visits and show you relevant offers.",
  policyLabel: "Read our cookie policy",
  policyHref: "#cookie-policy",
  acceptLabel: "Accept all",
  rejectLabel: "Reject all",
  settingsLabel: "Settings",
  savedMessage: "Your choice is saved. You can change it any time under Cookie settings.",
  status: "ask",
}

/** A bordered cookie bar with a policy link and Accept all, Reject all and Settings at exactly the same weight. */
export function ConsentCookieBar(props: Partial<ConsentCookieBarProps>) {
  const c = { ...consentCookieBarDefaults, ...props }
  const [status, setStatus] = React.useState(c.status ?? "ask")
  const titleId = `${c.id}-title`
  const choose = (choice: ConsentCookieBarChoice) => {
    c.onChoice?.(choice)
    setStatus("saved")
  }
  return (
    <section
      role="region"
      aria-labelledby={titleId}
      className={cn("flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-lg", c.className)}
    >
      <div className="flex flex-col gap-1.5">
        <h2 id={titleId} className="text-base font-semibold">
          {c.title}
        </h2>
        <p className="text-sm text-muted-foreground">
          {c.message}{" "}
          <a href={c.policyHref} className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/50">
            {c.policyLabel}
          </a>
        </p>
      </div>
      <div role="status" className={status === "saved" ? "flex items-start gap-2 text-sm" : "sr-only"}>
        {status === "saved" ? (
          <>
            <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span className="font-medium">{c.savedMessage}</span>
          </>
        ) : null}
      </div>
      {status === "ask" ? (
        // Equal weight on purpose: same variant, same size, same width. Accepting must not look easier than refusing.
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button type="button" variant="outline" size="lg" onClick={() => choose("accept-all")}>
            {c.acceptLabel}
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={() => choose("reject-all")}>
            {c.rejectLabel}
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={() => c.onSettings?.()}>
            {c.settingsLabel}
          </Button>
        </div>
      ) : null}
    </section>
  )
}
