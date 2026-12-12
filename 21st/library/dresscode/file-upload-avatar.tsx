"use client"

// A profile photo in account settings. The round photo is the dropzone: drop an image on it, or click
// it (or Tab to it and press Enter) to pick one. One file only, so a new photo replaces the last; PNG,
// JPG or WebP up to 2 MB, and anything else gets a plain reason under the buttons. Remove falls back
// to initials, and nothing changes on the profile until Save. The preview is a blob: URL from
// useObjectUrl, revoked once it's no longer shown.
import * as React from "react"
import { CameraIcon, CircleAlertIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { FileUpload, FileUploadDropzone, FileUploadTrigger, formatBytes, useObjectUrl } from "@/components/ui/file-upload"

const MAX_SIZE = 2 * 1024 * 1024
const PHOTO_ON_FILE = "https://dresscodeui.com/ecommerce/model-front.webp"

/** The photo: a new file, the one already on the profile, or none (initials). */
type Photo = { file: File | null; onFile: boolean }

export default function FileUploadAvatarExample() {
  const [saved, setSaved] = React.useState<Photo>({ file: null, onFile: true })
  const [draft, setDraft] = React.useState<Photo>(saved)
  const [error, setError] = React.useState("")
  const [justSaved, setJustSaved] = React.useState(false)
  const preview = useObjectUrl(draft.file)
  const src = preview ?? (draft.onFile ? PHOTO_ON_FILE : null)
  const changed = draft.file !== saved.file || draft.onFile !== saved.onFile

  const edit = (next: Photo) => {
    setDraft(next)
    setError("")
    setJustSaved(false)
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <CardTitle>Profile photo</CardTitle>
        <CardDescription>Shown on your comments, in mentions and on the team page.</CardDescription>
      </CardHeader>
      <CardContent>
        <FileUpload
          value={draft.file ? [draft.file] : []}
          onValueChange={(files) => edit({ file: files[0] ?? null, onFile: false })}
          onFileReject={(file, reason) =>
            setError(
              reason === "size"
                ? `${file.name} is ${formatBytes(file.size)}. Pick a photo under 2 MB.`
                : reason === "type"
                  ? `${file.name} isn't a PNG, JPG or WebP image.`
                  : "Drop one photo at a time.",
            )
          }
          accept="image/png,image/jpeg,image/webp"
          maxSize={MAX_SIZE}
          className="flex-row flex-wrap items-center gap-4"
        >
          <FileUploadDropzone
            aria-label={src ? "Change profile photo" : "Add a profile photo"}
            aria-describedby="upload-avatar-hint"
            className={cn("size-20 shrink-0 overflow-hidden rounded-full p-0", src && "border-solid border-border")}
          >
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element -- any image tag works here
              <img src={src} alt="" className={preview ? "size-full object-cover" : "size-full origin-[52%_20%] scale-[2.6] object-cover object-top"} />
            ) : (
              <span aria-hidden="true" className="text-lg font-medium text-muted-foreground">
                MR
              </span>
            )}
            <span
              aria-hidden="true"
              className="absolute inset-0 flex items-center justify-center bg-foreground/45 text-background opacity-0 transition-opacity group-hover/file-upload-dropzone:opacity-100 group-focus-visible/file-upload-dropzone:opacity-100 group-data-[dragging]/file-upload-dropzone:opacity-100"
            >
              <CameraIcon className="size-5" />
            </span>
          </FileUploadDropzone>

          <div className="flex min-w-0 flex-1 basis-48 flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <FileUploadTrigger render={<Button variant="outline" size="sm" />}>{src ? "Upload new photo" : "Upload photo"}</FileUploadTrigger>
              {src ? (
                <Button variant="ghost" size="sm" onClick={() => edit({ file: null, onFile: false })}>
                  Remove
                </Button>
              ) : null}
            </div>
            <p id="upload-avatar-hint" className="min-w-0 truncate text-xs text-muted-foreground">
              {draft.file ? `${draft.file.name} · ${formatBytes(draft.file.size)}` : "PNG, JPG or WebP, up to 2 MB. Square works best."}
            </p>
          </div>
        </FileUpload>
        {error ? (
          <p role="alert" className="mt-3 flex items-start gap-1.5 text-xs text-destructive">
            <CircleAlertIcon aria-hidden="true" className="mt-px size-3.5 shrink-0" />
            {error}
          </p>
        ) : null}
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <p aria-live="polite" className="mr-auto text-xs text-muted-foreground">
          {justSaved ? "Photo saved." : changed ? "Unsaved change" : ""}
        </p>
        <Button variant="outline" size="sm" disabled={!changed} onClick={() => edit(saved)}>
          Cancel
        </Button>
        <Button
          size="sm"
          disabled={!changed}
          onClick={() => {
            setSaved(draft)
            setJustSaved(true)
          }}
        >
          Save
        </Button>
      </CardFooter>
    </Card>
  )
}
