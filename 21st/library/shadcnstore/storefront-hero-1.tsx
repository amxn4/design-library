import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Star, ArrowRight } from "lucide-react";

const featuredProducts = [
  {
    id: "prod_001",
    sku: "WH-XB900N",
    name: "Wireless Noise-Canceling Headphones",
    brand: "Sony",
    price: 199.99,
    originalPrice: 249.99,
    rating: 4.8,
    reviewCount: 1247,
    inStock: true,
    isNew: true,
    isOnSale: false,
    image:
      "https://cdn.21st.dev/assets/mirror/96/968087c4e55a43af2f70b2bb7bd61c9b54949a378fdf936fb7d3051f598a144e.avif",
    colors: ["#000000", "#1E3A8A", "#991B1B"],
  },
  {
    id: "prod_002",
    sku: "SWP-2024",
    name: "Smart Watch Pro Series 7",
    brand: "Apple",
    price: 279.99,
    originalPrice: 349.99,
    rating: 4.9,
    reviewCount: 892,
    inStock: true,
    isNew: false,
    isOnSale: true,
    image:
      "https://cdn.21st.dev/assets/mirror/bd/bd4e32f9c5ea3c500c630ffb95e2f771b560ec21fde69eca391feca28f4815a6.avif",
    colors: ["#1F2937", "#F3F4F6", "#F59E0B"],
  },
];

const StorefrontHero1 = () => {
  return (
    <div className="from-primary/5 to-background relative overflow-hidden bg-gradient-to-br">
      <div className="relative z-10 mx-auto w-full max-w-7xl flex flex-col items-center justify-between gap-12 px-4 sm:px-6 lg:px-8 py-16 lg:py-20 xl:flex-row xl:items-start">
        {/* Left Content */}
        <div className="mx-auto max-w-xl text-center lg:mx-0 xl:text-left">
          <div className="border-primary/20 bg-primary/5 text-primary inline-flex items-center rounded-full border px-4 py-1.5 text-sm font-medium backdrop-blur-sm">
            Summer Collection 2024
          </div>
          <h1 className="text-foreground mt-8 text-4xl font-bold tracking-tight sm:text-5xl md:text-7xl">
            Experience the Future of{" "}
            <span className="from-primary to-primary/70 bg-gradient-to-r bg-clip-text text-transparent">
              Smart Living
            </span>
          </h1>
          <p className="text-muted-foreground mt-8 text-lg">
            Discover premium quality products designed for your everyday life.
            Experience the perfect blend of style, comfort, and innovation with
            our exclusive collection.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center xl:justify-start">
            <Button
              size="lg"
              className="group relative cursor-pointer overflow-hidden px-8 py-6 text-base font-medium"
            >
              <span className="relative z-10 flex items-center gap-2">
                Shop Now
                <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </span>
              <span className="bg-primary/5 absolute inset-0 -z-0 opacity-0 transition-opacity group-hover:opacity-100"></span>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="group relative cursor-pointer overflow-hidden px-8 py-6 text-base font-medium"
            >
              <span className="relative z-10 flex items-center gap-2">
                <ShoppingBag />
                View Offers
              </span>
            </Button>
          </div>
        </div>

        {/* Right Content - Product Showcase */}
        <div className="w-full max-w-2xl lg:mt-0">
          <div className="grid gap-6 sm:grid-cols-2">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="bg-card relative h-full overflow-hidden rounded-lg border shadow-sm transition-shadow hover:shadow-md"
              >
                {/* Product Badges */}
                <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                  {product.isNew && (
                    <Badge variant="secondary" className="rounded-full">
                      New
                    </Badge>
                  )}
                  {product.isOnSale && (
                    <Badge variant="destructive" className="rounded-full">
                      {Math.round(
                        ((product.originalPrice - product.price) /
                          product.originalPrice) *
                          100,
                      )}
                      % OFF
                    </Badge>
                  )}
                </div>

                {/* Product Image */}
                <div className="relative aspect-square overflow-hidden">
                  <img
                    src={product.image}
                    alt={`${product.brand} ${product.name}`}
                    className="size-full object-cover"
                    loading="lazy"
                  />
                  {!product.inStock && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                      <span className="rounded bg-white/90 px-3 py-1 text-sm font-medium">
                        Out of Stock
                      </span>
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <div className="text-muted-foreground mb-1 text-sm font-medium">
                    {product.brand}
                  </div>
                  <h3 className="mb-2 font-medium">{product.name}</h3>

                  {/* Price */}
                  <div className="mb-3">
                    <span className="text-lg font-bold">
                      ${product.price.toFixed(2)}
                    </span>
                    {product.isOnSale && (
                      <span className="text-muted-foreground ms-2 text-sm line-through">
                        ${product.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>

                  {/* Color Swatches */}
                  <div className="mb-4 flex items-center">
                    <span className="text-muted-foreground me-2 text-sm">
                      Colors:
                    </span>
                    <div className="flex gap-1">
                      {product.colors.map((color, i) => (
                        <button
                          key={i}
                          className="size-5 rounded-full border"
                          style={{ backgroundColor: color }}
                          aria-label={`Color option ${i + 1}`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Rating */}
                  <div className="mb-4 flex items-center">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`size-4 ${i < Math.floor(product.rating) ? "fill-foreground text-foreground" : "text-muted-foreground"}`}
                        />
                      ))}
                    </div>
                    <span className="text-muted-foreground ms-2 text-sm">
                      ({product.reviewCount.toLocaleString()})
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      className="h-9 px-4 py-2 w-full cursor-pointer"
                      disabled={!product.inStock}
                    >
                      <ShoppingBag />
                      Add to Cart
                    </Button>
                    <Button
                      className="h-9 px-4 py-2 w-full cursor-pointer"
                      disabled={!product.inStock}
                    >
                      Buy Now
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className="bg-primary/10 absolute -top-32 -right-32 size-96 rounded-full blur-3xl" />
      <div className="bg-secondary/30 absolute -bottom-32 -left-32 size-96 rounded-full blur-3xl" />
    </div>
  );
};

export default StorefrontHero1;
