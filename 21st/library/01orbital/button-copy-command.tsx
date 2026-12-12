"use client"

import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { Text } from "@/components/text/text"
import { Title } from "@/components/title/title"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

// The copy: change text here, not in the markup.
const COPY = {
  eyebrow: "Octavia CLI",
  title: "A preview for this branch.",
  body: "Run from your repository. Octavia builds a private URL and leaves production alone.",
  command: "octavia deploy --preview",
  cta: "Copy command",
  note: "Requires Octavia CLI 2.8 or later.",
  copied: "Command copied. Paste it in your terminal.",
  failed: "Copy unavailable. Select the command above and copy it.",
} as const

/** A Button that copies a preview-deploy command, in a card on Halcyon Petrol. */
export default function ButtonCopyCommand() {
  return (
    <div className="flex w-full items-center justify-center rounded-xl border bg-background px-3 py-8 text-foreground sm:px-6">
      <Card className="w-full max-w-md gap-0 border p-6 shadow-none ring-0">
        <Eyebrow variant="mono">{COPY.eyebrow}</Eyebrow>
        <Title render={<h3 />} size="lg" className="mt-2">
          {COPY.title}
        </Title>
        <Text size="sm" variant="muted" className="mt-2">
          {COPY.body}
        </Text>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-muted p-4">
          <code className="text-xs break-all">{COPY.command}</code>
          <Button
            className="rounded-md"
            onClick={async (event) => {
              const status = event.currentTarget
                .closest("[data-slot=card]")
                ?.querySelector("output")
              try {
                await navigator.clipboard.writeText(COPY.command)
                if (status) status.textContent = COPY.copied
              } catch {
                if (status) status.textContent = COPY.failed
              }
            }}
          >
            {COPY.cta}
          </Button>
        </div>
        <output
          aria-live="polite"
          className="mt-3 block min-h-10 text-xs leading-5 text-muted-foreground"
        >
          {COPY.note}
        </output>
      </Card>
    </div>
  )
}
