import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export interface SectionHeaderProps {
  eyebrow?: string
  title: string
  /** When title contains a phrase to highlight, wrap it in `**phrase**` (Markdown-style). */
  highlighted?: string
  subtitle?: string
  align?: 'left' | 'center'
  className?: string
}

export default function SectionHeader({
  eyebrow,
  title,
  highlighted,
  subtitle,
  align = 'center',
  className,
}: SectionHeaderProps) {
  const renderedTitle = highlighted
    ? renderHighlighted(title, highlighted)
    : title

  return (
    <header
      className={cn(
        'max-w-3xl',
        align === 'center' && 'mx-auto text-center',
        className
      )}
    >
      {eyebrow && (
        <span className="inline-block px-4 py-1 bg-rose-50 text-[#dc2626] text-xs font-semibold uppercase tracking-wider rounded-full">
          {eyebrow}
        </span>
      )}
      <h2 className="mt-4 text-3xl md:text-4xl font-bold text-slate-900">{renderedTitle}</h2>
      {subtitle && <p className="mt-3 text-base md:text-lg text-slate-600">{subtitle}</p>}
    </header>
  )
}

function renderHighlighted(title: string, phrase: string): React.ReactNode {
  const idx = title.indexOf(phrase)
  if (idx === -1) return title
  const before = title.slice(0, idx)
  const after = title.slice(idx + phrase.length)
  return (
    <>
      {before}
      <span className="text-[#dc2626]">{phrase}</span>
      {after}
    </>
  )
}
