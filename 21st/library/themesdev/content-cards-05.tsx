import { ArrowRight, Clock, MessageCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }
export type HelpTopic = {
  title: string
  /** The question people ask most in this topic. */
  question: string
  articles: number
  href: string
}
export type Person = { name: string; role: string; photo: ImageRef }

export type ContentCardCratewiseProps = {
  title: string
  body: string
  topics: HelpTopic[]
  contactTitle: string
  contactBody: string
  hours: string
  replyTime: string
  team: Person[]
  photo: ImageRef
  primary: LinkRef
  secondary: LinkRef
}

const face = (slug: string, name: string, role: string): Person => ({
  name,
  role,
  photo: { src: `https://www.themes.dev/r/ui/media/content-card/cratewise/${slug}.webp`, alt: "", width: 768, height: 768 },
})

export const contentCardCratewiseDefaults: ContentCardCratewiseProps = {
  title: "What can we help you with?",
  body: "Pick the topic closest to your question. Most answers take under two minutes to read, and every article is checked by our Utrecht support team.",
  topics: [
    { title: "Offers and deals", question: "How do I use a discount code?", articles: 14, href: "#offers" },
    { title: "Ordering online", question: "Can I change my box after ordering?", articles: 26, href: "#ordering" },
    { title: "Delivery", question: "What if I am not home on Thursday?", articles: 31, href: "#delivery" },
    { title: "Pick-up points", question: "Where can I collect my crate?", articles: 12, href: "#pickup" },
    { title: "Pausing and skipping", question: "How do I skip a week?", articles: 9, href: "#pausing" },
    { title: "Crate Card", question: "Where do I find my deposit balance?", articles: 11, href: "#card" },
    { title: "Quality guarantee", question: "What if something arrives damaged?", articles: 18, href: "#guarantee" },
    { title: "About Cratewise", question: "Where do the vegetables come from?", articles: 16, href: "#about" },
  ],
  contactTitle: "Still stuck? Talk to a person.",
  contactBody: "Our support team sits above the packing hall in Utrecht, so they can check your crate while you are on the line.",
  hours: "Mon to Sat, 8:00 to 20:00",
  replyTime: "Chat replies in about 3 minutes",
  team: [face("jonas", "Jonas", "Team lead"), face("amira", "Amira", "Delivery"), face("pieter", "Pieter", "Crate Card")],
  photo: {
    src: "https://www.themes.dev/r/ui/media/content-card/cratewise/team.webp",
    alt: "A shared wooden desk with open laptops, headsets and mugs, with wooden crates of fresh vegetables on shelves behind it.",
    width: 1536,
    height: 1152,
  },
  primary: { label: "Start a chat", href: "#chat" },
  secondary: { label: "Call 030 555 0142", href: "tel:+31305550142" },
}

export function ContentCardCratewise(props: ContentCardCratewiseProps | Partial<Record<keyof ContentCardCratewiseProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as ContentCardCratewiseProps) : contentCardCratewiseDefaults)

  return (
    <section aria-labelledby="cratewise-title" className="bg-background py-24 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="max-w-[720px]">
          <h2
            id="cratewise-title"
            className="text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[52px] lg:leading-[1.04] lg:tracking-[-0.024em]"
          >
            {c.title}
          </h2>
          <p className="mt-5 max-w-[58ch] text-lg leading-[1.5] text-muted-foreground">{c.body}</p>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {c.topics.map((t) => (
            <li key={t.title}>
              <Card className="group relative h-full min-h-[216px] gap-0 rounded-2xl border-0 bg-muted/60 p-6 shadow-none ring-0 transition-colors hover:bg-muted">
                <h3 className="text-[22px] leading-[1.15] font-semibold tracking-[-0.01em]">
                  <a href={t.href} className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/60">
                    {t.title}
                  </a>
                </h3>
                <p className="mt-2 text-[15px] leading-[1.4] text-muted-foreground">{t.question}</p>
                <div className="mt-auto flex items-end justify-between pt-6">
                  <Badge variant="outline" className="h-6 rounded-full bg-background px-2.5 text-[12px] font-normal">{t.articles} articles</Badge>
                  <span className="grid size-11 place-items-center rounded-full border border-foreground/80 bg-background transition-colors group-hover:bg-foreground group-hover:text-background">
                    <ArrowRight className="size-5" aria-hidden />
                  </span>
                </div>
              </Card>
            </li>
          ))}
        </ul>

        <Card className="mt-6 grid gap-0 overflow-hidden rounded-3xl border border-border bg-card py-0 shadow-none ring-0 md:grid-cols-[5fr_6fr]">
          <img src={c.photo.src} style={photoFit(c.photo)} alt={c.photo.alt} width={c.photo.width} height={c.photo.height} loading="lazy" className="aspect-[4/3] h-full w-full object-cover md:aspect-auto" />
          <div className="flex flex-col justify-center p-8 lg:p-12">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {c.team.map((p) => (
                  <Avatar key={p.name} className="size-11 border-2 border-card">
                    <AvatarImage src={p.photo.src} alt={p.photo.alt} width={p.photo.width} height={p.photo.height} />
                    <AvatarFallback>{p.name[0]}</AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <p className="text-[14px] text-muted-foreground">{c.team.map((p) => p.name).join(", ")}</p>
            </div>
            <h3 className="mt-6 text-[34px] leading-[1.08] font-semibold tracking-[-0.018em] text-balance">{c.contactTitle}</h3>
            <p className="mt-4 max-w-[48ch] text-[16px] leading-[1.5] text-muted-foreground">{c.contactBody}</p>
            <ul className="mt-6 grid gap-2 text-[15px]">
              <li className="flex items-center gap-2.5"><Clock className="size-4 text-muted-foreground" aria-hidden />{c.hours}</li>
              <li className="flex items-center gap-2.5"><MessageCircle className="size-4 text-muted-foreground" aria-hidden />{c.replyTime}</li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={c.primary.href} className={cn(buttonVariants({ size: "lg" }), "h-11 px-5 text-[15px]")}>{c.primary.label}</a>
              <a href={c.secondary.href} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 px-5 text-[15px]")}>{c.secondary.label}</a>
            </div>
          </div>
        </Card>
      </div>
    </section>
  )
}
