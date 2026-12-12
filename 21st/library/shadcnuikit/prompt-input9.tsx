"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import {
  ArrowUpIcon,
  FileTextIcon,
  LanguagesIcon,
  LightbulbIcon,
  MailIcon,
  PenLineIcon,
  XIcon,
} from "lucide-react";

import { CommandShortcut } from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";
import {
  PromptInput,
  PromptInputBody,
  PromptInputButton,
  PromptInputCommand,
  PromptInputCommandGroup,
  PromptInputCommandItem,
  PromptInputCommandList,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputMessage,
} from "@/components/ui/prompt-input";

const commands = [
  {
    name: "summarize",
    description: "Turn text into key points",
    placeholder: "Paste the text you want summarized...",
    icon: FileTextIcon,
  },
  {
    name: "rewrite",
    description: "Improve clarity and tone",
    placeholder: "Paste the paragraph to rewrite...",
    icon: PenLineIcon,
  },
  {
    name: "translate",
    description: "Translate to another language",
    placeholder: "What should I translate, and to which language?",
    icon: LanguagesIcon,
  },
  {
    name: "explain",
    description: "Explain a topic simply",
    placeholder: "What would you like explained?",
    icon: LightbulbIcon,
  },
  {
    name: "email",
    description: "Draft a short email",
    placeholder: "Who is the email for and what is it about?",
    icon: MailIcon,
  },
];

type SlashCommand = (typeof commands)[number];

export default function PromptInputDemo() {
  const [text, setText] = useState("");
  const [command, setCommand] = useState<SlashCommand | null>(null);
  const [highlighted, setHighlighted] = useState(commands[0].name);
  const [dismissed, setDismissed] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const query = text.slice(1).toLowerCase();
  const matches = commands.filter((item) => item.name.startsWith(query));
  const open =
    !command && !dismissed && /^\/\S*$/.test(text) && matches.length > 0;
  const active =
    matches.find((item) => item.name === highlighted) ?? matches[0];

  const choose = (item: SlashCommand) => {
    setCommand(item);
    setText("");
    textareaRef.current?.focus();
  };

  const handleChange = (value: string) => {
    setText(value);
    setDismissed(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Backspace" && !text && command) {
      event.preventDefault();
      setCommand(null);
      return;
    }
    if (!open || !active) return;

    const index = matches.indexOf(active);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setHighlighted(
        matches[(index + step + matches.length) % matches.length].name,
      );
    } else if (event.key === "Enter" || event.key === "Tab") {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setDismissed(true);
    }
  };

  const handleSubmit = (message: PromptInputMessage) => {
    if (!message.text.trim()) return;
    setText("");
    setCommand(null);
  };

  return (
    <PromptInput
      onSubmit={handleSubmit}
      className="dark:*:data-[slot=input-group]:has-disabled:bg-input/30 max-w-lg *:data-[slot=input-group]:rounded-xl *:data-[slot=input-group]:has-disabled:bg-transparent *:data-[slot=input-group]:has-disabled:opacity-100"
    >
      {open && (
        <PromptInputCommand
          value={active?.name}
          onValueChange={setHighlighted}
          shouldFilter={false}
          className="order-first rounded-none! border-b bg-transparent p-1.5"
        >
          <PromptInputCommandList>
            <PromptInputCommandGroup heading="Commands">
              {matches.map((item) => (
                <PromptInputCommandItem
                  key={item.name}
                  value={item.name}
                  onSelect={() => choose(item)}
                >
                  <item.icon />
                  <span>/{item.name}</span>
                  <CommandShortcut className="hidden truncate tracking-normal sm:inline">
                    {item.description}
                  </CommandShortcut>
                </PromptInputCommandItem>
              ))}
            </PromptInputCommandGroup>
          </PromptInputCommandList>
        </PromptInputCommand>
      )}
      {command && (
        <PromptInputHeader className="px-3 pt-3 pb-0">
          <PromptInputButton
            variant="secondary"
            aria-label={`Remove /${command.name}`}
            onClick={() => setCommand(null)}
            className="h-7 gap-1.5 rounded-full px-2.5 text-xs"
          >
            <command.icon />/{command.name}
            <XIcon className="text-muted-foreground" />
          </PromptInputButton>
        </PromptInputHeader>
      )}
      <PromptInputBody>
        <PromptInputTextarea
          ref={textareaRef}
          value={text}
          onChange={(event) => handleChange(event.currentTarget.value)}
          onKeyDown={handleKeyDown}
          placeholder={command?.placeholder ?? "Type / to use a command..."}
          className="px-3 pt-3"
        />
      </PromptInputBody>
      <PromptInputFooter>
        <span className="text-muted-foreground flex items-center gap-1.5 px-1 text-xs font-normal">
          <Kbd>/</Kbd> for commands
        </span>
        <PromptInputSubmit
          disabled={!text.trim() || open}
          aria-label="Send"
          className="rounded-full"
        >
          <ArrowUpIcon />
        </PromptInputSubmit>
      </PromptInputFooter>
    </PromptInput>
  );
}
