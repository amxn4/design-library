"use client"

import { useState } from "react"
import {
  BookmarkSimpleIcon,
  CheckIcon,
  HeartIcon,
  ShareNetworkIcon,
} from "@phosphor-icons/react"

import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { Button } from "@/components/ui/button"

const TOGGLES = [
  { key: "save", label: "Save", Icon: BookmarkSimpleIcon },
  { key: "like", label: "Like", Icon: HeartIcon },
] as const

const COPY = {
  share: "Share",
  copied: "Link copied",
} as const

/** Outline icon buttons with duotone icons: each icon is a 20% mass under its outline, warming on hover. */
export default function ButtonDuotoneIcons() {
  // Save and Like turn on and off, their icons filling when on; Share
  // copies the page's address.
  const [on, setOn] = useState<Record<string, boolean>>({})
  const { copied, copyToClipboard } = useCopyToClipboard()
  return (
    <div className="flex gap-2">
      {TOGGLES.map(({ key, label, Icon }) => (
        <Button
          key={key}
          type="button"
          variant="outline"
          size="icon-lg"
          aria-label={label}
          aria-pressed={!!on[key]}
          onClick={() => setOn((state) => ({ ...state, [key]: !state[key] }))}
          className="transition-all duration-150 hover:text-amber-700 active:duration-0 aria-pressed:text-amber-700 motion-safe:active:scale-95 dark:hover:text-amber-300 dark:aria-pressed:text-amber-300"
        >
          <Icon weight={on[key] ? "fill" : "duotone"} className="size-5" />
        </Button>
      ))}
      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        aria-label={copied ? COPY.copied : COPY.share}
        onClick={() => copyToClipboard(window.location.href)}
        className="transition-all duration-150 hover:text-amber-700 active:duration-0 motion-safe:active:scale-95 dark:hover:text-amber-300"
      >
        {copied ? (
          <CheckIcon className="size-5" />
        ) : (
          <ShareNetworkIcon weight="duotone" className="size-5" />
        )}
      </Button>
    </div>
  )
}
