"use client";

import * as React from "react";
import { Button as ActionButton } from "@ui-sdk/react/button";
import { AtSignIcon, CheckIcon, MailIcon, SearchIcon } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";

const files = [
  "Brand guidelines.pdf",
  "Budget forecast.xlsx",
  "Launch checklist.md",
  "Onboarding deck.key",
  "Product roadmap.pdf",
  "Q3 board report.pdf",
  "Team offsite notes.md",
  "User research summary.docx",
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function useDebouncedCheck(value: string, delay: number) {
  const [checkedValue, setCheckedValue] = React.useState(value);

  React.useEffect(() => {
    const timer = setTimeout(() => setCheckedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return { pending: value !== checkedValue, checkedValue };
}

export default function InputGroupLoading() {
  const [query, setQuery] = React.useState("");
  const [username, setUsername] = React.useState("jordan");
  const search = useDebouncedCheck(query, 700);
  const handle = useDebouncedCheck(username, 900);

  return (
    <div className="grid w-full max-w-sm gap-4">
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search files..."
          aria-label="Search files"
        />
        <InputGroupAddon align="inline-end">
          {search.pending ? (
            <Spinner />
          ) : (
            search.checkedValue && (
              <InputGroupText className="text-xs">
                {
                  files.filter((file) =>
                    file
                      .toLowerCase()
                      .includes(search.checkedValue.toLowerCase()),
                  ).length
                }{" "}
                results
              </InputGroupText>
            )
          )}
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>
          <AtSignIcon />
        </InputGroupAddon>
        <InputGroupInput
          value={username}
          onChange={(event) =>
            setUsername(event.target.value.replace(/\s/g, ""))
          }
          placeholder="username"
          aria-label="Username"
        />
        <InputGroupAddon align="inline-end">
          {handle.pending ? (
            <>
              <InputGroupText className="text-xs">Checking</InputGroupText>
              <Spinner />
            </>
          ) : (
            handle.checkedValue && (
              <InputGroupText className="text-foreground text-xs">
                Available
                <CheckIcon className="text-primary" />
              </InputGroupText>
            )
          )}
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput
          value="Saving changes..."
          disabled
          aria-label="Workspace name"
        />
        <InputGroupAddon align="inline-end">
          <Spinner />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>
          <MailIcon />
        </InputGroupAddon>
        <InputGroupInput
          type="email"
          placeholder="you@example.com"
          aria-label="Email"
        />
        <InputGroupAddon align="inline-end">
          <ActionButton
            onClick={() => wait(1500)}
            pendingAnnouncement="Subscribing"
            render={<InputGroupButton variant="default" />}
          >
            <Spinner className="hidden size-3.5 in-data-pending:block" />
            Subscribe
          </ActionButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
