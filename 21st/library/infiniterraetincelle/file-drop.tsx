"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

/** Returns the reduced-motion preference only after hydration to avoid SSR mismatches. */
function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

export type FileDropStatus = "idle" | "uploading" | "done" | "error";

export type FileDropVariant = "default" | "compact";

/** Presentation of the file list: stacked rows or a thumbnail grid. @default "list" */
export type FileDropLayout = "list" | "grid";

/** Order applied to the rendered rows. @default "none" */
export type FileDropSort = "none" | "name" | "size" | "status";

export type FileDropLabels = {
  /** Overlay copy shown while files are dragged over the zone. */
  drop: string;
  /** Suffix shown after a completed row, e.g. `Uploaded`. */
  uploaded: string;
  /** Label used in the aggregate summary for failed rows. */
  failed: string;
  /** Prefix of the retry button's accessible name. */
  retry: string;
  /** Prefix of the remove button's accessible name. */
  remove: string;
  /** Prefix of the open button's accessible name. */
  open: string;
  /** Prefix of the progress bar's accessible name. */
  progress: string;
  /** Suffix of the aggregate summary, e.g. `3 of 4 uploaded`. */
  summary: string;
  /** Prefix of the live-region message while files upload. */
  uploading: string;
  /** Live-region message once every file is done. */
  complete: string;
  /** Live-region message when the upload fails. */
  uploadError: string;
  /** Suffix of the live-region message when files are queued. */
  ready: string;
  /** Prefix of the "too many files" error. */
  limit: string;
  /** Suffix of the "wrong file type" rejection. */
  rejectedType: string;
  /** Text placed before the size limit in the "file too large" rejection. */
  tooLarge: string;
};

const DEFAULT_LABELS: FileDropLabels = {
  drop: "Release to upload",
  uploaded: "Uploaded",
  failed: "failed",
  retry: "Retry",
  remove: "Remove",
  open: "Open",
  progress: "Upload progress for",
  summary: "uploaded",
  uploading: "Uploading",
  complete: "Upload complete",
  uploadError: "Upload error",
  ready: "ready",
  limit: "You can upload up to",
  rejectedType: "is not an accepted file type.",
  tooLarge: "is larger than",
};

const STATUS_RANK: Record<FileDropStatus, number> = {
  uploading: 0,
  error: 1,
  idle: 2,
  done: 3,
};

function sortItems(items: FileDropItem[], sort: FileDropSort): FileDropItem[] {
  if (sort === "none") return items;
  const copy = [...items];
  if (sort === "name") {
    copy.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sort === "size") {
    copy.sort((a, b) => b.size - a.size);
  } else {
    copy.sort(
      (a, b) =>
        STATUS_RANK[a.status ?? "idle"] - STATUS_RANK[b.status ?? "idle"],
    );
  }
  return copy;
}

export type FileDropItem = {
  /** Stable identifier used as the React key and by removal callbacks. */
  id: string;
  /** File name shown in the row. */
  name: string;
  /** File size in bytes. */
  size: number;
  /** Optional MIME type, used to pick the file badge colour. */
  type?: string;
  /** Optional thumbnail URL, shown instead of the extension badge. */
  thumbnail?: string;
  /** Visual state of this row. @default "idle" */
  status?: FileDropStatus;
  /** Upload progress from 0 to 100 for `uploading` rows. */
  progress?: number;
  /** Error message shown under the row. */
  error?: string;
};

export type FileDropRejection = {
  file: File;
  reason: string;
};

export type FileDropProps = Omit<
  React.ComponentProps<"div">,
  "onDrop" | "onChange" | "onError" | "children"
