'use client'

import * as React from 'react'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { Input as InputPrimitive } from '@base-ui/react/input'
import { mergeProps } from '@base-ui/react/merge-props'
import { Separator as SeparatorPrimitive } from '@base-ui/react/separator'
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'
import { useRender } from '@base-ui/react/use-render'
import { cva, type VariantProps } from 'class-variance-authority'
import { ArrowRightIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export interface WaitListAvatar {
  /** Image URL. */
  src: string
  name: string
  /** Initials (or a short label) shown while the image loads or if it fails. */
  fallback: string
}

export interface WaitListTimer {
  days: number
  hours: number
  minutes: number
  seconds: number
}

export interface WaitListProps {
  /** People shown in the stacked avatar group of the card. */
  avatars?: WaitListAvatar[]
  /** Countdown start value. It counts down to zero and stops. */
  initialTimer?: WaitListTimer
}

/* -------------------------------------------------------------------------- */
/*                                 UI primitives                              */
/* -------------------------------------------------------------------------- */

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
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

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-xl bg-card py-(--card-spacing) text-sm text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(3)] data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function Avatar({
  className,
  size = "default",
  ...props
}: AvatarPrimitive.Root.Props & {
  size?: "default" | "sm" | "lg"
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        "group/avatar relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-border after:mix-blend-darken data-[size=lg]:size-10 data-[size=sm]:size-6 dark:after:mix-blend-lighten",
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(
        "aspect-square size-full rounded-full object-cover",
        className
      )}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: AvatarPrimitive.Fallback.Props) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground group-data-[size=sm]/avatar:text-xs",
        className
      )}
      {...props}
    />
  )
}

function Tooltip({ ...props }: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<
    TooltipPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background has-data-[slot=kbd]:pr-1.5 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
          {...props}
        >
          {children}
          <TooltipPrimitive.Arrow className="z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5" />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

function Separator({
  className,
  orientation = "horizontal",
  ...props
}: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        className
      )}
      {...props}
    />
  )
}

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        "group/input-group relative flex h-8 w-full min-w-0 items-center rounded-lg border border-input transition-colors outline-none in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:bg-input/50 has-disabled:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto dark:bg-input/30 dark:has-disabled:bg-input/80 dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5",
        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start":
          "order-first pl-2 has-[>button]:ml-[-0.3rem] has-[>kbd]:ml-[-0.15rem]",
        "inline-end":
          "order-last pr-2 has-[>button]:mr-[-0.3rem] has-[>kbd]:mr-[-0.15rem]",
        "block-start":
          "order-first w-full justify-start px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2",
        "block-end":
          "order-last w-full justify-start px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return
        }
        e.currentTarget.parentElement?.querySelector("input")?.focus()
      }}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        "flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent",
        className
      )}
      {...props}
    />
  )
}


/* -------------------------------------------------------------------------- */
/*                                  Graphics                                  */
/* -------------------------------------------------------------------------- */

const Logo = (props: React.SVGAttributes<SVGElement>) => {
  return (
    <svg width='1em' height='1em' viewBox='0 0 328 329' fill='none' xmlns='http://www.w3.org/2000/svg' aria-hidden='true' {...props}>
      <rect y='0.5' width='328' height='328' rx='164' fill='black' className='dark:fill-white' />
      <path
        d='M165.018 72.3008V132.771C165.018 152.653 148.9 168.771 129.018 168.771H70.2288'
        stroke='white'
        strokeWidth='20'
        className='dark:stroke-black'
      />
      <path
        d='M166.627 265.241L166.627 204.771C166.627 184.889 182.744 168.771 202.627 168.771L261.416 168.771'
        stroke='white'
        strokeWidth='20'
        className='dark:stroke-black'
      />
      <line
        x1='238.136'
        y1='98.8184'
        x2='196.76'
        y2='139.707'
        stroke='white'
        strokeWidth='20'
        className='dark:stroke-black'
      />
      <line
        x1='135.688'
        y1='200.957'
        x2='94.3128'
        y2='241.845'
        stroke='white'
        strokeWidth='20'
        className='dark:stroke-black'
      />
      <line
        x1='133.689'
        y1='137.524'
        x2='92.5566'
        y2='96.3914'
        stroke='white'
        strokeWidth='20'
        className='dark:stroke-black'
      />
      <line
        x1='237.679'
        y1='241.803'
        x2='196.547'
        y2='200.671'
        stroke='white'
        strokeWidth='20'
        className='dark:stroke-black'
      />
    </svg>
  )
}

