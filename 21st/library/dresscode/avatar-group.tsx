"use client"

// Who a project is shared with: a stacked AvatarGroup with an AvatarGroupCount for the rest. Faces and "+5"
// mean little read out one by one, so the stack is hidden from screen readers and the sentence beside it
// names the people. The size switch shows the group following the avatars' size (sm, default, lg).
import * as React from "react"

import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const PHOTO = "https://dresscodeui.com/realestate"
const PEOPLE = [
  { name: "Elena Varga", initials: "EV", src: `${PHOTO}/agent-elena.webp` },
  { name: "Daniel Ortiz", initials: "DO", src: `${PHOTO}/agent-daniel.webp` },
  { name: "Priya Shah", initials: "PS", src: `${PHOTO}/agent-priya.webp` },
  { name: "Maya Lin", initials: "ML", src: `${PHOTO}/agent-maya.webp` },
]
const OTHERS = 5

type Size = "sm" | "default" | "lg"

export default function AvatarGroupExample() {
  const [size, setSize] = React.useState<Size>("default")

  return (
    <div className="grid w-full max-w-sm gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Spring campaign</CardTitle>
          <CardDescription>Shared with {PEOPLE.length + OTHERS} people</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-3">
          <AvatarGroup aria-hidden>
            {PEOPLE.map((p) => (
              <Avatar key={p.name} size={size}>
                <AvatarImage src={p.src} alt="" className="object-top" />
                <AvatarFallback>{p.initials}</AvatarFallback>
              </Avatar>
            ))}
            <AvatarGroupCount className="text-xs font-medium">+{OTHERS}</AvatarGroupCount>
          </AvatarGroup>
          <p className="text-sm text-muted-foreground">
            {PEOPLE[0].name}, {PEOPLE[1].name} and {PEOPLE.length - 2 + OTHERS} others
          </p>
        </CardContent>
        <CardFooter>
          <Button variant="outline" size="sm">
            Manage access
          </Button>
        </CardFooter>
      </Card>
      <ToggleGroup
        variant="outline"
        size="sm"
        spacing={0}
        value={[size]}
        onValueChange={(v) => v[0] && setSize(v[0] as Size)}
        aria-label="Avatar size"
        className="justify-self-center"
      >
        <ToggleGroupItem value="sm">Small</ToggleGroupItem>
        <ToggleGroupItem value="default">Default</ToggleGroupItem>
        <ToggleGroupItem value="lg">Large</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
