import { ArrowDownToLine, Sparkles } from "lucide-react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

// ---- inlined from components/ui/button.tsx ----
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-md px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-md",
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

// ---- inlined from registry/blocks/cta/cta-3/source/components/cta.tsx ----
export function Cta() {
  return (
    <section aria-labelledby="cta-heading" className="relative w-full">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl border">
        <div className="relative z-10 grid min-h-120 items-center gap-8 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:pt-0">
          <div className="mx-auto max-w-xl px-6 text-center sm:px-8 lg:mx-0 lg:pl-14 lg:text-left">
            <div className="mb-4 inline-flex items-center gap-2 rounded-4xl bg-accent px-4 py-1 text-xs text-accent-foreground lg:text-sm">
              <Sparkles className="size-3 sm:size-3.5" />
              <span>New Feature</span>
            </div>
            <h2
              id="cta-heading"
              className="text-balance text-2xl font-bold text-foreground md:text-3xl xl:text-4xl"
            >
              Ready to get started?
            </h2>
            <p className="mt-4 text-pretty text-sm text-muted-foreground md:text-base xl:text-lg">
              Empower your team to create at the speed of thought. Ship faster,
              iterate smarter, and scale effortlessly.
            </p>
            <div className="mt-8 flex justify-center lg:justify-start">
              <Button
                size="lg"
                className="h-11 rounded-full px-5 text-sm font-semibold sm:px-8 sm:text-base"
              >
                Download App
                <ArrowDownToLine className="ml-2" />
              </Button>
            </div>
          </div>
          <div className="relative h-64 w-full self-stretch lg:h-full">
            {/* `priority` preloads this image (it's the LCP element on this section);
               `sizes` lets Next pick an appropriately sized srcset per viewport. */}
            <img
              src="https://cdn.21st.dev/assets/mirror/e0/e0a7f3c9746361d2b447db179f1cbb8e7b35f672ac03be2e22498fb217426ae9.png"
              alt="App preview on a mobile phone"
              fill
              className="object-contain object-center lg:object-bottom-right lg:translate-x-10 drop-shadow-2xl"
              sizes="(min-width: 1024px) 40vw, 100vw"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Page() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center px-4 py-4">
      <Cta />
    </div>
  )
}
