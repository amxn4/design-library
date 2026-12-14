"use client"

import { useEffect, useId, useRef, useState } from "react"
import { CircleAlert, CircleCheck, CloudUpload, File as FileIcon, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type FileUploadDropzoneFile = {
  id: string
  name: string
  size: number
  status?: "uploading" | "done" | "error"
  /** 0 to 100 while uploading */
  progress?: number
  /** shown when status is "error" */
  error?: string
}

export type FileUploadDropzoneUpload = (
  file: File,
  opts: { onProgress: (pct: number) => void; signal: AbortSignal },
) => Promise<void>

export type FileUploadDropzoneProps = {
  id: string
  name: string
  /** the visible label above the drop area */
  label: string
  /** the browse link text, inside "Drop files here or …" */
  browseLabel: string
  /** the same list the file picker takes, e.g. "image/png,image/jpeg,.pdf" */
  accept: string
  /** the types in words, shown in the hint and in rejection messages */
  acceptLabel: string
  /** bytes per file */
  maxSize: number
  multiple?: boolean
  /** forces the dragging look, for previews */
  dragging?: boolean
  disabled?: boolean
  /** files already chosen at the start */
  defaultFiles?: FileUploadDropzoneFile[]
  /** rejection messages shown at the start */
  defaultRejections?: string[]
  /** your upload call; the default is a local simulation (a name with "fail" fails) */
  upload?: FileUploadDropzoneUpload
  onFilesChange?: (files: FileUploadDropzoneFile[]) => void
  className?: string
}

export const fileUploadDropzoneDefaults: FileUploadDropzoneProps = {
  id: "attachments",
  name: "attachments",
  label: "Attachments",
  browseLabel: "browse",
  accept: "image/png,image/jpeg,application/pdf",
  acceptLabel: "PNG, JPG or PDF",
  maxSize: 10 * 1024 * 1024,
  multiple: true,
}

/** A large dashed drop area that is also a button: drag files in or press it to browse, with the chosen files listed under it. */
export function FileUploadDropzone(props: Partial<FileUploadDropzoneProps>) {
  const c = { ...fileUploadDropzoneDefaults, ...props }
  const uid = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const controllers = useRef(new Map<string, AbortController>())
  const raw = useRef(new Map<string, File>())
  const [files, setFiles] = useState<FileUploadDropzoneFile[]>(c.defaultFiles ?? [])
  const [rejections, setRejections] = useState<string[]>(c.defaultRejections ?? [])
  const [over, setOver] = useState(false)
  const [message, setMessage] = useState("")
  const upload = c.upload ?? simulateUpload
  const hintId = `${c.id}-hint`
  const errId = `${c.id}-error`
  const isDrag = (c.dragging || over) && !c.disabled

  useEffect(() => {
    const map = controllers.current
    return () => map.forEach((ctrl) => ctrl.abort())
  }, [])

  const patch = (id: string, change: Partial<FileUploadDropzoneFile>) =>
    setFiles((list) => {
      const next = list.map((f) => (f.id === id ? { ...f, ...change } : f))
      return next
    })

  const run = (id: string, file: File) => {
    const ctrl = new AbortController()
    controllers.current.set(id, ctrl)
    patch(id, { status: "uploading", progress: 0, error: undefined })
    upload(file, { onProgress: (pct) => patch(id, { progress: pct }), signal: ctrl.signal })
      .then(() => {
        patch(id, { status: "done", progress: 100 })
        setMessage(`${file.name} uploaded.`)
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return
        patch(id, { status: "error", error: e instanceof Error ? e.message : "Upload failed." })
        setMessage(`${file.name} failed to upload.`)
      })
      .finally(() => controllers.current.delete(id))
  }

  const add = (list: FileList | File[]) => {
    if (c.disabled) return
    const incoming = Array.from(list).slice(0, c.multiple ? undefined : 1)
    const bad: string[] = []
    const good: File[] = []
    for (const f of incoming) {
      if (!matchesAccept(f, c.accept)) bad.push(`${f.name}: use ${c.acceptLabel}`)
      else if (f.size > c.maxSize) bad.push(`${f.name}: over the ${formatSize(c.maxSize)} limit`)
      else good.push(f)
    }
    setRejections(bad)
    if (!good.length) {
      if (bad.length) setMessage(`${bad.length} ${bad.length === 1 ? "file was" : "files were"} not added. ${bad[0]}.`)
      return
    }
    const added = good.map((f, i) => {
      const id = `${uid}-${Date.now()}-${i}`
      raw.current.set(id, f)
      return { id, file: f }
    })
    const items: FileUploadDropzoneFile[] = added.map(({ id, file }) => ({ id, name: file.name, size: file.size, status: "uploading", progress: 0 }))
    const next = c.multiple ? [...files, ...items] : items
    setFiles(next)
    c.onFilesChange?.(next)
    setMessage(`${good.length} ${good.length === 1 ? "file" : "files"} added.`)
    added.forEach(({ id, file }) => run(id, file))
  }

  const remove = (f: FileUploadDropzoneFile) => {
    controllers.current.get(f.id)?.abort()
    raw.current.delete(f.id)
    const next = files.filter((x) => x.id !== f.id)
    setFiles(next)
    c.onFilesChange?.(next)
    setMessage(`${f.name} removed.`)
  }

  return (
    <div className={cn("w-full", c.className)}>
      <p id={`${c.id}-label`} className="mb-2 text-sm font-medium">{c.label}</p>
      <input
        ref={inputRef}
        type="file"
        id={c.id}
        name={c.name}
        accept={c.accept}
        multiple={c.multiple}
        disabled={c.disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(e) => {
          if (e.target.files) add(e.target.files)
          e.target.value = ""
        }}
      />
      <button
        type="button"
        disabled={c.disabled}
        aria-labelledby={`${c.id}-label ${c.id}-title ${hintId}`}
        aria-describedby={rejections.length ? errId : undefined}
        aria-invalid={rejections.length ? true : undefined}
        onClick={() => inputRef.current?.click()}
        onDragEnter={(e) => { e.preventDefault(); setOver(true) }}
        onDragOver={(e) => { e.preventDefault(); setOver(true) }}
        onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false) }}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files) }}
        className={cn(
          "flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-muted-foreground/80 bg-card px-6 py-8 text-center transition-colors motion-reduce:transition-none",
          "hover:border-foreground hover:bg-muted/50",
          "focus-visible:ring-3 focus-visible:ring-ring/50",
          isDrag && "border-solid border-foreground bg-muted/60",
          rejections.length > 0 && !isDrag && "border-destructive",
          "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-muted-foreground/80 disabled:hover:bg-card",
        )}
      >
        <span aria-hidden="true" className={cn("flex size-11 items-center justify-center rounded-full border border-muted-foreground/40 bg-background", isDrag && "border-foreground bg-foreground text-background")}>
          <CloudUpload className="size-5" />
        </span>
        <span id={`${c.id}-title`} className="text-sm font-medium">
          {isDrag ? (
            "Release to add your files"
          ) : (
            <>
              Drop files here or <span className="underline underline-offset-4">{c.browseLabel}</span>
            </>
          )}
        </span>
        {" "}
        <span id={hintId} className="text-sm text-muted-foreground">
          {c.acceptLabel}, up to {formatSize(c.maxSize)} each
        </span>
      </button>

      {rejections.length ? (
        <ul id={errId} role="list" aria-live="assertive" className="mt-3 flex flex-col gap-1.5 text-sm text-destructive">
          {rejections.map((r) => (
            <li key={r} className="flex items-start gap-1.5">
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{r}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {files.length ? (
        <ul aria-label="Chosen files" className="mt-3 flex flex-col gap-2">
          {files.map((f) => (
            <li key={f.id} className="flex items-center gap-3 rounded-lg border border-muted-foreground/40 bg-card py-2 pr-2 pl-3">
              <FileIcon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{f.name}</p>
                <p className={cn("flex items-center gap-1.5 text-xs text-muted-foreground", f.status === "error" && "text-destructive")}>
                  {f.status === "done" ? <CircleCheck aria-hidden="true" className="size-3.5 shrink-0" /> : null}
                  {f.status === "error" ? <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" /> : null}
                  <span>
                    {formatSize(f.size)}
                    {f.status === "uploading" ? ` · Uploading ${Math.round(f.progress ?? 0)}%` : null}
                    {f.status === "done" ? " · Uploaded" : null}
                    {f.status === "error" ? ` · ${f.error ?? "Upload failed."}` : null}
                  </span>
                </p>
                {f.status === "uploading" ? (
                  <div role="progressbar" aria-label={`Uploading ${f.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(f.progress ?? 0)} className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-foreground transition-[width] motion-reduce:transition-none" style={{ width: `${f.progress ?? 0}%` }} />
                  </div>
                ) : null}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={c.disabled}
                aria-label={`${f.status === "uploading" ? "Cancel" : "Remove"} ${f.name}`}
                onClick={() => remove(f)}
                className="size-9 focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <X aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      <p role="status" aria-live="polite" className="sr-only">{message}</p>
    </div>
  )
}

function simulateUpload(file: File, { onProgress, signal }: { onProgress: (pct: number) => void; signal: AbortSignal }) {
  return new Promise<void>((resolve, reject) => {
    let pct = 0
    let timer: ReturnType<typeof setTimeout>
    const onAbort = () => {
      clearTimeout(timer)
      reject(new DOMException("Aborted", "AbortError"))
    }
    if (signal.aborted) return onAbort()
    signal.addEventListener("abort", onAbort, { once: true })
    const tick = () => {
      pct = Math.min(100, pct + 10)
      if (/fail/i.test(file.name) && pct >= 60) {
        signal.removeEventListener("abort", onAbort)
        return reject(new Error("Upload failed. Try again."))
      }
      onProgress(pct)
      if (pct >= 100) {
        signal.removeEventListener("abort", onAbort)
        return resolve()
      }
      timer = setTimeout(tick, 150)
    }
    timer = setTimeout(tick, 150)
  })
}

function matchesAccept(file: File, accept: string) {
  const tokens = accept.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean)
  if (!tokens.length) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return tokens.some((t) => (t.startsWith(".") ? name.endsWith(t) : t.endsWith("/*") ? type.startsWith(t.slice(0, -1)) : type === t))
}

export function formatSize(bytes: number) {
  const mb = bytes / (1024 * 1024)
  if (mb >= 1) return `${new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 }).format(mb)} MB`
  return `${new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 }).format(Math.max(1, bytes / 1024))} KB`
}
