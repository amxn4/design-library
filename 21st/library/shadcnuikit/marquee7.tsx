import { Marquee, MarqueeContent, MarqueeEdge, MarqueeItem } from "@/components/ui/marquee";

const speeds = [
  { label: "Slow", speed: 20 },
  { label: "Default", speed: 50 },
  { label: "Fast", speed: 120 },
];
const words = ["Design", "Build", "Ship"];

export default function MarqueeSpeed() {
  return (
    <div className="flex w-full flex-col gap-5">
      {speeds.map((row) => (
        <div key={row.label} className="flex flex-col gap-2">
          <span className="text-muted-foreground text-xs font-medium">
            {row.label} ({row.speed}px/s)
          </span>
          <Marquee aria-label={`${row.label} marquee`} autoFill speed={row.speed} gap="2rem">
            <MarqueeContent>
              {words.map((word) => (
                <MarqueeItem key={word} className="text-2xl font-semibold tracking-tight">
                  {word}
                </MarqueeItem>
              ))}
            </MarqueeContent>
            <MarqueeEdge side="left" size="sm" />
            <MarqueeEdge side="right" size="sm" />
          </Marquee>
        </div>
      ))}
    </div>
  );
}
