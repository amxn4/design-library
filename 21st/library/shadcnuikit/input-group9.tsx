"use client";

import * as React from "react";
import { Button as ActionButton } from "@ui-sdk/react/button";
import {
  ArrowUpIcon,
  ChevronDownIcon,
  GlobeIcon,
  PaperclipIcon,
} from "lucide-react";
import { Toggle } from "@ui-sdk/react/toggle";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const models = ["Auto", "Fast", "Reasoning"];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function InputGroupPromptComposer() {
  const [prompt, setPrompt] = React.useState("");
  const [model, setModel] = React.useState(models[0]);
  const [sent, setSent] = React.useState<string[]>([]);
  const sendRef = React.useRef<HTMLButtonElement>(null);

  const send = async () => {
    const message = prompt.trim();
    if (!message) return;
    await wait(1000);
    setSent((items) => [...items, message]);
    setPrompt("");
  };

  return (
    <TooltipProvider>
      <div className="grid w-full max-w-md gap-3">
        {sent.length > 0 && (
          <div className="flex flex-col items-end gap-2">
            {sent.map((message, index) => (
              <p
                key={`${index}-${message}`}
                className="bg-muted max-w-[80%] rounded-xl px-3 py-2 text-sm"
              >
                {message}
              </p>
            ))}
          </div>
        )}
        <InputGroup className="rounded-xl">
          <InputGroupTextarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                sendRef.current?.click();
              }
            }}
            placeholder="Ask, search or make anything..."
            aria-label="Message"
            className="min-h-16 px-3"
          />
          <InputGroupAddon align="block-end" className="gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <InputGroupButton
                  variant="outline"
                  size="icon-xs"
                  className="rounded-full"
                  aria-label="Attach file"
                >
                  <PaperclipIcon />
                </InputGroupButton>
              </TooltipTrigger>
              <TooltipContent>Attach file</TooltipContent>
            </Tooltip>
            <Toggle
              render={<InputGroupButton />}
              className="data-pressed:bg-muted data-pressed:text-foreground"
            >
              <GlobeIcon />
              Search
            </Toggle>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <InputGroupButton>
                  {model}
                  <ChevronDownIcon />
                </InputGroupButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-36">
                <DropdownMenuRadioGroup value={model} onValueChange={setModel}>
                  {models.map((item) => (
                    <DropdownMenuRadioItem key={item} value={item}>
                      {item}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <InputGroupText className="ml-auto hidden text-xs sm:flex">
              52% used
            </InputGroupText>
            <Separator
              orientation="vertical"
              className="mx-1 hidden h-4! sm:block"
            />
            <ActionButton
              ref={sendRef}
              onClick={send}
              disabled={!prompt.trim()}
              focusableWhenDisabled
              pendingAnnouncement="Sending"
              render={
                <InputGroupButton
                  variant="default"
                  size="icon-xs"
                  className="ml-auto rounded-full aria-disabled:pointer-events-none aria-disabled:opacity-50 sm:ml-0"
                />
              }
              aria-label="Send message"
            >
              <Spinner className="hidden size-3.5 in-data-pending:block" />
              <ArrowUpIcon className="in-data-pending:hidden" />
            </ActionButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </TooltipProvider>
  );
}
