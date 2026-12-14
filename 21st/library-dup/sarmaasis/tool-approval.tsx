"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

type Choice = "pending" | "once" | "always" | "denied";

export function ToolApproval({
  agentMessage = "The build is serving stale files. I would like to clear the cache and rebuild.",
  tool = "Run shell command",
  command = "rm -rf .next && pnpm build",
  effects = ["Deletes the .next folder in this project", "Then rebuilds, about 40 seconds"],
  className,
}: {
  agentMessage?: string;
  tool?: string;
  command?: string;
  effects?: string[];
  className?: string;
}) {
  const [choice, setChoice] = useState<Choice>("pending");
  const pending = choice === "pending";

  function onKeyDown(e: React.KeyboardEvent) {
    if (!pending) return;
    if (e.key === "Escape") setChoice("denied");
    if (e.key === "Enter" && e.target === e.currentTarget) setChoice("once");
  }

  const outcome = {
    once: { text: "Allowed once. Ran in 1.2s.", tone: "text-emerald-600 dark:text-emerald-400" },
    always: { text: "Always allowed for this project. Ran in 1.2s.", tone: "text-emerald-600 dark:text-emerald-400" },
    denied: { text: "Denied. The agent was told to choose another way.", tone: "text-rose-600 dark:text-rose-400" },
  } as const;

  return (
    <div className={cn("w-full max-w-xl text-foreground", className)}>
        <div className="flex gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background" aria-hidden="true">AI</span>
          <p className="pt-1 text-sm leading-relaxed text-muted-foreground">{agentMessage}</p>
        </div>

        <div
          tabIndex={pending ? 0 : -1}
          onKeyDown={onKeyDown}
          className={cn(
            "ml-11 mt-4 overflow-hidden rounded-2xl border bg-card shadow-sm outline-none transition-[border-color,box-shadow] duration-300 focus-visible:ring-2 focus-visible:ring-ring",
            pending && "border-amber-500/40 shadow-lg shadow-amber-500/5",
          )}
        >
          <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <svg viewBox="0 0 24 24" className="size-4 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m4 17 6-6-6-6" />
                <path d="M12 19h8" />
              </svg>
              {tool}
            </div>
            <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-medium transition-colors", pending ? "bg-amber-500/15 text-amber-700 dark:text-amber-400" : "bg-muted text-muted-foreground")}>
              {pending ? "Needs approval" : "Decided"}
            </span>
          </div>

          <pre className="overflow-x-auto bg-muted/50 px-4 py-3 font-mono text-[13px] leading-6">
            <span className="select-none text-muted-foreground">$ </span>{command}
          </pre>

          <ul className="space-y-1.5 px-4 py-3 text-xs text-muted-foreground">
            {effects.map((e) => (
              <li key={e} className="flex gap-2"><span aria-hidden="true">&middot;</span>{e}</li>
            ))}
          </ul>

          <div className="relative border-t">
            <div className={cn("grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none", pending ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
              <div className="overflow-hidden">
                <div className="flex flex-wrap items-center gap-2 p-3">
                  <button type="button" disabled={!pending} onClick={() => setChoice("denied")} className="rounded-lg border bg-background px-3 py-2 text-sm font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]">
                    Deny <kbd className="ml-1.5 rounded border px-1 font-mono text-[10px] text-muted-foreground">esc</kbd>
                  </button>
                  <button type="button" disabled={!pending} onClick={() => setChoice("always")} className="rounded-lg border bg-background px-3 py-2 text-sm font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]">
                    Always allow
                  </button>
                  <button type="button" disabled={!pending} onClick={() => setChoice("once")} className="ml-auto rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]">
                    Allow once
                  </button>
                </div>
              </div>
            </div>
            <div className={cn("grid transition-[grid-template-rows,opacity] duration-300 motion-reduce:transition-none", pending ? "grid-rows-[0fr] opacity-0" : "grid-rows-[1fr] opacity-100")}>
              <div className="overflow-hidden">
                <div className="flex items-center justify-between gap-3 p-3 text-sm" role="status">
                  <span className={cn("font-medium", pending ? "" : outcome[choice as Exclude<Choice, "pending">].tone)}>
                    {pending ? "" : outcome[choice as Exclude<Choice, "pending">].text}
                  </span>
                  <button type="button" tabIndex={pending ? -1 : 0} onClick={() => setChoice("pending")} className="shrink-0 rounded text-xs text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                    Ask again
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
    </div>
  );
}
