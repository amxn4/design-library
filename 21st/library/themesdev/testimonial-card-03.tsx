import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

// Quote card: the quote in 18px regular, then the avatar with name and role on two lines. The avatar falls back to
// initials when there is no photo or the photo fails to load.

export type TestimonialQuoteProps = {
  quote: string
  name: string
  /** Role and company, e.g. "Head of operations, Brookmill". */
  role: string
  /** Square portrait. Leave out for initials. */
  photo?: { src: string; alt?: string }
  className?: string
}

export const testimonialQuoteDefaults: TestimonialQuoteProps = {
  quote: "We moved our whole booking flow over in an afternoon. The team stopped asking where things were, and the phone calls about missed slots mostly went away.",
  name: "Linnea Åkesson",
  role: "Head of operations, Brookmill",
  photo: { src: "https://www.themes.dev/r/ui/media/components/people/linnea.webp" },
}

export function TestimonialQuote(props: Partial<TestimonialQuoteProps>) {
  const c = { ...testimonialQuoteDefaults, ...props }
  return (
    <figure className="@container w-full">
      <div className={cn("flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 text-foreground @md:p-8", c.className)}>
        <blockquote className="text-pretty text-lg leading-[1.55]">
          <p>
            <span aria-hidden>“</span>
            {c.quote}
            <span aria-hidden>”</span>
          </p>
        </blockquote>
        <figcaption className="flex items-center gap-3">
          <Avatar className="size-11">
            {c.photo ? <AvatarImage src={c.photo.src} alt={c.photo.alt ?? ""} width={400} height={400} /> : null}
            <AvatarFallback className="text-sm font-medium text-foreground">{initials(c.name)}</AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-col">
            <span className="text-sm font-medium leading-tight">{c.name}</span>
            <span className="mt-1 text-sm leading-[1.35] text-muted-foreground">{c.role}</span>
          </span>
        </figcaption>
      </div>
    </figure>
  )
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("")
}
