"use client";

import * as React from "react";
import {
  BellIcon,
  CircleDotIcon,
  SearchIcon,
  Trash2Icon,
  type LucideIcon,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import {
  Mention,
  MentionContent,
  MentionEmpty,
  MentionHint,
  MentionInput,
  MentionItem,
  MentionItemIcon,
  MentionList,
  MentionStatus,
  type MentionDataItem,
  type MentionTrigger,
} from "@/components/ui/mention";

const commands = [
  {
    value: "status",
    label: "status",
    arguments: [
      { name: "status", hint: "<status>", required: true, items: ["available", "busy", "away"] },
      { name: "until", hint: "[until]", items: ["30m", "1h", "4h", "today"], allowCustomValue: false },
    ],
  },
  {
    value: "remind",
    label: "remind",
    arguments: [
      { name: "when", hint: "<when>", required: true, items: ["tomorrow", "next week", "in 1 hour"] },
    ],
  },
  {
    value: "search",
    label: "search",
    arguments: [{ name: "query", hint: "<query>", required: true }],
  },
  { value: "clear", label: "clear" },
];

const details: Record<string, { icon: LucideIcon; description: string }> = {
  status: { icon: CircleDotIcon, description: "Set your status" },
  remind: { icon: BellIcon, description: "Create a reminder" },
  search: { icon: SearchIcon, description: "Search messages" },
  clear: { icon: Trash2Icon, description: "Clear the draft" },
};

const triggers: MentionTrigger[] = [
  { char: "/", boundary: "start", type: "command", items: commands },
];

export default function MentionSlashCommands() {
  const [last, setLast] = React.useState<string | null>(null);

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="mention-commands">Command</Label>
      <Mention
        triggers={triggers}
        highlight={false}
        onSelect={(value, info) =>
          setLast(["/" + value, ...Object.values(info.arguments)].join(" "))
        }
      >
        <MentionInput
          id="mention-commands"
          placeholder="Type / to run a command"
          className="font-mono"
        />
        <MentionHint className="font-mono" />
        <MentionStatus />
        <MentionContent className="w-60">
          <MentionEmpty>No matches.</MentionEmpty>
          <MentionList>
            {(state) =>
              (state.items as (MentionDataItem | string)[]).map((entry) => {
                const item =
                  typeof entry === "string"
                    ? { value: entry, label: entry }
                    : entry;
                const command = details[item.value];
                return (
                  <MentionItem key={item.value} value={item.value} label={item.label}>
                    {command ? (
                      <MentionItemIcon>
                        <command.icon />
                      </MentionItemIcon>
                    ) : null}
                    <span className={command ? "font-mono" : undefined}>
                      {command ? `/${item.label}` : item.label}
                    </span>
                    {command ? (
                      <span className="text-muted-foreground ms-auto truncate text-xs">
                        {command.description}
                      </span>
                    ) : null}
                  </MentionItem>
                );
              })
            }
          </MentionList>
        </MentionContent>
      </Mention>
      <p className="text-muted-foreground text-xs">
        {last ? (
          <>
            Ran <span className="text-foreground font-mono">{last}</span>
          </>
        ) : (
          "Tab accepts an argument, Enter runs the command."
        )}
      </p>
    </div>
  );
}
