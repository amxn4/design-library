"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  Check,
  Clock,
  File,
  FileArchive,
  FileCode,
  FileImage,
  FileText,
  FileVideo,
  Loader2,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Upload,
  X,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

export type UploadStatus = "queued" | "uploading" | "paused" | "done" | "error";

export type UploadKind =
  | "image"
  | "video"
  | "audio"
  | "archive"
  | "code"
  | "document"
  | "other";

export type UploadFile = {
  id: string;
  name: string;
  /** File size in bytes. */
  size: number;
  kind?: UploadKind;
  /** Initial status. @default "queued" */
  status?: UploadStatus;
  /** Initial completion, from 0 to 100. @default 0 */
  progress?: number;
  /** Message shown under a failed file, e.g. a network hint. */
  error?: string;
};

export type UploadQueueProps = React.ComponentProps<"div"> & {
  /** Files rendered in the queue. Updating the identity resets the queue. */
  files: UploadFile[];
  /** Card heading. @default "Uploads" */
  title?: string;
  /** Sentence under the heading. */
  description?: string;
  /** Advance progress automatically. @default true */
  simulate?: boolean;
  /** Number of parallel uploads. @default 2 */
  concurrency?: number;
  /** Multiplies the simulated speed. @default 1 */
  speed?: number;
  /** Called once per file when its progress reaches 100. */
  onComplete?: (file: UploadFile) => void;
  /** Called when the visitor retries a failed file. */
  onRetry?: (file: UploadFile) => void;
  /** Called when the visitor retries every failed file at once. */
  onRetryAll?: (files: UploadFile[]) => void;
  /** Called when a file is removed from the queue. */
  onRemove?: (file: UploadFile) => void;
};

type QueueItem = UploadFile & {
  status: UploadStatus;
  progress: number;
};

const KIND_ICONS: Record<UploadKind, React.ComponentType<{ className?: string }>> = {
  image: FileImage,
  video: FileVideo,
  audio: Music2,
  archive: FileArchive,
  code: FileCode,
  document: FileText,
  other: File,
};

function kindFromName(name: string): UploadKind {
  const extension = name.split(".").pop()?.toLowerCase() ?? "";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"].includes(extension))
    return "image";
  if (["mp4", "mov", "webm", "mkv", "avi"].includes(extension)) return "video";
  if (["mp3", "wav", "m4a", "ogg", "flac"].includes(extension)) return "audio";
  if (["zip", "rar", "7z", "tar", "gz"].includes(extension)) return "archive";
  if (
    ["ts", "tsx", "js", "jsx", "json", "css", "html", "md", "sh", "py"].includes(
      extension,
    )
  )
    return "code";
  if (["pdf", "doc", "docx", "txt", "rtf", "csv", "xls", "xlsx"].includes(extension))
    return "document";
  return "other";
}

function formatBytes(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  );
  const value = bytes / Math.pow(1024, exponent);
  const decimals = value >= 10 || exponent === 0 ? 0 : 1;
  return `${value.toFixed(decimals)} ${units[exponent]}`;
}

function StatusIcon({ status }: { status: UploadStatus }) {
  if (status === "done") return <Check className="size-3.5" aria-hidden="true" />;
  if (status === "error")
    return <AlertCircle className="size-3.5" aria-hidden="true" />;
  if (status === "paused") return <Pause className="size-3.5" aria-hidden="true" />;
  if (status === "uploading")
    return (
      <Loader2
        className="size-3.5 motion-safe:animate-spin"
        aria-hidden="true"
      />
    );
  return <Clock className="size-3.5" aria-hidden="true" />;
}

const STATUS_TONE: Record<UploadStatus, string> = {
  queued: "text-muted-foreground",
  uploading: "text-primary",
  paused: "text-amber-600 dark:text-amber-400",
  done: "text-emerald-600 dark:text-emerald-400",
  error: "text-rose-600 dark:text-rose-400",
};

const BAR_TONE: Record<UploadStatus, string> = {
  queued: "bg-muted-foreground/30",
  uploading: "bg-primary",
  paused: "bg-amber-500",
  done: "bg-emerald-500",
  error: "bg-rose-500",
};

/**
 * An upload queue that simulates parallel progress, with per-file pause, resume,
 * retry, cancel and remove actions, an overall weighted progress bar, animated
 * status reflow, file-type icons and byte-aware formatting. Wide progress
 * animations are skipped when the visitor prefers reduced motion.
 *
 * @requires react, motion/react, lucide-react
 */
