"use client"

import { ArrowRight, BookOpen, Boxes, Code2, LifeBuoy } from "lucide-react"
import * as React from "react"
import { useEffect, useId, type CSSProperties, type ComponentProps, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"

// ---- inlined from lib/slot.tsx ----
type AnyProps = Record<string, unknown>

function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value)
  else if (ref) (ref as React.RefObject<T | null>).current = value
}

function mergeProps(slotProps: AnyProps, childProps: AnyProps): AnyProps {
  const merged: AnyProps = { ...slotProps, ...childProps }
  for (const key of Object.keys(slotProps)) {
    const slotValue = slotProps[key]
    const childValue = childProps[key]
    if (/^on[A-Z]/.test(key)) {
      if (typeof slotValue === "function" && typeof childValue === "function") {
        merged[key] = (...args: unknown[]) => {
          childValue(...args)
          slotValue(...args)
        }
      } else if (typeof slotValue === "function") {
        merged[key] = slotValue
      }
    } else if (key === "style") {
      merged[key] = { ...(slotValue as object), ...(childValue as object) }
    } else if (key === "className") {
      merged[key] = [slotValue, childValue].filter(Boolean).join(" ")
    }
  }
  return merged
}

/**
 * Renders its only child with the Slot's props merged in (the `asChild` pattern).
 * Handlers are chained (child first), `style` and `className` are combined.
 */
export function Slot({
  children,
  ref,
  ...props
}: React.HTMLAttributes<HTMLElement> & {
  children?: React.ReactNode
  ref?: React.Ref<HTMLElement>
}) {
  if (!React.isValidElement(children)) {
    return React.Children.count(children) > 1 ? React.Children.only(null) : null
  }
  const child = children as React.ReactElement<AnyProps> & {
    props: AnyProps & { ref?: React.Ref<HTMLElement> }
  }
  const childRef = child.props.ref
  const merged = mergeProps(props as AnyProps, child.props)
  // Attach a ref only when someone provided one, so Slot also works in Server Components
  if (ref || childRef) {
    merged.ref = (node: HTMLElement | null) => {
      setRef(ref, node)
      setRef(childRef, node)
    }
  }
  return React.cloneElement(child, merged)
}

// ---- inlined from registry/gooseui/ui/button.tsx ----
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all cursor-pointer select-none touch-manipulation [-webkit-tap-highlight-color:transparent] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive hover:scale-[1.02] active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
        destructive:
          "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  squircle = false,
  style,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    /** Apply iOS-style squircle corners (Chrome 139+, fallback to rounded) */
    squircle?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(
        buttonVariants({ variant, size }),
        // Squircle: larger radius only where corner-shape is supported,
        // otherwise the regular rounded-2xl stays
        squircle &&
          "rounded-2xl [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[2rem]",
        className,
      )}
      style={style}
      {...props}
    />
  )
}

export { Button, buttonVariants }

// ---- inlined from registry/gooseui/ui/mega-menu.client.tsx ----
/** Closes the menu's <details> on Escape, outside click, focus leaving and link click. */
export function MegaMenuDismiss({ rootId }: { rootId: string }) {
  useEffect(() => {
    const root = document.getElementById(rootId)
    const details = root?.querySelector<HTMLDetailsElement>(":scope>details")
    if (!root || !details) return
    const close = (focus: boolean) => {
      if (!details.open) return
      details.open = false
      if (focus) details.querySelector("summary")?.focus()
    }
    const inside = (node: EventTarget | null) =>
      node instanceof Node && root.contains(node)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(inside(document.activeElement))
    }
    const onDown = (e: PointerEvent) => {
      if (!inside(e.target)) close(false)
    }
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("a")) close(false)
    }
    const onFocusOut = (e: FocusEvent) => {
      if (e.relatedTarget && !inside(e.relatedTarget)) close(false)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    root.addEventListener("click", onClick)
    root.addEventListener("focusout", onFocusOut)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
      root.removeEventListener("click", onClick)
      root.removeEventListener("focusout", onFocusOut)
    }
  }, [rootId])
  return null
}

