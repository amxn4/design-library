import { ArrowRight, Mountain, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function CardOverlay() {
  return (
    <Card className="relative aspect-4/5 w-full max-w-xs justify-end py-0">
      <img
        src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=640&h=800&fit=crop&q=80"
        alt="Open road through a desert valley"
        width={640}
        height={800}
        className="absolute inset-0 size-full object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent" />
      <CardContent className="relative flex flex-col gap-3 pb-5 text-white">
        <div className="flex items-center gap-3 text-xs text-white/80">
          <span className="flex items-center gap-1">
            <Mountain className="size-3.5" />
            Utah, USA
          </span>
          <span className="flex items-center gap-1">
            <Star className="size-3.5 fill-current" />
            4.9 · 212 reviews
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="font-heading text-xl font-medium">
            Canyon Road Escape
          </h3>
          <p className="text-sm text-white/80">
            Five days, three national parks and plenty of open sky.
          </p>
        </div>
        <Button variant="secondary" className="w-full">
          View itinerary
          <ArrowRight data-icon="inline-end" />
        </Button>
      </CardContent>
    </Card>
  );
}
