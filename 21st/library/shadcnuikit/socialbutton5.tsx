"use client";

import { useState } from "react";

import {
  SocialButton,
  type SocialProvider,
} from "@/components/ui/social-button";

const providers: SocialProvider[] = ["google", "github"];

export default function SocialButtonLoading() {
  const [pending, setPending] = useState<SocialProvider | null>(null);

  // Gerçek uygulamada burada OAuth yönlendirmesi başlar.
  const signIn = (provider: SocialProvider) => {
    setPending(provider);
    setTimeout(() => setPending(null), 2000);
  };

  return (
    <div className="grid w-full max-w-xs gap-2">
      {providers.map((provider) => (
        <SocialButton
          key={provider}
          provider={provider}
          loading={pending === provider}
          disabled={pending !== null && pending !== provider}
          onClick={() => signIn(provider)}
          className="w-full"
        >
          {pending === provider ? "Redirecting..." : undefined}
        </SocialButton>
      ))}
    </div>
  );
}
