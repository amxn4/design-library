// WunderUI Motion (MIT) — https://wunderui.com/motion/card/deck-shuffle
// The front card lifts away and parks at the back while the others move up.
// Pauses on hover or focus. Needs the .wm-deck-shuffle rules (index.css).
import type { CSSProperties, ReactNode } from "react";

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export type DeckCard = { title: string; description: string; icon?: ReactNode };

const DEFAULT_CARDS: DeckCard[] = [
  { title: "Weekly digest", description: "14 updates from your team" },
  { title: "Release notes", description: "Version 2.4 is live" },
  { title: "Billing", description: "Your invoice is ready" },
];

type DeckShuffleProps = {
  /** Exactly three cards: the animation cycles through three positions. */
  cards?: DeckCard[];
  /** Seconds for one full shuffle of all three. */
  duration?: number;
  className?: string;
};

export function DeckShuffle({
  cards = DEFAULT_CARDS,
  duration = 4.5,
  className,
}: DeckShuffleProps) {
  return (
    <div
      className={cx("wm wm-deck-shuffle h-24 w-90 max-w-full", className)}
      style={{ "--wm-duration": `${duration}s` } as CSSProperties}
    >
      {cards.slice(0, 3).map((card) => (
        <div
          key={card.title}
          className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-4 text-card-foreground shadow-sm"
        >
          {card.icon}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {card.title}
            </p>
            <p className="truncate text-sm text-text-secondary">
              {card.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
