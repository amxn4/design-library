// Tags that are links. render={<a href="..." />} turns the badge into a real link, so it is focusable, shows
// the theme's focus ring and opens in a new tab; the stock styles shade an <a> badge on hover. The list of
// tags is named "Tags" for screen readers.
import { Clock } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const POSTS = [
  {
    title: "Moving our docs from Markdown to MDX",
    summary: "What broke, what we kept, and the build step we could finally delete.",
    tags: ["Next.js", "MDX", "Docs"],
    minutes: 6,
  },
  {
    title: "A color scale that passes contrast in dark mode",
    summary: "Picking the steps by contrast first, then by how they look.",
    tags: ["Design", "Accessibility"],
    minutes: 9,
  },
]

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-")

export default function BadgeLinksExample() {
  return (
    <div className="grid w-full max-w-md gap-4">
      {POSTS.map((p) => (
        <Card key={p.title} size="sm">
          <CardHeader>
            <CardTitle>
              <a href={`#post-${slug(p.title)}`} className="hover:underline hover:underline-offset-4">
                {p.title}
              </a>
            </CardTitle>
            <CardDescription>{p.summary}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-1.5">
            <ul aria-label="Tags" className="flex flex-wrap gap-1.5">
              {p.tags.map((t) => (
                <li key={t} className="flex">
                  <Badge variant="outline" render={<a href={`#tag-${slug(t)}`} />}>
                    {t}
                  </Badge>
                </li>
              ))}
            </ul>
            <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="size-3" />
              {p.minutes} min read
            </span>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