const Sparkle = (props: React.SVGAttributes<SVGElement>) => {
  return (
    <svg width='14' height='14' viewBox='0 0 14 14' fill='none' xmlns='http://www.w3.org/2000/svg' aria-hidden='true' {...props}>
      <path d='M5.29032 9.00017C5.2308 8.76945 5.11054 8.5589 4.94206 8.39042C4.77358 8.22194 4.56303 8.10168 4.33232 8.04217L0.242317 6.9875C0.172537 6.96769 0.111123 6.92567 0.0673917 6.8678C0.0236606 6.80993 0 6.73937 0 6.66683C0 6.5943 0.0236606 6.52374 0.0673917 6.46587C0.111123 6.408 0.172537 6.36597 0.242317 6.34617L4.33232 5.29083C4.56295 5.23137 4.77344 5.11122 4.94192 4.94286C5.11039 4.7745 5.23069 4.56409 5.29032 4.3335L6.34498 0.2435C6.36459 0.173445 6.40657 0.111727 6.46453 0.0677625C6.52249 0.0237977 6.59324 0 6.66598 0C6.73873 0 6.80948 0.0237977 6.86744 0.0677625C6.92539 0.111727 6.96738 0.173445 6.98698 0.2435L8.04098 4.3335C8.1005 4.56421 8.22076 4.77476 8.38924 4.94324C8.55772 5.11173 8.76827 5.23198 8.99898 5.2915L13.089 6.3455C13.1593 6.3649 13.2213 6.40684 13.2655 6.46488C13.3097 6.52293 13.3337 6.59387 13.3337 6.66683C13.3337 6.73979 13.3097 6.81074 13.2655 6.86878C13.2213 6.92683 13.1593 6.96877 13.089 6.98817L8.99898 8.04217C8.76827 8.10168 8.55772 8.22194 8.38924 8.39042C8.22076 8.5589 8.1005 8.76945 8.04098 9.00017L6.98632 13.0902C6.96671 13.1602 6.92473 13.2219 6.86677 13.2659C6.80881 13.3099 6.73806 13.3337 6.66532 13.3337C6.59257 13.3337 6.52182 13.3099 6.46386 13.2659C6.40591 13.2219 6.36392 13.1602 6.34432 13.0902L5.29032 9.00017Z' />
    </svg>
  )
}

const TwitchIcon = (props: React.SVGAttributes<SVGElement>) => {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      {...props}
    >
      <path d='M21 2H3v16h5v4l4-4h5l4-4V2zm-10 9V7m5 4V7'></path>
    </svg>
  )
}

const FacebookIcon = (props: React.SVGAttributes<SVGElement>) => {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      {...props}
    >
      <path d='M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z'></path>
    </svg>
  )
}

