// Notchset stream-adapters 1.0.0 · https://notchset.dev/changelog
"use client";
import * as React from "react";
import { cn } from "@/lib/utils";
import { fill } from "@/lib/notchset/words";
import { toolOf, type ToolPart, type ToolState, type UIMessage, type UIMessagePart } from "@/lib/notchset/ui-message";

/*
 * Stream adapters: the install contract as code. Every agentic piece takes plain data as props and reports what the
 * person did by callbacks; this file names that data once. The message and its parts are the AI SDK's UIMessage
 * verbatim (ui-message.ts, re-exported here), so a stream already on the AI SDK maps nothing; the shapes the SDK
 * leaves open (a run, a plan, an approval, a question, a cost, a change, a checkpoint) are ours, carried as data-*
 * parts. A run is in one of eight states (RunStatus), and nothing else; a tool call keeps the SDK's seven states,
 * read as six words (preparing, running, asking, done, failed, denied). Each stream format's own names for where a
 * run stands map onto RunStatus through one table (RUN_STATUS_FROM), read by one pure function. Nothing here draws,
 * fetches, imports a provider SDK or keeps a clock: `now` comes in. Its one element is RunAnnouncer, the polite
 * region a run's host says its phases in, once each (started, waiting on you, done, failed, stopped), never its ticks.
 *
 *   runStatusFrom("a2a", task.status.state)          "input-required" → "waiting"
 *   runStatusFrom("ag-ui", "RUN_FINISHED:interrupt")  → "waiting"
 *   mcp.toneFromHints(tool.annotations)              { readOnlyHint: true } → "read"
 *   runOf(messages, { status })                       the run the last reply carries, waiting while a gate is open
 *   <RunAnnouncer status={run.status} label={run.title} />
 */
export * from "@/lib/notchset/ui-message";

/* ---------- a run ---------- */

/** Where a run stands: the one vocabulary every agentic piece reads (LANGUAGE "Agents"). */
export type RunStatus = "queued" | "running" | "waiting" | "paused" | "done" | "failed" | "stopped" | "stale";
export const RUN_STATUSES: readonly RunStatus[] = ["queued", "running", "waiting", "paused", "done", "failed", "stopped", "stale"];
/** Each state's words, over which a host passes its own; stopped is something a person did, never a failure. */
export const RUN_STATUS_WORDS: Readonly<Record<RunStatus, string>> = {
  queued: "Queued",
  running: "Running",
  waiting: "Waiting on you",
  paused: "Paused",
  done: "Done",
  failed: "Failed",
  stopped: "Stopped",
  stale: "Not answering",
};
/** A run that has ended: nothing more will happen without a person. */
export const runEnded = (s: RunStatus) => s === "done" || s === "failed" || s === "stopped";

/** A reply's life, as Message reads it. */
export type ReplyStatus = "submitted" | "streaming" | "done" | "stopped" | "error";

/** Who does the work: an agent, a subagent it handed a part to, or a person. */
export type Actor = { id: string; name: string; kind: "agent" | "subagent" | "person"; mark?: React.ReactNode };

export type PlanStepStatus = "pending" | "active" | "done" | "failed" | "skipped";
export type PlanStep = { id: string; title: string; detail?: string | undefined; by?: "agent" | "person" | undefined; status: PlanStepStatus };
/** A plan (data-plan): drafted, approved, then worked step by step. */
export type Plan = { id: string; state: "draft" | "approved" | "running" | "paused" | "done"; startsAt?: number | undefined; steps: PlanStep[] };

/** What a run spent (the AI SDK's usage keys), plus credits, money and a rolling window. */
export type Cost = {
  inputTokens?: number | undefined;
  outputTokens?: number | undefined;
  reasoningTokens?: number | undefined;
  cachedInputTokens?: number | undefined;
  credits?: number | undefined;
  amount?: { value: number; currency: string } | undefined;
  window?: { label: string; used: number; limit: number; resetsAt: number } | undefined;
};

