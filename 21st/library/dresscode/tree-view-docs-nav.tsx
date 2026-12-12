"use client"

// A documentation sidebar. Pages are real links (href), so they can be opened in a new tab and crawled;
// onAction calls preventDefault() and switches the page in place, as a router would. `current` marks the
// page you are on with aria-current="page", and the sections above it start open. The Previous and Next
// links at the bottom of the page open whichever section the next page sits in.
import * as React from "react"

import { Button } from "@/components/ui/button"
import { TreeView, TreeViewItemLabel, findTreeItem, getTreeAncestorIds, type TreeViewItem } from "@/components/ui/tree-view"

type DocItem = TreeViewItem<{ summary?: string }>

const page = (id: string, label: string, summary: string): DocItem => ({ id, label, summary, href: `#docs/${id}` })

const DOCS: DocItem[] = [
  {
    id: "get-started",
    label: "Get started",
    children: [
      page("overview", "Overview", "Pinewood takes card and bank payments for you and pays out to your account every day."),
      page("quickstart", "Quickstart", "Install the SDK, create a test payment and see it in the dashboard in about ten minutes."),
      page("api-keys", "API keys", "Every account has a test key and a live key. Keep the live key on your server, never in the browser."),
    ],
  },
  {
    id: "payments",
    label: "Payments",
    children: [
      page("create-a-payment", "Create a payment", "Send the amount, the currency and a customer; you get back a payment to confirm on the client."),
      page("refunds", "Refunds", "Refund a payment in full or in part for up to 180 days. The fee is not returned."),
      {
        id: "disputes",
        label: "Disputes",
        children: [
          page("respond-to-a-dispute", "Respond to a dispute", "You have seven days to accept a dispute or send evidence through the API or the dashboard."),
          page("evidence-checklist", "Evidence checklist", "Receipts, tracking numbers and messages with the customer win most disputes. Send them in one go."),
        ],
      },
    ],
  },
  {
    id: "webhooks",
    label: "Webhooks",
    children: [
      page("event-types", "Event types", "payment.succeeded, payment.failed, refund.created and dispute.opened cover most integrations."),
      page("verify-signatures", "Verify signatures", "Each webhook carries a Pinewood-Signature header. Compute an HMAC of the raw body with your signing secret and compare the two before you trust the event."),
      page("retries", "Retries and timeouts", "Answer with a 2xx within ten seconds. Failed deliveries are retried for three days with growing gaps."),
    ],
  },
  {
    id: "sdks",
    label: "SDKs",
    children: [
      page("node", "Node.js", "npm install @pinewood/node. Works in Node 20+, Bun and Cloudflare Workers."),
      page("python", "Python", "pip install pinewood. Sync and async clients, typed responses."),
      page("go", "Go", "go get pinewood.dev/go. Context-aware calls and automatic retries."),
    ],
  },
]

// Every page in reading order, for Previous and Next.
const PAGES = DOCS.flatMap(function flat(item): readonly DocItem[] {
  return item.children ? item.children.flatMap(flat) : [item]
})

export default function TreeViewDocsNavExample() {
  const [current, setCurrent] = React.useState("verify-signatures")
  const [expanded, setExpanded] = React.useState(() => getTreeAncestorIds(DOCS, "verify-signatures"))
  const doc = findTreeItem(DOCS, current)!
  const section = getTreeAncestorIds(DOCS, current).map((id) => findTreeItem(DOCS, id)!.label)
  const at = PAGES.findIndex((p) => p.id === current)
  const prev = PAGES[at - 1]
  const next = PAGES[at + 1]

  function go(id: string) {
    setCurrent(id)
    // Open the sections above the page, keeping the ones the reader opened.
    setExpanded((open) => [...new Set([...open, ...getTreeAncestorIds(DOCS, id)])])
  }

  return (
    <div className="grid w-full max-w-3xl gap-6 md:grid-cols-[14rem_minmax(0,1fr)]">
      <nav aria-label="Documentation" className="min-w-0 md:border-e md:pe-4">
        <TreeView
          aria-label="Documentation pages"
          items={DOCS}
          selectionMode="none"
          current={current}
          expanded={expanded}
          onExpandedChange={setExpanded}
          onAction={(item, event) => {
            if (!item.href) return
            event.preventDefault()
            go(item.id)
          }}
          renderItem={(item, state) => (
            <TreeViewItemLabel className={state.isParent || state.current ? "text-foreground" : "text-muted-foreground"}>{item.label}</TreeViewItemLabel>
          )}
        />
      </nav>

      <article aria-labelledby="docs-nav-title" className="min-w-0">
        <p className="text-sm text-muted-foreground">{section.join(" / ")}</p>
        <h3 id="docs-nav-title" className="mt-1 text-xl font-semibold tracking-tight">
          {doc.label}
        </h3>
        <p className="mt-3 max-w-prose text-sm leading-6 text-muted-foreground">{doc.summary}</p>
        <div className="mt-6 flex flex-wrap gap-2 border-t pt-4">
          {prev ? (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<a href={prev.href} />}
              onClick={(event: React.MouseEvent) => {
                event.preventDefault()
                go(prev.id)
              }}
            >
              Previous: {prev.label}
            </Button>
          ) : null}
          {next ? (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<a href={next.href} />}
              onClick={(event: React.MouseEvent) => {
                event.preventDefault()
                go(next.id)
              }}
              className="ms-auto"
            >
              Next: {next.label}
            </Button>
          ) : null}
        </div>
      </article>
    </div>
  )
}
