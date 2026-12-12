"use client";

import { useEffect, useState } from "react";
import { CheckIcon, RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  CodeBlockCopyButton,
  CodeBlockLanguage,
} from "@/components/ui/code-block";
import { Spinner } from "@/components/ui/spinner";
import {
  StreamingCode,
  StreamingCodeHeader,
  StreamingCodeStatus,
  StreamingCodeTitle,
} from "@/components/ui/streaming-code";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const files = [
  {
    name: "components/theme-toggle.tsx",
    label: "theme-toggle.tsx",
    language: "tsx",
    lines: [
      '"use client";',
      "",
      'import { MoonIcon, SunIcon } from "lucide-react";',
      'import { useTheme } from "next-themes";',
      "",
      "export function ThemeToggle() {",
      "  const { resolvedTheme, setTheme } = useTheme();",
      '  const dark = resolvedTheme === "dark";',
      "  return (",
      '    <Button size="icon" onClick={() => setTheme(dark ? "light" : "dark")}>',
      "      {dark ? <SunIcon /> : <MoonIcon />}",
      "    </Button>",
      "  );",
      "}",
    ],
  },
  {
    name: "app/layout.tsx",
    label: "layout.tsx",
    language: "tsx",
    lines: [
      'import { ThemeProvider } from "next-themes";',
      "",
      "export default function RootLayout({ children }: Props) {",
      "  return (",
      '    <html lang="en" suppressHydrationWarning>',
      "      <body>",
      '        <ThemeProvider attribute="class">{children}</ThemeProvider>',
      "      </body>",
      "    </html>",
      "  );",
      "}",
    ],
  },
];

const offsets = files.map((_, index) =>
  files.slice(0, index).reduce((total, file) => total + file.lines.length, 0),
);
const total = offsets[files.length - 1] + files[files.length - 1].lines.length;

export default function StreamingCodeDemo() {
  const [count, setCount] = useState(1);
  const [tab, setTab] = useState(files[0].name);
  const streaming = count < total;
  const activeIndex = files.findIndex(
    (file, index) => count <= offsets[index] + file.lines.length,
  );

  useEffect(() => {
    if (!streaming) return;
    const id = window.setTimeout(() => setCount((value) => value + 1), 260);
    return () => window.clearTimeout(id);
  }, [count, streaming]);

  useEffect(() => {
    setTab(files[activeIndex].name);
  }, [activeIndex]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <Tabs value={tab} onValueChange={setTab} className="gap-2">
        <TabsList>
          {files.map((file, index) => {
            const written = Math.min(
              Math.max(count - offsets[index], 0),
              file.lines.length,
            );
            return (
              <TabsTrigger
                key={file.name}
                value={file.name}
                disabled={written === 0}
                className="px-2.5 font-mono text-xs"
              >
                {written === file.lines.length ? (
                  <CheckIcon aria-hidden="true" className="text-success size-3.5" />
                ) : (
                  <Spinner
                    aria-hidden="true"
                    className="size-3.5 motion-reduce:animate-none"
                  />
                )}
                {file.label}
              </TabsTrigger>
            );
          })}
        </TabsList>
        {files.map((file, index) => {
          const written = Math.max(count - offsets[index], 0);
          return (
            <TabsContent key={file.name} value={file.name}>
              <StreamingCode
                code={file.lines.slice(0, written).join("\n")}
                language={file.language}
                streaming={written < file.lines.length}
                visibleLines={10}
              >
                <StreamingCodeHeader>
                  <StreamingCodeTitle>{file.name}</StreamingCodeTitle>
                  <CodeBlockLanguage />
                  <StreamingCodeStatus />
                  <CodeBlockCopyButton className="rounded-full" />
                </StreamingCodeHeader>
              </StreamingCode>
            </TabsContent>
          );
        })}
      </Tabs>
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
