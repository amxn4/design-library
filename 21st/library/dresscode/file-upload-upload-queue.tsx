"use client"

// Project files for a renovation client: every file starts uploading as soon as it lands, three at a
// time with the rest waiting in line, each with its own progress bar, bytes sent and a cancel button.
// A failed upload keeps its place with the reason and a Retry button, and the line above the list
// counts "2 of 4 uploaded".
//
// In your app: set UPLOAD_URL to your endpoint and every file is POSTed there as multipart form data
// (field "file") by uploadWithXhr below, which reports real progress and cancels through an
// AbortSignal. While UPLOAD_URL is empty, a pretend server answers instead, so the demo runs anywhere;
// it drops porch-before.jpg the first time, to show Retry. Delete SAMPLE_FILES to start with an
// empty list.
import * as React from "react"
import { CircleAlertIcon, CircleCheckIcon, CloudUploadIcon, RotateCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemName,
  FileUploadItemPreview,
  FileUploadItemProgress,
  FileUploadItemRemove,
  FileUploadList,
  formatBytes,
  type FileRejection,
} from "@/components/ui/file-upload"

/** Your upload endpoint, e.g. "/api/uploads". Empty: the pretend server below answers. */
const UPLOAD_URL = ""
/** How many files upload at the same time; the rest wait. */
const PARALLEL = 3
const MAX_SIZE = 25 * 1024 * 1024

type UploadOptions = { signal: AbortSignal; onProgress: (sent: number, total: number) => void }

/** POSTs one file to UPLOAD_URL with XMLHttpRequest, which (unlike fetch) reports upload progress. */
function uploadWithXhr(file: File, { signal, onProgress }: UploadOptions) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", UPLOAD_URL)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded, event.total)
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new Error(xhr.status === 413 ? "The server says it's too large" : `The server answered ${xhr.status}`))
    }
    xhr.onerror = () => reject(new Error("Connection lost"))
    xhr.onabort = () => reject(new DOMException("Canceled", "AbortError"))
    signal.addEventListener("abort", () => xhr.abort(), { once: true })
    const body = new FormData()
    body.append("file", file, file.name)
    xhr.send(body)
  })
}

// The pretend server: about 700 KB/s, and it drops porch-before.jpg halfway the first time.
const droppedOnce = new WeakSet<File>()
function uploadToPretendServer(file: File, { signal, onProgress }: UploadOptions) {
  return new Promise<void>((resolve, reject) => {
    const fails = file.name === "porch-before.jpg" && !droppedOnce.has(file)
    let sent = 0
    const timer = window.setInterval(() => {
      sent = Math.min(file.size, sent + 85_000 * (0.6 + Math.random() * 0.8))
      onProgress(sent, file.size)
      if (fails && sent >= file.size * 0.55) {
        window.clearInterval(timer)
        droppedOnce.add(file)
        reject(new Error(`Connection lost at ${Math.round((sent / file.size) * 100)}%`))
      } else if (sent >= file.size) {
        window.clearInterval(timer)
        resolve()
      }
    }, 120)
    signal.addEventListener("abort", () => {
      window.clearInterval(timer)
      reject(new DOMException("Canceled", "AbortError"))
    })
  })
}

const upload = UPLOAD_URL ? uploadWithXhr : uploadToPretendServer

