import { ArrowRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }
export type Post = {
  title: string
  /** Leave empty for a short entry: the card is then title and link only. */
  summary: string
  /** Shown as written, e.g. "12 Nov 2026". */
  date: string
  /** Machine date for <time>. */
  dateTime: string
  cover: ImageRef
  topic: string
  readingTime: string
  author: { name: string; role: string }
  href: string
}

export type StoryCardPinnoteProps = {
  kicker: string
  title: string
  body: string
  /** Nine read best: three even columns at 1440, staggered by their text. */
  posts: Post[]
  readLabel: string
  more: LinkRef
}

const thumb = (slug: string, alt: string): ImageRef => ({
  src: `https://www.themes.dev/r/ui/media/story-card/pinnote/${slug}.webp`,
  alt,
  width: 240,
  height: 240,
})

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("")

export const storyCardPinnoteDefaults: StoryCardPinnoteProps = {
  kicker: "The Pinnote blog",
  title: "Better meetings start with better notes",
  body: "Practical writing from the team behind Pinnote, the notes app that records, transcribes and files every meeting.",
  posts: [
    {
      title: "The one-page meeting note that people actually read",
      summary: "Decisions first, owners second, everything else in a collapsed list. A template we tested with 40 teams.",
      date: "19 Nov 2026",
      dateTime: "2026-11-19",
      cover: thumb("notebook", "A notebook and pen beside an open laptop on a desk, seen from above."),
      topic: "Templates",
      readingTime: "6 min",
      author: { name: "Imke Dorsman", role: "Head of content" },
      href: "#one-page",
    },
    {
      title: "Why we stopped recording the first five minutes",
      summary: "",
      date: "14 Nov 2026",
      dateTime: "2026-11-14",
      cover: thumb("meeting", "Two colleagues' hands around a table with a notepad and coffee cups."),
      topic: "Product",
      readingTime: "3 min",
      author: { name: "Tobias Lund", role: "Product lead" },
      href: "#five-minutes",
    },
    {
      title: "Transcription accuracy on crosstalk: our 2026 benchmark",
      summary: "We ran 600 hours of real meetings through four engines. Word error rates by accent, room size and number of speakers, with the method published.",
      date: "10 Nov 2026",
      dateTime: "2026-11-10",
      cover: thumb("phone", "A smartphone on a conference table beside a notepad and a glass of water."),
      topic: "Research",
      readingTime: "11 min",
      author: { name: "Sana Qureshi", role: "Speech engineer" },
      href: "#benchmark",
    },
    {
      title: "How a 12-person agency cut its status meetings in half",
      summary: "A customer story: shared notes, async check-ins and one weekly call.",
      date: "6 Nov 2026",
      dateTime: "2026-11-06",
      cover: thumb("standup", "A small team standing in a bright office for a morning stand-up."),
      topic: "Customers",
      readingTime: "5 min",
      author: { name: "Imke Dorsman", role: "Head of content" },
      href: "#agency",
    },
    {
      title: "Action items without the nagging",
      summary: "",
      date: "2 Nov 2026",
      dateTime: "2026-11-02",
      cover: thumb("sticky", "A monitor edge with blank yellow sticky notes in a tidy home office."),
      topic: "Workflow",
      readingTime: "4 min",
      author: { name: "Tobias Lund", role: "Product lead" },
      href: "#action-items",
    },
    {
      title: "Taking notes by hand in a world of transcripts",
      summary: "Handwriting still helps you remember. When to combine it with a recording, and how to fix the gaps afterwards.",
      date: "29 Oct 2026",
      dateTime: "2026-10-29",
      cover: thumb("cafe", "A woman taking handwritten notes at a café table beside a flat white."),
      topic: "Habits",
      readingTime: "7 min",
      author: { name: "Noor Haddad", role: "Writer" },
      href: "#by-hand",
    },
    {
      title: "Running a retro on a whiteboard that never gets erased",
      summary: "Turning a wall of sticky notes into searchable notes in about four minutes.",
      date: "24 Oct 2026",
      dateTime: "2026-10-24",
      cover: thumb("board", "A whiteboard covered in blank coloured sticky notes arranged in columns."),
      topic: "Workflow",
      readingTime: "5 min",
      author: { name: "Noor Haddad", role: "Writer" },
      href: "#retro",
    },
    {
      title: "Remote one-to-ones: what to write down and what to forget",
      summary: "A manager's guide to keeping a private log that stays useful at review time without turning into a file on your team.",
      date: "18 Oct 2026",
      dateTime: "2026-10-18",
      cover: thumb("call", "A man on a video call at a home desk with headphones on."),
      topic: "Management",
      readingTime: "8 min",
      author: { name: "Sana Qureshi", role: "Speech engineer" },
      href: "#one-to-ones",
    },
    {
      title: "A shelf of notebooks and what we keep in them",
      summary: "",
      date: "11 Oct 2026",
      dateTime: "2026-10-11",
      cover: thumb("stack", "A neat stack of linen-covered notebooks on a wooden shelf."),
      topic: "Habits",
      readingTime: "3 min",
      author: { name: "Imke Dorsman", role: "Head of content" },
      href: "#notebooks",
    },
  ],
  readLabel: "Read article",
  more: { label: "Browse all 64 articles", href: "#all" },
}

