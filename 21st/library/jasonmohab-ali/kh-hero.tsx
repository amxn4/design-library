
// === Inlined: lib/utils.ts ===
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

// === Inlined: components/ui/input.tsx ===
function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
        'focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]',
        'aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive',
        className,
      )}
      {...props}
    />
  )
}

export { Input }

// === Inlined: components/ui/label.tsx ===
'use client'



function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        'flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50',
        className,
      )}
      {...props}
    />
  )
}

export { Label }

// === Inlined: lib/cal-prefill.ts ===
const CAL_BOOKING_URL =
  "https://cal.com/khinstallaties/30min?overlayCalendar=true&slot=2026-07-08T09%3A30%3A00.000Z"

type CalPrefillInput = {
  firstName?: string
  lastName?: string
  email?: string
  phone?: string
  notes?: string
}

export function buildCalPrefillUrl(input: CalPrefillInput) {
  const url = new URL(CAL_BOOKING_URL)
  const name = [input.firstName, input.lastName].filter(Boolean).join(" ").trim()

  if (name) url.searchParams.set("name", name)
  if (input.email) url.searchParams.set("email", input.email)
  if (input.phone) url.searchParams.set("attendeePhoneNumber", input.phone)
  if (input.notes) url.searchParams.set("notes", input.notes)

  return url.toString()
}

// === Root: components/hero.tsx ===
"use client"

import type React from "react"

import { useState } from "react"
import { ArrowRight, Phone, CheckCircle2, Sparkles, User, Mail, MapPin, AirVent, Flame, Home, Wrench, Wind, Droplet, Briefcase } from 'lucide-react'
import Link from "next/link"

