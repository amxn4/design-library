"use client";

import { Check, ChevronDown, Copy, Download, Loader2 } from "lucide-react";
import {
  copyQRCodeToClipboard,
  type DownloadFormat,
  downloadQRCode,
  getQRData,
  type QRCode,
} from "qrdx";
import { type ComponentProps, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import type * as React from "react";
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import { CircleIcon as DropdownMenuRadioIcon } from "lucide-react";

const buttonVariants = {
  base: "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium text-sm outline-none transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  variant: {
    default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
    outline:
      "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
    secondary: "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
    ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
    link: "text-primary underline-offset-4 hover:underline",
  },
  size: {
    default: "h-9 px-4 py-2 has-[>svg]:px-3",
    sm: "h-8 gap-1.5 px-3 has-[>svg]:px-2.5",
    lg: "h-10 px-6 has-[>svg]:px-4",
    icon: "size-9",
  },
} as const;

/** shadcn/ui's Button, inlined so this file installs on its own. */
function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<"button"> & {
  variant?: keyof typeof buttonVariants.variant;
  size?: keyof typeof buttonVariants.size;
}) {
  return (
    <button
      className={cn(
        buttonVariants.base,
        buttonVariants.variant[variant],
        buttonVariants.size[size],
        className,
      )}
      data-slot="button"
      {...props}
    />
  );
}

/** shadcn/ui's DropdownMenu parts on Radix, inlined so this file installs on its own. */
const DropdownMenu = DropdownMenuPrimitive.Root;
const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;

