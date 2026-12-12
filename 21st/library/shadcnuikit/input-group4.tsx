"use client";

import * as React from "react";
import { Toggle } from "@ui-sdk/react/toggle";
import { EyeIcon, EyeOffIcon, SearchIcon, StarIcon, XIcon } from "lucide-react";

import {
  Clipboard,
  ClipboardControl,
  ClipboardIndicator,
  ClipboardInput,
  ClipboardInputTrigger,
} from "@/components/ui/clipboard";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function InputGroupButtons() {
  const [query, setQuery] = React.useState("Quarterly report");
  const [visible, setVisible] = React.useState(false);

  return (
    <TooltipProvider>
      <div className="grid w-full max-w-sm gap-4">
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            placeholder="acme.com"
            className="pl-0.5!"
            aria-label="Website"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant="secondary">Verify</InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <Clipboard defaultValue="https://acme.com/invite/8f2k-q91d">
          <ClipboardControl>
            <ClipboardInput aria-label="Invite link" />
            <InputGroupAddon align="inline-end">
              <Tooltip>
                <TooltipTrigger asChild>
                  <ClipboardInputTrigger aria-label="Copy invite link">
                    <ClipboardIndicator />
                  </ClipboardInputTrigger>
                </TooltipTrigger>
                <TooltipContent>Copy link</TooltipContent>
              </Tooltip>
            </InputGroupAddon>
          </ClipboardControl>
        </Clipboard>
        <InputGroup>
          <InputGroupInput
            type={visible ? "text" : "password"}
            defaultValue="northwind-2024"
            aria-label="Password"
          />
          <InputGroupAddon align="inline-end">
            <Toggle
              pressed={visible}
              onPressedChange={setVisible}
              aria-label="Show password"
              render={<InputGroupButton size="icon-xs" />}
            >
              {visible ? <EyeOffIcon /> : <EyeIcon />}
            </Toggle>
          </InputGroupAddon>
        </InputGroup>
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
            {query && (
              <InputGroupButton
                size="icon-xs"
                aria-label="Clear search"
                onClick={() => setQuery("")}
              >
                <XIcon />
              </InputGroupButton>
            )}
            <Toggle
              aria-label="Save search"
              render={<InputGroupButton size="icon-xs" />}
              className="data-pressed:text-foreground data-pressed:[&_svg]:fill-current"
            >
              <StarIcon />
            </Toggle>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </TooltipProvider>
  );
}
