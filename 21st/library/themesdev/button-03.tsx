import { Download, type LucideIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Icons by name: icon props take a name, not a component, so the block also works as an island (Astro `client:*`) and in server components. Add a lucide icon here to use it. */
const ICONS = { download: Download } satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS

// Download with size: a real link with the download attribute, dressed as the outline button. Under the label sits a
// muted file type and size after the label, so people know what they get before they tap, and the link's
// accessible name carries the same facts ("Download report, PDF, 2.4 MB"). It renders on the server.

export type ButtonDownloadProps = {
  /** the file's URL */
  href: string
  label: string
  /** the file type in short, e.g. "PDF" */
  fileType: string
  /** the size as people read it, e.g. "2.4 MB" */
  size: string
  /** the name the file is saved under; leave empty to keep the server's */
  fileName?: string
  icon: IconName
  className?: string
}

export const buttonDownloadDefaults: ButtonDownloadProps = {
  href: "/files/annual-report-2026.pdf",
  label: "Download report",
  fileType: "PDF",
  size: "2.4 MB",
  fileName: "annual-report-2026.pdf",
  icon: "download",
}

/** A download link styled as a button, with the file type and size after the label. */
export function ButtonDownload(props: Partial<ButtonDownloadProps>) {
  const c = { ...buttonDownloadDefaults, ...props }
  const Icon = ICONS[c.icon]
  return (
    <a
      href={c.href}
      download={c.fileName || true}
      aria-label={`${c.label}, ${c.fileType}, ${c.size}`}
      className={cn(
        buttonVariants({ variant: "outline" }),
        "h-9 gap-2 pr-4 pl-3",
        "focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-ring",
        c.className
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
      <span>{c.label}</span>
      <span className="font-normal text-muted-foreground">
        {c.fileType} · {c.size}
      </span>
    </a>
  )
}
