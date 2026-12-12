"use client";

import * as React from "react";
import { HeartIcon } from "lucide-react";

import { shapeFromPath, useConfetti } from "@/components/ui/confetti-cannon";
import { Toggle } from "@/components/ui/toggle";

const heart =
  "M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3.2 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.7 0 6 3.7 4.5 7.2C19.5 16.4 12 21 12 21z";

export default function ConfettiCustomShape() {
  const { fire } = useConfetti();
  const [liked, setLiked] = React.useState(false);
  const toggleRef = React.useRef<HTMLButtonElement>(null);

  return (
    <Toggle
      ref={toggleRef}
      variant="outline"
      pressed={liked}
      onPressedChange={(pressed) => {
        setLiked(pressed);
        if (!pressed) return;
        fire({
          from: toggleRef.current,
          shapes: [shapeFromPath(heart)],
          particleCount: 40,
          spread: 90,
          startVelocity: 30,
          scalar: 1.4,
          ticks: 120,
          announcement: "Liked",
        });
      }}
      className="data-[state=on]:*:[svg]:fill-current"
    >
      <HeartIcon />
      {liked ? "Liked" : "Like"}
    </Toggle>
  );
}
