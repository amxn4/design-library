import { StarIcon } from "lucide-react";

import { Ripple } from "@/components/ui/ripple";

export default function RippleProductCard() {
  return (
    <button
      type="button"
      className="bg-card text-card-foreground hover:bg-muted/40 relative w-full max-w-xs overflow-hidden rounded-xl border text-start transition-colors"
    >
      <Ripple />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80"
        alt="Minimal white wristwatch"
        className="aspect-[4/3] w-full object-cover"
      />
      <span className="flex items-start justify-between gap-3 p-4">
        <span>
          <span className="block font-medium">Classic Watch</span>
          <span className="text-muted-foreground flex items-center gap-1 text-sm">
            <StarIcon className="size-3.5 fill-amber-400 text-amber-400" />
            4.8 · 312 reviews
          </span>
        </span>
        <span className="font-semibold tabular-nums">$129</span>
      </span>
    </button>
  );
}
