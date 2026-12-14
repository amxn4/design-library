"use client"

import { CheckCircle2Icon, FileIcon, Loader2Icon, UploadIcon, XIcon } from "lucide-react"
import * as React from "react"
import React, { useEffect, useState } from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"

// ---- inlined from registry/default/lib/utils.ts ----
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ---- inlined from registry/default/ui/spinner.tsx ----
export function Spinner({
  className,
  ...props
}: React.ComponentProps<typeof Loader2Icon>): React.ReactElement {
  return (
    <Loader2Icon
      aria-label="Loading"
      className={cn("animate-spin", className)}
      role="status"
      {...props}
    />
  );
}

// ---- inlined from registry/default/ui/button.tsx ----
export const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border font-medium text-base outline-none transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-64 data-loading:select-none data-loading:text-transparent sm:text-sm [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-9 px-[calc(--spacing(3)-1px)] sm:h-8",
        icon: "size-9 sm:size-8",
        "icon-lg": "size-10 sm:size-9",
        "icon-sm": "size-8 sm:size-7",
        "icon-xl":
          "size-11 sm:size-10 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
        "icon-xs":
          "size-7 rounded-md before:rounded-[calc(var(--radius-md)-1px)] sm:size-6 not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-4 sm:not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 px-[calc(--spacing(3.5)-1px)] sm:h-9",
        sm: "h-8 gap-1.5 px-[calc(--spacing(2.5)-1px)] sm:h-7",
        xl: "h-11 px-[calc(--spacing(4)-1px)] text-lg sm:h-10 sm:text-base [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
        xs: "h-7 gap-1 rounded-md px-[calc(--spacing(2)-1px)] text-sm before:rounded-[calc(var(--radius-md)-1px)] sm:h-6 sm:text-xs [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5",
      },
      variant: {
        default:
          "not-disabled:inset-shadow-[0_1px_--theme(--color-white/16%)] border-primary bg-primary text-primary-foreground shadow-primary/24 shadow-xs hover:bg-primary/90 data-pressed:bg-primary/90 *:data-[slot=button-loading-indicator]:text-primary-foreground [:active,[data-pressed]]:inset-shadow-[0_1px_--theme(--color-black/8%)] [:disabled,:active,[data-pressed]]:shadow-none",
        destructive:
          "not-disabled:inset-shadow-[0_1px_--theme(--color-white/16%)] border-destructive bg-destructive text-white shadow-destructive/24 shadow-xs hover:bg-destructive/90 data-pressed:bg-destructive/90 *:data-[slot=button-loading-indicator]:text-white [:active,[data-pressed]]:inset-shadow-[0_1px_--theme(--color-black/8%)] [:disabled,:active,[data-pressed]]:shadow-none",
        "destructive-outline":
          "border-input bg-popover not-dark:bg-clip-padding text-destructive-foreground shadow-xs/5 not-disabled:not-active:not-data-pressed:before:shadow-[0_1px_--theme(--color-black/4%)] hover:border-destructive/32 hover:bg-destructive/4 data-pressed:border-destructive/32 data-pressed:bg-destructive/4 *:data-[slot=button-loading-indicator]:text-foreground dark:bg-input/32 dark:not-disabled:before:shadow-[0_-1px_--theme(--color-white/2%)] dark:not-disabled:not-active:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/6%)] [:disabled,:active,[data-pressed]]:shadow-none",
        ghost:
          "border-transparent text-foreground hover:bg-accent data-pressed:bg-accent *:data-[slot=button-loading-indicator]:text-foreground",
        link: "border-transparent text-foreground underline-offset-4 hover:underline data-pressed:underline *:data-[slot=button-loading-indicator]:text-foreground",
        outline:
          "border-input bg-popover not-dark:bg-clip-padding text-foreground shadow-xs/5 not-disabled:not-active:not-data-pressed:before:shadow-[0_1px_--theme(--color-black/4%)] hover:bg-accent/50 data-pressed:bg-accent/50 *:data-[slot=button-loading-indicator]:text-foreground dark:bg-input/32 dark:data-pressed:bg-input/64 dark:hover:bg-input/64 dark:not-disabled:before:shadow-[0_-1px_--theme(--color-white/2%)] dark:not-disabled:not-active:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/6%)] [:disabled,:active,[data-pressed]]:shadow-none",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/90 data-pressed:bg-secondary/90 *:data-[slot=button-loading-indicator]:text-secondary-foreground [:active,[data-pressed]]:bg-secondary/80",
      },
    },
  },
);

export interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  render,
  children,
  loading = false,
  disabled: disabledProp,
  ...props
}: ButtonProps): React.ReactElement {
  const isDisabled: boolean = Boolean(loading || disabledProp);
  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] =
    render ? undefined : "button";

  const defaultProps = {
    "aria-disabled": loading || undefined,
    children: (
      <>
        {children}
        {loading && (
          <Spinner
            className="pointer-events-none absolute"
            data-slot="button-loading-indicator"
          />
        )}
      </>
    ),
    className: cn(buttonVariants({ className, size, variant })),
    "data-loading": loading ? "" : undefined,
    "data-slot": "button",
    disabled: isDisabled,
    type: typeValue,
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  });
}

// ---- inlined from registry/default/ui/progress.tsx ----
export function Progress({
  className,
  children,
  ...props
}: ProgressPrimitive.Root.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Root
      className={cn("flex w-full flex-col gap-2", className)}
      data-slot="progress"
      {...props}
    >
      {children ? (
        children
      ) : (
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      )}
    </ProgressPrimitive.Root>
  );
}

export function ProgressLabel({
  className,
  ...props
}: ProgressPrimitive.Label.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Label
      className={cn("font-medium text-sm", className)}
      data-slot="progress-label"
      {...props}
    />
  );
}

export function ProgressTrack({
  className,
  ...props
}: ProgressPrimitive.Track.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Track
      className={cn(
        "block h-1.5 w-full overflow-hidden rounded-full bg-input",
        className,
      )}
      data-slot="progress-track"
      {...props}
    />
  );
}

export function ProgressIndicator({
  className,
  ...props
}: ProgressPrimitive.Indicator.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Indicator
      className={cn("w-full bg-primary transition-all duration-500", className)}
      data-slot="progress-indicator"
      {...props}
    />
  );
}

export function ProgressValue({
  className,
  ...props
}: ProgressPrimitive.Value.Props): React.ReactElement {
  return (
    <ProgressPrimitive.Value
      className={cn("text-sm tabular-nums", className)}
      data-slot="progress-value"
      {...props}
    />
  );
}

export { ProgressPrimitive };

// ---- inlined from registry/default/ui/file-upload.tsx ----
export type FileRejectReason = "type" | "size" | "count";

type FileUploadContextValue = {
  files: File[];
  accept?: string;
  multiple: boolean;
  disabled: boolean;
  dragging: boolean;
  setDragging: (dragging: boolean) => void;
  addFiles: (files: FileList | File[]) => void;
  removeFile: (file: File) => void;
  clearFiles: () => void;
  openFilePicker: () => void;
};

const FileUploadContext = React.createContext<FileUploadContextValue | null>(
  null,
);

export function useFileUpload(): FileUploadContextValue {
  const context = React.useContext(FileUploadContext);
  if (!context) {
    throw new Error("useFileUpload must be used within <FileUpload>.");
  }
  return context;
}

/** True when `file` matches an `accept` string such as "image/*,.pdf". */
export function isFileAccepted(file: File, accept?: string): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean)
    .some((token) => {
      if (token.startsWith(".")) return name.endsWith(token);
      if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
      return type === token;
    });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export interface FileUploadProps
  extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  /** Controlled list of files. */
  value?: File[];
  defaultValue?: File[];
  onValueChange?: (files: File[]) => void;
  /** Called once for each file that fails validation. */
  onFileReject?: (file: File, reason: FileRejectReason) => void;
  /** Same format as the native `accept` attribute, e.g. "image/*,.pdf". */
  accept?: string;
  /** Largest allowed file, in bytes. */
  maxSize?: number;
  maxFiles?: number;
  multiple?: boolean;
  disabled?: boolean;
  /** Passed to the hidden input so the files submit with a form. */
  name?: string;
}

