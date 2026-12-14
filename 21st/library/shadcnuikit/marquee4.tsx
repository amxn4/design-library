import { Marquee, MarqueeContent, MarqueeEdge, MarqueeItem } from "@/components/ui/marquee";

const updates = [
  { title: "Right to left", description: "The loop follows the reading direction of the page" },
  { title: "No provider", description: "Direction comes from the dir attribute around it" },
  { title: "Mirrored edges", description: "Both fades stay in place when the layout flips" },
  { title: "Same API", description: "Nothing to change in your markup for RTL locales" },
  { title: "Clean gaps", description: "Spacing stays even between every repeated card" },
];

export default function MarqueeRtl() {
  return (
    <div dir="rtl" className="w-full">
      <Marquee aria-label="Right to left updates" pauseOnHover>
        <MarqueeContent>
          {updates.map((update) => (
            <MarqueeItem
              key={update.title}
              className="bg-card text-card-foreground flex w-64 flex-col gap-1 rounded-lg border p-4 shadow-xs"
            >
              <p className="text-sm font-medium">{update.title}</p>
              <p className="text-muted-foreground line-clamp-2 text-sm">{update.description}</p>
            </MarqueeItem>
          ))}
        </MarqueeContent>
        <MarqueeEdge side="left" />
        <MarqueeEdge side="right" />
      </Marquee>
    </div>
  );
}
