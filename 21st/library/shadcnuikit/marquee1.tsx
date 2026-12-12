import { Marquee, MarqueeContent, MarqueeEdge, MarqueeItem } from "@/components/ui/marquee";

const features = [
  {
    title: "Keyboard first",
    description: "Focus the strip and press Space to pause or resume the scrolling content.",
  },
  {
    title: "Pause on hover",
    description: "Motion stops while the pointer rests on the strip so every card stays readable.",
  },
  {
    title: "Seamless loop",
    description: "A hidden clone follows the content, so the loop never shows an empty gap.",
  },
  {
    title: "Reduced motion",
    description: "People who prefer less motion get a static list they can scroll by hand.",
  },
  {
    title: "Theme tokens",
    description: "Cards, edges and focus rings use the colors defined in your global theme.",
  },
];

export default function MarqueeDemo() {
  return (
    <Marquee aria-label="Product features" pauseOnHover pauseOnKeyboard>
      <MarqueeContent>
        {features.map((feature) => (
          <MarqueeItem
            key={feature.title}
            className="bg-card text-card-foreground flex w-64 flex-col gap-1 rounded-lg border p-4 shadow-xs"
          >
            <p className="text-sm font-medium">{feature.title}</p>
            <p className="text-muted-foreground line-clamp-2 text-sm">{feature.description}</p>
          </MarqueeItem>
        ))}
      </MarqueeContent>
      <MarqueeEdge side="left" />
      <MarqueeEdge side="right" />
    </Marquee>
  );
}
