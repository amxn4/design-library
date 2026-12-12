"use client";

import { Label } from "@/components/ui/label";
import {
  Mention,
  MentionContent,
  MentionEmpty,
  MentionInput,
  MentionItem,
  MentionList,
  MentionStatus,
  type MentionTrigger,
} from "@/components/ui/mention";

const emojis = [
  { value: "😄", label: "smile", keywords: ["happy", "joy"] },
  { value: "🎉", label: "tada", keywords: ["party", "celebrate"] },
  { value: "🚀", label: "rocket", keywords: ["launch", "ship"] },
  { value: "🔥", label: "fire", keywords: ["hot", "lit"] },
  { value: "👀", label: "eyes", keywords: ["look", "watch"] },
  { value: "✅", label: "check", keywords: ["done", "yes"] },
  { value: "❤️", label: "heart", keywords: ["love"] },
  { value: "👍", label: "thumbsup", keywords: ["like", "ok"] },
  { value: "🙏", label: "pray", keywords: ["thanks", "please"] },
  { value: "☕", label: "coffee", keywords: ["break"] },
];

type Emoji = (typeof emojis)[number];

const triggers: MentionTrigger[] = [
  {
    char: ":",
    items: emojis,
    pattern: /[a-z0-9_+-]/i,
    insert: (item) => `${item.value} `,
  },
];

export default function MentionEmoji() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="mention-emoji">Status message</Label>
      <Mention triggers={triggers} highlight={false}>
        <MentionInput
          id="mention-emoji"
          placeholder="Type : and a word, like :ship or :party"
        />
        <MentionStatus />
        <MentionContent className="w-52">
          <MentionEmpty>No emoji found.</MentionEmpty>
          <MentionList>
            {(state) =>
              (state.items as Emoji[]).map((emoji) => (
                <MentionItem
                  key={emoji.label}
                  value={emoji.value}
                  label={emoji.label}
                  keywords={emoji.keywords}
                >
                  <span aria-hidden="true" className="text-base leading-none">
                    {emoji.value}
                  </span>
                  <span className="font-mono text-xs">:{emoji.label}:</span>
                </MentionItem>
              ))
            }
          </MentionList>
        </MentionContent>
      </Mention>
    </div>
  );
}
