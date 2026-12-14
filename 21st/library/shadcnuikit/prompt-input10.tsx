"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpIcon, PaperclipIcon, SparklesIcon } from "lucide-react";

import {
  Attachment,
  AttachmentInfo,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
  type AttachmentData,
} from "@/components/ui/attachments";
import { Bubble, BubbleContent } from "@/components/ui/bubble";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ui/conversation";
import { Message, MessageContent } from "@/components/ui/message";
import {
  PromptInput,
  PromptInputBody,
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSelect,
  PromptInputSelectContent,
  PromptInputSelectItem,
  PromptInputSelectTrigger,
  PromptInputSelectValue,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputAttachments,
  type PromptInputMessage,
} from "@/components/ui/prompt-input";
import { Shimmer } from "@/components/ui/shimmer";

type Status = "ready" | "submitted" | "streaming";

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
  files: AttachmentData[];
};

const models = ["Nova 2", "Nova 2 Mini", "Nova Reason"];

const replies = [
  "Good question. I would start by listing what you already know, then pick the single most important unknown and test it this week. Want me to turn that into a short checklist?",
  "Here is a simple plan: outline the goal in one sentence, break it into three steps, and set a small deadline for each. I can draft the first step for you if you like.",
  "Thanks for the details. The quickest win is to remove one step from the current flow and measure the difference for a few days before changing anything else.",
];

function FileChips() {
  const attachments = usePromptInputAttachments();

  if (attachments.files.length === 0) return null;

  return (
    <PromptInputHeader className="px-3 pt-3 pb-0">
      <Attachments variant="inline">
        {attachments.files.map((file) => (
          <Attachment
            key={file.id}
            data={file}
            onRemove={() => attachments.remove(file.id)}
          >
            <AttachmentPreview />
            <AttachmentInfo className="max-w-32 text-xs" />
            <AttachmentRemove />
          </Attachment>
        ))}
      </Attachments>
    </PromptInputHeader>
  );
}

function AttachButton() {
  const attachments = usePromptInputAttachments();

  return (
    <PromptInputButton
      tooltip="Attach files"
      aria-label="Attach files"
      onClick={attachments.openFileDialog}
    >
      <PaperclipIcon />
    </PromptInputButton>
  );
}

export default function PromptInputDemo() {
  const [text, setText] = useState("");
  const [model, setModel] = useState(models[0]);
  const [status, setStatus] = useState<Status>("ready");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const interval = useRef<ReturnType<typeof setInterval>>(undefined);

  const stop = () => {
    clearTimeout(timeout.current);
    clearInterval(interval.current);
    setStatus("ready");
  };

  useEffect(
    () => () => {
      clearTimeout(timeout.current);
      clearInterval(interval.current);
    },
    [],
  );

  const handleSubmit = (message: PromptInputMessage) => {
    if (status !== "ready") return;
    if (!message.text.trim() && message.files.length === 0) return;
    const id = Date.now();
    const words = replies[messages.length % replies.length].split(" ");

    setText("");
    setStatus("submitted");
    setMessages((current) => [
      ...current,
      {
        id,
        role: "user",
        text: message.text,
        files: message.files.map((file, index) => ({
          ...file,
          id: `${id}-${index}`,
        })),
      },
    ]);

    timeout.current = setTimeout(() => {
      setStatus("streaming");
      setMessages((current) => [
        ...current,
        { id: id + 1, role: "assistant", text: "", files: [] },
      ]);
      let count = 0;
      interval.current = setInterval(() => {
        count += 1;
        setMessages((current) =>
          current.map((item) =>
            item.id === id + 1
              ? { ...item, text: words.slice(0, count).join(" ") }
              : item,
          ),
        );
        if (count === words.length) {
          clearInterval(interval.current);
          setStatus("ready");
        }
      }, 70);
    }, 1000);
  };

  return (
    <div className="bg-card flex h-[440px] w-full max-w-lg flex-col overflow-hidden rounded-2xl border">
      <Conversation className="min-h-0">
        <ConversationContent className="gap-5 p-4">
          {messages.length === 0 ? (
            <ConversationEmptyState
              icon={<SparklesIcon className="size-5" />}
              title="How can I help today?"
              description="Ask a question or attach a file to get started."
              className="p-4"
            />
          ) : (
            messages.map((message) =>
              message.role === "user" ? (
                <Message key={message.id} align="end">
                  <MessageContent>
                    {message.files.length > 0 && (
                      <Attachments variant="inline">
                        {message.files.map((file) => (
                          <Attachment key={file.id} data={file}>
                            <AttachmentPreview />
                            <AttachmentInfo className="max-w-32 text-xs" />
                          </Attachment>
                        ))}
                      </Attachments>
                    )}
                    {message.text && (
                      <Bubble variant="secondary" align="end">
                        <BubbleContent>{message.text}</BubbleContent>
                      </Bubble>
                    )}
                  </MessageContent>
                </Message>
              ) : (
                <p key={message.id} className="text-sm leading-relaxed">
                  {message.text}
                </p>
              ),
            )
          )}
          {status === "submitted" && (
            <Shimmer as="p" className="text-sm">
              Thinking...
            </Shimmer>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <div className="p-3 pt-0">
        <PromptInput
          multiple
          onSubmit={handleSubmit}
          className="*:data-[slot=input-group]:bg-background *:data-[slot=input-group]:rounded-xl"
        >
          <FileChips />
          <PromptInputBody>
            <PromptInputTextarea
              value={text}
              onChange={(event) => setText(event.currentTarget.value)}
              placeholder="Message the assistant..."
              className="min-h-12 px-3 pt-3"
            />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <AttachButton />
              <PromptInputSelect value={model} onValueChange={setModel}>
                <PromptInputSelectTrigger size="sm" aria-label="Model">
                  <PromptInputSelectValue />
                </PromptInputSelectTrigger>
                <PromptInputSelectContent>
                  {models.map((item) => (
                    <PromptInputSelectItem key={item} value={item}>
                      {item}
                    </PromptInputSelectItem>
                  ))}
                </PromptInputSelectContent>
              </PromptInputSelect>
            </PromptInputTools>
            <PromptInputSubmit
              status={status}
              onStop={stop}
              className="rounded-full"
            >
              {status === "ready" ? <ArrowUpIcon /> : undefined}
            </PromptInputSubmit>
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}