/** A proposed change to one text or file, as hunks a person keeps or undoes. */
export type ChangeHunk = { id: string; before: string; after: string; status: "pending" | "kept" | "undone" };
export type Change = { id: string; target: string; kind: "added" | "edited" | "removed"; actor: Actor; hunks: ChangeHunk[] };
/** A point a run can be rewound to: its content, its chat, or both. */
export type Checkpoint = { id: string; at: number; label: string; scopes: ("content" | "chat")[]; changes: number };

/** One agent's job (data-run), top level or a subagent's; any field may arrive late or never. */
export type Run = {
  id: string;
  title: string;
  status: RunStatus;
  actor: Actor;
  startedAt?: number | undefined;
  endedAt?: number | undefined;
  /** time spent paused, left out of the clock */
  pausedMs?: number | undefined;
  /** the last event's time, for stale */
  lastActivityAt?: number | undefined;
  waitingOn?: { kind: "approval" | "input" | "auth"; id: string; label: string } | undefined;
  plan?: Plan | undefined;
  children?: Run[] | undefined;
  cost?: Cost | undefined;
  outcome?: { summary: string; changes?: Change[] | undefined; error?: { message: string; stepId?: string | undefined; retryable: boolean } | undefined } | undefined;
};

/* ---------- a tool call ---------- */

/** How a tool's call is read: the SDK's seven states in six words. */
export type ToolDisplay = "preparing" | "running" | "asking" | "done" | "failed" | "denied";
export const TOOL_DISPLAY: Readonly<Record<ToolState, ToolDisplay>> = {
  "input-streaming": "preparing",
  "input-available": "running",
  "approval-requested": "asking",
  "approval-responded": "running",
  "output-available": "done",
  "output-error": "failed",
  "output-denied": "denied",
};
export const TOOL_DISPLAY_WORDS: Readonly<Record<ToolDisplay, string>> = {
  preparing: "Preparing",
  running: "Running",
  asking: "Asking",
  done: "Done",
  failed: "Failed",
  denied: "Denied",
};
/** A call's display state; a preliminary output (progress the tool streams) is still running. */
export const toolDisplayOf = (p: Pick<ToolPart, "state" | "preliminary">): ToolDisplay => (p.state === "output-available" && p.preliminary ? "running" : TOOL_DISPLAY[p.state]);

/** What a call does to the world: reads, changes ours, destroys, or reaches outside the app. */
export type ToolTone = "read" | "change" | "destructive" | "outside";
/** How a host names one tool (passed once, by tool name): its words in each tense, its mark and its tone. */
export type ToolLook = { running: string; done: (output: unknown) => string; failed?: string | undefined; mark?: React.ReactNode; tone?: ToolTone | undefined };

/* ---------- the gate and the question ---------- */

export type ApprovalScope = "once" | "session" | "always";
/** An approval: from a tool part's approval, or data-approval for a step that is not a tool. */
export type Approval = { id: string; toolCallId?: string | undefined; title: string; effect: string[]; untouched?: string[] | undefined; tone: ToolTone | undefined; scopes: ApprovalScope[]; expiresAt?: number | undefined };
export type ApprovalAnswer = { approved: boolean; scope?: ApprovalScope | undefined; reason?: string | undefined };

/** The part of JSON Schema a question's form uses: flat fields of plain types. */
export type JsonSchemaSubset = {
  type: "object";
  properties: Record<string, { type: "string" | "number" | "integer" | "boolean"; title?: string | undefined; description?: string | undefined; enum?: string[] | undefined; default?: unknown }>;
  required?: string[] | undefined;
};
/** A question (data-question; MCP elicitation, A2A input or auth required). */
export type Question = { id: string; message: string; mode: "choice" | "form" | "link"; options?: { value: string; label: string; detail?: string | undefined }[] | undefined; schema?: JsonSchemaSubset | undefined; url?: string | undefined };
export type QuestionAnswer = { action: "accept" | "decline" | "cancel"; values?: Record<string, unknown> | undefined };

/** A source's excerpt and whether the person may open it (data-source-extra, by sourceId): no access, no words. */
export type SourceExtra = { excerpt?: string | undefined; access?: "open" | "no-access" | undefined };

