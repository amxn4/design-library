"use client"

// Feature requests grouped by product area, where the columns are a ranking: sortableColumns lets you drag
// a whole column by the grip in its header (KanbanColumnHandle), or Tab to the grip, press Space and use
// the left and right arrow keys. Cards still move between columns as usual. The column order is the key
// order of the value, so the ranks in the headers follow along, and onColumnMove reports the drop.
import * as React from "react"
import { ThumbsUp } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHandle,
  KanbanColumnHeader,
  KanbanItem,
  KanbanOverlay,
  type KanbanColumnMove,
  type KanbanValue,
} from "@/components/ui/kanban"

type Request = { id: string; title: string; votes: number }

const AREAS: Record<string, string> = { mobile: "Mobile app", billing: "Billing", integrations: "Integrations", reports: "Reports" }

const START: KanbanValue<Request> = {
  mobile: [
    { id: "r1", title: "Offline mode for field notes", votes: 128 },
    { id: "r2", title: "Face ID sign-in", votes: 64 },
  ],
  billing: [
    { id: "r3", title: "Pay invoices by bank transfer", votes: 91 },
    { id: "r4", title: "Credit notes", votes: 23 },
  ],
  integrations: [
    { id: "r5", title: "Two-way Google Calendar sync", votes: 152 },
    { id: "r6", title: "Zapier triggers for new clients", votes: 47 },
    { id: "r7", title: "Slack alerts for overdue jobs", votes: 38 },
  ],
  reports: [{ id: "r8", title: "Export reports as PDF", votes: 75 }],
}

export default function KanbanReorderColumnsExample() {
  const [areas, setAreas] = React.useState(START)
  const [lastMove, setLastMove] = React.useState<KanbanColumnMove | null>(null)

  return (
    <div className="grid w-full gap-3">
      <p className="text-sm text-muted-foreground">Rank the areas for next quarter: the first column gets the most time.</p>
      <Kanban
        value={areas}
        onValueChange={setAreas}
        sortableColumns
        getItemLabel={(request) => request.title}
        getColumnLabel={(area) => AREAS[area]}
        onColumnMove={setLastMove}
      >
        <KanbanBoard aria-label="Feature requests by area">
          {Object.entries(areas).map(([area, requests], rank) => (
            <KanbanColumn key={area} value={area}>
              <KanbanColumnHeader className="gap-1.5">
                <KanbanColumnHandle className="-ml-1" />
                <span className="min-w-0 truncate">{AREAS[area]}</span>
                <Badge variant={rank === 0 ? "default" : "secondary"} className="ml-auto tabular-nums">
                  <span className="sr-only">Rank </span>#{rank + 1}
                </Badge>
              </KanbanColumnHeader>
              <KanbanColumnContent>
                {requests.map((request) => (
                  <KanbanItem key={request.id} value={request.id} className="flex-row items-start justify-between gap-3">
                    <p className="leading-snug font-medium">{request.title}</p>
                    <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums">
                      <ThumbsUp className="size-3.5" aria-hidden />
                      {request.votes}
                      <span className="sr-only">votes</span>
                    </span>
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
          ? `${AREAS[lastMove.column]} moved from rank ${lastMove.fromIndex + 1} to rank ${lastMove.toIndex + 1}.`
          : "Drag a column by the grip next to its name."}
      </p>
    </div>
  )
}
