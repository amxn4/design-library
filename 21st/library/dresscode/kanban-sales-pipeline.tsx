"use client"

// A sales pipeline: deals move through Qualified, Proposal, Negotiation and Won, and each stage has a win
// probability. Every column sums its deals, and the summary weighs the open ones by their stage. The
// value changes while a deal is dragged, not only at the drop, so the totals move with the card.
import * as React from "react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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

type Deal = { id: string; company: string; deal: string; amount: number; owner: string; closes: string }

const STAGES: Record<string, { title: string; probability: number }> = {
  qualified: { title: "Qualified", probability: 20 },
  proposal: { title: "Proposal", probability: 50 },
  negotiation: { title: "Negotiation", probability: 80 },
  won: { title: "Won", probability: 100 },
}

const START: KanbanValue<Deal> = {
  qualified: [
    { id: "d1", company: "Brightline Dental", deal: "12 seats, annual", amount: 8400, owner: "AK", closes: "Jan 20" },
    { id: "d2", company: "Harbor Freight Co-op", deal: "Fleet tracking pilot", amount: 15000, owner: "DM", closes: "Feb 3" },
  ],
  proposal: [
    { id: "d3", company: "Northwind Clinics", deal: "Scheduling for 6 sites", amount: 32000, owner: "AK", closes: "Jan 9" },
    { id: "d4", company: "Studio Calder", deal: "Team plan upgrade", amount: 4800, owner: "SR", closes: "Dec 19" },
  ],
  negotiation: [{ id: "d5", company: "Marlow & Finch", deal: "Enterprise, 3 years", amount: 54000, owner: "DM", closes: "Dec 22" }],
  won: [{ id: "d6", company: "Pinecrest Schools", deal: "District licence", amount: 21000, owner: "SR", closes: "Nov 28" }],
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
const short = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 })
const sum = (deals: Deal[]) => deals.reduce((total, deal) => total + deal.amount, 0)

export default function KanbanSalesPipelineExample() {
  const [stages, setStages] = React.useState(START)
  const open = Object.entries(stages).filter(([stage]) => stage !== "won")
  const openTotal = open.reduce((total, [, deals]) => total + sum(deals), 0)
  const weighted = open.reduce((total, [stage, deals]) => total + (sum(deals) * STAGES[stage].probability) / 100, 0)

  return (
    <div className="grid w-full gap-4">
      <dl className="grid grid-cols-3 gap-2 text-sm">
        {[
          ["Open pipeline", money.format(openTotal)],
          ["Weighted", money.format(weighted)],
          ["Won this quarter", money.format(sum(stages.won))],
        ].map(([label, value]) => (
          <div key={label} className="min-w-0 rounded-lg border p-3">
            <dt className="truncate text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-1 truncate text-base font-semibold tabular-nums sm:text-lg">{value}</dd>
          </div>
        ))}
      </dl>
      <Kanban
        value={stages}
        onValueChange={setStages}
        getItemLabel={(deal) => `${deal.company}, ${money.format(deal.amount)}`}
        getColumnLabel={(stage) => STAGES[stage].title}
      >
        <KanbanBoard aria-label="Deals by stage">
          {Object.entries(stages).map(([stage, deals]) => (
            <KanbanColumn key={stage} value={stage}>
              <KanbanColumnHeader className="flex-wrap justify-between gap-y-0">
                <span>
                  {STAGES[stage].title} <span className="font-normal text-muted-foreground">{STAGES[stage].probability}%</span>
                </span>
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  {deals.length} · {short.format(sum(deals))}
                </span>
              </KanbanColumnHeader>
              <KanbanColumnContent>
                {deals.map((deal) => (
                  <KanbanItem key={deal.id} value={deal.id} className="gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="leading-snug font-medium">{deal.company}</p>
                      <Avatar size="sm">
                        <AvatarFallback>{deal.owner}</AvatarFallback>
                      </Avatar>
                    </div>
                    <p className="text-xs text-muted-foreground">{deal.deal}</p>
                    <div className="mt-1 flex items-baseline justify-between gap-2">
                      <span className="font-semibold tabular-nums">{money.format(deal.amount)}</span>
                      <span className="text-xs text-muted-foreground">
                        {stage === "won" ? "Closed" : "Closes"} {deal.closes}
                      </span>
                    </div>
                  </KanbanItem>
                ))}
              </KanbanColumnContent>
            </KanbanColumn>
          ))}
        </KanbanBoard>
        <KanbanOverlay />
      </Kanban>
    </div>
  )
}
