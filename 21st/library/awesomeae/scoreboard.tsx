import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export type ScoreboardPlayer = {
  id: string;
  name: string;
  kills: number;
  deaths: number;
  assists?: number;
  score?: number;
  /** Milliseconds. */
  ping?: number;
};

/** Rows render in the given order: sort `players` yourself. Render one board per team. */
export function Scoreboard({
  players,
  player,
  caption,
  className,
  ...props
}: ComponentProps<"div"> & {
  players: ScoreboardPlayer[];
  /** The local player's name, highlighted when listed. */
  player?: string;
  /** Team or match name above the table. */
  caption?: string;
}) {
  const showAssists = players.some((p) => p.assists !== undefined);
  const showScore = players.some((p) => p.score !== undefined);
  const showPing = players.some((p) => p.ping !== undefined);
  const head = "px-2 py-1.5 text-right text-[0.6875rem] font-semibold tracking-widest text-muted-foreground uppercase";
  const cell = "px-2 py-1.5 text-right tabular-nums";

  return (
    <div
      className={cn(
        "max-w-full overflow-x-auto rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] shadow-[var(--crit-shadow,0_0_#0000)] border-border bg-card text-card-foreground",
        className,
      )}
      {...props}
    >
      <table className="w-full min-w-72 border-collapse font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)] text-sm">
        {caption && (
          <caption className="border-b border-border px-2 py-1.5 text-left text-xs font-semibold tracking-widest text-primary uppercase">
            {caption}
          </caption>
        )}
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className={cn(head, "w-8")}>
              #
            </th>
            <th scope="col" className={cn(head, "text-left")}>
              Player
            </th>
            <th scope="col" aria-label="Kills" className={head}>
              <abbr title="Kills" className="no-underline">K</abbr>
            </th>
            <th scope="col" aria-label="Deaths" className={head}>
              <abbr title="Deaths" className="no-underline">D</abbr>
            </th>
            {showAssists && (
              <th scope="col" aria-label="Assists" className={head}>
                <abbr title="Assists" className="no-underline">A</abbr>
              </th>
            )}
            {showScore && (
              <th scope="col" className={head}>
                Score
              </th>
            )}
            {showPing && (
              <th scope="col" className={head}>
                Ping
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {players.map((p, index) => (
            <tr
              key={p.id}
              aria-current={p.name === player ? "true" : undefined}
              className={cn("border-b border-border/50 last:border-b-0", p.name === player && "bg-primary/15")}
            >
              <td className={cn(cell, "text-muted-foreground")}>{index + 1}</td>
              <th scope="row" className={cn("max-w-40 truncate px-2 py-1.5 text-left font-semibold", p.name === player && "text-primary")}>
                {p.name}
              </th>
              <td className={cell}>{p.kills}</td>
              <td className={cell}>{p.deaths}</td>
              {showAssists && <td className={cell}>{p.assists ?? "–"}</td>}
              {showScore && <td className={cn(cell, "font-semibold")}>{p.score ?? "–"}</td>}
              {showPing && (
                <td
                  className={cn(
                    cell,
                    p.ping === undefined
                      ? "text-muted-foreground"
                      : p.ping < 60
                        ? "text-success"
                        : p.ping < 120
                          ? "text-warning"
                          : "text-destructive",
                  )}
                >
                  {p.ping ?? "–"}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
