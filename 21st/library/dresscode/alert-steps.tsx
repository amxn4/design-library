"use client"

// An alert with more than a sentence in it: a domain that isn't verified yet, with numbered steps, the DNS
// record to add and a copy button. AlertDescription styles links and spaces paragraphs; the list and the
// record are ordinary markup inside it. Check again turns the same alert into a short confirmation.
import * as React from "react"
import { Check, Copy, Globe, TriangleAlert } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

const RECORD = "verify=dc-7f3a91c2"

export default function AlertStepsExample() {
  const [copied, setCopied] = React.useState(false)
  const [state, setState] = React.useState<"pending" | "checking" | "verified">("pending")
  const startOverRef = React.useRef<HTMLButtonElement>(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(RECORD)
    } catch {
      // Clipboard can be blocked in a frame; the value is still on screen to copy by hand.
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  function check() {
    setState("checking")
    setTimeout(() => {
      setState("verified")
      // The button that had focus is gone; hand focus to the one that replaces it.
      requestAnimationFrame(() => startOverRef.current?.focus())
    }, 1300)
  }

  const verified = state === "verified"

  // One Alert for both states, so its live region stays on the page and the change is read out.
  return (
    <div className="grid w-full max-w-md gap-3">
      <Alert role="status">
        {verified ? <Globe /> : <TriangleAlert />}
        <AlertTitle>{verified ? "shop.example.com is verified" : "shop.example.com isn't verified yet"}</AlertTitle>
        <AlertDescription>
          {verified ? (
            <p>
              The certificate is issued and the domain is live. You can remove the TXT record. <a href="#domains">Back to domains</a>
            </p>
          ) : (
            <>
              <ol className="mt-1 mb-3 grid list-decimal gap-1 pl-4">
                <li>Open the DNS settings where you bought the domain.</li>
                <li>Add a TXT record for the name @ with this value.</li>
                <li>Wait a few minutes, then check again.</li>
              </ol>
              <div className="mb-3 flex items-center gap-2 rounded-md border bg-background py-1 pr-1 pl-2.5">
                <code className="min-w-0 flex-1 truncate font-mono text-xs text-foreground">{RECORD}</code>
                <Button variant="ghost" size="icon-xs" aria-label={copied ? "Copied" : "Copy the TXT value"} onClick={copy}>
                  {copied ? <Check /> : <Copy />}
                </Button>
              </div>
              <p>
                DNS changes can take a while to spread. <a href="#dns-help">How to add a TXT record</a>
              </p>
              <Button size="sm" className="mt-3" onClick={check} disabled={state === "checking"}>
                {state === "checking" ? <Spinner data-icon="inline-start" /> : null}
                {state === "checking" ? "Checking" : "Check again"}
              </Button>
            </>
          )}
        </AlertDescription>
      </Alert>
      {verified ? (
        <Button ref={startOverRef} variant="outline" className="justify-self-start" onClick={() => setState("pending")}>
          Start over
        </Button>
      ) : null}
    </div>
  )
}
