import { CaretRightIcon } from "@phosphor-icons/react/ssr"

import {
  Announcement,
  AnnouncementAction,
  AnnouncementText,
} from "@/components/announcement/announcement"
import { CenteredHero } from "@/components/hero/centered-hero"
import { DemoLabel } from "@/components/text/demo-label"

// The copy: change text here, not in the markup.
const COPY = {
  announcement: { text: "New: release calendars", label: "Explore" },
  title: "Plan the release, not the meeting about it",
  description:
    "Keep the plan, the review and the handoff in one place, so your team delivers without chasing each other.",
  captions: {
    plain: "Title, description and actions",
    announcement: "Announcement above the title",
    serif: "Title variant serif",
    background: "Background: your own art",
  },
} as const

const ACTIONS = [
  { label: "Start free", href: "#" },
  { label: "See how it works", href: "#" },
] as const

/** Centered Hero plain, with an announcement, with a serif title and over a
 * background of its own. */
export default function CenteredHeroDemo() {
  return (
    <div className="grid w-full gap-8">
      <div className="grid gap-2">
        <CenteredHero
          level={2}
          className="min-h-0"
          title={COPY.title}
          description={COPY.description}
          actions={ACTIONS}
        />
        <DemoLabel className="px-6">{COPY.captions.plain}</DemoLabel>
      </div>
      <div className="grid gap-2">
        <CenteredHero
          level={2}
          className="min-h-0"
          announcement={
            <Announcement href="#">
              <AnnouncementText>{COPY.announcement.text}</AnnouncementText>
              <AnnouncementAction>
                {COPY.announcement.label}
                <CaretRightIcon aria-hidden="true" />
              </AnnouncementAction>
            </Announcement>
          }
          title={COPY.title}
          description={COPY.description}
          actions={ACTIONS}
        />
        <DemoLabel className="px-6">{COPY.captions.announcement}</DemoLabel>
      </div>
      <div className="grid gap-2">
        <CenteredHero
          level={2}
          className="min-h-0"
          title={COPY.title}
          titleVariant="serif"
          description={COPY.description}
          actions={ACTIONS}
        />
        <DemoLabel className="px-6">{COPY.captions.serif}</DemoLabel>
      </div>
      <div className="grid gap-2">
        <CenteredHero
          level={2}
          className="dark min-h-0"
          title={COPY.title}
          description={COPY.description}
          actions={ACTIONS}
          background={
            <div className="size-full bg-linear-to-b from-primary/25 via-transparent to-primary/10" />
          }
        />
        <DemoLabel className="px-6">{COPY.captions.background}</DemoLabel>
      </div>
    </div>
  )
}
