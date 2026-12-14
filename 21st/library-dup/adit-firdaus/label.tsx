import type { LabelHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";

// Value helper: Label renders with Text's `.may-text` classes, and this join
// helper (May UI's only styling helper) stays local so Storybook/bundlers
// never code-split the scale away and leave the label unstyled.
/** Join truthy class names. The system's only styling helper. */
function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/**
 * Apple's named text styles. Each variant sets size, leading, tracking and
 * weight together, because in iOS those four move as a unit.
 */
type MayTextStyle =
  | "large-title"
  | "title-1"
  | "title-2"
  | "title-3"
  | "headline"
  | "body"
  | "callout"
  | "subheadline"
  | "footnote"
  | "caption-1"
  | "caption-2";

/**
 * Tone is a role, not a colour. `secondary` and `tertiary` are Apple's label
 * ramp; `tint` is brand-as-TEXT (a link), never brand-as-fill.
 */
type TextTone =
  "default" | "secondary" | "tertiary" | "tint" | "danger" | "success";

/** The four weights SF actually uses in the UI range. */
type TextWeight = "regular" | "medium" | "semibold" | "bold";

export interface LabelProps extends Omit<
  LabelHTMLAttributes<HTMLLabelElement>,
  "color"
> {
  children?: ReactNode;
  /** Id of the control this labels. */
  htmlFor?: string;
  /** Adds the required marker, plus the word itself for assistive tech. */
  required?: boolean;
  /** Dims to match a disabled control, and stops clicks reaching it. */
  disabled?: boolean;
  /** @default 'subheadline' */
  variant?: MayTextStyle;
  /** @default 'default' */
  tone?: TextTone;
  /** @default 'medium' */
  weight?: TextWeight;
  /**
   * The iOS grouped-form eyebrow: uppercase, tracked out, secondary — what
   * Settings uses above a section rather than beside a field.
   */
  uppercase?: boolean;
}

/**
 * A form label.
 *
 * Always a real `<label>` with `htmlFor`, because the association is what makes
 * the label a second, much larger hit target for its control — an ARIA label
 * reads the same to a screen reader and gives a shaking hand nothing to aim at.
 *
 * The required marker is decorative: the asterisk is `aria-hidden` and the word
 * "required" rides along in the accessible name, so nobody has to know what a
 * red star means.
 */
export const Label = forwardRef<HTMLLabelElement, LabelProps>(function Label(
  {
    children,
    htmlFor,
    required = false,
    disabled = false,
    variant = "subheadline",
    tone = "default",
    weight = "medium",
    uppercase = false,
    className,
    ...rest
  },
  ref,
) {
  return (
    <label
      {...rest}
      ref={ref}
      htmlFor={htmlFor}
      data-slot="label"
      data-variant={variant}
      data-tone={tone}
      data-weight={weight}
      data-disabled={disabled ? "true" : undefined}
      className={cx(
        "may-text",
        "may-label",
        uppercase && "may-label--eyebrow",
        className,
      )}
    >
      {children}
      {required && (
        <>
          <span className="may-label__required" aria-hidden>
            *
          </span>
          <span className="may-sr-only">(required)</span>
        </>
      )}
    </label>
  );
});

export default Label;
