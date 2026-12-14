"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { Clock3, MessageSquareText, Search } from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type IncidentSeverity = "sev1" | "sev2" | "sev3" | "sev4";
export type IncidentStatus = "investigating" | "identified" | "monitoring" | "resolved";
export type IncidentUpdateKind = "note" | "status" | "mitigation" | "assignment";

export type IncidentUpdate = {
  id: string;
  author: string;
  /** Time label, e.g. "27m ago" or "Just now". */
  time: string;
  text: string;
  kind: IncidentUpdateKind;
};

export type Incident = {
  id: string;
  title: string;
  summary: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  service: string;
  /** Teammate id of the owner, or null when unassigned. */
  ownerId: string | null;
  /** Start time label, e.g. "32m ago". */
  startedAt: string;
  updates: IncidentUpdate[];
};

export type Teammate = { id: string; name: string; role: string };

export type IncidentConsoleProps = React.ComponentProps<"div"> & {
  /** Incidents in the queue, most important first. */
  incidents: Incident[];
  /** People who can own an incident. */
  teammates: Teammate[];
  /** Heading. @default "Incident console" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Incident selected on first render. Defaults to the first item. */
  defaultIncidentId?: string;
  /** Name attached to status and owner changes. @default "You" */
  actorName?: string;
};

const STATUS_ORDER: IncidentStatus[] = ["investigating", "identified", "monitoring", "resolved"];

const SEVERITY: Record<IncidentSeverity, { label: string; dot: string }> = {
  sev1: { label: "SEV 1", dot: "bg-destructive" },
  sev2: { label: "SEV 2", dot: "bg-chart-4" },
  sev3: { label: "SEV 3", dot: "bg-chart-1" },
  sev4: { label: "SEV 4", dot: "bg-muted-foreground" },
};

const STATUS: Record<IncidentStatus, { label: string; text: string; dot: string }> = {
  investigating: { label: "Investigating", text: "text-destructive", dot: "bg-destructive" },
  identified: { label: "Identified", text: "text-chart-4", dot: "bg-chart-4" },
  monitoring: { label: "Monitoring", text: "text-chart-1", dot: "bg-chart-1" },
  resolved: { label: "Resolved", text: "text-primary", dot: "bg-primary" },
};

const UPDATE_DOT: Record<IncidentUpdateKind, string> = {
  note: "bg-muted-foreground",
  status: "bg-chart-1",
  mitigation: "bg-primary",
  assignment: "bg-chart-2",
};

/**
 * An incident console. A searchable queue sits above a single focused incident
 * where the lifecycle status and owner can be changed and the full update
 * timeline is shown. Incidents and teammates come from props.
 *
 * @requires react, lucide-react
 */
