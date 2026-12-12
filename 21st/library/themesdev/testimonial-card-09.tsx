// Two-line quote: a short quote on the first line and who said it on the second, behind a thin rule. No card and no
// padding, so it fits the tight spots beside a signup button, under a price or in a form's margin. Write the quote to
// fit one or two lines (about 90 characters); a longer one wraps rather than being cut.
import { cn } from "@/lib/utils"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type TestimonialTwoLineProps = {
  /** About 90 characters, so it fits two lines. */
  quote: string
  name: string
  /** Role or company after the name. Null or left out: the name alone. */
  role?: string | null
  /** A tiny portrait before the name. Null or left out: none. */
  photo?: { src: string; alt: string; width: number; height: number; fit?: "cover" | "contain" } | null
  className?: string
}

export const testimonialTwoLineDefaults: TestimonialTwoLineProps = {
  quote: "Set up before lunch, and the team stopped asking where the files were by Friday.",
  name: "Willem Draaier",
  role: "Draaier Architects",
  photo: { src: "https://www.themes.dev/r/ui/media/components/people/willem.webp", alt: "", width: 400, height: 400 },
}

/** A short quote and who said it, in two lines behind a thin rule, for tight spaces. */
export function TestimonialTwoLine(props: Partial<TestimonialTwoLineProps>) {
  const c = { ...testimonialTwoLineDefaults, ...props }
  return (
    <figure className={cn("flex flex-col gap-1.5 border-l-2 border-foreground pl-3 text-sm text-foreground", c.className)}>
      <blockquote className="leading-5 font-medium text-pretty">
        <p>
          <span aria-hidden="true">“</span>
          {c.quote}
          <span aria-hidden="true">”</span>
        </p>
      </blockquote>
      <figcaption className="flex min-w-0 items-center gap-2 text-xs leading-4 text-muted-foreground">
        {c.photo ? <img src={c.photo.src} style={photoFit(c.photo)} alt={c.photo.alt} width={c.photo.width} height={c.photo.height} loading="lazy" className="size-5 shrink-0 rounded-full bg-muted object-cover" /> : null}
        <span className="min-w-0">
          <span className="font-medium text-foreground">{c.name}</span>
          {c.role ? <>, {c.role}</> : null}
        </span>
      </figcaption>
    </figure>
  )
}