> & {
  /** Called with the validated files selected via drop, browse, or paste. */
  onFiles?: (files: File[]) => void;
  /** Called when the remove button of a row is pressed. */
  onFileRemove?: (item: FileDropItem) => void;
  /** Called when the retry button of an error row is pressed. */
  onRetry?: (item: FileDropItem) => void;
  /** Called when the open button of a row is pressed, e.g. to preview a file. */
  onFileOpen?: (item: FileDropItem) => void;
  /** Called when a file fails the `accept`, `maxSize`, or `maxFiles` check. */
  onError?: (message: string) => void;
  /** Called with every rejected file and the reason it was refused. */
  onReject?: (rejections: FileDropRejection[]) => void;
  /** Comma-separated list of extensions or MIME types, e.g. `.png,image/*`. */
  accept?: string;
  /** Allow more than one file. Defaults to `false`. */
  multiple?: boolean;
  /** Maximum file size in bytes. Omit to disable the check. */
  maxSize?: number;
  /** Maximum number of files shown in the list. @default unlimited */
  maxFiles?: number;
  /** Disable interaction and dim the zone. */
  disabled?: boolean;
  /** Controlled list of files rendered under the drop zone. */
  files?: FileDropItem[];
  /** Initial list when the component manages its own files. */
  defaultFiles?: FileDropItem[];
  /** Show the file list under the drop zone. @default true */
  showFileList?: boolean;
  /** Visual density of the drop zone and the rows. @default "default" */
  variant?: FileDropVariant;
  /** Render the files as stacked rows or as a thumbnail grid. @default "list" */
  layout?: FileDropLayout;
  /** Number of columns in the grid layout. @default 3 */
  gridColumns?: number;
  /** Show the aggregate upload summary above the file rows. @default true */
  showSummary?: boolean;
  /** Order in which the rows are displayed. @default "none" */
  sort?: FileDropSort;
  /** Override every interface string, e.g. for localisation. */
  labels?: Partial<FileDropLabels>;
  /** Copy shown in the overlay while files are dragged over the zone. @default labels.drop */
  dropLabel?: string;
  /** Allow pasting files from the clipboard anywhere on the page. @default false */
  paste?: boolean;
  /** Upload progress from `0` to `100` for the single-file fallback mode. */
  progress?: number;
  /** Controlled drop-zone state for the single-file fallback mode. */
  status?: FileDropStatus;
  /** Message shown when the zone is in the `error` state. */
  errorMessage?: string;
  /** Controlled file name shown in the file row (single-file fallback). */
  fileName?: string;
  /** Controlled file size in bytes shown next to `fileName`. */
  fileSize?: number;
  /** Primary label inside the zone. */
  title?: string;
  /** Secondary hint inside the zone. */
  hint?: string;
  /** Custom icon rendered above the title. */
  icon?: React.ReactNode;
  /** Replace the default icon/title block while keeping the file list. */
  children?: React.ReactNode;
};

function formatSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024)),
  );
  const value = bytes / Math.pow(1024, exponent);
  const rounded =
    value >= 10 || exponent === 0
      ? Math.round(value)
      : Math.round(value * 10) / 10;
  return `${rounded} ${units[exponent]}`;
}

function extensionOf(name: string) {
  const dot = name.lastIndexOf(".");
  const extension = dot >= 0 ? name.slice(dot + 1) : "";
  return extension ? extension.slice(0, 4).toUpperCase() : "FILE";
}

function fileTone(name: string, type?: string) {
  const extension = extensionOf(name).toLowerCase();
  const mime = (type ?? "").toLowerCase();
  if (
    mime.startsWith("image/") ||
    ["png", "jpg", "jpeg", "gif", "webp", "svg", "avif"].includes(extension)
  ) {
    return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
  }
  if (extension === "pdf") {
    return "bg-rose-500/10 text-rose-600 dark:text-rose-400";
  }
  if (["doc", "docx", "txt", "md", "rtf"].includes(extension)) {
    return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
  }
  if (["xls", "xlsx", "csv"].includes(extension)) {
    return "bg-green-500/10 text-green-600 dark:text-green-400";
  }
  if (["zip", "rar", "7z", "tar", "gz"].includes(extension)) {
    return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
  }
  if (mime.startsWith("audio/") || mime.startsWith("video/")) {
    return "bg-violet-500/10 text-violet-600 dark:text-violet-400";
  }
  return "bg-muted text-muted-foreground";
}

function matchesAccept(file: File, accept?: string) {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((pattern) => pattern.trim().toLowerCase())
    .some((pattern) => {
      if (!pattern) return false;
      if (pattern === "*" || pattern === "*/*") return true;
      if (pattern.startsWith(".")) return name.endsWith(pattern);
      if (pattern.endsWith("/*")) return type.startsWith(pattern.slice(0, -1));
      return type === pattern;
    });
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-5">
      <path
        d="M12 16V5m0 0L8 9m4-4 4 4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 15.5v2A2.5 2.5 0 0 0 7 20h10a2.5 2.5 0 0 0 2.5-2.5v-2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5">
      <path
        d="m4 4 8 8M12 4l-8 8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
      <path
        d="M10 3.2 17 16H3z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M10 8v3.4"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="10" cy="13.6" r="0.9" fill="currentColor" />
    </svg>
  );
}

function RetryIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5">
      <path
        d="M13 8a5 5 0 1 1-1.6-3.7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M13 2.8V5h-2.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5">
      <path
        d="M1.6 8S3.9 3.8 8 3.8 14.4 8 14.4 8 12.1 12.2 8 12.2 1.6 8 1.6 8Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="8" r="1.9" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function SpinnerIcon({ reduce }: { reduce: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-4 text-primary"
      animate={reduce ? undefined : { rotate: 360 }}
      transition={
        reduce
          ? undefined
          : { repeat: Number.POSITIVE_INFINITY, duration: 0.9, ease: "linear" }
      }
    >
      <circle
        cx="12"
        cy="12"
        r="8.5"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="2"
      />
      <path
        d="M20.5 12A8.5 8.5 0 0 0 12 3.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}

function CheckIcon({ reduce }: { reduce: boolean }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-4">
      <motion.path
        d="M4.5 10.4 8 14l7.5-8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reduce ? { duration: 0 } : { duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
      />
    </svg>
  );
}

function FileRow({
  item,
  reduce,
  disabled,
  variant,
  labels,
  onRemove,
  onRetry,
  onOpen,
}: {
  item: FileDropItem;
  reduce: boolean;
  disabled: boolean;
  variant: FileDropVariant;
  labels: FileDropLabels;
  onRemove: (item: FileDropItem) => void;
  onRetry?: (item: FileDropItem) => void;
  onOpen?: (item: FileDropItem) => void;
}) {
  const status = item.status ?? "idle";
  const uploading = status === "uploading";
  const done = status === "done";
  const failed = status === "error" || Boolean(item.error);
  const progress =
    typeof item.progress === "number"
      ? Math.min(100, Math.max(0, item.progress))
      : null;
  const compact = variant === "compact";

  return (
    <li
      data-slot="file-drop-item"
      data-status={failed ? "error" : status}
      className={cn(
        "flex flex-col gap-2 rounded-xl border border-border bg-card/60 text-card-foreground",
        compact ? "px-2.5 py-2" : "px-3 py-2.5",
      )}
    >
      <div className="flex items-center gap-3">
        {item.thumbnail ? (
          <span className="relative size-9 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
            <img
              src={item.thumbnail}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-full w-full object-cover"
            />
          </span>
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-lg text-[10px] font-semibold tracking-wide",
              fileTone(item.name, item.type),
            )}
          >
            {extensionOf(item.name)}
          </span>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">
            {item.name}
          </p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="tabular-nums">{formatSize(item.size)}</span>
            {uploading && progress !== null ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums text-primary">
                  {Math.round(progress)}%
                </span>
              </>
            ) : null}
            {done ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {labels.uploaded}
                </span>
              </>
            ) : null}
          </p>
        </div>

        <span
          aria-hidden="true"
          className={cn(
            "flex size-6 shrink-0 items-center justify-center",
            done && "text-emerald-600 dark:text-emerald-400",
            failed && "text-destructive",
          )}
        >
          {uploading ? (
            <SpinnerIcon reduce={reduce} />
          ) : done ? (
            <CheckIcon reduce={reduce} />
          ) : failed ? (
            <AlertIcon />
          ) : null}
        </span>

        {onOpen ? (
          <button
            type="button"
            disabled={disabled}
            aria-label={`${labels.open} ${item.name}`}
            onClick={() => onOpen(item)}
            className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
          >
            <EyeIcon />
          </button>
        ) : null}

        {failed && onRetry ? (
          <button
            type="button"
            disabled={disabled}
            aria-label={`${labels.retry} ${item.name}`}
            onClick={() => onRetry(item)}
            className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
          >
            <RetryIcon />
          </button>
        ) : null}

        <button
          type="button"
          disabled={disabled}
          aria-label={`${labels.remove} ${item.name}`}
          onClick={() => onRemove(item)}
          className="-mr-1 flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
        >
          <XIcon />
        </button>
      </div>

      {uploading && progress !== null ? (
        <span
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          aria-label={`${labels.progress} ${item.name}`}
          className="block h-1.5 w-full overflow-hidden rounded-full bg-border"
        >
          <motion.span
            className="block h-full rounded-full bg-primary"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 220, damping: 26 }
            }
          />
        </span>
      ) : null}

      {failed && item.error ? (
        <p role="alert" className="text-xs leading-relaxed text-destructive">
          {item.error}
        </p>
      ) : null}
    </li>
  );
}

