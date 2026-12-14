'use client'

import * as React from 'react'
import { Button as ButtonPrimitive } from '@base-ui/react/button'

import { cn } from '@/lib/utils'

interface FlowButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'render'> {
  children: React.ReactNode
  className?: string
  render?: React.ReactElement
}

const baseButtonClasses =
  'group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4'

function PrimaryFlowButton({ children, render, className, ...props }: FlowButtonProps) {
  return (
    <div className={cn('relative isolate w-fit overflow-hidden rounded-lg ring-2 ring-primary/60', className)}>
      <ButtonPrimitive
        data-slot='button'
        render={render}
        nativeButton={!render}
        className={cn(
          baseButtonClasses,
          'bg-primary text-primary-foreground',
          'relative h-10 gap-2 rounded-lg border border-transparent bg-clip-padding px-6 text-base duration-500 text-shadow-xs hover:bg-primary [a]:hover:bg-primary',

          // After - Border gradient effect with rotation
          'after:absolute after:-inset-30 after:-z-1 after:rounded-[inherit] after:border after:border-inherit after:bg-origin-border after:mask-exclude after:transition-transform after:duration-500',

          'after:bg-[conic-gradient(from_90deg_at_50%_50%,var(--color-primary),var(--color-primary)_50%,rgba(0,0,0,15%)_51%_99%,var(--color-primary))] hover:after:rotate-180 dark:after:bg-[conic-gradient(from_90deg_at_50%_50%,var(--color-primary),var(--color-primary)_50%,rgba(0,0,0,0%)_51%_99%,var(--color-primary))]'
        )}
        {...props}
      >
        {children}
      </ButtonPrimitive>
    </div>
  )
}

function SecondaryFlowButton({ children, render, className, ...props }: FlowButtonProps) {
  return (
    <div className={cn('relative isolate w-fit overflow-hidden rounded-lg ring-2 ring-secondary/60', className)}>
      <ButtonPrimitive
        data-slot='button'
        render={render}
        nativeButton={!render}
        className={cn(
          baseButtonClasses,
          'bg-secondary text-secondary-foreground',
          'relative h-10 gap-2 rounded-lg border border-transparent bg-clip-padding px-6 text-base duration-500 text-shadow-xs hover:bg-secondary [a]:hover:bg-secondary',

          // After - Border gradient effect with rotation
          'after:absolute after:-inset-30 after:-z-1 after:rounded-[inherit] after:border after:border-inherit after:bg-origin-border after:mask-exclude after:mask-clip-content after:transition-transform after:duration-500 after:[mask:linear-gradient(black,black),linear-gradient(black,black)]',

          'after:bg-[conic-gradient(from_90deg_at_50%_50%,var(--color-secondary),var(--color-secondary)_50%,rgba(0,0,0,15%)_51%_99%,var(--color-secondary))] hover:after:rotate-180 dark:after:bg-[conic-gradient(from_90deg_at_50%_50%,var(--color-secondary),var(--color-secondary)_50%,rgba(255,255,255,60%)_51%_99%,var(--color-secondary))]'
        )}
        {...props}
      >
        {children}
      </ButtonPrimitive>
    </div>
  )
}

export { PrimaryFlowButton, SecondaryFlowButton, type FlowButtonProps }
