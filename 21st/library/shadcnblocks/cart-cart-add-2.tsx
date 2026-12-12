"use client";

import { AddToCartButton } from "@/components/shadcnblocks/add-to-cart-button";
import { WishlistButton } from "@/components/shadcnblocks/wishlist-button";

export const title = "Add to cart with price and save";

const Example = () => (
  <div className="flex w-full max-w-sm flex-col gap-4">
    <div className="flex items-baseline justify-between gap-4">
      <p className="font-medium">Over-ear headphones</p>
      <p className="text-sm text-muted-foreground">Sand</p>
    </div>
    <div className="flex gap-2">
      <AddToCartButton
        size="lg"
        price={249}
        className="flex-1"
        onAdd={() => new Promise((resolve) => setTimeout(resolve, 700))}
      />
      <WishlistButton
        name="Over-ear headphones"
        variant="inline"
        className="h-12"
      />
    </div>
  </div>
);

export default Example;
