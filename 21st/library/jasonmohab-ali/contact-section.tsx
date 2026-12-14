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

// === Root: components/contact-section.tsx ===
import { Mail, Phone, MapPin, Clock } from "lucide-react"

export function ContactSection() {
  return (
    <section
      id="contact"
      className="py-20 md:py-28 bg-gradient-to-br from-primary to-primary/90 text-primary-foreground relative overflow-hidden"
    >
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary rounded-full blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-balance">
              Klaar om te starten met uw klimaatproject?
            </h2>
            <p className="text-xl text-primary-foreground/90 max-w-2xl mx-auto leading-relaxed">
              Neem vrijblijvend contact met ons op. Wij beantwoorden al uw vragen en plannen graag een afspraak in voor
              een persoonlijk adviesgesprek op locatie.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <a
              href="mailto:info@khinstallaties.nl"
              className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-all duration-300 group border border-white/20"
            >
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Mail className="w-7 h-7" />
              </div>
              <h3 className="font-semibold mb-2 text-center">E-mail ons</h3>
              <p className="text-sm text-center text-primary-foreground/90">info@khinstallaties.nl</p>
            </a>

            <a
              href="tel:0859025907"
              className="bg-white/10 backdrop-blur-sm rounded-xl p-6 hover:bg-white/20 transition-all duration-300 group border border-white/20"
            >
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Phone className="w-7 h-7" />
              </div>
              <h3 className="font-semibold mb-2 text-center">Bel ons direct</h3>
              <p className="text-sm text-center text-primary-foreground/90">085 902 59 07</p>
            </a>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-7 h-7" />
              </div>
              <h3 className="font-semibold mb-2 text-center">Bezoek ons</h3>
              <p className="text-sm text-center text-primary-foreground/90">
                Seggelant-noord 5E
                <br />
                3237 MG Vierpolders
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Clock className="w-7 h-7" />
              </div>
              <h3 className="font-semibold mb-2 text-center">Openingstijden</h3>
              <p className="text-sm text-center text-primary-foreground/90">
                Ma-Vr: 08:00 - 18:00
                <br />
                Za: Op afspraak
              </p>
            </div>
          </div>

          <div className="text-center bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
            <h3 className="text-2xl font-bold mb-4">Plan direct een afspraak</h3>
            <p className="text-primary-foreground/90 mb-6 max-w-2xl mx-auto">
              Vul het contactformulier bovenaan de pagina in of neem telefonisch contact op. U ontvangt binnen 24 uur
              een reactie van ons team.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="bg-white hover:bg-white/90 text-primary font-semibold px-8">
                <a href="#hero">Vraag offerte aan</a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary font-semibold px-8"
              >
                <a href="tel:0859025907">
                  <Phone className="mr-2 h-5 w-5" />
                  085 902 59 07
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ContactSection;
