"use client";

import { Check, Copy, Download, Share2 } from "lucide-react";
import { downloadQRCode, getQRData, QRCode } from "qrdx";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from "react";
import type * as React from "react";
import { cn } from "@/lib/utils";
import { Dialog as DialogPrimitive } from "radix-ui";
import { XIcon as DialogCloseIcon } from "lucide-react";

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

/** shadcn/ui's Dialog parts on Radix, inlined so this file installs on its own. */
const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;

function DialogContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className="data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50 data-[state=closed]:animate-out data-[state=open]:animate-in"
        data-slot="dialog-overlay"
      />
      <DialogPrimitive.Content
        className={cn(
          "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border bg-background p-6 shadow-lg duration-200 data-[state=closed]:animate-out data-[state=open]:animate-in sm:max-w-lg",
          className,
        )}
        data-slot="dialog-content"
        {...props}
      >
        {children}
        <DialogPrimitive.Close className="absolute top-4 right-4 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0">
          <DialogCloseIcon />
          <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      data-slot="dialog-header"
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      data-slot="dialog-footer"
      {...props}
    />
  );
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn("font-semibold text-lg leading-none", className)}
      data-slot="dialog-title"
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn("text-muted-foreground text-sm", className)}
      data-slot="dialog-description"
      {...props}
    />
  );
}

/** shadcn/ui's Input, inlined so this file installs on its own. */
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs outline-none transition-[color,box-shadow] selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30",
        className,
      )}
      data-slot="input"
      type={type}
      {...props}
    />
  );
}

/** qrdx style options: colors, gradients, patterns, logo, frame. */
export type QrCodeStyle = Omit<ComponentProps<typeof QRCode>, "value" | "size">;

export interface QrCodeShareDialogProps
  extends Omit<ComponentProps<typeof Dialog>, "children"> {
  /** The link to share. It is encoded in the QR code. */
  url: string;
  /**
   * Dialog title.
   * @default "Share link"
   */
  title?: string;
  /**
   * Text under the title.
   * @default "Anyone with the link or the QR code can open it."
   */
  description?: ReactNode;
  /** Custom trigger element. Defaults to a "Share" button. */
  children?: ReactNode;
  /**
   * Width and height of the code in pixels.
   * @default 200
   */
  size?: number;
  /** qrdx style options for the code. */
  qr?: QrCodeStyle;
  /**
   * File name for the PNG download, without extension.
   * @default "qr-code"
   */
  filename?: string;
}

export function QrCodeShareDialog({
  url,
  title = "Share link",
  description = "Anyone with the link or the QR code can open it.",
  children,
  size = 200,
  qr,
  filename = "qr-code",
  ...props
}: QrCodeShareDialogProps) {
  const inputId = useId();
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && "share" in navigator);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copyLink() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
  }

  async function downloadPng() {
    // getQRData lays a logo out for 1024px, the size of this file.
    await downloadQRCode(getQRData({ margin: 2, ...qr, value: url }), {
      format: "png",
      size: { width: 1024, height: 1024 },
      filename: `${filename}.png`,
    });
  }

  async function share() {
    try {
      await navigator.share({ title, url });
    } catch {
      // Closing the share sheet rejects; nothing to do.
    }
  }

  return (
    <Dialog {...props}>
      <DialogTrigger asChild>
        {children ?? (
          <Button variant="outline">
            <Share2 aria-hidden="true" />
            Share
          </Button>
        )}
      </DialogTrigger>
      <DialogContent
        className="sm:max-w-sm"
        onOpenAutoFocus={(event) => {
          // Start on the copy button, not the link field. By default Radix
          // focuses the field and selects the link before anyone has
          // touched it.
          event.preventDefault();
          const dialog = event.currentTarget;
          if (dialog instanceof HTMLElement) {
            (
              dialog.querySelector<HTMLElement>("[data-copy-link]") ?? dialog
            ).focus();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="flex justify-center">
          <div
            aria-label={`QR code: ${url}`}
            className="overflow-hidden rounded-[10px] border"
            role="img"
            style={{ width: size, height: size }}
          >
            <QRCode margin={2} {...qr} size={size} value={url} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor={inputId}>
            Link
          </label>
          <Input
            className="font-mono text-xs"
            id={inputId}
            onClick={(event) => event.currentTarget.select()}
            readOnly
            value={url}
          />
          <Button
            aria-label={copied ? "Link copied" : "Copy link"}
            data-copy-link=""
            onClick={copyLink}
            size="icon"
            type="button"
            variant="outline"
          >
            {copied ? (
              <Check aria-hidden="true" />
            ) : (
              <Copy aria-hidden="true" />
            )}
          </Button>
        </div>
        <DialogFooter className="gap-2 sm:justify-center">
          <Button onClick={downloadPng} type="button" variant="outline">
            <Download aria-hidden="true" />
            Download PNG
          </Button>
          {canShare ? (
            <Button onClick={share} type="button">
              <Share2 aria-hidden="true" />
              Share…
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
