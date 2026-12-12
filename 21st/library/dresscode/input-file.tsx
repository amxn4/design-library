"use client"

// Attaching receipts to an expense claim with a plain Input type="file". accept limits the picker to PDFs
// and images, multiple allows several at once, and the stock file: styles make the button match. The
// picked files are listed with their sizes; anything over 5 MB or of another type is turned away with a
// reason, announced as it happens.
import * as React from "react"
import { FileText, ImageIcon, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const MAX_BYTES = 5 * 1024 * 1024
const MAX_FILES = 5
const ACCEPT = ".pdf,.png,.jpg,.jpeg,.heic"

function size(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export default function InputFileExample() {
  const [files, setFiles] = React.useState<File[]>([])
  const [message, setMessage] = React.useState("")

  function add(list: FileList | null) {
    if (!list) return
    const ok: File[] = []
    const turnedAway: string[] = []
    for (const f of Array.from(list)) {
      const ext = f.name.slice(f.name.lastIndexOf(".")).toLowerCase()
      if (!ACCEPT.split(",").includes(ext)) turnedAway.push(`${f.name} isn't a PDF or an image`)
      else if (f.size > MAX_BYTES) turnedAway.push(`${f.name} is over 5 MB`)
      else ok.push(f)
    }
    const room = MAX_FILES - files.length
    if (ok.length > room) turnedAway.push(`only ${MAX_FILES} receipts fit on one claim`)
    setFiles((prev) => [...prev, ...ok.slice(0, Math.max(0, room))])
    setMessage(turnedAway.length ? `Not added: ${turnedAway.join("; ")}.` : `Added ${ok.length} ${ok.length === 1 ? "file" : "files"}.`)
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Receipts</CardTitle>
        <CardDescription>Client dinner, Halden Architects · €184.20</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <Field>
          <FieldLabel htmlFor="input-file-receipts">Attach receipts</FieldLabel>
          <Input
            id="input-file-receipts"
            type="file"
            accept={ACCEPT}
            multiple
            disabled={files.length >= MAX_FILES}
            aria-describedby="input-file-hint input-file-message"
            onChange={(e) => {
              add(e.target.files)
              e.target.value = "" // so the same file can be picked again after removing it
            }}
            className="cursor-pointer"
          />
          <FieldDescription id="input-file-hint">
            PDF, PNG, JPG or HEIC, up to 5 MB each. {files.length}/{MAX_FILES} attached.
          </FieldDescription>
        </Field>
        <p id="input-file-message" role="status" aria-live="polite" className={message.startsWith("Not") ? "text-sm text-destructive" : "sr-only"}>
          {message}
        </p>
        {files.length ? (
          <ul className="grid gap-2" aria-label="Attached receipts">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-lg border px-3 py-2">
                {f.type.startsWith("image/") ? (
                  <ImageIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                ) : (
                  <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                )}
                <span className="min-w-0 flex-1 truncate text-sm">{f.name}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{size(f.size)}</span>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Remove ${f.name}`}
                  onClick={() => {
                    setFiles((prev) => prev.filter((_, j) => j !== i))
                    setMessage(`Removed ${f.name}.`)
                  }}
                >
                  <X />
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
      </CardContent>
      <CardFooter className="justify-end">
        <Button disabled={!files.length}>Submit claim</Button>
      </CardFooter>
    </Card>
  )
}
