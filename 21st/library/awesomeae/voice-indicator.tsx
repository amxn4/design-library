import type { ComponentProps } from "react";
import { Mic, MicOff, Radio } from "lucide-react";
import { cn } from "@/lib/utils";

export function VoiceIndicator({
  talking,
  muted = false,
  range,
  level,
  channel,
  className,
  ...props
}: ComponentProps<"div"> & {
  talking: boolean;
  /** Wins over `talking`. */
  muted?: boolean;
  /** Voice range name, for example "Whisper", "Normal", "Shout". */
  range?: string;
  /** Range step shown as bars. */
  level?: 1 | 2 | 3;
  /** Radio channel, shown with a radio icon. */
  channel?: string;
}) {
  const state = muted ? "Muted" : talking ? "Talking" : "Idle";
  const Icon = muted ? MicOff : Mic;

  return (
    <div
      role="img"
      aria-label={`Voice: ${state.toLowerCase()}${range ? `, range ${range}` : ""}${channel ? `, radio channel ${channel}` : ""}`}
      className={cn(
        "inline-flex max-w-full items-center gap-2.5 rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] shadow-[var(--crit-shadow,0_0_#0000)] border-border bg-card/90 p-1.5 pr-3 font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)] text-card-foreground",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] [&_svg]:size-5",
          muted
            ? "border-destructive bg-muted text-destructive"
            : talking
              ? "animate-pulse border-primary bg-primary text-primary-foreground motion-reduce:animate-none"
              : "border-border bg-muted text-muted-foreground",
        )}
      >
        <Icon />
      </span>
      <span aria-hidden className="grid min-w-0 gap-0.5 text-xs">
        <span className={cn("font-semibold tracking-widest uppercase", muted && "text-destructive line-through", !muted && talking && "text-primary")}>
          {state}
        </span>
        <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
          {level !== undefined && (
            <span className="flex h-3 items-end gap-0.5">
              {[1, 2, 3].map((bar) => (
                <span
                  key={bar}
                  className={cn("w-1 rounded-[calc(var(--crit-radius,var(--radius-sm))/4)]", bar <= level ? "bg-primary" : "bg-muted-foreground/30")}
                  style={{ height: `${bar * 33.3}%` }}
                />
              ))}
            </span>
          )}
          {range && <span className="truncate">{range}</span>}
          {channel && (
            <span className="flex shrink-0 items-center gap-1">
              <Radio className="size-3" />
              {channel}
            </span>
          )}
        </span>
      </span>
    </div>
  );
}
