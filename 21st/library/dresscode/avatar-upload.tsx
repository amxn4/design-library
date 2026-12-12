"use client"

// Changing a profile photo. "Upload photo" opens the file picker (a hidden input that accepts images only);
// the chosen file shows in the avatar right away from an object URL, and Remove goes back to the initials.
// Files over 2 MB or not images are refused with a message the field points to with aria-describedby.
import * as React from "react"
import { Upload } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

const MAX_MB = 2

export default function AvatarUploadExample() {
  const [url, setUrl] = React.useState<string | null>("https://dresscodeui.com/realestate/agent-maya.webp")
  const [error, setError] = React.useState("")
  const input = React.useRef<HTMLInputElement>(null)

  // Free the last object URL when it is replaced or the example goes away.
  React.useEffect(
    () => () => {
      if (url?.startsWith("blob:")) URL.revokeObjectURL(url)
    },
    [url],
  )

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    if (!file.type.startsWith("image/")) return setError("That file isn't an image. Choose a JPG, PNG or WebP.")
    if (file.size > MAX_MB * 1024 * 1024) return setError(`That image is over ${MAX_MB} MB. Choose a smaller one.`)
    setError("")
    setUrl(URL.createObjectURL(file))
  }

  return (
    <div className="flex w-full max-w-sm items-center gap-5 rounded-xl border bg-card p-5 text-card-foreground">
      <Avatar size="lg" className="size-20">
        {url ? <AvatarImage src={url} alt="Your profile photo" className="object-top" /> : null}
        <AvatarFallback className="text-xl">ML</AvatarFallback>
      </Avatar>
      <div className="grid gap-2">
        <p className="font-medium">Profile photo</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => input.current?.click()} aria-describedby="avatar-upload-hint">
            <Upload data-icon="inline-start" />
            Upload photo
          </Button>
          <Button size="sm" variant="ghost" disabled={!url} onClick={() => setUrl(null)}>
            Remove
          </Button>
        </div>
        <p id="avatar-upload-hint" className={error ? "text-xs text-destructive" : "text-xs text-muted-foreground"} aria-live="polite">
          {error || `JPG, PNG or WebP, up to ${MAX_MB} MB.`}
        </p>
        <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden onChange={pick} />
      </div>
    </div>
  )
}
