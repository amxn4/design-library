"use client";

import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useDeprecatedProp } from "../../hooks/use-deprecated-prop";

import { useComponentDefaults } from "../../runtime/appearance";
import type { CreditDefaults } from "./defaults";
export type { CreditDefaults } from "./defaults";

import { useId, useMemo } from "react";
import type { AnchorHTMLAttributes, Ref } from "react";
import { cn } from "../../lib/utils";
import { CREDIT_MARK } from "./mark";
import styles from "./credit.module.css";

/** A partner code from beamline.io/account/referrals: a name or a random code, letters, digits, - and _. */
const CODE = /^[A-Za-z0-9][A-Za-z0-9_-]{1,47}$/;
const SITE = "https://beamline.io";

export interface CreditClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the mark part; no override by default. */
  mark?: string;
  /** Classes for the label part; no override by default. */
  label?: string;
}

export interface CreditProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "rel" | "children"> {
  /** Your partner code (beamline.io/account/referrals). With it the link is yours: each new customer's first purchase
   *  through it earns you 30% in cash. Without it the credit links to beamline.io. */
  code?: string;
  /** "Designed with Beamline" (default) or "Built with Beamline". */
  wording?: "designed" | "built";
  /** Footer text or a compact credit badge; defaults to text. */
  presentation?: "text" | "badge";
  /** Legacy presentation setting; omitted by default. @deprecated Use presentation instead. */
  variant?: "text" | "badge";
  /** Control size within the supported size steps. Defaults to "sm". */
  size?: "sm" | "md";
  /** Opens beamline.io in a new tab (default), so the visitor keeps your page. */
  newTab?: boolean;
  /** Receives the link root; no ref by default. */
  ref?: Ref<HTMLAnchorElement>;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: CreditClassNames;
}

/**
 * "Designed with Beamline": a credit line for a site's footer, with the Beamline mark. A plain link: no script, no
 * request of its own, nothing stored. With a code it is marked rel="sponsored" (Google's rule for links that earn), and
 * without one rel="nofollow" (Google's advice for footer credits). Hovering it runs one pulse of light up the mark.
 */
export function Credit({
  code,
  wording: wordingProp,
  presentation: presentationProp,
  variant: variantProp,
  size: sizeProp,
  newTab = true,
  className,
  classNames,
  ref,
  ...props
}: CreditProps) {
  const i18n = useMessages("credit", englishMessages);

  const scopeDefaults = useComponentDefaults<CreditDefaults>("credit", ["variant", "size"]);
  useDeprecatedProp(
    "credit",
    "variant",
    "presentation",
    variantProp !== undefined || (presentationProp === undefined && scopeDefaults.variant !== undefined),
  );
  const variant = presentationProp ?? variantProp ?? scopeDefaults.variant ?? "text";
  const size = sizeProp ?? scopeDefaults.size ?? "sm";
  const wording = wordingProp ?? "designed";
  const valid = !!code && CODE.test(code);
  // every instance gets its own gradient and mask ids, so two credits on a page never borrow each other's
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const mark = useMemo(() => CREDIT_MARK.replace(/crm-/g, `${uid}-`), [uid]);
  return (
    <a
      ref={ref}
      data-slot="credit"
      data-variant={variant}
      data-size={size}
      href={valid ? `${SITE}/r/${code}` : SITE}
      rel={valid ? "sponsored noopener" : "nofollow noopener"}
      target={newTab ? "_blank" : undefined}
      className={cn(styles.credit, styles[variant], styles[size], classNames?.root, className)}
      {...props}
    >
      <span
        data-slot="credit-mark"
        aria-hidden
        className={cn(styles.mark, classNames?.mark)}
        dangerouslySetInnerHTML={{ __html: mark }}
      />
      <span data-slot="credit-label" className={cn(styles.label, classNames?.label)}>
        {wording === "built" ? i18n("builtWith") : i18n("designedWith")}{" "}
        <b className={styles.name}>{i18n("beamline")}</b>
        {newTab ? <span className="sr-only"> {i18n("opensInANewTab")}</span> : null}
      </span>
    </a>
  );
}

export default Credit;
