"use client";

import { useState } from "react";
import {
  ArrowUpIcon,
  BrainIcon,
  PaperclipIcon,
  SparklesIcon,
} from "lucide-react";

import {
  Attachment,
  AttachmentInfo,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
} from "@/components/ui/attachments";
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

const models = [
  { value: "nova-2", label: "Nova 2" },
  { value: "nova-2-mini", label: "Nova 2 Mini" },
  { value: "nova-reason", label: "Nova Reason" },
];

const efforts = ["Low", "Medium", "High"];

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
  const [model, setModel] = useState(models[0].value);
  const [effort, setEffort] = useState("Medium");

  const handleSubmit = (message: PromptInputMessage) => {
    if (!message.text.trim() && message.files.length === 0) return;
    setText("");
  };

  return (
    <PromptInput
      multiple
      onSubmit={handleSubmit}
      className="max-w-lg *:data-[slot=input-group]:rounded-xl"
    >
      <FileChips />
      <PromptInputBody>
        <PromptInputTextarea
          value={text}
          onChange={(event) => setText(event.currentTarget.value)}
          placeholder="Plan a three day trip to Lisbon..."
          className="px-3 pt-3"
        />
      </PromptInputBody>
      <PromptInputFooter>
        <PromptInputTools>
          <AttachButton />
          <PromptInputSelect value={model} onValueChange={setModel}>
            <PromptInputSelectTrigger size="sm" aria-label="Model">
              <SparklesIcon />
              <PromptInputSelectValue />
            </PromptInputSelectTrigger>
            <PromptInputSelectContent>
              {models.map((item) => (
                <PromptInputSelectItem key={item.value} value={item.value}>
                  {item.label}
                </PromptInputSelectItem>
              ))}
            </PromptInputSelectContent>
          </PromptInputSelect>
          <PromptInputSelect value={effort} onValueChange={setEffort}>
            <PromptInputSelectTrigger size="sm" aria-label="Reasoning effort">
              <BrainIcon />
              <PromptInputSelectValue />
            </PromptInputSelectTrigger>
            <PromptInputSelectContent>
              {efforts.map((item) => (
                <PromptInputSelectItem key={item} value={item}>
                  {item}
                </PromptInputSelectItem>
              ))}
            </PromptInputSelectContent>
          </PromptInputSelect>
        </PromptInputTools>
        <PromptInputSubmit aria-label="Send" className="rounded-full">
          <ArrowUpIcon />
        </PromptInputSubmit>
      </PromptInputFooter>
    </PromptInput>
  );
}
