"use client";

import * as React from "react";
import { ArrowUpRight, Check, ChevronRight, Clock3, Database, FileText, Loader2, Pause, Play, RotateCcw, ShieldCheck, Square, Terminal, X } from "lucide-react";

export interface AgentActivityStep {
  id: string;
  title: string;
  tool: string;
  description: string;
  input: string;
  output: string;
  duration: number;
}

export interface AgentActivityProps {
  title?: string;
  steps?: AgentActivityStep[];
  simulateFailure?: boolean;
  className?: string;
  onStatusChange?: (status: string) => void;
}

const defaultSteps: AgentActivityStep[] = [
  { id: "scope", title: "Read the request", tool: "context.read", description: "Check the supplied brief and available sources.", input: "brief: weekly-product-summary.md\nscope: approved workspace sources", output: "Request validated. Three approved sources available.\nExternal actions: none.", duration: 1100 },
  { id: "search", title: "Find supporting evidence", tool: "sources.search", description: "Search the supplied product notes and research index.", input: 'query: "onboarding friction and activation"\nlimit: 3 source excerpts', output: "3 matching excerpts found.\nProduct notes · Research digest · Support summary", duration: 1800 },
  { id: "compare", title: "Compare the findings", tool: "records.compare", description: "Group repeated observations and retain source references.", input: "sources: 3\ngroup_by: recurring product friction", output: "2 recurring themes identified.\nSource references retained for each observation.", duration: 1500 },
  { id: "draft", title: "Prepare the summary", tool: "document.compose", description: "Create a concise draft with linked supporting evidence.", input: "format: summary + next actions\nlength: 180 words\ninclude_sources: true", output: "Summary draft prepared.\n2 observations · 3 references · 2 suggested next actions", duration: 1600 },
  { id: "review", title: "Check the result", tool: "output.validate", description: "Check required sections and confirm that nothing was sent.", input: "checks: sections, references, action boundaries", output: "All required sections are present.\nNo messages sent. No workspace files changed.", duration: 1000 },
];

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export default function AgentActivity({ title = "Product research summary", steps = defaultSteps, simulateFailure = false, className = "", onStatusChange }: AgentActivityProps) {
  const id = React.useId();
  const [status, setStatus] = React.useState<"ready" | "running" | "paused" | "error" | "complete" | "cancelled">("ready");
  const [completed, setCompleted] = React.useState(0);
  const [selected, setSelected] = React.useState(0);
  const [detail, setDetail] = React.useState<"input" | "output">("input");
  const [expanded, setExpanded] = React.useState(true);
  const [failedOnce, setFailedOnce] = React.useState(false);
  const [elapsed, setElapsed] = React.useState(0);
  const current = steps[Math.min(selected, Math.max(0, steps.length - 1))];
  const active = steps[completed];
  const progress = steps.length ? Math.round(completed / steps.length * 100) : 0;

  React.useEffect(() => { onStatusChange?.(status); }, [status, onStatusChange]);
  React.useEffect(() => {
    if (status !== "running") return;
    if (!active) { setStatus("complete"); return; }
    const timer = window.setTimeout(() => {
      if (simulateFailure && completed === 1 && !failedOnce) { setFailedOnce(true); setStatus("error"); return; }
      setCompleted(value => value + 1);
      setSelected(Math.min(completed + 1, steps.length - 1));
      setDetail("output");
    }, Math.max(200, active.duration));
    return () => window.clearTimeout(timer);
  }, [status, active, completed, steps.length, simulateFailure, failedOnce]);
  React.useEffect(() => {
    if (status !== "running") return;
    const timer = window.setInterval(() => setElapsed(value => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  const reset = () => { setStatus("ready"); setCompleted(0); setSelected(0); setDetail("input"); setFailedOnce(false); setElapsed(0); };
  const label = { ready: "Ready to run", running: "Working", paused: "Paused", error: "Needs attention", complete: "Completed", cancelled: "Cancelled" }[status];
  const isDone = selected < completed;
  const isFailure = status === "error" && selected === completed;
  const icons = [FileText, Database, Terminal, FileText, ShieldCheck];

  return (
    <section aria-label="Agent activity" className={`mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm ${className}`}>
      <div className="flex items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full bg-primary" /> Agent activity <span className="rounded border border-border px-1.5 py-0.5 text-[9px] tracking-wider">Simulation</span></div>
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Visible tool calls, source checks, and execution results.</p>
        </div>
        <button type="button" aria-label={expanded ? "Collapse activity" : "Expand activity"} aria-expanded={expanded} aria-controls={`${id}-activity`} onClick={() => setExpanded(value => !value)} className={`shrink-0 rounded-lg border border-border p-2 hover:bg-muted ${focus}`}><ChevronRight aria-hidden="true" className={`h-4 w-4 transition-transform motion-reduce:transition-none ${expanded ? "rotate-90" : ""}`} /></button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/30 px-5 py-3 sm:px-6">
        <div className="flex items-center gap-2 text-xs font-medium">
          {status === "running" ? <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" /> : status === "complete" ? <Check aria-hidden="true" className="h-3.5 w-3.5 text-primary" /> : <span className={`h-1.5 w-1.5 rounded-full ${status === "error" ? "bg-destructive" : "bg-muted-foreground"}`} />}
          <span role="status" aria-live="polite">{label}</span><span className="text-muted-foreground">· {completed}/{steps.length} steps</span>
        </div>
        <span className="flex items-center gap-1.5 text-xs tabular-nums text-muted-foreground"><Clock3 aria-hidden="true" className="h-3.5 w-3.5" /> {elapsed}s elapsed</span>
      </div>
      <div role="progressbar" aria-label="Completed steps" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="h-0.5 bg-muted"><div className="h-full bg-primary transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${progress}%` }} /></div>
      {expanded && <div id={`${id}-activity`} className="grid md:grid-cols-[0.95fr_1.05fr]">
        <div className="border-b border-border px-3 py-4 md:border-b-0 md:border-e">
          <ol className="space-y-1">
            {steps.map((step, index) => {
              const Icon = icons[index % icons.length] ?? Terminal;
              const done = index < completed;
              const running = index === completed && status === "running";
              const error = index === completed && status === "error";
              return <li key={step.id}><button type="button" onClick={() => { setSelected(index); setDetail(index < completed ? "output" : "input"); }} aria-pressed={selected === index} className={`flex w-full items-start gap-3 rounded-xl p-3 text-start transition-colors ${focus} ${selected === index ? "bg-muted" : "hover:bg-muted/50"}`}>
                <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${error ? "border-destructive/30 bg-destructive/10 text-destructive" : done ? "border-primary/20 bg-primary/10 text-primary" : "border-border bg-background text-muted-foreground"}`}>
                  {done ? <Check aria-hidden="true" className="h-4 w-4" /> : running ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : error ? <X aria-hidden="true" className="h-4 w-4" /> : <Icon aria-hidden="true" className="h-4 w-4" />}
                </span>
                <span className="min-w-0 flex-1"><span className="block text-xs font-semibold">{step.title}</span><span className="mt-1 block truncate font-mono text-[10px] text-muted-foreground">{step.tool}</span></span>
                <span className="pt-1 text-[10px] tabular-nums text-muted-foreground">{done ? `${(step.duration / 1000).toFixed(1)}s` : error ? "Failed" : running ? "Active" : "Queued"}</span>
              </button></li>;
            })}
          </ol>
          {!steps.length && <p className="p-4 text-sm text-muted-foreground">No tool calls have been added.</p>}
        </div>
        <div className="flex min-w-0 flex-col p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2"><span className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Execution inspector</span><ArrowUpRight aria-hidden="true" className="h-4 w-4 text-muted-foreground" /></div>
          <h3 className="mt-4 text-sm font-semibold">{current?.title ?? "Waiting for tool calls"}</h3>
          <p className="mt-1 min-h-10 text-xs leading-5 text-muted-foreground">{current?.description ?? "Add steps to inspect their inputs and results."}</p>
          <div className="mt-4 flex gap-1 rounded-lg bg-muted/70 p-1" role="group" aria-label="Execution detail">
            {(["input", "output"] as const).map(tab => <button type="button" key={tab} aria-pressed={detail === tab} onClick={() => setDetail(tab)} className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium ${focus} ${detail === tab ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>{tab === "input" ? "Input" : "Result"}</button>)}
          </div>
          <div className="mt-3 min-h-28 overflow-auto rounded-xl border border-border bg-background p-4">
            <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-5 text-muted-foreground">{detail === "input" ? current?.input ?? "No input available." : isDone ? current?.output : isFailure ? "Source service unavailable.\nCompleted work is preserved. Retry this step to continue." : "The result will appear when this step completes."}</pre>
          </div>
          <div className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-muted-foreground"><ShieldCheck aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span>Read-only workspace · no external actions</span></div>
        </div>
      </div>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-6">
        <p className="text-[11px] text-muted-foreground">{status === "error" ? "A tool failed. Completed steps are retained." : status === "complete" ? "Summary prepared and ready for human review." : "Inspect any step while the run progresses."}</p>
        <div className="flex items-center gap-2">
          {status !== "ready" && <button type="button" onClick={reset} aria-label="Reset activity" className={`rounded-lg p-2 text-muted-foreground hover:bg-muted ${focus}`}><RotateCcw aria-hidden="true" className="h-4 w-4" /></button>}
          {status === "running" && <button type="button" onClick={() => setStatus("cancelled")} aria-label="Cancel run" className={`rounded-lg p-2 text-muted-foreground hover:bg-muted ${focus}`}><Square aria-hidden="true" className="h-4 w-4" /></button>}
          {status !== "complete" && <button type="button" disabled={!steps.length} onClick={() => { setSelected(completed); setStatus(status === "running" ? "paused" : "running"); }} className={`inline-flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50 ${focus}`}>{status === "running" ? <Pause aria-hidden="true" className="h-3.5 w-3.5" /> : <Play aria-hidden="true" className="h-3.5 w-3.5" />}{status === "running" ? "Pause" : status === "ready" ? "Run simulation" : status === "error" ? "Retry step" : "Resume"}</button>}
        </div>
      </div>
    </section>
  );
}
