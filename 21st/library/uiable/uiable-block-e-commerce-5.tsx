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

// Curve Icons
function CurveIcon() {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 50 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M50 0C22.3858 0 0 22.3858 0 50V0H50Z" fill="currentColor" />
    </svg>
  )
}

const products = [
  {
    image: "https://cdn.21st.dev/assets/mirror/a5/a5b56fd30f1feafbad1eaa9d616cd73af9fdac8b2752ac71aa01d9b4501bb165.png",
    name: "Luxury Sofa Set",
    price: "799",
  },
  {
    image: "https://cdn.21st.dev/assets/mirror/ef/efe5c85696c6a9191ee872e73178e3ff2f558cbabc121d1409a3ff7e15a9758a.png",
    name: "Wardrobe with TV Unit",
    price: "999",
  },
  {
    image: "https://cdn.21st.dev/assets/mirror/ac/ac06754777e89e8cee6d833dcbe1269cc76ea72dfd129e2a0bf3fa87d81fac55.png",
    name: "Contemporary Dining Table",
    price: "599",
  },
]

//  ------------------------------ | E - COMMERCE 5 | ------------------------------  //

export default function Ecommerce5() {
  return (
    <div className="relative overflow-hidden bg-slate-900 py-24 sm:py-32">
      <div className="relative z-30 container mx-auto px-6 lg:px-8">
        <div className="flex flex-col gap-12">
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
            <p className="text-lg font-semibold tracking-wider text-cyan-500 uppercase">
              Premium Home Collection
            </p>
            <h2 className="text-lg font-medium text-white sm:text-4xl">
              Transform Your Living Space
            </h2>
            <p className="max-w-120 text-slate-300">
              Discover high-quality, architecturally styled furniture pieces
              designed to bring warmth, comfort, and premium aesthetics into
              your home.
            </p>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-12 gap-6">
            {products.map((product, index) => (
              <div
                key={index}
                className="col-span-12 md:col-span-6 lg:col-span-4"
              >
                <div className="w-full overflow-hidden rounded-xl bg-slate-900 p-0">
                  <div className="group relative overflow-hidden rounded-lg">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full transition-all duration-500 group-hover:scale-125"
                    />
                    <div className="absolute top-0 left-0 flex flex-col items-start justify-start">
                      <div className="flex items-center gap-1 rounded-br-xl bg-slate-900 py-2 pr-4">
                        <div className="absolute top-0 right-0 size-3 translate-x-full text-slate-900">
                          <CurveIcon />
                        </div>
                        <span className="text-lg font-medium text-slate-300 sm:text-2xl">
                          {product.name}
                        </span>
                      </div>
                      <div className="relative flex items-center gap-1 rounded-br-xl bg-slate-900 py-2 pr-4">
                        <div className="absolute top-0 right-0 size-3 translate-x-full rotate-0 text-slate-900">
                          <CurveIcon />
                        </div>
                        <div className="text-cardslate-900 absolute bottom-0 left-0 size-3 translate-y-full rotate-0">
                          <CurveIcon />
                        </div>
                        <span className="text-xl font-semibold text-slate-50 sm:text-5xl">
                          <span className="text-lg font-light sm:text-3xl">
                            $
                          </span>
                          {product.price}
                        </span>
                      </div>
                    </div>
                    <div className="absolute right-0 bottom-0 z-10">
                      <div className="absolute bottom-0 left-0 size-4 -translate-x-full rotate-180 text-slate-900">
                        <CurveIcon />
                      </div>
                      <div className="absolute top-0 right-0 size-4 -translate-y-full rotate-180 text-slate-900">
                        <CurveIcon />
                      </div>
                      <div className="max-w-100 rounded-tl-2xl bg-slate-900 pt-4 pl-4">
                        <Button
                          size="lg"
                          className="rounded-xl bg-cyan-500 hover:opacity-90 md:px-10"
                        >
                          Shop Now
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
