"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, Check, Regex } from "lucide-react";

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

const FLAGS = [
  { id: "g", label: "global", hint: "Find every match" },
  { id: "i", label: "insensitive", hint: "Ignore case" },
  { id: "m", label: "multiline", hint: "^ and $ per line" },
  { id: "s", label: "dotall", hint: "Dot matches newlines" },
  { id: "u", label: "unicode", hint: "Unicode mode" },
] as const;

export type RegexMatch = {
  /** Offset of the match in the test text. */
  index: number;
  /** Matched substring. */
  text: string;
  /** Capture groups; unmatched groups are empty strings. */
  groups: string[];
};

export type RegexTesterProps = React.ComponentProps<"div"> & {
  /** Initial pattern. @default "" */
  defaultPattern?: string;
  /** Initial flags, e.g. "gi". @default "g" */
  defaultFlags?: string;
  /** Initial text to test. @default "" */
  defaultText?: string;
  /** Initial replacement template. @default "" */
  defaultReplacement?: string;
  /** Heading. @default "Regex tester" */
  title?: string;
  /** Short sentence under the heading. */
  description?: string;
};

function collectMatches(pattern: string, flags: string, text: string): RegexMatch[] {
  if (!pattern) return [];
  const regex = new RegExp(pattern, flags);
  const matches: RegexMatch[] = [];
  let result = regex.exec(text);
  let guard = 0;
  while (result && guard < 500) {
    matches.push({
      index: result.index,
      text: result[0],
      groups: result.slice(1).map((group) => group ?? ""),
    });
    if (!flags.includes("g")) break;
    if (result[0] === "") regex.lastIndex += 1;
    result = regex.exec(text);
    guard += 1;
  }
  return matches;
}

/**
 * A regex tester with live validation, flag toggles, highlighted matches, a
 * match list with capture groups and a replacement preview. All content is
 * supplied by props; animations are skipped when reduced motion is requested.
 *
 * @requires react, motion/react, lucide-react
 */
