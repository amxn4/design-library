"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import {
  CheckCircle2,
  Circle,
  CircleSlash,
  Loader2,
  Play,
  Search,
  Square,
  XCircle,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

export type TestStatus = "passed" | "failed" | "skipped";

export type TestCase = {
  id: string;
  name: string;
  status: TestStatus;
  /** Duration in milliseconds, as reported by the last run. */
  duration: number;
  /** Failure message shown when the row is expanded. */
  error?: string;
};

export type TestSuite = {
  id: string;
  name: string;
  /** File path shown under the suite name. */
  file: string;
  tests: TestCase[];
};

export type TestRunnerProps = React.ComponentProps<"div"> & {
  /** Suites and their test cases. */
  suites: TestSuite[];
  /** Heading. @default "Test runner" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
  /** Called when a simulated run finishes. */
  onRun?: (result: {
    passed: number;
    failed: number;
    skipped: number;
    elapsedMs: number;
  }) => void;
};

type Filter = "all" | "failed";
type RunStatus = TestStatus | "pending" | "running";

const STATUS_META: Record<
  TestStatus,
  { icon: React.ComponentType<React.SVGProps<SVGSVGElement>>; tone: string }
> = {
  passed: { icon: CheckCircle2, tone: "text-primary" },
  failed: { icon: XCircle, tone: "text-destructive" },
  skipped: { icon: CircleSlash, tone: "text-muted-foreground" },
};

/**
 * A test runner view listing suites and cases with pass, fail and skip counts.
 * It can simulate a run (with cancel), search by name, filter failures and
 * expand a failure message. All content arrives through props.
 *
 * @requires react, lucide-react
 */
