"use client"

// An editorial board with work-in-progress limits: Writing takes three stories at a time and Editing
// two. canMove refuses a card for a full column, so while one hovers there the column turns red, the card
// stays where it was, and screen readers hear why (announcements.refused). Moves inside a column, or into
// a column with room, always work. The header shows each limit as "3 / 3".
import * as React from "react"
import { FileText } from "lucide-react"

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
  type KanbanValue,
} from "@/components/ui/kanban"
import { cn } from "@/lib/utils"

type Story = { id: string; title: string; section: string; words: number; author: string }

const COLUMNS: Record<string, { title: string; limit?: number }> = {
  ideas: { title: "Ideas" },
  writing: { title: "Writing", limit: 3 },
  editing: { title: "Editing", limit: 2 },
  published: { title: "Published" },
}

const START: KanbanValue<Story> = {
  ideas: [
    { id: "s1", title: "What a four-day week did to a 40-person agency", section: "Work", words: 0, author: "RB" },
    { id: "s2", title: "The best e-bikes for steep cities", section: "Reviews", words: 0, author: "TK" },
  ],
  writing: [
    { id: "s3", title: "Inside the night shift at a parcel hub", section: "Features", words: 1850, author: "AO" },
    { id: "s4", title: "Rent caps, one year on", section: "News", words: 920, author: "RB" },
    { id: "s5", title: "How to read a nutrition label", section: "Guides", words: 1300, author: "SL" },
  ],
  editing: [{ id: "s6", title: "The bakery that opens at 4 a.m.", section: "Features", words: 2400, author: "TK" }],
  published: [{ id: "s7", title: "Ten quiet beaches within two hours of the city", section: "Travel", words: 1600, author: "SL" }],
}

export default function KanbanWipLimitsExample() {
  const [columns, setColumns] = React.useState(START)

  return (
    <div className="grid w-full gap-3">
      <Kanban
        value={columns}
        onValueChange={setColumns}
        getItemLabel={(story) => story.title}
        getColumnLabel={(column) => COLUMNS[column].title}
        canMove={({ from, to, value }) => {
          const limit = COLUMNS[to].limit
          return from === to || limit === undefined || value[to].length < limit
        }}
        announcements={{
          refused: ({ label, column, target }) => {
            const limit = Object.values(COLUMNS).find((c) => c.title === target)?.limit
            return `${target} is full with ${limit} of ${limit} stories. ${label} stays in ${column}.`
          },
        }}
      >
        <KanbanBoard aria-label="Stories in progress">
          {Object.entries(columns).map(([column, stories]) => {
            const { title, limit } = COLUMNS[column]
            const full = limit !== undefined && stories.length >= limit
            return (
              <KanbanColumn key={column} value={column}>
                <KanbanColumnHeader>
                  <span>{title}</span>
                  <Badge variant={full ? "destructive" : "secondary"} className="tabular-nums">
                    <span aria-hidden>{limit ? `${stories.length} / ${limit}` : stories.length}</span>
                    <span className="sr-only">
                      {limit ? `${stories.length} of ${limit} stories${full ? ", full" : ""}` : `${stories.length} stories`}
                    </span>
                  </Badge>
                </KanbanColumnHeader>
                <KanbanColumnContent>
                  {stories.map((story) => (
                    <KanbanItem key={story.id} value={story.id}>
                      <Badge variant="outline">{story.section}</Badge>
                      <p className="leading-snug font-medium">{story.title}</p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className={cn("flex items-center gap-1 tabular-nums", story.words === 0 && "italic")}>
                          <FileText className="size-3.5" aria-hidden />
                          {story.words ? `${story.words.toLocaleString("en-US")} words` : "Not started"}
                        </span>
                        <Avatar size="sm">
                          <AvatarFallback>{story.author}</AvatarFallback>
                        </Avatar>
                      </div>
                    </KanbanItem>
                  ))}
                  {stories.length === 0 ? <p className="m-auto px-2 text-center text-xs text-muted-foreground">No stories</p> : null}
                </KanbanColumnContent>
              </KanbanColumn>
            )
          })}
        </KanbanBoard>
        <KanbanOverlay />
      </Kanban>
      <p className="text-sm text-muted-foreground">
        Writing holds 3 stories and Editing 2. A full column won’t take another until one moves on.
      </p>
    </div>
  )
}
