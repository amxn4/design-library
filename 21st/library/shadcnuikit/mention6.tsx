"use client";

import { UsersIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
  MentionSeparator,
  MentionStatus,
} from "@/components/ui/mention";

const members = [
  { value: "olivia", label: "Olivia Martin", avatar: "https://i.pravatar.cc/80?img=47" },
  { value: "james", label: "James Carter", avatar: "https://i.pravatar.cc/80?img=12" },
  { value: "sofia", label: "Sofia Davis", avatar: "https://i.pravatar.cc/80?img=44", away: true },
];

const guests = [
  { value: "ryan", label: "Ryan Cooper", avatar: "https://i.pravatar.cc/80?img=59" },
  { value: "grace", label: "Grace Lee", avatar: "https://i.pravatar.cc/80?img=49", disabled: true },
];

type Member = {
  value: string;
  label: string;
  avatar: string;
  away?: boolean;
  disabled?: boolean;
};

function MemberItem({ member }: { member: Member }) {
  return (
    <MentionItem value={member.value} label={member.label} disabled={member.disabled}>
      <Avatar className="size-6">
        <AvatarImage src={member.avatar} alt="" />
        <AvatarFallback>{member.label[0]}</AvatarFallback>
      </Avatar>
      <span className="truncate">{member.label}</span>
      {member.disabled ? (
        <Badge variant="secondary" className="ms-auto">
          No access
        </Badge>
      ) : member.away ? (
        <span className="text-muted-foreground ms-auto text-xs">Away</span>
      ) : null}
    </MentionItem>
  );
}

export default function MentionGroups() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Label htmlFor="mention-groups">Reply</Label>
      <Mention>
        <MentionInput
          id="mention-groups"
          placeholder="Type @ to notify members or guests"
        />
        <MentionStatus />
        <MentionContent>
          <MentionEmpty>No one found.</MentionEmpty>
          <MentionList>
            <MentionGroup>
              <MentionGroupLabel>Members</MentionGroupLabel>
              {members.map((member) => (
                <MemberItem key={member.value} member={member} />
              ))}
            </MentionGroup>
            <MentionSeparator />
            <MentionGroup>
              <MentionGroupLabel>Guests</MentionGroupLabel>
              {guests.map((member) => (
                <MemberItem key={member.value} member={member} />
              ))}
            </MentionGroup>
            <MentionSeparator />
            <MentionItem
              value="everyone"
              label="everyone"
              keywords={["all", "channel", "here"]}
            >
              <MentionItemIcon>
                <UsersIcon />
              </MentionItemIcon>
              Notify everyone
              <span className="text-muted-foreground ms-auto text-xs">5 people</span>
            </MentionItem>
          </MentionList>
        </MentionContent>
      </Mention>
    </div>
  );
}
