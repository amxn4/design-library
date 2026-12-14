import { type LucideIcon, type ComponentType } from 'lucide-react'

export interface ValueCardProps {
  icon: ComponentType<{ className?: string }>
  title: string
  description: string
}

export default function ValueCard({ icon: Icon, title, description }: ValueCardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 transition-all hover:shadow-md hover:border-[#dc2626]/30">
      <div className="w-10 h-10 mb-4 rounded-full bg-rose-50 flex items-center justify-center">
        <Icon className="w-5 h-5 text-[#dc2626]" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
    </div>
  )
}
