import * as React from "react"

import { cn } from "@/lib/utils"

export type LinkVariant = "slide" | "grow" | "solid" | "swap" | "none"

const LINE =
  "bg-[linear-gradient(currentColor,currentColor)] bg-no-repeat [box-decoration-break:clone] transition-[background-size] duration-200 ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none group-hover/link:duration-300 group-hover/link:ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-visible/link:duration-300 group-focus-visible/link:ease-[cubic-bezier(0.22,1,0.36,1)]"

const VARIANTS: Record<LinkVariant, string> = {
  slide: cn(
    LINE,
    "bg-size-[0%_max(1px,0.06em)] bg-bottom-right group-hover/link:bg-size-[100%_max(1px,0.06em)] group-hover/link:bg-bottom-left group-focus-visible/link:bg-size-[100%_max(1px,0.06em)] group-focus-visible/link:bg-bottom-left"
  ),
  grow: cn(
    LINE,
    "bg-size-[0%_max(1px,0.06em)] bg-bottom group-hover/link:bg-size-[100%_max(1px,0.06em)] group-focus-visible/link:bg-size-[100%_max(1px,0.06em)]"
  ),
  solid:
    "bg-[linear-gradient(color-mix(in_oklch,currentColor_35%,transparent),color-mix(in_oklch,currentColor_35%,transparent))] bg-size-[100%_max(1px,0.06em)] bg-bottom bg-no-repeat [box-decoration-break:clone] transition-[background-image] duration-200 motion-reduce:transition-none group-hover/link:bg-[linear-gradient(currentColor,currentColor)] group-focus-visible/link:bg-[linear-gradient(currentColor,currentColor)]",
  swap: "",
  none: "",
}

const EXTERNAL_URL = /^https?:\/\//i

export interface LinkProps extends React.ComponentProps<"a"> {
  variant?: LinkVariant
  arrow?: boolean
  external?: boolean
}

export function Link({
  variant = "slide",
  arrow,
  external,
  href,
  target,
  rel,
  className,
  children,
  ...props
}: LinkProps) {
  const isExternal = external ?? EXTERNAL_URL.test(href ?? "")
  const showArrow = arrow ?? isExternal

  return (
    <a
      href={href}
      target={target ?? (isExternal ? "_blank" : undefined)}
      rel={rel ?? (isExternal ? "noreferrer" : undefined)}
      className={cn(
        "group/link inline cursor-pointer rounded-[max(0px,calc(var(--radius-small,6px)_-_3px))] text-current outline-2 outline-offset-1 outline-transparent [transition:outline-color_150ms_ease-out,outline-offset_150ms_ease-out] focus-visible:outline-offset-4 focus-visible:outline-current/45",
        variant === "swap" && "inline-flex items-center",
        className
      )}
      {...props}
    >
      {variant === "swap" ? (
        <Swap>{children}</Swap>
      ) : (
        <span className={VARIANTS[variant]}>{children}</span>
      )}
      {showArrow && <Arrow external={isExternal} />}
    </a>
  )
}

function Swap({ children }: { children: React.ReactNode }) {
  const roll =
    "col-start-1 row-start-1 block transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] motion-reduce:transition-none"
  return (
    <span className="-my-[0.15em] grid [mask-image:linear-gradient(to_bottom,transparent,#000_0.13em,#000_calc(100%-0.13em),transparent)] py-[0.15em] whitespace-nowrap">
      <span
        className={cn(
          roll,
          "group-hover/link:-translate-y-[115%] group-focus-visible/link:-translate-y-[115%]"
        )}
      >
        {children}
      </span>
      <span
        aria-hidden
        className={cn(
          roll,
          "translate-y-[115%] group-hover/link:translate-y-0 group-focus-visible/link:translate-y-0"
        )}
      >
        {children}
      </span>
    </span>
  )
}

function Arrow({ external }: { external: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(
        "ml-[0.2em] inline-block size-[0.7em] shrink-0 align-[-0.05em] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        external
          ? "group-hover/link:translate-x-[0.12em] group-hover/link:-translate-y-[0.12em] group-focus-visible/link:translate-x-[0.12em] group-focus-visible/link:-translate-y-[0.12em]"
          : "group-hover/link:translate-x-[0.18em] group-focus-visible/link:translate-x-[0.18em]"
      )}
    >
      {external ? (
        <path d="M6 18L18 6M9 6H18V15" />
      ) : (
        <path d="M4 12H20M14 6L20 12L14 18" />
      )}
    </svg>
  )
}
