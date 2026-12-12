"use client"

import { useState } from "react"
import { PlusIcon } from "@phosphor-icons/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"

const COPY = {
  title: "Launch checklist",
  description: "Release 4.2 goes out Friday",
  add: "Add task",
  done: "complete",
  placeholder: "New task name",
  save: "Save",
  cancel: "Cancel",
  newOwner: "You",
} as const

type Task = {
  id: string
  label: string
  owner: string
  done: boolean
}

const TASKS: Task[] = [
  { id: "notes", label: "Write release notes", owner: "Mina", done: true },
  { id: "qa", label: "Run regression suite", owner: "Tobias", done: true },
  { id: "docs", label: "Update migration guide", owner: "Ines", done: false },
  {
    id: "flag",
    label: "Flip the rollout flag to 10%",
    owner: "Mina",
    done: false,
  },
  {
    id: "comms",
    label: "Notify enterprise customers",
    owner: "Ravi",
    done: false,
  },
]

export default function TaskChecklist() {
  const [tasks, setTasks] = useState<Task[]>(TASKS)
  const [done, setDone] = useState<string[]>(
    TASKS.filter((task) => task.done).map((task) => task.id)
  )
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState("")
  const percent = Math.round((done.length / tasks.length) * 100)

  function addTask() {
    const label = draft.trim()
    if (!label) return
    setTasks((current) => [
      ...current,
      { id: `new-${current.length}`, label, owner: COPY.newOwner, done: false },
    ])
    setDraft("")
    setAdding(false)
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>{COPY.title}</CardTitle>
        <CardDescription>{COPY.description}</CardDescription>
        <CardAction>
          <Badge variant="secondary">
            {percent}% {COPY.done}
          </Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Progress value={percent} aria-label={COPY.title} />
        <ul className="flex flex-col gap-1">
          {tasks.map((task) => {
            const checked = done.includes(task.id)
            return (
              <li key={task.id}>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2 hover:bg-muted/60">
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(value) =>
                      setDone((current) =>
                        value
                          ? [...current, task.id]
                          : current.filter((id) => id !== task.id)
                      )
                    }
                  />
                  <span
                    className={
                      checked
                        ? "flex-1 text-sm text-muted-foreground line-through"
                        : "flex-1 text-sm"
                    }
                  >
                    {task.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {task.owner}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </CardContent>
      <CardFooter>
        {adding ? (
          <form
            className="flex w-full items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              addTask()
            }}
          >
            <Input
              autoFocus
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={COPY.placeholder}
              aria-label={COPY.placeholder}
            />
            <Button type="submit" size="sm" disabled={!draft.trim()}>
              {COPY.save}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setDraft("")
                setAdding(false)
              }}
            >
              {COPY.cancel}
            </Button>
          </form>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setAdding(true)}>
            <PlusIcon data-icon="inline-start" />
            {COPY.add}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
