import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { HealthMeter } from "@/registry/critui/health-meter";

export type PartyMember = {
  id: string;
  name: string;
  health: number;
  maxHealth: number;
  shield?: number;
  shieldMax?: number;
  leader?: boolean;
  /** Knocked out or dead: dims the row and replaces the bars. */
  down?: boolean;
};

export function PartyHud({
  members,
  className,
  ...props
}: ComponentProps<"ul"> & { members: PartyMember[] }) {
  const label = "font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)] text-[0.6875rem] font-semibold tracking-widest uppercase";
  return (
    <ul aria-label="Party" className={cn("grid w-64 max-w-full grid-cols-1 gap-3", className)} {...props}>
      {members.map((member) => (
        <li key={member.id} className={cn("flex items-start gap-2", member.down && "opacity-60")}>
          <span
            aria-hidden
            className="flex size-9 shrink-0 items-center justify-center rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] shadow-[var(--crit-shadow,0_0_#0000)] border-border bg-muted font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)] text-xs font-semibold uppercase"
          >
            {member.name.slice(0, 2)}
          </span>
          <div className="grid min-w-0 flex-1 grid-cols-1 gap-1">
            <span className="flex items-center gap-1.5 text-sm leading-none font-semibold">
              <span className="truncate">{member.name}</span>
              {member.leader && <span className={cn(label, "text-primary")}>Lead</span>}
            </span>
            {member.down ? (
              <span className={cn(label, "text-destructive")}>Down</span>
            ) : (
              <HealthMeter
                value={member.health}
                max={member.maxHealth}
                shield={member.shield}
                shieldMax={member.shieldMax}
                label={`${member.name} health`}
                className="w-full"
              />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