// ---- inlined from registry/gooseui/ui/mega-menu.tsx ----
export type MegaMenuLink = {
  label: string
  href: string
  description?: string
  icon?: ReactNode
}

export type MegaMenuCategory = {
  id: string
  label: string
  description?: string
  icon?: ReactNode
  links: MegaMenuLink[]
  /** Extra content under the links, e.g. a "View all" link or a promo. */
  footer?: ReactNode
}

export type MegaMenuLinkRenderProps = {
  href: string
  className: string
  "data-mega-link": ""
  children: ReactNode
}

export type MegaMenuProps = Omit<ComponentProps<"div">, "children"> & {
  categories: MegaMenuCategory[]
  defaultOpen?: boolean
  /** "auto" switches to the accordion below `breakpoint`. */
  layout?: "auto" | "columns" | "accordion"
  breakpoint?: number
  /** Hover delays in ms (mouse and trackpad only). */
  openDelay?: number
  closeDelay?: number
  /** Delay before a hovered category replaces the current one, ms. */
  aimDelay?: number
  /** Which edge of the trigger the panel lines up with. */
  align?: "start" | "end"
  /** Custom trigger content. */
  trigger?: ReactNode
  labels?: { trigger?: string }
  panelClassName?: string
  /** Render links with your router's link component. */
  renderLink?: (link: MegaMenuLink, props: MegaMenuLinkRenderProps) => ReactNode
}

// Open state lives in <details>: click, Enter and tap work without JS.
// On mouse devices the panel also shows on :hover, delays come from transition-delay.
const css = `
.gm{--mm-delay:var(--mm-close)}
.gm>details>summary{list-style:none}
.gm>details>summary::-webkit-details-marker{display:none}
.gm-panel{position:absolute;top:100%;left:0;z-index:50;padding-top:.5rem;visibility:hidden;opacity:0;translate:0 -4px;
transition:opacity 150ms ease var(--mm-delay),translate 150ms ease var(--mm-delay),visibility 0s linear calc(var(--mm-delay) + 150ms)}
.gm[data-align=end]>.gm-panel{left:auto;right:0}
.gm:has(>details[open])>.gm-panel{--mm-delay:0ms;visibility:visible;opacity:1;translate:none;transition-delay:0ms}
.gm:has(>details[open]) .gm-chev-main{rotate:180deg}
.gm-cols{position:relative;display:grid;grid-template-columns:12rem 1fr;min-height:15rem}
.gm-sub{position:absolute;inset:0 0 0 12rem;overflow-y:auto;visibility:hidden;opacity:0;
transition:opacity 120ms ease var(--mm-aim),visibility 0s linear var(--mm-aim)}
.gm-cat:has(:checked)>.gm-sub{visibility:visible;opacity:1}
.gm-cat:has(:checked)>.gm-row{background:var(--accent);color:var(--accent-foreground)}
.gm-row:has(:focus-visible){box-shadow:0 0 0 2px var(--ring)}
.gm-acc details[open]>summary .gm-chev{rotate:180deg}
.gm-acc summary{list-style:none}
.gm-acc summary::-webkit-details-marker{display:none}
@media (hover:hover) and (pointer:fine){
.gm-cats:has(>.gm-cat:hover)>.gm-cat:not(:hover)>.gm-sub{visibility:hidden;opacity:0}
.gm-cats:has(>.gm-cat:hover)>.gm-cat:not(:hover)>.gm-row{background:none;color:inherit}
.gm-cat:hover>.gm-sub{visibility:visible;opacity:1;z-index:1}
.gm-cat:hover>.gm-row{background:var(--accent);color:var(--accent-foreground)}
}
@supports (anchor-name:--a){
.gm>details>summary{anchor-name:var(--mm-anchor)}
.gm>.gm-panel{position:fixed;position-anchor:var(--mm-anchor);top:anchor(bottom);left:anchor(left);right:auto;position-try-fallbacks:flip-inline,--gm-fit}
@position-try --gm-fit{top:anchor(bottom);left:1rem;right:auto}
.gm[data-align=end]>.gm-panel{left:auto;right:anchor(right)}
}
@media (prefers-reduced-motion:reduce){.gm-panel,.gm-sub,.gm-chev,.gm-chev-main{translate:none;transition-duration:0s}}
`

