"use client"

import { useEffect, useId, useRef, useState } from "react"
import { CircleAlert, FileText, Link as LinkIcon, LoaderCircle, Monitor, Upload, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export type FileUploadLinkFile = {
  name: string
  /** bytes, when known */
  size?: number
  source: "device" | "link"
  /** the link's host, shown for a link import */
  host?: string
  status: "importing" | "done"
}

/** Fetch the file behind a link on your server. Resolve with its name and size, reject with a message. */
export type FileUploadLinkImport = (
  url: string,
  opts: { signal: AbortSignal },
) => Promise<{ name: string; size?: number }>

export type FileUploadLinkProps = {
  id: string
  name: string
  /** the visible label above the tabs */
  label: string
  /** the same list the file picker takes; its extensions also check a link */
  accept: string
  /** the types in words, for the hint and messages */
  acceptLabel: string
  /** bytes, checked for a file from the device */
  maxSize: number
  /** which tab is open at the start */
  defaultTab?: "device" | "link"
  /** the link in the field at the start */
  defaultUrl?: string
  /** an error under the link field at the start */
  defaultError?: string
  /** the file in the row at the start */
  defaultFile?: FileUploadLinkFile
  disabled?: boolean
  /** your import call; the default is a local simulation (a link containing "fail" fails) */
  importUrl?: FileUploadLinkImport
  onFileChange?: (file: FileUploadLinkFile | null) => void
  className?: string
}

export const fileUploadLinkDefaults: FileUploadLinkProps = {
  id: "source-file",
  name: "source-file",
  label: "Add a file",
  accept: ".pdf,.docx,.csv,.png,.jpg",
  acceptLabel: "PDF, Word, CSV, PNG or JPG",
  maxSize: 25 * 1024 * 1024,
}

/** Two ways in, one result: tabs for a file from your device or a link to import, both ending in the same single file row. */
export function FileUploadLink(props: Partial<FileUploadLinkProps>) {
  const c = { ...fileUploadLinkDefaults, ...props }
  const uid = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const ctrl = useRef<AbortController | null>(null)
  const [tab, setTab] = useState<"device" | "link">(c.defaultTab ?? "device")
  const [url, setUrl] = useState(c.defaultUrl ?? "")
  const [urlError, setUrlError] = useState(c.defaultError ?? "")
  const [deviceError, setDeviceError] = useState("")
  const [file, setFile] = useState<FileUploadLinkFile | null>(c.defaultFile ?? null)
  const [over, setOver] = useState(false)
  const [message, setMessage] = useState("")
  const importUrl = c.importUrl ?? simulateImport
  const urlId = `${c.id}-url`
  const urlErrId = `${c.id}-url-error`
  const urlHintId = `${c.id}-url-hint`
  const devErrId = `${c.id}-device-error`
  const isDrag = over && !c.disabled
  const importing = file?.status === "importing"

  useEffect(() => () => ctrl.current?.abort(), [])

  const update = (next: FileUploadLinkFile | null) => {
    setFile(next)
    c.onFileChange?.(next)
  }

  const pick = (list: FileList | File[]) => {
    if (c.disabled) return
    const f = Array.from(list)[0]
    if (!f) return
    if (!matchesAccept(f.name, f.type, c.accept)) {
      setDeviceError(`${f.name}: use ${c.acceptLabel}`)
      setMessage(`${f.name} was not added. Use ${c.acceptLabel}.`)
      return
    }
    if (f.size > c.maxSize) {
      setDeviceError(`${f.name}: over the ${formatSize(c.maxSize)} limit`)
      setMessage(`${f.name} was not added. It is over the ${formatSize(c.maxSize)} limit.`)
      return
    }
    setDeviceError("")
    ctrl.current?.abort()
    update({ name: f.name, size: f.size, source: "device", status: "done" })
    setMessage(`${f.name} added from your device.`)
  }

  const submitLink = () => {
    if (c.disabled || importing) return
    const problem = checkLink(url, c.accept, c.acceptLabel)
    if (problem) {
      setUrlError(problem)
      setMessage(problem)
      return
    }
    setUrlError("")
    const link = new URL(url.trim())
    const guess = decodeURIComponent(link.pathname.split("/").filter(Boolean).pop() ?? "file")
    const ctl = new AbortController()
    ctrl.current = ctl
    update({ name: guess, source: "link", host: link.host, status: "importing" })
    setMessage(`Importing ${guess}.`)
    importUrl(link.href, { signal: ctl.signal })
      .then((res) => {
        if (ctl.signal.aborted) return
        update({ name: res.name, size: res.size, source: "link", host: link.host, status: "done" })
        setUrl("")
        setMessage(`${res.name} imported from ${link.host}.`)
      })
      .catch((e: unknown) => {
        if (ctl.signal.aborted) return
        update(null)
        const text = e instanceof Error ? e.message : "We could not fetch that link."
        setUrlError(text)
        setMessage(text)
      })
  }

  const remove = () => {
    if (!file) return
    ctrl.current?.abort()
    update(null)
    setMessage(file.status === "importing" ? `Import of ${file.name} cancelled.` : `${file.name} removed.`)
  }

  const outline = "focus-visible:ring-3 focus-visible:ring-ring/50"

  return (
    <div className={cn("w-full", c.className)}>
      <p id={`${c.id}-label`} className="mb-2 text-sm font-medium">{c.label}</p>
      <input
        ref={inputRef}
        type="file"
        id={c.id}
        name={c.name}
        accept={c.accept}
        disabled={c.disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(e) => {
          if (e.target.files) pick(e.target.files)
          e.target.value = ""
        }}
      />

      <Tabs value={tab} onValueChange={(v) => setTab(v as "device" | "link")} className="gap-3">
        <TabsList aria-labelledby={`${c.id}-label`} className="grid h-11 w-full grid-cols-2 p-1">
          <TabsTrigger value="device" disabled={c.disabled} className={"gap-2 data-active:border-muted-foreground/40"}>
            <Monitor aria-hidden="true" />
            From your device
          </TabsTrigger>
          <TabsTrigger value="link" disabled={c.disabled} className={"gap-2 data-active:border-muted-foreground/40"}>
            <LinkIcon aria-hidden="true" />
            From a link
          </TabsTrigger>
        </TabsList>

        <TabsContent value="device" className="rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50">
          <button
            type="button"
            disabled={c.disabled}
            aria-describedby={`${c.id}-hint${deviceError ? ` ${devErrId}` : ""}`}
            aria-invalid={deviceError ? true : undefined}
            onClick={() => inputRef.current?.click()}
            onDragEnter={(e) => { e.preventDefault(); setOver(true) }}
            onDragOver={(e) => { e.preventDefault(); setOver(true) }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false) }}
            onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files) }}
            className={cn(
              "flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-lg border-2 border-dashed border-muted-foreground/80 bg-card px-6 py-7 text-center text-sm transition-colors motion-reduce:transition-none",
              "hover:border-foreground hover:bg-muted/50",
              "focus-visible:ring-3 focus-visible:ring-ring/50",
              isDrag && "border-solid border-foreground bg-muted/60",
              deviceError && !isDrag && "border-destructive",
              "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-muted-foreground/80 disabled:hover:bg-card",
            )}
          >
            <Upload aria-hidden="true" className="size-5" />
            <span className="font-medium">
              {isDrag ? "Release to add your file" : <>Drop a file here or <span className="underline underline-offset-4">browse</span></>}
            </span>
            <span id={`${c.id}-hint`} className="text-muted-foreground">{c.acceptLabel}, up to {formatSize(c.maxSize)}</span>
          </button>
          {deviceError ? (
            <FieldError id={devErrId} className="mt-2 flex items-start gap-1.5">
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{deviceError}</span>
            </FieldError>
          ) : null}
        </TabsContent>

        <TabsContent value="link" className="rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50">
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault()
              submitLink()
            }}
          >
            <FieldLabel htmlFor={urlId} className="mb-2 text-sm font-medium">Link to the file</FieldLabel>
            <div className="flex gap-2">
              <Input
                id={urlId}
                type="url"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                value={url}
                disabled={c.disabled || importing}
                placeholder="https://example.com/brief.pdf"
                aria-invalid={urlError ? true : undefined}
                aria-describedby={`${urlHintId}${urlError ? ` ${urlErrId}` : ""}`}
                onChange={(e) => {
                  setUrl(e.target.value)
                  if (urlError) setUrlError("")
                }}
                className="h-9 flex-1 border-muted-foreground/80 focus-visible:border-foreground"
              />
              <Button type="submit" disabled={c.disabled || importing} className={cn("h-9 px-4", outline)}>
                Import
              </Button>
            </div>
            <FieldDescription id={urlHintId} className="mt-2!">
              A public https link that ends in a file name, such as .pdf or .png.
            </FieldDescription>
            {urlError ? (
              <FieldError id={urlErrId} className="mt-1.5 flex items-start gap-1.5">
                <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span>{urlError}</span>
              </FieldError>
            ) : null}
          </form>
        </TabsContent>
      </Tabs>

      {file ? (
        <ul aria-label="Chosen file" className="mt-3">
          <li className="flex items-center gap-3 rounded-lg border border-muted-foreground/40 bg-card py-2.5 pr-2 pl-3">
            <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-md border border-muted-foreground/40 bg-background">
              <FileText className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{file.name}</p>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                {file.source === "device" ? <Monitor aria-hidden="true" className="size-3.5 shrink-0" /> : <LinkIcon aria-hidden="true" className="size-3.5 shrink-0" />}
                <span className="truncate">
                  {file.source === "device" ? "From your device" : `From ${file.host ?? "a link"}`}
                  {file.status === "importing" ? " · Importing…" : file.size ? ` · ${formatSize(file.size)}` : " · Size unknown"}
                </span>
                {file.status === "importing" ? <LoaderCircle aria-hidden="true" className="size-3.5 shrink-0 animate-spin motion-reduce:animate-none" /> : null}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={c.disabled}
              aria-label={`${file.status === "importing" ? "Cancel import of" : "Remove"} ${file.name}`}
              onClick={remove}
              className={cn("size-9", outline)}
            >
              <X aria-hidden="true" />
            </Button>
          </li>
        </ul>
      ) : null}
      <p id={`${uid}-live`} role="status" aria-live="polite" className="sr-only">{message}</p>
    </div>
  )
}

