"use client";

import * as React from "react";
import { ArrowRight, Check, ChevronDown, FileText, Mail, Pencil, RotateCcw, ShieldCheck, Users, X, Loader2 } from "lucide-react";

export interface ApprovalRecipient { id: string; name: string; email: string; }
export interface ApprovalDecision { decision: "approved" | "rejected"; subject: string; message: string; recipients: ApprovalRecipient[]; reason?: string; }
export interface ApprovalDeskProps {
  title?: string;
  subject?: string;
  message?: string;
  recipients?: ApprovalRecipient[];
  className?: string;
  onDecision?: (decision: ApprovalDecision) => void | Promise<void>;
}

const recipientsDefault: ApprovalRecipient[] = [
  { id: "design", name: "Design team", email: "design@example.com" },
  { id: "product", name: "Product team", email: "product@example.com" },
  { id: "engineering", name: "Engineering team", email: "engineering@example.com" },
];
const messageDefault = "Hello team,\n\nThe updated onboarding brief is ready for review. It includes the revised welcome flow, clearer setup guidance, and the latest source notes.\n\nPlease add feedback to the shared brief before Thursday. Nothing will be published until the changes have been reviewed.\n\nThank you.";
const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export default function ApprovalDesk({ title = "Review before sending", subject = "Onboarding brief · ready for review", message = messageDefault, recipients = recipientsDefault, className = "", onDecision }: ApprovalDeskProps) {
  const id = React.useId();
  const rejectDialog = React.useRef<HTMLDialogElement>(null);
  const [subjectValue, setSubjectValue] = React.useState(subject);
  const [messageValue, setMessageValue] = React.useState(message);
  const [selected, setSelected] = React.useState<string[]>(recipients.map(person => person.id));
  const [editing, setEditing] = React.useState(false);
  const [workingSubject, setWorkingSubject] = React.useState(subject);
  const [workingMessage, setWorkingMessage] = React.useState(message);
  const [expanded, setExpanded] = React.useState(false);
  const [acknowledged, setAcknowledged] = React.useState(false);
  const [status, setStatus] = React.useState<"pending" | "submitting" | "approved" | "rejected">("pending");
  const [reason, setReason] = React.useState("");
  const [error, setError] = React.useState("");
  const selectedRecipients = recipients.filter(person => selected.includes(person.id));
  const changed = subjectValue !== subject || messageValue !== message;
  const locked = status !== "pending";
  const decide = async (decision: "approved" | "rejected") => {
    if (locked || editing || (decision === "approved" && (!acknowledged || !selected.length))) return;
    setError(""); setStatus("submitting");
    try {
      await onDecision?.({ decision, subject: subjectValue, message: messageValue, recipients: selectedRecipients, ...(decision === "rejected" ? { reason: reason.trim() } : {}) });
      setStatus(decision); rejectDialog.current?.close();
    } catch { setStatus("pending"); setError("The decision could not be saved. Your edits are retained. Try again."); }
  };
  const reset = () => { setStatus("pending"); setError(""); setAcknowledged(false); setReason(""); };

  return <section aria-label="Approval desk" className={`mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm ${className}`}>
    <header className="flex items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
      <div><div className="mb-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-muted-foreground"><ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" /> Human approval</div><h2 className="text-xl font-semibold tracking-tight">{title}</h2><p className="mt-1 text-sm text-muted-foreground">Inspect the content and scope before approving this action.</p></div>
      <span role="status" className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium ${status === "approved" ? "border-primary/20 bg-primary/10 text-primary" : "border-border bg-muted/40 text-muted-foreground"}`}>{status === "pending" ? "Awaiting review" : status === "submitting" ? "Saving…" : status === "approved" ? "Approved" : "Rejected"}</span>
    </header>
    <div className="grid md:grid-cols-[1fr_240px]">
      <div className="min-w-0 p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-xs font-medium"><Mail aria-hidden="true" className="h-4 w-4 text-muted-foreground" /> Email proposal</span><button type="button" disabled={locked || editing} onClick={() => { setWorkingSubject(subjectValue); setWorkingMessage(messageValue); setEditing(true); setAcknowledged(false); }} className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted disabled:opacity-40 ${focus}`}><Pencil aria-hidden="true" className="h-3 w-3" /> Edit draft</button></div>
        <div className="overflow-hidden rounded-xl border border-border bg-background">
          <div className="flex items-start gap-3 border-b border-border px-4 py-3 text-xs"><span className="pt-1 text-muted-foreground">To</span><div className="flex flex-wrap gap-1.5">{selectedRecipients.map(person => <span key={person.id} className="rounded-md bg-muted px-2 py-1 text-[10px]">{person.name}</span>)}{!selected.length && <span className="py-1 text-destructive">Select at least one recipient</span>}</div></div>
          <div className="p-4">
            {editing ? <div className="space-y-3"><div><label htmlFor={`${id}-subject`} className="mb-1.5 block text-xs font-medium">Subject</label><input id={`${id}-subject`} value={workingSubject} onChange={event => setWorkingSubject(event.target.value)} maxLength={160} className={`w-full rounded-lg border border-input bg-background px-3 py-2 text-sm ${focus}`} /></div><div><label htmlFor={`${id}-message`} className="mb-1.5 block text-xs font-medium">Message</label><textarea id={`${id}-message`} value={workingMessage} onChange={event => setWorkingMessage(event.target.value)} rows={8} maxLength={4000} className={`w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-xs leading-6 ${focus}`} /></div><div className="flex justify-end gap-2"><button type="button" onClick={() => setEditing(false)} className={`rounded-lg px-3 py-2 text-xs hover:bg-muted ${focus}`}>Cancel edit</button><button type="button" disabled={!workingSubject.trim() || !workingMessage.trim()} onClick={() => { setSubjectValue(workingSubject.trim()); setMessageValue(workingMessage.trim()); setEditing(false); }} className={`rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground disabled:opacity-40 ${focus}`}>Save changes</button></div></div> : <><h3 className="break-words text-sm font-semibold">{subjectValue}</h3><p className="mt-4 min-h-48 whitespace-pre-wrap break-words text-xs leading-6 text-muted-foreground">{messageValue}</p></>}
          </div>
        </div>
        {changed && <div className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground"><Pencil aria-hidden="true" className="h-3 w-3" /> Edited by reviewer <button type="button" disabled={locked || editing} onClick={() => { setSubjectValue(subject); setMessageValue(message); setAcknowledged(false); }} className={`rounded px-1 underline underline-offset-2 disabled:opacity-40 ${focus}`}>Restore original</button></div>}
      </div>
      <aside className="border-t border-border bg-muted/20 p-5 sm:p-6 md:border-s md:border-t-0">
        <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground">Action scope</p>
        <dl className="mt-4 space-y-4 text-xs"><div><dt className="text-muted-foreground">Action</dt><dd className="mt-1 font-medium">Send one email</dd></div><div><dt className="text-muted-foreground">Audience</dt><dd className="mt-1 font-medium">{selected.length} selected {selected.length === 1 ? "recipient" : "recipients"}</dd></div><div><dt className="text-muted-foreground">Attachments</dt><dd className="mt-1 font-medium">None</dd></div><div><dt className="text-muted-foreground">After approval</dt><dd className="mt-1 leading-5">The action may be executed by your connected workflow.</dd></div></dl>
        <button type="button" aria-expanded={expanded} aria-controls={`${id}-recipients`} onClick={() => setExpanded(value => !value)} className={`mt-5 flex w-full items-center justify-between rounded-lg border border-border bg-background px-3 py-2 text-xs ${focus}`}><span className="flex items-center gap-2"><Users aria-hidden="true" className="h-3.5 w-3.5" /> Review recipients</span><ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 ${expanded ? "rotate-180" : ""}`} /></button>
        {expanded && <div id={`${id}-recipients`} className="mt-3 space-y-3">{recipients.map(person => <label key={person.id} className="flex cursor-pointer items-start gap-2"><input type="checkbox" aria-label={`Include ${person.name}`} checked={selected.includes(person.id)} disabled={locked || editing} onChange={event => { setSelected(value => event.target.checked ? [...value, person.id] : value.filter(item => item !== person.id)); setAcknowledged(false); }} className="mt-0.5 h-3.5 w-3.5 accent-primary" /><span className="min-w-0 text-[11px]"><span className="block font-medium">{person.name}</span><span className="block break-all text-[10px] text-muted-foreground">{person.email}</span></span></label>)}</div>}
        <div className="mt-5 flex items-start gap-2 rounded-lg border border-border p-3 text-[10px] leading-5 text-muted-foreground"><FileText aria-hidden="true" className="mt-1 h-3 w-3 shrink-0" /><span>Review content and recipients. Approval is a decision, not confirmation of delivery.</span></div>
      </aside>
    </div>
    <footer className="border-t border-border p-5 sm:px-6 sm:py-4">
      {error && <p role="alert" className="mb-3 text-xs text-destructive">{error}</p>}
      {status === "approved" || status === "rejected" ? <div className="flex items-center justify-between gap-3"><p className="flex items-center gap-2 text-xs">{status === "approved" ? <Check aria-hidden="true" className="h-4 w-4 text-primary" /> : <X aria-hidden="true" className="h-4 w-4" />} {status === "approved" ? "Approval recorded. Delivery has not been performed here." : "Proposal rejected. No action was taken."}</p><button type="button" onClick={reset} aria-label="Review proposal again" className={`rounded-lg p-2 hover:bg-muted ${focus}`}><RotateCcw aria-hidden="true" className="h-4 w-4" /></button></div> : <div className="flex flex-wrap items-center justify-between gap-4"><label htmlFor={`${id}-reviewed`} className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground"><input id={`${id}-reviewed`} type="checkbox" checked={acknowledged} disabled={locked || editing || !selected.length} onChange={event => setAcknowledged(event.target.checked)} className="h-4 w-4 accent-primary" /> I reviewed the content and recipients</label><div className="flex items-center gap-2"><button type="button" disabled={locked || editing} onClick={() => rejectDialog.current?.showModal()} className={`rounded-lg border border-border px-3 py-2 text-xs hover:bg-muted disabled:opacity-40 ${focus}`}>Reject</button><button type="button" disabled={locked || editing || !acknowledged || !selected.length} onClick={() => void decide("approved")} className={`flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-40 ${focus}`}>{status === "submitting" ? <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" /> : <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />}Approve action</button></div></div>}
    </footer>
    <dialog ref={rejectDialog} aria-labelledby={`${id}-reject-title`} onCancel={event => { if (status === "submitting") event.preventDefault(); }} className="m-auto w-[calc(100%_-_2rem)] max-w-md rounded-2xl border border-border bg-popover p-5 text-popover-foreground shadow-xl backdrop:bg-background/80">
      <div className="flex items-center justify-between"><h3 id={`${id}-reject-title`} className="text-base font-semibold">Reject this proposal</h3><button type="button" disabled={status === "submitting"} aria-label="Close rejection dialog" onClick={() => rejectDialog.current?.close()} className={`rounded-lg p-2 hover:bg-muted ${focus}`}><X aria-hidden="true" className="h-4 w-4" /></button></div><p className="mt-2 text-xs leading-5 text-muted-foreground">No action will be taken. An optional reason helps the next revision.</p><label htmlFor={`${id}-reason`} className="mb-2 mt-4 block text-xs font-medium">Reason <span className="text-muted-foreground">(optional)</span></label><textarea id={`${id}-reason`} value={reason} onChange={event => setReason(event.target.value)} rows={3} maxLength={500} className={`w-full rounded-lg border border-input bg-background p-3 text-sm ${focus}`} />{error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}<div className="mt-4 flex justify-end gap-2"><button type="button" disabled={status === "submitting"} onClick={() => rejectDialog.current?.close()} className={`rounded-lg px-3 py-2 text-xs hover:bg-muted ${focus}`}>Keep reviewing</button><button type="button" disabled={status === "submitting"} onClick={() => void decide("rejected")} className={`rounded-lg bg-primary px-3 py-2 text-xs text-primary-foreground disabled:opacity-40 ${focus}`}>{status === "submitting" ? "Saving…" : "Confirm rejection"}</button></div>
    </dialog>
  </section>;
}