export function Hero() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    service: "",
  })

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'hero',
          ...formData,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Er is een fout opgetreden')
      }

      // Show success message
      const { toast } = await import('sonner')
      toast.success('Offerte aanvraag verzonden!', {
        description: 'We hebben uw aanvraag ontvangen en nemen zo spoedig mogelijk contact met u op.',
      })

      const calUrl = buildCalPrefillUrl({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        notes: `Homepage offerte aanvraag: ${formData.service || "Algemeen"}`,
      })
      if (window.confirm("Uw aanvraag is ontvangen. Wilt u ook direct een vrijblijvend adviesgesprek inplannen?")) {
        window.open(calUrl, "_blank", "noopener,noreferrer")
      }

      // Reset form
      setFormData({
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
        service: "",
      })
    } catch (error) {
      const { toast } = await import('sonner')
      toast.error('Fout opgetreden', {
        description: error instanceof Error ? error.message : 'Er is een fout opgetreden bij het versturen van uw aanvraag.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const serviceOptions = [
    { value: "airconditioning", label: "Airconditioning", icon: AirVent, description: "Koeling & klimaat" },
    { value: "cv-ketel", label: "CV-Ketel", icon: Flame, description: "Verwarming" },
    { value: "onderhoud", label: "Onderhoud", icon: Wrench, description: "Service & onderhoud" },
    { value: "boiler", label: "Boiler", icon: Droplet, description: "Warm water" },
    { value: "warmtepomp", label: "Warmtepomp", icon: Home, description: "Duurzaam verwarmen" },
    { value: "zakelijk", label: "Zakelijk", icon: Briefcase, description: "Bedrijfsoplossingen" },
  ]

  return (
    <section className="relative text-white min-h-[95vh] flex items-center overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-black/60 z-10"></div>
        <img
          src="/images/hero-afbeelding.jpg"
          alt="KH Installaties"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 z-10">
          <div className="absolute top-20 right-10 w-[500px] h-[500px] bg-white/10 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-20 left-10 w-[600px] h-[600px] bg-[#c1262e]/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/3 w-[400px] h-[400px] bg-white/5 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }}></div>
      </div>

      <div className="container mx-auto px-4 py-20 md:py-24 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="text-center lg:text-left space-y-8">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-6 py-3 rounded-full text-sm font-semibold animate-fade-in-scale border border-white/20">
              <span className="flex h-2.5 w-2.5 rounded-full bg-green-400">
                <span className="animate-ping absolute inline-flex h-2.5 w-2.5 rounded-full bg-green-400 opacity-75"></span>
              </span>
              <span>Erkend installatiebedrijf sinds 2020</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tight animate-fade-in-up">
              <span className="block mb-2 sm:mb-3">Uw specialist in</span>
              <span className="block bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/90">
                duurzame klimaatoplossingen
              </span>
            </h1>

            <p className="text-base sm:text-xl md:text-2xl text-white/95 max-w-2xl mx-auto lg:mx-0 leading-relaxed animate-fade-in-up font-light">
              KH Installaties verzorgt de volledige installatie, onderhoud en verduurzaming van uw klimaatsystemen.
              Van energiezuinige airco's tot hoogrendement CV-ketels en innovatieve warmtepompen.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start animate-fade-in-up">
              <Button size="lg" asChild className="bg-white hover:bg-white/90 text-primary font-semibold px-8 h-16 text-lg shadow-2xl hover:shadow-premium-hover transition-all duration-300 group rounded-xl">
                <Link href="/producten">
                  <Sparkles className="mr-2 h-5 w-5 text-secondary" />
                  Bekijk ons assortiment
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>

              <Button
                size="lg"
                variant="outline"
                asChild
                className="bg-white/10 backdrop-blur-md border-2 border-white/30 text-white hover:bg-white hover:text-primary font-semibold px-8 h-16 text-lg transition-all duration-300 rounded-xl"
              >
                <a href="tel:0859025907">
                  <Phone className="mr-2 h-5 w-5" />
                  085 902 59 07
                </a>
              </Button>
            </div>

            <div className="flex flex-wrap gap-6 justify-center lg:justify-start items-center pt-6 animate-fade-in-up">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-5 h-5 text-yellow-400 fill-current" viewBox="0 0 20 20">
                      <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                    </svg>
                  ))}
                </div>
                <span className="font-bold text-lg">5.0</span>
              </div>
              <div className="font-medium bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">131+ tevreden klanten</div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
                <span className="font-medium">NEN 3140 gecertificeerd</span>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-5 sm:p-8 md:p-10 animate-fade-in-scale border border-white/20">
            <div className="text-center mb-6 sm:mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-primary to-secondary rounded-2xl mb-4 sm:mb-5 shadow-xl">
                <Phone className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2 sm:mb-3">Plan direct een afspraak</h2>
              <p className="text-muted-foreground text-base sm:text-lg">Vrijblijvende offerte binnen 24 uur</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Voornaam *"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    required
                    className="h-14 border-2 border-border focus:border-primary transition-all duration-300 rounded-xl text-base pl-12 pr-4 input-glow"
                  />
                </div>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Achternaam"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="h-14 border-2 border-border focus:border-primary transition-all duration-300 rounded-xl text-base pl-12 pr-4 input-glow"
                  />
                </div>
              </div>

              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="tel"
                  placeholder="Telefoonnummer *"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                  className="h-14 border-2 border-border focus:border-primary transition-all duration-300 rounded-xl text-base pl-12 pr-4 input-glow"
                />
              </div>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="E-mailadres"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="h-14 border-2 border-border focus:border-primary transition-all duration-300 rounded-xl text-base pl-12 pr-4 input-glow"
                />
              </div>

              <div className="space-y-3">
                <Label className="text-base font-semibold text-foreground">Selecteer een dienst</Label>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {serviceOptions.map((option) => {
                    const Icon = option.icon
                    return (
                      <label
                        key={option.value}
                        className={`relative flex flex-col items-center justify-center min-h-[68px] p-2 sm:p-3 border-2 rounded-xl cursor-pointer transition-all duration-300 hover:border-primary hover:shadow-md ${formData.service === option.value
                            ? 'border-primary bg-primary/5 shadow-md'
                            : 'border-border bg-background'
                          }`}
                      >
                        <input
                          type="radio"
                          name="service"
                          value={option.value}
                          checked={formData.service === option.value}
                          onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                          className="sr-only"
                        />
                        <Icon className={`w-6 h-6 sm:w-7 sm:h-7 mb-1 sm:mb-1.5 transition-colors ${formData.service === option.value ? 'text-primary' : 'text-muted-foreground'
                          }`} />
                        <span className={`font-semibold text-xs sm:text-sm transition-colors text-center leading-tight ${formData.service === option.value ? 'text-primary' : 'text-foreground'
                          }`}>
                          {option.label}
                        </span>
                        <span className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 text-center leading-tight hidden sm:block">{option.description}</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-primary via-[#0856a8] to-secondary hover:opacity-90 text-white font-bold h-16 text-lg rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02]"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Bezig met verzenden...
                  </>
                ) : (
                  <>
                    Vraag offerte aan
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>

              <div className="flex items-start gap-2 pt-2">
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-muted-foreground leading-relaxed">
                  <strong className="text-foreground">100% vrijblijvend</strong> - Binnen 24 uur reactie • Scherpe prijzen • Persoonlijk advies
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero;
