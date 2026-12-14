import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Marquee, MarqueeContent, MarqueeItem } from "@/components/ui/marquee";
import { cn } from "@/lib/utils";

const stocks = [
  { symbol: "ACME", price: "182.40", change: 1.24 },
  { symbol: "GLOBX", price: "94.12", change: -0.86 },
  { symbol: "INITC", price: "311.05", change: 2.31 },
  { symbol: "UMBR", price: "48.77", change: -1.92 },
  { symbol: "STARK", price: "256.90", change: 0.42 },
  { symbol: "WAYNE", price: "131.18", change: 0.97 },
];

export default function MarqueeTicker() {
  return (
    <Marquee
      aria-label="Market prices"
      autoFill
      pauseOnHover
      pauseOnKeyboard
      gap="1.5rem"
      speed={60}
      className="border-y py-3"
    >
      <MarqueeContent>
        {stocks.map((stock) => {
          const up = stock.change >= 0;
          return (
            <MarqueeItem key={stock.symbol} className="flex items-center gap-2 text-sm">
              <span className="font-semibold">{stock.symbol}</span>
              <span className="text-muted-foreground tabular-nums">${stock.price}</span>
              <Badge
                variant="outline"
                className={cn("tabular-nums", up ? "text-success" : "text-destructive")}
              >
                {up ? <TrendingUpIcon /> : <TrendingDownIcon />}
                {up ? "+" : ""}
                {stock.change.toFixed(2)}%
              </Badge>
            </MarqueeItem>
          );
        })}
      </MarqueeContent>
    </Marquee>
  );
}
