"use client";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "home", label: "Home", d: ["m3 11 9-8 9 8", "M5 10v10h14V10"], title: "Good morning, Ada", body: "Three things need you today: a review, a renewal and one message.", stat: "3 open" },
  { id: "activity", label: "Activity", d: ["M3 12h4l3-8 4 16 3-8h4"], title: "Activity this week", body: "Traffic is up 12% and two deploys shipped without a rollback.", stat: "+12%" },
  { id: "inbox", label: "Inbox", d: ["M4 5h16v14H4z", "m4 7 8 6 8-6"], title: "Inbox", body: "Five unread. The oldest is from Monday and is waiting on you.", stat: "5 unread" },
  { id: "settings", label: "Settings", d: ["M4 6h10", "M18 6h2", "M4 12h2", "M10 12h10", "M4 18h12", "M20 18h0"], title: "Settings", body: "Notifications are on for mentions only. Billing renews on the 14th.", stat: "Mentions" },
];

export function ExpandableTabs() {
  const [active, setActive] = useState("home");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const current = tabs.find((t) => t.id === active) ?? tabs[0];

  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const to = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    setActive(tabs[to].id);
    refs.current[tabs[to].id]?.focus();
  }

  return (
    <section className="relative isolate flex min-h-[520px] w-full items-center justify-center overflow-hidden bg-background px-4 py-14 text-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(circle_at_1px_1px,color-mix(in_oklab,var(--foreground)_8%,transparent)_1px,transparent_0)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="w-full max-w-lg text-center">
        <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          Only the tab you are on <span className="text-muted-foreground">says its name.</span>
        </h2>

        <div role="tablist" aria-label="Sections" className="mx-auto mt-8 inline-flex max-w-full gap-1 rounded-full border bg-card p-1.5 shadow-sm">
          {tabs.map((t, i) => {
            const on = t.id === active;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  refs.current[t.id] = el;
                }}
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={on}
                aria-controls="tab-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(t.id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                className={cn(
                  "flex h-10 items-center rounded-full px-3 outline-none transition-[background-color,color,transform] duration-300 focus-visible:ring-2 focus-visible:ring-ring active:scale-95 motion-reduce:transition-none",
                  on ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <svg viewBox="0 0 24 24" className="size-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {t.d.map((p) => (
                    <path key={p} d={p} />
                  ))}
                </svg>
                <span className={cn("grid transition-[grid-template-columns,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", on ? "ml-2 grid-cols-[1fr]" : "ml-0 grid-cols-[0fr]")}>
                  <span className="overflow-hidden whitespace-nowrap text-sm font-medium">{t.label}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div id="tab-panel" role="tabpanel" aria-labelledby={`tab-${current.id}`} className="mx-auto mt-8 max-w-md">
          <div key={current.id} className="rounded-2xl border bg-card p-6 text-left shadow-sm [animation:tabin_320ms_cubic-bezier(0.22,1,0.36,1)] motion-reduce:[animation:none]">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-lg font-semibold tracking-tight">{current.title}</h3>
              <span className="shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">{current.stat}</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{current.body}</p>
            <div className="mt-5 space-y-2" aria-hidden="true">
              <div className="h-2 w-full rounded-full bg-muted" />
              <div className="h-2 w-4/5 rounded-full bg-muted" />
              <div className="h-2 w-3/5 rounded-full bg-muted" />
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes tabin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
    </section>
  );
}
