"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  RotateCcw,
  Upload,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type ImportFieldType = "text" | "number" | "date" | "email";

export type ImportField = {
  /** Stable identifier stored in the mapping. */
  key: string;
  /** Human-readable field name. */
  label: string;
  /** Whether an unmapped field blocks the review step. */
  required?: boolean;
  /** Validation applied to every mapped value. @default "text" */
  type?: ImportFieldType;
};

/** A source row keyed by the original CSV header. */
export type ImportRow = Record<string, string>;

export type CsvImportMapperProps = React.ComponentProps<"div"> & {
  /** File name shown in the header. */
  fileName: string;
  /** Source column names. */
  headers: string[];
  /** Source rows keyed by header. */
  rows: ImportRow[];
  /** Target fields to map columns onto. */
  fields: ImportField[];
  /** Heading. @default "CSV import" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Called when the simulated import completes. */
  onImport?: (mapping: Record<string, string>, validRows: number) => void;
};

type Mapping = Record<string, string>;
type Step = "map" | "review" | "importing" | "done";

const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, "");

function initialMapping(headers: string[], fields: ImportField[]): Mapping {
  const mapping: Mapping = {};
  const used = new Set<string>();
  headers.forEach((header) => {
    const key = normalize(header);
    const match = fields.find((field) => {
      if (used.has(field.key)) return false;
      return [normalize(field.key), normalize(field.label)].some(
        (candidate) => candidate === key || candidate.includes(key) || key.includes(candidate),
      );
    });
    if (match) {
      mapping[header] = match.key;
      used.add(match.key);
    } else {
      mapping[header] = "";
    }
  });
  return mapping;
}

function valueIssue(field: ImportField, value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return field.required ? "Required value" : null;
  if (field.type === "number" && Number.isNaN(Number(trimmed))) return "Not a number";
  if (field.type === "date" && Number.isNaN(Date.parse(trimmed))) return "Invalid date";
  if (field.type === "email" && !/^\S+@\S+\.\S+$/.test(trimmed)) return "Invalid email";
  return null;
}

/**
 * A CSV import mapper with automatic column matching, typed validation, a
 * row review and a simulated import with progress and cancellation.
 *
 * @requires react, lucide-react
 */
