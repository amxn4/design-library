"use client";

import * as React from "react";

import {
  Clipboard,
  ClipboardIndicator,
  ClipboardTrigger,
  ClipboardValueText,
} from "@/components/ui/clipboard";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const commands = {
  npm: "npm install @acme/charts",
  pnpm: "pnpm add @acme/charts",
  yarn: "yarn add @acme/charts",
  bun: "bun add @acme/charts",
};

type Manager = keyof typeof commands;

export default function ClipboardInstallCommand() {
  const [manager, setManager] = React.useState<Manager>("pnpm");

  return (
    <Tabs
      value={manager}
      onValueChange={(next) => setManager(next as Manager)}
      className="bg-muted/40 w-full max-w-md gap-0 overflow-hidden rounded-xl border"
    >
      <div className="flex items-center justify-between border-b px-2 py-1.5">
        <TabsList variant="line" className="h-7">
          {(Object.keys(commands) as Manager[]).map((key) => (
            <TabsTrigger key={key} value={key} className="px-2 text-xs">
              {key}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <Clipboard
        value={commands[manager]}
        aria-label="Install command"
        className="flex-row items-center gap-2 py-3 pr-2 pl-4"
      >
        <code className="flex min-w-0 flex-1 gap-2 font-mono text-sm">
          <span className="text-muted-foreground select-none">$</span>
          <ClipboardValueText />
        </code>
        <ClipboardTrigger variant="ghost" size="icon-sm" aria-label="Copy install command">
          <ClipboardIndicator />
        </ClipboardTrigger>
      </Clipboard>
    </Tabs>
  );
}
