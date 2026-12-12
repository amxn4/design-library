"use client";

import { useEffect, useState } from "react";
import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  CodeBlockCopyButton,
  CodeBlockLanguage,
} from "@/components/ui/code-block";
import {
  StreamingCode,
  StreamingCodeHeader,
  StreamingCodeStatus,
  StreamingCodeTitle,
} from "@/components/ui/streaming-code";

const lines = [
  'import { clsx, type ClassValue } from "clsx";',
  'import { twMerge } from "tailwind-merge";',
  "",
  "export function cn(...inputs: ClassValue[]) {",
  "  return twMerge(clsx(inputs));",
  "}",
  "",
  "export function formatBytes(bytes: number) {",
  '  const units = ["B", "KB", "MB", "GB"];',
  "  let index = 0;",
  "  while (bytes >= 1024 && index < units.length - 1) {",
  "    bytes /= 1024;",
  "    index += 1;",
  "  }",
  "  return `${bytes.toFixed(1)} ${units[index]}`;",
  "}",
];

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
        visibleLines={10}
      >
        <StreamingCodeHeader>
          <StreamingCodeTitle>lib/utils.ts</StreamingCodeTitle>
          <CodeBlockLanguage />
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