const InstagramIcon = (props: React.SVGAttributes<SVGElement>) => {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      {...props}
    >
      <rect width='20' height='20' x='2' y='2' rx='5' ry='5'></rect>
      <path d='M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z'></path>
      <line x1='17.5' x2='17.51' y1='6.5' y2='6.5'></line>
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/*                                    Block                                   */
/* -------------------------------------------------------------------------- */

const defaultTimer: WaitListTimer = {
  days: 11,
  hours: 5,
  minutes: 23,
  seconds: 58
}

const WaitList = ({ avatars = [], initialTimer = defaultTimer }: WaitListProps) => {
  const [timer, setTimer] = useState<WaitListTimer>(initialTimer)

  useEffect(() => {
    const timing = setInterval(() => {
      setTimer(prev => {
        let { days, hours, minutes, seconds } = prev

        // Stop at 00:00:00:00
        if (days === 0 && hours === 0 && minutes === 0 && seconds === 0) {
          return prev
        }

        if (seconds > 0) {
          seconds--
        } else if (minutes > 0) {
          minutes--
          seconds = 59
        } else if (hours > 0) {
          hours--
          minutes = 59
          seconds = 59
        } else if (days > 0) {
          days--
          hours = 23
          minutes = 59
          seconds = 59
        }

        return { days, hours, minutes, seconds }
      })
    }, 1000)

    return () => clearInterval(timing)
  }, [])

  const timerItems = [
    {
      value: timer.days,
      label: 'Days'
    },
    {
      value: timer.hours,
      label: 'Hours'
    },
    {
      value: timer.minutes,
      label: 'Minutes'
    },
    {
      value: timer.seconds,
      label: 'Seconds'
    }
  ]

  return (
    <section className='relative flex min-h-screen items-center justify-center overflow-hidden'>
      <img
        src='https://cdn.21st.dev/assets/mirror/90/90eec8aeb61786d800ab34168867443887e7c1a7327964d8e357669619adc4fe.png'
        alt=''
        aria-hidden='true'
        className='absolute inset-0 h-full w-full object-cover'
      />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: 'linear'
        }}
        aria-hidden='true'
        className='absolute inset-0 flex items-center justify-center'
      >
        <div className='text-muted-foreground absolute size-212 rounded-full border-2 border-dashed opacity-80 max-sm:hidden'>
          <Sparkle className='fill-primary/20 absolute -top-1.5 left-1/2 size-3 -translate-x-1/2' />
          <Sparkle className='fill-primary/20 absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2' />
          <Sparkle className='fill-primary/20 absolute top-1/2 -left-1.5 size-3 -translate-y-1/2' />
          <Sparkle className='fill-primary/20 absolute top-1/2 -right-1.5 size-3 -translate-y-1/2' />
        </div>
        <motion.div
          animate={{ rotate: -360 }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'linear'
          }}
          className='text-muted-foreground absolute size-300 rotate-45 rounded-full border-2 border-dashed opacity-80 max-sm:hidden'
        >
          <Sparkle className='fill-primary/20 absolute -top-1.5 left-1/2 size-3 -translate-x-1/2' />
          <Sparkle className='fill-primary/20 absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2' />
          <Sparkle className='fill-primary/20 absolute top-1/2 -left-1.5 size-3 -translate-y-1/2' />
          <Sparkle className='fill-primary/20 absolute top-1/2 -right-1.5 size-3 -translate-y-1/2' />
        </motion.div>
        <div className='text-muted-foreground absolute size-375 rotate-90 rounded-full border-2 border-dashed opacity-80 max-sm:hidden'>
          <Sparkle className='fill-primary/20 absolute -top-1.5 left-1/2 size-3 -translate-x-1/2' />
          <Sparkle className='fill-primary/20 absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2' />
          <Sparkle className='fill-primary/20 absolute top-1/2 -left-1.5 size-3 -translate-y-1/2' />
          <Sparkle className='fill-primary/20 absolute top-1/2 -right-1.5 size-3 -translate-y-1/2' />
        </div>
      </motion.div>
      <div className='z-10 mx-auto flex max-w-7xl flex-col items-center justify-center gap-8 px-4'>
        <Badge variant='secondary' className='gap-2bg-primary/10 flex h-auto p-1 pr-2'>
          <span className='bg-primary-foreground rounded-full'>
            <Logo className='size-6' />
          </span>
          <p className='text-sm font-medium'>WAITLIST</p>
        </Badge>
        <div className='mx-auto flex max-w-xl flex-col items-center justify-center gap-4 text-center'>
          <h2 className='text-xl font-semibold md:text-2xl lg:text-3xl xl:text-4xl'>
            Connect, Collaborate, and Grow with Our Community
          </h2>
          <p className='text-muted-foreground text-lg lg:text-xl'>
            Join a growing network of developers and designers, We&apos;re rolling out access gradually so we can give
            smooth experience.
          </p>
        </div>
        <div className='mx-auto w-full max-w-sm md:max-w-xl'>
          <Card className='gap-4'>
            <CardHeader>
              <div className='mb-4 flex -space-x-3'>
                {avatars.map((avatar, i) => {
                  return (
                    <Tooltip key={i}>
                      <TooltipTrigger
                        render={<Avatar className='size-9.5 hover:z-1 hover:-translate-y-1 hover:shadow-md' />}
                      >
                        <AvatarImage src={avatar.src} alt={avatar.name} />
                        <AvatarFallback>{avatar.fallback}</AvatarFallback>
                      </TooltipTrigger>
                      <TooltipContent>{avatar.name}</TooltipContent>
                    </Tooltip>
                  )
                })}
              </div>
              <CardTitle className='text-lg font-medium'>Join with your account</CardTitle>
              <CardDescription className='text-muted-foreground'>
                Enter your email below to Join with your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InputGroup className='mb-6 h-12 gap-12 py-1.5 pl-3'>
                <InputGroupInput type='email' aria-label='Email' placeholder='Enter your email...' required />
                <InputGroupAddon align='inline-end' className='mr-0 pr-1.5'>
                  <Button size='lg'>
                    Join now
                    <ArrowRightIcon />
                  </Button>
                </InputGroupAddon>
              </InputGroup>
              <div className='flex items-center justify-between max-sm:flex-wrap max-sm:justify-around max-sm:gap-4'>
                {timerItems.map((item, index) => {
                  return (
                    <React.Fragment key={index}>
                      <div className='flex flex-col px-10 text-center'>
                        <div className='flex justify-center'>
                          {String(item.value)
                            .padStart(2, '0')
                            .split('')
                            .map((digit, digitIndex) => (
                              <div key={digitIndex} className='relative h-12 w-6 overflow-hidden'>
                                <AnimatePresence mode='wait'>
                                  <motion.span
                                    key={digit}
                                    initial={{ y: 40 }}
                                    animate={{ y: 0 }}
                                    exit={{ y: -40 }}
                                    transition={{
                                      duration: 0.3,
                                      ease: 'easeOut'
                                    }}
                                    className='absolute inset-0 flex items-center justify-center text-4xl font-semibold'
                                  >
                                    {digit}
                                  </motion.span>
                                </AnimatePresence>
                              </div>
                            ))}
                        </div>
                        <p className='text-muted-foreground'>{item.label}</p>
                      </div>
                      {index !== timerItems.length - 1 && (
                        <Separator orientation='vertical' className='max-sm:hidden' />
                      )}
                    </React.Fragment>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
        <div className='flex items-center gap-4'>
          <p>Follow us on</p>
          <div className='text-muted-foreground *:hover:text-primary flex gap-3 transition-colors duration-300 **:size-5'>
            <a href='#' aria-label='Twitch'>
              {' '}
              <TwitchIcon />{' '}
            </a>
            <a href='#' aria-label='Facebook'>
              {' '}
              <FacebookIcon />{' '}
            </a>
            <a href='#' aria-label='Instagram'>
              {' '}
              <InstagramIcon />{' '}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WaitList
