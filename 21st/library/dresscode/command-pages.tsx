"use client"

// Pages inside one command menu. "Change status" and "Assign to" open a second list in the same box, with
// a badge above the input that says where you are (and the input's label changes with it); Backspace in
// an empty input, Escape or the Back item goes up a level. Choosing a status or a person applies it to
// the issue and starts again at the top.
import * as React from "react"
import { ArrowLeft, Circle, CircleCheck, CircleDashed, CircleDot, Tag, UserRound } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"

type Page = "root" | "status" | "assignee"

const STATUSES = [
  { label: "Backlog", Icon: CircleDashed },
  { label: "To do", Icon: Circle },
  { label: "In progress", Icon: CircleDot },
  { label: "Done", Icon: CircleCheck },
]
const PEOPLE = ["Priya Shah", "Daniel Ortiz", "Elena Varga"]
const TITLE: Record<Page, string> = { root: "", status: "Status", assignee: "Assign to" }

export default function CommandPagesExample() {
  const [page, setPage] = React.useState<Page>("root")
  const [search, setSearch] = React.useState("")
  const [status, setStatus] = React.useState("To do")
  const [assignee, setAssignee] = React.useState("Priya Shah")

  function go(p: Page) {
    setPage(p)
    setSearch("")
  }

  return (
    <div className="grid w-full max-w-sm gap-3">
      <div className="rounded-lg border px-3 py-2 text-sm">
        <p className="font-medium">ENG-412 Export fails on large reports</p>
        <p className="text-muted-foreground">
          {status} <span aria-hidden>·</span> {assignee}
        </p>
      </div>
      <Command
        label={page === "root" ? "Issue actions" : TITLE[page]}
        className="rounded-xl! border shadow-sm"
        onKeyDown={(e) => {
          if (page !== "root" && (e.key === "Escape" || (e.key === "Backspace" && !search))) {
            e.preventDefault()
            go("root")
          }
        }}
      >
        {page !== "root" ? (
          <div className="px-2 pt-2">
            <Badge variant="outline">{TITLE[page]}</Badge>
          </div>
        ) : null}
        <CommandInput placeholder={page === "root" ? "What do you want to do?" : page === "status" ? "Pick a status" : "Pick a person"} value={search} onValueChange={setSearch} />
        <CommandList>
          <CommandEmpty>Nothing matches.</CommandEmpty>
          {page === "root" ? (
            <CommandGroup heading="ENG-412">
              <CommandItem onSelect={() => go("status")}>
                <Tag />
                Change status
              </CommandItem>
              <CommandItem onSelect={() => go("assignee")}>
                <UserRound />
                Assign to
              </CommandItem>
            </CommandGroup>
          ) : (
            <>
              <CommandGroup heading={TITLE[page]}>
                {page === "status"
                  ? STATUSES.map(({ label, Icon }) => (
                      <CommandItem
                        key={label}
                        data-checked={label === status}
                        onSelect={() => {
                          setStatus(label)
                          go("root")
                        }}
                      >
                        <Icon />
                        {label}
                      </CommandItem>
                    ))
                  : PEOPLE.map((p) => (
                      <CommandItem
                        key={p}
                        data-checked={p === assignee}
                        onSelect={() => {
                          setAssignee(p)
                          go("root")
                        }}
                      >
                        <UserRound />
                        {p}
                      </CommandItem>
                    ))}
              </CommandGroup>
              <CommandGroup>
                <CommandItem value="back" onSelect={() => go("root")}>
                  <ArrowLeft />
                  Back
                </CommandItem>
              </CommandGroup>
            </>
          )}
        </CommandList>
      </Command>
    </div>
  )
}
