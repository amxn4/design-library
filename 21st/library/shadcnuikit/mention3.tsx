"use client";

import { FileTextIcon, HashIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import {
  Mention,
  MentionContent,
  MentionEmpty,
  MentionGroup,
  MentionGroupLabel,
  MentionInput,
  MentionItem,
  MentionItemIcon,
  MentionList,
  MentionStatus,
  type MentionTrigger,
} from "@/components/ui/mention";

const people = [
  { value: "olivia", label: "Olivia Martin", avatar: "https://i.pravatar.cc/80?img=47" },
  { value: "james", label: "James Carter", avatar: "https://i.pravatar.cc/80?img=12" },
  { value: "sofia", label: "Sofia Davis", avatar: "https://i.pravatar.cc/80?img=44" },
  { value: "liam", label: "Liam Johnson", avatar: "https://i.pravatar.cc/80?img=15" },
];

const channels = [
  { value: "general", label: "general" },
  { value: "design-team", label: "design-team" },
  { value: "engineering", label: "engineering" },
  { value: "launches", label: "launches" },
];

const docs = [
  { value: "roadmap", label: "Q4 Roadmap" },
  { value: "brand", label: "Brand Guidelines" },
  { value: "onboarding", label: "Onboarding Checklist" },
];

const triggers: MentionTrigger[] = [
  { char: "@", items: people },
  { char: "#", items: channels },
  { char: "+", items: docs, spaces: 2 },
];

const titles: Record<string, string> = {
  "@": "People",
  "#": "Channels",
  "+": "Documents",
};

type Entry = { value: string; label: string; avatar?: string };

export default function MentionMultipleTriggers() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="mention-multiple">Update</Label>
      <Mention triggers={triggers}>
        <MentionInput
          id="mention-multiple"
          placeholder="Type @ for people, # for channels, + for docs"
        />
        <MentionStatus />
        <MentionContent>
          <MentionList>
            {(state) => (
              <MentionGroup>
                <MentionGroupLabel>
                  {titles[state.trigger ?? "@"]}
                </MentionGroupLabel>
                {(state.items as Entry[]).map((entry) => (
                  <MentionItem key={entry.value} value={entry.value} label={entry.label}>
                    {state.trigger === "@" ? (
                      <Avatar className="size-5">
                        <AvatarImage src={entry.avatar} alt="" />
                        <AvatarFallback>{entry.label[0]}</AvatarFallback>
                      </Avatar>
                    ) : (
                      <MentionItemIcon>
                        {state.trigger === "#" ? <HashIcon /> : <FileTextIcon />}
                      </MentionItemIcon>
                    )}
                    {entry.label}
                  </MentionItem>
                ))}
              </MentionGroup>
            )}
          </MentionList>
          <MentionEmpty>Nothing found.</MentionEmpty>
          <div className="text-muted-foreground mt-1 flex items-center gap-3 border-t px-2 pt-2 pb-1 text-xs">
            <span className="flex items-center gap-1">
              <Kbd>↑</Kbd>
              <Kbd>↓</Kbd>
              to navigate
            </span>
            <span className="flex items-center gap-1">
              <Kbd>↵</Kbd>
              to insert
            </span>
          </div>
        </MentionContent>
      </Mention>
    </div>
  );
}
