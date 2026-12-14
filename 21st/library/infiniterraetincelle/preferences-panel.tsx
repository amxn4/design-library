"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { Check, RotateCcw } from "lucide-react";

type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type PreferenceOption = {
  value: string;
  label: string;
  description?: string;
};

type ControlBase = {
  id: string;
  label: string;
  description?: string;
};

export type PreferenceControl =
  | (ControlBase & { type: "switch"; defaultChecked?: boolean })
  | (ControlBase & { type: "radio"; options: PreferenceOption[]; defaultValue?: string })
  | (ControlBase & { type: "text"; defaultValue?: string; placeholder?: string });

export type PreferenceSection = {
  id: string;
  label: string;
  description?: string;
  controls: PreferenceControl[];
};

export type PreferenceValue = string | boolean;

export type PreferencesPanelProps = React.ComponentProps<"div"> & {
  /** Sections and their controls. */
  sections: PreferenceSection[];
  /** Heading. @default "Preferences" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Section shown on mount. Defaults to the first section. */
  defaultActiveId?: string;
  /** Label of the primary save button. @default "Save changes" */
  saveLabel?: string;
  /** Values restored on mount; any difference from the section default is an unsaved change. */
  defaultValues?: Record<string, PreferenceValue>;
  /** Called with the current values after a save. */
  onSave?: (values: Record<string, PreferenceValue>) => void;
  /** Called with the reverted values after a discard. */
  onDiscard?: (values: Record<string, PreferenceValue>) => void;
};

function buildValues(sections: PreferenceSection[]): Record<string, PreferenceValue> {
  const values: Record<string, PreferenceValue> = {};
  sections.forEach((section) => {
    section.controls.forEach((control) => {
      if (control.type === "switch") values[control.id] = control.defaultChecked ?? false;
      else if (control.type === "radio")
        values[control.id] = control.defaultValue ?? control.options[0]?.value ?? "";
      else values[control.id] = control.defaultValue ?? "";
    });
  });
  return values;
}

