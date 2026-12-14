"use client";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type Note = { id: number; who: string; text: string; time: string; tone: string };

const pool = [
  { who: "Maya", text: "commented on Pricing review", tone: "bg-rose-500" },
  { who: "Deploy", text: "production finished in 41s", tone: "bg-emerald-500" },
  { who: "Leo", text: "assigned you a bug", tone: "bg-sky-500" },
  { who: "Billing", text: "invoice 1042 was paid", tone: "bg-amber-500" },
  { who: "Sam", text: "mentioned you in #launch", tone: "bg-violet-500" },
];

const H = 76;
const GAP = 10;
let seq = 0;
const make = (i: number): Note => ({ id: ++seq, ...pool[i % pool.length], time: "now" });

function Card({ n, index, open, onClose }: { n: Note; index: number; open: boolean; onClose: () => void }) {
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const r = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(r);
  }, []);
  const y = open ? index * (H + GAP) : index * 12;
  const scale = open ? 1 : 1 - index * 0.05;
  const hidden = !open && index > 2;
  return (
    <li
      className="absolute inset-x-0 top-0 origin-top transition-[transform,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      style={{ height: H, zIndex: 20 - index, transform: entered ? `translateY(${y}px) scale(${scale})` : `translateY(${y - 24}px) scale(0.96)`, opacity: entered && !hidden ? 1 : 0, pointerEvents: hidden ? "none" : undefined }}
    >
      <div className="flex h-full items-center gap-3 rounded-2xl border bg-card px-4 shadow-lg shadow-foreground/5">
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold text-white", n.tone)} aria-hidden="true">{n.who[0]}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm"><span className="font-medium">{n.who}</span> <span className="text-muted-foreground">{n.text}</span></p>
          <p className="text-xs text-muted-foreground">{n.time}</p>
        </div>
        <button type="button" aria-label={`Dismiss notification from ${n.who}`} onClick={onClose} className="grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
    </li>
  );
}

export function NotificationStack() {
  const [notes, setNotes] = useState<Note[]>(() => [make(2), make(1), make(0)]);
  const [open, setOpen] = useState(false);
  const [next, setNext] = useState(3);

  const height = notes.length === 0 ? 0 : open ? notes.length * (H + GAP) - GAP : H + Math.min(notes.length - 1, 2) * 12;

  return (
    <section className="relative isolate flex min-h-[560px] w-full items-center justify-center overflow-hidden bg-background px-4 py-14 text-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(circle_at_1px_1px,color-mix(in_oklab,var(--foreground)_8%,transparent)_1px,transparent_0)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="w-full max-w-sm">
        <p className="text-sm text-muted-foreground">Notifications</p>
        <h2 className="mt-1 text-balance text-3xl font-semibold tracking-tight">
          A stack that <span className="text-muted-foreground">opens on hover.</span>
        </h2>

        <div className="mt-8 flex items-center justify-between">
          <p role="status" className="text-sm text-muted-foreground">{notes.length ? `${notes.length} new` : "All caught up"}</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => { setNotes((n) => [make(next), ...n].slice(0, 8)); setNext((x) => x + 1); }} className="rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]">
              Add one
            </button>
            <button type="button" disabled={!notes.length} onClick={() => setNotes([])} className="rounded-lg border bg-background px-3 py-1.5 text-xs font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] disabled:opacity-40">
              Clear all
            </button>
          </div>
        </div>

        <div className="relative mt-4 transition-[height] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ height: Math.max(height, 76) }} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
          {notes.length === 0 ? (
            <div className="grid h-[76px] place-items-center rounded-2xl border border-dashed text-sm text-muted-foreground">Nothing new. Nice.</div>
          ) : (
            <ul>
              {notes.map((n, i) => (
                <Card key={n.id} n={n} index={i} open={open} onClose={() => setNotes((all) => all.filter((x) => x.id !== n.id))} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
