"use client";

import { GlobeIcon, LinkIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Clipboard,
  ClipboardControl,
  ClipboardIndicator,
  ClipboardInput,
  ClipboardLabel,
  ClipboardTrigger,
} from "@/components/ui/clipboard";
import { InputGroupAddon } from "@/components/ui/input-group";

const people = ["AM", "JL", "RK"];

export default function ClipboardShareLink() {
  return (
    <div className="bg-card flex w-full max-w-md flex-col gap-4 rounded-xl border p-4 shadow-xs">
      <div className="flex items-start gap-3">
        <div className="bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-lg">
          <GlobeIcon className="size-4" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-0.5">
          <p className="text-sm font-medium">Share this board</p>
          <p className="text-muted-foreground text-xs">Anyone with the link can view and comment.</p>
        </div>
      </div>
      <Clipboard defaultValue="https://planner.app/b/q4-roadmap-2c8e">
        <ClipboardLabel className="sr-only">Board link</ClipboardLabel>
        <div className="flex gap-2">
          <ClipboardControl>
            <InputGroupAddon>
              <LinkIcon aria-hidden="true" />
            </InputGroupAddon>
            <ClipboardInput />
          </ClipboardControl>
          <ClipboardTrigger size="default" variant="default" className="min-w-26">
            {({ copied }) => (
              <>
                <ClipboardIndicator />
                {copied ? "Copied" : "Copy link"}
              </>
            )}
          </ClipboardTrigger>
        </div>
      </Clipboard>
      <div className="flex items-center justify-between">
        <div className="flex -space-x-2">
          {people.map((initials) => (
            <Avatar key={initials} className="ring-card size-7 ring-2">
              <AvatarFallback className="text-[0.65rem]">{initials}</AvatarFallback>
            </Avatar>
          ))}
        </div>
        <p className="text-muted-foreground text-xs">3 people have access</p>
      </div>
    </div>
  );
}
