"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckCircle2, Globe, Loader2, Plus, Send, Trash2 } from "lucide-react";


type ClassValue = string | number | null | false | undefined;
function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};
function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(subscribe, () => true, () => false);
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
type Method = (typeof METHODS)[number];

export type RequestRow = { id: string; key: string; value: string; enabled: boolean };

export type ApiRequestBuilderProps = React.ComponentProps<"div"> & {
  /** Method selected on mount. @default "GET" */
  defaultMethod?: Method;
  /** URL shown on mount. @default "" */
  defaultUrl?: string;
  /** Query rows shown on mount. @default [] */
  defaultParams?: RequestRow[];
  /** Header rows shown on mount. @default [] */
  defaultHeaders?: RequestRow[];
  /** Body shown on mount. @default "" */
  defaultBody?: string;
  /** Heading. @default "API request builder" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Called after the simulated request resolves. */
  onSend?: (payload: { method: Method; url: string }) => void;
};

type TabId = "params" | "headers" | "body";
const TABS: { id: TabId; label: string }[] = [
  { id: "params", label: "Params" },
  { id: "headers", label: "Headers" },
  { id: "body", label: "Body" },
];

const statusTone = (status: number) =>
  status < 300 ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive";

let rowSeed = 0;
const makeRow = (key = "", value = ""): RequestRow => {
  rowSeed += 1;
  return { id: `row-${Date.now()}-${rowSeed}`, key, value, enabled: true };
};

const ROW_GRID = "grid grid-cols-[0.875rem_minmax(0,1fr)_minmax(0,1fr)_1.75rem] items-center gap-1.5";

/**
 * An API request playground with method and URL controls, editable parameter,
 * header and body tabs and a simulated response. Data is supplied by props.
 *
 * @requires react, motion/react, lucide-react
 */
