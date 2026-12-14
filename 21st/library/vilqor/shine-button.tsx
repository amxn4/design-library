"use client"

import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const css = `
.mn-sb{position:relative;overflow:hidden;isolation:isolate}
.mn-sb::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(110deg,transparent 35%,var(--mn-shine,rgb(255 255 255 / .45)) 50%,transparent 65%);transform:translateX(-120%)}
@media (prefers-reduced-motion:no-preference){
.mn-sb::after{animation:mn-shine var(--mn-shine-d,5.5s) ease-in-out infinite var(--mn-shine-delay,1.5s)}
}
@keyframes mn-shine{0%{transform:translateX(-120%)}35%,100%{transform:translateX(120%)}}
`

const sizes = {
  sm: "h-9 px-4 text-[13.5px] gap-1.5",
  md: "h-10 px-5 text-[14px] gap-2",
  lg: "h-12 px-6 text-[15px] gap-2",
  xl: "h-14 px-8 text-[17px] gap-2.5 [&_svg]:size-[18px]",
}

type Common = {
  /** Height and padding. */
  size?: keyof typeof sizes
  /** Seconds from one sweep to the next; the sweep itself takes the first 35 %. */
  duration?: number
  /** Seconds before the first sweep. */
  delay?: number
  /** The colour of the sheen. */
  sheen?: string
}

export type ShineButtonProps = Common &
  (({ href: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) | ({ href?: undefined } & React.ButtonHTMLAttributes<HTMLButtonElement>))

/**
 * A pill button in the primary colour with a sheen that sweeps between its fill and its label every few seconds.
 * Pass `href` to render a link. With reduced motion the sheen stays hidden.
 */
export function ShineButton({ size = "lg", duration = 5.5, delay = 1.5, sheen, className, style, children, ...props }: ShineButtonProps) {
  const classes = cn(
    "mn-sb inline-flex shrink-0 items-center justify-center rounded-full bg-primary font-medium whitespace-nowrap text-primary-foreground transition-colors outline-none select-none hover:bg-primary/85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
    sizes[size],
    className,
  )
  const vars = {
    "--mn-shine-d": `${duration}s`,
    "--mn-shine-delay": `${delay}s`,
    ...(sheen ? { "--mn-shine": sheen } : {}),
    ...style,
  } as React.CSSProperties

  return (
    <>
      <style>{css}</style>
      {props.href !== undefined ? (
        <a className={classes} style={vars} {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
          {children}
        </a>
      ) : (
        <button type="button" className={classes} style={vars} {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}>
          {children}
        </button>
      )}
    </>
  )
}

export default ShineButton
