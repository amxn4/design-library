import { Star, Shield, Clock, type LucideIcon } from 'lucide-react'

export interface TrustBadge {
  icon: keyof typeof badgeIcons
  text: string
}

const badgeIcons: Record<string, LucideIcon> = {
  star: Star,
  shield: Shield,
  clock: Clock,
}

const iconColor: Record<string, string> = {
  star: 'text-yellow-500',
  shield: 'text-emerald-600',
  clock: 'text-sky-600',
}

export interface TrustBadgesProps {
  badges: TrustBadge[]
}

export default function TrustBadges({ badges }: TrustBadgesProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {badges.map((badge, index) => {
        const Icon = badgeIcons[badge.icon]
        const color = iconColor[badge.icon]
        return (
          <div
            key={index}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 backdrop-blur px-4 py-2 shadow-sm"
          >
            <Icon className={`w-4 h-4 ${color}`} />
            <span className="text-sm font-medium text-slate-900">{badge.text}</span>
          </div>
        )
      })}
    </div>
  )
}
