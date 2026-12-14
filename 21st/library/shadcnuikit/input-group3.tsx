"use client";

import { InfoIcon } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function InputGroupHeaderFooter() {
  return (
    <TooltipProvider>
      <div className="grid w-full max-w-sm gap-4">
        <InputGroup>
          <InputGroupInput id="ig-full-name" placeholder="Jordan Lee" />
          <InputGroupAddon align="block-start">
            <Label htmlFor="ig-full-name" className="text-foreground">
              Full name
            </Label>
            <Tooltip>
              <TooltipTrigger asChild>
                <InputGroupButton
                  size="icon-xs"
                  className="ml-auto rounded-full"
                  aria-label="Why we ask"
                >
                  <InfoIcon />
                </InputGroupButton>
              </TooltipTrigger>
              <TooltipContent>Shown on invoices and receipts</TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupInput
            inputMode="decimal"
            placeholder="$250.00"
            aria-label="Transfer amount"
          />
          <InputGroupAddon align="block-end">
            <InputGroupText className="text-xs">
              Available balance: $2,480.00
            </InputGroupText>
            <InputGroupText className="ml-auto text-xs">USD</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
        <InputGroup>
          <InputGroupAddon align="block-start" className="border-b">
            <Label htmlFor="ig-release-notes" className="text-foreground">
              Release notes
            </Label>
            <InputGroupText className="ml-auto text-xs">
              Markdown
            </InputGroupText>
          </InputGroupAddon>
          <InputGroupTextarea
            id="ig-release-notes"
            placeholder="Summarize what changed in this version..."
            className="min-h-20"
          />
          <InputGroupAddon align="block-end" className="border-t">
            <InputGroupText className="text-xs">
              Visible to all workspace members
            </InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </TooltipProvider>
  );
}
