"use client";

import { useEffect, useState } from "react";

import { CodeBlockCopyButton } from "@/components/ui/code-block";
import {
  StreamingCode,
  StreamingCodeHeader,
  StreamingCodeStatus,
  StreamingCodeTitle,
} from "@/components/ui/streaming-code";
import { StreamingResponse } from "@/components/ui/streaming-response";

const split = (text: string) => text.match(/\S+\s*/g) ?? [];

const intro = split(
  "You can protect private pages in the App Router with a single middleware file:",
);
const steps = [
  "Create `middleware.ts` in the project root.",
  "Redirect to `/login` when the session cookie is missing.",
  "Limit it to private paths with the `matcher` config.",
].map(split);
const codeLines = [
  'import { NextResponse, type NextRequest } from "next/server";',
  "",
  "export function middleware(request: NextRequest) {",
  '  if (!request.cookies.has("session")) {',
  '    return NextResponse.redirect(new URL("/login", request.url));',
  "  }",
  "  return NextResponse.next();",
  "}",
  "",
  'export const config = { matcher: ["/dashboard/:path*"] };',
];
const outro = split("For more matcher patterns, read the ");
const linkText = split("Next.js middleware guide");
const docsUrl =
  "https://nextjs.org/docs/app/building-your-application/routing/middleware";

const codeStart = intro.length + steps.flat().length;
const codeEnd = codeStart + codeLines.length;
const total = codeEnd + outro.length + linkText.length;

const copyText = [
  intro.join(""),
  steps.map((step) => `- ${step.join("")}`).join("\n"),
  "```ts\n" + codeLines.join("\n") + "\n```",
  `${outro.join("")}[${linkText.join("")}](${docsUrl}).`,
].join("\n\n");

/* Odd segments sit between backticks, so a code span that is still
   streaming already renders as code instead of a stray backtick. */
function renderInline(text: string) {
  return text
    .split("`")
    .map((part, index) =>
      index % 2 ? <code key={index}>{part}</code> : part,
    );
}

export default function StreamingResponseDemo() {
  const [count, setCount] = useState(0);
  const streaming = count < total;

  useEffect(() => {
    if (!streaming) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const inCode = count >= codeStart && count < codeEnd;
    const id = window.setTimeout(
      () => setCount(reduce ? total : count + 1),
      reduce ? 0 : inCode ? 160 : 45,
    );
    return () => window.clearTimeout(id);
  }, [count, streaming]);

  let budget = count;
  const take = <T,>(items: T[]) => {
    const visible = items.slice(0, budget);
    budget = Math.max(0, budget - items.length);
    return visible;
  };
  const introShown = take(intro);
  const stepsShown = steps.map(take).filter((step) => step.length > 0);
  const codeShown = take(codeLines);
  const outroShown = take(outro);
  const linkShown = take(linkText);

  return (
    <StreamingResponse
      status={streaming ? "streaming" : "complete"}
      copyText={copyText}
      onRetry={() => setCount(0)}
      className="max-w-xl"
    >
      <p>{introShown.join("")}</p>
      {stepsShown.length > 0 ? (
        <ol>
          {stepsShown.map((step, index) => (
            <li key={index}>{renderInline(step.join(""))}</li>
          ))}
        </ol>
      ) : null}
      {codeShown.length > 0 ? (
        <StreamingCode
          code={codeShown.join("\n")}
          language="typescript"
          streaming={count < codeEnd}
          visibleLines={8}
        >
          <StreamingCodeHeader>
            <StreamingCodeTitle>middleware.ts</StreamingCodeTitle>
            <StreamingCodeStatus />
            <CodeBlockCopyButton className="rounded-full" />
          </StreamingCodeHeader>
        </StreamingCode>
      ) : null}
      {outroShown.length > 0 ? (
        <p>
          {outroShown.join("")}
          {linkShown.length > 0 ? (
            <a href={docsUrl} target="_blank" rel="noopener noreferrer">
              {linkShown.join("")}
            </a>
          ) : null}
          {streaming ? null : "."}
        </p>
      ) : null}
    </StreamingResponse>
  );
}