export function TestRunner({
  suites,
  title = "Test runner",
  description,
  onRun,
  className,
  ...props
}: TestRunnerProps) {
  const allTests = React.useMemo(
    () => suites.flatMap((suite) => suite.tests),
    [suites],
  );
  const [results, setResults] = React.useState<Record<string, TestStatus>>(() =>
    Object.fromEntries(allTests.map((test) => [test.id, test.status])),
  );
  const [done, setDone] = React.useState<Record<string, boolean>>({});
  const [running, setRunning] = React.useState(false);
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<Filter>("all");
  const [query, setQuery] = React.useState("");
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const [elapsed, setElapsed] = React.useState<number | null>(null);
  const timer = React.useRef<number | null>(null);
  const cancelled = React.useRef(false);
  const filterRefs = React.useRef<Record<Filter, HTMLButtonElement | null>>({
    all: null,
    failed: null,
  });

  React.useEffect(() => {
    setResults(Object.fromEntries(allTests.map((test) => [test.id, test.status])));
    setDone({});
    setElapsed(null);
  }, [allTests]);

  React.useEffect(
    () => () => {
      cancelled.current = true;
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const passed = Object.values(results).filter((status) => status === "passed").length;
  const failed = Object.values(results).filter((status) => status === "failed").length;
  const skipped = Object.values(results).filter((status) => status === "skipped").length;
  const duration = allTests.reduce((sum, test) => sum + test.duration, 0);

  const displayStatus = (test: TestCase): RunStatus => {
    if (!running) return results[test.id] ?? test.status;
    if (activeId === test.id) return "running";
    if (done[test.id]) return results[test.id] ?? test.status;
    return "pending";
  };

  const stop = () => {
    cancelled.current = true;
    if (timer.current !== null) window.clearTimeout(timer.current);
    setRunning(false);
    setActiveId(null);
  };

  const run = () => {
    if (allTests.length === 0 || running) return;
    cancelled.current = false;
    setRunning(true);
    setDone({});
    setExpanded(null);
    setElapsed(null);
    const started = Date.now();
    let index = 0;

    const step = () => {
      if (cancelled.current) return;
      const test = allTests[index];
      if (!test) {
        const finished = Date.now() - started;
        setRunning(false);
        setActiveId(null);
        setElapsed(finished);
        onRun?.({ passed, failed, skipped, elapsedMs: finished });
        return;
      }
      setActiveId(test.id);
      timer.current = window.setTimeout(() => {
        if (cancelled.current) return;
        setDone((current) => ({ ...current, [test.id]: true }));
        index += 1;
        step();
      }, 160);
    };
    step();
  };

  const selectFilter = (next: Filter) => {
    setFilter(next);
    filterRefs.current[next]?.focus();
  };

  const onFilterKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const keys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const first = event.key === "ArrowLeft" || event.key === "ArrowUp" || event.key === "Home";
    selectFilter(first ? "all" : "failed");
  };

  const visibleSuites = suites
    .map((suite) => ({
      ...suite,
      tests: suite.tests.filter((test) => {
        const status = results[test.id] ?? test.status;
        if (filter === "failed" && status !== "failed") return false;
        const needle = query.trim().toLowerCase();
        return needle.length === 0 || test.name.toLowerCase().includes(needle);
      }),
    }))
    .filter((suite) => suite.tests.length > 0);

  return (
    <div
      data-slot="test-runner"
      data-running={running}
      data-passed={passed}
      data-failed={failed}
      data-skipped={skipped}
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
          <p className="text-sm text-muted-foreground">
            {allTests.length} tests in {suites.length} suites
          </p>
        </div>
        {running ? (
          <button
            type="button"
            onClick={stop}
            className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Square className="size-3.5" aria-hidden="true" />
            Cancel run
          </button>
        ) : (
          <button
            type="button"
            onClick={run}
            disabled={allTests.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <Play className="size-3.5" aria-hidden="true" />
            Run all
          </button>
        )}
      </header>

      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "Passed", value: passed, tone: "text-primary" },
          { label: "Failed", value: failed, tone: failed > 0 ? "text-destructive" : "text-foreground" },
          { label: "Skipped", value: skipped, tone: "text-muted-foreground" },
          { label: "Duration", value: `${elapsed ?? duration} ms`, tone: "text-foreground" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border bg-background px-3 py-2">
            <dt className="text-xs font-medium text-muted-foreground">{stat.label}</dt>
            <dd className={cn("text-lg font-semibold tabular-nums", stat.tone)}>{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center gap-2">
        <div
          role="radiogroup"
          aria-label="Filter tests by status"
          className="flex rounded-lg border bg-muted/40 p-0.5"
        >
          {([
            ["all", `All ${allTests.length}`],
            ["failed", `Failed ${failed}`],
          ] as const).map(([value, label]) => {
            const selected = filter === value;
            return (
              <button
                key={value}
                ref={(element) => {
                  filterRefs.current[value] = element;
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectFilter(value)}
                onKeyDown={onFilterKeyDown}
                className={cn(
                  "rounded-md px-2.5 py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
        <label className="relative ml-auto min-w-44 flex-1 sm:max-w-64">
          <span className="sr-only">Search tests</span>
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tests"
            className="w-full rounded-lg border bg-background py-1.5 pl-8 pr-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
      </div>

      <div className="flex flex-col gap-2">
        {visibleSuites.map((suite) => {
          return (
            <section key={suite.id} aria-label={suite.name} className="overflow-hidden rounded-xl border">
              <div className="border-b bg-muted/40 px-3 py-2">
                <h3 className="truncate text-sm font-semibold">{suite.name}</h3>
                <p className="truncate font-mono text-xs text-muted-foreground">{suite.file}</p>
              </div>
              <ul className="flex flex-col">
                {suite.tests.map((test) => {
                  const status = displayStatus(test);
                  const meta =
                    status === "pending" || status === "running" ? null : STATUS_META[status];
                  const Icon = meta?.icon ?? (status === "running" ? Loader2 : Circle);
                  const open = expanded === test.id;
                  const errorId = test.error ? `${test.id}-error` : undefined;
                  const content = (
                    <>
                      <Icon
                        className={cn(
                          "size-4 shrink-0",
                          status === "running" &&
                            "animate-spin text-primary motion-reduce:animate-none",
                          status === "pending" && "text-muted-foreground/50",
                          meta?.tone,
                        )}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1 break-words text-sm">{test.name}</span>
                      <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                        {test.duration} ms
                      </span>
                    </>
                  );
                  return (
                    <li key={test.id} className="border-b last:border-b-0">
                      {test.error ? (
                        <button
                          type="button"
                          onClick={() => setExpanded(open ? null : test.id)}
                          aria-expanded={open}
                          aria-controls={errorId}
                          className="flex w-full items-center gap-2 px-3 py-1.5 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                        >
                          {content}
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 px-3 py-1.5">{content}</div>
                      )}
                      {open && test.error ? (
                        <p
                          id={errorId}
                          className="border-t bg-muted/30 px-3 py-2 font-mono text-xs leading-5 text-muted-foreground"
                        >
                          {test.error}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        {visibleSuites.length === 0 ? (
          <p className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
            No tests match the current filter.
          </p>
        ) : null}
      </div>

      <p className="text-xs text-muted-foreground">
        {running
          ? "Running the suite…"
          : elapsed !== null
            ? `Last run finished in ${elapsed} ms.`
            : "Ready to run."}
        {failed > 0 && !running ? " Select a failed test to read its message." : ""}
      </p>
      <p className="sr-only" aria-live="polite">
        {running
          ? "Test run started."
          : elapsed !== null
            ? `Run finished with ${passed} passed and ${failed} failed.`
            : ""}
      </p>
    </div>
  );
}

export default TestRunner;
