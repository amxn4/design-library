"use client"

// A hiring pipeline where each candidate card is dragged by its grip (KanbanItemHandle), so the rest of
// the card can hold a menu. The menu's "Move to" items call moveItem() from useKanban(): the same move as
// a drag, with the announcement and focus kept on the card, for anyone who'd rather not drag (on a
// phone, or with a keyboard and no patience for arrow keys).
import * as React from "react"
import { EllipsisVertical } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHeader,
  KanbanItem,
  KanbanItemHandle,
  KanbanOverlay,
  useKanban,
  type KanbanValue,
} from "@/components/ui/kanban"

type Candidate = { id: string; name: string; initials: string; role: string; source: string; days: number }

const STAGES: Record<string, string> = { applied: "Applied", screen: "Phone screen", interview: "Interview", offer: "Offer" }

const START: KanbanValue<Candidate> = {
  applied: [
    { id: "c1", name: "Ana Ruiz", initials: "AR", role: "Product designer", source: "Referral", days: 2 },
    { id: "c2", name: "Tom Okafor", initials: "TO", role: "Backend engineer", source: "Careers page", days: 4 },
    { id: "c3", name: "Mei Tanaka", initials: "MT", role: "Product designer", source: "LinkedIn", days: 1 },
  ],
  screen: [{ id: "c4", name: "Lukas Brandt", initials: "LB", role: "Backend engineer", source: "Referral", days: 6 }],
  interview: [
    { id: "c5", name: "Sofia Marino", initials: "SM", role: "Support lead", source: "Careers page", days: 9 },
    { id: "c6", name: "Dev Patel", initials: "DP", role: "Backend engineer", source: "Agency", days: 12 },
  ],
  offer: [],
}

function CandidateCard({ candidate, stage }: { candidate: Candidate; stage: string }) {
  const { moveItem } = useKanban<Candidate>()
  return (
    <KanbanItem value={candidate.id} className="flex-row items-start gap-2 p-2.5">
      <KanbanItemHandle aria-label={`Drag ${candidate.name}`} className="mt-1.5" />
      <Avatar>
        <AvatarFallback>{candidate.initials}</AvatarFallback>
      </Avatar>
      <div className="grid min-w-0 flex-1 gap-0.5">
        <p className="truncate font-medium">{candidate.name}</p>
        <p className="truncate text-xs text-muted-foreground">{candidate.role}</p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Badge variant="outline">{candidate.source}</Badge>
          <span>{candidate.days}d in stage</span>
        </div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" size="icon-sm" className="-mr-1" aria-label={`Move ${candidate.name} to another stage`} />}
        >
          <EllipsisVertical />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Move to…</DropdownMenuLabel>
            {Object.entries(STAGES).map(([id, title]) => (
              <DropdownMenuItem key={id} disabled={id === stage} onClick={() => moveItem(candidate.id, id)}>
                {title}
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </KanbanItem>
  )
}

export default function KanbanHiringExample() {
  const [stages, setStages] = React.useState(START)

  return (
    <Kanban
      value={stages}
      onValueChange={setStages}
      getItemLabel={(candidate) => candidate.name}
      getColumnLabel={(stage) => STAGES[stage]}
    >
      <KanbanBoard aria-label="Candidates by stage">
        {Object.entries(stages).map(([stage, candidates]) => (
          <KanbanColumn key={stage} value={stage}>
            <KanbanColumnHeader>
              <span>{STAGES[stage]}</span>
              <span className="text-xs font-normal text-muted-foreground tabular-nums">{candidates.length}</span>
            </KanbanColumnHeader>
            <KanbanColumnContent>
              {candidates.map((candidate) => (
                <CandidateCard key={candidate.id} candidate={candidate} stage={stage} />
              ))}
              {candidates.length === 0 ? (
                <p className="m-auto px-2 text-center text-xs text-muted-foreground">Drag a candidate here or use Move to</p>
              ) : null}
            </KanbanColumnContent>
          </KanbanColumn>
        ))}
      </KanbanBoard>
      <KanbanOverlay />
    </Kanban>
  )
}
