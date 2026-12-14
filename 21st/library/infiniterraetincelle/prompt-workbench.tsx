"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AlertCircle, Check, Copy } from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const TOKEN = /\{\{\s*([\w.-]+)\s*\}\}/g;

export type PromptVariable = {
  /** Token name written as {{key}} in the template. */
  key: string;
  /** Human label for the input. */
  label: string;
  /** Placeholder example. */
  example?: string;
};

export type PromptWorkbenchProps = React.ComponentProps<"div"> & {
  /** Template with {{token}} placeholders. */
  template: string;
  /** Definitions used to label and hint the generated inputs. */
  variables?: PromptVariable[];
  /** Values applied on first render. @default {} */
  initialValues?: Record<string, string>;
  /** Heading. @default "Prompt workbench" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Called with the rendered text when the copy button is used. */
  onCopy?: (text: string) => void;
};

function tokensIn(template: string): string[] {
  const found: string[] = [];
  for (const match of template.matchAll(TOKEN)) {
    if (!found.includes(match[1])) found.push(match[1]);
  }
  return found;
}

function renderParts(template: string, values: Record<string, string>) {
  const parts: { text: string; token: boolean; filled: boolean; key: string }[] = [];
  let cursor = 0;
  let index = 0;
  for (const match of template.matchAll(TOKEN)) {
    const start = match.index ?? 0;
    if (start > cursor) {
      parts.push({
        text: template.slice(cursor, start),
        token: false,
        filled: true,
        key: `t-${index}`,
      });
    }
    const value = values[match[1]]?.trim();
    parts.push({ text: value || match[0], token: true, filled: Boolean(value), key: `v-${index}` });
    cursor = start + match[0].length;
    index += 1;
  }
  if (cursor < template.length) {
    parts.push({ text: template.slice(cursor), token: false, filled: true, key: "t-end" });
  }
  return parts;
}

/**
 * A prompt workbench with a token-based template, inputs generated from its
 * placeholders, a live preview that keeps unresolved tokens visible and a copy
 * action gated until every variable is filled.
 *
 * @requires react, lucide-react
 */
export function PromptWorkbench({
  template: initialTemplate,
  variables = [],
  initialValues = {},
  title = "Prompt workbench",
  description,
  onCopy,
  className,
  ...props
}: PromptWorkbenchProps) {
  const [template, setTemplate] = React.useState(initialTemplate);
  const [values, setValues] = React.useState<Record<string, string>>(initialValues);
  const [copied, setCopied] = React.useState(false);
  const copyTimer = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const tokens = tokensIn(template);
  const unresolved = tokens.filter((token) => !values[token]?.trim());
  const parts = renderParts(template, values);
  const finalText = parts.map((part) => part.text).join("");
  const ready = unresolved.length === 0 && finalText.trim().length > 0;

  const copy = async () => {
    if (!ready) return;
    try {
      await navigator.clipboard.writeText(finalText);
      setCopied(true);
      onCopy?.(finalText);
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      data-slot="prompt-workbench"
      data-tokens={tokens.length}
      data-unresolved={unresolved.length}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          {description ? (
            <p className="max-w-xl text-sm leading-5 text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
            ready ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive",
          )}
        >
          {ready ? (
            <Check className="size-3.5" aria-hidden="true" />
          ) : (
            <AlertCircle className="size-3.5" aria-hidden="true" />
          )}
          {ready ? "Ready to copy" : `${unresolved.length} unresolved`}
        </span>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">Template</span>
            <textarea
              value={template}
              onChange={(event) => setTemplate(event.target.value)}
              rows={9}
              spellCheck={false}
              className="resize-y rounded-xl border bg-background px-3 py-2 font-mono text-sm leading-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </label>
          <p className="text-xs text-muted-foreground">
            Write placeholders as {"{{variable}}"} to generate an input.
          </p>

          <div role="group" aria-label="Variable values" className="flex flex-col gap-2.5">
            {tokens.length === 0 ? (
              <p className="rounded-lg border border-dashed px-3 py-4 text-center text-sm text-muted-foreground">
                Add a placeholder to the template to create inputs.
              </p>
            ) : (
              tokens.map((token) => {
                const definition = variables.find((variable) => variable.key === token);
                const value = values[token] ?? "";
                const label = definition?.label ?? token;
                return (
                  <label key={token} className="flex flex-col gap-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-medium">{label}</span>
                      {definition?.label ? (
                        <code className="font-mono text-xs text-muted-foreground">{`{{${token}}}`}</code>
                      ) : null}
                    </span>
                    <input
                      value={value}
                      onChange={(event) =>
                        setValues((current) => ({ ...current, [token]: event.target.value }))
                      }
                      placeholder={definition?.example ?? `Enter ${label}`}
                      aria-label={`Value for ${label}`}
                      className={cn(
                        "rounded-lg border bg-background px-2.5 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        !value && "border-destructive/50",
                      )}
                    />
                  </label>
                );
              })
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-medium">Preview</h3>
            <button
              type="button"
              onClick={copy}
              disabled={!ready}
              className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {copied ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5" aria-hidden="true" />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <div
            role="region"
            aria-label="Rendered prompt"
            className="min-h-56 flex-1 whitespace-pre-wrap break-words rounded-xl border bg-background p-3 text-sm leading-6"
          >
            {template.length === 0 ? (
              <span className="text-muted-foreground">Your prompt appears here.</span>
            ) : (
              parts.map((part) =>
                part.token ? (
                  <mark
                    key={part.key}
                    className={cn(
                      "rounded px-0.5",
                      part.filled
                        ? "bg-primary/10 text-foreground"
                        : "bg-destructive/10 font-medium text-destructive",
                    )}
                  >
                    {part.text}
                  </mark>
                ) : (
                  <React.Fragment key={part.key}>{part.text}</React.Fragment>
                ),
              )
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {tokens.length} variables ·{" "}
            {finalText.trim() ? finalText.trim().split(/\s+/).length : 0} words
          </p>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {copied ? "Prompt copied to the clipboard." : ""}
      </p>
    </div>
  );
}

export default PromptWorkbench;
