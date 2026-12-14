"use client";

import * as React from "react";
import { Button as ActionButton } from "@ui-sdk/react/button";
import { Toolbar, ToolbarButton } from "@ui-sdk/react/toolbar";
import {
  BarChart3Icon,
  CalendarClockIcon,
  ImageIcon,
  SmileIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

const LIMIT = 280;

const tools = [
  { label: "Add image", icon: ImageIcon },
  { label: "Add emoji", icon: SmileIcon },
  { label: "Create poll", icon: BarChart3Icon },
  { label: "Schedule post", icon: CalendarClockIcon },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function InputGroupPostComposer() {
  const [post, setPost] = React.useState("");
  const [published, setPublished] = React.useState(false);
  const remaining = LIMIT - post.length;
  const tooLong = remaining < 0;

  return (
    <div className="flex w-full max-w-md gap-3">
      <Avatar className="mt-1 size-8">
        <AvatarImage src="https://i.pravatar.cc/80?img=32" alt="Maya Chen" />
        <AvatarFallback>MC</AvatarFallback>
      </Avatar>
      <div className="grid flex-1 gap-2">
        <InputGroup>
          <InputGroupTextarea
            value={post}
            onChange={(event) => {
              setPost(event.target.value);
              setPublished(false);
            }}
            aria-invalid={tooLong}
            placeholder="Share an update with your team..."
            aria-label="Post"
            className="min-h-24"
          />
          <InputGroupAddon align="block-end" className="border-t">
            <Toolbar
              aria-label="Post options"
              className="-ml-1 flex items-center gap-0.5"
            >
              {tools.map(({ label, icon: Icon }) => (
                <ToolbarButton
                  key={label}
                  aria-label={label}
                  render={<InputGroupButton size="icon-xs" />}
                >
                  <Icon />
                </ToolbarButton>
              ))}
            </Toolbar>
            <div className="ml-auto flex items-center gap-3">
              <InputGroupText
                className={cn(
                  "text-xs tabular-nums",
                  tooLong && "text-destructive",
                )}
              >
                {post.length}/{LIMIT}
              </InputGroupText>
              <ActionButton
                onClick={async () => {
                  await wait(1200);
                  setPost("");
                  setPublished(true);
                }}
                disabled={!post.trim() || tooLong}
                focusableWhenDisabled
                pendingAnnouncement="Posting"
                render={
                  <InputGroupButton
                    variant="default"
                    size="sm"
                    className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                  />
                }
              >
                <Spinner className="hidden in-data-pending:block" />
                Post
              </ActionButton>
            </div>
          </InputGroupAddon>
        </InputGroup>
        <p
          aria-live="polite"
          className={cn(
            "text-muted-foreground text-xs",
            tooLong && "text-destructive",
          )}
        >
          {tooLong
            ? `${-remaining} characters over the limit`
            : published
              ? "Your update was posted."
              : "Visible to everyone in Northwind."}
        </p>
      </div>
    </div>
  );
}
