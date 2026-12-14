"use client";

import { Upload } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

/**
 * The layer over a region while files are held over it: the ground, a little see-through, so the
 * page is still there behind, and its words. It never takes the pointer, so entering and leaving
 * the region's children stay the region's own.
 */
const fileDropZoneLayerClass = cn(
  "pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 rounded-[inherit]",
  "bg-[color:color-mix(in_oklab,var(--color-bg)_82%,transparent)] backdrop-blur-[2px]",
  "text-ui font-medium text-fg-secondary",
);

export interface FileDropZoneProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onDrop"
> {
  /** The layer's words, while files are held over. */
  label?: string;
  /** Also take files pasted inside it. */
  paste?: boolean;
  disabled?: boolean;
  /** Files dropped or pasted. */
  onAdd?: (files: File[]) => void;
  children?: ReactNode;
}

/**
 * A region of the page that takes files dropped anywhere over it. Nothing shows at rest, and it
 * takes no part in the page's text selection or typing; while files are held over it, a quiet
 * layer comes into focus saying it will take them, and goes when they are let go or leave. Other
 * drags (text, a link) are left alone. With `paste`, files pasted while the focus is inside it
 * (Ctrl+V in an editor) are taken the same way. Both arrive through `onAdd`.
 *
 * Ported to React from elastic-ui's Vue `FileDropZone` (MIT, (c) Jose Estevez,
 * github.com/JoseEstevez520/elastic-ui).
 */
export default function FileDropZone({
  label = "Drop to attach",
  paste = false,
  disabled = false,
  onAdd,
  className,
  children,
  ...props
}: FileDropZoneProps) {
  // Entering and leaving fire for every element inside, so they are counted rather than toggled.
  const [depth, setDepth] = useState(0);
  const over = depth > 0;

  // Mirrors Vue's <Transition>: the layer stays mounted long enough to play its leave animation,
  // then unmounts, exactly like enter-from/enter-active/leave-active/leave-to classes do.
  const [rendered, setRendered] = useState(false);
  const [entered, setEntered] = useState(false);
  const leaveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (over) {
      if (leaveTimeout.current) {
        clearTimeout(leaveTimeout.current);
        leaveTimeout.current = null;
      }
      setRendered(true);
      const raf = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(raf);
    }
    setEntered(false);
    leaveTimeout.current = setTimeout(() => setRendered(false), 200);
    return () => {
      if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
    };
  }, [over]);

  const holdsFiles = (event: DragEvent) =>
    !disabled && !!event.dataTransfer?.types.includes("Files");

  function onDragEnter(event: DragEvent<HTMLDivElement>) {
    if (!holdsFiles(event)) return;
    event.preventDefault();
    setDepth((d) => d + 1);
  }
  function onDragLeave(event: DragEvent<HTMLDivElement>) {
    if (holdsFiles(event)) setDepth((d) => Math.max(0, d - 1));
  }
  function onDragOver(event: DragEvent<HTMLDivElement>) {
    // Without this the browser would not allow a drop here.
    if (holdsFiles(event)) event.preventDefault();
  }
  function onDrop(event: DragEvent<HTMLDivElement>) {
    if (!holdsFiles(event)) return;
    event.preventDefault();
    setDepth(0);
    const files = [...(event.dataTransfer?.files ?? [])];
    if (files.length) onAdd?.(files);
  }
  function onPaste(event: ClipboardEvent<HTMLDivElement>) {
    if (!paste || disabled) return;
    const files = [...(event.clipboardData?.files ?? [])];
    if (!files.length) return;
    event.preventDefault();
    onAdd?.(files);
  }

  return (
    <div
      {...props}
      className={cn("relative", className)}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
      onPaste={onPaste}
    >
      {children}
      {rendered && (
        <div
          aria-hidden="true"
          className={cn(
            fileDropZoneLayerClass,
            "transition-[opacity,filter] motion-reduce:transition-none",
            over
              ? entered
                ? "duration-[250ms] ease-out opacity-100 blur-0"
                : "duration-[250ms] ease-out opacity-0 blur-[2px]"
              : "duration-[200ms] ease-in opacity-0",
          )}
        >
          <Upload className="size-5" />
          <span>{label}</span>
        </div>
      )}
    </div>
  );
}
