import { Badge } from "@/components/ui/badge"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ArticleCardStandardProps = {
  /** Landscape photo, cropped to 3:2. Leave out for a text-only card. */
  photo?: { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
  /** Small label above the title. */
  category: string
  title: string
  /** Where the whole card goes. */
  href: string
  /** Two or three lines; longer text is cut off after three. */
  excerpt: string
  /** The writer's name, shown as the byline. */
  author: string
  /** Publication date: ISO for the machine, label for people. */
  date: { dateTime: string; label: string }
}

export const articleCardStandardDefaults: ArticleCardStandardProps = {
  photo: {
    src: "https://www.themes.dev/r/ui/media/components/article-card/article-card-standard/heat-pump.webp",
    alt: "A woman crouches beside a heat pump against a brick wall, checking its display",
    width: 780,
    height: 585,
  },
  category: "Energy",
  title: "What a heat pump really costs in its first winter",
  href: "/articles/heat-pump-first-winter",
  excerpt:
    "We followed four households from installation to the spring meter reading, and wrote down every bill along the way.",
  author: "Ines Marlowe",
  date: { dateTime: "2026-10-14", label: "14 Oct 2026" },
}

export function ArticleCardStandard(props: Partial<ArticleCardStandardProps>) {
  const c = { ...articleCardStandardDefaults, ...props }
  return (
    <article className="group/card relative flex w-full flex-col overflow-hidden rounded-xl bg-card font-sans text-sm text-card-foreground ring-1 ring-foreground/10 transition-shadow hover:ring-foreground/25 has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring/50 motion-reduce:transition-none">
      {c.photo ? (
        <img
          src={c.photo.src}
          style={photoFit(c.photo)}
          alt={c.photo.alt}
          width={c.photo.width}
          height={c.photo.height}
          loading="lazy"
          className="aspect-[3/2] w-full bg-muted object-cover"
        />
      ) : null}
      <div className="flex flex-1 flex-col p-5">
        <Badge variant="secondary" className="self-start">
          {c.category}
        </Badge>
        <h3 className="mt-3 text-base leading-snug font-medium">
          <a
            href={c.href}
            className="rounded-sm underline-offset-4 outline-none group-hover/card:underline after:absolute after:inset-0"
          >
            {c.title}
          </a>
        </h3>
        <p className="mt-1.5 line-clamp-3 leading-relaxed text-muted-foreground">{c.excerpt}</p>
        <div className="mt-auto pt-5">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-border pt-4 text-xs text-muted-foreground">
            <span>
              By <span className="font-medium text-foreground">{c.author}</span>
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={c.date.dateTime}>{c.date.label}</time>
          </p>
        </div>
      </div>
    </article>
  )
}
