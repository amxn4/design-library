import * as React from 'react'
import type { LucideIcon } from 'lucide-react'
import { SectionCard } from '@/components/ui/section-card'

export { ProgressItem } from '@/components/ui/progress-item'

export interface ProgressBreakdownProps {
  title?: string
  description?: string
  headerIcon?: LucideIcon
  className?: string
  children?: React.ReactNode
}

export function ProgressBreakdown({
  title,
  description,
  headerIcon: HeaderIcon,
  className,
  children,
}: ProgressBreakdownProps) {
  return (
    <SectionCard
      data-slot="progress-breakdown"
      title={title ?? 'Breakdown'}
      description={description}
      className={className}
      contentClassName="space-y-4"
      headerAction={HeaderIcon ? <HeaderIcon className="text-muted-foreground size-5" /> : undefined}
    >
      {children}
    </SectionCard>
  )
}