export function StoryCardPinnote(props: StoryCardPinnoteProps | Partial<Record<keyof StoryCardPinnoteProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as StoryCardPinnoteProps) : storyCardPinnoteDefaults)

  return (
    <section aria-labelledby="pinnote-title" className="bg-background py-24 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="mx-auto max-w-[760px] text-center">
          <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
          <h2
            id="pinnote-title"
            className="mt-4 text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[52px] lg:leading-[1.04] lg:tracking-[-0.024em]"
          >
            {c.title}
          </h2>
          <p className="mx-auto mt-5 max-w-[52ch] text-lg leading-[1.5] text-muted-foreground">{c.body}</p>
        </div>

        <ul className="mt-16 gap-6 md:columns-2 lg:columns-3">
          {c.posts.map((p) => (
            <li key={p.title} className="mb-6 break-inside-avoid">
              <Card className="group relative gap-0 rounded-2xl bg-muted/50 p-7 ring-0 transition-colors motion-safe:duration-200 hover:bg-muted">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex flex-col items-start gap-3">
                    <Badge variant="outline" className="h-6 rounded-full bg-background px-2.5 text-[12px]">
                      {p.topic}
                    </Badge>
                    <time dateTime={p.dateTime} className="text-[13px] text-muted-foreground">
                      {p.date}
                    </time>
                  </div>
                  <img
                    src={p.cover.src}
                    style={photoFit(p.cover)}
                    alt={p.cover.alt}
                    width={p.cover.width}
                    height={p.cover.height}
                    loading="lazy"
                    className="size-[120px] shrink-0 rounded-xl object-cover"
                  />
                </div>
                <h3 className="mt-5 text-[22px] leading-[1.15] font-semibold tracking-[-0.01em] text-balance">
                  <a
                    href={p.href}
                    className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {p.title}
                  </a>
                </h3>
                {p.summary && <p className="mt-3 text-[15px] leading-[1.5] text-muted-foreground">{p.summary}</p>}
                <div className="mt-6 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2.5">
                    <Avatar size="sm">
                      <AvatarFallback className="text-foreground/60 text-[10px] font-medium">{initials(p.author.name)}</AvatarFallback>
                    </Avatar>
                    <span className="text-[13px] leading-[1.25] text-muted-foreground">
                      <span className="block font-medium text-foreground">{p.author.name}</span>
                      {p.readingTime} read
                    </span>
                  </span>
                  <span className="flex items-center gap-1.5 text-[14px] font-medium" aria-hidden>
                    {c.readLabel}
                    <ArrowRight className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Card>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex justify-center">
          <a href={c.more.href} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-[15px]")}>
            {c.more.label}
            <ArrowRight data-icon="inline-end" aria-hidden />
          </a>
        </div>
      </div>
    </section>
  )
}