export function FileUpload({
  value,
  defaultValue = [],
  onValueChange,
  onFileReject,
  accept,
  maxSize,
  maxFiles,
  multiple = false,
  disabled = false,
  name,
  className,
  children,
  ...props
}: FileUploadProps): React.ReactElement {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [internalFiles, setInternalFiles] =
    React.useState<File[]>(defaultValue);
  const [dragging, setDragging] = React.useState(false);
  const files = value ?? internalFiles;

  const setFiles = (next: File[]) => {
    if (value === undefined) setInternalFiles(next);
    onValueChange?.(next);
  };

  const addFiles = (incoming: FileList | File[]) => {
    if (disabled) return;
    const limit = multiple ? (maxFiles ?? Number.POSITIVE_INFINITY) : 1;
    // A single-file upload replaces its file instead of rejecting the new one.
    const next = multiple ? [...files] : [];
    const rejected: [File, FileRejectReason][] = [];
    for (const file of Array.from(incoming)) {
      if (!isFileAccepted(file, accept)) rejected.push([file, "type"]);
      else if (maxSize !== undefined && file.size > maxSize)
        rejected.push([file, "size"]);
      else if (next.length >= limit) rejected.push([file, "count"]);
      else next.push(file);
    }
    if (next.length !== files.length || next.some((f, i) => f !== files[i])) {
      setFiles(next);
    }
    // After the change, so a "clear errors on change" handler can't swallow them.
    for (const [file, reason] of rejected) onFileReject?.(file, reason);
  };

  const context: FileUploadContextValue = {
    accept,
    addFiles,
    clearFiles: () => setFiles([]),
    disabled,
    dragging,
    files,
    multiple,
    openFilePicker: () => inputRef.current?.click(),
    removeFile: (file) => setFiles(files.filter((f) => f !== file)),
    setDragging,
  };

  return (
    <FileUploadContext.Provider value={context}>
      <div
        className={cn("flex w-full flex-col gap-3", className)}
        data-disabled={disabled || undefined}
        data-slot="file-upload"
        {...props}
      >
        <input
          accept={accept}
          aria-hidden="true"
          className="sr-only"
          disabled={disabled}
          multiple={multiple}
          name={name}
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            // Reset so picking the same file again still fires onChange.
            e.target.value = "";
          }}
          ref={inputRef}
          tabIndex={-1}
          type="file"
        />
        {children}
      </div>
    </FileUploadContext.Provider>
  );
}

export function FileUploadDropzone({
  className,
  children,
  ...props
}: React.ComponentProps<"div">): React.ReactElement {
  const { disabled, dragging, setDragging, addFiles, openFilePicker } =
    useFileUpload();

  return (
    <div
      aria-disabled={disabled || undefined}
      className={cn(
        "flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-6 py-8 text-center outline-none transition-colors hover:bg-accent/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-disabled:pointer-events-none data-dragging:border-primary data-dragging:bg-primary/4 data-disabled:opacity-64",
        className,
      )}
      data-disabled={disabled || undefined}
      data-dragging={dragging || undefined}
      data-slot="file-upload-dropzone"
      onClick={openFilePicker}
      onDragLeave={(e) => {
        // Ignore leave events fired when moving between child elements.
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setDragging(false);
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        addFiles(e.dataTransfer.files);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openFilePicker();
        }
      }}
      role="button"
      tabIndex={disabled ? -1 : 0}
      {...props}
    >
      {children ?? (
        <>
          <div className="flex size-10 items-center justify-center rounded-full border bg-background">
            <UploadIcon aria-hidden="true" className="size-4 opacity-72" />
          </div>
          <p className="font-medium text-sm">
            Drop files here or{" "}
            <span className="text-primary underline underline-offset-4">
              browse
            </span>
          </p>
        </>
      )}
    </div>
  );
}

export function FileUploadTrigger({
  onClick,
  ...props
}: ButtonProps): React.ReactElement {
  const { disabled, openFilePicker } = useFileUpload();
  return (
    <Button
      data-slot="file-upload-trigger"
      disabled={disabled}
      onClick={(e) => {
        onClick?.(e);
        openFilePicker();
      }}
      type="button"
      variant="outline"
      {...props}
    />
  );
}

