import {
  BoxIcon,
  CloudIcon,
  FlameIcon,
  GemIcon,
  HexagonIcon,
  LeafIcon,
  type LucideIcon,
} from "lucide-react";

import { Marquee, MarqueeContent, MarqueeEdge, MarqueeItem } from "@/components/ui/marquee";

const companies: { name: string; icon: LucideIcon }[] = [
  { name: "Northwind", icon: CloudIcon },
  { name: "Hexa Labs", icon: HexagonIcon },
  { name: "Emberline", icon: FlameIcon },
  { name: "Greenleaf", icon: LeafIcon },
  { name: "Cubeworks", icon: BoxIcon },
  { name: "Lumen", icon: GemIcon },
];

export default function MarqueeLogos() {
  return (
    <div className="flex w-full flex-col gap-4">
      <p className="text-muted-foreground text-center text-sm">
        Trusted by product teams around the world
      </p>
      <Marquee aria-label="Customer logos" autoFill gap="3rem" speed={40}>
        <MarqueeContent>
          {companies.map((company) => (
            <MarqueeItem
              key={company.name}
              className="text-muted-foreground flex items-center gap-2 py-2"
            >
              <company.icon aria-hidden="true" className="size-6" />
              <span className="text-lg font-semibold tracking-tight">{company.name}</span>
            </MarqueeItem>
          ))}
        </MarqueeContent>
        <MarqueeEdge side="left" />
        <MarqueeEdge side="right" />
      </Marquee>
    </div>
  );
}
