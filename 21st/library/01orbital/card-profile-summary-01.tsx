"use client"

import { useState } from "react"
import { PencilSimpleIcon } from "@phosphor-icons/react"

import { Text } from "@/components/text/text"
import { Title } from "@/components/title/title"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

const COPY = {
  name: "Priya Nair",
  role: "Product designer, Lisbon",
  bio: "Designing calm tools for small teams. Currently rebuilding onboarding.",
  follow: "Follow",
  following: "Following",
  edit: "Edit profile",
  save: "Save",
  cancel: "Cancel",
  nameLabel: "Name",
  bioLabel: "Bio",
} as const

const STATS = [
  { label: "Projects", value: 24 },
  { label: "Followers", value: 1280 },
  { label: "Following", value: 312 },
] as const

export default function ProfileSummary() {
  const [following, setFollowing] = useState(false)
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState<string>(COPY.name)
  const [bio, setBio] = useState<string>(COPY.bio)
  const [draftName, setDraftName] = useState(name)
  const [draftBio, setDraftBio] = useState(bio)
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  function startEditing() {
    setDraftName(name)
    setDraftBio(bio)
    setEditing(true)
  }

  function save() {
    setName(draftName.trim() || name)
    setBio(draftBio.trim())
    setEditing(false)
  }

  return (
    <Card className="mx-auto w-full max-w-sm">
      <CardContent className="flex flex-col items-center gap-3 text-center">
        <Avatar size="lg" className="size-16">
          <AvatarFallback className="text-lg">{initials}</AvatarFallback>
        </Avatar>
        {editing ? (
          <div className="flex w-full flex-col gap-2">
            <Input
              aria-label={COPY.nameLabel}
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              className="text-center"
            />
            <Textarea
              aria-label={COPY.bioLabel}
              value={draftBio}
              onChange={(e) => setDraftBio(e.target.value)}
              className="text-center"
            />
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-1">
              <Title render={<h3 />}>{name}</Title>
              <Text size="sm" variant="muted">
                {COPY.role}
              </Text>
            </div>
            <Badge variant="secondary">Pro member</Badge>
            <Text size="sm" variant="muted" className="leading-5 text-wrap">
              {bio}
            </Text>
          </>
        )}
        <dl className="mt-2 grid w-full grid-cols-3 gap-2">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col gap-0.5 rounded-2xl bg-muted/60 py-3"
            >
              <dd className="text-lg font-semibold tabular-nums">
                {(
                  stat.value + (stat.label === "Followers" && following ? 1 : 0)
                ).toLocaleString("en-US")}
              </dd>
              <dt className="text-xs text-muted-foreground">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </CardContent>
      <CardFooter className="gap-2">
        {editing ? (
          <>
            <Button className="flex-1" onClick={save}>
              {COPY.save}
            </Button>
            <Button
              className="flex-1"
              variant="outline"
              onClick={() => setEditing(false)}
            >
              {COPY.cancel}
            </Button>
          </>
        ) : (
          <>
            <Button
              className="flex-1"
              variant={following ? "secondary" : "default"}
              aria-pressed={following}
              onClick={() => setFollowing(!following)}
            >
              {following ? COPY.following : COPY.follow}
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label={COPY.edit}
              onClick={startEditing}
            >
              <PencilSimpleIcon />
            </Button>
          </>
        )}
      </CardFooter>
    </Card>
  )
}
