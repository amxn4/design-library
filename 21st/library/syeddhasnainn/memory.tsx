'use client'

import { BrainIcon } from '@solar-icons/react/linear/brain'
import { AddIcon as PlusIcon } from '@solar-icons/react/linear/add'
import { CloseIcon as XIcon } from '@solar-icons/react/linear/close'
import * as React from 'react'
import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/80',
        outline:
          'border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',
        ghost:
          'hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50',
        destructive:
          'bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default:
          'h-8 gap-1.5 px-2.5 pb-0.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 pb-0.5 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 pb-0.5 text-[0.8rem] in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: 'h-9 gap-1.5 px-2.5 pb-0.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        icon: 'size-8',
        'icon-xs':
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
        'icon-sm':
          'size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-md',
        'icon-lg': 'size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

interface MemoryItem {
  category?: string
  id: string
  value: string
}

interface MemoryProps extends React.ComponentProps<'section'> {
  items: MemoryItem[]
  onAdd?: () => void
  onRemove?: (id: string) => void
}

function Memory({ className, items, onAdd, onRemove, ...props }: MemoryProps) {
  const [pendingId, setPendingId] = React.useState<string | null>(null)
  const visibleCount = items.filter((item) => item.id !== pendingId).length
  const onRemoveRef = React.useRef(onRemove)

  React.useEffect(() => {
    onRemoveRef.current = onRemove
  })

  React.useEffect(() => {
    if (!pendingId) return
    const timer = window.setTimeout(() => {
      onRemoveRef.current?.(pendingId)
      setPendingId(null)
    }, 4000)
    return () => window.clearTimeout(timer)
  }, [pendingId])

  function forget(id: string) {
    if (pendingId) onRemove?.(pendingId)
    setPendingId(id)
  }

  return (
    <section
      data-slot="agent-memory"
      className={cn(
        'rounded-[16px] bg-card p-2 font-sans text-sm font-[450] tracking-[-0.05px] text-muted-foreground shadow-card',
        className,
      )}
      {...props}
    >
      <header className="flex h-9 items-center gap-2 pr-1 pl-3">
        <BrainIcon className="size-4 text-muted-foreground" />
        <h3 className="text-sm leading-5 font-medium text-muted-foreground">
          Memory <span className="text-muted-foreground/60 tabular-nums">· {visibleCount}</span>
        </h3>
        {onAdd && (
          <Button
            className="ml-auto h-7 rounded-full px-2.5 text-xs text-muted-foreground hover:bg-foreground/8 hover:text-foreground"
            onClick={onAdd}
            size="xs"
            type="button"
            variant="ghost"
          >
            <PlusIcon data-icon="inline-start" /> Add
          </Button>
        )}
      </header>
      <ul className="mt-1 flex flex-col">
        {items.map((item) =>
          item.id === pendingId ? (
            <li
              className="flex min-h-10 items-center gap-3 rounded-[10px] px-3 py-2 text-[13px] leading-5 text-muted-foreground transition-opacity duration-150 ease-out starting:opacity-0"
              key={item.id}
            >
              <span className="min-w-0 flex-1 truncate">Forgot “{item.value}”</span>
              <Button
                className="h-6 rounded-full px-2 text-xs text-foreground/85 hover:bg-foreground/8"
                onClick={() => setPendingId(null)}
                size="xs"
                type="button"
                variant="ghost"
              >
                Undo
              </Button>
            </li>
          ) : (
            <li
              className="group relative flex min-h-10 items-baseline gap-3 rounded-[10px] px-3 py-2 transition-[opacity,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-foreground/4 starting:opacity-0"
              key={item.id}
            >
              <span className="w-16 shrink-0 truncate text-[13px] leading-5 font-medium text-muted-foreground/70">
                {item.category}
              </span>
              <span
                className={cn(
                  'min-w-0 flex-1 text-sm leading-5 text-foreground/85',
                  onRemove && 'pr-6',
                )}
              >
                {item.value}
              </span>
              {onRemove && (
                <Button
                  aria-label={`Forget ${item.value}`}
                  className="absolute top-2 right-2 opacity-0 transition-[opacity,background-color] duration-150 ease-out group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
                  onClick={() => forget(item.id)}
                  size="icon-xs"
                  type="button"
                  variant="ghost"
                >
                  <XIcon />
                </Button>
              )}
            </li>
          ),
        )}
      </ul>
    </section>
  )
}

export { Memory }
export type { MemoryItem, MemoryProps }
export default Memory
