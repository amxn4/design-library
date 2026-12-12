"use client"

// toast.promise follows an upload from start to finish: one toast says "Uploading…", then turns into the
// success or the error, with the server's reason as its description. The 1.8 GB video fails on purpose. The
// row keeps its own status too, because the toast goes away and the list should still say what happened.
import * as React from "react"
import { FileText, Film, RotateCw, Upload } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type Status = "ready" | "uploading" | "done" | "failed"

const FILES = [
  { name: "brand-guidelines.pdf", size: "2.4 MB", Icon: FileText, tooBig: false },
  { name: "launch-film-raw.mov", size: "1.8 GB", Icon: Film, tooBig: true },
]

// Stands in for your upload call: resolves with the stored file, or rejects with the reason.
function uploadFile(name: string, tooBig: boolean) {
  return new Promise<{ name: string; folder: string }>((resolve, reject) =>
    window.setTimeout(() => (tooBig ? reject(new Error("Files over 500 MB need the desktop app.")) : resolve({ name, folder: "Launch / Assets" })), 1800),
  )
}

export default function ToastPromiseExample() {
  const [status, setStatus] = React.useState<Record<string, Status>>({})

  function start(name: string, tooBig: boolean) {
    setStatus((s) => ({ ...s, [name]: "uploading" }))
    const upload = uploadFile(name, tooBig)
    toast.promise(upload, {
      loading: `Uploading ${name}…`,
      success: (file) => ({ message: `${file.name} uploaded`, description: `Saved to ${file.folder}, shared with the launch team.` }),
      error: (err: Error) => ({ message: `Couldn't upload ${name}`, description: err.message }),
    })
    upload.then(
      () => setStatus((s) => ({ ...s, [name]: "done" })),
      () => setStatus((s) => ({ ...s, [name]: "failed" })),
    )
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Upload to Launch</CardTitle>
        <CardDescription>Two files are waiting. The video is over the 500 MB limit.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-2">
          {FILES.map(({ name, size, Icon, tooBig }) => {
            const s = status[name] ?? "ready"
            return (
              <li key={name} className="flex items-center gap-3 rounded-lg border p-2.5">
                <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{name}</p>
                  <p className="text-xs text-muted-foreground">{size}</p>
                </div>
                {s === "done" ? (
                  <Badge variant="secondary">Uploaded</Badge>
                ) : (
                  <Button size="sm" variant={s === "failed" ? "outline" : "default"} disabled={s === "uploading"} onClick={() => start(name, tooBig)}>
                    {s === "failed" ? <RotateCw data-icon="inline-start" /> : <Upload data-icon="inline-start" />}
                    {s === "uploading" ? "Uploading…" : s === "failed" ? "Retry" : "Upload"}
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}
