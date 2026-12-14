"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, Clock, Download, Package, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";

export interface MatrixProject { id: string; name: string; code: string; }
export interface MatrixResource { id: string; name: string; role: string; capacity: number; allocations: number[][]; }
export interface ResourceMatrixProps {
  title?: string;
  projects?: MatrixProject[];
  initialResources?: MatrixResource[];
  className?: string;
  onResourcesChange?: (resources: MatrixResource[]) => void;
}

const defaultProjects: MatrixProject[] = [
  { id: "atlas", name: "Atlas", code: "Brand system" },
  { id: "orbit", name: "Orbit", code: "Commerce" },
  { id: "pulse", name: "Pulse", code: "Analytics" },
];
const defaultResources: MatrixResource[] = [
  { id: "maya", name: "Maya Laurent", role: "Design", capacity: 40, allocations: [[24, 12, 8], [20, 12, 8], [16, 12, 4]] },
  { id: "eli", name: "Eli Nakamura", role: "Engineering", capacity: 40, allocations: [[8, 24, 4], [4, 28, 8], [0, 24, 12]] },
  { id: "sara", name: "Sara Bennett", role: "Strategy", capacity: 32, allocations: [[16, 8, 4], [12, 12, 4], [8, 8, 8]] },
  { id: "omar", name: "Omar Khalid", role: "Engineering", capacity: 40, allocations: [[0, 16, 16], [8, 16, 20], [8, 16, 16]] },
  { id: "nina", name: "Nina Reyes", role: "Design", capacity: 32, allocations: [[8, 4, 8], [8, 8, 8], [12, 12, 8]] },
  { id: "jules", name: "Jules Martin", role: "Strategy", capacity: 40, allocations: [[12, 16, 12], [8, 16, 8], [8, 12, 12]] },
  { id: "theo", name: "Theo Park", role: "Engineering", capacity: 40, allocations: [[8, 16, 24], [8, 16, 16], [4, 12, 16]] },
];
const weeks = ["Oct 12–16", "Oct 19–23", "Oct 26–30"];
const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const hoursFor = (resource: MatrixResource, week: number, count: number) => Array.from({ length: count }, (_, index) => resource.allocations[week]?.[index] ?? 0);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const fitHours = (values: number[], capacity: number) => {
  const total = sum(values);
  if (total <= capacity) return values;
  const scaled = values.map(value => value * capacity / total);
  const result = scaled.map(Math.floor);
  const priority = scaled.map((value, index) => ({ index, fraction: value - Math.floor(value) })).sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  let remaining = capacity - sum(result);
  for (const item of priority) { if (!remaining) break; result[item.index] += 1; remaining -= 1; }
  return result;
};

