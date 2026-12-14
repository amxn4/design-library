"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcwIcon, TerminalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ansiToLines, CodeBlockCopyButton } from "@/components/ui/code-block";
import {
  StreamingCode,
  StreamingCodeHeader,
  StreamingCodeStatus,
  StreamingCodeTitle,
} from "@/components/ui/streaming-code";

const output = [
  "\x1b[90m$\x1b[0m pnpm test --run",
  "",
  "\x1b[1m RUN \x1b[0m v2.1.4 /acme/web",
  "",
  " \x1b[32m✓\x1b[0m lib/format.test.ts \x1b[90m(6 tests) 12ms\x1b[0m",
  " \x1b[32m✓\x1b[0m lib/rate-limit.test.ts \x1b[90m(4 tests) 9ms\x1b[0m",
  " \x1b[32m✓\x1b[0m hooks/use-debounce.test.ts \x1b[90m(3 tests) 31ms\x1b[0m",
  " \x1b[33m↓\x1b[0m app/checkout.test.ts \x1b[90m(2 tests | 2 skipped)\x1b[0m",
  " \x1b[32m✓\x1b[0m components/search.test.tsx \x1b[90m(8 tests) 84ms\x1b[0m",
  "",
  " \x1b[1mTest Files\x1b[0m  \x1b[32m4 passed\x1b[0m \x1b[90m| 1 skipped (5)\x1b[0m",
  " \x1b[1m     Tests\x1b[0m  \x1b[32m21 passed\x1b[0m \x1b[90m| 2 skipped (23)\x1b[0m",
  " \x1b[1m  Duration\x1b[0m  1.42s",
];

export default function StreamingCodeDemo() {
  const [count, setCount] = useState(1);
  const streaming = count < output.length;
  const lines = useMemo(
    () => ansiToLines(output.slice(0, count).join("\n")),
    [count],
  );

  useEffect(() => {
    if (!streaming) return;
    const id = window.setTimeout(() => setCount((value) => value + 1), 260);
    return () => window.clearTimeout(id);
  }, [count, streaming]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <StreamingCode
        lines={lines}
        label="Terminal output"
        streaming={streaming}
        showLineNumbers={false}
        visibleLines={9}
      >
        <StreamingCodeHeader>
          <StreamingCodeTitle icon={<TerminalIcon aria-hidden="true" />}>
            Terminal
          </StreamingCodeTitle>
          <StreamingCodeStatus labels={{ streaming: "Running", complete: "Done" }} />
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
