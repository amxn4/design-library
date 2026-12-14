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

// === Root: components/weheat-calculator.tsx ===
"use client"

import { useState } from "react"
import Link from "next/link"
import { CheckCircle2 } from "lucide-react"

export function WeheatCalculator() {
    const [woningType, setWoningType] = useState<"koop" | "huur">("koop")
    const [verwarming, setVerwarming] = useState<"vloer" | "radiator">("vloer")
    const [pompType, setPompType] = useState<"hybride" | "all-electric">("hybride")
    const [kentGas, setKentGas] = useState<"ja" | "nee">("ja")
    const [gasVerbruik, setGasVerbruik] = useState(1500)

    // Simple calculation based on gas usage
    const gasReductie = pompType === "hybride" ? 0.65 : 0.95
    const gasPrijs = 1.25
    const besparing = Math.round(gasVerbruik * gasReductie * gasPrijs)
    const gasM3Bespaard = Math.round(gasVerbruik * gasReductie)
    const investering = pompType === "hybride" ? 3895 : 5995
    const terugverdientijd = (investering / besparing).toFixed(1)

    return (
        <section className="py-20 bg-white border-t border-border">
            <div className="container mx-auto px-4">
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C03038]/10 text-[#A02830] text-sm font-semibold mb-4">
                        Rekenhulp
                    </div>
                    <h2 className="text-3xl md:text-4xl font-bold mb-4">Bereken je besparing met een warmtepomp</h2>
                </div>

                <div className="max-w-4xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        {/* Left: Form */}
                        <div className="space-y-6">
                            {/* Koop/Huur */}
                            <div>
                                <label className="text-sm font-semibold text-slate-700 block mb-3">Woningtype</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => setWoningType("koop")}
                                        className={`py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${woningType === "koop" ? "border-[#C03038] bg-[#C03038]/5 text-orange-700" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
                                    >
                                        Koop
                                    </button>
                                    <button
                                        onClick={() => setWoningType("huur")}
                                        className={`py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${woningType === "huur" ? "border-[#C03038] bg-[#C03038]/5 text-orange-700" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
                                    >
                                        Huur
                                    </button>
                                </div>
                            </div>

                            {/* Verwarming */}
                            <div>
                                <label className="text-sm font-semibold text-slate-700 block mb-3">Waarmee verwarm jij je woning?</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => setVerwarming("vloer")}
                                        className={`py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${verwarming === "vloer" ? "border-[#C03038] bg-[#C03038]/5 text-orange-700" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
                                    >
                                        Vloerverwarming
                                    </button>
                                    <button
                                        onClick={() => setVerwarming("radiator")}
                                        className={`py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${verwarming === "radiator" ? "border-[#C03038] bg-[#C03038]/5 text-orange-700" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
                                    >
                                        Radiatoren
                                    </button>
                                </div>
                            </div>

                            {/* Pomp Type */}
                            <div>
                                <label className="text-sm font-semibold text-slate-700 block mb-3">Kies jouw type warmtepomp</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => setPompType("hybride")}
                                        className={`py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${pompType === "hybride" ? "border-[#C03038] bg-[#C03038]/5 text-orange-700" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
                                    >
                                        Hybride
                                    </button>
                                    <button
                                        onClick={() => setPompType("all-electric")}
                                        className={`py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${pompType === "all-electric" ? "border-[#C03038] bg-[#C03038]/5 text-orange-700" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
                                    >
                                        All-Electric
                                    </button>
                                </div>
                            </div>

                            {/* Gas verbruik */}
                            <div>
                                <label className="text-sm font-semibold text-slate-700 block mb-3">Ken je je gemiddeld jaarlijks gasverbruik?</label>
                                <div className="grid grid-cols-2 gap-3 mb-4">
                                    <button
                                        onClick={() => setKentGas("ja")}
                                        className={`py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${kentGas === "ja" ? "border-[#C03038] bg-[#C03038]/5 text-orange-700" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
                                    >
                                        Ja
                                    </button>
                                    <button
                                        onClick={() => setKentGas("nee")}
                                        className={`py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all ${kentGas === "nee" ? "border-[#C03038] bg-[#C03038]/5 text-orange-700" : "border-slate-200 text-slate-600 hover:border-slate-300"}`}
                                    >
                                        Nee
                                    </button>
                                </div>

                                {kentGas === "ja" && (
                                    <div>
                                        <label className="text-xs text-slate-500 block mb-2">Vul je gemiddeld jaarlijks gasverbruik in</label>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="500"
                                                max="4000"
                                                step="50"
                                                value={gasVerbruik}
                                                onChange={(e) => setGasVerbruik(Number(e.target.value))}
                                                className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#C03038]"
                                            />
                                            <div className="flex items-center gap-1 bg-slate-100 rounded-lg px-3 py-2 min-w-[100px]">
                                                <span className="text-lg font-bold text-slate-900">{gasVerbruik}</span>
                                                <span className="text-xs text-slate-500">m³/jaar</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right: Results */}
                        <div className="bg-[#F8F9FA] rounded-2xl p-8">
                            <h3 className="text-lg font-bold text-slate-900 mb-6">Geschat resultaat</h3>

                            <div className="space-y-5">
                                <div className="bg-white rounded-xl p-5 border border-slate-200">
                                    <p className="text-xs text-slate-500 mb-1">Investering</p>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-2xl font-bold text-slate-900">€ {investering.toLocaleString("nl-NL")}</span>
                                        {pompType === "hybride" && (
                                            <span className="text-sm line-through text-slate-400">€ {(investering + 500).toLocaleString("nl-NL")}</span>
                                        )}
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl p-5 border border-slate-200">
                                    <p className="text-xs text-slate-500 mb-1">Besparing jaarlijks</p>
                                    <div className="flex items-baseline gap-3">
                                        <span className="text-2xl font-bold text-green-600">€ {besparing.toLocaleString("nl-NL")}</span>
                                        <span className="text-sm text-slate-500">{gasM3Bespaard} m³ gas</span>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl p-5 border border-[#C03038]/20 border-2">
                                    <p className="text-xs text-slate-500 mb-1">Terugverdientijd</p>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-3xl font-bold text-[#A02830]">{terugverdientijd}</span>
                                        <span className="text-sm text-slate-500">jaar</span>
                                    </div>
                                </div>
                            </div>

                            <Button size="lg" className="w-full mt-6 bg-[#C03038] hover:bg-[#A02830] text-white rounded-full h-12 text-base font-semibold shadow-lg" asChild>
                                <Link href="/afspraak-inplannen">
                                    Vrijblijvend advies aanvragen
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default WeheatCalculator;
