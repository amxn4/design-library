import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type CompassMarker = { id: string; bearing: number; label: string };

const names = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
const marks = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
/** Degrees visible across the strip, centred on the heading. */
const span = 180;
const turn = (degrees: number) => ((degrees % 360) + 360) % 360;
/** Signed distance from the heading in -180..180, so north shows at heading 350 and 10. */
const offset = (bearing: number, heading: number) => ((turn(bearing - heading) + 180) % 360) - 180;
const place = (bearing: number, heading: number) => ({ left: `${50 + (offset(bearing, heading) / span) * 100}%` });

export function Compass({
  heading,
  markers = [],
  location,
  className,
  ...props
}: ComponentProps<"div"> & {
  /** Degrees, any value. Normalised to 0–359. */
  heading: number;
  markers?: CompassMarker[];
  location?: string;
}) {
  const current = Math.round(turn(heading)) % 360;
  const direction = names[Math.round(current / 45) % 8];
  const ahead = markers.map((m) => `${m.label} ${Math.round(turn(m.bearing))}°`).join(", ");

  return (
    <div
      role="img"
      aria-label={`Heading ${current}°, ${direction}${location ? `, ${location}` : ""}${ahead ? `. Markers: ${ahead}` : ""}`}
      className={cn("grid w-72 max-w-full grid-cols-1 gap-1", className)}
      {...props}
    >
      <div
        aria-hidden
        className="relative h-10 overflow-hidden rounded-[var(--crit-radius,var(--radius-sm))] border-[length:var(--crit-border,1px)] shadow-[var(--crit-shadow,0_0_#0000)] border-border bg-card/90 font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)] text-xs font-semibold text-card-foreground"
      >
        {Array.from({ length: 24 }, (_, i) => i * 15).map((bearing) => (
          <span
            key={bearing}
            className="absolute top-3 -translate-x-1/2 text-center"
            style={place(bearing, current)}
          >
            {bearing % 45 === 0 ? (
              <span className={bearing === 0 ? "text-primary" : undefined}>{marks[bearing / 45]}</span>
            ) : (
              <span className="mx-auto block h-1.5 w-px bg-muted-foreground" />
            )}
          </span>
        ))}
        {markers.map(({ id, bearing, label }) => (
          <span
            key={id}
            title={label}
            className="absolute bottom-0.5 -translate-x-1/2 text-warning"
            style={place(bearing, current)}
          >
            <span className="block size-2 rotate-45 bg-warning" />
          </span>
        ))}
        <ChevronDown className="absolute -top-0.5 left-1/2 size-4 -translate-x-1/2 text-primary" />
      </div>
      <p
        aria-hidden
        className="flex justify-between gap-2 font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)] text-[0.6875rem] tracking-widest text-muted-foreground uppercase"
      >
        <span className="tabular-nums">{String(current).padStart(3, "0")}°</span>
        {location && <span className="min-w-0 truncate">{location}</span>}
      </p>
    </div>
  );
}
