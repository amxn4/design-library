"use client";

import * as React from "react";
import { SendIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ScrollShadow } from "@/components/ui/scroll-shadow";
import { cn } from "@/lib/utils";

type Message = { id: number; author: "me" | "them"; text: string; time: string };

const initialMessages: Message[] = [
  { id: 1, author: "them", text: "Morning! Did the staging deploy finish?", time: "09:02" },
  { id: 2, author: "me", text: "Yes, it went out ten minutes ago.", time: "09:04" },
  { id: 3, author: "them", text: "Great. The checkout page looks faster already.", time: "09:05" },
  { id: 4, author: "me", text: "We cached the shipping rates, that saved about 300ms.", time: "09:06" },
  { id: 5, author: "them", text: "Nice work. Can you share the numbers in the channel?", time: "09:08" },
  { id: 6, author: "me", text: "Sure, I will post the dashboard link after standup.", time: "09:09" },
  { id: 7, author: "them", text: "Perfect. Also, the mobile menu overlaps the banner.", time: "09:12" },
  { id: 8, author: "me", text: "Good catch, I will open a ticket for it.", time: "09:13" },
];

const replies = [
  "Sounds good, thanks!",
  "Let me know if you need a review.",
  "I will check it after lunch.",
];

export default function ScrollShadowChat() {
  const [messages, setMessages] = React.useState(initialMessages);
  const [draft, setDraft] = React.useState("");

  function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((current) => [
      ...current,
      { id: current.length + 1, author: "me", text, time: "09:15" },
      {
        id: current.length + 2,
        author: "them",
        text: replies[current.length % replies.length],
        time: "09:15",
      },
    ]);
    setDraft("");
  }

  return (
    <div className="flex h-96 w-full max-w-sm flex-col overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center gap-2.5 border-b px-4 py-3">
        <Avatar className="size-8">
          <AvatarFallback>MR</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="text-sm font-medium">Maya Ross</span>
          <span className="text-xs text-muted-foreground">Frontend lead</span>
        </div>
      </div>
      <ScrollShadow
        stickToEnd
        role="log"
        aria-label="Conversation with Maya Ross"
        size={32}
        className="flex-1"
      >
        <div className="flex flex-col gap-2 p-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex max-w-[80%] flex-col gap-0.5",
                message.author === "me" ? "items-end self-end" : "items-start"
              )}
            >
              <p
                className={cn(
                  "rounded-2xl px-3 py-2 text-sm",
                  message.author === "me"
                    ? "rounded-br-sm bg-primary text-primary-foreground"
                    : "rounded-bl-sm bg-muted"
                )}
              >
                {message.text}
              </p>
              <span className="px-1 text-[11px] text-muted-foreground">{message.time}</span>
            </div>
          ))}
        </div>
      </ScrollShadow>
      <form onSubmit={send} className="border-t p-3">
        <InputGroup>
          <InputGroupInput
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a message"
            aria-label="Message"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton type="submit" size="icon-xs" aria-label="Send message">
              <SendIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  );
}
