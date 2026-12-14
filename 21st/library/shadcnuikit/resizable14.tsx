"use client";

import * as React from "react";
import {
  ArchiveIcon,
  FileIcon,
  InboxIcon,
  ReplyIcon,
  SearchIcon,
  SendIcon,
  StarIcon,
  Trash2Icon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  ResizableDivider,
  ResizableGroup,
  ResizablePane,
} from "@/components/ui/resizable-panels";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const folders = [
  { label: "Inbox", icon: InboxIcon, count: 4 },
  { label: "Starred", icon: StarIcon },
  { label: "Drafts", icon: FileIcon, count: 2 },
  { label: "Sent", icon: SendIcon },
  { label: "Archive", icon: ArchiveIcon },
  { label: "Trash", icon: Trash2Icon },
];

const messages = [
  {
    id: "m1",
    from: "Ava Chen",
    initials: "AC",
    subject: "Q4 roadmap review",
    preview:
      "I pulled together the open items for the roadmap review on Thursday. Can you take a look at the pricing section before then?",
    time: "9:42 AM",
    unread: true,
  },
  {
    id: "m2",
    from: "Marcus Webb",
    initials: "MW",
    subject: "Design tokens update",
    preview:
      "The new spacing scale is merged. Buttons and inputs now follow the 4px grid across every theme.",
    time: "8:15 AM",
    unread: true,
  },
  {
    id: "m3",
    from: "Priya Patel",
    initials: "PP",
    subject: "Invoice #2048",
    preview:
      "Attached is the invoice for October. Payment is due within 30 days of the issue date.",
    time: "Yesterday",
    unread: false,
  },
  {
    id: "m4",
    from: "Leo Martins",
    initials: "LM",
    subject: "Launch checklist",
    preview:
      "Only two items left: the changelog post and the docs search index. Both should be done by Friday.",
    time: "Mon",
    unread: false,
  },
];

export default function ResizableMailDemo() {
  const [selectedId, setSelectedId] = React.useState("m1");
  const selected =
    messages.find((message) => message.id === selectedId) ?? messages[0];

  return (
    <ResizableGroup
      autoSaveId="resizable-mail-demo"
      className="bg-background h-[32rem] w-full rounded-lg border"
    >
      <ResizablePane
        id="mail-folders"
        defaultSize={20}
        minSize={14}
        maxSize={28}
        collapsible
        collapsedSize="52px"
        className="@container/pane"
      >
        <nav aria-label="Mailboxes" className="flex flex-col gap-1 p-2">
          {folders.map((folder) => (
            <Button
              key={folder.label}
              variant="ghost"
              size="sm"
              aria-label={folder.label}
              className={cn(
                "justify-start @max-[8rem]/pane:size-8 @max-[8rem]/pane:justify-center",
                folder.label === "Inbox" && "bg-accent text-accent-foreground",
              )}
            >
              <folder.icon />
              <span className="truncate @max-[8rem]/pane:hidden">
                {folder.label}
              </span>
              {folder.count && (
                <span className="text-muted-foreground ml-auto text-xs tabular-nums @max-[8rem]/pane:hidden">
                  {folder.count}
                </span>
              )}
            </Button>
          ))}
        </nav>
      </ResizablePane>
      <ResizableDivider aria-label="Resize mailboxes" />
      <ResizablePane id="mail-list" defaultSize={34} minSize={24}>
        <div className="flex h-full flex-col">
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b px-3">
            <span className="text-sm font-semibold">Inbox</span>
            <Badge variant="secondary">4 new</Badge>
          </div>
          <div className="p-2">
            <InputGroup className="h-8">
              <InputGroupAddon>
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput placeholder="Search mail" aria-label="Search mail" />
            </InputGroup>
          </div>
          <ul className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
            {messages.map((message) => (
              <li key={message.id}>
                <Button
                  variant="ghost"
                  aria-pressed={message.id === selectedId}
                  onClick={() => setSelectedId(message.id)}
                  className={cn(
                    "h-auto w-full flex-col items-start gap-1 rounded-md border border-transparent p-2.5 text-left font-normal whitespace-normal",
                    message.id === selectedId && "bg-accent border-border",
                  )}
                >
                  <div className="flex w-full items-center gap-2">
                    <span
                      className={cn(
                        "truncate text-sm",
                        message.unread && "font-semibold",
                      )}
                    >
                      {message.from}
                    </span>
                    {message.unread && (
                      <span className="bg-primary size-1.5 shrink-0 rounded-full" />
                    )}
                    <span className="text-muted-foreground ml-auto shrink-0 text-xs">
                      {message.time}
                    </span>
                  </div>
                  <span className="w-full truncate text-xs font-medium">
                    {message.subject}
                  </span>
                  <span className="text-muted-foreground line-clamp-2 w-full text-xs">
                    {message.preview}
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </ResizablePane>
      <ResizableDivider aria-label="Resize message list" />
      <ResizablePane id="mail-reader" minSize={30}>
        <div className="flex h-full flex-col">
          <div className="flex h-12 shrink-0 items-center gap-1 border-b px-2">
            <Button variant="ghost" size="icon-sm" aria-label="Archive">
              <ArchiveIcon />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Move to trash">
              <Trash2Icon />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Reply"
              className="ml-auto"
            >
              <ReplyIcon />
            </Button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
            <div className="flex items-start gap-3">
              <Avatar>
                <AvatarFallback>{selected.initials}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-sm font-semibold">
                  {selected.subject}
                </span>
                <span className="text-muted-foreground truncate text-xs">
                  {selected.from}
                </span>
              </div>
              <span className="text-muted-foreground shrink-0 text-xs">
                {selected.time}
              </span>
            </div>
            <Separator />
            <p className="text-sm leading-6">{selected.preview}</p>
            <p className="text-muted-foreground text-sm leading-6">
              Thanks, {selected.from.split(" ")[0]}
            </p>
          </div>
          <div className="flex flex-col gap-2 border-t p-3">
            <Textarea
              aria-label={`Reply to ${selected.from}`}
              placeholder={`Reply to ${selected.from}...`}
              className="min-h-16 resize-none"
            />
            <Button size="sm" className="self-end">
              <SendIcon />
              Send
            </Button>
          </div>
        </div>
      </ResizablePane>
    </ResizableGroup>
  );
}
