'use client'

import * as React from 'react'
import { Accordion as AccordionPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'

/**
 * Accordion, 1:1 with the uiKit `Accordion / Item` set (4025:3554): sections under a
 * border/subtle rule, 4px top and bottom. The header is a 40px row, 8px in, radius-lg, with an
 * optional 16px lead icon (text/muted), the 14px medium title and a 16px chevron, 12px apart;
 * hover fills it bg/hover, keyboard focus adds the 2px focus ring. Open, the chevron turns up
 * and the content follows in 14px text/muted, 4 / 8 / 12 / 8 in, lined up with the title.
 *
 * Built on the Radix Accordion: the header is a button with aria-expanded, Enter or Space
 * toggles it, arrow keys move between headers. `type="single"` keeps one section open
 * (`collapsible` lets it close too); `type="multiple"` opens any number.
 *
 * Opening, the header stays put and the section grows downwards to its content's height over
 * 250 ms on the kit's ease-out, while the content settles from 98% scale (from its top edge) and
 * 92% opacity to full; closing runs the same way back in 200 ms.
 */
export type AccordionProps = React.ComponentProps<typeof AccordionPrimitive.Root>

export function Accordion({ className, ...props }: AccordionProps) {
  return <AccordionPrimitive.Root data-slot="accordion" className={cn('sa:flex sa:w-full sa:flex-col', className)} {...props} />
}

export interface AccordionItemProps extends Omit<React.ComponentProps<typeof AccordionPrimitive.Item>, 'title'> {
  title: React.ReactNode
  /** A 16px icon before the title. */
  icon?: React.ReactNode
  /** Show a state without interacting, for state sheets. */
  'data-force'?: 'hover' | 'focus'
}

export function AccordionItem({ title, icon, children, className, 'data-force': force, ...props }: AccordionItemProps) {
  return (
    <AccordionPrimitive.Item data-slot="accordion-item" className={cn('sa:border-b sa:border-border-subtle sa:py-1', className)} {...props}>
      <AccordionPrimitive.Header className="sa:flex">
        <AccordionPrimitive.Trigger
          data-force={force}
          className={cn(
            'sa:group sa:flex sa:h-10 sa:w-full sa:cursor-pointer sa:items-center sa:gap-3 sa:rounded-lg sa:px-2 sa:text-start sa:outline-none',
            'sa:transition-[background-color,box-shadow] sa:duration-(--sa-duration-fast) sa:ease-(--sa-ease-out)',
            'sa:hover:bg-bg-hover sa:data-[force=hover]:bg-bg-hover',
            'sa:focus-visible:bg-bg-hover sa:focus-visible:[box-shadow:0_0_0_2px_var(--sa-action-focus-ring)]',
            'sa:data-[force=focus]:bg-bg-hover sa:data-[force=focus]:[box-shadow:0_0_0_2px_var(--sa-action-focus-ring)]',
            'sa:disabled:cursor-not-allowed sa:disabled:opacity-50',
          )}
        >
          {icon && (
            <span aria-hidden className="sa:grid sa:size-4 sa:shrink-0 sa:place-items-center sa:text-text-muted sa:[&_svg]:size-4 sa:[&_svg]:[stroke-width:1.875]">
              {icon}
            </span>
          )}
          {/* A 20px line, not 21: a 21px line centred in the 40px row puts the baseline on a half
              pixel, and Chrome draws text on whole pixels, rounding half up. The title of the
              section below an opening one then sat a pixel high while the height eased in, and
              dropped when it ended. At rest it draws in the same place. */}
          <span className="sa:min-w-0 sa:flex-1 sa:text-base sa:leading-5 sa:font-medium sa:text-text-default">{title}</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
            className="sa:shrink-0 sa:text-text-muted sa:transition-transform sa:duration-(--sa-duration-base) sa:ease-(--sa-ease-out) sa:group-data-[state=open]:rotate-180"
          >
            <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content data-slot="accordion-content" className="satin-accordion-content">
        <div
          className={cn(
            'sa:pt-1 sa:pe-2 sa:pb-3 sa:text-base sa:leading-[21px] sa:text-text-muted',
            // Lined up with the title: past the icon and its gap when there is one.
            icon ? 'sa:ps-9' : 'sa:ps-2',
          )}
        >
          {children}
        </div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  )
}
