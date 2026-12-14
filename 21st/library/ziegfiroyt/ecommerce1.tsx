"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils";

interface Product {
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  badge?: string;
  rating?: number;
  reviewCount?: number;
}

interface Ecommerce1Props {
  badge?: {
    label: string;
    variant?: "default" | "secondary" | "outline";
  };
  heading?: string;
  description?: string;
  products?: Product[];
  currency?: string;
  onAddToCart?: (product: Product) => void;
  className?: string;
}

export const ecommerce1Demo: Ecommerce1Props = {
  badge: { label: "New Arrivals", variant: "outline" },
  heading: "Shop our latest collection",
  description:
    "Discover our handpicked selection of premium products designed for modern living.",
  currency: "$",
  products: [
    {
      name: "Minimal Desk Lamp",
      price: 89,
      originalPrice: 129,
      image:
        "https://cdn.21st.dev/assets/mirror/c0/c0f82fcc37da2a87edfcf3fc5f00faf84f7cd6412f53ab25c8d7446d5fb25838.jpg",
      badge: "Sale",
      rating: 4.8,
      reviewCount: 124,
    },
    {
      name: "Ceramic Vase Set",
      price: 65,
      image:
        "https://cdn.21st.dev/assets/mirror/96/96c38882ead90fc7fa153b9b782b2a7d032d2e3d8f1fc830cba4be00a54bb132.jpg",
      rating: 4.9,
      reviewCount: 89,
    },
    {
      name: "Wooden Side Table",
      price: 199,
      image:
        "https://cdn.21st.dev/assets/mirror/d0/d0dc062baa213f5a87b3a7a13ea53ec144a4715f1dffa3b3f70be3f6489391fc.jpg",
      badge: "Bestseller",
      rating: 4.7,
      reviewCount: 256,
    },
    {
      name: "Linen Throw Blanket",
      price: 79,
      originalPrice: 99,
      image:
        "https://cdn.21st.dev/assets/mirror/43/4383b74c85e76d87a780b07a7cd9be7a8807fcf10aed83ff6411dc69d52d6be2.jpg",
      rating: 4.6,
      reviewCount: 67,
    },
  ],
};

export function Ecommerce1({
  badge,
  heading,
  description,
  products = [],
  currency = "$",
  onAddToCart,
  className,
}: Ecommerce1Props) {
  if (products.length === 0) return null;

  const productCount = products.length;
  const gridCols =
    productCount % 4 === 0
      ? "lg:grid-cols-4"
      : productCount % 3 === 0 || productCount > 4
        ? "lg:grid-cols-3"
        : "lg:grid-cols-2";

  return (
    <section className={cn("py-16 md:py-24 w-full", className)}>
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        {/* Header */}
        {(badge || heading || description) && (
          <div className="mx-auto mb-8 md:mb-12 max-w-3xl text-center">
            {badge && (
              <div className="mb-4 flex justify-center">
                <Badge variant={badge.variant ?? "default"}>
                  {badge.label}
                </Badge>
              </div>
            )}
            {heading && (
              <h2 className="text-2xl font-semibold md:text-4xl">{heading}</h2>
            )}
            {description && (
              <p className="mt-4 text-base md:text-lg text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        )}

        {/* Products Grid */}
        <div className={cn("grid gap-6 sm:grid-cols-2", gridCols)}>
          {products.map((product, index) => (
            <div
              key={index}
              className="group/ecommerce1 relative rounded-lg border bg-card overflow-hidden transition-all hover:shadow-lg"
            >
              {/* Image */}
              <div className="relative aspect-square overflow-hidden bg-muted">
                <img
                  src={product.image}
                  width={500}
                  height={500}
                  alt={product.name}
                  className="size-full object-cover transition-transform duration-300 group-hover/ecommerce1:scale-105"
                />
                {product.badge && (
                  <Badge className="absolute left-3 top-3" variant="secondary">
                    {product.badge}
                  </Badge>
                )}
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-medium">{product.name}</h3>

                {/* Rating */}
                {product.rating && (
                  <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                    <span className="text-yellow-500">★</span>
                    <span>{product.rating}</span>
                    {product.reviewCount && (
                      <span>({product.reviewCount})</span>
                    )}
                  </div>
                )}

                {/* Price */}
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-lg font-semibold">
                    {currency}
                    {product.price}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-muted-foreground line-through">
                      {currency}
                      {product.originalPrice}
                    </span>
                  )}
                </div>

                {/* Add to Cart */}
                <Button
                  className="mt-4 w-full"
                  size="lg"
                  onClick={() => onAddToCart?.(product)}
                >
                  <ShoppingCart className="size-4" />
                  Add to Cart
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Ecommerce1;
