import { cn } from "@/lib/utils"

export type ImageRef = { src: string; alt: string; width: number; height: number }
export type LinkRef = { label: string; href: string }
export type Post = {
  title: string
  summary: string
  date: string
  cover: ImageRef
  href: string
  author?: { name: string; role?: string; photo?: ImageRef }
  topics?: string[]
  readingTime?: string
}

export type PostsMirabelProps = {
  kicker: string
  title: string
  /** Topic filters as links; the first is the current one. */
  topics: LinkRef[]
  /** Covers keep their own proportions; mixing tall, square and landscape covers gives the staggered columns. Each post
   * goes into the shortest column so far, in order. */
  posts: Post[]
}

const tall = (src: string, alt: string): ImageRef => ({ src, alt, width: 600, height: 800 })
const land = (src: string, alt: string): ImageRef => ({ src, alt, width: 600, height: 450 })
const square = (src: string, alt: string): ImageRef => ({ src, alt, width: 600, height: 600 })

export const postsMirabelDefaults: PostsMirabelProps = {
  kicker: "Mirabel, Lisbon",
  title: "The journal",
  topics: [
    { label: "All", href: "#journal" },
    { label: "Rituals", href: "#rituals" },
    { label: "Ingredients", href: "#ingredients" },
    { label: "Studio", href: "#studio" },
    { label: "Press", href: "#press" },
    { label: "News", href: "#news" },
  ],
  posts: [
    {
      title: "Inside our Sintra rose harvest, at five in the morning",
      summary: "The damask roses for Rosa Firming Oil are picked before the sun reaches the petals.",
      date: "14 Nov 2026",
      cover: land("https://www.themes.dev/r/ui/media/posts/mirabel/rose-harvest.webp", "Hands picking pale pink roses into a woven basket at dawn."),
      href: "#rose-harvest",
      topics: ["Ingredients"],
    },
    {
      title: "The night routine our chemist actually uses",
      summary: "Three steps, eight minutes, nothing that tingles.",
      date: "10 Nov 2026",
      cover: tall("https://www.themes.dev/r/ui/media/posts/mirabel/night-shelf.webp", "Amber dropper bottles on a limestone shelf in warm lamp light."),
      href: "#night-routine",
      topics: ["Rituals"],
    },
    {
      title: "Why we left fragrance out of the new cleanser",
      summary: "What we tested, what irritated, and what we kept.",
      date: "7 Nov 2026",
      cover: land("https://www.themes.dev/r/ui/media/posts/mirabel/lab.webp", "Glass beakers of pale cream and oil on a white lab bench."),
      href: "#fragrance-free",
      topics: ["Ingredients"],
    },
    {
      title: "Meet Inês Duarte, our new head of formulation",
      summary: "Fifteen years in dermatology research, and a firm view on fragrance.",
      date: "5 Nov 2026",
      cover: tall("https://www.themes.dev/r/ui/media/posts/mirabel/ines.webp", "Inês Duarte in a white lab coat in a bright laboratory."),
      href: "#ines-duarte",
      topics: ["Studio"],
    },
    {
      title: "Refill pouches are here, with 78% less plastic",
      summary: "Every serum and cleanser now comes as a refill.",
      date: "30 Oct 2026",
      cover: tall("https://www.themes.dev/r/ui/media/posts/mirabel/refill.webp", "Pale refill pouches and an amber bottle on a marble counter."),
      href: "#refills",
      topics: ["News"],
    },
    {
      title: "Cork, clay and olive leaf: notes from the Alentejo",
      summary: "A week with the growers behind our Terra mask.",
      date: "24 Oct 2026",
      cover: land("https://www.themes.dev/r/ui/media/posts/mirabel/olive-grove.webp", "An old olive grove with cork oaks and golden grass in late sun."),
      href: "#alentejo",
      topics: ["Ingredients"],
    },
    {
      title: "Our Príncipe Real shop opens on 28 November",
      summary: "Refills, consultations and the full range in an 1890s pharmacy.",
      date: "18 Oct 2026",
      cover: square(
        "https://www.themes.dev/r/ui/media/posts/mirabel/shop.webp",
        "A small shop with pale wooden shelves of amber bottles and a tiled floor.",
      ),
      href: "#principe-real",
      topics: ["News"],
    },
    {
      title: "Two wins at the Prémios de Beleza 2026",
      summary: "Best facial oil and best new brand.",
      date: "11 Oct 2026",
      cover: square("https://www.themes.dev/r/ui/media/posts/mirabel/award-duo.webp", "Two frosted glass bottles with wooden caps on a stone plinth."),
      href: "#premios-beleza",
      topics: ["Press"],
    },
    {
      title: "Vogue Portugal names Rosa Firming Oil a winter essential",
      summary: "The December issue, page 84.",
      date: "3 Oct 2026",
      cover: square("https://www.themes.dev/r/ui/media/posts/mirabel/oil-stone.webp", "An amber dropper bottle on a travertine block in strong sun."),
      href: "#vogue-portugal",
      topics: ["Press"],
    },
  ],
}

