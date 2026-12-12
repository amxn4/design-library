import type { ComponentProps } from "react";
import { Crosshair } from "lucide-react";
import { cn } from "@/lib/utils";

export type KillFeedEntry = {
  id: string;
  killer: string;
  victim: string;
  weapon?: string;
  headshot?: boolean;
};

/** Newest entry last. Trim `entries` yourself to expire old rows. */
export function KillFeed({
  entries,
  player,
  className,
  ...props
}: ComponentProps<"ol"> & {
  entries: KillFeedEntry[];
  /** The local player's name, highlighted when they appear. */
  player?: string;
}) {
  return (
    <ol
      aria-label="Kill feed"
      aria-live="polite"
      className={cn("grid max-w-full grid-cols-1 justify-items-end gap-1", className)}
      {...props}
    >
      {entries.map(({ id, killer, victim, weapon, headshot }) => (
        <li
          key={id}
          className={cn(
            "flex max-w-full items-center gap-2 rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] shadow-[var(--crit-shadow,0_0_#0000)] bg-card/90 px-2 py-1 font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)] text-xs font-semibold text-card-foreground",
            killer === player || victim === player ? "border-primary" : "border-border",
          )}
        >
          <span className="sr-only">
            {killer} eliminated {victim}
            {weapon && ` with ${weapon}`}
            {headshot && ", headshot"}
          </span>
          <span aria-hidden className={cn("min-w-0 truncate pr-0.5", killer === player && "text-primary")}>
            {killer}
          </span>
          {weapon && (
            <span aria-hidden className="shrink-0 text-[0.6875rem] text-muted-foreground uppercase">
              {weapon}
            </span>
          )}
          {headshot && <Crosshair aria-hidden className="size-3.5 shrink-0 text-destructive" />}
          <span aria-hidden className={cn("min-w-0 truncate pr-0.5", victim === player ? "text-destructive" : "text-muted-foreground")}>
            {victim}
          </span>
        </li>
      ))}
    </ol>
  );
}
