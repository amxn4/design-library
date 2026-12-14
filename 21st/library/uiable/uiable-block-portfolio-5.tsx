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

const portfolioItems = [
  {
    image: "https://cdn.21st.dev/assets/mirror/45/45746a86856d30d45b49d13042331463766743922cb4ac4dc417f41fb87f674f.png",
    alt: "Modern corporate workspace",
    title: "Corporate Workspace",
    description:
      "A contemporary office designed to foster collaboration, productivity, and a comfortable working environment.",
  },
  {
    image: "https://cdn.21st.dev/assets/mirror/80/807f9d63541257674ccb178c172c286f25e2c0c792d4247d3d5cbcdc155fcd93.png",
    alt: "Modern meeting lounge",
    title: "Creative Meeting Lounge",
    description:
      "An elegant lounge space created for client meetings, team discussions, and meaningful collaboration.",
  },
  {
    image: "https://cdn.21st.dev/assets/mirror/16/16ecd7f12ed799134855afc58262c4a80f973fd7aa73de25d6470aeb1b9ceac5.png",
    alt: "Open collaboration area",
    title: "Open Collaboration Hub",
    description:
      "A bright and flexible workspace that encourages creativity, teamwork, and innovative thinking.",
  },
]

//  ------------------------------ | PORTFOLIO - 5 | ------------------------------  //

export default function Portfolio5() {
  return (
    <div className="relative overflow-hidden py-24 sm:py-32">
      <div className="absolute inset-0 z-10 bg-linear-to-b from-red-500 to-orange-500"></div>
      <div className="absolute inset-0 z-20 bg-card/85"></div>
      <div className="relative z-30 container mx-auto px-6 lg:px-8">
        <div className="flex flex-col gap-8">
          <div className="mx-auto flex max-w-160 flex-col items-center gap-3 text-center sm:gap-5">
            <h2 className="text-lg font-medium text-slate-800 sm:text-3xl dark:text-slate-50">
              Explore Our Featured Projects
            </h2>
            <p className="max-w-200 text-slate-600 dark:text-slate-100">
              Take a look at some of our recent projects that showcase modern
              design, innovative solutions, and attention to detail. Each
              project reflects our commitment to creating exceptional digital
              experiences.
            </p>
          </div>
          <div className="mx-auto w-330 max-w-full rounded-md border border-card bg-card/20 p-3 md:rounded-3xl md:p-5">
            <div className="flex w-full flex-col items-center justify-center gap-6 lg:flex-row">
              {portfolioItems.map((item, index) => (
                <div key={index} className="basis-full lg:basis-4/12">
                  <div className="flex flex-col gap-4">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="w-full rounded-xl"
                    />
                    <div className="flex flex-row gap-3 px-3">
                      <div className="grow">
                        <div className="flex flex-col gap-2">
                          <p className="line-clamp-1 text-xl text-slate-800 dark:text-slate-100">
                            {item.title}
                          </p>
                          <p className="line-clamp-2 text-base text-slate-600 dark:text-slate-400">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0">
                        <Button
                          variant="link"
                          className="text-white-500 flex size-12 items-center justify-center rounded-lg border-0 text-rose-500 hover:translate-y-1 hover:opacity-90"
                        >
                          <svg
                            className="size-8 transition-all duration-300 group-aria-expanded/accordion-trigger:rotate-90 md:size-8"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              fill="currentColor"
                              d="M16.19 2H7.81C4.17 2 2 4.17 2 7.81v8.37C2 19.83 4.17 22 7.81 22h8.37c3.64 0 5.81-2.17 5.81-5.81V7.81C22 4.17 19.83 2 16.19 2z"
                              className="opacity-0 group-aria-expanded/accordion-trigger:opacity-15"
                            ></path>
                            <path
                              fill="currentColor"
                              d="M10.74 16.28c-.19 0-.38-.07-.53-.22a.754.754 0 010-1.06l3-3-3-3a.754.754 0 010-1.06c.29-.29.77-.29 1.06 0l3.53 3.53c.29.29.29.77 0 1.06l-3.53 3.53c-.15.15-.34.22-.53.22z"
                            ></path>
                          </svg>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4">
            <Button className="rounded-full bg-rose-500 hover:translate-y-1 hover:opacity-90">
              Explore Portfolio
            </Button>
            <Button className="rounded-full bg-card text-card-foreground hover:translate-y-1 hover:opacity-90">
              Get a Free Quote
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
