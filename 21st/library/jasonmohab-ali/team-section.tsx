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

// === Root: components/team-section.tsx ===
import Image from "next/image"
import { CheckCircle2, Users, Award, Clock } from "lucide-react"

export function TeamSection() {
  return (
    <section id="over-ons" className="py-20 md:py-28 bg-gradient-to-br from-accent/30 to-muted/20">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="relative">
            <div className="relative h-96 lg:h-[550px] rounded-2xl overflow-hidden shadow-2xl">
              <Image
                src="/images/betrouwbare partner.jpg"
                alt="KH Installaties Team met bedrijfsbusjes"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>

              {/* Stats overlay */}
              <div className="absolute bottom-6 left-6 right-6 grid grid-cols-3 gap-4">
                <div className="bg-white/95 backdrop-blur-sm rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-primary">15+</p>
                  <p className="text-xs text-muted-foreground">Jaar ervaring</p>
                </div>
                <div className="bg-white/95 backdrop-blur-sm rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-primary">131+</p>
                  <p className="text-xs text-muted-foreground">Tevreden klanten</p>
                </div>
                <div className="bg-white/95 backdrop-blur-sm rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-primary">5.0</p>
                  <p className="text-xs text-muted-foreground">Gemiddeld cijfer</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <span className="text-secondary font-semibold text-sm uppercase tracking-wider mb-3 block">
              Over KH Installaties
            </span>
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-foreground text-balance">
              Uw betrouwbare partner voor klimaatoplossingen
            </h2>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              Sinds 2020 is KH Installaties uw specialist voor professionele installatie en onderhoud van
              klimaatsystemen in Vierpolders, Rotterdam en omstreken. Met een team van ervaren, NEN 3140 gecertificeerde
              monteurs leveren wij hoogwaardige oplossingen voor particulieren en bedrijven.
            </p>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
              Wij werken uitsluitend met A-merken zoals Mitsubishi, Daikin, LG, Remeha en Intergas. Door onze jarenlange
              ervaring en vakkennis kunnen wij u optimaal adviseren over de beste keuze voor uw specifieke situatie. Van
              klassieke CV-ketels tot innovatieve warmtepompen en energiezuinige airconditioning: wij verzorgen het
              complete traject van advies tot nazorg.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 mb-8">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Ervaren team</h3>
                  <p className="text-sm text-muted-foreground">Gecertificeerde monteurs met 15+ jaar vakkennis</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Award className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Kwaliteitsgarantie</h3>
                  <p className="text-sm text-muted-foreground">NEN 3140 gecertificeerd installatiebedrijf</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Tevreden klanten</h3>
                  <p className="text-sm text-muted-foreground">Gemiddeld beoordeeld met 5.0 sterren</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Snelle service</h3>
                  <p className="text-sm text-muted-foreground">Offerte binnen 24 uur, montage binnen 1 week</p>
                </div>
              </div>
            </div>

            <Button
              size="lg"
              className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold px-8"
            >
              Lees meer over ons
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default TeamSection;
