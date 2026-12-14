import { ArrowRight, Phone, Plus } from "lucide-react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }
export type FaqItem = { question: string; answer: string; group?: string }

export type FaqKoplampProps = {
  title: string
  body: string
  photo: ImageRef
  caption: string
  /** One jump-list entry and one titled list per group; the first answer is open. */
  groups: { id: string; title: string; items: FaqItem[] }[]
  office: { label: string; phone: LinkRef; hours: string; action: LinkRef }
}

export const faqKoplampDefaults: FaqKoplampProps = {
  title: "Driving lessons: FAQ",
  body: "Koplamp has taught 3,100 people to drive in and around Amersfoort since 2009. 71% pass the practical exam the first time; the national average is 48%.",
  photo: {
    src: "https://www.themes.dev/r/ui/media/faq/koplamp/lesson.webp",
    alt: "The view through the windscreen of an empty car onto a quiet street with trees and brick houses.",
    width: 2400,
    height: 1350,
  },
  caption: "Instructor Femke Arts on a Tuesday lesson in Vathorst, Amersfoort.",
  groups: [
    {
      id: "koplamp-start",
      title: "Getting started",
      items: [
        {
          question: "From what age can I start lessons?",
          answer:
            "From 16½. You can take the practical exam at 17 and drive with a coach until you turn 18. Most of our students start with the theory course first: three evening classes of two hours for €95, including the CBR theory exam fee.",
        },
        {
          question: "What happens in the trial lesson?",
          answer:
            "A 60-minute lesson for €39 on quiet roads in Hooglanderveen. Your instructor sees how far you are and gives you an estimate of the number of lessons you will need, in writing, the same day.",
        },
        {
          question: "Manual or automatic?",
          answer:
            "Automatic needs about 25% fewer lessons, and the licence lets you drive any automatic car. If you take a manual licence you can drive both. Half of our students now choose automatic.",
        },
      ],
    },
    {
      id: "koplamp-prices",
      title: "Lessons and prices",
      items: [
        {
          question: "What does a lesson cost?",
          answer:
            "A 60-minute lesson is €64, a 90-minute lesson €94. The package of 30 lessons with the CBR exam included is €2,195, and you can pay it in five monthly instalments without interest.",
        },
        {
          question: "What if I need to cancel a lesson?",
          answer:
            "Cancel at least 48 hours ahead in the app and it costs nothing. Later than that, we charge the full lesson unless you are ill and send a message before the lesson starts.",
        },
      ],
    },
    {
      id: "koplamp-exam",
      title: "The exam",
      items: [
        {
          question: "How long is the wait for a CBR exam in Amersfoort?",
          answer:
            "Right now about nine weeks at the CBR centre on De Brand. We book your exam as soon as your instructor sees you are about ten lessons away, so you rarely wait at the end.",
        },
        {
          question: "What if I fail?",
          answer:
            "We go through the examiner's report together, plan two to four extra lessons and book a re-exam, at €140 for the CBR fee plus the lesson before it. Students on a package get one re-exam lesson free.",
        },
      ],
    },
  ],
  office: {
    label: "The office",
    phone: { label: "033 461 72 05", href: "tel:+31334617205" },
    hours: "Mon–Fri 9:00–17:00",
    action: { label: "Book a trial lesson", href: "#trial" },
  },
}

export function FaqKoplamp(props: FaqKoplampProps | Partial<Record<keyof FaqKoplampProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as FaqKoplampProps) : faqKoplampDefaults)
  const first = c.groups[0]?.items[0]

  return (
    <section aria-labelledby="koplamp-faq-title" className="bg-background py-24 lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="grid gap-6 lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-16">
          <h2
            id="koplamp-faq-title"
            className="max-w-[14ch] text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[56px] lg:leading-[1.04] lg:tracking-[-0.024em]"
          >
            {c.title}
          </h2>
          <p className="max-w-[44ch] text-lg leading-[1.5] text-muted-foreground lg:pb-1">{c.body}</p>
        </div>

        <figure className="mt-12 lg:mt-16">
          <img
            src={c.photo.src}
            style={photoFit(c.photo)}
            alt={c.photo.alt}
            width={c.photo.width}
            height={c.photo.height}
            className="aspect-[16/9] w-full rounded-3xl bg-muted object-cover sm:aspect-[3/1]"
          />
          <figcaption className="mt-3 text-[15px] leading-[1.4] text-muted-foreground">{c.caption}</figcaption>
        </figure>

        <div className="mt-14 grid gap-12 lg:mt-16 lg:grid-cols-[300px_1fr] lg:gap-20">
          <aside className="lg:sticky lg:top-10 lg:self-start">
            <nav aria-label="Question topics">
              <ol className="border-t border-border">
                {c.groups.map((g, i) => (
                  <li key={g.id} className="border-b border-border">
                    <a
                      href={`#${g.id}`}
                      className="flex items-baseline gap-4 rounded-md py-4 text-[17px] font-medium outline-none hover:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      <span className="w-6 text-[15px] text-muted-foreground tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="flex-1">{g.title}</span>
                      <span className="text-[15px] text-muted-foreground tabular-nums">{g.items.length}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="mt-8 rounded-2xl bg-muted/50 p-6">
              <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                {c.office.label}
              </p>
              <a
                href={c.office.phone.href}
                className="mt-3 flex items-center gap-2.5 rounded-sm text-2xl leading-[1.15] font-semibold tracking-[-0.01em] tabular-nums outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <Phone className="size-5 text-muted-foreground" aria-hidden />
                {c.office.phone.label}
              </a>
              <p className="mt-1.5 text-[15px] text-muted-foreground">{c.office.hours}</p>
              <a
                href={c.office.action.href}
                className={cn(buttonVariants({ size: "lg" }), "mt-5 h-11 w-full px-5 text-[15px]")}
              >
                {c.office.action.label}
                <ArrowRight data-icon="inline-end" aria-hidden />
              </a>
            </div>
          </aside>

          <div className="space-y-12 lg:space-y-14">
            {c.groups.map((g, gi) => (
              <div key={g.id} id={g.id} role="group" aria-labelledby={`${g.id}-label`} className="scroll-mt-8">
                <p className="flex items-baseline gap-4 text-2xl leading-[1.15] font-semibold tracking-[-0.01em] lg:text-[28px]">
                  <span className="text-lg font-medium text-muted-foreground tabular-nums lg:text-xl" aria-hidden>
                    {String(gi + 1).padStart(2, "0")}
                  </span>
                  <span id={`${g.id}-label`}>{g.title}</span>
                </p>
                <div className="mt-5 border-b border-border">
                  {g.items.map((item) => (
                    <details
                      key={item.question}
                      open={item === first}
                      className="group border-t border-border"
                    >
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-6 rounded-md py-5 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                        <h3 className="text-lg leading-[1.3] font-semibold text-balance lg:text-[19px]">
                          {item.question}
                        </h3>
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted transition-colors group-open:bg-primary group-open:text-primary-foreground">
                          <Plus className="size-4 transition-transform duration-200 group-open:rotate-45" aria-hidden />
                        </span>
                      </summary>
                      <div className="max-w-[62ch] space-y-4 pr-12 pb-7 text-base leading-[1.6] text-muted-foreground lg:text-[17px]">
                        {item.answer.split("\n\n").map((p) => (
                          <p key={p}>{p}</p>
                        ))}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