export default function ResourceMatrix({ title = "Make room for great work.", projects = defaultProjects, initialResources = defaultResources, className = "", onResourcesChange }: ResourceMatrixProps = {}) {
  const [resources, setResources] = React.useState(() => initialResources.map(resource => ({ ...resource, allocations: resource.allocations.map(values => [...values]) })));
  const [week, setWeek] = React.useState(0);
  const [query, setQuery] = React.useState("");
  const [role, setRole] = React.useState("All");
  const [availability, setAvailability] = React.useState("All");
  const [unit, setUnit] = React.useState<"hours" | "percent">("hours");
  const [sort, setSort] = React.useState<"name" | "load">("name");
  const [descending, setDescending] = React.useState(false);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [history, setHistory] = React.useState<MatrixResource[][]>([]);
  const [notice, setNotice] = React.useState("");
  const [editing, setEditing] = React.useState<{ id: string; project: number } | null>(null);
  const [draftHours, setDraftHours] = React.useState("");
  const dialog = React.useRef<HTMLDialogElement>(null);
  const pageCheckbox = React.useRef<HTMLInputElement>(null);
  const editInput = React.useRef<HTMLInputElement>(null);
  const searchId = React.useId();
  const hoursId = React.useId();
  const dialogTitle = React.useId();
  const totalFor = (resource: MatrixResource) => sum(hoursFor(resource, week, projects.length));
  const loadFor = (resource: MatrixResource) => resource.capacity ? Math.round(totalFor(resource) / resource.capacity * 100) : 0;
  const roles = Array.from(new Set(resources.map(resource => resource.role))).sort();
  const filtered = resources.filter(resource => `${resource.name} ${resource.role}`.toLowerCase().includes(query.trim().toLowerCase()) && (role === "All" || resource.role === role) && (availability === "All" || (availability === "Available" ? totalFor(resource) < resource.capacity : totalFor(resource) > resource.capacity))).sort((a, b) => {
    const difference = sort === "name" ? a.name.localeCompare(b.name) : loadFor(a) - loadFor(b);
    return (descending ? -difference : difference) || a.name.localeCompare(b.name);
  });
  const capacity = sum(resources.map(resource => resource.capacity));
  const planned = sum(resources.map(totalFor));
  const available = sum(resources.map(resource => Math.max(0, resource.capacity - totalFor(resource))));
  const overbooked = resources.filter(resource => totalFor(resource) > resource.capacity);
  const allSelected = filtered.length > 0 && filtered.every(resource => selected.includes(resource.id));
  const anySelected = filtered.some(resource => selected.includes(resource.id));
  const activeResource = resources.find(resource => resource.id === editing?.id);
  const numericHours = Number(draftHours);
  const validHours = draftHours.trim() !== "" && Number.isInteger(numericHours) && numericHours >= 0 && numericHours <= 60;
  const projected = activeResource && editing ? totalFor(activeResource) - (hoursFor(activeResource, week, projects.length)[editing.project] ?? 0) + (validHours ? numericHours : 0) : 0;

  React.useEffect(() => { if (pageCheckbox.current) pageCheckbox.current.indeterminate = anySelected && !allSelected; }, [anySelected, allSelected]);
  React.useEffect(() => {
    if (editing && dialog.current && !dialog.current.open) { dialog.current.showModal(); editInput.current?.focus(); editInput.current?.select(); }
  }, [editing]);

  function change(next: MatrixResource[], message: string) {
    setHistory(value => [...value.slice(-19), resources]);
    setResources(next);
    setNotice(message);
    onResourcesChange?.(next);
  }
  function undo() {
    const previous = history[history.length - 1];
    if (!previous) return;
    setResources(previous); setHistory(value => value.slice(0, -1)); setNotice("Last allocation change undone."); onResourcesChange?.(previous);
  }
  function resetSelection() { setSelected([]); }
  function setWeekView(next: number) { setWeek(next); resetSelection(); setNotice(""); }
  function openEditor(resource: MatrixResource, project: number) { setDraftHours(String(hoursFor(resource, week, projects.length)[project] ?? 0)); setEditing({ id: resource.id, project }); }
  function closeEditor() { dialog.current?.close(); setEditing(null); }
  function saveAllocation(event: React.FormEvent) {
    event.preventDefault();
    if (!validHours || !editing || !activeResource) return;
    const previous = hoursFor(activeResource, week, projects.length)[editing.project] ?? 0;
    if (previous !== numericHours) {
      change(resources.map(resource => {
        if (resource.id !== editing.id) return resource;
        const allocations = resource.allocations.map(values => [...values]);
        while (allocations.length < weeks.length) allocations.push(Array(projects.length).fill(0));
        const values = hoursFor(resource, week, projects.length); values[editing.project] = numericHours; allocations[week] = values;
        return { ...resource, allocations };
      }), `${activeResource.name}: ${projects[editing.project]?.name ?? "project"} updated to ${numericHours}h.`);
    }
    closeEditor();
  }
  function bulkFit() {
    const affected = resources.filter(resource => selected.includes(resource.id) && totalFor(resource) > resource.capacity);
    if (!affected.length) { setNotice("Selected plans already fit within capacity."); return; }
    change(resources.map(resource => {
      if (!affected.some(item => item.id === resource.id)) return resource;
      const allocations = resource.allocations.map(values => [...values]);
      allocations[week] = fitHours(hoursFor(resource, week, projects.length), resource.capacity);
      return { ...resource, allocations };
    }), `${affected.length} ${affected.length === 1 ? "plan" : "plans"} fitted to capacity. Project proportions preserved.`);
    resetSelection();
  }
  function exportCsv() {
    const rows = selected.length ? filtered.filter(resource => selected.includes(resource.id)) : filtered;
    const escape = (value: string | number) => { const text = String(value); return `"${(/^[\s]*[=+@-]/.test(text) ? "'" : "") + text.replace(/"/g, '""')}"`; };
    const csv = [["Resource", "Role", "Week", ...projects.map(project => `${project.name} (hours)`), "Capacity (hours)", "Load (%)"], ...rows.map(resource => [resource.name, resource.role, weeks[week], ...hoursFor(resource, week, projects.length), resource.capacity, loadFor(resource)])].map(row => row.map(escape).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a"); link.href = url; link.download = "resource-matrix.csv"; document.body.appendChild(link); link.click(); link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice(`Exported ${rows.length} resources for ${weeks[week]}.`);
  }
  function sortBy(key: "name" | "load") { if (sort === key) setDescending(value => !value); else { setSort(key); setDescending(key === "load"); } }
  function SortIcon({ column }: { column: "name" | "load" }) { const Icon = descending ? ArrowDown : ArrowUp; return sort === column ? <Icon className="size-3" aria-hidden="true" /> : null; }

  return <section aria-label="Resource Matrix workspace" className={`mx-auto w-full max-w-4xl text-foreground ${className}`}>
    <header className="mb-5 flex items-center justify-between gap-3"><div><p className="mb-3 flex items-center gap-2 text-xs uppercase tracking-[.17em] text-muted-foreground"><Package className="size-3.5" aria-hidden="true" />Resource Matrix <span className="text-border">/</span> Studio capacity</p><h2 className="text-3xl font-medium leading-tight tracking-[-.045em] sm:text-4xl">{title}</h2></div><button type="button" aria-label="Export resource allocations CSV" onClick={exportCsv} disabled={!filtered.length} className={`flex shrink-0 items-center gap-2 rounded-lg border border-border bg-card p-2 text-xs hover:bg-muted disabled:opacity-40 sm:px-3 ${focus}`}><Download className="size-3.5" aria-hidden="true" /><span className="hidden sm:inline">Export CSV</span></button></header>
    <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {[{ label: "Planned hours", value: `${planned}h`, note: `of ${capacity}h capacity` }, { label: "Utilization", value: `${capacity ? Math.round(planned / capacity * 100) : 0}%`, note: "across the studio" }, { label: "Room to book", value: `${available}h`, note: "available across people" }, { label: "Overbooked", value: String(overbooked.length).padStart(2, "0"), note: overbooked.length ? "plans need a lighter load" : "all plans within capacity" }].map((metric, index) => <div key={metric.label} className="rounded-xl border border-border bg-card p-3 sm:p-4"><p className="mb-2 flex items-center justify-between gap-1 text-[10px] text-muted-foreground">{metric.label}{index === 3 ? <span aria-hidden="true" className={`size-1.5 rounded-full ${overbooked.length ? "bg-destructive" : "bg-primary"}`} /> : <Clock className="size-3 opacity-50" aria-hidden="true" />}</p><p className={`text-2xl font-medium leading-none tracking-tight tabular-nums ${index === 3 && overbooked.length ? "text-destructive" : ""}`}>{metric.value}</p><p className="mt-2 hidden truncate text-[9px] text-muted-foreground sm:block">{metric.note}</p></div>)}
    </div>
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex h-14 items-center justify-between gap-2 border-b border-border px-3 sm:px-4"><div className="flex items-center gap-2"><button type="button" aria-label="Previous week" disabled={week === 0} onClick={() => setWeekView(week - 1)} className={`grid size-7 place-items-center rounded-md border border-border hover:bg-muted disabled:opacity-30 ${focus}`}><ChevronLeft className="size-3" aria-hidden="true" /></button><p className="min-w-[82px] text-center text-xs font-medium tabular-nums">{weeks[week]}</p><button type="button" aria-label="Next week" disabled={week === weeks.length - 1} onClick={() => setWeekView(week + 1)} className={`grid size-7 place-items-center rounded-md border border-border hover:bg-muted disabled:opacity-30 ${focus}`}><ChevronRight className="size-3" aria-hidden="true" /></button></div><div aria-label="Allocation display" className="flex rounded-lg border border-border p-0.5">{(["hours", "percent"] as const).map(value => <button key={value} type="button" aria-label={`Show ${value === "hours" ? "hours" : "percentages"}`} aria-pressed={unit === value} onClick={() => setUnit(value)} className={`rounded-md px-2 py-1 text-[10px] ${unit === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"} ${focus}`}>{value === "hours" ? "Hours" : "%"}</button>)}</div></div>
      <div className="flex h-[58px] items-center justify-between gap-2 border-b border-border px-3 sm:px-4">{selected.length ? <><div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto whitespace-nowrap"><span className="text-xs font-medium">{selected.length} selected</span><button type="button" onClick={bulkFit} className={`flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-2.5 py-2 text-[10px] text-primary-foreground hover:opacity-90 ${focus}`}><SlidersHorizontal className="size-3" aria-hidden="true" />Fit to capacity</button><span className="hidden text-[9px] text-muted-foreground sm:inline">Adjust overloaded plans proportionally</span></div><button type="button" aria-label="Clear resource selection" onClick={resetSelection} className={`grid size-7 shrink-0 place-items-center rounded-md hover:bg-muted ${focus}`}><X className="size-3" aria-hidden="true" /></button></> : <><div className="relative min-w-0 flex-1 sm:max-w-[250px]"><label htmlFor={searchId} className="sr-only">Search resources</label><Search className="pointer-events-none absolute left-2.5 top-2.5 size-3 text-muted-foreground" aria-hidden="true" /><input id={searchId} type="search" placeholder="Find a person or discipline…" value={query} onChange={event => { setQuery(event.target.value); resetSelection(); }} className={`h-8 w-full rounded-lg border border-input bg-background pl-7 pr-2 text-xs ${focus}`} /></div><select aria-label="Filter discipline" value={role} onChange={event => { setRole(event.target.value); resetSelection(); }} className={`h-8 max-w-[110px] rounded-lg border border-input bg-background px-2 text-[10px] ${focus}`}><option value="All">All disciplines</option>{roles.map(value => <option key={value}>{value}</option>)}</select></>}</div>
      <div aria-label="Availability filters" className="flex h-11 items-center gap-1 overflow-x-auto border-b border-border px-3 sm:px-4">{["All", "Available", "Overbooked"].map(value => <button key={value} type="button" aria-label={`Filter ${value.toLowerCase()} resources`} aria-pressed={availability === value} onClick={() => { setAvailability(value); resetSelection(); }} className={`flex shrink-0 items-center gap-2 rounded-md px-2 py-1.5 text-[10px] ${availability === value ? "bg-muted font-medium" : "text-muted-foreground hover:bg-muted/50"} ${focus}`}>{value === "All" ? "Everyone" : value}<span className={`rounded px-1 text-[8px] tabular-nums ${value === "Overbooked" && overbooked.length ? "bg-destructive/10 text-destructive" : "bg-background text-muted-foreground"}`}>{value === "All" ? resources.length : value === "Available" ? resources.filter(resource => totalFor(resource) < resource.capacity).length : overbooked.length}</span></button>)}<span className="ml-auto hidden shrink-0 text-[9px] text-muted-foreground sm:inline">Select a cell to adjust hours</span></div>
      <div role="region" aria-label="Scrollable resource allocations" tabIndex={0} className={`h-[280px] overflow-auto [scrollbar-gutter:stable] sm:h-[340px] ${focus}`}>
        <table className="w-full min-w-[780px] border-collapse text-left"><caption className="sr-only">Weekly resource allocations by project, capacity, and utilization</caption><thead className="sticky top-0 z-20 bg-muted"><tr><th scope="col" className="sticky left-0 z-30 w-10 bg-muted px-3 py-3"><input ref={pageCheckbox} type="checkbox" aria-label="Select visible resources" checked={allSelected} disabled={!filtered.length} onChange={event => setSelected(event.target.checked ? filtered.map(resource => resource.id) : [])} className={`size-3.5 accent-primary ${focus}`} /></th><th scope="col" aria-sort={sort === "name" ? descending ? "descending" : "ascending" : undefined} className="sticky left-10 z-30 min-w-[172px] bg-muted px-2 py-3 text-[10px] font-normal"><button type="button" aria-label="Sort by resource name" onClick={() => sortBy("name")} className={`flex items-center gap-1 text-muted-foreground ${focus}`}>Resource<SortIcon column="name" /></button></th>{projects.map(project => <th key={project.id} scope="col" className="min-w-[110px] px-3 py-2 font-normal"><p className="text-[11px] font-medium">{project.name}</p><p className="mt-0.5 text-[8px] text-muted-foreground">{project.code}</p></th>)}<th scope="col" className="px-3 text-right text-[10px] font-normal text-muted-foreground">Capacity</th><th scope="col" aria-sort={sort === "load" ? descending ? "descending" : "ascending" : undefined} className="min-w-[116px] px-3 text-right text-[10px] font-normal"><button type="button" aria-label="Sort by utilization" onClick={() => sortBy("load")} className={`ml-auto flex items-center gap-1 text-muted-foreground ${focus}`}>Utilization<SortIcon column="load" /></button></th></tr></thead><tbody className="divide-y divide-border">{filtered.map(resource => { const load = loadFor(resource); const total = totalFor(resource); const overloaded = total > resource.capacity; return <tr key={resource.id} className={`group ${selected.includes(resource.id) ? "bg-primary/5" : "hover:bg-muted/30"}`}><td className={`sticky left-0 z-10 w-10 bg-card px-3 py-3 ${selected.includes(resource.id) ? "bg-muted" : "group-hover:bg-muted"}`}><input type="checkbox" aria-label={`Select ${resource.name}`} checked={selected.includes(resource.id)} onChange={event => setSelected(value => event.target.checked ? [...value, resource.id] : value.filter(id => id !== resource.id))} className={`size-3.5 accent-primary ${focus}`} /></td><th scope="row" className={`sticky left-10 z-10 bg-card px-2 py-3 font-normal ${selected.includes(resource.id) ? "bg-muted" : "group-hover:bg-muted"}`}><button type="button" aria-label={`View ${resource.name} allocation details`} onClick={() => { if (projects.length) openEditor(resource, 0); }} className={`flex items-center gap-2 text-left ${focus}`}><span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg border border-border bg-muted text-[8px] font-medium text-muted-foreground">{resource.name.split(" ").map(part => part[0]).slice(0, 2).join("")}</span><span><span className="block whitespace-nowrap text-[11px] font-medium">{resource.name}</span><span className="mt-0.5 block text-[8px] text-muted-foreground">{resource.role}</span></span></button></th>{projects.map((project, index) => { const value = hoursFor(resource, week, projects.length)[index] ?? 0; const percent = resource.capacity ? Math.round(value / resource.capacity * 100) : 0; return <td key={project.id} className="px-2 py-2"><button type="button" aria-label={`Edit ${resource.name}, ${project.name}, ${value} hours`} onClick={() => openEditor(resource, index)} className={`w-full rounded-lg border px-2 py-2 text-left transition-colors motion-reduce:transition-none hover:border-primary/40 ${value ? value >= 20 ? "border-primary/20 bg-primary/10" : "border-border bg-primary/5" : "border-dashed border-border bg-background"} ${focus}`}><span className={`block text-[11px] font-medium tabular-nums ${value ? "text-foreground" : "text-muted-foreground"}`}>{value ? unit === "hours" ? `${value}h` : `${percent}%` : "—"}</span><span aria-hidden="true" className="mt-1.5 block h-0.5 overflow-hidden rounded-full bg-primary/10"><span className="block h-full rounded-full bg-primary/60" style={{ width: `${Math.min(100, percent)}%` }} /></span></button></td>; })}<td className="whitespace-nowrap px-3 text-right text-[11px] tabular-nums"><span className="text-foreground">{total}</span><span className="text-muted-foreground"> / {resource.capacity}h</span></td><td className="px-3"><div className="flex items-center justify-between gap-2"><span className={`text-[10px] font-medium tabular-nums ${overloaded ? "text-destructive" : "text-foreground"}`}>{load}%</span><span className={`text-[8px] ${overloaded ? "text-destructive" : "text-muted-foreground"}`}>{overloaded ? `+${total - resource.capacity}h` : total === resource.capacity ? "Full" : `${resource.capacity - total}h free`}</span></div><div aria-hidden="true" className="mt-2 h-1 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full ${overloaded ? "bg-destructive" : "bg-primary"}`} style={{ width: `${Math.min(100, load)}%` }} /></div></td></tr>; })}{!filtered.length && <tr><td colSpan={projects.length + 4} className="h-56 text-center"><Search className="mx-auto mb-3 size-5 text-muted-foreground" aria-hidden="true" /><p className="text-sm font-medium">No resources found</p><p className="mt-1 text-xs text-muted-foreground">Try another name or discipline.</p><button type="button" onClick={() => { setQuery(""); setRole("All"); setAvailability("All"); resetSelection(); }} className={`mt-3 rounded-lg border border-border px-3 py-2 text-xs ${focus}`}>Clear filters</button></td></tr>}</tbody><tfoot className="sticky bottom-0 z-20 border-t border-border bg-muted"><tr><th colSpan={2} scope="row" className="sticky left-0 z-30 bg-muted px-3 py-3 text-[9px] font-medium">Visible total · {filtered.length} people</th>{projects.map((project, index) => <td key={project.id} className="px-4 text-[10px] font-medium tabular-nums">{sum(filtered.map(resource => hoursFor(resource, week, projects.length)[index] ?? 0))}h</td>)}<td className="px-3 text-right text-[10px] font-medium tabular-nums">{sum(filtered.map(totalFor))} / {sum(filtered.map(resource => resource.capacity))}h</td><td className="px-3 text-right text-[9px] text-muted-foreground">{weeks[week]}</td></tr></tfoot></table>
      </div>
      <footer className="flex h-10 items-center justify-between gap-2 border-t border-border px-3 text-[9px] text-muted-foreground sm:px-4"><div className="flex items-center gap-3"><span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-1.5 rounded-full bg-primary" />Planned</span><span className="flex items-center gap-1.5"><span aria-hidden="true" className="size-1.5 rounded-full bg-destructive" />Over capacity</span></div><span className="tabular-nums">{filtered.length} of {resources.length} people</span></footer>
    </div>
    <div className="mt-3 flex h-8 items-center justify-between gap-3"><p role="status" aria-live="polite" className="line-clamp-2 min-w-0 text-[9px] text-muted-foreground">{notice || "Capacity is weekly. Project hours stay independent across weeks."}</p><button type="button" onClick={undo} disabled={!history.length} className={`flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1 text-[9px] hover:bg-muted disabled:opacity-30 ${focus}`}><RotateCcw className="size-3" aria-hidden="true" />Undo</button></div>
    <dialog ref={dialog} aria-labelledby={dialogTitle} onCancel={event => { event.preventDefault(); closeEditor(); }} onClose={() => setEditing(null)} className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-md overflow-y-auto rounded-2xl border border-border bg-popover p-0 text-popover-foreground shadow-2xl backdrop:bg-foreground/40">
      {activeResource && editing && <form onSubmit={saveAllocation}><div className="flex items-center justify-between border-b border-border p-5"><div><p className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">Allocation editor / {weeks[week]}</p><h3 id={dialogTitle} className="text-lg font-medium tracking-tight">{activeResource.name}</h3><p className="mt-1 text-xs text-muted-foreground">{activeResource.role} · {activeResource.capacity}h weekly capacity</p></div><button type="button" aria-label="Close allocation editor" onClick={closeEditor} className={`grid size-8 place-items-center rounded-lg hover:bg-muted ${focus}`}><X className="size-4" aria-hidden="true" /></button></div><div className="space-y-5 p-5"><div className="flex flex-wrap gap-2">{projects.map((project, index) => <button key={project.id} type="button" aria-label={`Edit allocation for ${project.name}`} aria-pressed={editing.project === index} onClick={() => { setEditing({ id: activeResource.id, project: index }); setDraftHours(String(hoursFor(activeResource, week, projects.length)[index] ?? 0)); }} className={`rounded-lg border px-3 py-2 text-xs ${editing.project === index ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"} ${focus}`}>{project.name}<span className="ml-2 opacity-60">{hoursFor(activeResource, week, projects.length)[index] ?? 0}h</span></button>)}</div><div><label htmlFor={hoursId} className="mb-2 block text-xs font-medium">Hours for {projects[editing.project]?.name}</label><div className="flex items-center gap-2"><input ref={editInput} id={hoursId} type="number" min="0" max="60" step="1" value={draftHours} aria-invalid={!validHours} aria-describedby={`${hoursId}-hint`} onChange={event => setDraftHours(event.target.value)} className={`h-12 min-w-0 flex-1 rounded-xl border border-input bg-background px-4 text-xl tabular-nums ${focus}`} /><span className="text-xs text-muted-foreground">hours / week</span></div><p id={`${hoursId}-hint`} className={`mt-2 text-[10px] ${validHours ? "text-muted-foreground" : "text-destructive"}`}>{validHours ? "Use whole hours. Set 0 to remove this allocation." : "Enter a whole number from 0 to 60."}</p><div className="mt-3 flex gap-2">{[0, 8, 16, 24].map(value => <button key={value} type="button" onClick={() => setDraftHours(String(value))} className={`rounded-md border border-border bg-background px-3 py-1.5 text-[10px] hover:bg-muted ${focus}`}>{value === 0 ? "Clear" : `${value}h`}</button>)}</div></div><div className="rounded-xl border border-border bg-muted/40 p-4"><div className="flex justify-between text-xs"><span>Resulting weekly load</span><span className={`font-medium tabular-nums ${projected > activeResource.capacity ? "text-destructive" : ""}`}>{projected} / {activeResource.capacity}h</span></div><div aria-hidden="true" className="my-3 h-1.5 overflow-hidden rounded-full bg-muted"><div className={`h-full rounded-full ${projected > activeResource.capacity ? "bg-destructive" : "bg-primary"}`} style={{ width: `${activeResource.capacity ? Math.min(100, projected / activeResource.capacity * 100) : 0}%` }} /></div><p className={`text-[10px] ${projected > activeResource.capacity ? "text-destructive" : "text-muted-foreground"}`}>{projected > activeResource.capacity ? `${projected - activeResource.capacity}h over capacity. You can save this plan and rebalance later.` : `${activeResource.capacity - projected}h remains available this week.`}</p></div></div><div className="flex justify-end gap-2 border-t border-border p-4"><button type="button" onClick={closeEditor} className={`rounded-lg border border-border px-4 py-2 text-xs ${focus}`}>Cancel</button><button type="submit" disabled={!validHours} className={`flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs text-primary-foreground hover:opacity-90 disabled:opacity-40 ${focus}`}><Check className="size-3" aria-hidden="true" />Save allocation</button></div></form>}
    </dialog>
  </section>;
}
