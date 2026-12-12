"use client"

import * as React from "react"
import { Avatar as Base } from "@base-ui/react/avatar"

import { cn } from "@/lib/utils"

type Styled<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "className"
> & { className?: string }

export type AvatarSize = "sm" | "md" | "lg" | "xl"

const SizeContext = React.createContext<AvatarSize | undefined>(undefined)

const SIZE: Record<AvatarSize, string> = {
  sm: "size-6 text-[10px]",
  md: "size-8 text-[12px]",
  lg: "size-10 text-[14px]",
  xl: "size-14 text-[18px]",
}

const COUNT: Record<AvatarSize, string> = {
  sm: "text-[10px]",
  md: "text-[11px]",
  lg: "text-[12px]",
  xl: "text-[14px]",
}

const OVERLAP: Record<AvatarSize, string> = {
  sm: "[&>*:not(:first-child)]:-ml-1",
  md: "[&>*:not(:first-child)]:-ml-1.5",
  lg: "[&>*:not(:first-child)]:-ml-2",
  xl: "[&>*:not(:first-child)]:-ml-2.5",
}

export type AvatarProps = Styled<typeof Base.Root> & { size?: AvatarSize }

export function Avatar({ size, className, ...props }: AvatarProps) {
  const inherited = React.useContext(SizeContext)
  return (
    <Base.Root
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--foreground)_12%,var(--background))] align-middle dark:bg-[color-mix(in_oklab,var(--foreground)_18%,var(--background))] leading-none select-none",
        SIZE[size ?? inherited ?? "md"],
        className
      )}
      {...props}
    />
  )
}

export type AvatarImageProps = Styled<typeof Base.Image>

export function AvatarImage({ className, ...props }: AvatarImageProps) {
  return (
    <Base.Image
      className={cn(
        "absolute inset-0 size-full rounded-[inherit] object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10",
        "[transition:opacity_250ms_cubic-bezier(0.22,1,0.36,1)] data-starting-style:opacity-0 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

export type AvatarFallbackProps = Styled<typeof Base.Fallback>

export function AvatarFallback({ className, ...props }: AvatarFallbackProps) {
  return (
    <Base.Fallback
      className={cn(
        "absolute inset-0 flex items-center justify-center rounded-[inherit] font-medium tracking-[0.01em] text-foreground/70 uppercase outline-1 -outline-offset-1 outline-black/10 tabular-nums dark:outline-white/10",
        className
      )}
      {...props}
    />
  )
}

export type AvatarGroupProps = Styled<"div"> & {
  size?: AvatarSize
  more?: number
}

export function AvatarGroup({
  size = "md",
  more,
  className,
  children,
  ...props
}: AvatarGroupProps) {
  return (
    <SizeContext.Provider value={size}>
      <div
        role="group"
        className={cn(
          "flex items-center [&>*]:shadow-[0_0_0_2px_var(--avatar-ring,var(--background))]",
          OVERLAP[size],
          className
        )}
        {...props}
      >
        {children}
        {more ? (
          <Avatar
            aria-label={`${more} more`}
            className="bg-[color-mix(in_oklab,var(--foreground)_7%,var(--background))] dark:bg-[color-mix(in_oklab,var(--foreground)_12%,var(--background))]"
          >
            <AvatarFallback
              className={cn("tracking-normal text-foreground/65", COUNT[size])}
            >
              +{more}
            </AvatarFallback>
          </Avatar>
        ) : null}
      </div>
    </SizeContext.Provider>
  )
}
