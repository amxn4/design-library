"use client";

import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";

/** React port of Forza UI's FzAvatar.vue (reka-ui AvatarRoot/Image/Fallback -> @radix-ui/react-avatar). */
export interface FzAvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  status?: "online" | "away" | "busy" | "offline";
}

export default function FzAvatar({ name, src, size = "md", status }: FzAvatarProps) {
  const initials = React.useMemo(() => {
    const words = name.trim().split(/\s+/).filter(Boolean);
    const letters =
      words.length > 1 ? words[0][0] + words[words.length - 1][0] : words[0]?.slice(0, 2);
    return (letters ?? "?").toUpperCase();
  }, [name]);

  // The same name always lands on the same palette tone.
  const tone = React.useMemo(() => {
    const tones = ["accent", "positive", "warning", "info"];
    let hash = 0;
    for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
    return tones[Math.abs(hash) % tones.length];
  }, [name]);

  return (
    <span
      className="fz-avatar"
      data-size={size}
      style={{ "--avatar-tone": `var(--fz-${tone})` } as React.CSSProperties}
    >
      <AvatarPrimitive.Root className="avatar-root">
        {src && <AvatarPrimitive.Image src={src} alt={name} className="avatar-image" />}
        {/* Radix treats delayMs 0 as immediate too; undefined renders the fallback at once. */}
        <AvatarPrimitive.Fallback
          delayMs={src ? 400 : undefined}
          className="avatar-fallback"
          role="img"
          aria-label={name}
        >
          {initials}
        </AvatarPrimitive.Fallback>
      </AvatarPrimitive.Root>
      {status && (
        <span className="avatar-status" data-status={status} role="img" aria-label={status} />
      )}
    </span>
  );
}
