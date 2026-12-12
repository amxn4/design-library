"use client"

// A job application form. The résumé is one required file (PDF or Word, 10 MB); work samples are
// optional, up to three. Both uploads have a name, so their files travel in a hidden file input and
// new FormData(form) picks them up like any other field. Submitting without a résumé shows the error
// under it, marks the dropzone invalid and moves focus there. On success the panel lists exactly what
// a POST would carry, file by file.
import * as React from "react"
import { CircleCheckIcon, FileUpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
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
  formatBytes,
} from "@/components/ui/file-upload"

function FileRow({ file }: { file: File }) {
  return (
    <FileUploadItem file={file}>
      <FileUploadItemPreview />
      <div className="flex min-w-0 flex-1 flex-col">
        <FileUploadItemName />
        <FileUploadItemSize />
      </div>
      <FileUploadItemRemove />
    </FileUploadItem>
  )
}

/** One line per FormData entry, the way the server will see it. */
function describe(data: FormData) {
  return [...data.entries()].flatMap(([key, value]) =>
    typeof value === "string" ? [`${key}: "${value}"`] : value.name ? [`${key}: File ${value.name} (${formatBytes(value.size)}, ${value.type || "unknown type"})`] : [],
  )
}

export default function FileUploadFormFieldExample() {
  const [resume, setResume] = React.useState<File[]>([])
  const [error, setError] = React.useState("")
  const [sent, setSent] = React.useState<string[] | null>(null)

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!resume.length) {
      setError("Attach your résumé as a PDF or Word file.")
      setSent(null)
      document.getElementById("upload-form-resume")?.focus()
      return
    }
    setError("")
    setSent(describe(new FormData(event.currentTarget)))
  }

  return (
    <Card className="mx-auto w-full max-w-lg">
      <CardHeader>
        <CardTitle>Apply: Senior product designer</CardTitle>
        <CardDescription>Remote, Europe time zones. We reply to every application within a week.</CardDescription>
      </CardHeader>
      <form noValidate onSubmit={submit} onChange={() => setSent(null)} className="contents">
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="upload-form-name">Full name</FieldLabel>
              <Input id="upload-form-name" name="name" defaultValue="Maya Ruiz" autoComplete="name" />
            </Field>

            <Field data-invalid={error ? true : undefined}>
              <FieldLabel id="upload-form-resume-label">
                Résumé <span className="font-normal text-muted-foreground">(required)</span>
              </FieldLabel>
              <FileUpload
                name="resume"
                value={resume}
                onValueChange={(files) => {
                  setResume(files)
                  setSent(null)
                  if (files.length) setError("")
                }}
                accept=".pdf,.doc,.docx,application/pdf"
                maxSize={10 * 1024 * 1024}
                invalid={!!error}
                className="gap-2"
              >
                {resume.length ? null : (
                  <FileUploadDropzone
                    id="upload-form-resume"
                    aria-labelledby="upload-form-resume-label upload-form-resume-cta"
                    aria-describedby={error ? "upload-form-resume-hint upload-form-resume-error" : "upload-form-resume-hint"}
                    className="flex-row gap-3 p-4 text-left"
                  >
                    <FileUpIcon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
                    <span id="upload-form-resume-cta" className="text-sm">
                      Drop a file here or <span className="text-primary underline underline-offset-4">browse</span>
                    </span>
                  </FileUploadDropzone>
                )}
                <FileUploadList aria-label="Résumé">{(file) => <FileRow file={file} />}</FileUploadList>
              </FileUpload>
              <FieldDescription id="upload-form-resume-hint">PDF or Word, up to 10 MB.</FieldDescription>
              {error ? <FieldError id="upload-form-resume-error">{error}</FieldError> : null}
            </Field>

            <Field>
              <FieldLabel id="upload-form-samples-label">
                Work samples <span className="font-normal text-muted-foreground">(optional)</span>
              </FieldLabel>
              <FileUpload name="samples" multiple maxFiles={3} maxSize={20 * 1024 * 1024} accept="application/pdf,image/*" className="gap-2">
                <FileUploadList aria-label="Work samples">{(file) => <FileRow file={file} />}</FileUploadList>
                <FileUploadTrigger
                  render={<Button variant="outline" size="sm" className="w-fit" />}
                  aria-describedby="upload-form-samples-label upload-form-samples-hint"
                >
                  <FileUpIcon data-icon="inline-start" aria-hidden="true" />
                  Add samples
                </FileUploadTrigger>
              </FileUpload>
              <FieldDescription id="upload-form-samples-hint">Up to 3 PDFs or images, 20 MB each.</FieldDescription>
            </Field>
          </FieldGroup>
        </CardContent>

        <CardFooter className="flex-col items-stretch gap-3">
          <Button type="submit" className="self-end">
            Send application
          </Button>
          {sent ? (
            <div role="status" className="grid gap-1.5 rounded-lg border bg-background p-3">
              <p className="flex items-center gap-1.5 text-sm font-medium">
                <CircleCheckIcon aria-hidden="true" className="size-4 text-primary" />
                The form would send:
              </p>
              <ul className="grid gap-0.5 font-mono text-xs break-all text-muted-foreground">
                {sent.map((line, index) => (
                  <li key={index}>{line}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </CardFooter>
      </form>
    </Card>
  )
}