export function UploadQueue({
  files,
  title = "Uploads",
  description,
  simulate = true,
  concurrency = 2,
  speed = 1,
  onComplete,
  onRetry,
  onRetryAll,
  onRemove,
  className,
  ...props
}: UploadQueueProps) {
  const reduce = useHydratedReducedMotion();
  const [items, setItems] = React.useState<QueueItem[]>(() =>
    files.map((file) => ({
      ...file,
      status: file.status ?? "queued",
      progress:
        file.progress ?? (file.status === "done" ? 100 : 0),
    })),
  );
  const [announcement, setAnnouncement] = React.useState("");
  const notified = React.useRef<Set<string>>(
    new Set(
      files
        .filter((file) => file.status === "done" || (file.progress ?? 0) >= 100)
        .map((file) => file.id),
    ),
  );
  const fileSignature = files
    .map((file) =>
      [
        file.id,
        file.name,
        file.size,
        file.kind ?? "",
        file.status ?? "",
        file.progress ?? "",
        file.error ?? "",
      ].join(":"),
    )
    .join("|");

  React.useEffect(() => {
    setItems(
      files.map((file) => ({
        ...file,
        status: file.status ?? "queued",
        progress: file.progress ?? (file.status === "done" ? 100 : 0),
      })),
    );
    notified.current = new Set(
      files
        .filter((file) => file.status === "done" || (file.progress ?? 0) >= 100)
        .map((file) => file.id),
    );
    // The signature only changes when the supplied file list changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileSignature]);

  const hasWork = items.some(
    (item) => item.status === "uploading" || item.status === "queued",
  );

  React.useEffect(() => {
    if (!simulate || !hasWork) return;
    const parallel = Math.max(1, Math.floor(concurrency));
    const timer = window.setInterval(() => {
      setItems((previous) => {
        let active = previous.filter(
          (item) => item.status === "uploading",
        ).length;
        const promoted = previous.map((item) => {
          if (item.status === "queued" && active < parallel) {
            active += 1;
            return { ...item, status: "uploading" as const };
          }
          return item;
        });
        return promoted.map((item, index) => {
          if (item.status !== "uploading") return item;
          const increment = (1.1 + (index % 4) * 0.5) * Math.max(0.2, speed);
          const next = Math.min(100, item.progress + increment);
          if (next >= 100) {
            return { ...item, progress: 100, status: "done" as const };
          }
          return { ...item, progress: next };
        });
      });
    }, 130);
    return () => window.clearInterval(timer);
  }, [concurrency, hasWork, simulate, speed]);

  React.useEffect(() => {
    const finished: string[] = [];
    for (const item of items) {
      if (item.status === "done" && !notified.current.has(item.id)) {
        notified.current.add(item.id);
        onComplete?.(item);
        finished.push(item.name);
      }
    }
    if (finished.length > 0) {
      const allDone = items.every((entry) => entry.status === "done");
      setAnnouncement(
        allDone
          ? `All ${items.length} files uploaded.`
          : `${finished.join(", ")} uploaded.`,
      );
    }
  }, [items, onComplete]);

  const totals = React.useMemo(() => {
    const bytes = items.reduce((sum, item) => sum + Math.max(0, item.size), 0);
    const uploaded = items.reduce(
      (sum, item) =>
        sum + Math.max(0, item.size) * (Math.min(100, item.progress) / 100),
      0,
    );
    const done = items.filter((item) => item.status === "done").length;
    const percent = bytes > 0 ? Math.round((uploaded / bytes) * 100) : 0;
    return { bytes, uploaded, done, percent };
  }, [items]);

  const failedCount = items.filter((item) => item.status === "error").length;

  const update = (id: string, patch: Partial<QueueItem>) => {
    setItems((previous) =>
      previous.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const remove = (item: QueueItem) => {
    setItems((previous) => previous.filter((entry) => entry.id !== item.id));
    notified.current.delete(item.id);
    onRemove?.(item);
    setAnnouncement(`${item.name} removed from the queue.`);
  };

  const retry = (item: QueueItem) => {
    update(item.id, { status: "queued", progress: 0, error: undefined });
    onRetry?.(item);
    setAnnouncement(`Retrying ${item.name}.`);
  };

  const retryAll = () => {
    const failed = items.filter((item) => item.status === "error");
    if (failed.length === 0) return;
    setItems((previous) =>
      previous.map((item) =>
        item.status === "error"
          ? { ...item, status: "queued", progress: 0, error: undefined }
          : item,
      ),
    );
    onRetryAll?.(failed);
    setAnnouncement(
      `Retrying ${failed.length} ${failed.length === 1 ? "file" : "files"}.`,
    );
  };

  const clearDone = () => {
    const doneCount = items.filter((item) => item.status === "done").length;
    setItems((previous) =>
      previous.filter((item) => item.status !== "done"),
    );
    if (doneCount > 0) {
      setAnnouncement(
        `Cleared ${doneCount} completed ${doneCount === 1 ? "file" : "files"}.`,
      );
    }
  };

  const statusLabel = (item: QueueItem) => {
    if (item.status === "done") return "Uploaded";
    if (item.status === "error") return "Failed, retry available";
    if (item.status === "paused") return "Paused";
    if (item.status === "queued") return "Waiting";
    return `Uploading ${Math.round(item.progress)}%`;
  };

  return (
    <div
      data-slot="upload-queue"
      data-state={
        hasWork
          ? "uploading"
          : items.length > 0 && totals.done === items.length
            ? "complete"
            : "idle"
      }
      aria-busy={hasWork}
      className={cn(
        "flex w-full max-w-2xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Upload className="size-5" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <h3 className="text-base font-semibold tracking-[-0.01em]">
              {title}
            </h3>
            {description ? (
              <p className="text-sm leading-5 text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
        </div>
        <span className="shrink-0 rounded-full border bg-muted/40 px-2.5 py-1 text-xs font-medium tabular-nums text-muted-foreground">
          {totals.done}/{items.length} uploaded
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="font-medium text-muted-foreground">
            Overall progress
          </span>
          <span className="tabular-nums text-muted-foreground">
            {totals.percent}%
          </span>
        </div>
        <span
          role="progressbar"
          aria-label="Overall upload progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={totals.percent}
          aria-valuetext={`${totals.percent}% uploaded`}
          className="block h-2 w-full overflow-hidden rounded-full bg-muted"
        >
          <motion.span
            className="block h-full rounded-full bg-primary"
            initial={false}
            animate={{ width: `${totals.percent}%` }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 180, damping: 28 }
            }
          />
        </span>
        <p className="sr-only">
          {totals.done} of {items.length} files uploaded, {totals.percent}%
          complete.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-10 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Upload className="size-4" aria-hidden="true" />
          </span>
          <p className="text-sm font-medium">Nothing in the queue</p>
          <p className="text-xs text-muted-foreground">
            Add files to start an upload.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const kind = item.kind ?? kindFromName(item.name);
              const Icon = KIND_ICONS[kind];
              const canPause = item.status === "uploading";
              const canResume =
                item.status === "paused" || item.status === "queued";
              const canRetry = item.status === "error";

              return (
                <motion.li
                  key={item.id}
                  layout
                  initial={reduce ? false : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: 12 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 380, damping: 34 }
                  }
                  className="flex flex-col gap-2 rounded-xl border bg-background p-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Icon className="size-4" />
                    </span>

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium">
                          {item.name}
                        </p>
                        <span
                          className={cn(
                            "flex shrink-0 items-center gap-1 text-xs font-medium tabular-nums",
                            STATUS_TONE[item.status],
                          )}
                        >
                          <StatusIcon status={item.status} />
                          {Math.round(item.progress)}%
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <span className="tabular-nums">
                          {formatBytes(item.size)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">
                          {statusLabel(item)}
                        </span>
                      </div>
                      {item.status === "error" && item.error ? (
                        <p className="text-xs leading-5 text-rose-600 dark:text-rose-400">
                          {item.error}
                        </p>
                      ) : null}
                      <span
                        role="progressbar"
                        aria-label={`${item.name} upload progress`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(item.progress)}
                        aria-valuetext={`${Math.round(item.progress)}%`}
                        className="mt-0.5 block h-1.5 w-full overflow-hidden rounded-full bg-muted"
                      >
                        <motion.span
                          className={cn(
                            "block h-full rounded-full",
                            BAR_TONE[item.status],
                          )}
                          initial={false}
                          animate={{ width: `${item.progress}%` }}
                          transition={
                            reduce
                              ? { duration: 0 }
                              : { type: "spring", stiffness: 220, damping: 30 }
                          }
                        />
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {canPause ? (
                        <button
                          type="button"
                          onClick={() =>
                            update(item.id, { status: "paused" })
                          }
                          aria-label={`Pause ${item.name}`}
                          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Pause className="size-4" aria-hidden="true" />
                        </button>
                      ) : null}
                      {canResume ? (
                        <button
                          type="button"
                          onClick={() =>
                            update(item.id, { status: "uploading" })
                          }
                          aria-label={`Resume ${item.name}`}
                          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Play className="size-4" aria-hidden="true" />
                        </button>
                      ) : null}
                      {canRetry ? (
                        <button
                          type="button"
                          onClick={() => retry(item)}
                          aria-label={`Retry ${item.name}`}
                          className="rounded-md p-1.5 text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-400"
                        >
                          <RotateCcw className="size-4" aria-hidden="true" />
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => remove(item)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
        <span>
          {Math.max(1, concurrency)} parallel upload
          {Math.max(1, concurrency) === 1 ? "" : "s"} · pausing keeps the
          partial file
        </span>
        <div className="flex items-center gap-1">
          {failedCount > 0 ? (
            <button
              type="button"
              onClick={retryAll}
              className="rounded-md px-2 py-1 font-medium text-rose-600 transition-colors hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-rose-400"
            >
              Retry failed ({failedCount})
            </button>
          ) : null}
          {totals.done > 0 ? (
            <button
              type="button"
              onClick={clearDone}
              className="rounded-md px-2 py-1 font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Clear completed
            </button>
          ) : null}
        </div>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </div>
  );
}

export default UploadQueue;