export function ApiRequestBuilder({
  defaultMethod = "GET",
  defaultUrl = "",
  defaultParams = [],
  defaultHeaders = [],
  defaultBody = "",
  title = "API request builder",
  description,
  onSend,
  className,
  ...props
}: ApiRequestBuilderProps) {
  const reduce = useHydratedReducedMotion();
  const bodyId = React.useId();
  const [method, setMethod] = React.useState<Method>(defaultMethod);
  const [url, setUrl] = React.useState(defaultUrl);
  const [tab, setTab] = React.useState<TabId>("params");
  const [params, setParams] = React.useState<RequestRow[]>(defaultParams);
  const [headers, setHeaders] = React.useState<RequestRow[]>(defaultHeaders);
  const [body, setBody] = React.useState(defaultBody);
  const [loading, setLoading] = React.useState(false);
  const [response, setResponse] = React.useState<{
    status: number; duration: number; body: string;
  } | null>(null);
  const [error, setError] = React.useState("");
  const [announcement, setAnnouncement] = React.useState("");
  const timer = React.useRef<number | null>(null);
  const tabRefs = React.useRef(new Map<TabId, HTMLButtonElement>());

  React.useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  const activeRows = tab === "params" ? params : headers;
  const setActiveRows = tab === "params" ? setParams : setHeaders;
  const enabledParams = params.filter((row) => row.enabled && row.key.trim());
  const enabledHeaders = headers.filter((row) => row.enabled && row.key.trim());
  const queryString = enabledParams
    .map((row) => `${encodeURIComponent(row.key)}=${encodeURIComponent(row.value)}`)
    .join("&");
  const previewUrl = queryString ? `${url}?${queryString}` : url;
  const updateRow = (id: string, patch: Partial<RequestRow>) =>
    setActiveRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));

  const send = () => {
    if (!url.trim()) {
      setError("Enter a request URL first.");
      return;
    }
    setError("");
    setLoading(true);
    setResponse(null);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const status = method === "POST" ? 201 : method === "DELETE" ? 204 : 200;
      const duration = 120 + Math.round(Math.random() * 180);
      const payload =
        method === "DELETE"
          ? ""
          : JSON.stringify(
              {
                ok: true,
                method,
                url,
                params: Object.fromEntries(enabledParams.map((row) => [row.key, row.value])),
                headers: enabledHeaders.map((row) => row.key),
                body: method === "GET" ? null : body,
              },
              null,
              2,
            );
      setResponse({ status, duration, body: payload });
      setLoading(false);
      setAnnouncement(`${method} request finished with status ${status} in ${duration} ms.`);
      onSend?.({ method, url: previewUrl });
    }, 620);
  };

  const onTabKey = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = -1;
    if (event.key === "ArrowRight") next = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = TABS.length - 1;
    if (next < 0) return;
    event.preventDefault();
    const nextTab = TABS[next];
    if (!nextTab) return;
    setTab(nextTab.id);
    tabRefs.current.get(nextTab.id)?.focus();
  };

  return (
    <div
      data-slot="api-request-builder"
      data-method={method}
      data-loading={loading}
      data-status={response?.status ?? ""}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex min-w-0 items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <Globe className="size-4" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          {description ? (
            <p className="text-sm leading-5 text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </header>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-xl border bg-muted/30 p-2 sm:grid-cols-[7rem_minmax(0,1fr)_auto]">
        <label className="col-start-1 row-start-1 sm:col-start-1">
          <span className="sr-only">HTTP method</span>
          <select
            value={method}
            onChange={(event) => setMethod(event.target.value as Method)}
            className="h-9 w-full appearance-none rounded-lg border bg-background px-2.5 text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {METHODS.map((entry) => (
              <option key={entry} value={entry}>{entry}</option>
            ))}
          </select>
        </label>
        <label className="col-span-2 row-start-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1">
          <span className="sr-only">Request URL</span>
          <input
            value={url}
            onChange={(event) => { setUrl(event.target.value); setError(""); }}
            onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); send(); } }}
            placeholder="https://api.example.com/resource"
            className="h-9 w-full rounded-lg border bg-background px-2.5 font-mono text-xs outline-none placeholder:font-sans placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <button
          type="button"
          onClick={send}
          disabled={loading}
          className="col-start-2 row-start-1 inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60 sm:col-start-3"
        >
          {loading ? (
            <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <Send className="size-3.5" aria-hidden="true" />
          )}
          {loading ? "Sending" : "Send"}
        </button>
      </div>
      {error ? (
        <p
          role="alert"
          className="rounded-lg bg-destructive/10 px-2.5 py-1.5 text-xs font-medium text-destructive"
        >
          {error}
        </p>
      ) : null}
      <div className="flex min-w-0 flex-col gap-2">
        <div role="tablist" aria-label="Request details" className="flex gap-0.5 border-b">
          {TABS.map((entry, index) => (
            <button
              key={entry.id}
              ref={(node) => {
                if (node) tabRefs.current.set(entry.id, node);
                else tabRefs.current.delete(entry.id);
              }}
              type="button"
              role="tab"
              aria-selected={tab === entry.id}
              tabIndex={tab === entry.id ? 0 : -1}
              onClick={() => setTab(entry.id)}
              onKeyDown={(event) => onTabKey(event, index)}
              className={cn(
                "relative px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                tab === entry.id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {entry.label}
              {tab === entry.id ? (
                <motion.span
                  layoutId="request-tab-line"
                  className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-primary"
                  transition={
                    reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }
                  }
                />
              ) : null}
            </button>
          ))}
        </div>
        {tab !== "body" ? (
          <div role="tabpanel" aria-label={`${tab} rows`} className="flex flex-col gap-1.5">
            {activeRows.length > 0 ? (
              <div className={cn(ROW_GRID, "px-1 text-xs font-medium text-muted-foreground")}>
                <span aria-hidden="true" />
                <span>Key</span>
                <span>Value</span>
                <span aria-hidden="true" />
              </div>
            ) : null}
            {activeRows.map((row) => (
              <div key={row.id} className={ROW_GRID}>
                <input
                  type="checkbox"
                  checked={row.enabled}
                  onChange={() => updateRow(row.id, { enabled: !row.enabled })}
                  aria-label={`Enable ${row.key || "row"}`}
                  className="size-3.5 accent-primary"
                />
                <input
                  value={row.key}
                  onChange={(event) => updateRow(row.id, { key: event.target.value })}
                  placeholder="key"
                  aria-label="Key"
                  className="h-8 min-w-0 rounded-md border bg-background px-2 font-mono text-xs outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
                />
                <input
                  value={row.value}
                  onChange={(event) => updateRow(row.id, { value: event.target.value })}
                  placeholder="value"
                  aria-label="Value"
                  className="h-8 min-w-0 rounded-md border bg-background px-2 font-mono text-xs outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
                />
                <button
                  type="button"
                  onClick={() =>
                    setActiveRows((current) => current.filter((entry) => entry.id !== row.id))
                  }
                  aria-label={`Remove ${row.key || "row"}`}
                  className="grid size-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setActiveRows((current) => [...current, makeRow()])}
              className="inline-flex h-7 w-fit items-center gap-1 rounded-md border border-dashed px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Plus className="size-3" aria-hidden="true" />
              Add {tab === "params" ? "parameter" : "header"}
            </button>
          </div>
        ) : (
          <div role="tabpanel" aria-label="Request body">
            <label htmlFor={bodyId} className="sr-only">
              Request body
            </label>
            <textarea
              id={bodyId}
              value={body}
              onChange={(event) => setBody(event.target.value)}
              rows={6}
              placeholder="JSON body"
              className="w-full resize-y rounded-lg border bg-muted/20 px-2.5 py-2 font-mono text-xs leading-5 outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              GET requests ignore the body in this simulation.
            </p>
          </div>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {response ? (
          <motion.section
            key="response"
            aria-label="Response"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
            className="flex flex-col gap-1.5 rounded-xl border"
          >
            <div className="flex flex-wrap items-center gap-2 border-b bg-muted/30 px-3 py-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
                  statusTone(response.status),
                )}
              >
                <CheckCircle2 className="size-3" aria-hidden="true" />
                {response.status}
              </span>
              <span className="text-xs text-muted-foreground">{response.duration} ms</span>
              <span className="text-xs text-muted-foreground">
                {response.body.length} chars
              </span>
            </div>
            {response.body ? (
              <pre className="max-h-52 overflow-auto rounded-b-xl bg-muted/20 px-3 py-2 font-mono text-xs leading-5">
                {response.body}
              </pre>
            ) : (
              <p className="rounded-b-xl bg-muted/20 px-3 py-4 text-xs text-muted-foreground">
                No content. A {response.status} response has an empty body.
              </p>
            )}
          </motion.section>
        ) : null}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default ApiRequestBuilder;
