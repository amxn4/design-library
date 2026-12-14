import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/lib/utils'

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type CompareIcon = string | { light: string; dark: string }

export interface CompareColumnHeader {
  /** Image URL, or a light/dark pair of URLs. */
  icon?: CompareIcon
  title: string
}

export interface CompareFeature {
  name: string
  column1: ReactNode
  column2: ReactNode
  column3: ReactNode
}

export interface ComparisonData {
  features: CompareFeature[]
  column1Header: CompareColumnHeader
  column2Header: CompareColumnHeader
  column3Header: string
}

export interface Compare07Props {
  /** Comparison table content. */
  data?: ComparisonData
  /** Section heading. */
  title?: string
  /** Text under the heading. */
  description?: string
  /** Label of the first (feature name) column. */
  featuresLabel?: string
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                                 UI primitives                              */
/* -------------------------------------------------------------------------- */

function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot='card'
      className={cn(
        'group/card bg-card text-card-foreground ring-foreground/10 flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl py-(--card-spacing) text-sm ring-1 [--card-spacing:--spacing(4)]',
        className
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const emptyData: ComparisonData = {
  features: [],
  column1Header: { title: '' },
  column2Header: { title: '' },
  column3Header: ''
}

const headerCellClassName = 'h-25 p-4 text-left text-xl font-normal lg:text-2xl'

function HeaderIcon({ icon, className }: { icon: CompareIcon; className: string }) {
  if (typeof icon === 'string') {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={icon} alt='' className={className} />
  }

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={icon.light} alt='' className={cn(className, 'dark:hidden')} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={icon.dark} alt='' className={cn(className, 'hidden dark:block')} />
    </>
  )
}

function ColumnHeaderCell({
  header,
  iconClassName,
  className
}: {
  header: CompareColumnHeader
  iconClassName: string
  className?: string
}) {
  return (
    <th scope='col' className={cn(headerCellClassName, 'w-68')}>
      <div className={cn('flex items-center gap-3.5', className)}>
        {header.icon && <HeaderIcon icon={header.icon} className={iconClassName} />}
        <span>{header.title}</span>
      </div>
    </th>
  )
}

/* -------------------------------------------------------------------------- */
/*                                    Block                                   */
/* -------------------------------------------------------------------------- */

const CompareUILib = ({
  data = emptyData,
  title = 'Choose the Right AI Tool for Powerful, Faster Writing',
  description = 'Find the perfect AI tool to help you write clearer, faster, and more impactful content.',
  featuresLabel = 'Features',
  className
}: Compare07Props) => {
  return (
    <div className={cn('bg-muted text-foreground px-4 py-8 sm:px-6 sm:py-16 lg:px-8 lg:py-24', className)}>
      <div className='bg-background mx-auto max-w-7xl space-y-12 rounded-3xl px-8 py-16'>
        {/* Header */}
        <div className='mb-8 space-y-4 md:mb-12 lg:mb-24'>
          <h2 className='text-center text-xl font-semibold sm:text-2xl md:text-3xl lg:text-4xl'>{title}</h2>
          <p className='text-muted-foreground mx-auto max-w-4xl text-center text-base md:text-xl'>{description}</p>
        </div>

        {/* Comparison Table */}
        <Card
          role='region'
          aria-label={title}
          tabIndex={0}
          className='focus-visible:ring-ring/50 overflow-hidden overflow-x-auto py-0 outline-none focus-visible:ring-3'
        >
          <table className='w-full'>
            <caption className='sr-only'>{title}</caption>
            <thead>
              <tr className='bg-primary/10 border-b'>
                <th scope='col' className={cn(headerCellClassName, 'w-68')}>
                  {featuresLabel}
                </th>
                <ColumnHeaderCell
                  header={data.column1Header}
                  iconClassName='size-6 md:size-7.5'
                  className='min-w-35'
                />
                <ColumnHeaderCell header={data.column2Header} iconClassName='size-7.5' />
                <th scope='col' className={headerCellClassName}>
                  {data.column3Header}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.features.map((feature, index) => (
                <tr key={feature.name} className='h-25 not-last:border-b'>
                  <th scope='row' className='p-4 text-left font-normal'>
                    <div className='text-lg font-medium'>
                      {index + 1}. {feature.name}
                    </div>
                  </th>
                  <td className='p-4'>
                    <div className='text-muted-foreground text-base font-normal'>{feature.column1}</div>
                  </td>
                  <td className='p-4'>
                    <div className='text-muted-foreground text-base font-normal'>{feature.column2}</div>
                  </td>
                  <td className='p-4'>
                    <div className='text-muted-foreground text-base font-normal'>{feature.column3}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  )
}

export default CompareUILib
