"use client";

import * as React from "react";
import {
  ChevronDownIcon,
  FileCodeIcon,
  FileJsonIcon,
  FilesIcon,
  FileTextIcon,
  FolderIcon,
  GitBranchIcon,
  SearchIcon,
  SquareTerminalIcon,
  XIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
  createResizableController,
} from "@/components/ui/resizable-panels";
import { cn } from "@/lib/utils";

const tree = [
  { name: "app", depth: 0, icon: FolderIcon },
  { name: "layout.tsx", depth: 1, icon: FileCodeIcon },
  { name: "page.tsx", depth: 1, icon: FileCodeIcon, active: true },
  { name: "components", depth: 0, icon: FolderIcon },
  { name: "header.tsx", depth: 1, icon: FileCodeIcon },
  { name: "pricing-card.tsx", depth: 1, icon: FileCodeIcon },
  { name: "package.json", depth: 0, icon: FileJsonIcon },
  { name: "README.md", depth: 0, icon: FileTextIcon },
];

const code = [
  [{ text: "import", tone: "keyword" }, { text: " { Header } " }, { text: "from", tone: "keyword" }, { text: ' "@/components/header"', tone: "string" }],
  [{ text: "import", tone: "keyword" }, { text: " { PricingCard } " }, { text: "from", tone: "keyword" }, { text: ' "@/components/pricing-card"', tone: "string" }],
  [],
  [{ text: "export default function", tone: "keyword" }, { text: " Page", tone: "fn" }, { text: "() {" }],
  [{ text: "  return", tone: "keyword" }, { text: " (" }],
  [{ text: "    <main", tone: "fn" }, { text: " className", tone: "muted" }, { text: '="container"', tone: "string" }, { text: ">", tone: "fn" }],
  [{ text: "      <Header", tone: "fn" }, { text: " />", tone: "fn" }],
  [{ text: "      <PricingCard", tone: "fn" }, { text: " plan", tone: "muted" }, { text: '="pro"', tone: "string" }, { text: " />", tone: "fn" }],
  [{ text: "    </main>", tone: "fn" }],
  [{ text: "  )" }],
  [{ text: "}" }],
];

const tones: Record<string, string> = {
  keyword: "text-foreground font-semibold",
  string: "text-muted-foreground",
  fn: "text-foreground",
  muted: "text-muted-foreground/70",
};

const output = [
  "$ pnpm dev",
  "  ▲ Next.js 16.0.0",
  "  - Local: http://localhost:3000",
  "  ✓ Ready in 1.2s",
  "  ✓ Compiled /page in 312ms",
];

export default function ResizableIdeDemo() {
  const [workbench] = React.useState(createResizableController);
  const [editor] = React.useState(createResizableController);
  const [explorerOpen, setExplorerOpen] = React.useState(true);
  const [terminalOpen, setTerminalOpen] = React.useState(true);

  return (
    <div className="bg-background flex h-[30rem] w-full overflow-hidden rounded-lg border font-mono text-xs">
      <div className="bg-muted/40 flex w-11 shrink-0 flex-col items-center gap-1 border-r py-2">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Toggle explorer"
          aria-pressed={explorerOpen}
          className={cn(explorerOpen && "bg-accent text-accent-foreground")}
          onClick={() =>
            explorerOpen
              ? workbench.collapse("ide-explorer")
              : workbench.expand("ide-explorer")
          }
        >
          <FilesIcon />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Search">
          <SearchIcon />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Source control">
          <GitBranchIcon />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Toggle terminal"
          aria-pressed={terminalOpen}
          className={cn(
            "mt-auto",
            terminalOpen && "bg-accent text-accent-foreground",
          )}
          onClick={() =>
            terminalOpen
              ? editor.collapse("ide-terminal")
              : editor.expand("ide-terminal")
          }
        >
          <SquareTerminalIcon />
        </Button>
      </div>
      <ResizableGroup
        controller={workbench}
        onLayoutChange={(layout) => setExplorerOpen(layout[0] > 0)}
        className="min-w-0 flex-1"
      >
        <ResizablePane
          id="ide-explorer"
          defaultSize={26}
          minSize="140px"
          maxSize={45}
          collapsible
        >
          <div className="flex h-full flex-col">
            <div className="text-muted-foreground flex h-9 shrink-0 items-center px-3 font-sans text-[0.7rem] font-medium tracking-wide uppercase">
              Explorer
            </div>
            <ul className="flex flex-col gap-px px-1.5 pb-2">
              {tree.map((item) => (
                <li key={item.name}>
                  <div
                    className={cn(
                      "text-muted-foreground flex h-7 items-center gap-1.5 rounded-md pr-2",
                      item.depth === 0 ? "pl-2" : "pl-6",
                      item.active && "bg-accent text-accent-foreground",
                    )}
                  >
                    {item.icon === FolderIcon && (
                      <ChevronDownIcon className="size-3 shrink-0" />
                    )}
                    <item.icon className="size-3.5 shrink-0" />
                    <span className="truncate">{item.name}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </ResizablePane>
        <ResizableDivider aria-label="Resize explorer" />
        <ResizablePane minSize={40}>
          <ResizableGroup
            orientation="vertical"
            controller={editor}
            onLayoutChange={(layout) => setTerminalOpen(layout[1] > 0)}
          >
            <ResizablePane defaultSize={65} minSize={30}>
              <div className="flex h-full flex-col">
                <div className="bg-muted/40 flex h-9 shrink-0 items-end border-b">
                  <div className="bg-background -mb-px flex h-9 items-center gap-2 border-r border-b border-b-transparent px-3">
                    <FileCodeIcon className="size-3.5" />
                    <span>page.tsx</span>
                    <XIcon className="text-muted-foreground size-3" />
                  </div>
                </div>
                <div className="min-h-0 flex-1 overflow-auto py-2">
                  {code.map((line, index) => (
                    <div key={index} className="flex leading-6 whitespace-pre">
                      <span className="text-muted-foreground/60 w-10 shrink-0 pr-3 text-right select-none">
                        {index + 1}
                      </span>
                      <span>
                        {line.map((token, tokenIndex) => (
                          <span
                            key={tokenIndex}
                            className={token.tone ? tones[token.tone] : undefined}
                          >
                            {token.text}
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </ResizablePane>
            <ResizableDivider aria-label="Resize terminal" />
            <ResizablePane
              id="ide-terminal"
              defaultSize={35}
              minSize={20}
              collapsible
            >
              <div className="flex h-full flex-col">
                <div className="flex h-9 shrink-0 items-center justify-between gap-2 px-3">
                  <span className="text-muted-foreground font-sans text-[0.7rem] font-medium tracking-wide uppercase">
                    Terminal
                  </span>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Close terminal"
                    onClick={() => editor.collapse("ide-terminal")}
                  >
                    <XIcon />
                  </Button>
                </div>
                <div className="min-h-0 flex-1 overflow-auto px-3 pb-2">
                  {output.map((line) => (
                    <div
                      key={line}
                      className={cn(
                        "leading-5 whitespace-pre",
                        line.includes("✓") ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </ResizablePane>
          </ResizableGroup>
        </ResizablePane>
      </ResizableGroup>
    </div>
  );
}
