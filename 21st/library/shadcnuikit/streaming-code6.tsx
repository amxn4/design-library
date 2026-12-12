"use client";

import { useEffect, useState } from "react";
import { CheckIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { CodeBlockCopyButton } from "@/components/ui/code-block";
import {
  StreamingCode,
  StreamingCodeActions,
  StreamingCodeHeader,
  StreamingCodeStatus,
  StreamingCodeTitle,
} from "@/components/ui/streaming-code";

const filename = "lib/rate-limit.ts";

const lines = [
  "const hits = new Map<string, number[]>();",
  "",
  "export function rateLimit(key: string, limit = 10, windowMs = 60_000) {",
  "  const now = Date.now();",
  "  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);",
  "  if (recent.length >= limit) {",
  "    return { ok: false, retryAfter: windowMs - (now - recent[0]) };",
  "  }",
  "  hits.set(key, [...recent, now]);",
  "  return { ok: true, remaining: limit - recent.length - 1 };",
  "}",
];

export default function StreamingCodeDemo() {
  const [count, setCount] = useState(1);
  const [decision, setDecision] = useState<"applied" | "rejected" | null>(
    null,
  );
  const streaming = count < lines.length;

  useEffect(() => {
    if (!streaming) return;
    const id = window.setTimeout(() => setCount((value) => value + 1), 260);
    return () => window.clearTimeout(id);
  }, [count, streaming]);

  const replay = () => {
    setDecision(null);
    setCount(1);
  };

  return (
    <div className="w-full max-w-xl">
      <StreamingCode
        code={lines.slice(0, count).join("\n")}
        language="typescript"
        streaming={streaming}
      >
        <StreamingCodeHeader>
          <StreamingCodeTitle>{filename}</StreamingCodeTitle>
          <StreamingCodeStatus />
          <CodeBlockCopyButton className="rounded-full" />
        </StreamingCodeHeader>
        <StreamingCodeActions>
          {decision ? (
            <>
              <span className="text-muted-foreground">
                {decision === "applied"
                  ? `Applied to ${filename}`
                  : "Changes rejected"}
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto"
                onClick={replay}
              >
                <RotateCcwIcon />
                Replay
              </Button>
            </>
          ) : (
            <>
              <span className="text-muted-foreground truncate">
                New file, 11 lines
              </span>
              <Button
                variant="outline"
                size="sm"
                className="ml-auto"
                onClick={() => setDecision("rejected")}
              >
                <XIcon />
                Reject
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setDecision("applied");
                  toast.success("Changes applied", {
                    description: `${filename} was created.`,
                  });
                }}
              >
                <CheckIcon />
                Apply
              </Button>
            </>
          )}
        </StreamingCodeActions>
      </StreamingCode>
    </div>
  );
}
