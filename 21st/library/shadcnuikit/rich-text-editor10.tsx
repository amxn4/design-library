"use client";

import * as React from "react";
import { Placeholder } from "@tiptap/extensions";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { CornerDownRightIcon, SendHorizontalIcon, XIcon } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import {
  Link,
  RichTextEditor,
  richTextProseClassName,
} from "@/components/ui/rich-text-editor";
import { Toggle } from "@/components/ui/toggle";
import { cn } from "@/lib/utils";

type Reaction = { emoji: string; count: number; reacted: boolean };

type Comment = {
  id: number;
  author: string;
  initials: string;
  time: string;
  html: string;
  replyTo?: string;
  reactions: Reaction[];
};

const initialComments: Comment[] = [
  {
    id: 1,
    author: "Elena Park",
    initials: "EP",
    time: "2h ago",
    html: "<p>The new onboarding flow feels <strong>much faster</strong>. Could we also skip the survey step for invited users?</p>",
    reactions: [
      { emoji: "👍", count: 4, reacted: false },
      { emoji: "🎉", count: 2, reacted: true },
    ],
  },
  {
    id: 2,
    author: "Jonas Weber",
    initials: "JW",
    time: "45m ago",
    replyTo: "Elena Park",
    html: "<p>Agreed. I opened a ticket for it: <a href=\"https://shadcnuikit.com\">ONB-218</a>. Shipping it next sprint.</p>",
    reactions: [{ emoji: "👀", count: 1, reacted: false }],
  },
];

export default function RichTextEditorCommentBoxDemo() {
  const [comments, setComments] = React.useState(initialComments);
  const [replyTo, setReplyTo] = React.useState<string | null>(null);
  const submitRef = React.useRef<() => void>(() => {});

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [
      StarterKit.configure({ link: false, heading: false, horizontalRule: false }),
      Link,
      Placeholder.configure({ placeholder: "Write a comment..." }),
    ],
    editorProps: {
      handleKeyDown: (_view, event) => {
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          submitRef.current();
          return true;
        }
        return false;
      },
    },
  });

  submitRef.current = () => {
    if (!editor || editor.isEmpty) return;
    setComments((current) => [
      ...current,
      {
        id: Date.now(),
        author: "You",
        initials: "YO",
        time: "Just now",
        html: editor.getHTML(),
        replyTo: replyTo ?? undefined,
        reactions: [],
      },
    ]);
    setReplyTo(null);
    editor.commands.clearContent(true);
  };

  const toggleReaction = (id: number, emoji: string) =>
    setComments((current) =>
      current.map((comment) =>
        comment.id !== id
          ? comment
          : {
              ...comment,
              reactions: comment.reactions.map((reaction) =>
                reaction.emoji !== emoji
                  ? reaction
                  : {
                      ...reaction,
                      reacted: !reaction.reacted,
                      count: reaction.count + (reaction.reacted ? -1 : 1),
                    },
              ),
            },
      ),
    );

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <ul className="flex flex-col gap-5">
        {comments.map((comment) => (
          <li
            key={comment.id}
            className={cn("flex gap-3", comment.replyTo && "ps-11")}
          >
            <Avatar>
              <AvatarFallback className="text-xs">{comment.initials}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-x-2 text-sm">
                <span className="font-medium">{comment.author}</span>
                <span className="text-xs text-muted-foreground">{comment.time}</span>
                {comment.replyTo ? (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CornerDownRightIcon className="size-3" />
                    {comment.replyTo}
                  </span>
                ) : null}
              </div>
              <div
                className={cn(richTextProseClassName, "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0")}
                dangerouslySetInnerHTML={{ __html: comment.html }}
              />
              <div className="flex flex-wrap items-center gap-1">
                {comment.reactions.map((reaction) => (
                  <Toggle
                    key={reaction.emoji}
                    size="sm"
                    variant="outline"
                    pressed={reaction.reacted}
                    aria-label={`React with ${reaction.emoji}`}
                    onPressedChange={() => toggleReaction(comment.id, reaction.emoji)}
                    className="rounded-full px-2 tabular-nums aria-pressed:border-primary/30 aria-pressed:bg-primary/5"
                  >
                    {reaction.emoji} {reaction.count}
                  </Toggle>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground"
                  onClick={() => {
                    setReplyTo(comment.author);
                    editor?.commands.focus();
                  }}
                >
                  Reply
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <RichTextEditor editor={editor} variant="compact">
        {replyTo ? (
          <div className="flex items-center gap-2 border-b px-2 py-1.5 text-xs text-muted-foreground">
            <Badge variant="secondary">Replying to {replyTo}</Badge>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Cancel reply"
              className="ms-auto"
              onClick={() => setReplyTo(null)}
            >
              <XIcon />
            </Button>
          </div>
        ) : null}
        <RichTextEditor.Content className="[&_.tiptap]:min-h-16" />
        <RichTextEditor.Footer className="border-t-0 bg-transparent">
          <div className="flex items-center gap-0.5">
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.Code />
            <RichTextEditor.BulletList />
            <RichTextEditor.Link />
          </div>
          <div className="flex items-center gap-2">
            <KbdGroup className="max-sm:hidden">
              <Kbd>Ctrl</Kbd>
              <Kbd>Enter</Kbd>
            </KbdGroup>
            <Button size="sm" onClick={() => submitRef.current()}>
              <SendHorizontalIcon data-icon="inline-start" />
              Comment
            </Button>
          </div>
        </RichTextEditor.Footer>
      </RichTextEditor>
    </div>
  );
}