export function FileUploadList({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"ul">, "children"> & {
  /** Renders each file; defaults to a standard `FileUploadItem`. */
  children?: (file: File) => React.ReactNode;
}): React.ReactElement | null {
  const { files } = useFileUpload();
  if (files.length === 0) return null;

  return (
    <ul
      className={cn("flex flex-col gap-2", className)}
      data-slot="file-upload-list"
      {...props}
    >
      {files.map((file) => (
        <React.Fragment key={`${file.name}-${file.size}-${file.lastModified}`}>
          {children ? children(file) : <FileUploadItem file={file} />}
        </React.Fragment>
      ))}
    </ul>
  );
}

export function FileUploadItem({
  file,
  progress,
  error,
  className,
  children,
  ...props
}: React.ComponentProps<"li"> & {
  file: File;
  /** 0–100 while uploading; omit when there's nothing to show. */
  progress?: number;
  error?: string;
}): React.ReactElement {
  return (
    <li
      className={cn(
        "flex flex-col gap-2 rounded-lg border bg-background p-2.5 data-invalid:border-destructive/36",
        className,
      )}
      data-invalid={error ? true : undefined}
      data-slot="file-upload-item"
      {...props}
    >
      <div className="flex items-center gap-3">
        {children ?? (
          <>
            <FileUploadItemPreview file={file} />
            <FileUploadItemMetadata error={error} file={file} />
            <FileUploadItemDelete file={file} />
          </>
        )}
      </div>
      {progress !== undefined && !error && (
        <Progress aria-label={`Uploading ${file.name}`} value={progress}>
          <ProgressTrack className="h-1">
            <ProgressIndicator />
          </ProgressTrack>
        </Progress>
      )}
    </li>
  );
}

export function FileUploadItemPreview({
  file,
  className,
  ...props
}: React.ComponentProps<"div"> & { file: File }): React.ReactElement {
  const isImage = file.type.startsWith("image/");
  const [url, setUrl] = React.useState<string>();

  React.useEffect(() => {
    if (!isImage) return;
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, isImage]);

  return (
    <div
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground",
        className,
      )}
      data-slot="file-upload-item-preview"
      {...props}
    >
      {url ? (
        <img alt="" className="size-full object-cover" src={url} />
      ) : (
        <FileIcon aria-hidden="true" className="size-4.5" />
      )}
    </div>
  );
}

export function FileUploadItemMetadata({
  file,
  error,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  file: File;
  error?: string;
}): React.ReactElement {
  return (
    <div
      className={cn("min-w-0 flex-1", className)}
      data-slot="file-upload-item-metadata"
      {...props}
    >
      <p className="truncate font-medium text-sm">{file.name}</p>
      <p
        className={cn(
          "text-muted-foreground text-xs",
          error && "text-destructive-foreground",
        )}
      >
        {error ?? formatFileSize(file.size)}
      </p>
    </div>
  );
}

export function FileUploadItemDelete({
  file,
  onClick,
  ...props
}: ButtonProps & { file: File }): React.ReactElement {
  const { removeFile } = useFileUpload();
  return (
    <Button
      aria-label={`Remove ${file.name}`}
      data-slot="file-upload-item-delete"
      onClick={(e) => {
        onClick?.(e);
        removeFile(file);
      }}
      size="icon-sm"
      type="button"
      variant="ghost"
      {...props}
    >
      <XIcon aria-hidden="true" />
    </Button>
  );
}

// title: Dropzone with per-file upload progress
"use client";

const key = (file: File) => `${file.name}-${file.size}-${file.lastModified}`;

export default function Particle() {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<Record<string, number>>({});

  // Fake upload: each new file climbs to 100% at its own pace.
  useEffect(() => {
    const pending = files.filter((f) => (progress[key(f)] ?? 0) < 100);
    if (pending.length === 0) return;
    const id = setTimeout(() => {
      setProgress((prev) => {
        const next = { ...prev };
        for (const f of pending) {
          next[key(f)] = Math.min(
            100,
            (next[key(f)] ?? 0) + 8 + Math.random() * 12,
          );
        }
        return next;
      });
    }, 300);
    return () => clearTimeout(id);
  }, [files, progress]);

  return (
    <FileUpload
      className="max-w-md"
      multiple
      onValueChange={setFiles}
      value={files}
    >
      <FileUploadDropzone />
      <FileUploadList>
        {(file) => {
          const value = progress[key(file)] ?? 0;
          const done = value >= 100;
          return (
            <FileUploadItem file={file} progress={done ? undefined : value}>
              <FileUploadItemPreview file={file} />
              <FileUploadItemMetadata file={file} />
              {done ? (
                <CheckCircle2Icon
                  aria-label="Uploaded"
                  className="size-4 text-success-foreground"
                />
              ) : (
                <span className="text-muted-foreground text-xs tabular-nums">
                  {Math.round(value)}%
                </span>
              )}
              <FileUploadItemDelete file={file} />
            </FileUploadItem>
          );
        }}
      </FileUploadList>
    </FileUpload>
  );
}
