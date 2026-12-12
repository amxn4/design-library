"use client"

import * as React from "react"
import { CaretUpDownIcon } from "@phosphor-icons/react/ssr"

import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

// The copy: change text here, not in the markup.
const COPY = {
  title: "Invoice 1042",
  toggle: "Toggle details",
  status: "Status",
  sent: "Paid",
} as const

const DETAILS = [
  { title: "License", body: "Studio, 5 seats" },
  { title: "Billed to", body: "Orbcore Studio, annual" },
] as const

/** A collapsible invoice card: the status stays visible, the details open on demand. */
export default function CollapsibleDemo() {
  const [isOpen, setIsOpen] = React.useState(false)

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="flex w-87.5 flex-col gap-2"
    >
      <div className="flex items-center justify-between gap-4 px-4">
        <h4 className="text-sm font-semibold">{COPY.title}</h4>
        <CollapsibleTrigger
          render={<Button variant="ghost" size="icon" className="size-8" />}
        >
          <CaretUpDownIcon />
          <span className="sr-only">{COPY.toggle}</span>
        </CollapsibleTrigger>
      </div>
      <div className="flex items-center justify-between rounded-md border px-4 py-2 text-sm">
        <span className="text-muted-foreground">{COPY.status}</span>
        <span className="font-medium">{COPY.sent}</span>
      </div>
      <CollapsibleContent className="flex flex-col gap-2">
        {DETAILS.map((detail) => (
          <div
            key={detail.title}
            className="rounded-md border px-4 py-2 text-sm"
          >
            <p className="font-medium">{detail.title}</p>
            <p className="text-muted-foreground">{detail.body}</p>
          </div>
        ))}
      </CollapsibleContent>
    </Collapsible>
  )
}
