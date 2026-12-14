import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Converts a local image path to Bunny CDN URL
 * @param path - Local image path (e.g., "/images/products/image.webp" or "/logo.png")
 * @returns Full Bunny CDN URL
 */
export function getBunnyImageUrl(path: string): string {
  // Remove leading slash if present
  const cleanPath = path.startsWith('/') ? path.slice(1) : path
  return `https://khinstallaties.b-cdn.net/public/${cleanPath}`
}

export function getImageSrc(path?: string): string {
  if (!path) {
    return "/placeholder.svg"
  }

  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) {
    return path
  }

  return `/${path}`
}

export function getAbsoluteImageUrl(path?: string, baseUrl = "https://khinstallaties.nl"): string {
  const src = getImageSrc(path)
  return src.startsWith("http://") || src.startsWith("https://") ? src : `${baseUrl}${src}`
}

// === Inlined: components/ui/button.tsx ===
import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'


const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive:
          'bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60',
        outline:
          'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost:
          'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'h-10 rounded-md px-6 has-[>svg]:px-4',
        icon: 'size-9',
        'icon-sm': 'size-8',
        'icon-lg': 'size-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }

// === Root: components/action-buttons.tsx ===
import { ArrowRight, MessageCircle } from "lucide-react"
import Link from "next/link"

export function ActionButtons() {
  return (
    <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 animate-fade-in-up">
      <Button
        size="lg"
        asChild
        className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white font-semibold h-12 sm:h-14 px-6 sm:px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 w-full sm:w-auto"
      >
        <Link href="/afspraak-inplannen">
          Afspraak inplannen
          <ArrowRight className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
        </Link>
      </Button>
      <Button
        size="lg"
        asChild
        variant="outline"
        className="h-12 sm:h-14 px-6 sm:px-8 rounded-xl border-2 font-semibold bg-green-50 hover:bg-green-100 text-green-700 border-green-300 hover:border-green-400 transition-all duration-300 transform hover:scale-105 w-full sm:w-auto"
      >
        <a href="https://wa.me/31859025907" target="_blank" rel="noopener noreferrer">
          <MessageCircle className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
          WhatsApp
        </a>
      </Button>
    </div>
  )
}

export default ActionButtons