// Files that are already in the list when the demo opens (made of empty bytes; only their size counts).
const sample = (name: string, size: number, type: string) => new File([new Uint8Array(size)], name, { type, lastModified: 1764720000000 })
const SAMPLE_FILES = () => [
  sample("cedar-site-plan.pdf", 2_480_000, "application/pdf"),
  sample("porch-before.jpg", 3_260_000, "image/jpeg"),
  sample("kitchen-measurements.xlsx", 88_000, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
  sample("survey-notes.docx", 421_000, "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),
]

type Upload = { file: File; status: "queued" | "uploading" | "done" | "error"; sent: number; error?: string }

export default function FileUploadUploadQueueExample() {
  const [uploads, setUploads] = React.useState<Upload[]>(() => SAMPLE_FILES().map((file) => ({ file, status: "queued", sent: 0 })))
  // The same list for the upload callbacks, which run between renders.
  const latest = React.useRef(uploads)
  const controllers = React.useRef(new Map<File, AbortController>())
  const stopped = React.useRef(false)
  // Files the last drop or pick turned away, with why.
  const [rejected, setRejected] = React.useState<FileRejection[]>([])

  const commit = (change: (list: Upload[]) => Upload[]) => {
    latest.current = change(latest.current)
    setUploads(latest.current)
  }
  const patch = (file: File, values: Partial<Upload>) => commit((list) => list.map((u) => (u.file === file ? { ...u, ...values } : u)))

  // Starts queued files while fewer than PARALLEL are running.
  const pump = () => {
    if (stopped.current) return
    let running = latest.current.filter((u) => u.status === "uploading").length
    for (const item of latest.current) {
      if (running >= PARALLEL) break
      if (item.status !== "queued") continue
      running += 1
      start(item.file)
    }
  }

  const start = (file: File) => {
    const controller = new AbortController()
    controllers.current.set(file, controller)
    patch(file, { status: "uploading", sent: 0, error: undefined })
    upload(file, { signal: controller.signal, onProgress: (sent, total) => patch(file, { sent: (sent / total) * file.size }) })
      .then(() => patch(file, { status: "done", sent: file.size }))
      .catch((error: Error) => {
        if (!controller.signal.aborted) patch(file, { status: "error", error: error.message })
      })
      .finally(() => {
        controllers.current.delete(file)
        pump()
      })
  }

  const retry = (file: File) => {
    patch(file, { status: "queued", sent: 0, error: undefined })
    pump()
  }

  // The list is the value: new files join the queue, removed ones stop uploading.
  const sync = (files: File[]) => {
    for (const item of latest.current) if (!files.includes(item.file)) controllers.current.get(item.file)?.abort()
    commit((list) => [
      ...list.filter((u) => files.includes(u.file)),
      ...files.filter((f) => !list.some((u) => u.file === f)).map((file): Upload => ({ file, status: "queued", sent: 0 })),
    ])
    pump()
  }

  const startSamples = React.useEffectEvent(() => pump())
  React.useEffect(() => {
    const running = controllers.current
    stopped.current = false
    const timer = window.setTimeout(startSamples, 400)
    return () => {
      stopped.current = true
      window.clearTimeout(timer)
      running.forEach((controller) => controller.abort())
    }
  }, [])

  const done = uploads.filter((u) => u.status === "done").length
  const failed = uploads.filter((u) => u.status === "error").length
  const left = uploads.filter((u) => u.status === "queued" || u.status === "uploading").reduce((sum, u) => sum + u.file.size - u.sent, 0)

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>Cedar House files</CardTitle>
        <CardDescription>Drawings, photos and notes for the renovation, shared with your contractor.</CardDescription>
      </CardHeader>
      <CardContent>
        <FileUpload
          value={uploads.map((u) => u.file)}
          onValueChange={sync}
          onFilesAdded={(_, turnedAway) => setRejected(turnedAway)}
          multiple
          maxFiles={20}
          maxSize={MAX_SIZE}
          accept="application/pdf,image/*,.doc,.docx,.xls,.xlsx,.csv,.dwg"
        >
          <FileUploadDropzone className="gap-1 py-5">
            <CloudUploadIcon aria-hidden="true" className="mb-1 size-6 text-muted-foreground" />
            <p className="font-medium">
              Drop files here or <span className="text-primary underline underline-offset-4">browse</span>
            </p>
            <p className="text-xs text-muted-foreground">PDF, images, Word, Excel or DWG, up to {formatBytes(MAX_SIZE)} each</p>
          </FileUploadDropzone>

          {rejected.length ? (
            <ul className="flex flex-col gap-1 text-xs text-destructive">
              {rejected.map(({ file, message }, index) => (
                <li key={`${file.name}-${index}`} className="flex min-w-0 items-center gap-1.5">
                  <CircleAlertIcon aria-hidden="true" className="size-3.5 shrink-0" />
                  <span className="min-w-0 truncate">
                    {file.name} wasn&apos;t added: {message.charAt(0).toLowerCase() + message.slice(1)}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          {uploads.length ? (
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
              <p aria-live="polite" className="font-medium">
                {done} of {uploads.length} uploaded
                {failed ? <span className="text-destructive">, {failed} failed</span> : null}
              </p>
              <p className="text-xs text-muted-foreground tabular-nums">{left > 0 ? `${formatBytes(left)} to go` : failed ? "" : "All done"}</p>
            </div>
          ) : null}

          <FileUploadList>
            {(file) => {
              const item = uploads.find((u) => u.file === file)
              if (!item) return null
              const percent = Math.round((item.sent / file.size) * 100)
              return (
                <FileUploadItem file={file} className="items-start" data-status={item.status}>
                  <FileUploadItemPreview />
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
                    <FileUploadItemName />
                    {item.status === "uploading" ? (
                      <>
                        <FileUploadItemProgress value={percent} />
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {formatBytes(item.sent)} of {formatBytes(file.size)} · {percent}%
                        </span>
                      </>
                    ) : item.status === "queued" ? (
                      <span className="text-xs text-muted-foreground">Waiting · {formatBytes(file.size)}</span>
                    ) : item.status === "done" ? (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <CircleCheckIcon aria-hidden="true" className="size-3.5 text-primary" />
                        Uploaded · {formatBytes(file.size)}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-destructive">
                        <CircleAlertIcon aria-hidden="true" className="size-3.5 shrink-0" />
                        {item.error}
                      </span>
                    )}
                  </div>
                  {item.status === "error" ? (
                    <Button variant="outline" size="sm" className="mt-1" aria-label={`Retry ${file.name}`} onClick={() => retry(file)}>
                      <RotateCwIcon data-icon="inline-start" aria-hidden="true" />
                      Retry
                    </Button>
                  ) : null}
                  <FileUploadItemRemove aria-label={item.status === "uploading" || item.status === "queued" ? `Cancel ${file.name}` : `Remove ${file.name}`} className="mt-1" />
                </FileUploadItem>
              )
            }}
          </FileUploadList>
        </FileUpload>
      </CardContent>
    </Card>
  )
}
