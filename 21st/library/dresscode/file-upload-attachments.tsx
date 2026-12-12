"use client"

// A reply box in a support inbox. The whole composer is a drop target (clickable={false}, so clicks
// still reach the text), the paperclip opens the file dialog, and a screenshot pasted into the message
// is attached instead of pasted as text (paste). Attachments sit above the toolbar as chips with a
// thumbnail and a remove button; anything over 10 MB, or past 5 attachments, gets a line saying why.
// While files are dragged over it, the composer shows where they'll go.
import * as React from "react"
import { CircleAlertIcon, PaperclipIcon, SendIcon, UploadIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemName,
  FileUploadItemPreview,
  FileUploadItemRemove,
  FileUploadItemSize,
  FileUploadList,
  FileUploadTrigger,
  type FileRejection,
} from "@/components/ui/file-upload"

const MAX_FILES = 5

export default function FileUploadAttachmentsExample() {
  const [files, setFiles] = React.useState<File[]>([])
  const [message, setMessage] = React.useState("")
  const [rejected, setRejected] = React.useState<FileRejection[]>([])
  const [sent, setSent] = React.useState("")

  const send = (event: React.FormEvent) => {
    event.preventDefault()
    if (!message.trim() && !files.length) return
    setSent(files.length ? `Reply sent with ${files.length} ${files.length === 1 ? "attachment" : "attachments"}.` : "Reply sent.")
    setFiles([])
    setMessage("")
    setRejected([])
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-start gap-3 rounded-xl bg-muted/60 p-3 text-sm">
        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-background text-xs font-medium">
          DW
        </span>
        <div className="min-w-0">
          <p className="font-medium">
            Dana Whitfield <span className="font-normal text-muted-foreground">· 9:42 AM</span>
          </p>
          <p className="text-muted-foreground">The export button on the invoices page does nothing for me since yesterday. Can you take a look?</p>
        </div>
      </div>

      <form onSubmit={send}>
        <FileUpload
          value={files}
          onValueChange={(next) => {
            setFiles(next)
            setSent("")
          }}
          onFilesAdded={(_, turnedAway) => setRejected(turnedAway)}
          multiple
          maxFiles={MAX_FILES}
          maxSize={10 * 1024 * 1024}
        >
          <FileUploadDropzone
            clickable={false}
            paste
            className="items-stretch gap-0 border-solid border-input p-0 text-left has-[textarea:focus-visible]:border-ring has-[textarea:focus-visible]:ring-3 has-[textarea:focus-visible]:ring-ring/50 dark:bg-input/30"
          >
            <label htmlFor="upload-attachments-message" className="sr-only">
              Reply to Dana Whitfield
            </label>
            <Textarea
              id="upload-attachments-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Write a reply… paste a screenshot or drop files to attach"
              className="min-h-24 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
            />
            <FileUploadList aria-label="Attachments" className="flex-row flex-wrap gap-1.5 px-2.5 pb-2">
              {(file) => (
                <FileUploadItem file={file} className="w-auto max-w-full gap-2 rounded-md bg-muted/60 py-1 pr-1 pl-1">
                  <FileUploadItemPreview className="size-7 rounded-sm bg-background [&_svg]:size-4" />
                  <FileUploadItemName className="max-w-36 text-xs" />
                  <FileUploadItemSize />
                  <FileUploadItemRemove className="size-6" />
                </FileUploadItem>
              )}
            </FileUploadList>
            <div className="flex items-center gap-2 border-t px-2 py-2">
              <FileUploadTrigger render={<Button type="button" variant="ghost" size="icon-sm" aria-label="Attach files" />}>
                <PaperclipIcon aria-hidden="true" />
              </FileUploadTrigger>
              <span className="text-xs text-muted-foreground tabular-nums">
                {files.length ? `${files.length} of ${MAX_FILES} attachments` : "Up to 5 files, 10 MB each"}
              </span>
              <Button type="submit" size="sm" className="ml-auto" disabled={!message.trim() && !files.length}>
                <SendIcon data-icon="inline-start" aria-hidden="true" />
                Send
              </Button>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 hidden flex-col items-center justify-center gap-2 rounded-[inherit] border-2 border-dashed border-primary bg-background/95 text-sm font-medium group-data-[dragging]/file-upload-dropzone:flex"
            >
              <UploadIcon className="size-5 text-primary" />
              Drop to attach
            </div>
          </FileUploadDropzone>
        </FileUpload>
      </form>

      {rejected.length ? (
        <ul className="flex flex-col gap-1 text-xs text-destructive">
          {rejected.map(({ file, reason }, index) => (
            <li key={`${file.name}-${index}`} className="flex min-w-0 items-center gap-1.5">
              <CircleAlertIcon aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="min-w-0 truncate">
                {file.name}: {reason === "size" ? "over 10 MB, share a link instead" : reason === "too-many" ? `only ${MAX_FILES} attachments per reply` : "already attached"}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <p aria-live="polite" className="text-xs text-muted-foreground empty:hidden">
        {sent}
      </p>
    </div>
  )
}
