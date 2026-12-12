"use client"

import { useState } from "react"

import {
  Announcement,
  AnnouncementAction,
  AnnouncementText,
} from "@/components/announcement/announcement"
import {
  Bleed,
  BleedContent,
  BleedMedia,
} from "@/components/bleed/bleed"
import { Heading } from "@/components/heading/heading"
import { DemoLabel } from "@/components/text/demo-label"
import { Text } from "@/components/text/text"
import { Grain } from "@/components/texture/grain"
import { Button } from "@/components/ui/button"

const COPY = {
  announcement: "Soundscapes are here",
  learn: "Have a listen",
  title: "Sound for every scene, made in minutes.",
  description:
    "Describe a room, a street or a storm and get a loop that fits it. Narrate over it, remix it, and share the session with your team.",
  label: "Work email",
  placeholder: "you@company.com",
  cta: "Join the beta",
  thanks: "Thanks. We'll write when your seat is ready.",
}

// The three layouts to show: the band, then the card, with the demo running
// off the end and then off the start.
const EXAMPLES = [
  { variant: "band", side: "end", caption: "Variant band, side end" },
  { variant: "card", side: "end", caption: "Variant card, side end" },
  { variant: "card", side: "start", caption: "Variant card, side start" },
] as const

type BleedVariantProps = Omit<(typeof EXAMPLES)[number], "caption">

/** Bleed as a band and as a card, with the demo running off either side. */
export default function BleedDemo() {
  return (
    <div className="grid w-full gap-12">
      {EXAMPLES.map(({ caption, ...example }) => (
        <div key={caption} className="grid gap-4">
          <BleedHero example={example} />
          <DemoLabel className="px-6">{caption}</DemoLabel>
        </div>
      ))}
    </div>
  )
}

// One hero on a painted ground, spaced like Vercel's product heroes (measured
// on vercel.com/ai-gateway and /agent, 2026-11-24): 24px from headline to
// lede (16 on a phone), 32px from lede to the form, the lede 34rem wide.
function BleedHero({ example }: { example: BleedVariantProps }) {
  return (
    <Bleed
      {...example}
      className="dark bg-linear-to-b from-[oklch(0.530_0.051_323.9)] to-[oklch(0.563_0.052_356.6)]"
    >
      <Grain variant="paper" opacity={0.3} />
      <BleedContent className="gap-4 sm:gap-6">
        <Announcement href="#" className="self-start">
          <AnnouncementText>{COPY.announcement}</AnnouncementText>
          <AnnouncementAction>{COPY.learn}</AnnouncementAction>
        </Announcement>
        <Heading>{COPY.title}</Heading>
        <Text size="lg" className="max-w-136 text-foreground/70">
          {COPY.description}
        </Text>
        <BetaForm />
      </BleedContent>
      <BleedMedia>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://01orbital.dev/screenshots/dashboard-dark.webp"
          alt=""
          width={2880}
          height={1666}
        />
      </BleedMedia>
    </Bleed>
  )
}

// The sign-up works on its own: it holds the address and confirms in place.
// The form is capped at 24rem so the field isn't a full column wide.
function BetaForm() {
  const [joined, setJoined] = useState(false)
  if (joined)
    return (
      <p role="status" className="text-sm/7 text-foreground">
        {COPY.thanks}
      </p>
    )
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        setJoined(true)
      }}
      className="mt-4 flex w-full max-w-sm rounded-full bg-foreground/15 p-1 inset-ring-1 inset-ring-foreground/10 sm:mt-2"
    >
      <input
        type="email"
        required
        aria-label={COPY.label}
        placeholder={COPY.placeholder}
        className="min-w-0 flex-1 px-3 text-sm/7 text-scene-foreground placeholder:text-scene-foreground/60 focus:outline-hidden"
      />
      <Button type="submit" className="rounded-full">
        {COPY.cta}
      </Button>
    </form>
  )
}
