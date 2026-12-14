"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/ui/button.tsx ----
// third-party

// types
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "hover:bg-primary-600 [a]:hover:bg-primary-600 bg-primary text-white",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "px-4 py-2 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "px-2.5 px-3 py-1 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "px-5 py-3 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        icon: "size-8",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants };

// shadcn

const products = [
  {
    name: "Pink Blossom Plant",
    bgClass: "bg-pink-500",
    description:
      "A beautiful indoor flowering plant that adds freshness and elegance to any space.",
    price: "$140",
    image: "https://cdn.21st.dev/assets/mirror/a2/a2655becf827b34848a53ce76e6246877aa7e2c83ce5d63dfcd4f7af5d323262.png",
  },
  {
    name: "Premium Bomber Jacket",
    bgClass: "bg-yellow-500",
    description:
      "Stylish and comfortable bomber jacket crafted with premium materials for everyday wear.",
    price: "$180",
    image: "https://cdn.21st.dev/assets/mirror/b4/b4fd3300a1ede57431ff93a21c55b54bd355a0f1ef6763a776613c11c6f6aad4.png",
  },
  {
    name: "Travel Suitcase",
    bgClass: "bg-purple-500",
    description:
      "Lightweight hard-shell luggage with spacious storage and smooth 360° spinner wheels.",
    price: "$300",
    image: "https://cdn.21st.dev/assets/mirror/81/81d8dc0c6e1cccde23b82a516edb2c56194e47f6979c50df01d839f6ee7614d2.png",
  },
  {
    name: "Ceramic Coffee Mug",
    bgClass: "bg-green-500",
    description:
      "Premium ceramic mug designed to keep your favorite coffee or tea warm for longer.",
    price: "$140",
    image: "https://cdn.21st.dev/assets/mirror/9d/9daaa305b6564c4e0b8f9ace45bb2b358b6eef136dcbf61ed1b02bd82bf8d379.png",
  },
  {
    name: "Premium Beauty Essentials",
    bgClass: "bg-cyan-500",
    description:
      "Discover our luxury beauty essentials crafted with high-quality ingredients for radiant, healthy-looking skin every day.",
    price: "$320",
    image: "https://cdn.21st.dev/assets/mirror/61/6116be9999da514905719caa6d9dbe906a26e08b308377fc8b185b2576412e81.png",
  },
]

//  ------------------------------ | E - COMMERCE 9 | ------------------------------  //

export default function Ecommerce9() {
  return (
    <section className="bg-slate-900 py-20 lg:py-28">
      <div className="container mx-auto px-6 lg:px-8">
        <div className="flex flex-col gap-8">
          <div className="mx-auto flex max-w-150 flex-col items-center gap-2 text-center sm:gap-4">
            <div className="flex flex-col gap-1 sm:gap-2">
              <span className="text-sm font-medium tracking-wider text-sky-500 uppercase">
                Featured Products
              </span>
              <h2 className="text-lg font-medium text-slate-100 sm:text-2xl">
                Explore Our Best Selling Collection
              </h2>
            </div>

            <p className="max-w-190 text-slate-300">
              Discover premium products carefully selected for quality, style,
              and everyday convenience. Shop our featured collection at great
              prices.
            </p>
          </div>
          <div className="grid grid-cols-12 items-stretch gap-6">
            <div className="col-span-12 lg:col-span-6">
              <div className="grid grid-cols-12 items-stretch gap-6">
                {products.slice(0, 4).map((product, idx) => (
                  <div key={idx} className="col-span-12 md:col-span-6">
                    <div className="relative h-full overflow-hidden rounded-lg bg-slate-800 p-5 sm:p-8">
                      <div className="flex h-full flex-col gap-6">
                        <div className="flex flex-1 items-center">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="mx-auto h-auto w-full md:w-3/4"
                          />
                        </div>
                        <div className="flex flex-col items-start justify-between gap-3">
                          <h4 className="line-clamp-1 font-medium text-slate-100">
                            {product.name}
                          </h4>
                          <p className="line-clamp-2 text-base text-slate-300">
                            {product.description}
                          </p>
                          <Button
                            size="lg"
                            className={`w-full rounded-full text-white hover:translate-y-1 hover:opacity-90 ${product.bgClass}`}
                          >
                            Buy Now at {product.price}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-span-12 lg:col-span-6">
              <div className="relative h-full overflow-hidden rounded-lg bg-slate-800 p-5 sm:p-8">
                <div className="flex h-full flex-col gap-6">
                  <div className="flex flex-1 items-center">
                    <img
                      src={products[4].image}
                      alt={products[4].name}
                      className="mx-auto h-auto w-full lg:w-3/4"
                    />
                  </div>
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
                    <div className="flex flex-col items-start gap-3">
                      <h4 className="line-clamp-1 font-medium text-slate-100">
                        {products[4].name}
                      </h4>
                      <p className="line-clamp-3 text-base text-slate-300">
                        {products[4].description}
                      </p>
                      <p className="text-lg font-semibold text-slate-100">
                        {products[4].price}
                      </p>
                    </div>
                    <Button
                      size="lg"
                      className={`rounded-full text-white hover:translate-y-1 hover:opacity-90 ${products[4].bgClass}`}
                    >
                      Buy Now
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
