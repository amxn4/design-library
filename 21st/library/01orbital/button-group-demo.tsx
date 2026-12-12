"use client"

import { useState } from "react"
import {
  ArrowClockwiseIcon,
  ArrowCounterClockwiseIcon,
  CopyIcon,
  DotsThreeIcon,
  PaletteIcon,
  TrashIcon,
} from "@phosphor-icons/react/ssr"

import { DemoLabel } from "@/components/text/demo-label"
import { Text } from "@/components/text/text"
import { Button } from "@/components/ui/button"
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@/components/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// The copy: change text here, not in the markup.
const COPY = {
  undo: "Undo",
  redo: "Redo",
  preview: "Preview",
  share: "Share",
  more: "More options",
  duplicate: "Duplicate scene",
  palette: "Palette",
  deleteScene: "Delete scene",
  previewing: "Previewing Vesper dusk.",
  shared: "Share link copied.",
  duplicated: "Vesper dusk duplicated.",
  deleted: "Vesper dusk deleted.",
  views: ["Day", "Week", "Month"],
  zoom: "Zoom",
  captions: {
    toolbar:
      "Nested ButtonGroups: icon buttons, text buttons and a menu in one toolbar",
    vertical: "Orientation vertical",
    text: "ButtonGroupText and ButtonGroupSeparator",
  },
} as const

const PALETTES = [
  { label: "Warmth", value: "warmth" },
  { label: "Vesper", value: "vesper" },
  { label: "Graphite", value: "graphite" },
] as const

/** Button Group as a scene toolbar, a vertical stack and a group with a text
 * label and a separator, each captioned. */
export default function ButtonGroupDemo() {
  return (
    <div className="grid justify-items-start gap-8 p-6">
      <div className="grid gap-4">
        <SceneToolbar />
        <DemoLabel>{COPY.captions.toolbar}</DemoLabel>
      </div>
      <div className="grid justify-items-start gap-4">
        <ButtonGroup orientation="vertical" aria-label={COPY.zoom}>
          {COPY.views.map((view) => (
            <Button key={view} variant="outline">
              {view}
            </Button>
          ))}
        </ButtonGroup>
        <DemoLabel>{COPY.captions.vertical}</DemoLabel>
      </div>
      <div className="grid justify-items-start gap-4">
        <ButtonGroup>
          <ButtonGroupText>{COPY.zoom}</ButtonGroupText>
          <ButtonGroupSeparator />
          {COPY.views.map((view) => (
            <Button key={view} variant="outline">
              {view}
            </Button>
          ))}
        </ButtonGroup>
        <DemoLabel>{COPY.captions.text}</DemoLabel>
      </div>
    </div>
  )
}

// Undo and Redo step through palette changes, the view actions report what
// they did, and a menu holds the palette choice.
function SceneToolbar() {
  const [palette, setPalette] = useState<string>(PALETTES[0].value)
  // Palette history: Undo and Redo walk it.
  const [past, setPast] = useState<string[]>([])
  const [future, setFuture] = useState<string[]>([])
  const [status, setStatus] = useState("")
  const label = (value: string) =>
    PALETTES.find((item) => item.value === value)?.label ?? value

  const choose = (next: string) => {
    if (next === palette) return
    setPast([...past, palette])
    setFuture([])
    setPalette(next)
    setStatus(`Palette: ${label(next)}.`)
  }
  const undo = () => {
    const previous = past.at(-1)
    if (!previous) return
    setPast(past.slice(0, -1))
    setFuture([palette, ...future])
    setPalette(previous)
    setStatus(`Palette: ${label(previous)}.`)
  }
  const redo = () => {
    const [next, ...rest] = future
    if (!next) return
    setFuture(rest)
    setPast([...past, palette])
    setPalette(next)
    setStatus(`Palette: ${label(next)}.`)
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <ButtonGroup>
        <ButtonGroup>
          <Button
            variant="outline"
            size="icon"
            aria-label={COPY.undo}
            disabled={past.length === 0}
            onClick={undo}
          >
            <ArrowCounterClockwiseIcon />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label={COPY.redo}
            disabled={future.length === 0}
            onClick={redo}
          >
            <ArrowClockwiseIcon />
          </Button>
        </ButtonGroup>
        <ButtonGroup>
          <Button variant="outline" onClick={() => setStatus(COPY.previewing)}>
            {COPY.preview}
          </Button>
          <Button variant="outline" onClick={() => setStatus(COPY.shared)}>
            {COPY.share}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="outline" size="icon" aria-label={COPY.more} />
              }
            >
              <DotsThreeIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => setStatus(COPY.duplicated)}>
                  <CopyIcon />
                  {COPY.duplicate}
                </DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <PaletteIcon />
                    {COPY.palette}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuRadioGroup
                      value={palette}
                      onValueChange={choose}
                    >
                      {PALETTES.map((item) => (
                        <DropdownMenuRadioItem
                          key={item.value}
                          value={item.value}
                        >
                          {item.label}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => setStatus(COPY.deleted)}
                >
                  <TrashIcon />
                  {COPY.deleteScene}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
      </ButtonGroup>
      <Text size="sm" variant="muted" role="status">
        {status}
      </Text>
    </div>
  )
}
