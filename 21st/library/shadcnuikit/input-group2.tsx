"use client";

import * as React from "react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";

const LIMIT = 120;

export default function InputGroupTextAddons() {
  const [bio, setBio] = React.useState("");

  return (
    <div className="grid w-full max-w-sm gap-4">
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          inputMode="decimal"
          placeholder="0.00"
          aria-label="Price"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText>USD</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>
          <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          placeholder="acme"
          className="pl-0.5!"
          aria-label="Domain"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText>.com</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput placeholder="jordan" aria-label="Work email" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>@northwind.io</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupTextarea
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          maxLength={LIMIT}
          placeholder="Write a short bio..."
          aria-label="Bio"
          className="min-h-20"
        />
        <InputGroupAddon align="block-end">
          <InputGroupText className="text-xs">
            {LIMIT - bio.length} characters left
          </InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}
