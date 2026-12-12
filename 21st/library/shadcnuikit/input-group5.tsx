"use client";

import * as React from "react";
import { CornerDownLeftIcon, FilterIcon, SearchIcon } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

export default function InputGroupKeyboardShortcut() {
  const searchRef = React.useRef<HTMLInputElement>(null);
  const filterRef = React.useRef<HTMLInputElement>(null);
  const [note, setNote] = React.useState("");
  const [notes, setNotes] = React.useState<string[]>([]);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isTyping(event.target)
      )
        return;
      const target =
        event.key === "/"
          ? searchRef
          : event.key.toLowerCase() === "f"
            ? filterRef
            : null;
      if (!target) return;
      event.preventDefault();
      target.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="grid w-full max-w-sm gap-4">
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          ref={searchRef}
          placeholder="Search documentation..."
          aria-label="Search documentation"
          aria-keyshortcuts="/"
        />
        <InputGroupAddon align="inline-end">
          <Kbd>/</Kbd>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>
          <FilterIcon />
        </InputGroupAddon>
        <InputGroupInput
          ref={filterRef}
          placeholder="Filter issues"
          aria-label="Filter issues"
          aria-keyshortcuts="F"
        />
        <InputGroupAddon align="inline-end">
          <Kbd>F</Kbd>
        </InputGroupAddon>
      </InputGroup>
      <div className="grid gap-2">
        <InputGroup>
          <InputGroupInput
            value={note}
            onChange={(event) => setNote(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || !note.trim()) return;
              setNotes((items) => [note.trim(), ...items]);
              setNote("");
            }}
            placeholder="Add a quick note"
            aria-label="Quick note"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupText className="text-xs">to save</InputGroupText>
            <Kbd>
              <CornerDownLeftIcon />
            </Kbd>
          </InputGroupAddon>
        </InputGroup>
        {notes.length > 0 && (
          <ul className="text-muted-foreground grid gap-1 px-1 text-xs">
            {notes.slice(0, 3).map((item, index) => (
              <li key={`${notes.length - index}-${item}`} className="truncate">
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
