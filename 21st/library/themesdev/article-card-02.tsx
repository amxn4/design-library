import { Clock } from "lucide-react"

export type ArticleCardCompactProps = {
  title: string
  /** Where the whole card goes. */
  href: string
  /** Publication date: ISO for the machine, label for people. */
  date: { dateTime: string; label: string }
  /** Reading time in whole minutes. */
  readingTime: number
}

export const articleCardCompactDefaults: ArticleCardCompactProps = {
  title: "How to read your energy bill in two minutes",
  href: "/articles/read-your-energy-bill",
  date: { dateTime: "2026-11-02", label: "2 Nov 2026" },
  readingTime: 4,
}

export function ArticleCardCompact(props: Partial<ArticleCardCompactProps>) {
  const c = { ...articleCardCompactDefaults, ...props }
  return (
    <article className="group/card relative flex w-full flex-col rounded-xl bg-card p-5 font-sans text-sm text-card-foreground ring-1 ring-foreground/10 transition-colors hover:bg-muted/50 hover:ring-foreground/20 has-[a:focus-visible]:ring-3 has-[a:focus-visible]:ring-ring/50 motion-reduce:transition-none">
      <h3 className="text-base leading-snug font-medium">
        <a
          href={c.href}
          className="rounded-sm underline-offset-4 outline-none group-hover/card:underline after:absolute after:inset-0 after:rounded-xl"
        >
          {c.title}
        </a>
      </h3>
      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        <time dateTime={c.date.dateTime}>{c.date.label}</time>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Clock aria-hidden="true" className="size-3.5" />
          {c.readingTime} min read
        </span>
      </p>
    </article>
  )
}
