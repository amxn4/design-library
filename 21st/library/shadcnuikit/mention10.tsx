"use client";

import * as React from "react";
import { AtSignIcon, CalendarIcon, SendIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Mention,
  MentionContent,
  MentionEmpty,
  MentionInput,
  MentionItem,
  MentionList,
  MentionStatus,
  createMentionController,
  type MentionTrigger,
} from "@/components/ui/mention";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const people = [
  { value: "olivia", label: "Olivia Martin", avatar: "https://i.pravatar.cc/80?img=47" },
  { value: "james", label: "James Carter", avatar: "https://i.pravatar.cc/80?img=12" },
  { value: "sofia", label: "Sofia Davis", avatar: "https://i.pravatar.cc/80?img=44" },
  { value: "liam", label: "Liam Johnson", avatar: "https://i.pravatar.cc/80?img=15" },
];

type Person = (typeof people)[number];

const triggers: MentionTrigger[] = [{ char: "@", items: people }];

const mentionPattern = new RegExp(
  `(${people.map((person) => `@${person.label}`).join("|")})`,
  "g",
);

const initialComments = [
  {
    id: 1,
    author: people[1],
    time: "2h ago",
    text: "Pushed the new checkout flow. @Olivia Martin can you check the empty states?",
  },
];

function CommentText({ text }: { text: string }) {
  return (
    <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
      {text.split(mentionPattern).map((part, index) =>
        index % 2 ? (
          <span key={index} className="bg-primary/10 text-primary rounded-sm font-medium">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </p>
  );
}

export default function MentionCommentComposer() {
  const [menu] = React.useState(createMentionController);
  const [draft, setDraft] = React.useState("");
  const [comments, setComments] = React.useState(initialComments);

  function submit() {
    if (!draft.trim()) return;
    setComments((current) => [
      ...current,
      { id: Date.now(), author: people[2], time: "Just now", text: draft.trim() },
    ]);
    setDraft("");
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Comments</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-3">
            <Avatar>
              <AvatarImage src={comment.author.avatar} alt={comment.author.label} />
              <AvatarFallback>{comment.author.label[0]}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-medium">{comment.author.label}</span>
                <span className="text-muted-foreground text-xs">{comment.time}</span>
              </div>
              <CommentText text={comment.text} />
            </div>
          </div>
        ))}
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-2">
        <Mention controller={menu} triggers={triggers}>
          <MentionInput
            aria-label="Write a comment"
            placeholder="Write a comment, use @ to mention"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                event.preventDefault();
                submit();
              }
            }}
          />
          <MentionStatus />
          <MentionContent>
            <MentionEmpty>No people found.</MentionEmpty>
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
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Mention someone"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => menu.open({ trigger: "@" })}
              >
                <AtSignIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Mention someone</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Insert today's date"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() =>
                  menu.insert(
                    new Date().toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    }) + " ",
                  )
                }
              >
                <CalendarIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Insert today&apos;s date</TooltipContent>
          </Tooltip>
          <Button size="sm" className="ms-auto" onClick={submit} disabled={!draft.trim()}>
            <SendIcon />
            Comment
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
