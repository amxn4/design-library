import { type LucideIcon, Users, Award, Clock, Briefcase, Star, Heart, type ComponentType } from 'lucide-react'

const iconMap: Record<string, LucideIcon | ComponentType<{ className?: string }>> = {
  users: Users,
  award: Award,
  clock: Clock,
  briefcase: Briefcase,
  star: Star,
  heart: Heart,
}

export interface Stat {
  icon: keyof typeof iconMap
  value: string
  label: string
}

export interface StatRowProps {
  stats: Stat[]
}

export default function StatRow({ stats }: StatRowProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
      {stats.map((stat, index) => {
        const Icon = iconMap[stat.icon]
        return (
          <div key={index} className="flex flex-col items-center text-center">
            <div className="w-16 h-16 mb-3 rounded-full bg-rose-50 flex items-center justify-center">
              <Icon className="w-7 h-7 text-[#dc2626]" />
            </div>
            <div className="text-3xl md:text-4xl font-bold text-slate-900">{stat.value}</div>
            <div className="text-sm text-slate-600 mt-1">{stat.label}</div>
          </div>
        )
      })}
    </div>
  )
}