function DropdownMenuContent({
  className,
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        className={cn(
          "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-y-auto overflow-x-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=closed]:animate-out data-[state=open]:animate-in",
          className,
        )}
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

function DropdownMenuItem({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item>) {
  return (
    <DropdownMenuPrimitive.Item
      className={cn(
        "relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      data-slot="dropdown-menu-item"
      {...props}
    />
  );
}

function DropdownMenuRadioItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
  return (
    <DropdownMenuPrimitive.RadioItem
      className={cn(
        "relative flex cursor-default select-none items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      data-slot="dropdown-menu-radio-item"
      {...props}
    >
      <span className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <DropdownMenuRadioIcon className="size-2 fill-current" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  );
}

function DropdownMenuLabel({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label>) {
  return (
    <DropdownMenuPrimitive.Label
      className={cn("px-2 py-1.5 font-medium text-sm", className)}
      data-slot="dropdown-menu-label"
      {...props}
    />
  );
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      data-slot="dropdown-menu-separator"
      {...props}
    />
  );
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      className={cn("ml-auto text-muted-foreground text-xs tracking-widest", className)}
      data-slot="dropdown-menu-shortcut"
      {...props}
    />
  );
}

/** qrdx style options: colors, gradients, patterns, logo, frame. */
export type QrCodeStyle = Omit<ComponentProps<typeof QRCode>, "value" | "size">;

const FORMAT_HINTS: Record<string, string> = {
  png: "Image for screens and documents",
  svg: "Vector, scales to any size",
  jpg: "Image with a solid background",
  pdf: "Single-page document",
  eps: "Vector for print shops",
};

const VECTOR_FORMATS = new Set<string>(["svg", "eps"]);

export interface QrCodeDownloadProps
  extends Omit<ComponentProps<"div">, "children" | "onError"> {
  /** Text or URL to encode. */
  value: string;
  /** qrdx style options for the exported code. */
  qr?: QrCodeStyle;
  /**
   * Formats in the menu. "pdf" needs the optional `jspdf` package.
   * @default ["png", "svg", "jpg"]
   */
  formats?: DownloadFormat[];
  /**
   * Pixel sizes to choose from. Pass one size to hide the size picker.
   * @default [512, 1024, 2048]
   */
  sizes?: number[];
  /**
   * Size selected when the menu first opens.
   * @default 1024
   */
  defaultSize?: number;
  /**
   * Download file name without extension.
   * @default "qr-code"
   */
  filename?: string;
  /**
   * Show a "Copy image" item that copies a PNG to the clipboard.
   * @default true
   */
  copy?: boolean;
  /**
   * Trigger button label.
   * @default "Download"
   */
  label?: string;
  /**
   * Trigger button variant.
   * @default "outline"
   */
  variant?: ComponentProps<typeof Button>["variant"];
  /** Called after a file is saved or the image is copied. */
  onComplete?: (action: DownloadFormat | "copy") => void;
  /** Called when an export fails. */
  onError?: (error: Error) => void;
}

/** getQRData lays a logo out for 1024px; scale it to the exported size. */
function getFileProps(
  value: string,
  qr: QrCodeStyle | undefined,
  size: number,
) {
  const data = getQRData({ margin: 2, ...qr, value });
  const ratio = size / data.size;
  return {
    ...data,
    size,
    imageSettings: data.imageSettings && {
      ...data.imageSettings,
      width: data.imageSettings.width * ratio,
      height: data.imageSettings.height * ratio,
    },
  };
}

export function QrCodeDownload({
  value,
  qr,
  formats = ["png", "svg", "jpg"],
  sizes = [512, 1024, 2048],
  defaultSize = 1024,
  filename = "qr-code",
  copy = true,
  label = "Download",
  variant = "outline",
  onComplete,
  onError,
  className,
  ...props
}: QrCodeDownloadProps) {
  const [size, setSize] = useState(
    sizes.includes(defaultSize) ? defaultSize : (sizes[0] ?? 1024),
  );
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(false), 1500);
    return () => clearTimeout(timer);
  }, [done]);

  async function run(action: DownloadFormat | "copy") {
    setPending(true);
    setDone(false);
    setError("");
    try {
      const file = getFileProps(value, qr, size);
      if (action === "copy") {
        await copyQRCodeToClipboard(file, { width: size, height: size });
        setStatus("Copied the QR code image");
      } else {
        await downloadQRCode(file, {
          format: action,
          size: { width: size, height: size },
          filename: `${filename}.${action}`,
        });
        setStatus(`Downloaded ${filename}.${action}`);
      }
      setDone(true);
      onComplete?.(action);
    } catch (cause) {
      const failure =
        cause instanceof Error
          ? cause
          : new Error("Could not export the code.");
      setError(failure.message);
      onError?.(failure);
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className={cn("inline-flex flex-col items-center gap-1.5", className)}
      data-slot="qr-code-download"
      {...props}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button aria-busy={pending} disabled={pending} variant={variant}>
            {pending ? (
              <Loader2 aria-hidden="true" className="animate-spin" />
            ) : done ? (
              <Check aria-hidden="true" />
            ) : (
              <Download aria-hidden="true" />
            )}
            {label}
            <ChevronDown aria-hidden="true" className="opacity-60" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="w-64">
          <DropdownMenuLabel>Download as</DropdownMenuLabel>
          {formats.map((format) => (
            <DropdownMenuItem key={format} onSelect={() => run(format)}>
              <span className="flex flex-col">
                <span className="font-medium">{format.toUpperCase()}</span>
                <span className="text-muted-foreground text-xs">
                  {FORMAT_HINTS[format]}
                </span>
              </span>
              <DropdownMenuShortcut>
                {VECTOR_FORMATS.has(format) ? "vector" : `${size}px`}
              </DropdownMenuShortcut>
            </DropdownMenuItem>
          ))}
          {sizes.length > 1 ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Size</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                onValueChange={(next) => setSize(Number(next))}
                value={String(size)}
              >
                {sizes.map((option) => (
                  <DropdownMenuRadioItem
                    key={option}
                    onSelect={(event) => event.preventDefault()}
                    value={String(option)}
                  >
                    {option} × {option} px
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </>
          ) : null}
          {copy ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => run("copy")}>
                <Copy aria-hidden="true" />
                Copy image
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      {error ? (
        <p
          className="max-w-xs text-center text-destructive text-xs"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      <p aria-live="polite" className="sr-only">
        {status}
      </p>
    </div>
  );
}
