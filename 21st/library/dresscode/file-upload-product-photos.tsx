"use client"

// Photos for a product in a shop's admin. Four photos are already on the product; new ones join them
// in the same grid, up to six in all (maxFiles is what's left), images only, 8 MB each. The first
// photo is the cover; the star on any other one makes it the cover by moving it to the front. Removing
// a photo, or making one the cover, keeps keyboard focus on the grid, and a live region says what
// changed. Photos already uploaded are plain URLs; only the new ones are Files.
import * as React from "react"
import { CircleAlertIcon, ImagePlusIcon, StarIcon, XIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { FileUpload, FileUploadDropzone, useObjectUrl } from "@/components/ui/file-upload"

const MAX_PHOTOS = 6
const PHOTOS_URL = "https://dresscodeui.com/ecommerce"

/** A photo on the product: already uploaded (src) or just added (file). */
type Photo = { id: string; alt: string; src?: string; file?: File }

const ON_PRODUCT: Photo[] = [
  { id: "sweater-oat", alt: "Oat wool sweater, laid flat", src: `${PHOTOS_URL}/sweater-oat.webp` },
  { id: "model-front", alt: "Oat wool sweater on a model, front", src: `${PHOTOS_URL}/model-front.webp` },
  { id: "model-back", alt: "Oat wool sweater on a model, back", src: `${PHOTOS_URL}/model-back.webp` },
  { id: "knit-detail", alt: "Close-up of the knit and collar", src: `${PHOTOS_URL}/knit-detail.webp` },
]

function PhotoImage({ photo }: { photo: Photo }) {
  const blobUrl = useObjectUrl(photo.file)
  const src = photo.src ?? blobUrl
  if (!src) return null
  // eslint-disable-next-line @next/next/no-img-element -- any image tag works here
  return <img src={src} alt={photo.alt} className="size-full object-cover" />
}

export default function FileUploadProductPhotosExample() {
  const [photos, setPhotos] = React.useState<Photo[]>(ON_PRODUCT)
  const [status, setStatus] = React.useState("")
  const [errors, setErrors] = React.useState<string[]>([])
  const [saved, setSaved] = React.useState(true)
  const uploaded = photos.filter((p) => !p.file).length
  const files = photos.flatMap((p) => (p.file ? [p.file] : []))
  const left = MAX_PHOTOS - photos.length

  const focusLater = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.focus())

  const update = (next: Photo[], message: string) => {
    setPhotos(next)
    setStatus(message)
    setErrors([])
    setSaved(false)
  }

  const makeCover = (photo: Photo) => {
    update([photo, ...photos.filter((p) => p !== photo)], `${photo.alt} is now the cover photo.`)
    focusLater(`upload-photos-remove-${photo.id}`)
  }

  const remove = (photo: Photo) => {
    const index = photos.indexOf(photo)
    const next = photos.filter((p) => p !== photo)
    update(next, `${photo.alt} removed.${index === 0 && next[0] ? ` ${next[0].alt} is the cover now.` : ""}`)
    const neighbour = next[index] ?? next[index - 1]
    focusLater(neighbour ? `upload-photos-remove-${neighbour.id}` : "upload-photos-dropzone")
  }

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>Photos</CardTitle>
        <CardDescription>Oat wool sweater. The first photo is the cover in your shop and in search results.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <FileUpload
          value={files}
          onValueChange={(next) => {
            const kept = photos.filter((p) => !p.file || next.includes(p.file))
            const added = next
              .filter((f) => !files.includes(f))
              .map((file): Photo => ({ id: `new-${file.name}-${file.size}-${file.lastModified}`.replace(/[^\w-]/g, "-"), alt: file.name.replace(/\.[^.]+$/, ""), file }))
            update([...kept, ...added], `${added.length} ${added.length === 1 ? "photo" : "photos"} added.`)
          }}
          onFilesAdded={(_, rejected) =>
            setErrors(
              rejected.map(({ file, reason }) =>
                reason === "type"
                  ? `${file.name} isn't a JPG, PNG or WebP image.`
                  : reason === "size"
                    ? `${file.name} is over 8 MB.`
                    : reason === "too-many"
                      ? `${file.name} wasn't added: a product has at most ${MAX_PHOTOS} photos.`
                      : `${file.name} is already here.`,
              ),
            )
          }
          multiple
          maxFiles={MAX_PHOTOS - uploaded}
          maxSize={8 * 1024 * 1024}
          accept="image/jpeg,image/png,image/webp"
          announce={false}
        >
          <ul role="list" aria-label="Product photos" className="grid grid-cols-3 gap-2">
            {photos.map((photo, index) => (
              <li key={photo.id} className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
                <PhotoImage photo={photo} />
                {index === 0 ? <Badge className="absolute bottom-1.5 left-1.5">Cover</Badge> : null}
                <div className="absolute top-1.5 right-1.5 flex gap-1">
                  {index > 0 ? (
                    <Button
                      variant="outline"
                      size="icon-xs"
                      className="bg-background/90 dark:bg-background/90"
                      aria-label={`Make “${photo.alt}” the cover`}
                      onClick={() => makeCover(photo)}
                    >
                      <StarIcon aria-hidden="true" />
                    </Button>
                  ) : null}
                  <Button
                    id={`upload-photos-remove-${photo.id}`}
                    variant="outline"
                    size="icon-xs"
                    className="bg-background/90 dark:bg-background/90"
                    aria-label={`Remove “${photo.alt}”`}
                    onClick={() => remove(photo)}
                  >
                    <XIcon aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
            {left > 0 ? (
              <li className="aspect-square">
                <FileUploadDropzone id="upload-photos-dropzone" aria-describedby="upload-photos-hint" className="size-full gap-1 rounded-lg p-2">
                  <ImagePlusIcon aria-hidden="true" className="size-5 text-muted-foreground" />
                  <span className="text-xs font-medium">Add photos</span>
                  <span id="upload-photos-hint" className="text-xs text-muted-foreground">
                    {left} left
                  </span>
                </FileUploadDropzone>
              </li>
            ) : null}
          </ul>
        </FileUpload>

        <p className="text-xs text-muted-foreground">
          {left > 0 ? "JPG, PNG or WebP, up to 8 MB. Drop several at once." : `${MAX_PHOTOS} of ${MAX_PHOTOS} photos. Remove one to add another.`}
        </p>
        {errors.length ? (
          <ul className="flex flex-col gap-1 text-xs text-destructive">
            {errors.map((error, index) => (
              <li key={index} className="flex min-w-0 items-start gap-1.5">
                <CircleAlertIcon aria-hidden="true" className="mt-px size-3.5 shrink-0" />
                <span className="min-w-0 break-words">{error}</span>
              </li>
            ))}
          </ul>
        ) : null}
        <p role="status" aria-live="polite" className="sr-only">
          {status} {errors.join(" ")}
        </p>
      </CardContent>
      <CardFooter className="justify-end gap-3">
        <p className="mr-auto text-xs text-muted-foreground">{saved ? "All changes saved" : "Unsaved changes"}</p>
        <Button size="sm" disabled={saved} onClick={() => setSaved(true)}>
          Save photos
        </Button>
      </CardFooter>
    </Card>
  )
}
