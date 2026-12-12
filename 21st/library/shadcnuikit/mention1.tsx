"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

const people = [
  { value: "olivia", label: "Olivia Martin", email: "olivia@acme.com", avatar: "https://i.pravatar.cc/80?img=47" },
  { value: "james", label: "James Carter", email: "james@acme.com", avatar: "https://i.pravatar.cc/80?img=12" },
  { value: "sofia", label: "Sofia Davis", email: "sofia@acme.com", avatar: "https://i.pravatar.cc/80?img=44" },
  { value: "liam", label: "Liam Johnson", email: "liam@acme.com", avatar: "https://i.pravatar.cc/80?img=15" },
  { value: "emma", label: "Emma Wilson", email: "emma@acme.com", avatar: "https://i.pravatar.cc/80?img=32" },
  { value: "noah", label: "Noah Brown", email: "noah@acme.com", avatar: "https://i.pravatar.cc/80?img=53" },
];

type Person = (typeof people)[number];

const triggers: MentionTrigger[] = [{ char: "@", items: people }];

export default function MentionDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="mention-demo">Message</Label>
      <Mention triggers={triggers}>
        <MentionInput id="mention-demo" placeholder="Type @ to mention someone" />
        <MentionStatus />
        <MentionContent>
          <MentionEmpty>No people found.</MentionEmpty>
          <MentionList>
            {(state) =>
              (state.items as Person[]).map((person) => (
                <MentionItem key={person.value} value={person.value} label={person.label}>
                  <Avatar className="size-6">
                    <AvatarImage src={person.avatar} alt="" />
                    <AvatarFallback>{person.label[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate">{person.label}</span>
                    <span className="text-muted-foreground truncate text-xs">{person.email}</span>
                  </div>
                </MentionItem>
              ))
            }
          </MentionList>
        </MentionContent>
      </Mention>
    </div>
  );
}
