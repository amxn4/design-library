"use client";

import * as React from "react";
import { Button as ActionButton } from "@ui-sdk/react/button";
import { CheckIcon, FileCodeIcon } from "lucide-react";

import {
  Clipboard,
  ClipboardIndicator,
  ClipboardInputTrigger,
} from "@/components/ui/clipboard";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
  InputGroupButton,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";

const initialCode = `function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet("world"));`;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function caretPosition(textarea: HTMLTextAreaElement) {
  const lines = textarea.value.slice(0, textarea.selectionStart).split("\n");
  return { line: lines.length, column: lines[lines.length - 1].length + 1 };
}

export default function InputGroupCodeEditor() {
  const [code, setCode] = React.useState(initialCode);
  const [caret, setCaret] = React.useState({ line: 1, column: 1 });
  const [saved, setSaved] = React.useState(true);

  const updateCaret = (event: React.SyntheticEvent<HTMLTextAreaElement>) =>
    setCaret(caretPosition(event.currentTarget));

  return (
    <InputGroup className="max-w-md">
      <InputGroupAddon align="block-start" className="border-b">
        <InputGroupText className="font-mono text-xs">
          <FileCodeIcon />
          script.js
        </InputGroupText>
        <Clipboard value={code} className="ml-auto w-auto">
          <ClipboardInputTrigger aria-label="Copy code">
            <ClipboardIndicator />
          </ClipboardInputTrigger>
        </Clipboard>
      </InputGroupAddon>
      <InputGroupTextarea
        value={code}
        onChange={(event) => {
          setCode(event.target.value);
          setSaved(false);
          updateCaret(event);
        }}
        onSelect={updateCaret}
        spellCheck={false}
        aria-label="Code"
        className="min-h-36 font-mono text-xs leading-relaxed"
      />
      <InputGroupAddon align="block-end" className="border-t">
        <InputGroupText className="text-xs">
          Line {caret.line}, Column {caret.column}
        </InputGroupText>
        <div className="ml-auto flex items-center gap-3">
          {saved ? (
            <InputGroupText className="text-xs">
              <CheckIcon />
              Saved
            </InputGroupText>
          ) : (
            <ActionButton
              onClick={async () => {
                await wait(900);
                setSaved(true);
              }}
              pendingAnnouncement="Saving"
              render={<InputGroupButton variant="default" size="sm" />}
            >
              <Spinner className="hidden in-data-pending:block" />
              Save
            </ActionButton>
          )}
        </div>
      </InputGroupAddon>
    </InputGroup>
  );
}
