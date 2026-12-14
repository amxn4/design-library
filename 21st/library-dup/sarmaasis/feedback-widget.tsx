"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const moods = [
  { value: 1, label: "Awful", mouth: "M8 16c1-2 7-2 8 0", tone: "text-rose-500" },
  { value: 2, label: "Poor", mouth: "M8.5 15.5c1.2-1 5.8-1 7 0", tone: "text-orange-500" },
  { value: 3, label: "Okay", mouth: "M8.5 15h7", tone: "text-amber-500" },
  { value: 4, label: "Good", mouth: "M8.5 14c1.2 1.6 5.8 1.6 7 0", tone: "text-lime-500" },
  { value: 5, label: "Great", mouth: "M8 13.5c1 3 7 3 8 0z", tone: "text-emerald-500" },
];

export function FeedbackWidget({
  title = "How was your experience?",
  description = "It takes ten seconds and we read every reply.",
  thanks = "Your feedback goes straight to the team.",
  onSubmit,
  className,
}: {
  title?: string;
  description?: string;
  thanks?: string;
  onSubmit?: (value: { rating: number; comment: string }) => void;
  className?: string;
}) {
  const [mood, setMood] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (mood !== null && !sent) {
      const t = setTimeout(() => area.current?.focus(), 250);
      return () => clearTimeout(t);
    }
  }, [mood, sent]);

  const picked = moods.find((m) => m.value === mood);

  function reset() {
    setMood(null);
    setText("");
    setSent(false);
  }

  return (
      <div className={cn("w-full max-w-sm rounded-2xl border bg-card p-6 text-foreground shadow-lg shadow-foreground/5", className)}>
        {sent ? (
          <div className="py-6 text-center [animation:fwin_400ms_cubic-bezier(0.22,1,0.36,1)] motion-reduce:[animation:none]" role="status">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-emerald-500 text-white">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
            </span>
            <h2 className="mt-4 text-lg font-semibold tracking-tight">Thank you</h2>
            <p className="mt-1 text-sm text-muted-foreground">{thanks}</p>
            <button type="button" onClick={reset} className="mt-5 rounded text-xs text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring">Send more feedback</button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (mood !== null) {
                onSubmit?.({ rating: mood, comment: text });
                setSent(true);
              }
            }}
          >
            <h2 className="text-balance text-xl font-semibold tracking-tight">{title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>

            <div role="radiogroup" aria-label="Rating" className="mt-5 flex justify-between">
              {moods.map((m) => {
                const on = m.value === mood;
                return (
                  <button
                    key={m.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={m.label}
                    onClick={() => setMood(m.value)}
                    className={cn(
                      "group grid size-12 place-items-center rounded-full border outline-none transition-[transform,background-color,border-color,color] duration-200 focus-visible:ring-2 focus-visible:ring-ring active:scale-90 motion-reduce:transition-none",
                      on ? cn("scale-110 border-current bg-current/10", m.tone) : "text-muted-foreground hover:-translate-y-0.5 hover:text-foreground",
                    )}
                  >
                    <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M9 9.5h.01M15 9.5h.01" strokeWidth="2.4" />
                      <path d={m.mouth} />
                    </svg>
                  </button>
                );
              })}
            </div>
            <p aria-live="polite" className={cn("mt-3 h-5 text-center text-sm font-medium transition-colors", picked ? picked.tone : "text-muted-foreground")}>{picked ? picked.label : ""}</p>

            <div className={cn("grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none", mood !== null ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
              <div className="overflow-hidden">
                <label className="mt-3 block text-sm">
                  <span className="sr-only">Tell us more</span>
                  <textarea ref={area} value={text} onChange={(e) => setText(e.target.value)} rows={3} tabIndex={mood === null ? -1 : 0} placeholder="What could be better? (optional)" className="w-full resize-none rounded-lg border bg-background px-3 py-2.5 text-sm outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-foreground/40 focus:ring-4 focus:ring-foreground/5" />
                </label>
                <button type="submit" tabIndex={mood === null ? -1 : 0} className="mt-3 h-10 w-full rounded-lg bg-foreground text-sm font-medium text-background outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.99]">Send feedback</button>
              </div>
            </div>
          </form>
        )}
      <style>{`@keyframes fwin{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
