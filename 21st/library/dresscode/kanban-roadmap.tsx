"use client"

// A sprint's task board: To do, In progress, Review and Done, each with its count. Cards carry labels,
// a due date and the assignee. Drag a card within a column or to another one (or Tab to it, Space to pick
// it up, arrow keys, Space to drop); onMove fires once, at the drop, and the line under the board says
// what moved, which is where you would save it.
import * as React from "react"
import { CalendarDays } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHeader,
  KanbanItem,
  KanbanOverlay,
  type KanbanMove,
  type KanbanValue,
} from "@/components/ui/kanban"

type Label = "Bug" | "Feature" | "Design" | "Docs"
type Task = { id: string; title: string; labels: Label[]; due: string; assignee: keyof typeof PEOPLE }

const PEOPLE = {
  maya: { name: "Maya Chen", initials: "MC" },
  jonas: { name: "Jonas Weber", initials: "JW" },
  priya: { name: "Priya Nair", initials: "PN" },
  leo: { name: "Leo Martins", initials: "LM" },
}

const COLUMNS: Record<string, string> = { todo: "To do", doing: "In progress", review: "Review", done: "Done" }

const LABEL_VARIANT = { Bug: "destructive", Feature: "secondary", Design: "outline", Docs: "outline" } as const

const START: KanbanValue<Task> = {
  todo: [
    { id: "t1", title: "Fix the login redirect loop on Safari", labels: ["Bug"], due: "Dec 9", assignee: "jonas" },
    { id: "t2", title: "Export invoices as CSV", labels: ["Feature"], due: "Dec 12", assignee: "priya" },
    { id: "t3", title: "Empty state for the reports page", labels: ["Design"], due: "Dec 15", assignee: "maya" },
  ],
  doing: [
    { id: "t4", title: "Two-factor sign-in with an authenticator app", labels: ["Feature"], due: "Dec 10", assignee: "leo" },
    { id: "t5", title: "Timezone shown wrong on scheduled emails", labels: ["Bug"], due: "Dec 8", assignee: "jonas" },
  ],
  review: [{ id: "t6", title: "API guide: webhooks and retries", labels: ["Docs"], due: "Dec 11", assignee: "priya" }],
  done: [
    { id: "t7", title: "New pricing table", labels: ["Design", "Feature"], due: "Dec 4", assignee: "maya" },
    { id: "t8", title: "Search ignores accents", labels: ["Bug"], due: "Dec 3", assignee: "leo" },
  ],
}

export default function KanbanRoadmapExample() {
  const [columns, setColumns] = React.useState(START)
  const [lastMove, setLastMove] = React.useState<KanbanMove<Task> | null>(null)

  return (
    <div className="grid w-full gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-base font-semibold">Sprint 24 · Billing</h2>
        <p className="text-sm text-muted-foreground">Dec 2 to Dec 15</p>
      </div>
      <Kanban
        value={columns}
        onValueChange={setColumns}
        getItemLabel={(task) => task.title}
        getColumnLabel={(column) => COLUMNS[column]}
        onMove={setLastMove}
      >
        <KanbanBoard aria-label="Sprint 24 tasks">
          {Object.entries(columns).map(([column, tasks]) => (
            <KanbanColumn key={column} value={column}>
              <KanbanColumnHeader>
                <span>{COLUMNS[column]}</span>
                <Badge variant="secondary" className="tabular-nums">
                  {tasks.length}
                </Badge>
              </KanbanColumnHeader>
              <KanbanColumnContent>
                {tasks.map((task) => (
                  <KanbanItem key={task.id} value={task.id}>
                    <div className="flex flex-wrap gap-1">
                      {task.labels.map((label) => (
                        <Badge key={label} variant={LABEL_VARIANT[label]}>
                          {label}
                        </Badge>
                      ))}
                    </div>
                    <p className="leading-snug font-medium">{task.title}</p>
                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="size-3.5" aria-hidden />
                        <span className="sr-only">Due</span>
                        {task.due}
                      </span>
                      <Avatar size="sm" title={PEOPLE[task.assignee].name}>
                        <AvatarFallback>
                          <span aria-hidden>{PEOPLE[task.assignee].initials}</span>
                          <span className="sr-only">Assigned to {PEOPLE[task.assignee].name}</span>
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </KanbanItem>
                ))}
              </KanbanColumnContent>
            </KanbanColumn>
          ))}
        </KanbanBoard>
        <KanbanOverlay />
      </Kanban>
      <p className="text-sm text-muted-foreground">
        {lastMove
          ? `Saved: “${lastMove.item.title}” is now in ${COLUMNS[lastMove.to]}, position ${lastMove.toIndex + 1}.`
          : "Drag a card, or Tab to one and press Space to pick it up."}
      </p>
    </div>
  )
}
