import { ArrowUpIcon, PaperclipIcon, SparklesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { ShineBorder } from "@/components/ui/shine-border";

export default function ShineBorderAiPrompt() {
  return (
    <div className="relative isolate w-full max-w-lg rounded-xl">
      <ShineBorder
        variant="aurora"
        borderWidth={2}
        duration={6}
        glow
        color={[
          "var(--color-violet-500)",
          "var(--color-sky-400)",
          "var(--color-pink-500)",
        ]}
      />
      <InputGroup className="bg-background rounded-xl border-transparent">
        <InputGroupTextarea
          aria-label="Ask AI"
          placeholder="Ask AI to draft, summarize or explain..."
          className="min-h-20"
        />
        <InputGroupAddon align="block-end">
          <InputGroupButton
            size="icon-sm"
            variant="ghost"
            aria-label="Attach file"
          >
            <PaperclipIcon />
          </InputGroupButton>
          <InputGroupButton size="sm" variant="ghost">
            <SparklesIcon />
            Auto
          </InputGroupButton>
          <Button
            size="icon-sm"
            className="ms-auto rounded-full"
            aria-label="Send"
          >
            <ArrowUpIcon />
          </Button>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
