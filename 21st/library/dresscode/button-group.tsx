"use client"

// Four everyday button groups: a split button (the main action and a menu of the others), a zoom control
// with its level between the buttons, a pager and a text-alignment set. ButtonGroup joins the borders and
// corners and has role="group"; each one gets an aria-label.
import * as React from "react"
import { AlignCenter, AlignLeft, AlignRight, ChevronDown, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const ALIGN = [
  { id: "left", label: "Align left", Icon: AlignLeft },
  { id: "center", label: "Align center", Icon: AlignCenter },
  { id: "right", label: "Align right", Icon: AlignRight },
]

export default function ButtonGroupExample() {
  const [merge, setMerge] = React.useState("Merge pull request")
  const [zoom, setZoom] = React.useState(100)
  const [page, setPage] = React.useState(3)
  const [align, setAlign] = React.useState("left")

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-5">
      <ButtonGroup aria-label="Merge">
        <Button>{merge}</Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button size="icon" aria-label="More merge options" />}>
            <ChevronDown />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {["Merge pull request", "Squash and merge", "Rebase and merge"].map((m) => (
              <DropdownMenuItem key={m} onClick={() => setMerge(m)}>
                {m}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </ButtonGroup>

      <div className="flex flex-wrap items-center gap-4">
        <ButtonGroup aria-label="Zoom">
          <Button variant="outline" size="icon" aria-label="Zoom out" disabled={zoom <= 50} onClick={() => setZoom((z) => z - 25)}>
            <Minus />
          </Button>
          <ButtonGroupText className="w-16 justify-center tabular-nums" aria-live="polite">
            {zoom}%
          </ButtonGroupText>
          <Button variant="outline" size="icon" aria-label="Zoom in" disabled={zoom >= 200} onClick={() => setZoom((z) => z + 25)}>
            <Plus />
          </Button>
        </ButtonGroup>

        <ButtonGroup aria-label="Text alignment">
          {ALIGN.map(({ id, label, Icon }) => (
            <Button
              key={id}
              variant="outline"
              size="icon"
              aria-label={label}
              aria-pressed={align === id}
              onClick={() => setAlign(id)}
              className="aria-pressed:bg-muted aria-pressed:text-foreground"
            >
              <Icon />
            </Button>
          ))}
        </ButtonGroup>
      </div>

      <ButtonGroup aria-label="Pages">
        <Button variant="outline" size="icon" aria-label="Previous page" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
          <ChevronLeft />
        </Button>
        <ButtonGroupText className="tabular-nums">Page {page} of 8</ButtonGroupText>
        <Button variant="outline" size="icon" aria-label="Next page" disabled={page === 8} onClick={() => setPage((p) => p + 1)}>
          <ChevronRight />
        </Button>
      </ButtonGroup>
    </div>
  )
}
