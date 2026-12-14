import * as React from "react";

type Signal = "accent" | "danger";

interface SurfaceProps extends React.HTMLAttributes<HTMLElement> {
  /** Element to render. */
  as?: React.ElementType;
  /** A darker fill, for text-heavy content over a busy background. */
  strong?: boolean;
  /** A ring that means something: `accent` is the main thing, `danger` is something at stake. */
  signal?: Signal;
}

/** A dark translucent fill: the shared surface behind Card and other panels. */
function OSurface({
  as: As = "div",
  strong,
  signal,
  className,
  children,
  ...props
}: SurfaceProps) {
  const classes = [
    "o-surface",
    strong && "o-surface--strong",
    signal && `o-surface--${signal}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <As className={classes} {...props}>
      {children}
    </As>
  );
}

export interface CardProps extends React.HTMLAttributes<HTMLElement> {
  /** Element to render. */
  as?: React.ElementType;
  /** A ring that means something: `accent` is the main thing, `danger` is something at stake. */
  signal?: Signal;
  /** A small caption over the card: what the card is about. */
  label?: string;
  /** A heading in display type. */
  title?: string;
  /** The element of the title; pick the heading level that fits your page. */
  titleAs?: React.ElementType;
  /** At the right end of the header: a badge, a button, a menu. */
  actions?: React.ReactNode;
  /** Under the content, after a line: totals, a link to more. */
  footer?: React.ReactNode;
}

/** A surface for a self-contained block of content, with an optional header and footer. */
export default function Card({
  as,
  signal,
  label,
  title,
  titleAs: TitleAs = "h3",
  actions,
  footer,
  className,
  children,
  ...props
}: CardProps) {
  const hasHead = Boolean(label || title || actions);

  return (
    <OSurface
      as={as}
      strong
      signal={signal}
      className={["o-card", className].filter(Boolean).join(" ")}
      {...props}
    >
      {hasHead && (
        <header className="o-card__head">
          <div className="o-card__titles">
            {label && <span className="o-card__label">{label}</span>}
            {title && <TitleAs className="o-card__title">{title}</TitleAs>}
          </div>
          {actions && <div className="o-card__actions">{actions}</div>}
        </header>
      )}
      {children}
      {footer && <footer className="o-card__footer">{footer}</footer>}
    </OSurface>
  );
}
