"use client";

import * as React from "react";
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import {
  Mention,
  MentionContent,
  MentionInput,
  MentionItem,
  MentionList,
  MentionStatus,
  type MentionTrigger,
} from "@/components/ui/mention";

const people = [
  { value: "olivia", label: "Olivia Martin", avatar: "https://i.pravatar.cc/80?img=47" },
  { value: "james", label: "James Carter", avatar: "https://i.pravatar.cc/80?img=12" },
  { value: "sofia", label: "Sofia Davis", avatar: "https://i.pravatar.cc/80?img=44" },
  { value: "liam", label: "Liam Johnson", avatar: "https://i.pravatar.cc/80?img=15" },
  { value: "emma", label: "Emma Wilson", avatar: "https://i.pravatar.cc/80?img=32" },
];

type Person = (typeof people)[number];

const triggers: MentionTrigger[] = [{ char: "@", items: people }];

export default function MentionSingleLine() {
  const [assignees, setAssignees] = React.useState<string[]>([]);
  const assigned = people.filter((person) => assignees.includes(person.value));

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <div className="flex h-6 items-center justify-between">
        <Label htmlFor="mention-input">Task</Label>
        {assigned.length ? (
          <AvatarGroup>
            {assigned.map((person) => (
              <Avatar key={person.value} size="sm">
                <AvatarImage src={person.avatar} alt={person.label} />
                <AvatarFallback>{person.label[0]}</AvatarFallback>
              </Avatar>
            ))}
          </AvatarGroup>
        ) : (
          <span className="text-muted-foreground text-xs">Unassigned</span>
        )}
      </div>
      <Mention
        triggers={triggers}
        autoHighlight={false}
        loop={false}
        onValueChange={setAssignees}
      >
        <MentionInput
          id="mention-input"
          multiline={false}
          placeholder="Write a task and @assign someone"
        />
        <MentionStatus />
        <MentionContent className="w-56">
          <MentionList>
            {(state) =>
              (state.items as Person[]).map((person) => (
                <MentionItem key={person.value} value={person.value} label={person.label}>
                  <Avatar className="size-5">
                    <AvatarImage src={person.avatar} alt="" />
                    <AvatarFallback>{person.label[0]}</AvatarFallback>
                  </Avatar>
                  {person.label}
                </MentionItem>
              ))
            }
          </MentionList>
        </MentionContent>
      </Mention>
      <p className="text-muted-foreground text-xs">
        Press the down arrow to highlight a person, then Enter to assign.
      </p>
    </div>
  );
}
