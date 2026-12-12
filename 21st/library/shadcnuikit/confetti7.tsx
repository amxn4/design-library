"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { shapeFromEmoji, useConfetti } from "@/components/ui/confetti-cannon";

const reactions = [
  { emoji: "🎉", label: "Party", count: 24 },
  { emoji: "🦄", label: "Unicorn", count: 12 },
  { emoji: "🔥", label: "Fire", count: 9 },
  { emoji: "💖", label: "Love", count: 31 },
];

export default function ConfettiEmoji() {
  const { fire } = useConfetti();
  const [counts, setCounts] = React.useState(() =>
    Object.fromEntries(reactions.map((reaction) => [reaction.label, reaction.count])),
  );

  return (
    <ButtonGroup aria-label="Reactions">
      {reactions.map((reaction) => (
        <Button
          key={reaction.label}
          variant="outline"
          aria-label={`${reaction.label}, ${counts[reaction.label]} reactions`}
          onClick={(event) => {
            setCounts((current) => ({
              ...current,
              [reaction.label]: current[reaction.label] + 1,
            }));
            fire({
              from: event.currentTarget,
              shapes: [shapeFromEmoji(reaction.emoji)],
              scalar: 2,
              particleCount: 24,
              spread: 80,
              startVelocity: 28,
              flat: true,
            });
          }}
        >
          <span aria-hidden>{reaction.emoji}</span>
          <span className="text-muted-foreground tabular-nums">{counts[reaction.label]}</span>
        </Button>
      ))}
    </ButtonGroup>
  );
}
