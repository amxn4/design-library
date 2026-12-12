"use client"

// Proof of income for a rental application: PDF or JPG, 5 MB at most, three files in all. Every
// file the last drop or pick turned away is listed with the rule it broke, in words a renter
// understands, so nobody wonders where a file went. onFilesAdded hands over each batch's accepted and
// rejected files at once. "Try a sample set" drops six made-up files that break every rule, for the
// demo; delete it in your app.
import * as React from "react"
import { CircleAlertIcon, FileUpIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemName,
  FileUploadItemPreview,
  FileUploadItemRemove,
  FileUploadItemSize,
  FileUploadList,
  formatBytes,
  useFileUpload,
  type FileRejection,
} from "@/components/ui/file-upload"

const MAX_SIZE = 5 * 1024 * 1024
const MAX_FILES = 3

/** What's wrong, said for this file. */
function explain({ file, reason }: FileRejection) {
  const ext = file.name.split(".").pop()?.toUpperCase()
  if (reason === "type") return `It's ${ext ? `a ${ext} file` : "not a PDF or JPG"}. Save or scan it as a PDF or JPG.`
  if (reason === "size") return `${formatBytes(file.size)} is over the 5 MB limit. Compress the PDF or take a smaller photo.`
  if (reason === "too-many") return `You can add ${MAX_FILES} files. Remove one to add this.`
  return "It's already in the list."
}

const sample = (name: string, size: number, type: string) => new File([new Uint8Array(size)], name, { type, lastModified: 1764720000000 })

function SampleSet() {
  const { addFiles } = useFileUpload()
  return (
    <Button
      variant="link"
      size="xs"
      className="h-auto self-center p-0 text-xs"
      onClick={() =>
        addFiles([
          sample("payslip-october.pdf", 182_000, "application/pdf"),
          sample("bank-statement.png", 1_240_000, "image/png"),
          sample("tax-return-2025.pdf", 7_400_000, "application/pdf"),
          sample("payslip-september.pdf", 176_000, "application/pdf"),
          sample("employment-letter.jpg", 640_000, "image/jpeg"),
          sample("payslip-august.pdf", 179_000, "application/pdf"),
        ])
      }
    >
      Try a sample set
    </Button>
  )
}

export default function FileUploadRestrictionsExample() {
  const [rejected, setRejected] = React.useState<FileRejection[]>([])

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>Proof of income</CardTitle>
        <CardDescription>Your last three payslips, or a letter from your employer.</CardDescription>
      </CardHeader>
      <CardContent>
        <FileUpload
          multiple
          accept="application/pdf,image/jpeg,.pdf,.jpg,.jpeg"
          maxSize={MAX_SIZE}
          maxFiles={MAX_FILES}
          onFilesAdded={(_, turnedAway) => setRejected(turnedAway)}
        >
          <FileUploadDropzone aria-describedby="upload-rules-list">
            <FileUpIcon aria-hidden="true" className="size-6 text-muted-foreground" />
            <p className="font-medium">
              Drop files or <span className="text-primary underline underline-offset-4">browse</span>
            </p>
            <ul id="upload-rules-list" className="flex flex-wrap justify-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
              <li>PDF or JPG</li>
              <li>Up to 5 MB each</li>
              <li>{MAX_FILES} files at most</li>
            </ul>
          </FileUploadDropzone>
          <SampleSet />

          {rejected.length ? (
            <div role="group" aria-labelledby="upload-rules-rejected" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 dark:bg-destructive/10">
              <div className="mb-2 flex items-center gap-2">
                <CircleAlertIcon aria-hidden="true" className="size-4 shrink-0 text-destructive" />
                <p id="upload-rules-rejected" className="text-sm font-medium">
                  {rejected.length} {rejected.length === 1 ? "file wasn't" : "files weren't"} added
                </p>
                <Button variant="ghost" size="icon-xs" className="ml-auto" aria-label="Dismiss" onClick={() => setRejected([])}>
                  <XIcon aria-hidden="true" />
                </Button>
              </div>
              <ul className="flex flex-col gap-1.5">
                {rejected.map((rejection, index) => (
                  <li key={`${rejection.file.name}-${index}`} className="grid min-w-0 text-sm">
                    <span className="truncate font-medium">{rejection.file.name}</span>
                    <span className="text-xs text-muted-foreground">{explain(rejection)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <FileUploadList aria-label="Added files">
            {(file) => (
              <FileUploadItem file={file} className="py-1.5">
                <FileUploadItemPreview className="size-8 [&_svg]:size-4" />
                <FileUploadItemName className="flex-1" />
                <FileUploadItemSize />
                <FileUploadItemRemove />
              </FileUploadItem>
            )}
          </FileUploadList>
        </FileUpload>
      </CardContent>
    </Card>
  )
}
