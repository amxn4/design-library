"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

const items = [
  { id: "overview", label: "Overview", d: ["M4 4h7v7H4z", "M13 4h7v4h-7z", "M13 10h7v10h-7z", "M4 13h7v7H4z"] },
  { id: "projects", label: "Projects", d: ["M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"] },
  { id: "team", label: "Team", d: ["M16 20v-1a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v1", "M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z", "M20 20v-1a3 3 0 0 0-2-2.8"] },
  { id: "reports", label: "Reports", d: ["M5 20V10", "M12 20V4", "M19 20v-7"] },
  { id: "settings", label: "Settings", d: ["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z"] },
];

const ROW = 44;

export function AnimatedSidebar() {
  const [open, setOpen] = useState(true);
  const [active, setActive] = useState("overview");
  const index = Math.max(0, items.findIndex((i) => i.id === active));
  const current = items[index];

  return (
    <section className="relative isolate flex min-h-[560px] w-full items-center justify-center overflow-hidden bg-background px-4 py-12 text-foreground">
      <div className="flex h-[440px] w-full max-w-3xl overflow-hidden rounded-2xl border bg-card shadow-lg shadow-foreground/5">
        <nav aria-label="Main" className={cn("relative flex shrink-0 flex-col border-r bg-muted/30 p-2 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", open ? "w-56" : "w-[60px]")}>
          <div className="flex h-11 items-center gap-3 overflow-hidden px-2.5">
            <span className="grid size-6 shrink-0 place-items-center rounded-md bg-foreground text-[11px] font-bold text-background" aria-hidden="true">A</span>
            <span className={cn("whitespace-nowrap text-sm font-semibold transition-opacity duration-200", open ? "opacity-100 delay-100" : "opacity-0")}>Acme Inc</span>
          </div>

          <ul className="relative mt-3 flex-1">
            <span aria-hidden="true" className="absolute inset-x-0 top-0 rounded-lg bg-background shadow-sm ring-1 ring-border transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none" style={{ height: ROW - 4, transform: `translateY(${index * ROW + 2}px)` }} />
            {items.map((it) => (
              <li key={it.id} style={{ height: ROW }}>
                <button
                  type="button"
                  title={open ? undefined : it.label}
                  aria-label={it.label}
                  aria-current={it.id === active ? "page" : undefined}
                  onClick={() => setActive(it.id)}
                  className={cn("relative flex h-full w-full items-center gap-3 overflow-hidden rounded-lg px-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring", it.id === active ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground")}
                >
                  <svg viewBox="0 0 24 24" className="size-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {it.d.map((p) => (
                      <path key={p} d={p} />
                    ))}
                  </svg>
                  <span className={cn("whitespace-nowrap transition-opacity duration-200", open ? "opacity-100 delay-100" : "opacity-0")}>{it.label}</span>
                </button>
              </li>
            ))}
          </ul>

          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Collapse sidebar" : "Expand sidebar"} className="flex h-10 items-center gap-3 overflow-hidden rounded-lg px-3 text-sm text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            <svg viewBox="0 0 24 24" className={cn("size-[18px] shrink-0 transition-transform duration-300", !open && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 6-6 6 6 6" />
            </svg>
            <span className={cn("whitespace-nowrap transition-opacity duration-200", open ? "opacity-100 delay-100" : "opacity-0")}>Collapse</span>
          </button>
        </nav>

        <main className="min-w-0 flex-1 overflow-hidden p-6">
          <div key={current.id} className="[animation:sbin_320ms_cubic-bezier(0.22,1,0.36,1)] motion-reduce:[animation:none]">
            <p className="text-xs text-muted-foreground">Acme Inc / {current.label}</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">{current.label}</h2>
            <div className="mt-6 grid grid-cols-3 gap-3" aria-hidden="true">
              {[0, 1, 2].map((n) => (
                <div key={n} className="rounded-xl border p-3">
                  <div className="h-2 w-1/2 rounded bg-muted-foreground/25" />
                  <div className="mt-3 h-6 w-2/3 rounded bg-muted" />
                </div>
              ))}
            </div>
            <div className="mt-3 h-28 rounded-xl border bg-muted/40" aria-hidden="true" />
            <div className="mt-3 space-y-2" aria-hidden="true">
              <div className="h-2 w-full rounded bg-muted" />
              <div className="h-2 w-3/4 rounded bg-muted" />
            </div>
          </div>
        </main>
      </div>
      <style>{`@keyframes sbin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
    </section>
  );
}