/** The metadata a reply carries (UIMessage's metadata). */
export type ReplyMeta = { status?: ReplyStatus | undefined; model?: string | undefined; startedAt?: number | undefined; finishedAt?: number | undefined; usage?: Cost | undefined };

/* ---------- each format's names for where a run stands ---------- */

export type StreamFormat = "ai-sdk" | "ag-ui" | "a2a" | "mcp" | "openai-agents" | "linear";
/**
 * The protocol table, as data: each format's word for where a run stands, and the RunStatus it is. AG-UI's
 * RUN_FINISHED carries its outcome after a colon ("RUN_FINISHED:interrupt"); OpenAI Agents' are its stream event
 * types and the run result's fields. Paused is always the host's own (no format sends it); stale is time
 * (staleAfter). Words are matched in any case, with any of _ - or space between them.
 */
export const RUN_STATUS_FROM: Readonly<Record<StreamFormat, Readonly<Record<string, RunStatus>>>> = {
  "ai-sdk": { submitted: "queued", streaming: "running", ready: "done", error: "failed", stopped: "stopped" },
  "ag-ui": {
    "": "queued",
    RUN_STARTED: "running",
    STEP_STARTED: "running",
    STEP_FINISHED: "running",
    "RUN_FINISHED:interrupt": "waiting",
    RUN_FINISHED: "done",
    "RUN_FINISHED:success": "done",
    "RUN_FINISHED:cancelled": "stopped",
    RUN_ERROR: "failed",
  },
  a2a: { submitted: "queued", working: "running", "input-required": "waiting", "auth-required": "waiting", completed: "done", failed: "failed", rejected: "failed", canceled: "stopped", cancelled: "stopped" },
  mcp: { working: "running", input_required: "waiting", completed: "done", failed: "failed", cancelled: "stopped" },
  "openai-agents": { run_item_stream_event: "running", raw_model_stream_event: "running", agent_updated_stream_event: "running", interruptions: "waiting", final_output: "done", error: "failed", abort: "stopped" },
  linear: { pending: "queued", active: "running", awaitingInput: "waiting", complete: "done", error: "failed", stale: "stale" },
};

/* one spelling for a format's word: lower case, a gRPC enum's prefix dropped, any separator a hyphen */
const key = (v: string) =>
  v
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[\s_-]+/g, "-")
    .replace(/^task-state-/, "");
const KEYED = Object.fromEntries(Object.entries(RUN_STATUS_FROM).map(([f, t]) => [f, new Map(Object.entries(t).map(([w, s]) => [key(w), s]))])) as Record<StreamFormat, Map<string, RunStatus>>;

/**
 * Where a run stands, from a format's own word for it: undefined for a word the table doesn't know (an event that
 * says nothing about the run). AG-UI before RUN_STARTED is queued: pass nothing.
 */
export function runStatusFrom(format: StreamFormat, value: string | null | undefined): RunStatus | undefined {
  return KEYED[format].get(key(value ?? ""));
}

/** A run that heard nothing for the host's limit is stale; one that ended, paused or waits on a person is not. */
export function staleAfter(status: RunStatus, at: { lastActivityAt?: number | undefined; now: number; limitMs: number }): RunStatus {
  const quiet = at.lastActivityAt !== undefined && at.now - at.lastActivityAt > at.limitMs;
  return quiet && (status === "running" || status === "queued") ? "stale" : status;
}

/* ---------- MCP ---------- */

/** MCP's tool annotations, as a server sends them. */
export type McpToolAnnotations = { title?: string | undefined; readOnlyHint?: boolean | undefined; destructiveHint?: boolean | undefined; idempotentHint?: boolean | undefined; openWorldHint?: boolean | undefined };
export const mcp = {
  /** A tool's tone from its hints: read only reads, destructive destroys, open world reaches outside, else it changes ours. */
  toneFromHints(a: McpToolAnnotations | null | undefined): ToolTone {
    if (a?.readOnlyHint) return "read";
    if (a?.destructiveHint) return "destructive";
    if (a?.openWorldHint) return "outside";
    return "change";
  },
};

