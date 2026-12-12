// Release notes. The version is an outline badge in a monospace font, the newest release is marked Latest,
// and each change is tagged by kind: Breaking is destructive so it stands out, Beta carries an icon, and
// the rest are outline. Every badge is a word, so the kinds don't depend on color.
import { FlaskConical } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

type Kind = "New" | "Fix" | "Breaking" | "Beta"

const RELEASES: { version: string; date: string; changes: { kind: Kind; text: string }[] }[] = [
  {
    version: "v3.2.0",
    date: "Dec 4",
    changes: [
      { kind: "New", text: "Export any report as CSV from its menu." },
      { kind: "Beta", text: "Scheduled reports, sent by email every Monday." },
      { kind: "Fix", text: "Totals now round the same way on screen and in exports." },
    ],
  },
  {
    version: "v3.1.0",
    date: "Nov 20",
    changes: [
      { kind: "Breaking", text: "The /v1/invoices endpoint is gone; use /v2/invoices." },
      { kind: "New", text: "Invoices can have more than one tax rate." },
    ],
  },
]

const VARIANT = { New: "outline", Fix: "outline", Breaking: "destructive", Beta: "secondary" } as const

export default function BadgeReleasesExample() {
  return (
    <div className="grid w-full max-w-md gap-5">
      {RELEASES.map((r, i) => (
        <section key={r.version} aria-labelledby={`release-${r.version}`} className="grid gap-3">
          {i > 0 ? <Separator /> : null}
          <div className="flex flex-wrap items-center gap-2">
            <h2 id={`release-${r.version}`} className="flex">
              <Badge variant="outline" className="font-mono">
                {r.version}
              </Badge>
            </h2>
            {i === 0 ? <Badge>Latest</Badge> : null}
            <span className="text-sm text-muted-foreground">{r.date}</span>
          </div>
          <ul className="grid gap-2">
            {r.changes.map((c) => (
              <li key={c.text} className="flex items-start gap-2 text-sm">
                <Badge variant={VARIANT[c.kind]} className="mt-px w-20">
                  {c.kind === "Beta" ? <FlaskConical data-icon="inline-start" /> : null}
                  {c.kind}
                </Badge>
                <span>{c.text}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
