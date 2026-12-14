"use client"
// A copy button: it writes `text` to the clipboard, then shows a check and "Copied" for two seconds and returns to its
// label. If the browser refuses, it says "Couldn't copy" and a line under it shows the text, selected on a click, to copy
// by hand. The three faces share one grid cell, so the button keeps the width of its longest face and nothing beside it
// moves. A polite status line says the result.
import { useEffect, useRef, useState } from "react"
import { Check, CircleAlert, Copy, Link, Terminal, type LucideIcon, type LucideProps } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** Icons by name: icon props take a lucide name, so the button also works as an island. Add a lucide icon here to use it. */
const ICONS = { copy: Copy, link: Link, terminal: Terminal } satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS
function NamedIcon({ name, ...props }: Omit<LucideProps, "name"> & { name?: IconName }) {
  const I = name ? ICONS[name] : undefined
  return I ? <I {...props} /> : null
}

export type ButtonCopyProps = {
  /** Id of the button; the hint and status hang off it. */
  id: string
  /** What goes on the clipboard. */
  text: string
  /** The button's label. */
  label: string
  /** Lucide icon name before the label. */
  icon: IconName
  copiedLabel: string
  failedLabel: string
  /** Under the button when copying fails, before the text. */
  failedHint: string
  /** Said by screen readers after copying. */
  copiedStatus: string
  /** Milliseconds before the button returns to its label. */
  resetAfter: number
  /** Start copied or failed (previews); it doesn't return by itself then. Null: the label. */
  state?: "copied" | "failed" | null
  /** Called with the text after a successful copy. */
  onCopy?: (text: string) => void
  disabled?: boolean
  className?: string
}

export const buttonCopyDefaults: ButtonCopyProps = {
  id: "copy-invite",
  text: "https://app.kettlebrook.example/join/7Q4M-2XKD",
  label: "Copy invite link",
  icon: "link",
  copiedLabel: "Copied",
  failedLabel: "Couldn't copy",
  failedHint: "Your browser blocked the clipboard. Copy it here:",
  copiedStatus: "Invite link copied to the clipboard",
  resetAfter: 2000,
}

/** A button that copies text, shows "Copied" with a check for two seconds, and says when copying fails. */
export function ButtonCopy(props: Partial<ButtonCopyProps>) {
  const c = { ...buttonCopyDefaults, ...props }
  const [state, setState] = useState<"idle" | "copied" | "failed">(c.state ?? "idle")
  const [failedOnce, setFailedOnce] = useState(c.state === "failed")
  const [status, setStatus] = useState("")
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const later = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setState("idle")
      setStatus("")
    }, c.resetAfter)
  }
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.text)
      setState("copied")
      setFailedOnce(false)
      setStatus(c.copiedStatus)
      c.onCopy?.(c.text)
    } catch {
      setState("failed")
      setFailedOnce(true)
      setStatus(c.failedLabel)
    }
    later()
  }

  const faces = [
    { key: "idle", icon: <NamedIcon name={c.icon} aria-hidden="true" />, text: c.label },
    { key: "copied", icon: <Check aria-hidden="true" className="text-success" />, text: c.copiedLabel },
    { key: "failed", icon: <CircleAlert aria-hidden="true" className="text-destructive" />, text: c.failedLabel },
  ]
  return (
    <div className={cn("inline-flex max-w-full flex-col items-start gap-2 text-sm", c.className)}>
      <Button
        id={c.id}
        type="button"
        variant="outline"
        size="lg"
        disabled={c.disabled}
        aria-describedby={failedOnce ? `${c.id}-hint` : undefined}
        onClick={() => void copy()}
        className="grid px-3"
      >
        {faces.map((f) => (
          <span
            key={f.key}
            aria-hidden={f.key !== state || undefined}
            className={cn(
              "col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-opacity duration-150 motion-reduce:transition-none",
              f.key === state ? "opacity-100" : "invisible opacity-0",
              f.key === "failed" && "text-destructive",
            )}
          >
            {f.icon}
            {f.text}
          </span>
        ))}
      </Button>
      {failedOnce ? (
        <p id={`${c.id}-hint`} className="max-w-full text-xs text-muted-foreground">
          {c.failedHint}
          <code className="mt-1 block rounded-md border border-border px-2 py-1 font-mono text-xs break-all text-foreground select-all">{c.text}</code>
        </p>
      ) : null}
      <p role="status" className="sr-only">
        {status}
      </p>
    </div>
  )
}
