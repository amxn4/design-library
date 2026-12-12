"use client"

// A small sprint board inside a Card, the kind that sits on a dashboard: three narrow columns, cards that
// are just a title and their points, and a progress bar that counts the points in Done. The columns get a
// narrower width through className; on a phone the board still scrolls sideways inside the card.
import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHeader,
  KanbanItem,
  KanbanOverlay,
  type KanbanValue,
} from "@/components/ui/kanban"

type Story = { id: string; title: string; points: number }

const COLUMNS: Record<string, string> = { todo: "To do", doing: "Doing", done: "Done" }

const START: KanbanValue<Story> = {
  todo: [
    { id: "p1", title: "Saved searches", points: 5 },
    { id: "p2", title: "Bulk archive", points: 3 },
  ],
  doing: [
    { id: "p3", title: "CSV import mapping", points: 8 },
    { id: "p4", title: "Trial expiry email", points: 2 },
  ],
  done: [
    { id: "p5", title: "Team invites", points: 5 },
    { id: "p6", title: "Audit log filters", points: 3 },
  ],
}

const points = (stories: Story[]) => stories.reduce((total, story) => total + story.points, 0)

export default function KanbanCompactExample() {
  const [columns, setColumns] = React.useState(START)
  const total = points(Object.values(columns).flat())
  const done = points(columns.done)

  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Sprint 14</CardTitle>
        <CardDescription>Ends Friday · 4 days left</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Progress value={Math.round((done / total) * 100)}>
          <ProgressLabel>
            {done} of {total} points done
          </ProgressLabel>
          <ProgressValue />
        </Progress>
        <Kanban
          value={columns}
          onValueChange={setColumns}
          getItemLabel={(story) => `${story.title}, ${story.points} points`}
          getColumnLabel={(column) => COLUMNS[column]}
        >
          <KanbanBoard aria-label="Sprint 14 stories" className="gap-2">
            {Object.entries(columns).map(([column, stories]) => (
              <KanbanColumn key={column} value={column} className="w-40 gap-1.5 rounded-lg p-1.5 sm:min-w-0">
                <KanbanColumnHeader className="min-h-6 text-xs">
                  <span>{COLUMNS[column]}</span>
                  <span className="font-normal text-muted-foreground tabular-nums">{points(stories)} pts</span>
                </KanbanColumnHeader>
                <KanbanColumnContent className="min-h-14 gap-1.5">
                  {stories.map((story) => (
                    <KanbanItem key={story.id} value={story.id} className="flex-row items-center justify-between gap-2 p-2 text-xs">
                      <span className="min-w-0 leading-snug font-medium">{story.title}</span>
                      <Badge variant="secondary" className="tabular-nums">
                        {story.points}
                      </Badge>
                    </KanbanItem>
                  ))}
                </KanbanColumnContent>
              </KanbanColumn>
            ))}
          </KanbanBoard>
          <KanbanOverlay />
        </Kanban>
      </CardContent>
    </Card>
  )
}