function ControlRow({
  control,
  value,
  domId,
  onChange,
}: {
  control: PreferenceControl;
  value: PreferenceValue;
  domId: string;
  onChange: (value: PreferenceValue) => void;
}) {
  const labelId = `${domId}-label`;
  const radioRefs = React.useRef(new Map<string, HTMLButtonElement>());

  const handleRadioKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    current: string,
    options: PreferenceOption[],
  ) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    const index = options.findIndex((option) => option.value === current);
    const offset = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
    const next = options[(index + offset + options.length) % options.length];
    if (next) {
      onChange(next.value);
      radioRefs.current.get(next.value)?.focus();
    }
  };

  if (control.type === "switch") {
    const checked = Boolean(value);
    return (
      <div className="flex items-start justify-between gap-4 py-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span id={labelId} className="text-sm font-medium">{control.label}</span>
          {control.description ? (
            <p className="text-sm leading-5 text-muted-foreground">{control.description}</p>
          ) : null}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-labelledby={labelId}
          onClick={() => onChange(!checked)}
          className={cn(
            "relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            checked ? "bg-primary" : "bg-muted-foreground/30",
          )}
        >
          <span
            className={cn(
              "absolute left-0.5 top-0.5 size-4 rounded-full bg-background shadow-sm transition-transform motion-reduce:transition-none",
              checked && "translate-x-4",
            )}
            aria-hidden="true"
          />
        </button>
      </div>
    );
  }

  if (control.type === "radio") {
    const selected = typeof value === "string" ? value : "";
    return (
      <div className="flex flex-col gap-2 py-3">
        <div className="flex flex-col gap-0.5">
          <span id={labelId} className="text-sm font-medium">{control.label}</span>
          {control.description ? (
            <p className="text-sm leading-5 text-muted-foreground">{control.description}</p>
          ) : null}
        </div>
        <div role="radiogroup" aria-labelledby={labelId} className="grid gap-1.5 sm:grid-cols-2">
          {control.options.map((option) => {
            const active = option.value === selected;
            return (
              <button
                key={option.value}
                ref={(element) => {
                  if (element) radioRefs.current.set(option.value, element);
                  else radioRefs.current.delete(option.value);
                }}
                type="button"
                role="radio"
                aria-checked={active}
                tabIndex={active ? 0 : -1}
                onClick={() => onChange(option.value)}
                onKeyDown={(event) => handleRadioKeyDown(event, option.value, control.options)}
                className={cn(
                  "flex items-start gap-2.5 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  active ? "border-primary/40 bg-primary/5" : "bg-background hover:bg-muted/40",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border",
                    active ? "border-primary" : "border-muted-foreground/40",
                  )}
                  aria-hidden="true"
                >
                  {active ? <span className="size-2 rounded-full bg-primary" /> : null}
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm font-medium">{option.label}</span>
                  {option.description ? (
                    <span className="text-xs leading-5 text-muted-foreground">{option.description}</span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const textValue = typeof value === "string" ? value : "";
  return (
    <div className="flex flex-col gap-2 py-3">
      <div className="flex flex-col gap-0.5">
        <label htmlFor={domId} className="text-sm font-medium">{control.label}</label>
        {control.description ? (
          <p className="text-sm leading-5 text-muted-foreground">{control.description}</p>
        ) : null}
      </div>
      <input
        id={domId}
        value={textValue}
        onChange={(event) => onChange(event.target.value)}
        placeholder={control.placeholder}
        className="h-8 w-full rounded-md border bg-background px-2.5 text-sm outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  );
}

/**
 * A data-driven preferences panel with keyboard tabs, switch, radio and text
 * controls, a live unsaved count and save or discard actions.
 *
 * @requires react, lucide-react
 */
export function PreferencesPanel({
  sections,
  title = "Preferences",
  description,
  defaultActiveId,
  saveLabel = "Save changes",
  defaultValues,
  onSave,
  onDiscard,
  className,
  ...props
}: PreferencesPanelProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9-]/g, "");
  const initialValues = React.useMemo(() => buildValues(sections), [sections]);
  const [values, setValues] = React.useState<Record<string, PreferenceValue>>(() => ({
    ...initialValues,
    ...(defaultValues ?? {}),
  }));
  const [baseline, setBaseline] = React.useState<Record<string, PreferenceValue>>(initialValues);
  const [activeId, setActiveId] = React.useState<string>(defaultActiveId ?? sections[0]?.id ?? "");
  const [status, setStatus] = React.useState("");
  const tabRefs = React.useRef(new Map<string, HTMLButtonElement>());

  const activeSection = sections.find((section) => section.id === activeId) ?? sections[0];
  const allControls = sections.flatMap((section) => section.controls);
  const dirtyCount = allControls.filter((control) => values[control.id] !== baseline[control.id]).length;

  const setValue = (id: string, value: PreferenceValue) => {
    setValues((current) => ({ ...current, [id]: value }));
  };

  const save = () => {
    setBaseline(values);
    setStatus("Preferences saved.");
    onSave?.(values);
  };

  const discard = () => {
    setValues(baseline);
    setStatus("Changes discarded.");
    onDiscard?.(baseline);
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const index = sections.findIndex((section) => section.id === id);
    let next: PreferenceSection | undefined;
    if (event.key === "Home") next = sections[0];
    else if (event.key === "End") next = sections[sections.length - 1];
    else {
      const offset = event.key === "ArrowLeft" ? -1 : 1;
      next = sections[(index + offset + sections.length) % sections.length];
    }
    if (next) {
      setActiveId(next.id);
      tabRefs.current.get(next.id)?.focus();
    }
  };

  return (
    <div
      data-slot="preferences-panel"
      data-dirty={dirtyCount}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          {description ? (
            <p className="text-sm leading-5 text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </header>

      {sections.length === 0 || !activeSection ? (
        <p className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
          No preference sections were provided.
        </p>
      ) : (
        <>
          <div role="tablist" aria-label="Preference sections" className="flex flex-wrap gap-0.5 rounded-lg bg-muted p-1">
            {sections.map((section) => {
              const selected = section.id === activeSection.id;
              return (
                <button
                  key={section.id}
                  ref={(element) => {
                    if (element) tabRefs.current.set(section.id, element);
                    else tabRefs.current.delete(section.id);
                  }}
                  type="button"
                  role="tab"
                  id={`pref-tab-${uid}-${section.id}`}
                  aria-selected={selected}
                  aria-controls={`pref-panel-${uid}-${section.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveId(section.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, section.id)}
                  className={cn(
                    "shrink-0 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {section.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`pref-panel-${uid}-${activeSection.id}`}
            aria-labelledby={`pref-tab-${uid}-${activeSection.id}`}
            className="flex flex-col gap-3"
          >
            {activeSection.description ? (
              <p className="text-sm leading-5 text-muted-foreground">{activeSection.description}</p>
            ) : null}
            <div className="divide-y rounded-xl border bg-background px-4">
              {activeSection.controls.map((control) => (
                <ControlRow
                  key={control.id}
                  control={control}
                  value={values[control.id] ?? ""}
                  domId={`pref-${uid}-${control.id}`}
                  onChange={(value) => setValue(control.id, value)}
                />
              ))}
            </div>
          </div>
        </>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border bg-card/95 px-3 py-2.5">
        <p className="flex items-center gap-1.5 text-sm font-medium">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
          {dirtyCount > 0
            ? `${dirtyCount} unsaved ${dirtyCount === 1 ? "change" : "changes"}`
            : "Everything is saved"}
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={discard}
            disabled={dirtyCount === 0}
            className="inline-flex items-center gap-1 rounded-md border bg-background px-2.5 py-1 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Discard
          </button>
          <button
            type="button"
            onClick={save}
            disabled={dirtyCount === 0}
            className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Check className="size-3" aria-hidden="true" />
            {saveLabel}
          </button>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}

export default PreferencesPanel;
