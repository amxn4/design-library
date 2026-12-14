import * as React from "react"
import { cn, cn as cnFooterColumns, cn as cnFooterRow, cn as cnFooterWordmark } from "@/lib/utils"

// ---- inlined from registry/default/footer-columns/footer-columns.tsx ----
export type FooterLink = {
  label: React.ReactNode
  href: string
  /** Opens in a new tab, and says so. */
  external?: boolean
}

export type FooterColumn = {
  label?: React.ReactNode
  links: readonly FooterLink[]
}

export type FooterLinkRenderer = (link: FooterLink) => React.ReactNode

export type FooterColumnsProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> & {
  columns: readonly FooterColumn[]
  /** Renders every link. Reach for it to use your framework's link. */
  renderLink?: FooterLinkRenderer
  /** Columns at the widest size. Defaults to three. */
  columnCount?: number
}

export const FOOTER_LABEL =
  "text-[0.6875rem] font-medium tracking-[0.09em] uppercase"

const LINK =
  "text-[color-mix(in_oklab,currentColor_70%,transparent)] text-sm no-underline transition-colors duration-150 hover:text-current motion-reduce:transition-none"

/** One link, rendered by you or by us. Shared by the columns and the row. */
export function FooterLinkItem({
  link,
  renderLink,
}: {
  link: FooterLink
  renderLink?: FooterLinkRenderer
}) {
  if (renderLink) return <>{renderLink(link)}</>

  return (
    <a
      href={link.href}
      {...(link.external
        ? { target: "_blank", rel: "noreferrer noopener" }
        : {})}
      className={LINK}
    >
      {link.label}
      {/* Punctuation-led, because the leading space of a text node is dropped
          when the accessible name is computed. */}
      {link.external ? (
        <span className="sr-only">, opens in a new tab</span>
      ) : null}
    </a>
  )
}