export function PostsMirabel(props: PostsMirabelProps | Partial<Record<keyof PostsMirabelProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as PostsMirabelProps) : postsMirabelDefaults)

  return (
    <section aria-labelledby="mirabel-title" className="bg-muted/40 py-24 text-foreground lg:py-32">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-10">
        <div className="text-center">
          <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
          <h2
            id="mirabel-title"
            className="mt-4 text-[44px] leading-[1.04] font-semibold tracking-[-0.024em] lg:text-[56px]"
          >
            {c.title}
          </h2>
        </div>

        <nav aria-label="Journal topics" className="mt-10">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3">
            {c.topics.map((t, i) => (
              <li key={t.label}>
                <a
                  href={t.href}
                  aria-current={i === 0 ? "page" : undefined}
                  className={cn(
                    "inline-flex h-9 items-center rounded-sm text-[13px] font-semibold tracking-[0.08em] uppercase underline-offset-[6px] transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                    i === 0
                      ? "text-foreground underline decoration-2"
                      : "text-muted-foreground hover:text-foreground hover:underline",
                  )}
                >
                  {t.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-14 grid gap-x-6 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {columns(c.posts, 4).map((col, i) => (
            <ul key={i} className="flex flex-col">
              {col.map((p) => (
                <li key={p.href} className="group relative mb-10 lg:mb-12">
                  <div className="overflow-hidden bg-muted">
                    <img
                      src={p.cover.src}
                      alt={p.cover.alt}
                      width={p.cover.width}
                      height={p.cover.height}
                      loading="lazy"
                      className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  </div>
                  <p className="mt-4 flex items-center gap-2 text-[12px] font-semibold tracking-[0.08em] uppercase">
                    <span>{p.topics?.[0]}</span>
                    <span aria-hidden className="text-muted-foreground">
                      ·
                    </span>
                    <span className="font-medium text-muted-foreground">{p.date}</span>
                  </p>
                  <h3 className="mt-2 text-[22px] leading-[1.2] font-semibold tracking-[-0.01em] text-pretty">
                    <a
                      href={p.href}
                      className="rounded-sm after:absolute after:inset-0 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      {p.title}
                    </a>
                  </h3>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Masonry by estimate: each post joins the column whose covers and captions are shortest so far (deterministic, so the
 * server and the browser agree). A caption counts as about half a square cover. */
function columns(posts: Post[], n: number) {
  const cols: Post[][] = Array.from({ length: n }, () => [])
  const heights = Array<number>(n).fill(0)
  for (const p of posts) {
    const i = heights.indexOf(Math.min(...heights))
    cols[i].push(p)
    heights[i] += p.cover.height / p.cover.width + 0.55
  }
  return cols.filter((c) => c.length)
}
