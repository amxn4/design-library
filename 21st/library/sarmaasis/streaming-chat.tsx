"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Phase = "thinking" | "streaming" | "done" | "stopped";

export function StreamingChat({
  question = "Why did my build get slower this week?",
  answer = "Two things changed this week. A new dependency pulled in a second copy of the date library, which added about 900 modules to the client bundle. And the image step now runs before the cache is restored, so every build starts cold. Pin the date library to one version and move the restore step first.",
  thoughts = ["Comparing this week's build logs with last week's", "Bundle grew by 900 modules after one install", "Cache restore runs after the image step"],
  sources = ["Build log #4821", "package-lock diff", "CI config"],
  className,
}: {
  question?: string;
  answer?: string;
  thoughts?: string[];
  sources?: string[];
  className?: string;
}) {
  const words = answer.split(" ");
  const [phase, setPhase] = useState<Phase>("thinking");
  const [count, setCount] = useState(0);
  const [round, setRound] = useState(0);
  const [open, setOpen] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== "thinking") return;
    const t = setTimeout(() => setPhase("streaming"), 1800);
    return () => clearTimeout(t);
  }, [phase, round]);

  useEffect(() => {
    if (phase !== "streaming") return;
    const t = setInterval(() => {
      setCount((c) => {
        if (c + 1 >= words.length) {
          setPhase("done");
          return words.length;
        }
        return c + 1;
      });
    }, 55);
    return () => clearInterval(t);
  }, [phase]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [count]);

  function again() {
    setCount(0);
    setOpen(false);
    setPhase("thinking");
    setRound((r) => r + 1);
  }

  const thinking = phase === "thinking";

  return (
    <div className={cn("w-full max-w-xl text-foreground", className)}>
        <div className="space-y-6">
          <div className="flex justify-end">
            <p className="max-w-[85%] rounded-2xl rounded-br-md bg-foreground px-4 py-2.5 text-sm text-background">{question}</p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              className="group flex items-center gap-2 rounded-md text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <svg viewBox="0 0 24 24" className={cn("size-3.5 transition-transform duration-200", open && "rotate-90")} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m9 6 6 6-6 6" />
              </svg>
              <span className={cn(thinking && "animate-pulse motion-reduce:animate-none")}>{thinking ? "Thinking..." : "Thought for 2 seconds"}</span>
            </button>
            <div className={cn("grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none", open || thinking ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
              <ul className="overflow-hidden border-l pl-4 text-sm text-muted-foreground">
                {thoughts.map((t, i) => (
                  <li key={t} className="py-1" style={{ opacity: thinking ? 0.35 + i * 0.3 : 1 }}>
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            <p className="min-h-[7rem] text-[15px] leading-7">
              {words.slice(0, count).join(" ")}
              {phase === "streaming" ? <span aria-hidden="true" className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-pulse bg-foreground motion-reduce:animate-none" /> : null}
            </p>

            <div className={cn("flex flex-wrap gap-2 transition-opacity duration-500", phase === "done" ? "opacity-100" : "opacity-0")}>
              {sources.map((s, i) => (
                <span key={s} className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-xs text-muted-foreground">
                  <span className="grid size-4 place-items-center rounded-full bg-muted text-[10px] font-medium text-foreground">{i + 1}</span>
                  {s}
                </span>
              ))}
            </div>
            <div ref={bottom} />
          </div>
        </div>

        <div className="mt-6 flex items-center gap-2 rounded-2xl border bg-card p-2 pl-4 shadow-sm">
          <span className="flex-1 truncate text-sm text-muted-foreground">Ask a follow-up</span>
          {phase === "thinking" || phase === "streaming" ? (
            <button type="button" onClick={() => setPhase("stopped")} className="inline-flex items-center gap-2 rounded-xl bg-foreground px-3.5 py-2 text-sm font-medium text-background outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]">
              <span className="size-2.5 rounded-[3px] bg-background" aria-hidden="true" />
              Stop
            </button>
          ) : (
            <button type="button" onClick={again} className="rounded-xl border bg-background px-3.5 py-2 text-sm font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]">
              Replay answer
            </button>
          )}
        </div>
        <p role="status" className="sr-only">{phase === "streaming" ? "Answering" : phase === "done" ? "Answer complete" : phase === "stopped" ? "Stopped" : "Thinking"}</p>
    </div>
  );
}
