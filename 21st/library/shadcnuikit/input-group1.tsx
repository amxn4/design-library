"use client";

import * as React from "react";
import {
  CheckIcon,
  CreditCardIcon,
  MailIcon,
  SearchIcon,
  StarIcon,
} from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

export default function InputGroupIcons() {
  const [card, setCard] = React.useState("");
  const digits = card.replace(/\D/g, "");

  return (
    <div className="grid w-full max-w-sm gap-4">
      <InputGroup>
        <InputGroupInput
          placeholder="Search projects..."
          aria-label="Search projects"
        />
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput
          type="email"
          placeholder="you@example.com"
          aria-label="Email"
        />
        <InputGroupAddon>
          <MailIcon />
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput
          value={card}
          onChange={(event) => setCard(event.target.value)}
          inputMode="numeric"
          maxLength={19}
          placeholder="Card number"
          aria-label="Card number"
        />
        <InputGroupAddon>
          <CreditCardIcon />
        </InputGroupAddon>
        {digits.length === 16 && (
          <InputGroupAddon align="inline-end">
            <CheckIcon className="text-primary" />
          </InputGroupAddon>
        )}
      </InputGroup>
      <InputGroup>
        <InputGroupInput
          placeholder="Collection name"
          aria-label="Collection name"
        />
        <InputGroupAddon align="inline-end">
          <StarIcon />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
