import Link from 'next/link'
import { ArrowRight, Phone } from 'lucide-react'

export interface CtaBannerProps {
  title: string
  subtitle?: string
  primaryCta: { label: string; href: string }
  secondaryCta?: { label: string; href: string }
}

export default function CtaBanner({
  title,
  subtitle,
  primaryCta,
  secondaryCta,
}: CtaBannerProps) {
  return (
    <section className="bg-gradient-to-br from-[#dc2626] to-[#b91c1c] py-16 md:py-20">
      <div className="max-w-5xl mx-auto px-6 text-center text-white">
        <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight">{title}</h2>
        {subtitle && (
          <p className="mt-4 text-lg md:text-xl text-white/90 max-w-2xl mx-auto">{subtitle}</p>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={primaryCta.href}
            className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-white text-[#dc2626] font-medium shadow-md hover:bg-slate-50 transition-colors"
          >
            {primaryCta.label}
            <ArrowRight className="w-4 h-4" />
          </Link>
          {secondaryCta && (
            <Link
              href={secondaryCta.href}
              className="inline-flex items-center gap-2 h-12 px-7 rounded-full border border-white/40 bg-transparent text-white font-medium hover:bg-white/10 transition-colors"
            >
              <Phone className="w-4 h-4" />
              {secondaryCta.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
