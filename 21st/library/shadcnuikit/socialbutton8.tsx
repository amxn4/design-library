"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import {
  SocialIcon,
  type SocialProvider,
  socialProviders,
} from "@/components/ui/social-button";

const accounts: { provider: SocialProvider; detail: string }[] = [
  { provider: "google", detail: "olivia@gmail.com" },
  { provider: "github", detail: "@olivia-martin" },
  { provider: "slack", detail: "Acme workspace" },
  { provider: "figma", detail: "olivia@acme.com" },
];

export default function SocialButtonConnectedAccounts() {
  const [connected, setConnected] = useState<SocialProvider[]>([
    "google",
    "github",
  ]);

  const toggle = (provider: SocialProvider) =>
    setConnected((current) =>
      current.includes(provider)
        ? current.filter((item) => item !== provider)
        : [...current, provider],
    );

  return (
    <ItemGroup className="w-full max-w-md gap-2">
      {accounts.map(({ provider, detail }) => {
        const isConnected = connected.includes(provider);
        return (
          <Item key={provider} variant="outline">
            <ItemMedia variant="icon">
              <SocialIcon provider={provider} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{socialProviders[provider]}</ItemTitle>
              <ItemDescription>
                {isConnected ? detail : "Not connected"}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button
                size="sm"
                variant={isConnected ? "outline" : "default"}
                onClick={() => toggle(provider)}
              >
                {isConnected ? "Disconnect" : "Connect"}
              </Button>
            </ItemActions>
          </Item>
        );
      })}
    </ItemGroup>
  );
}