export function IncidentConsole({
  incidents: initialIncidents,
  teammates,
  title = "Incident console",
  description,
  defaultIncidentId,
  actorName = "You",
  className,
  ...props
}: IncidentConsoleProps) {
  const [incidents, setIncidents] = React.useState<Incident[]>(initialIncidents);
  const [selectedId, setSelectedId] = React.useState<string | null>(
    defaultIncidentId ?? initialIncidents[0]?.id ?? null,
  );
  const [query, setQuery] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");
  const statusRefs = React.useRef(new Map<IncidentStatus, HTMLButtonElement>());
  const ownerSelectId = React.useId();
  const statusLabelId = React.useId();

  const active = incidents.filter((incident) => incident.status !== "resolved");
  const resolvedCount = incidents.length - active.length;
  const critical = active.filter((incident) => incident.severity === "sev1").length;

  const needle = query.trim().toLowerCase();
  const visible = incidents.filter(
    (incident) =>
      !needle ||
      `${incident.title} ${incident.summary} ${incident.service}`.toLowerCase().includes(needle),
  );

  const selected = incidents.find((incident) => incident.id === selectedId) ?? incidents[0] ?? null;
  const owner = teammates.find((person) => person.id === selected?.ownerId) ?? null;

  const patch = (id: string, update: (incident: Incident) => Incident) => {
    setIncidents((current) => current.map((incident) => (incident.id === id ? update(incident) : incident)));
  };

  const pushUpdate = (incident: Incident, kind: IncidentUpdateKind, text: string): Incident => ({
    ...incident,
    updates: [
      ...incident.updates,
      {
        id: `update-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        author: actorName,
        time: "Just now",
        text,
        kind,
      },
    ],
  });

  const changeStatus = (status: IncidentStatus) => {
    if (!selected || selected.status === status) return;
    patch(selected.id, (incident) => ({
      ...pushUpdate(
        incident,
        status === "resolved" ? "mitigation" : "status",
        `Status changed to ${STATUS[status].label.toLowerCase()}.`,
      ),
      status,
    }));
    setAnnouncement(`Status changed to ${STATUS[status].label}.`);
  };

  const assign = (ownerId: string) => {
    if (!selected) return;
    const person = teammates.find((entry) => entry.id === ownerId);
    patch(selected.id, (incident) => ({
      ...pushUpdate(incident, "assignment", person ? `Ownership assigned to ${person.name}.` : "Ownership cleared."),
      ownerId: ownerId || null,
    }));
    setAnnouncement(person ? `Ownership assigned to ${person.name}.` : "Ownership cleared.");
  };

  const onStatusKey = (event: React.KeyboardEvent, current: IncidentStatus) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const index = STATUS_ORDER.indexOf(current);
    let next = index;
    if (event.key === "Home") next = 0;
    else if (event.key === "End") next = STATUS_ORDER.length - 1;
    else if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % STATUS_ORDER.length;
    else next = (index - 1 + STATUS_ORDER.length) % STATUS_ORDER.length;
    const target = STATUS_ORDER[next];
    if (!target) return;
    changeStatus(target);
    statusRefs.current.get(target)?.focus();
  };

  return (
    <div
      data-slot="incident-console"
      data-active={active.length}
      data-critical={critical}
      data-resolved={resolvedCount}
      data-selected-status={selected?.status ?? ""}
      className={cn(
        "flex w-full max-w-3xl flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="min-w-0">
        <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
        {description ? (
          <p className="mt-1 max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
        ) : null}
        <p className="mt-1 text-xs text-muted-foreground">
          {active.length} active · {critical} critical · {resolvedCount} resolved
        </p>
      </header>

      <label className="relative block">
        <span className="sr-only">Search incidents</span>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search incidents"
          className="w-full rounded-lg border bg-background py-2 pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </label>

      <section aria-label="Incident queue" className="min-w-0">
        <h3 className="text-sm font-semibold">Queue</h3>
        {visible.length > 0 ? (
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {visible.map((incident) => {
              const severity = SEVERITY[incident.severity];
              const status = STATUS[incident.status];
              const isSelected = selected?.id === incident.id;
              return (
                <li key={incident.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(incident.id)}
                    aria-current={isSelected ? "true" : undefined}
                    className={cn(
                      "flex w-full flex-col gap-1 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary/40 bg-primary/5"
                        : "border-border bg-background hover:bg-muted/40",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={cn("size-2 shrink-0 rounded-full", severity.dot)}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1 break-words text-sm font-medium">
                        {incident.title}
                      </span>
                      <span className="shrink-0 text-xs font-medium text-muted-foreground">
                        {severity.label}
                      </span>
                    </span>
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pl-4 text-xs text-muted-foreground">
                      <span className="truncate">{incident.service}</span>
                      <span aria-hidden="true">·</span>
                      <span className={cn("font-medium", status.text)}>{status.label}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground">
            No incident matches this search.
          </p>
        )}
      </section>

      <section aria-label="Incident detail" className="min-w-0 overflow-hidden rounded-xl border bg-background">
        {selected ? (
          <>
            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span
                    className={cn("size-2 rounded-full", SEVERITY[selected.severity].dot)}
                    aria-hidden="true"
                  />
                  {SEVERITY[selected.severity].label}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 font-medium",
                    STATUS[selected.status].text,
                  )}
                >
                  <span
                    className={cn("size-1.5 rounded-full", STATUS[selected.status].dot)}
                    aria-hidden="true"
                  />
                  {STATUS[selected.status].label}
                </span>
                <span className="ml-auto inline-flex items-center gap-1 text-muted-foreground">
                  <Clock3 className="size-3.5" aria-hidden="true" />
                  {selected.startedAt}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-semibold tracking-[-0.01em]">{selected.title}</h3>
              <p className="mt-1 text-sm leading-5 text-muted-foreground">{selected.summary}</p>
              <p className="mt-2 text-xs text-muted-foreground">{selected.service}</p>
            </div>

            <div className="border-t p-4 sm:p-5">
              <p className="text-sm font-medium" id={statusLabelId}>
                Status
              </p>
              <div
                role="radiogroup"
                aria-labelledby={statusLabelId}
                className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
              >
                {STATUS_ORDER.map((status) => {
                  const isActive = selected.status === status;
                  return (
                    <button
                      key={status}
                      ref={(node) => {
                        if (node) statusRefs.current.set(status, node);
                        else statusRefs.current.delete(status);
                      }}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => changeStatus(status)}
                      onKeyDown={(event) => onStatusKey(event, status)}
                      className={cn(
                        "rounded-lg border px-2 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                      )}
                    >
                      {STATUS[status].label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                <label htmlFor={ownerSelectId} className="text-sm font-medium">
                  Owner
                </label>
                <select
                  id={ownerSelectId}
                  value={selected.ownerId ?? ""}
                  onChange={(event) => assign(event.target.value)}
                  className="rounded-lg border bg-background px-2.5 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Unassigned</option>
                  {teammates.map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.name}
                    </option>
                  ))}
                </select>
                {owner ? <span className="text-xs text-muted-foreground">{owner.role}</span> : null}
              </div>
            </div>

            <div className="border-t p-4 sm:p-5">
              <h4 className="inline-flex items-center gap-1.5 text-sm font-semibold">
                <MessageSquareText className="size-4 text-muted-foreground" aria-hidden="true" />
                Timeline
              </h4>
              <ol className="mt-3 flex flex-col gap-3">
                {selected.updates.map((update) => (
                  <li key={update.id} className="flex gap-2.5">
                    <span
                      className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", UPDATE_DOT[update.kind])}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-baseline gap-x-1.5 text-sm">
                        <span className="font-medium">{update.author}</span>
                        <span className="text-xs text-muted-foreground">{update.time}</span>
                      </p>
                      <p className="mt-0.5 text-sm leading-5 text-muted-foreground">{update.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </>
        ) : (
          <div className="grid h-56 place-items-center p-4 text-center text-sm text-muted-foreground">
            Select an incident to inspect it.
          </div>
        )}
      </section>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default IncidentConsole;