/* ---------- the run an AI SDK stream carries ---------- */

const dataOf = <T,>(parts: UIMessagePart[], type: string): T | undefined => {
  let last: T | undefined;
  for (const p of parts) if (p.type === type && "data" in p) last = p.data as T;
  return last;
};

/**
 * The run the last assistant message carries: its data-run (the latest one), its data-plan, and waiting while a
 * tool asks for approval or a data-question is open (data-question-answer closes it, by id). Without a data-run the
 * status comes from the chat's own (`status`, the AI SDK's), or stopped when the host stopped it. Null with no reply.
 */
export function runOf(messages: readonly UIMessage[], chat: { status?: string | undefined; stopped?: boolean | undefined; actor?: Actor | undefined } = {}): Run | null {
  const last = [...messages].reverse().find((m) => m.role === "assistant");
  if (!last) return null;
  const given = dataOf<Partial<Run>>(last.parts, "data-run");
  const plan = dataOf<Plan>(last.parts, "data-plan") ?? given?.plan;
  /* a stop is the host's to say; an ending the run itself sent stands; otherwise the chat's own status */
  const status: RunStatus = chat.stopped ? "stopped" : given?.status && runEnded(given.status) ? given.status : (runStatusFrom("ai-sdk", chat.status) ?? given?.status ?? "running");
  const run: Run = { ...given, id: given?.id ?? last.id, title: given?.title ?? "", actor: given?.actor ?? chat.actor ?? { id: "assistant", name: "Assistant", kind: "agent" }, status, ...(plan ? { plan } : {}) };
  if (runEnded(status)) return run;
  const asking = last.parts.map(toolOf).find((t) => t?.state === "approval-requested");
  if (asking) return { ...run, status: "waiting", waitingOn: { kind: "approval", id: asking.approval?.id ?? asking.toolCallId, label: asking.type.slice(5) } };
  const answered = new Set(last.parts.filter((p) => p.type === "data-question-answer" && "data" in p).map((p) => (p as { data: { id?: string } }).data.id));
  const open = last.parts.find((p) => p.type === "data-question" && "data" in p && !answered.has((p.data as Question).id));
  if (open && "data" in open) {
    const q = open.data as Question;
    return { ...run, status: "waiting", waitingOn: { kind: "input", id: q.id, label: q.message } };
  }
  return run;
}

/* ---------- saying a run's phases ---------- */

/** What the region says as a run changes phase: each state's words and the sentence ({state} and {name} filled in). */
export type RunAnnouncerLabels = Partial<Record<RunStatus, string>> & { read?: string | undefined };
type RunAnnouncerProps = {
  /** where the run stands */
  status: RunStatus;
  /** what the run is doing, said with its phase: "Fixing the GitHub build" */
  label: string;
  /** the states' words and the sentence, over the English defaults ("Running" is said "Started") */
  labels?: RunAnnouncerLabels | undefined;
};
const SAID: Readonly<Record<RunStatus, string>> & { read: string } = { ...RUN_STATUS_WORDS, running: "Started", read: "{state}: {name}" };

/**
 * One polite live region for a run: it says each change of phase once ("Waiting on you: Fixing the GitHub build"),
 * nothing for a run that arrived settled, and never a tick (a step's words changing while it runs). Unseen.
 */
export const RunAnnouncer = React.forwardRef<HTMLSpanElement, RunAnnouncerProps & Omit<React.HTMLAttributes<HTMLSpanElement>, keyof RunAnnouncerProps>>(function RunAnnouncer({ status, label, labels, className, ...rest }, ref) {
  const [said, setSaid] = React.useState({ status, text: "" });
  if (status !== said.status) {
    const L = { ...SAID, ...labels };
    setSaid({ status, text: fill(L.read ?? SAID.read, { state: L[status] ?? SAID[status], name: label }) });
  }
  return (
    <span {...rest} ref={ref} data-slot="stream-adapters" role="status" aria-live="polite" className={cn("sr-only", className)}>
      {said.text}
    </span>
  );
});
