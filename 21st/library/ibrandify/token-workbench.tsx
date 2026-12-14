"use client";

import * as React from "react";
import { ArrowRight, Check, Code2, Copy, Download, Layers3, Plus, RotateCcw, SlidersHorizontal } from "lucide-react";

export interface WorkbenchRecipe {
  radius: "square" | "soft" | "round";
  density: "compact" | "balanced" | "spacious";
  surface: "card" | "background" | "muted";
  action: "primary" | "secondary" | "accent";
  typography: "compact" | "regular" | "large";
  elevation: "flat" | "subtle" | "raised";
}
export interface TokenWorkbenchProps { title?: string; initialRecipe?: WorkbenchRecipe; className?: string; onRecipeChange?: (recipe: WorkbenchRecipe) => void; }
const presets: Record<string, WorkbenchRecipe> = {
  Studio: { radius: "soft", density: "balanced", surface: "card", action: "primary", typography: "regular", elevation: "subtle" },
  Operator: { radius: "square", density: "compact", surface: "background", action: "secondary", typography: "compact", elevation: "flat" },
  Editorial: { radius: "round", density: "spacious", surface: "muted", action: "accent", typography: "large", elevation: "raised" },
};
const radiusClasses = { square: "rounded-none", soft: "rounded-lg", round: "rounded-2xl" };
const densityClasses = { compact: "gap-2 p-3", balanced: "gap-3 p-4", spacious: "gap-5 p-6" };
const surfaceClasses = { card: "bg-card text-card-foreground", background: "bg-background text-foreground", muted: "bg-muted text-foreground" };
const actionClasses = { primary: "bg-primary text-primary-foreground", secondary: "bg-secondary text-secondary-foreground", accent: "bg-accent text-accent-foreground" };
const typographyClasses = { compact: "text-xs", regular: "text-sm", large: "text-base" };
const elevationClasses = { flat: "shadow-none", subtle: "shadow-sm", raised: "shadow-md" };
const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function resolvedColor(value: string) {
  const oklch = value.match(/^oklch\(([^)]+)\)$/);
  if (oklch) {
    const parts = (oklch[1] ?? "").split("/");
    const components = (parts[0] ?? "").trim().split(/\s+/);
    const values = components.map((part, index) => part === "none" ? 0 : parseFloat(part) / (index === 0 && part.endsWith("%") ? 100 : 1));
    if (values.length === 3 && values.every(Number.isFinite)) return { colorSpace: "oklch", components: values, alpha: parts[1] ? parseFloat(parts[1]) / (parts[1].trim().endsWith("%") ? 100 : 1) : 1 };
  }
  const rgb = value.match(/^rgba?\(([^)]+)\)$/);
  if (rgb) {
    const parts = (rgb[1] ?? "").replace(/,/g, " ").replace(/\//g, " ").trim().split(/\s+/);
    const values = parts.slice(0, 3).map(part => parseFloat(part) / (part.endsWith("%") ? 100 : 255));
    if (values.length === 3 && values.every(Number.isFinite)) return { colorSpace: "srgb", components: values, alpha: parts[3] ? parseFloat(parts[3]) / (parts[3].endsWith("%") ? 100 : 1) : 1 };
  }
  return undefined;
}

