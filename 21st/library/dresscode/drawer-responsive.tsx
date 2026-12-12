"use client"

// The same "Move to folder" picker as a centered Dialog on desktop and a bottom Drawer on phones, where it's
// easier to reach with a thumb. A small useMediaQuery hook (matchMedia through useSyncExternalStore) picks
// one; the open state, the choice and the content are shared, so resizing the window just swaps the shell.
import * as React from "react"
import { Folder, FolderInput } from "lucide-react"

import { Button } from "@/components/ui/button"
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
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

const FOLDERS = [
  { id: "clients", name: "Clients", count: 24 },
  { id: "contracts", name: "Contracts", count: 9 },
  { id: "invoices-2026", name: "Invoices 2026", count: 61 },
  { id: "archive", name: "Archive", count: 312 },
]

function useMediaQuery(query: string) {
  return React.useSyncExternalStore(
    (onChange) => {
      const m = window.matchMedia(query)
      m.addEventListener("change", onChange)
      return () => m.removeEventListener("change", onChange)
    },
    () => window.matchMedia(query).matches,
    () => true,
  )
}

export default function DrawerResponsiveExample() {
  const isDesktop = useMediaQuery("(min-width: 768px)")
  const [open, setOpen] = React.useState(false)
  const [choice, setChoice] = React.useState("contracts")
  const [folder, setFolder] = React.useState("Clients")

  const title = "Move to folder"
  const description = "Fieldnote-contract-v3.pdf, 412 KB"
  const triggerLabel = (
    <>
      <FolderInput data-icon="inline-start" />
      Move
    </>
  )
  const picker = (
    <RadioGroup aria-label="Folder" value={choice} onValueChange={(v) => setChoice(String(v))} className="gap-1">
      {FOLDERS.map((f) => (
        <Label key={f.id} className="h-11 gap-3 rounded-lg border px-3 font-normal has-data-checked:border-primary has-data-checked:bg-muted/60">
          <RadioGroupItem value={f.id} />
          <Folder className="size-4 text-muted-foreground" aria-hidden />
          <span className="flex-1">{f.name}</span>
          <span className="text-xs text-muted-foreground tabular-nums">{f.count} files</span>
        </Label>
      ))}
    </RadioGroup>
  )
  const move = () => {
    setFolder(FOLDERS.find((f) => f.id === choice)?.name ?? folder)
    setOpen(false)
  }

  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border p-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">Fieldnote-contract-v3.pdf</p>
        <p className="truncate text-xs text-muted-foreground" aria-live="polite">
          In {folder}
        </p>
      </div>
      {isDesktop ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button variant="outline" />}>{triggerLabel}</DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
            {picker}
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <Button onClick={move}>Move here</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer open={open} onOpenChange={setOpen} showSwipeHandle>
          <DrawerTrigger render={<Button variant="outline" />}>{triggerLabel}</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{title}</DrawerTitle>
              <DrawerDescription>{description}</DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">{picker}</div>
            <DrawerFooter>
              <Button onClick={move}>Move here</Button>
              <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  )
}
