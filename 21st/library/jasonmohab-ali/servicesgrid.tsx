import Link from 'next/link'
import { type LucideIcon, ArrowRight, type ComponentType } from 'lucide-react'

export interface ServiceCardItem {
  icon: ComponentType<{ className?: string }>
  title: string
  description: string
  href: string
}

export interface ServicesGridProps {
  title?: string
  subtitle?: string
  services: ServiceCardItem[]
}

export default function ServicesGrid({
  title = 'Onze diensten',
  subtitle,
  services,
}: ServicesGridProps) {
  return (
    <section className="py-16 md:py-20">
      <div className="max-w-6xl mx-auto px-6">
        {title && (
          <div className="text-center mb-12">
            <span className="inline-block px-4 py-1 bg-rose-50 text-[#dc2626] text-sm font-medium rounded-full uppercase tracking-wide">
              Wat wij doen
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-bold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-3 text-slate-600 max-w-2xl mx-auto">{subtitle}</p>}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => {
            const Icon = service.icon
            return (
              <Link
                key={index}
                href={service.href}
                className="group relative rounded-xl border border-slate-200 bg-white p-6 transition-all hover:border-[#dc2626]/30 hover:shadow-lg hover:-translate-y-1"
              >
                <div className="w-12 h-12 mb-4 rounded-lg bg-rose-50 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-[#dc2626]" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{service.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-4">{service.description}</p>
                <span className="inline-flex items-center text-sm font-medium text-[#dc2626] group-hover:gap-2 transition-all">
                  Meer info
                  <ArrowRight className="w-4 h-4 ml-1" />
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
