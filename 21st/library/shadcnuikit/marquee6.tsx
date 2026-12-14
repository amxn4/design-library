import { Marquee, MarqueeContent, MarqueeEdge, MarqueeItem } from "@/components/ui/marquee";
import type { MarqueeEdgeSize } from "@/components/ui/marquee";

const sizes: MarqueeEdgeSize[] = ["sm", "default", "lg"];
const tiles = ["Analytics", "Billing", "Reports", "Invoices", "Customers", "Settings"];

export default function MarqueeEdgeSizes() {
  return (
    <div className="flex w-full flex-col gap-5">
      {sizes.map((size) => (
        <div key={size} className="flex flex-col gap-2">
          <span className="text-muted-foreground text-xs font-medium">Edge size: {size}</span>
          <Marquee aria-label={`Modules with ${size} edge fade`} autoFill speed={35}>
            <MarqueeContent>
              {tiles.map((tile) => (
                <MarqueeItem
                  key={tile}
                  className="bg-muted text-foreground rounded-md px-4 py-2 text-sm font-medium"
                >
                  {tile}
                </MarqueeItem>
              ))}
            </MarqueeContent>
            <MarqueeEdge side="left" size={size} />
            <MarqueeEdge side="right" size={size} />
          </Marquee>
        </div>
      ))}
    </div>
  );
}