export function RegexTester({
  defaultPattern = "",
  defaultFlags = "g",
  defaultText = "",
  defaultReplacement = "",
  title = "Regex tester",
  description,
  className,
  ...props
}: RegexTesterProps) {
  const reduce = useHydratedReducedMotion();
  const [pattern, setPattern] = React.useState(defaultPattern);
  const [flags, setFlags] = React.useState<string[]>(() => defaultFlags.split(""));
  const [text, setText] = React.useState(defaultText);
  const [replacement, setReplacement] = React.useState(defaultReplacement);
  const [tab, setTab] = React.useState<"matches" | "replace">("matches");
  const tabRefs = React.useRef(new Map<string, HTMLButtonElement>());

  const flagString = [...new Set(flags)].sort().join("");
  const result = React.useMemo(() => {
    if (!pattern) return { error: "", matches: [] as RegexMatch[], replaced: text };
    try {
      const regex = new RegExp(pattern, flagString);
      return {
        error: "",
        matches: collectMatches(pattern, flagString, text),
        replaced: text.replace(regex, replacement),
      };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : "Invalid expression",
        matches: [] as RegexMatch[],
        replaced: text,
      };
    }
  }, [pattern, flagString, replacement, text]);

  const segments = React.useMemo(() => {
    const nodes: { text: string; match: boolean; key: string }[] = [];
    let cursor = 0;
    result.matches.forEach((match, index) => {
      if (match.index > cursor) {
        nodes.push({ text: text.slice(cursor, match.index), match: false, key: `plain-${index}` });
      }
      nodes.push({ text: match.text, match: true, key: `match-${index}` });
      cursor = match.index + match.text.length;
    });
    if (cursor < text.length) nodes.push({ text: text.slice(cursor), match: false, key: "plain-end" });
    return nodes;
  }, [result.matches, text]);

  const toggleFlag = (id: string) => {
    setFlags((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id],
    );
  };

  const onTabKey = (event: React.KeyboardEvent, id: "matches" | "replace") => {
    const next =
      event.key === "Home"
        ? "matches"
        : event.key === "End"
          ? "replace"
          : event.key === "ArrowLeft" || event.key === "ArrowRight"
            ? id === "matches"
              ? "replace"
              : "matches"
            : null;
    if (!next) return;
    event.preventDefault();
    setTab(next);
    tabRefs.current.get(next)?.focus();
  };

  return (
    <div
      data-slot="regex-tester"
      data-matches={result.matches.length}
      className={cn(
        "flex w-full max-w-4xl flex-col gap-4 rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6",
        className,
      )}
      {...props}
    >
      <header className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <Regex className="size-4" aria-hidden="true" />
            </span>
            <h2 className="min-w-0 text-lg font-semibold tracking-[-0.01em]">{title}</h2>
          </div>
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
              result.error
                ? "bg-destructive/10 text-destructive"
                : "bg-muted text-muted-foreground",
            )}
          >
            {result.error ? (
              <AlertCircle className="size-3" aria-hidden="true" />
            ) : (
              <Check className="size-3" aria-hidden="true" />
            )}
            {result.matches.length} match{result.matches.length === 1 ? "" : "es"}
          </span>
        </div>
        {description ? (
          <p className="text-sm leading-5 text-muted-foreground sm:pl-12">{description}</p>
        ) : null}
      </header>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-muted-foreground" aria-hidden="true">/</span>
          <label htmlFor="regex-pattern" className="sr-only">Regular expression</label>
          <input
            id="regex-pattern"
            value={pattern}
            onChange={(event) => setPattern(event.target.value)}
            aria-invalid={Boolean(result.error)}
            aria-describedby={result.error ? "regex-error" : undefined}
            placeholder="Type a regular expression"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            className={cn(
              "h-9 min-w-0 flex-1 rounded-lg border bg-background px-2.5 font-mono text-xs outline-none transition-colors placeholder:font-sans placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring sm:text-sm",
              result.error && "border-destructive",
            )}
          />
          <span className="text-sm text-muted-foreground" aria-hidden="true">/</span>
          <span className="min-w-10 rounded-md bg-muted px-1.5 py-0.5 text-center font-mono text-xs">
            {flagString || "—"}
          </span>
        </div>

        <div role="group" aria-label="Regex flags" className="flex flex-wrap gap-1.5">
          {FLAGS.map((flag) => {
            const on = flags.includes(flag.id);
            return (
              <label
                key={flag.id}
                title={flag.hint}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                  on
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:bg-muted",
                )}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={on}
                  onChange={() => toggleFlag(flag.id)}
                />
                <span className="font-mono">{flag.id}</span>
                {flag.label}
              </label>
            );
          })}
        </div>

        {result.error ? (
          <p id="regex-error" role="alert" className="rounded-lg bg-destructive/10 px-2.5 py-1.5 font-mono text-xs text-destructive">
            {result.error}
          </p>
        ) : null}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="regex-text" className="text-xs font-medium text-muted-foreground">
            Test text
          </label>
          <textarea
            id="regex-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={7}
            placeholder="Paste or type the text to test"
            className="resize-y rounded-xl border bg-background px-3 py-2 text-sm leading-6 outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
          />
          <div className="min-h-24 rounded-xl border bg-muted/30 px-3 py-2 text-sm leading-6">
            {segments.length === 0 ? (
              <span className="text-muted-foreground">Matches will be highlighted here.</span>
            ) : (
              segments.map((segment) =>
                segment.match ? (
                  <mark
                    key={segment.key}
                    className="rounded-sm bg-primary/20 px-0.5 py-px text-foreground"
                  >
                    {segment.text}
                  </mark>
                ) : (
                  <React.Fragment key={segment.key}>{segment.text}</React.Fragment>
                ),
              )
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <div role="tablist" aria-label="Result view" className="flex rounded-lg border bg-muted/40 p-0.5 text-xs font-medium">
            {(["matches", "replace"] as const).map((id) => (
              <button
                key={id}
                ref={(node) => {
                  if (node) tabRefs.current.set(id, node);
                  else tabRefs.current.delete(id);
                }}
                type="button"
                role="tab"
                id={`regex-tab-${id}`}
                aria-selected={tab === id}
                aria-controls={`regex-panel-${id}`}
                tabIndex={tab === id ? 0 : -1}
                onClick={() => setTab(id)}
                onKeyDown={(event) => onTabKey(event, id)}
                className={cn(
                  "flex-1 rounded-md px-2 py-1 capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  tab === id ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {id}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {tab === "matches" ? (
              <motion.div
                key="matches"
                role="tabpanel"
                id="regex-panel-matches"
                aria-labelledby="regex-tab-matches"
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.18, ease: EASE }}
                className="flex min-h-52 flex-col gap-1.5 rounded-xl border bg-background p-2"
              >
                {result.matches.length === 0 ? (
                  <p className="m-auto max-w-56 text-center text-sm text-muted-foreground">
                    {result.error ? "Fix the expression to see matches." : "No match in this text."}
                  </p>
                ) : (
                  <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto">
                    {result.matches.map((match, index) => (
                      <li
                        key={`${match.index}-${index}`}
                        className="flex items-start justify-between gap-2 rounded-lg border px-2.5 py-1.5"
                      >
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="truncate font-mono text-xs font-medium">
                            {match.text || "(empty)"}
                          </span>
                          {match.groups.length > 0 ? (
                            <span className="truncate text-xs text-muted-foreground">
                              groups: {match.groups.map((group) => `“${group}”`).join(", ")}
                            </span>
                          ) : null}
                        </span>
                        <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
                          @{match.index}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="replace"
                role="tabpanel"
                id="regex-panel-replace"
                aria-labelledby="regex-tab-replace"
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.18, ease: EASE }}
                className="flex min-h-52 flex-col gap-2 rounded-xl border bg-background p-2.5"
              >
                <label htmlFor="regex-replacement" className="text-xs font-medium text-muted-foreground">
                  Replacement
                </label>
                <input
                  id="regex-replacement"
                  value={replacement}
                  onChange={(event) => setReplacement(event.target.value)}
                  placeholder="Use $1, $2 or $&"
                  className="h-8 rounded-lg border bg-background px-2 font-mono text-xs outline-none transition-colors placeholder:font-sans placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-ring"
                />
                <div className="flex-1 overflow-auto rounded-lg bg-muted/30 px-3 py-2 text-sm leading-6">
                  {result.replaced || <span className="text-muted-foreground">The result appears here.</span>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {result.error
          ? "The expression is invalid."
          : `${result.matches.length} matches found.`}
      </p>
    </div>
  );
}

export default RegexTester;