function simulateImport(url: string, { signal }: { signal: AbortSignal }) {
  return new Promise<{ name: string; size?: number }>((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort)
      if (/fail/i.test(url)) return reject(new Error("We could not fetch that link. Check it and try again."))
      const name = decodeURIComponent(new URL(url).pathname.split("/").filter(Boolean).pop() ?? "file")
      resolve({ name, size: 200 * 1024 + (url.length % 17) * 91 * 1024 })
    }, 1400)
    if (signal.aborted) return onAbort()
    signal.addEventListener("abort", onAbort, { once: true })
  })
}

function extensions(accept: string) {
  return accept.split(",").map((t) => t.trim().toLowerCase()).filter((t) => t.startsWith("."))
}

function matchesAccept(name: string, type: string, accept: string) {
  const tokens = accept.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)
  if (!tokens.length) return true
  const n = name.toLowerCase()
  const t = type.toLowerCase()
  return tokens.some((tok) => (tok.startsWith(".") ? n.endsWith(tok) : tok.endsWith("/*") ? t.startsWith(tok.slice(0, -1)) : t === tok))
}

function checkLink(raw: string, accept: string, acceptLabel: string) {
  const value = raw.trim()
  if (!value) return "Paste a link to a file."
  let link: URL
  try {
    link = new URL(value)
  } catch {
    return "That does not look like a link. Start it with https://"
  }
  if (link.protocol !== "https:") return "Use a link that starts with https://"
  const last = link.pathname.split("/").filter(Boolean).pop() ?? ""
  const ext = /\.[a-z0-9]{2,5}$/i.exec(last)?.[0].toLowerCase()
  if (!ext) return "That link does not point to a file. It should end in a file name, such as brief.pdf."
  const allowed = extensions(accept)
  if (allowed.length && !allowed.includes(ext)) return `${ext.slice(1).toUpperCase()} files are not accepted. Use ${acceptLabel}.`
  return ""
}

export function formatSize(bytes: number) {
  const mb = bytes / (1024 * 1024)
  if (mb >= 1) return `${new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 }).format(mb)} MB`
  return `${new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 }).format(Math.max(1, bytes / 1024))} KB`
}