export function FooterColumns({
  columns,
  renderLink,
  columnCount = 3,
  className,
  style,
  ...rootProps
}: FooterColumnsProps) {
  return (
    <div
      data-slot="footer-columns"
      className={cnFooterColumns(
        "grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-[repeat(var(--footer-columns),minmax(0,1fr))]",
        className
      )}
      // A count rather than a class, because a class built from a variable is
      // never generated.
      style={
        { "--footer-columns": columnCount, ...style } as React.CSSProperties
      }
      {...rootProps}
    >
      {columns.map((column, index) => (
        <div key={index}>
          {column.label && (
            <p className={cnFooterColumns(FOOTER_LABEL, "text-current")}>{column.label}</p>
          )}
          <ul className={cnFooterColumns("grid gap-2.5", column.label && "mt-4")}>
            {column.links.map((link, linkIndex) => (
              <li key={`${link.href}-${linkIndex}`}>
                <FooterLinkItem link={link} renderLink={renderLink} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

// ---- inlined from registry/default/footer-row/footer-row.tsx ----
/** The same shapes Footer Columns uses, so the two interchange. */
export type FooterLinkFooterRow = {
  label: React.ReactNode
  href: string
  external?: boolean
}

export type FooterLinkRendererFooterRow = (link: FooterLinkFooterRow) => React.ReactNode

const LABEL = "text-[0.6875rem] font-medium tracking-[0.09em] uppercase"

const LINKFooterRow =
  "text-[color-mix(in_oklab,currentColor_70%,transparent)] text-sm no-underline transition-colors duration-150 hover:text-current motion-reduce:transition-none"

export type FooterRowProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> & {
  links: readonly FooterLinkFooterRow[]
  label?: React.ReactNode
  renderLink?: FooterLinkRendererFooterRow
  /** A dashed rule above, to set the row apart. Defaults to true. */
  rule?: boolean
}

/**
 * A wrapping row of links under its own label: sister products, a legal
 * strip, an A to Z index. Anything that is a list rather than a column.
 */
export function FooterRow({
  links,
  label,
  renderLink,
  rule = true,
  className,
  ...rootProps
}: FooterRowProps) {
  if (links.length === 0) return null

  return (
    <div
      data-slot="footer-row"
      className={cnFooterRow(
        rule &&
          "border-t border-dashed border-[color-mix(in_oklab,currentColor_20%,transparent)] pt-8",
        className
      )}
      {...rootProps}
    >
      {label && <p className={cnFooterRow(LABEL, "text-current")}>{label}</p>}
      <ul className={cnFooterRow("flex flex-wrap gap-x-6 gap-y-2.5", label && "mt-4")}>
        {links.map((link, index) => (
          <li key={`${link.href}-${index}`}>
            {renderLink ? (
              renderLink(link)
            ) : (
              <a
                href={link.href}
                {...(link.external
                  ? { target: "_blank", rel: "noreferrer noopener" }
                  : {})}
                className={LINKFooterRow}
              >
                {link.label}
                {/* Punctuation-led: a leading space is dropped when the
                    accessible name is computed. */}
                {link.external ? (
                  <span className="sr-only">, opens in a new tab</span>
                ) : null}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---- inlined from registry/default/footer-wordmark/footer-wordmark.tsx ----
export type FooterWordmarkProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children"
> & {
  children: string
}

/**
 * The oversized brand word that closes a page, drawn at a fraction of the
 * surrounding text colour and clipped by the edge. It is texture rather than
 * content, so it is hidden from assistive technology and unselectable.
 */
export function FooterWordmark({
  children,
  className,
  ...rootProps
}: FooterWordmarkProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="footer-wordmark"
      className={cnFooterWordmark(
        "overflow-hidden text-center text-[clamp(5rem,17vw,15rem)] leading-[0.72] font-semibold tracking-[-0.075em] whitespace-nowrap text-[color-mix(in_oklab,currentColor_7%,transparent)] select-none",
        className
      )}
      {...rootProps}
    >
      {children}
    </div>
  )
}



export interface SignatureFooterProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "children"
> {
  eyebrow?: React.ReactNode
  /** A line to lead with, or a logo. Omit for a footer that is only links. */
  heading?: React.ReactNode
  description?: React.ReactNode
  /** A row of icon links, under the description. */
  social?: React.ReactNode
  action?: React.ReactNode
  /** Labelled link columns. Takes precedence over navigation. */
  columns?: readonly FooterColumn[]
  /** Columns at the widest size. Defaults to three. */
  columnCount?: number
  /** Your own markup, when the columns do not fit what you need. */
  navigation?: React.ReactNode
  /** A wrapping row of links set apart from the columns, with its own label. */
  related?: FooterColumn
  brand?: React.ReactNode
  meta?: React.ReactNode
  /** Sits in the middle of the closing row, for terms and the like. */
  legal?: React.ReactNode
  /** Closes the row on the right, for a status or a region. */
  status?: React.ReactNode
  /** Renders every link. Reach for it to use your framework's link. */
  renderLink?: FooterLinkRenderer
  wordmark: string
}

/*
 * A block, and only a block: the columns, the row, and the wordmark are their
 * own components and this arranges them. Reach for those directly when your
 * footer is a different shape, rather than waiting for a slot to appear here.
 *
 * Shades are mixed from the footer's own text colour rather than a theme
 * token, so it works on a light ground as readily as a dark one.
 */
export const SignatureFooter = React.forwardRef<
  HTMLElement,
  SignatureFooterProps
>(function SignatureFooter(
  {
    eyebrow,
    heading,
    description,
    social,
    action,
    columns,
    columnCount,
    navigation,
    related,
    brand,
    meta,
    legal,
    status,
    renderLink,
    wordmark,
    className,
    ...props
  },
  forwardedRef
) {
  const hasClosingRow = brand || meta || legal || status

  return (
    <footer
      {...props}
      data-slot="signature-footer"
      ref={forwardedRef}
      className={cn("bg-foreground text-background overflow-hidden", className)}
    >
      <div
        data-slot="signature-footer-inner"
        className="mx-auto max-w-[90rem] px-4 pt-12 md:px-8 md:pt-16 lg:px-12 lg:pt-20"
      >
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-20">
          <div>
            {eyebrow && (
              <p
                data-slot="signature-footer-eyebrow"
                className={cn(
                  FOOTER_LABEL,
                  "text-[color-mix(in_oklab,currentColor_55%,transparent)]"
                )}
              >
                {eyebrow}
              </p>
            )}
            {heading && (
              <h2
                data-slot="signature-footer-heading"
                className="mt-4 max-w-3xl text-[clamp(1.75rem,3.5vw,3rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-balance"
              >
                {heading}
              </h2>
            )}
            {description && (
              <p
                data-slot="signature-footer-description"
                className="mt-5 max-w-[36ch] text-sm leading-relaxed text-pretty text-[color-mix(in_oklab,currentColor_65%,transparent)]"
              >
                {description}
              </p>
            )}
            {social && (
              <div
                data-slot="signature-footer-social"
                className="mt-6 flex flex-wrap items-center gap-2"
              >
                {social}
              </div>
            )}
            {action && (
              <div data-slot="signature-footer-action" className="mt-6">
                {action}
              </div>
            )}
          </div>

          {columns && columns.length > 0 ? (
            <FooterColumns
              columnCount={columnCount}
              columns={columns}
              renderLink={renderLink}
            />
          ) : navigation ? (
            <div data-slot="signature-footer-navigation" className="self-end">
              {navigation}
            </div>
          ) : null}
        </div>

        {related && (
          <FooterRow
            className="mt-14"
            data-slot="signature-footer-related"
            label={related.label}
            links={related.links}
            renderLink={renderLink}
          />
        )}

        {hasClosingRow && (
          <div
            data-slot="signature-footer-meta"
            className="mt-12 flex flex-col gap-5 border-t border-[color-mix(in_oklab,currentColor_15%,transparent)] py-5 text-xs sm:flex-row sm:items-center sm:justify-between"
          >
            {brand}
            {meta}
            {legal}
            {status}
          </div>
        )}

        <FooterWordmark className="pt-6" data-slot="signature-footer-wordmark">
          {wordmark}
        </FooterWordmark>
      </div>
    </footer>
  )
})

export default SignatureFooter
