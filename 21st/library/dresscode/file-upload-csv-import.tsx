"use client"

// Import contacts into a CRM from one .csv file, read in the browser before anything is sent. The
// file is parsed (quoted fields, commas, semicolons or tabs, Windows line endings) and the page says
// how many rows and columns it found and shows the first few rows. Empty files, a header with no rows
// under it, a missing email column and files that aren't CSV each get their own message. "Try a
// sample file" puts a small export into the dropzone with useFileUpload().addFiles(), for the demo.
import * as React from "react"
import { CircleAlertIcon, FileSpreadsheetIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
} from "@/components/ui/file-upload"

const MAX_SIZE = 2 * 1024 * 1024

/** Splits CSV text into rows of cells. Handles "quoted, fields", doubled "" quotes and \r\n. */
function parseCsv(text: string) {
  const firstLine = text.slice(0, text.indexOf("\n") === -1 ? undefined : text.indexOf("\n"))
  const delimiter = [",", ";", "\t"].reduce((best, d) => (firstLine.split(d).length > firstLine.split(best).length ? d : best), ",")
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (char === '"') quoted = false
      else cell += char
    } else if (char === '"') quoted = true
    else if (char === delimiter) {
      row.push(cell)
      cell = ""
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ""
    } else cell += char
  }
  if (cell || row.length) rows.push([...row, cell])
  return rows.filter((r) => r.some((c) => c.trim()))
}

type Result = { file: File; header: string[]; rows: string[][] } | { file: File; error: string }

async function readContacts(file: File): Promise<Result> {
  const text = (await file.text()).replace(/^﻿/, "")
  const [header, ...rows] = parseCsv(text)
  if (!header) return { file, error: `${file.name} has no text in it.` }
  if (!rows.length) return { file, error: `${file.name} has a header row but no contacts under it.` }
  if (!header.some((h) => /e-?mail/i.test(h))) return { file, error: `No email column in ${file.name}. Contacts are matched by email, so add one.` }
  return { file, header: header.map((h) => h.trim()), rows }
}

const SAMPLE = `Name,Email,Company,Phone,City
Amara Okafor,amara@brightline.co,Brightline,+44 20 7946 0123,London
"Chen, Wei",wei.chen@harborlabs.io,Harbor Labs,+1 415 555 0142,San Francisco
Lucía Fernández,lucia@vientocafe.es,Viento Café,+34 91 555 0178,Madrid
Jonas Weber,jonas.weber@kleinwerk.de,Kleinwerk,+49 30 5550 1934,Berlin
Priya Raman,priya@tidepool.app,Tidepool,+91 80 5550 2201,Bengaluru
Mateo Rossi,mateo@rossiarchitetti.it,Rossi Architetti,+39 02 5550 3317,Milan
`

function SampleButton() {
  const { addFiles, files } = useFileUpload()
  if (files.length) return null
  return (
    <p className="text-center text-xs text-muted-foreground">
      No CSV handy?{" "}
      <Button
        variant="link"
        size="xs"
        className="h-auto p-0 text-xs"
        onClick={() => addFiles([new File([SAMPLE], "contacts-export.csv", { type: "text/csv", lastModified: 1764720000000 })])}
      >
        Try a sample file
      </Button>
    </p>
  )
}

export default function FileUploadCsvImportExample() {
  const [file, setFile] = React.useState<File | null>(null)
  const [result, setResult] = React.useState<Result | null>(null)
  const [rejection, setRejection] = React.useState("")
  const [imported, setImported] = React.useState(false)
  const reading = file !== null && result?.file !== file
  const parsed = result && result.file === file && "rows" in result ? result : null
  const error = rejection || (result && result.file === file && "error" in result ? result.error : "")

  const change = (files: File[]) => {
    const next = files[0] ?? null
    setFile(next)
    setRejection("")
    setImported(false)
    if (next) readContacts(next).then(setResult, () => setResult({ file: next, error: `${next.name} couldn't be read.` }))
  }

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>Import contacts</CardTitle>
        <CardDescription>Upload a CSV with a header row. We match people by email, so nobody is added twice.</CardDescription>
      </CardHeader>
      <CardContent>
        <FileUpload
          value={file ? [file] : []}
          onValueChange={change}
          accept=".csv,text/csv"
          maxSize={MAX_SIZE}
          validate={(f) => (f.size === 0 ? `${f.name} is empty` : null)}
          onFileReject={(f, reason, message) =>
            setRejection(
              reason === "type"
                ? `${f.name} isn't a CSV file. In Excel or Google Sheets, save or download the sheet as CSV first.`
                : reason === "size"
                  ? `${f.name} is ${formatBytes(f.size)}. Split it into files under ${formatBytes(MAX_SIZE)}.`
                  : reason === "invalid"
                    ? `${message}.`
                    : "Import one file at a time.",
            )
          }
        >
          {file ? null : (
            <FileUploadDropzone>
              <FileSpreadsheetIcon aria-hidden="true" className="size-6 text-muted-foreground" />
              <p className="font-medium">
                Drop a .csv file or <span className="text-primary underline underline-offset-4">browse</span>
              </p>
              <p className="text-xs text-muted-foreground">One file, up to {formatBytes(MAX_SIZE)}</p>
            </FileUploadDropzone>
          )}
          <SampleButton />

          <FileUploadList>
            {(f) => (
              <FileUploadItem file={f}>
                <FileUploadItemPreview />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <FileUploadItemName />
                  <span className="text-xs text-muted-foreground" aria-live="polite">
                    {reading ? (
                      "Reading…"
                    ) : parsed ? (
                      <>
                        <FileUploadItemSize /> · {parsed.rows.length} {parsed.rows.length === 1 ? "row" : "rows"} · {parsed.header.length} columns
                      </>
                    ) : (
                      <FileUploadItemSize />
                    )}
                  </span>
                </div>
                <FileUploadItemRemove />
              </FileUploadItem>
            )}
          </FileUploadList>
        </FileUpload>

        {error ? (
          <p role="alert" className="mt-3 flex items-start gap-1.5 text-sm text-destructive">
            <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        ) : null}

        {parsed ? (
          <div className="mt-4 flex min-w-0 flex-col gap-2">
            <p className="text-xs text-muted-foreground">
              First {Math.min(4, parsed.rows.length)} of {parsed.rows.length} rows. Columns: {parsed.header.join(", ")}.
            </p>
            <div className="min-w-0 overflow-hidden rounded-lg border">
              <Table className="text-xs">
                <TableHeader>
                  <TableRow>
                    {parsed.header.map((h, i) => (
                      <TableHead key={i} className="h-8">
                        {h}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsed.rows.slice(0, 4).map((row, r) => (
                    <TableRow key={r}>
                      {parsed.header.map((_, c) => (
                        <TableCell key={c} className="max-w-48 truncate py-1.5">
                          {row[c] ?? ""}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        ) : null}
      </CardContent>
      <CardFooter className="justify-end gap-3">
        <p aria-live="polite" className="mr-auto text-xs text-muted-foreground">
          {imported && parsed ? `${parsed.rows.length} contacts imported.` : ""}
        </p>
        <Button disabled={!parsed || imported} onClick={() => setImported(true)}>
          {parsed ? `Import ${parsed.rows.length} contacts` : "Import contacts"}
        </Button>
      </CardFooter>
    </Card>
  )
}
