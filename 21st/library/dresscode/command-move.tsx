"use client"

// "Move to project" in a popover. The command list filters the projects as you type; when nothing matches,
// a "Create" item offers the name you typed, so Enter makes a new project and moves the task there. The
// trigger shows where the task is now, and the popover returns focus to it when it closes.
import * as React from "react"
import { ChevronsUpDown, FolderClosed, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export default function CommandMoveExample() {
  const [projects, setProjects] = React.useState(["Website redesign", "Spring campaign", "Mobile app", "Support handbook"])
  const [project, setProject] = React.useState("Spring campaign")
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const name = query.trim()
  const exists = projects.some((p) => p.toLowerCase() === name.toLowerCase())

  function move(to: string) {
    if (!projects.includes(to)) setProjects((p) => [...p, to])
    setProject(to)
    setOpen(false)
    setQuery("")
  }

  return (
    <div className="grid w-full max-w-sm gap-3 rounded-xl border bg-card p-4 text-card-foreground">
      <div className="grid gap-1">
        <p className="font-medium">Write the launch email</p>
        <p className="text-sm text-muted-foreground">Due Tuesday, assigned to Maya</p>
      </div>
      <div className="flex items-center justify-between gap-3 border-t pt-3">
        <span id="command-move-label" className="text-sm text-muted-foreground">
          Project
        </span>
        <Popover
          open={open}
          onOpenChange={(o) => {
            setOpen(o)
            if (!o) setQuery("")
          }}
        >
          <PopoverTrigger render={<Button variant="outline" size="sm" aria-labelledby="command-move-label command-move-value" />}>
            <FolderClosed data-icon="inline-start" />
            <span id="command-move-value">{project}</span>
            <ChevronsUpDown data-icon="inline-end" className="opacity-50" />
          </PopoverTrigger>
          <PopoverContent align="end" className="w-64 p-0">
            <Command label="Move to project">
              <CommandInput placeholder="Find or create a project" value={query} onValueChange={setQuery} />
              <CommandList>
                <CommandEmpty className="py-3">No project called that.</CommandEmpty>
                <CommandGroup heading="Projects">
                  {projects.map((p) => (
                    <CommandItem key={p} value={p} data-checked={p === project} onSelect={() => move(p)}>
                      <FolderClosed />
                      {p}
                    </CommandItem>
                  ))}
                </CommandGroup>
                {name && !exists ? (
                  <>
                    <CommandSeparator />
                    <CommandGroup forceMount>
                      <CommandItem forceMount value={`create ${name}`} onSelect={() => move(name)}>
                        <Plus />
                        Create &ldquo;{name}&rdquo;
                      </CommandItem>
                    </CommandGroup>
                  </>
                ) : null}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
