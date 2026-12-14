"use client";

import { useState } from "react";
import {
  ArrowUpIcon,
  GlobeIcon,
  ImageIcon,
  PaletteIcon,
  TelescopeIcon,
  XIcon,
} from "lucide-react";

import {
  Attachment,
  AttachmentInfo,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
} from "@/components/ui/attachments";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  PromptInput,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuItem,
  PromptInputActionMenuTrigger,
  PromptInputBody,
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputAttachments,
  type PromptInputMessage,
} from "@/components/ui/prompt-input";

const tools = [
  { value: "search", label: "Search the web", icon: GlobeIcon },
  { value: "research", label: "Deep research", icon: TelescopeIcon },
  { value: "image", label: "Create image", icon: PaletteIcon },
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

function ActionMenu({
  active,
  onToggle,
}: {
  active: string[];
  onToggle: (value: string) => void;
}) {
  const attachments = usePromptInputAttachments();

  return (
    <PromptInputActionMenu>
      <PromptInputActionMenuTrigger aria-label="More actions" />
      <PromptInputActionMenuContent className="w-52">
        <PromptInputActionMenuItem onSelect={attachments.openFileDialog}>
          <ImageIcon />
          Add photos or files
        </PromptInputActionMenuItem>
        <DropdownMenuSeparator />
        {tools.map((tool) => (
          <DropdownMenuCheckboxItem
            key={tool.value}
            checked={active.includes(tool.value)}
            onCheckedChange={() => onToggle(tool.value)}
          >
            <tool.icon />
            {tool.label}
          </DropdownMenuCheckboxItem>
        ))}
      </PromptInputActionMenuContent>
    </PromptInputActionMenu>
  );
}

export default function PromptInputDemo() {
  const [text, setText] = useState("");
  const [active, setActive] = useState<string[]>(["search"]);

  const toggle = (value: string) =>
    setActive((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );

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
          placeholder="Compare the top three note taking apps..."
          className="px-3 pt-3"
        />
      </PromptInputBody>
      <PromptInputFooter className="items-end">
        <PromptInputTools className="flex-wrap">
          <ActionMenu active={active} onToggle={toggle} />
          {tools
            .filter((tool) => active.includes(tool.value))
            .map((tool) => (
              <PromptInputButton
                key={tool.value}
                variant="secondary"
                aria-label={`Remove ${tool.label}`}
                onClick={() => toggle(tool.value)}
                className="h-7 gap-1.5 rounded-full px-2.5 text-xs"
              >
                <tool.icon />
                {tool.label}
                <XIcon className="text-muted-foreground" />
              </PromptInputButton>
            ))}
        </PromptInputTools>
        <PromptInputSubmit aria-label="Send" className="rounded-full">
          <ArrowUpIcon />
        </PromptInputSubmit>
      </PromptInputFooter>
    </PromptInput>
  );
}
