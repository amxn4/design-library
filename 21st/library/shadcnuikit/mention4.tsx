"use client";

import * as React from "react";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const people = [
  { value: "olivia", label: "Olivia Martin", role: "Product Designer", avatar: "https://i.pravatar.cc/80?img=47" },
  { value: "oliver", label: "Oliver Reed", role: "Engineering Manager", avatar: "https://i.pravatar.cc/80?img=11" },
  { value: "sofia", label: "Sofia Davis", role: "Frontend Engineer", avatar: "https://i.pravatar.cc/80?img=44" },
  { value: "liam", label: "Liam Johnson", role: "Data Analyst", avatar: "https://i.pravatar.cc/80?img=15" },
  { value: "emma", label: "Emma Wilson", role: "Marketing Lead", avatar: "https://i.pravatar.cc/80?img=32" },
  { value: "noah", label: "Noah Brown", role: "Support Engineer", avatar: "https://i.pravatar.cc/80?img=53" },
];

type Person = (typeof people)[number];

function fuzzyScore(text: string, query: string) {
  const source = text.toLowerCase();
  const target = query.toLowerCase();
  let score = 0;
  let index = -1;
  for (const char of target) {
    const next = source.indexOf(char, index + 1);
    if (next === -1) return false;
    score += next === index + 1 ? 2 : 1;
    index = next;
  }
  return score;
}

const filters = {
  startsWith: "startsWith",
  fuzzy: (item: { label: string }, query: string) =>
    query ? fuzzyScore(item.label, query) : true,
} as const;

type FilterMode = keyof typeof filters;

export default function MentionCustomFilter() {
  const [mode, setMode] = React.useState<FilterMode>("fuzzy");
  const triggers = React.useMemo<MentionTrigger[]>(
    () => [{ char: "@", items: people, filter: filters[mode] }],
    [mode],
  );

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor="mention-filter">Assign reviewers</Label>
        <ToggleGroup
          type="single"
          size="sm"
          variant="outline"
          value={mode}
          onValueChange={(value) => value && setMode(value as FilterMode)}
        >
          <ToggleGroupItem value="fuzzy">Fuzzy</ToggleGroupItem>
          <ToggleGroupItem value="startsWith">Starts with</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <Mention triggers={triggers}>
        <MentionInput
          id="mention-filter"
          placeholder={
            mode === "fuzzy" ? "Try @odn or @sdv" : "Try @ol or @em"
          }
        />
        <MentionStatus />
        <MentionContent>
          <MentionEmpty>No matching people.</MentionEmpty>
          <MentionList>
            {(state) =>
              (state.items as Person[]).map((person) => (
                <MentionItem key={person.value} value={person.value} label={person.label}>
                  <Avatar className="size-6">
                    <AvatarImage src={person.avatar} alt="" />
                    <AvatarFallback>{person.label[0]}</AvatarFallback>
                  </Avatar>
                  <span className="truncate">{person.label}</span>
                  <span className="text-muted-foreground ms-auto truncate text-xs">
                    {person.role}
                  </span>
                </MentionItem>
              ))
            }
          </MentionList>
        </MentionContent>
      </Mention>
      <p className="text-muted-foreground text-xs">
        {mode === "fuzzy"
          ? "Fuzzy matching finds names from scattered letters and ranks closer matches first."
          : "Only names that start with the typed letters are shown."}
      </p>
    </div>
  );
}
