import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'
import TrustBadges from './heroconstruction-utils/trust-badges'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface HeroConstructionProps {
  eyebrow?: string
  /** Title with optional `**highlighted**` segment. Pass the un-highlighted string + a separate `highlighted` prop, or use the helper below. */
  title: string
  highlighted?: string
  subtitle: string
  primaryCta: { label: string; href: string }
  secondaryCta?: { label: string; href: string }
  trustBadges?: Parameters<typeof TrustBadges>[0]['badges']
  image: { src: string; alt: string }
  badge?: { value: string; label: string }
  className?: string
}

export default function HeroConstruction({
  eyebrow,
  title,
  highlighted,
  subtitle,
  primaryCta,
  secondaryCta,
  trustBadges,
  image,
  badge,
  className,
}: HeroConstructionProps) {
  const heading = highlighted ? (
    <>
      {title.split(highlighted)[0]}
      <span className="text-[#dc2626]">{highlighted}</span>
      {title.split(highlighted)[1]}
    </>
  ) : (
    title
  )

  return (
    <section className={cn('relative overflow-hidden bg-gradient-to-b from-white to-rose-50/40 py-16 md:py-24', className)}>
      <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div>
          {eyebrow && (
            <span className="inline-block px-4 py-1 mb-5 bg-rose-50 text-[#dc2626] text-sm font-medium rounded-full uppercase tracking-wide">
              {eyebrow}
            </span>
          )}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 leading-[1.1]">
            {heading}
          </h1>
          <p className="mt-5 text-lg text-slate-600 max-w-xl">{subtitle}</p>
          {trustBadges && (
            <div className="mt-6">
              <TrustBadges badges={trustBadges} />
            </div>
          )}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={primaryCta.href}
              className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-[#dc2626] text-white font-medium shadow-md hover:bg-[#b91c1c] transition-colors"
            >
              {primaryCta.label}
              <ArrowRight className="w-4 h-4" />
            </Link>
            {secondaryCta && (
              <Link
                href={secondaryCta.href}
                className="inline-flex items-center gap-2 h-12 px-7 rounded-full border border-slate-300 bg-white text-slate-900 font-medium hover:bg-slate-50 transition-colors"
              >
                {secondaryCta.label}
              </Link>
            )}
          </div>
        </div>
        <div className="relative aspect-[4/3] lg:aspect-[5/4] rounded-2xl overflow-hidden shadow-xl">
          <Image src={image.src} alt={image.alt} fill className="object-cover" priority />
          {badge && (
            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur rounded-xl shadow-lg px-4 py-3 flex items-center gap-2">
              <span className="text-2xl font-bold text-[#dc2626]">{badge.value}</span>
              <span className="text-sm text-slate-600 max-w-[80px] leading-tight">{badge.label}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