export default function TokenWorkbench({ title = "One system, connected surfaces", initialRecipe = presets.Studio ?? { radius: "soft", density: "balanced", surface: "card", action: "primary", typography: "regular", elevation: "subtle" }, className = "", onRecipeChange }: TokenWorkbenchProps) {
  const id = React.useId();
  const sample = React.useRef<HTMLDivElement>(null);
  const action = React.useRef<HTMLButtonElement>(null);
  const [recipe, setRecipe] = React.useState(initialRecipe);
  const [panel, setPanel] = React.useState<"preview" | "export">("preview");
  const [format, setFormat] = React.useState<"recipe" | "tokens">("recipe");
  const [tokens, setTokens] = React.useState<object>({});
  const [notice, setNotice] = React.useState("");
  const [invites, setInvites] = React.useState(0);
  const [approved, setApproved] = React.useState(false);
  const [snapshot, setSnapshot] = React.useState<WorkbenchRecipe | null>(null);
  const rounded = radiusClasses[recipe.radius];
  const density = densityClasses[recipe.density];
  const surface = surfaceClasses[recipe.surface];
  const actionTone = actionClasses[recipe.action];
  const typography = typographyClasses[recipe.typography];
  const elevation = elevationClasses[recipe.elevation];
  const previewClasses = `${rounded} ${density} ${surface} ${typography} ${elevation}`;
  const controls: { key: keyof WorkbenchRecipe; label: string; options: string[] }[] = [
    { key: "radius", label: "Corner shape", options: ["square", "soft", "round"] },
    { key: "density", label: "Spacing density", options: ["compact", "balanced", "spacious"] },
    { key: "surface", label: "Surface token", options: ["card", "background", "muted"] },
    { key: "action", label: "Action token", options: ["primary", "secondary", "accent"] },
    { key: "typography", label: "Text scale", options: ["compact", "regular", "large"] },
    { key: "elevation", label: "Elevation", options: ["flat", "subtle", "raised"] },
  ];
  const apply = (value: WorkbenchRecipe) => { setRecipe(value); setNotice(""); onRecipeChange?.(value); };
  React.useLayoutEffect(() => {
    if (!sample.current || !action.current) return;
    const card = getComputedStyle(sample.current);
    const button = getComputedStyle(action.current);
    const dimension = (value: string) => ({ $value: { value: Number.isFinite(parseFloat(value)) ? parseFloat(value) : 0, unit: "px" } });
    const colors: Record<string, object> = {};
    for (const [name, value] of Object.entries({ surface: card.backgroundColor, foreground: card.color, action: button.backgroundColor, actionForeground: button.color })) {
      const color = resolvedColor(value);
      if (color) colors[name] = { $value: color };
    }
    setTokens({ $description: "Current preview measurements. Color values are resolved from the active semantic theme.", metrics: { $type: "dimension", surfaceRadius: dimension(card.borderTopLeftRadius), padding: dimension(card.paddingTop), stackGap: dimension(card.rowGap), textSize: dimension(card.fontSize), actionRadius: dimension(button.borderTopLeftRadius) }, colors: { $type: "color", ...colors } });
  }, [recipe]);
  const exportedRecipe = { name: "workspace-theme-recipe", settings: recipe, classes: { surface, action: actionTone, radius: rounded, density, typography, elevation }, rules: ["Use matching semantic foreground tokens.", "Apply the same recipe to every connected surface.", "Keep keyboard focus visible.", "Inherit light and dark colors from the host theme."] };
  const exportText = JSON.stringify(format === "recipe" ? exportedRecipe : tokens, null, 2);
  const download = () => {
    const url = URL.createObjectURL(new Blob([exportText], { type: "application/json" }));
    const link = document.createElement("a"); link.href = url; link.download = format === "recipe" ? "workspace-recipe.json" : "workspace.tokens.json"; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000); setNotice("JSON export prepared.");
  };

  return <section aria-label="Token workbench" className={`mx-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm ${className}`}>
    <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border p-5 sm:p-6"><div><div className="mb-3 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground"><Layers3 aria-hidden="true" className="h-4 w-4" /> Token workbench</div><h2 className="text-xl font-semibold tracking-tight">{title}</h2><p className="mt-1 text-sm text-muted-foreground">Tune a shared recipe. See every preview respond.</p></div><div role="group" aria-label="Workbench panel" className="flex rounded-lg bg-muted p-1">{(["preview", "export"] as const).map(value => <button type="button" key={value} aria-pressed={panel === value} onClick={() => setPanel(value)} className={`rounded-md px-3 py-1.5 text-xs capitalize ${focus} ${panel === value ? "bg-background font-medium shadow-sm" : "text-muted-foreground"}`}>{value}</button>)}</div></header>
    <div className="grid md:grid-cols-[220px_1fr]">
      <aside className="border-b border-border bg-muted/20 p-5 md:border-b-0 md:border-e"><div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground"><SlidersHorizontal aria-hidden="true" className="h-3.5 w-3.5" /> System controls</div><div className="mt-4"><label htmlFor={`${id}-preset`} className="mb-1.5 block text-[11px] font-medium">Starting preset</label><select id={`${id}-preset`} value={Object.keys(presets).find(name => JSON.stringify(presets[name]) === JSON.stringify(recipe)) ?? "custom"} onChange={event => { const preset = presets[event.target.value]; if (preset) apply(preset); }} className={`w-full rounded-lg border border-input bg-background px-2.5 py-2 text-xs ${focus}`}><option value="custom" disabled>Custom</option>{Object.keys(presets).map(name => <option key={name} value={name}>{name}</option>)}</select></div><div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-1">{controls.map(control => <div key={control.key}><label htmlFor={`${id}-${control.key}`} className="mb-1.5 block text-[11px] text-muted-foreground">{control.label}</label><select id={`${id}-${control.key}`} value={recipe[control.key]} onChange={event => apply({ ...recipe, [control.key]: event.target.value })} className={`w-full rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs capitalize ${focus}`}>{control.options.map(value => <option key={value} value={value}>{value}</option>)}</select></div>)}</div></aside>
      <div className="min-w-0 p-5 sm:p-6">
        <div className={panel === "preview" ? "" : "hidden"}>
          <div className="mb-4 flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-muted-foreground"><span>Connected previews</span><span>Theme inherited</span></div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div ref={sample} className={`flex min-w-0 flex-col border border-border ${previewClasses}`}><div className="flex items-center justify-between gap-2"><span className="text-[10px] uppercase tracking-wider text-muted-foreground">Workspace</span><span className={`border border-border px-2 py-0.5 text-[9px] ${rounded}`}>Active</span></div><div><h3 className="font-semibold tracking-tight">Build with your team</h3><p className="mt-2 text-[0.85em] leading-relaxed text-muted-foreground">A shared workspace for briefs, decisions, and project notes.</p></div><div className="flex items-center gap-2"><div className="flex -space-x-2">{["DS", "PM", "EN"].map(item => <span key={item} className={`flex h-7 w-7 items-center justify-center border-2 border-background bg-secondary text-[8px] font-medium text-secondary-foreground ${rounded}`}>{item}</span>)}</div><span className="text-[10px] text-muted-foreground">{3 + invites} members</span></div><button type="button" ref={action} onClick={() => setInvites(value => Math.min(value + 1, 7))} disabled={invites >= 7} className={`mt-auto flex items-center justify-center gap-2 border border-border px-3 py-2.5 text-[0.85em] font-medium hover:opacity-90 disabled:opacity-40 ${rounded} ${actionTone} ${focus}`}><Plus aria-hidden="true" className="h-3.5 w-3.5" /> Invite teammate</button></div>
            <div className={`flex min-w-0 flex-col border border-border ${previewClasses}`}><div className="flex items-center justify-between gap-2"><h3 className="font-semibold tracking-tight">Review queue</h3><span className="text-[10px] text-muted-foreground">{approved ? 2 : 3} open</span></div><div className="space-y-3">{[{ name: "Onboarding brief", state: approved ? "Approved" : "Needs review" }, { name: "Source notes", state: "Ready" }, { name: "Launch checklist", state: "In progress" }].map((item, index) => <div key={item.name} className="flex items-center gap-2 border-b border-border pb-3 last:border-0"><span className={`flex h-6 w-6 shrink-0 items-center justify-center border border-border bg-background text-[9px] text-muted-foreground ${rounded}`}>{index === 0 && approved ? <Check aria-hidden="true" className="h-3 w-3" /> : String(index + 1).padStart(2, "0")}</span><div className="min-w-0"><p className="truncate text-[0.8em] font-medium">{item.name}</p><p className="mt-0.5 text-[9px] text-muted-foreground">{item.state}</p></div></div>)}</div><button type="button" aria-pressed={approved} onClick={() => setApproved(value => !value)} className={`mt-auto flex items-center justify-center gap-2 border border-border px-3 py-2.5 text-[0.85em] font-medium hover:opacity-90 ${rounded} ${actionTone} ${focus}`}>Approve brief<ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /></button></div>
          </div>
          <div className="mt-5 rounded-xl border border-border bg-muted/20 p-3"><p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">Applied recipe</p><p className="mt-2 break-words font-mono text-[10px] leading-5 text-muted-foreground">{previewClasses}</p><p className="mt-2 text-[10px] leading-5 text-muted-foreground">Both samples share the same recipe. Their content and actions remain independent.</p></div>
        </div>
        {panel === "export" && <div><div className="mb-3 flex flex-wrap items-center justify-between gap-3"><label htmlFor={`${id}-format`} className="flex items-center gap-2 text-xs text-muted-foreground"><Code2 aria-hidden="true" className="h-3.5 w-3.5" /> Export format<select id={`${id}-format`} value={format} onChange={event => setFormat(event.target.value as "recipe" | "tokens")} className={`rounded-lg border border-input bg-background px-2 py-1.5 text-xs text-foreground ${focus}`}><option value="recipe">Tailwind recipe</option><option value="tokens">DTCG tokens</option></select></label><button type="button" onClick={async () => { try { await navigator.clipboard.writeText(exportText); setNotice("JSON copied."); } catch { setNotice("Clipboard unavailable. Download the JSON or select the export text."); } }} className={`flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-muted ${focus}`}><Copy aria-hidden="true" className="h-3 w-3" /> Copy JSON</button></div><pre tabIndex={0} aria-label="Export JSON" className={`h-80 overflow-auto rounded-xl border border-border bg-background p-4 font-mono text-[10px] leading-5 text-muted-foreground ${focus}`}>{exportText}</pre><p className="mt-3 text-[10px] leading-5 text-muted-foreground">{format === "tokens" ? "Resolved dimensions and supported color spaces from the current preview. Export light and dark snapshots separately." : "Semantic Tailwind classes and usage rules. Colors adapt to the host theme."}</p><button type="button" onClick={download} className={`mt-3 flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:opacity-90 ${focus}`}><Download aria-hidden="true" className="h-3.5 w-3.5" /> Download JSON</button></div>}
      </div>
    </div>
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4 sm:px-6"><p role="status" className="min-h-4 text-[11px] text-muted-foreground">{notice || "Semantic colors · shared geometry · real interactive states"}</p><div className="flex flex-wrap gap-2"><button type="button" onClick={() => { setSnapshot({ ...recipe }); setNotice("Recipe snapshot saved for this session."); }} className={`rounded-lg border border-border px-2.5 py-1.5 text-[11px] hover:bg-muted ${focus}`}>Save snapshot</button>{snapshot && <button type="button" onClick={() => { apply(snapshot); setNotice("Saved recipe restored."); }} className={`rounded-lg border border-border px-2.5 py-1.5 text-[11px] hover:bg-muted ${focus}`}>Restore snapshot</button>}<button type="button" aria-label="Reset workbench" onClick={() => { apply(initialRecipe); setInvites(0); setApproved(false); setNotice("Workbench reset."); }} className={`rounded-lg p-2 hover:bg-muted ${focus}`}><RotateCcw aria-hidden="true" className="h-3.5 w-3.5" /></button></div></footer>
  </section>;
}
