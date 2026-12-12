"use client";

import { HashIcon } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
  Mention,
  MentionContent,
  MentionEmpty,
  MentionInput,
  MentionItem,
  MentionItemIcon,
  MentionList,
  MentionStatus,
  type MentionTrigger,
} from "@/components/ui/mention";

const tags = [
  { value: "design", label: "design", posts: "12.4k" },
  { value: "frontend", label: "frontend", posts: "8.1k" },
  { value: "react", label: "react", posts: "21.9k" },
  { value: "tailwind", label: "tailwind", posts: "6.3k" },
  { value: "typescript", label: "typescript", posts: "15.2k" },
  { value: "accessibility", label: "accessibility", posts: "2.7k" },
];

type Tag = (typeof tags)[number];

const triggers: MentionTrigger[] = [{ char: "#", items: tags }];

export default function MentionCustomTrigger() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="mention-hashtags">Post</Label>
      <Mention triggers={triggers}>
        <MentionInput
          id="mention-hashtags"
          placeholder="Type # to add a topic"
        />
        <MentionStatus />
        <MentionContent className="w-56">
          <MentionEmpty>No topics found.</MentionEmpty>
          <MentionList>
            {(state) =>
              (state.items as Tag[]).map((tag) => (
                <MentionItem key={tag.value} value={tag.value} label={tag.label}>
                  <MentionItemIcon>
                    <HashIcon />
                  </MentionItemIcon>
                  {tag.label}
                  <span className="text-muted-foreground ms-auto text-xs">
                    {tag.posts}
                  </span>
                </MentionItem>
              ))
            }
          </MentionList>
        </MentionContent>
      </Mention>
    </div>
  );
}