// Rules that depend on the layout: hover opening only makes sense with columns
const columnsRules = (s: string) =>
  `${s} .gm-acc{display:none}
@media (hover:hover) and (pointer:fine){${s}:hover>.gm-panel{--mm-delay:var(--mm-open);visibility:visible;opacity:1;translate:none}}`
const accordionRules = (s: string) => `${s} .gm-cols{display:none}`

const staticCss = `${css}
${columnsRules(".gm[data-layout=columns]")}
${accordionRules(".gm[data-layout=accordion]")}`

const breakpointCss = (bp: number) => {
  const s = `.gm[data-layout=auto][data-bp="${bp}"]`
  return `@media (min-width:${bp}px){${columnsRules(s)}}
@media (max-width:${bp - 0.02}px){${accordionRules(s)}}`
}

function ChevronDown({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function ChevronRight({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

const linkClass =
  "group flex cursor-pointer items-start gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent focus-visible:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring"

const rowClass =
  "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-left text-sm text-foreground transition-colors outline-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring"

const cardClass =
  "overflow-hidden rounded-xl border bg-background text-foreground shadow-lg"

export function MegaMenu({
  categories,
  defaultOpen = false,
  layout = "auto",
  breakpoint = 768,
  openDelay = 120,
  closeDelay = 280,
  aimDelay = 100,
  align = "start",
  trigger,
  labels,
  className,
  panelClassName,
  renderLink,
  style,
  ...props
}: MegaMenuProps) {
  const baseId = useId()
  const rootId = `${baseId}-root`
  const panelId = `${baseId}-panel`
  const anchor = `--mm${baseId.replace(/[^a-zA-Z0-9_-]/g, "")}`

  const renderLinks = (category: MegaMenuCategory, twoColumns: boolean) => (
    <ul className={cn("grid gap-0.5", twoColumns && "sm:grid-cols-2")}>
      {category.links.map((link) => {
        const children = (
          <>
            {link.icon && (
              <span
                aria-hidden
                className="mt-0.5 text-muted-foreground [&_svg]:size-4"
              >
                {link.icon}
              </span>
            )}
            <span className="min-w-0">
              <span className="block font-medium text-foreground">
                {link.label}
              </span>
              {link.description && (
                <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                  {link.description}
                </span>
              )}
            </span>
          </>
        )
        const linkProps: MegaMenuLinkRenderProps = {
          href: link.href,
          className: linkClass,
          "data-mega-link": "",
          children,
        }
        return (
          <li key={link.href + link.label}>
            {renderLink ? renderLink(link, linkProps) : <a {...linkProps} />}
          </li>
        )
      })}
    </ul>
  )

  const icon = (category: MegaMenuCategory) =>
    category.icon && (
      <span aria-hidden className="text-muted-foreground [&_svg]:size-4">
        {category.icon}
      </span>
    )

  return (
    <div
      id={rootId}
      data-layout={layout}
      data-bp={breakpoint}
      data-align={align}
      className={cn("gm relative inline-block", className)}
      style={
        {
          "--mm-open": `${openDelay}ms`,
          "--mm-close": `${closeDelay}ms`,
          "--mm-aim": `${aimDelay}ms`,
          "--mm-anchor": anchor,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <style href="gooseui-mega-menu" precedence="default">
        {staticCss}
      </style>
      {layout === "auto" && (
        <style href={`gooseui-mega-menu-${breakpoint}`} precedence="default">
          {breakpointCss(breakpoint)}
        </style>
      )}
      <details open={defaultOpen}>
        <summary
          aria-controls={panelId}
          className={cn(
            "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent",
            "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [details[open]>&]:bg-accent",
          )}
        >
          {trigger ?? labels?.trigger ?? "Menu"}
          <ChevronDown className="gm-chev-main size-4 text-muted-foreground transition-[rotate] duration-200" />
        </summary>
      </details>

      <div id={panelId} className={cn("gm-panel", panelClassName)}>
        <div
          className={cn("gm-cols w-[min(40rem,calc(100vw-2rem))]", cardClass)}
        >
          <ul className="gm-cats space-y-0.5 border-r bg-muted/40 p-1.5">
            {categories.map((category, index) => (
              <li key={category.id} className="gm-cat">
                <label className={cn("gm-row", rowClass)}>
                  <input
                    type="radio"
                    name={`${baseId}-cat`}
                    value={category.id}
                    defaultChecked={index === 0}
                    aria-controls={`${baseId}-sub-${category.id}`}
                    className="sr-only"
                  />
                  {icon(category)}
                  <span className="flex-1 truncate">{category.label}</span>
                  <ChevronRight className="size-4 text-muted-foreground" />
                </label>
                <section
                  id={`${baseId}-sub-${category.id}`}
                  aria-label={category.label}
                  className="gm-sub p-3"
                >
                  {category.description && (
                    <p className="mb-2 px-3 text-xs text-muted-foreground">
                      {category.description}
                    </p>
                  )}
                  {renderLinks(category, true)}
                  {category.footer && (
                    <div className="mt-2 border-t px-3 pt-3">
                      {category.footer}
                    </div>
                  )}
                </section>
              </li>
            ))}
          </ul>
        </div>

        <ul
          className={cn(
            "gm-acc w-[min(22rem,calc(100vw-2rem))] space-y-0.5 p-1.5",
            cardClass,
          )}
        >
          {categories.map((category) => (
            <li key={category.id}>
              <details name={`${baseId}-acc`}>
                <summary className={rowClass}>
                  {icon(category)}
                  <span className="flex-1">{category.label}</span>
                  <ChevronDown className="gm-chev size-4 text-muted-foreground transition-[rotate] duration-200" />
                </summary>
                <div className="py-1 pl-4">
                  {renderLinks(category, false)}
                  {category.footer && (
                    <div className="mt-1 px-3 pb-1">{category.footer}</div>
                  )}
                </div>
              </details>
            </li>
          ))}
        </ul>
      </div>
      <MegaMenuDismiss rootId={rootId} />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderMegaMenuLink {
  label: string
  href: string
}

export interface HeaderMegaMenuLabels {
  home: string
  menu: string
  signIn: string
  cta: string
}

export interface HeaderMegaMenuProps {
  /** Brand name next to the logo mark. */
  brand?: string
  /** Categories of the full-width mega menu. */
  categories?: MegaMenuCategory[]
  /** Plain links next to the mega menu trigger. */
  links?: HeaderMegaMenuLink[]
  labels?: Partial<HeaderMegaMenuLabels>
  /** Where the buttons on the right lead. */
  signInHref?: string
  ctaHref?: string
  className?: string
  /** Render links with your router's link component. */
  renderLink?: (props: {
    href: string
    className?: string
    children: React.ReactNode
  }) => React.ReactNode
}

const DEFAULT_LABELS: HeaderMegaMenuLabels = {
  home: "Home",
  menu: "Explore",
  signIn: "Sign in",
  cta: "Get started",
}

const DEFAULT_CATEGORIES: MegaMenuCategory[] = [
  {
    id: "product",
    label: "Product",
    icon: <Boxes />,
    description: "Everything you need to ship",
    links: [
      {
        label: "Analytics",
        href: "#analytics",
        description: "Dashboards and reports",
      },
      {
        label: "Automations",
        href: "#automations",
        description: "Workflows without code",
      },
      { label: "API", href: "#api", description: "REST and webhooks" },
      { label: "Teams", href: "#teams", description: "Roles and access" },
    ],
    footer: (
      <a
        href="#product"
        className="inline-flex cursor-pointer items-center gap-1 text-sm font-medium hover:underline"
      >
        All product features
        <ArrowRight className="size-3.5" />
      </a>
    ),
  },
  {
    id: "developers",
    label: "Developers",
    icon: <Code2 />,
    links: [
      { label: "Documentation", href: "#docs", description: "Guides and API" },
      { label: "SDKs", href: "#sdks", description: "JS, Python, Go" },
      { label: "Changelog", href: "#changelog", description: "What shipped" },
      { label: "Status", href: "#status", description: "Uptime and incidents" },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    icon: <BookOpen />,
    links: [
      { label: "Blog", href: "#blog" },
      { label: "Case studies", href: "#cases" },
      { label: "Templates", href: "#templates" },
      { label: "Webinars", href: "#webinars" },
    ],
  },
  {
    id: "support",
    label: "Support",
    icon: <LifeBuoy />,
    links: [
      { label: "Help center", href: "#help" },
      { label: "Contact sales", href: "#sales" },
      { label: "Community", href: "#community" },
    ],
  },
]

const DEFAULT_LINKS: HeaderMegaMenuLink[] = [
  { label: "Pricing", href: "#pricing" },
  { label: "Company", href: "#company" },
]

const defaultRenderLink: NonNullable<HeaderMegaMenuProps["renderLink"]> = ({
  children,
  ...props
}) => <a {...props}>{children}</a>

const barLink =
  "inline-flex h-9 cursor-pointer items-center rounded-md px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Header with a mega menu that opens across the full width of the page.
 *
 * Built on the MegaMenu component: the open state lives in a native `<details>`,
 * hover and keyboard work without JavaScript. Below 768px the menu turns into
 * an accordion.
 */
export function HeaderMegaMenu({
  brand = "Brand",
  categories = DEFAULT_CATEGORIES,
  links = DEFAULT_LINKS,
  labels: labelsProp,
  signInHref = "#sign-in",
  ctaHref = "#get-started",
  className,
  renderLink = defaultRenderLink,
}: HeaderMegaMenuProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }

  const plainLinks = links.map((link) => (
    <span key={link.href + link.label}>
      {renderLink({
        href: link.href,
        className: barLink,
        children: link.label,
      })}
    </span>
  ))

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b bg-background",
        className,
      )}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:px-6">
        {renderLink({
          href: "/",
          className: "mr-4 flex cursor-pointer items-center gap-2",
          children: (
            <>
              <span className="sr-only">{labels.home}</span>
              <span
                aria-hidden="true"
                className="flex size-6 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground"
              >
                {brand.charAt(0)}
              </span>
              <span className="font-bold">{brand}</span>
            </>
          ),
        })}

        <nav
          aria-label={brand}
          className="flex flex-1 items-center gap-1 text-sm"
        >
          {/* The menu root is static, so from the md breakpoint the panel sits
              right under the header and spreads over its whole width. */}
          <MegaMenu
            categories={categories}
            labels={{ trigger: labels.menu }}
            className="static"
            panelClassName="md:absolute! md:top-full! md:left-0! md:right-0! md:flex md:justify-center md:px-4 md:pointer-events-none [&>*]:pointer-events-auto md:[&>.gm-cols]:w-full! md:[&>.gm-cols]:max-w-5xl"
            renderLink={(_link, props: MegaMenuLinkRenderProps) =>
              renderLink({
                href: props.href,
                className: props.className,
                children: props.children,
              })
            }
          />
          <div className="hidden items-center gap-1 md:flex">{plainLinks}</div>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="hidden cursor-pointer sm:inline-flex"
          >
            <a href={signInHref}>{labels.signIn}</a>
          </Button>
          <Button size="sm" asChild className="cursor-pointer">
            <a href={ctaHref}>{labels.cta}</a>
          </Button>
        </div>
      </div>

      {/* Plain links move to a second row on narrow screens */}
      {links.length > 0 && (
        <div className="flex items-center gap-1 overflow-x-auto border-t px-4 py-1 md:hidden">
          {plainLinks}
        </div>
      )}
    </header>
  )
}

export default HeaderMegaMenu