function FileTile({
  item,
  reduce,
  disabled,
  labels,
  onRemove,
  onRetry,
  onOpen,
}: {
  item: FileDropItem;
  reduce: boolean;
  disabled: boolean;
  labels: FileDropLabels;
  onRemove: (item: FileDropItem) => void;
  onRetry?: (item: FileDropItem) => void;
  onOpen?: (item: FileDropItem) => void;
}) {
  const status = item.status ?? "idle";
  const uploading = status === "uploading";
  const done = status === "done";
  const failed = status === "error" || Boolean(item.error);
  const progress =
    typeof item.progress === "number"
      ? Math.min(100, Math.max(0, item.progress))
      : null;

  return (
    <li
      data-slot="file-drop-item"
      data-status={failed ? "error" : status}
      title={item.error ?? item.name}
      className={cn(
        "group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted",
        failed && "ring-1 ring-destructive/40",
      )}
    >
      {item.thumbnail ? (
        <img
          src={item.thumbnail}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className={cn(
            "flex h-full w-full items-center justify-center",
            fileTone(item.name, item.type),
          )}
        >
          <span className="text-xl font-semibold tracking-wide">
            {extensionOf(item.name)}
          </span>
        </span>
      )}

      <span className="pointer-events-none absolute inset-x-0 bottom-0 block bg-gradient-to-t from-black/80 via-black/35 to-transparent p-2 pt-7">
        <span className="block truncate text-[11px] font-medium text-white">
          {item.name}
        </span>
        <span className="flex items-center gap-1 text-[10px] tabular-nums text-white/70">
          {formatSize(item.size)}
          {uploading && progress !== null ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{Math.round(progress)}%</span>
            </>
          ) : null}
          {done ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-300">{labels.uploaded}</span>
            </>
          ) : null}
        </span>
      </span>

      {uploading && progress !== null ? (
        <span
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          aria-label={`${labels.progress} ${item.name}`}
          className="absolute inset-x-0 top-0 block h-1 bg-black/30"
        >
          <motion.span
            className="block h-full bg-primary"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: "spring", stiffness: 220, damping: 26 }
            }
          />
        </span>
      ) : null}

      {done || failed || uploading ? (
        <span
          aria-hidden="true"
          className={cn(
            "absolute right-1.5 top-1.5 flex size-5 items-center justify-center rounded-full shadow-sm backdrop-blur",
            done && "bg-emerald-500 text-white",
            failed && "bg-destructive text-destructive-foreground",
            uploading && "bg-background/80 text-primary",
          )}
        >
          {uploading ? (
            <SpinnerIcon reduce={reduce} />
          ) : done ? (
            <CheckIcon reduce={reduce} />
          ) : (
            <AlertIcon />
          )}
        </span>
      ) : null}

      <span className="absolute left-1.5 top-1.5 flex gap-1">
        {onOpen ? (
          <button
            type="button"
            disabled={disabled}
            aria-label={`${labels.open} ${item.name}`}
            onClick={() => onOpen(item)}
            className="flex size-6 items-center justify-center rounded-full bg-background/80 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
          >
            <EyeIcon />
          </button>
        ) : null}
        {failed && onRetry ? (
          <button
            type="button"
            disabled={disabled}
            aria-label={`${labels.retry} ${item.name}`}
            onClick={() => onRetry(item)}
            className="flex size-6 items-center justify-center rounded-full bg-background/80 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
          >
            <RetryIcon />
          </button>
        ) : null}
        <button
          type="button"
          disabled={disabled}
          aria-label={`${labels.remove} ${item.name}`}
          onClick={() => onRemove(item)}
          className="flex size-6 items-center justify-center rounded-full bg-background/80 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-destructive hover:text-destructive-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
        >
          <XIcon />
        </button>
      </span>

      {failed && item.error ? (
        <span role="alert" className="sr-only">
          {item.error}
        </span>
      ) : null}
    </li>
  );
}

