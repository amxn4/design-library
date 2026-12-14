"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Item = { id: number; name: string; size: number; progress: number };

export type SampleFile = { name: string; size: number };

const defaultSamples: SampleFile[] = [
  { name: "brand-guidelines.pdf", size: 4_820_000 },
  { name: "hero-photo.jpg", size: 2_140_000 },
  { name: "q3-report.xlsx", size: 912_000 },
  { name: "intro-clip.mp4", size: 18_400_000 },
];

const fmt = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1e3))} KB`);

let seq = 0;

export function FileUpload({
  hint = "PDF, images, video and sheets up to 50 MB",
  samples = defaultSamples,
  onFiles,
  className,
}: {
  hint?: string;
  samples?: SampleFile[];
  onFiles?: (files: SampleFile[]) => void;
  className?: string;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  // One timer advances every unfinished file; bigger files move more slowly.
  const busy = items.some((i) => i.progress < 100);
  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setItems((all) => all.map((i) => (i.progress >= 100 ? i : { ...i, progress: Math.min(100, i.progress + (4 + Math.random() * 9) * (3e6 / Math.max(i.size, 1.5e6)) ** 0.35) }))), 140);
    return () => clearInterval(t);
  }, [busy]);

  function add(files: { name: string; size: number }[]) {
    onFiles?.(files);
    setItems((all) => [...all, ...files.map((f) => ({ id: ++seq, name: f.name, size: f.size, progress: 0 }))]);
  }

  const done = items.filter((i) => i.progress >= 100).length;

  return (
    <div className={cn("w-full max-w-xl text-foreground", className)}>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            add(Array.from(e.dataTransfer.files).map((f) => ({ name: f.name, size: f.size })));
          }}
          className={cn(
            "rounded-2xl border-2 border-dashed p-8 text-center transition-[border-color,background-color,transform] duration-200 motion-reduce:transition-none",
            over ? "scale-[1.01] border-foreground/50 bg-muted/60" : "bg-card/50 hover:border-foreground/25",
          )}
        >
          <span className={cn("mx-auto grid size-12 place-items-center rounded-full border bg-background transition-transform duration-300", over && "-translate-y-1")}>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 16V4" />
              <path d="m7 9 5-5 5 5" />
              <path d="M5 20h14" />
            </svg>
          </span>
          <p className="mt-4 text-sm font-medium">{over ? "Release to upload" : "Drag files here"}</p>
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={() => input.current?.click()} className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]">
              Choose files
            </button>
            <button type="button" onClick={() => add(samples.slice(0, 3))} className="rounded-lg border bg-background px-4 py-2 text-sm font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]">
              Try sample files
            </button>
          </div>
          <input ref={input} type="file" multiple className="sr-only" tabIndex={-1} onChange={(e) => { add(Array.from(e.target.files ?? []).map((f) => ({ name: f.name, size: f.size }))); e.target.value = ""; }} />
        </div>

        <ul className="mt-4 space-y-2" aria-label="Uploads">
          {items.map((i) => {
            const finished = i.progress >= 100;
            return (
              <li key={i.id} className="rounded-xl border bg-card p-3 shadow-sm">
                <div className="flex items-center gap-3">
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg transition-colors duration-300", finished ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-muted text-muted-foreground")}>
                    {finished ? (
                      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                    ) : (
                      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" /><path d="M14 3v5h5" /></svg>
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{i.name}</p>
                    <p className="text-xs tabular-nums text-muted-foreground">{finished ? `${fmt(i.size)} uploaded` : `${fmt((i.size * i.progress) / 100)} of ${fmt(i.size)}`}</p>
                  </div>
                  <button type="button" aria-label={`Remove ${i.name}`} onClick={() => setItems((all) => all.filter((x) => x.id !== i.id))} className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
                  </button>
                </div>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={i.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(i.progress)}>
                  <div className={cn("h-full rounded-full transition-[width,background-color] duration-200 ease-out", finished ? "bg-emerald-500" : "bg-foreground")} style={{ width: `${i.progress}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
        <p role="status" className="mt-3 h-5 text-xs text-muted-foreground">{items.length ? `${done} of ${items.length} uploaded` : ""}</p>
    </div>
  );
}
