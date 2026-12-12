"use client"

import * as React from "react"

import { SelectableBadge } from "@/components/mizzle/primitives/badge"

const TOPICS = [
  "Design systems",
  "Accessibility",
  "Typography",
  "Motion",
  "CSS",
  "TypeScript",
]

export default function BadgeSelectableDemo() {
  const [chosen, setChosen] = React.useState(
    () => new Set(["Accessibility", "Motion"])
  )

  const toggle = (topic: string, checked: boolean) =>
    setChosen((current) => {
      const next = new Set(current)
      if (checked) next.add(topic)
      else next.delete(topic)
      return next
    })

  return (
    <div
      role="group"
      aria-label="Topics"
      className="flex w-[420px] max-w-full flex-wrap gap-2"
    >
      {TOPICS.map((topic) => (
        <SelectableBadge
          key={topic}
          name="topics"
          value={topic}
          checked={chosen.has(topic)}
          onCheckedChange={(checked) => toggle(topic, checked)}
        >
          {topic}
        </SelectableBadge>
      ))}
    </div>
  )
}