function FileGrid({
  items,
  reduce,
  disabled,
  labels,
  columns,
  onRemove,
  onRetry,
  onOpen,
}: {
  items: FileDropItem[];
  reduce: boolean;
  disabled: boolean;
  labels: FileDropLabels;
  columns: number;
  onRemove: (item: FileDropItem) => void;
  onRetry?: (item: FileDropItem) => void;
  onOpen?: (item: FileDropItem) => void;
}) {
  return (
    <ul
      data-slot="file-drop-grid"
      className="grid gap-2"
      style={{
        gridTemplateColumns: `repeat(${Math.max(1, Math.min(6, Math.round(columns) || 3))}, minmax(0, 1fr))`,
      }}
    >
      {items.map((item) => (
        <FileTile
          key={item.id}
          item={item}
          reduce={reduce}
          disabled={disabled}
          labels={labels}
          onRemove={onRemove}
          onRetry={onRetry}
          onOpen={onOpen}
        />
      ))}
    </ul>
  );
}

/**
 * Accessible drag-and-drop upload zone with validation, multiple files, an
 * aggregate upload summary, list or thumbnail-grid layouts, a drag overlay,
 * removal, open, retry, paste support, sorting, localisable labels, and animated
 * progress/check states. Styling uses Tailwind and shadcn theme tokens so it
 * adapts to light and dark mode. Pass `files` to control the list, or let the
 * component manage it.
 *
 * @requires react, motion/react
 */
