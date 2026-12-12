"use client"

// Cards you add and remove: each column ends in "Add card", which opens a field (Enter adds and keeps it
// open for the next one, Escape closes it and returns to the button). A card's title is its drag handle
// (KanbanItemHandle with children), which leaves room for a menu with Delete; after a delete, focus goes
// to the next card, or back to the column's Add card button.
import * as React from "react"
import { Ellipsis, Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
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

type Card = { id: string; text: string }

const COLUMNS: Record<string, string> = { order: "To order", ordered: "Ordered", delivered: "Delivered" }

const START: KanbanValue<Card> = {
  order: [
    { id: "k1", text: "Oak worktop, 3 m" },
    { id: "k2", text: "Brass cabinet handles × 14" },
    { id: "k3", text: "Under-cabinet LED strip" },
  ],
  ordered: [
    { id: "k4", text: "Induction hob, 4 zones" },
    { id: "k5", text: "Sage green wall tiles, 6 m²" },
  ],
  delivered: [{ id: "k6", text: "Ceramic sink with drainer" }],
}

function CardMenu({ card, onDelete }: { card: Card; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-xs" aria-label={`Options for ${card.text}`} />}>
        <Ellipsis />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36">
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <Trash2 />
          Delete card
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function AddCard({ column, onAdd }: { column: string; onAdd: (text: string) => void }) {
  const [open, setOpen] = React.useState(false)
  const [text, setText] = React.useState("")
  const input = React.useRef<HTMLInputElement>(null)
  const button = React.useRef<HTMLButtonElement>(null)
  const returnFocus = React.useRef(false)

  React.useEffect(() => {
    if (open) input.current?.focus()
    else if (returnFocus.current) button.current?.focus()
    returnFocus.current = false
  }, [open])

  function close() {
    returnFocus.current = true
    setOpen(false)
    setText("")
  }

  if (!open) {
    return (
      <Button
        ref={button}
        id={`add-cards-add-${column}`}
        variant="ghost"
        size="sm"
        className="justify-start text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <Plus data-icon="inline-start" />
        Add card
      </Button>
    )
  }
  return (
    <form
      className="grid gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        if (!text.trim()) return
        onAdd(text.trim())
        setText("")
      }}
    >
      <Input
        ref={input}
        id={`add-cards-input-${column}`}
        aria-label={`New card in ${COLUMNS[column]}`}
        placeholder="What needs doing?"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") close()
        }}
        className="bg-background"
      />
      <div className="flex gap-1.5">
        <Button type="submit" size="sm">
          Add
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={close}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

/** Delete one card, say so, and put focus somewhere sensible: the next card, the one before, or Add card. */
function useDeleteCard(setColumns: React.Dispatch<React.SetStateAction<KanbanValue<Card>>>) {
  const { value, announce } = useKanban<Card>()
  return (column: string, card: Card) => {
    const cards = value[column]
    const index = cards.findIndex((c) => c.id === card.id)
    const neighbour = cards[index + 1] ?? cards[index - 1]
    setColumns((current) => ({ ...current, [column]: current[column].filter((c) => c.id !== card.id) }))
    announce(`Deleted ${card.text}.`)
    window.setTimeout(() => {
      const target = neighbour
        ? document.querySelector<HTMLElement>(`[data-slot="kanban-item"][data-id="${neighbour.id}"] [data-slot="kanban-item-handle"]`)
        : document.getElementById(`add-cards-add-${column}`)
      target?.focus()
    }, 50)
  }
}

function Columns({ columns, setColumns }: { columns: KanbanValue<Card>; setColumns: React.Dispatch<React.SetStateAction<KanbanValue<Card>>> }) {
  const deleteCard = useDeleteCard(setColumns)
  const { announce } = useKanban()
  const nextId = React.useRef(100)
  return (
    <KanbanBoard aria-label="Kitchen refit">
      {Object.entries(columns).map(([column, cards]) => (
        <KanbanColumn key={column} value={column}>
          <KanbanColumnHeader>
            <span>{COLUMNS[column]}</span>
            <span className="text-xs font-normal text-muted-foreground tabular-nums">{cards.length}</span>
          </KanbanColumnHeader>
          <KanbanColumnContent className="min-h-12">
            {cards.map((card) => (
              <KanbanItem key={card.id} value={card.id} className="flex-row items-start gap-1 py-2 pr-1.5">
                <KanbanItemHandle className="flex-1 self-stretch py-0.5 leading-snug">{card.text}</KanbanItemHandle>
                <CardMenu card={card} onDelete={() => deleteCard(column, card)} />
              </KanbanItem>
            ))}
          </KanbanColumnContent>
          <AddCard
            column={column}
            onAdd={(text) => {
              nextId.current += 1
              setColumns((current) => ({ ...current, [column]: [...current[column], { id: `k${nextId.current}`, text }] }))
              announce(`Added ${text} to ${COLUMNS[column]}.`)
            }}
          />
        </KanbanColumn>
      ))}
    </KanbanBoard>
  )
}

export default function KanbanAddCardsExample() {
  const [columns, setColumns] = React.useState(START)
  return (
    <Kanban
      value={columns}
      onValueChange={setColumns}
      getItemLabel={(card) => card.text}
      getColumnLabel={(column) => COLUMNS[column]}
    >
      <Columns columns={columns} setColumns={setColumns} />
      <KanbanOverlay />
    </Kanban>
  )
}
