"use client";

import { useEffect, useState } from "react";
import { RotateCcwIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeBlockCopyButton } from "@/components/ui/code-block";
import {
  StreamingCode,
  StreamingCodeHeader,
  StreamingCodeStatus,
  StreamingCodeTitle,
} from "@/components/ui/streaming-code";

const lines = [
  "export async function getInvoices(teamId: string) {",
  "  const response = await fetch(`/api/invoices?team=${teamId}`);",
  "  return response.json();",
  "  if (!response.ok) {",
  '    throw new Error("Could not load invoices");',
  "  }",
  "  const data = (await response.json()) as Invoice[];",
  "  return data.sort((a, b) => b.createdAt - a.createdAt);",
  "}",
];

const diff = { removed: [3], added: [4, 5, 6, 7, 8] };

export default function StreamingCodeDemo() {
  const [count, setCount] = useState(1);
  const streaming = count < lines.length;

  useEffect(() => {
    if (!streaming) return;
    const id = window.setTimeout(() => setCount((value) => value + 1), 260);
    return () => window.clearTimeout(id);
  }, [count, streaming]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <StreamingCode
        code={lines.slice(0, count).join("\n")}
        language="typescript"
        streaming={streaming}
        diff={diff}
      >
        <StreamingCodeHeader>
          <StreamingCodeTitle>lib/invoices.ts</StreamingCodeTitle>
          <Badge
            variant="outline"
            className="text-muted-foreground hidden font-mono font-normal tabular-nums sm:inline-flex"
          >
            <span className="text-success">+5</span>
            <span className="text-destructive">-1</span>
          </Badge>
          <StreamingCodeStatus />
          <CodeBlockCopyButton className="rounded-full" />
        </StreamingCodeHeader>
      </StreamingCode>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => setCount(1)}
      >
        <RotateCcwIcon />
        Replay
      </Button>
    </div>
  );
}
