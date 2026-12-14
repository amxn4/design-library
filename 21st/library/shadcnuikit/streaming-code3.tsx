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
  'import { NextResponse, type NextRequest } from "next/server";',
  "",
  "export function middleware(request: NextRequest) {",
  '  const session = request.cookies.get("session")?.value;',
  "  if (!session) {",
  '    return NextResponse.redirect(new URL("/login", request.url));',
  "  }",
  "  return NextResponse.next();",
  "}",
  "",
  "export const config = {",
  '  matcher: ["/dashboard/:path*", "/settings/:path*"],',
  "};",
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
        highlightedLines={[4, 5, 6, 7]}
      >
        <StreamingCodeHeader>
          <StreamingCodeTitle>middleware.ts</StreamingCodeTitle>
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