export function FileDrop({
  onFiles,
  onFileRemove,
  onRetry,
  onFileOpen,
  onError,
  onReject,
  accept,
  multiple = false,
  maxSize,
  maxFiles,
  disabled = false,
  files,
  defaultFiles,
  showFileList = true,
  variant = "default",
  layout = "list",
  gridColumns = 3,
  showSummary = true,
  sort = "none",
  labels,
  dropLabel,
  paste = false,
  progress,
  status,
  errorMessage,
  fileName,
  fileSize,
  title = "Drop a file or browse",
  hint,
  icon,
  className,
  children,
  ...props
}: FileDropProps) {
  const reduce = useHydratedReducedMotion();
  const text = React.useMemo<FileDropLabels>(
    () => ({ ...DEFAULT_LABELS, ...labels }),
    [labels],
  );
  const resolvedDropLabel = dropLabel ?? text.drop;
  const inputRef = React.useRef<HTMLInputElement>(null);
  const dragDepth = React.useRef(0);
  const itemsRef = React.useRef<FileDropItem[]>([]);
  const idPrefix = React.useId();
  const serial = React.useRef(0);
  const makeId = React.useCallback(
    () => `${idPrefix}-${serial.current++}`,
    [idPrefix],
  );

  const [internalItems, setInternalItems] = React.useState<FileDropItem[]>(
    () => defaultFiles ?? [],
  );
  const [dragging, setDragging] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const hintId = React.useId();
  const errorId = React.useId();
  const controlled = files !== undefined;

  const synthetic = React.useMemo<FileDropItem[]>(
    () =>
      fileName
        ? [
            {
              id: `${idPrefix}-controlled`,
              name: fileName,
              size: fileSize ?? 0,
              status: status ?? "idle",
              progress,
            },
          ]
        : [],
    [fileName, fileSize, idPrefix, progress, status],
  );

  const items = files ?? (internalItems.length > 0 ? internalItems : synthetic);
  itemsRef.current = items;

  const displayedError = errorMessage ?? error;
  const itemError = items.some(
    (item) => item.status === "error" || Boolean(item.error),
  );
  const derivedStatus: FileDropStatus =
    status ??
    (error
      ? "error"
      : items.some((item) => item.status === "uploading")
        ? "uploading"
        : items.length > 0 && items.every((item) => item.status === "done")
          ? "done"
          : itemError
            ? "error"
            : "idle");
  const resolvedStatus: FileDropStatus =
    error || errorMessage ? "error" : derivedStatus;
  const showError = resolvedStatus === "error" || Boolean(displayedError);

  const acceptFiles = React.useCallback(
    (list: FileList | null) => {
      if (!list || disabled) return;
      const incoming = Array.from(list);
      if (incoming.length === 0) return;

      const limit = multiple
        ? Math.max(1, maxFiles ?? Number.POSITIVE_INFINITY)
        : 1;
      const room = multiple
        ? Math.max(0, limit - itemsRef.current.length)
        : 1;

      if (room === 0) {
        const message = `${text.limit} ${limit} file${limit === 1 ? "" : "s"}.`;
        setError(message);
        onError?.(message);
        return;
      }

      const batch = incoming.slice(0, multiple ? room : 1);
      const rejected: FileDropRejection[] = [];

      for (const file of batch) {
        if (!matchesAccept(file, accept)) {
          rejected.push({
            file,
            reason: `${file.name} ${text.rejectedType}`,
          });
          continue;
        }
        if (maxSize !== undefined && file.size > maxSize) {
          rejected.push({
            file,
            reason: `${file.name} ${text.tooLarge} ${formatSize(maxSize)}.`,
          });
        }
      }

      if (rejected.length > 0) {
        const message = rejected[0]!.reason;
        setError(message);
        onError?.(message);
        onReject?.(rejected);
        return;
      }

      if (batch.length === 0) return;

      setError(null);
      const newItems: FileDropItem[] = batch.map((file) => ({
        id: makeId(),
        name: file.name,
        size: file.size,
        type: file.type,
        status: "idle",
      }));

      if (!controlled) {
        setInternalItems((previous) =>
          multiple ? [...previous, ...newItems].slice(0, limit) : newItems,
        );
      }
      onFiles?.(batch);
    },
    [
      accept,
      controlled,
      disabled,
      makeId,
      maxFiles,
      maxSize,
      multiple,
      onError,
      onFiles,
      onReject,
      text,
    ],
  );

  const open = React.useCallback(() => {
    if (disabled) return;
    inputRef.current?.click();
  }, [disabled]);

  const remove = React.useCallback(
    (item: FileDropItem) => {
      if (disabled) return;
      setError(null);
      if (!controlled) {
        setInternalItems((previous) =>
          previous.filter((entry) => entry.id !== item.id),
        );
      }
      onFileRemove?.(item);
    },
    [controlled, disabled, onFileRemove],
  );

  React.useEffect(() => {
    if (!paste || disabled) return;
    const handlePaste = (event: ClipboardEvent) => {
      const pasted = event.clipboardData?.files;
      if (!pasted || pasted.length === 0) return;
      event.preventDefault();
      acceptFiles(pasted);
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [acceptFiles, disabled, paste]);

  const stateClasses = showError
    ? "border-destructive/60 bg-destructive/5"
    : dragging
      ? "border-primary/70 bg-accent/60"
      : resolvedStatus === "done"
        ? "border-emerald-500/50 bg-emerald-500/5"
        : resolvedStatus === "uploading"
          ? "border-primary/40 bg-primary/5"
          : "border-border bg-muted/20 hover:border-primary/40 hover:bg-accent/40";

  const uploadingCount = items.filter(
    (item) => item.status === "uploading",
  ).length;
  const activeCount = uploadingCount || items.length;
  const liveMessage =
    resolvedStatus === "uploading"
      ? `${text.uploading} ${activeCount} file${activeCount === 1 ? "" : "s"}`
      : resolvedStatus === "done"
        ? text.complete
        : resolvedStatus === "error"
          ? text.uploadError
          : items.length > 0
            ? `${items.length} file${items.length === 1 ? "" : "s"} ${text.ready}`
            : "";

  const doneCount = items.filter((item) => item.status === "done").length;
  const failedCount = items.filter(
    (item) => item.status === "error" || Boolean(item.error),
  ).length;
  const overallProgress =
    items.length === 0
      ? 0
      : Math.round(
          items.reduce((sum, item) => {
            if (item.status === "done") return sum + 100;
            if (item.status === "error" || item.error) return sum;
            return sum + (item.progress ?? 0);
          }, 0) / items.length,
        );

  const displayItems = React.useMemo(
    () => sortItems(items, sort),
    [items, sort],
  );

  return (
    <div
      {...props}
      data-slot="file-drop"
      data-status={resolvedStatus}
      aria-disabled={disabled || undefined}
      className={cn("flex w-full max-w-sm flex-col gap-3", className)}
      onDragEnter={(event) => {
        if (disabled) return;
        if (!Array.from(event.dataTransfer.types).includes("Files")) return;
        event.preventDefault();
        dragDepth.current += 1;
        setDragging(true);
      }}
      onDragOver={(event) => {
        if (disabled) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (disabled) return;
        event.preventDefault();
        dragDepth.current = Math.max(0, dragDepth.current - 1);
        if (dragDepth.current === 0) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        if (disabled) return;
        dragDepth.current = 0;
        setDragging(false);
        acceptFiles(event.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(event) => {
          acceptFiles(event.target.files);
          event.target.value = "";
        }}
      />

      <button
        type="button"
        disabled={disabled}
        aria-label={title}
        aria-roledescription="file upload"
        aria-busy={resolvedStatus === "uploading" || undefined}
        aria-invalid={showError || undefined}
        aria-describedby={
          cn(
            hint && !children ? hintId : undefined,
            displayedError ? errorId : undefined,
          ) || undefined
        }
        onClick={open}
        className={cn(
          "group relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
          variant === "compact" ? "gap-2 px-4 py-5" : "gap-4 px-6 py-9",
          stateClasses,
        )}
      >
        {children ?? (
          <>
            <motion.span
              className={cn(
                "flex items-center justify-center rounded-xl border border-border bg-background text-muted-foreground shadow-sm",
                variant === "compact" ? "size-10" : "size-12",
              )}
              initial={false}
              animate={
                dragging && !reduce
                  ? { y: -4, scale: 1.05 }
                  : { y: 0, scale: 1 }
              }
              transition={{ type: "spring", stiffness: 380, damping: 24 }}
            >
              {icon ?? <UploadIcon />}
            </motion.span>
            <span className="flex flex-col gap-1">
              <span className="text-sm font-medium text-foreground">
                {title}
              </span>
              {hint ? (
                <span
                  id={hintId}
                  className="text-xs leading-relaxed text-muted-foreground"
                >
                  {hint}
                </span>
              ) : null}
            </span>
          </>
        )}

        <AnimatePresence>
          {dragging && !disabled ? (
            <motion.span
              key="drop-overlay"
              aria-hidden="true"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.18 }}
              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 rounded-2xl bg-background/85 px-4 text-center backdrop-blur-sm"
            >
              <motion.span
                initial={reduce ? false : { y: 6, scale: 0.9 }}
                animate={{ y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
                className="text-primary"
              >
                <UploadIcon />
              </motion.span>
              <span className="text-sm font-medium text-foreground">
                {resolvedDropLabel}
              </span>
            </motion.span>
          ) : null}
        </AnimatePresence>
      </button>

      {showSummary && items.length > 0 ? (
        <div className="flex flex-col gap-2 px-1">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="tabular-nums text-muted-foreground">
              {doneCount} of {items.length} {text.summary}
            </span>
            <span className="flex items-center gap-2 tabular-nums">
              {failedCount > 0 ? (
                <span className="text-destructive">
                  {failedCount} {text.failed}
                </span>
              ) : null}
              <span className="text-muted-foreground">
                {overallProgress}%
              </span>
            </span>
          </div>
          <span
            aria-hidden="true"
            className="block h-1 w-full overflow-hidden rounded-full bg-border"
          >
            <motion.span
              className="block h-full rounded-full bg-primary"
              initial={false}
              animate={{ width: `${overallProgress}%` }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 220, damping: 30 }
              }
            />
          </span>
        </div>
      ) : null}

      {showFileList && displayItems.length > 0 ? (
        layout === "grid" ? (
          <FileGrid
            items={displayItems}
            reduce={reduce}
            disabled={disabled}
            labels={text}
            columns={gridColumns}
            onRemove={remove}
            onRetry={onRetry}
            onOpen={onFileOpen}
          />
        ) : (
          <ul className="flex w-full flex-col gap-2">
            {displayItems.map((item) => (
              <FileRow
                key={item.id}
                item={item}
                reduce={reduce}
                disabled={disabled}
                variant={variant}
                labels={text}
                onRemove={remove}
                onRetry={onRetry}
                onOpen={onFileOpen}
              />
            ))}
          </ul>
        )
      ) : null}

      {displayedError ? (
        <p
          id={errorId}
          role="alert"
          className="px-1 text-xs leading-relaxed text-destructive"
        >
          {displayedError}
        </p>
      ) : null}

      <span className="sr-only" role="status" aria-live="polite">
        {liveMessage}
      </span>
    </div>
  );
}

export default FileDrop;
