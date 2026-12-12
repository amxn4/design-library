"use client"

import { useState } from "react"
import {
  CaretDownIcon,
  CheckIcon,
  ClockIcon,
  GlobeIcon,
  NotePencilIcon,
} from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const COPY = {
  title: "Spring launch announcement",
  description: "Edited 4 minutes ago by Maya Chen",
  more: "More publish options",
} as const

const ACTIONS = [
  {
    id: "publish",
    label: "Publish now",
    hint: "Goes live immediately",
    done: "Published to the blog",
    icon: GlobeIcon,
  },
  {
    id: "schedule",
    label: "Schedule for Monday",
    hint: "Mon, 9:00 AM Pacific",
    done: "Scheduled for Mon, 9:00 AM",
    icon: ClockIcon,
  },
  {
    id: "draft",
    label: "Save as draft",
    hint: "Only your team can see it",
    done: "Saved as draft",
    icon: NotePencilIcon,
  },
] as const

type ActionId = (typeof ACTIONS)[number]["id"]

export default function ButtonSplitPublish() {
  const [actionId, setActionId] = useState<ActionId>("publish")
  const [result, setResult] = useState<string | null>(null)
  const action = ACTIONS.find((a) => a.id === actionId) ?? ACTIONS[0]

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>{COPY.title}</CardTitle>
        <CardDescription>{COPY.description}</CardDescription>
      </CardHeader>
      <div className="flex items-center justify-between gap-3 px-6 pb-6">
        <p
          className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground"
          aria-live="polite"
        >
          {result ? (
            <>
              <CheckIcon className="size-4 shrink-0 text-foreground" />
              <span className="truncate">{result}</span>
            </>
          ) : (
            <span className="truncate">{action.hint}</span>
          )}
        </p>
        <ButtonGroup className="shrink-0">
          <Button onClick={() => setResult(action.done)}>
            <action.icon data-icon="inline-start" />
            {action.label}
          </Button>
          {/* The menu is a portalled DropdownMenu, so it opens where there
              is room and is never cut off by a clipping parent. */}
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button size="icon" aria-label={COPY.more} />}
            >
              <CaretDownIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuRadioGroup
                value={actionId}
                onValueChange={(value) => {
                  setActionId(value as ActionId)
                  setResult(null)
                }}
              >
                {ACTIONS.map((a) => (
                  <DropdownMenuRadioItem
                    key={a.id}
                    value={a.id}
                    // Picking an action closes the menu, unlike a setting.
                    closeOnClick
                    className="items-start"
                  >
                    <a.icon className="mt-0.5 text-muted-foreground" />
                    <span className="flex-1">
                      <span className="block">{a.label}</span>
                      <span className="block text-xs font-normal text-muted-foreground">
                        {a.hint}
                      </span>
                    </span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </ButtonGroup>
      </div>
    </Card>
  )
}