export function CsvImportMapper({
  fileName,
  headers,
  rows,
  fields,
  title = "CSV import",
  description,
  onImport,
  className,
  ...props
}: CsvImportMapperProps) {
  const [mapping, setMapping] = React.useState<Mapping>(() => initialMapping(headers, fields));
  const [step, setStep] = React.useState<Step>("map");
  const [progress, setProgress] = React.useState(0);
  const [notice, setNotice] = React.useState("");
  const timers = React.useRef<number[]>([]);

  React.useEffect(
    () => () => {
      timers.current.forEach((id) => window.clearTimeout(id));
    },
    [],
  );

  const mappedFields = Object.entries(mapping).filter(([, value]) => value.length > 0);
  const missingRequired = fields.filter(
    (field) => field.required && !Object.values(mapping).includes(field.key),
  );
  const duplicateFields = fields.filter(
    (field) => mappedFields.filter(([, value]) => value === field.key).length > 1,
  );
  const structural = missingRequired.length > 0 || duplicateFields.length > 0;
  const rowChecks = rows.map((row) => {
    const issues: string[] = [];
    mappedFields.forEach(([header, key]) => {
      const field = fields.find((entry) => entry.key === key);
      if (!field) return;
      const issue = valueIssue(field, row[header] ?? "");
      if (issue) issues.push(`${field.label}: ${issue}`);
    });
    return { row, issues, valid: issues.length === 0 };
  });
  const validRows = rowChecks.filter((check) => check.valid).length;
  const invalidRows = rowChecks.length - validRows;

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  const startImport = () => {
    clearTimers();
    setStep("importing");
    setProgress(0);
    let index = 0;
    const tick = () => {
      index += 1;
      setProgress(index);
      if (index >= rows.length) {
        setStep("done");
        setNotice(`Import finished. ${validRows} rows imported.`);
        onImport?.(mapping, validRows);
        return;
      }
      timers.current.push(window.setTimeout(tick, 140));
    };
    timers.current.push(window.setTimeout(tick, 140));
  };

  const reset = () => {
    clearTimers();
    setStep("map");
    setProgress(0);
    setMapping(initialMapping(headers, fields));
    setNotice("Import reset.");
  };

  return (
    <div
      data-slot="csv-import-mapper"
      data-step={step}
      data-mapped={mappedFields.length}
      data-valid={validRows}
      data-invalid={invalidRows}
      className={cn(
        "flex w-full max-w-5xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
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
        <span className="inline-flex max-w-full items-center gap-1.5 rounded-lg border bg-background px-2 py-1 text-xs text-muted-foreground">
          <FileSpreadsheet className="size-3 shrink-0 text-primary" aria-hidden="true" />
          <span className="truncate">{fileName}</span>
          <span aria-hidden="true">·</span>
          {rows.length} rows
        </span>
      </header>

      {step === "map" ? (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-start">
          <section className="min-w-0 rounded-xl border bg-background" aria-label="Source columns">
            <div className="border-b px-3 py-2">
              <h3 className="text-sm font-semibold">Source columns</h3>
            </div>
            <ul className="divide-y">
              {headers.map((header) => {
                const key = mapping[header] ?? "";
                const field = fields.find((entry) => entry.key === key);
                const duplicate = key.length > 0 && mappedFields.filter(([, value]) => value === key).length > 1;
                const samples = rows.slice(0, 2).map((row) => row[header]).filter(Boolean);
                return (
                  <li key={header} className="p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{header}</p>
                        <p className="truncate text-xs text-muted-foreground">{samples.join(" · ") || "No sample value"}</p>
                      </div>
                      <label className="relative shrink-0">
                        <span className="sr-only">{`Map ${header} to a field`}</span>
                        <select
                          value={key}
                          onChange={(event) => setMapping((current) => ({ ...current, [header]: event.target.value }))}
                          className={cn(
                            "w-40 appearance-none rounded-md border bg-background py-1 pl-2 pr-6 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            duplicate && "border-destructive text-destructive",
                          )}
                        >
                          <option value="">Do not import</option>
                          {fields.map((entry) => (
                            <option key={entry.key} value={entry.key}>
                              {entry.label}{entry.required ? " *" : ""}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    {duplicate ? (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-destructive">
                        <AlertTriangle className="size-2.5" aria-hidden="true" />
                        Already mapped from another column.
                      </p>
                    ) : field ? (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-primary">
                        <Check className="size-2.5" aria-hidden="true" />
                        Will import as {field.label}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-muted-foreground">Ignored in this import.</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="min-w-0 space-y-2 rounded-xl border bg-background p-3" aria-label="Validation summary">
            <p className="text-xs text-muted-foreground">
              {mappedFields.length}/{fields.length} mapped · {validRows} ready · {invalidRows} skipped
            </p>

            {structural ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-2">
                <p className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
                  <AlertTriangle className="size-3" aria-hidden="true" />
                  {missingRequired.length} required field{missingRequired.length === 1 ? "" : "s"} missing
                </p>
                <ul className="mt-1 space-y-0.5">
                  {missingRequired.map((field) => (
                    <li key={field.key} className="text-xs text-muted-foreground">{field.label} needs a source column</li>
                  ))}
                  {duplicateFields.map((field) => (
                    <li key={`dup-${field.key}`} className="text-xs text-muted-foreground">{field.label} is mapped twice</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="rounded-lg border border-primary/30 bg-primary/5 p-2 text-xs text-primary">Every required field has a source column.</div>
            )}

            <button
              type="button"
              onClick={() => setStep("review")}
              disabled={structural}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Review rows
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          </section>
        </div>
      ) : null}

      {step === "review" ? (
        <div className="flex flex-col gap-3">
          <div className="overflow-x-auto rounded-xl border bg-background">
            <table className="w-full min-w-[480px] border-collapse text-left">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th scope="col" className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Row</th>
                  {mappedFields.map(([header, key]) => (
                    <th key={header} scope="col" className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                      {fields.find((entry) => entry.key === key)?.label ?? key}
                    </th>
                  ))}
                  <th scope="col" className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {rowChecks.slice(0, 6).map((check, index) => (
                  <tr key={index} className={cn("border-t", !check.valid && "bg-destructive/5")}>
                    <td className="px-2 py-1 text-xs text-muted-foreground">{index + 1}</td>
                    {mappedFields.map(([header]) => (
                      <td key={header} className="max-w-40 truncate px-2 py-1 text-xs">
                        {check.row[header] || <span className="text-muted-foreground">—</span>}
                      </td>
                    ))}
                    <td className="px-2 py-1">
                      {check.valid ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-primary"><Check className="size-2.5" aria-hidden="true" />Ready</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-destructive" title={check.issues.join(", ")}><AlertTriangle className="size-2.5" aria-hidden="true" />Skip</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStep("map")}
              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Back
            </button>
            <button
              type="button"
              onClick={startImport}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Upload className="size-3.5" aria-hidden="true" />
              Start import
            </button>
          </div>
        </div>
      ) : null}

      {step === "importing" || step === "done" ? (
        <div className={cn("rounded-xl border p-3", step === "done" ? "border-primary/30 bg-primary/5" : "bg-background")}>
          <div className="flex items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold">
              {step === "done" ? <CheckCircle2 className="size-4 text-primary" aria-hidden="true" /> : <Loader2 className="size-3.5 animate-spin text-primary motion-reduce:animate-none" aria-hidden="true" />}
              {step === "done" ? `Imported ${validRows} rows` : `Importing ${fileName}`}
            </h3>
            <span className="text-xs tabular-nums text-muted-foreground">{progress} / {rows.length}</span>
          </div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={rows.length}
            aria-valuenow={progress}
            aria-label="Import progress"
            className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
          >
            <div className="h-full rounded-full bg-primary transition-[width] motion-reduce:transition-none" style={{ width: `${rows.length > 0 ? (progress / rows.length) * 100 : 0}%` }} />
          </div>
          {step === "done" ? (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <p className="text-xs text-muted-foreground">{validRows} imported, {invalidRows} skipped.</p>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1 rounded-md border bg-background px-2 py-1 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                Start over
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      <p className="sr-only" aria-live="polite">{notice}</p>
    </div>
  );
}

export default CsvImportMapper;
