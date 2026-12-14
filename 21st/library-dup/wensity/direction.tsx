"use client";

import * as React from "react";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "@/lib/utils";

/* ─── Types ─────────────────────────────────────────────────── */

export type DirectionValue = "ltr" | "rtl";

export interface DirectionProps {
  /** Explicit direction. When omitted with `dynamic`, determined from `lang`. */
  direction?: DirectionValue;
  /** Auto-detect direction from the `lang` prop. */
  dynamic?: boolean;
  /** BCP 47 language tag used with `dynamic` mode (e.g. "en", "ar", "he"). */
  lang?: string;
  /** Merge onto the child element instead of wrapping in a div. */
  asChild?: boolean;
  /** Additional class name on the wrapper. */
  className?: string;
  children?: React.ReactNode;
}

/* ─── RTL language set ──────────────────────────────────────── */

const RTL_LANGUAGES = new Set([
  "ae",
  "ar",
  "arc",
  "bcc",
  "bqi",
  "ckb",
  "dv",
  "fa",
  "glk",
  "ha",
  "he",
  "khw",
  "ks",
  "ku",
  "mzn",
  "pnb",
  "ps",
  "sd",
  "syr",
  "ug",
  "ur",
  "uz_AF",
  "yi",
]);

function isRTL(lang?: string): boolean {
  if (!lang) return false;
  const primary = lang.split("-")[0].toLowerCase();
  return RTL_LANGUAGES.has(primary);
}

/* ─── Context ───────────────────────────────────────────────── */

type DirectionContextValue = {
  direction: DirectionValue;
};

const DirectionContext = React.createContext<DirectionContextValue>({
  direction: "ltr",
});

/** Wensity public API — returns `{ direction }`. */
export function useDirection(): DirectionContextValue {
  return React.useContext(DirectionContext);
}

/* ─── Direction ─────────────────────────────────────────────── */

export function Direction({
  direction: directionProp,
  dynamic = false,
  lang,
  asChild = false,
  className,
  children,
}: DirectionProps) {
  const resolved = React.useMemo<DirectionValue>(() => {
    if (directionProp) return directionProp;
    if (dynamic && lang) return isRTL(lang) ? "rtl" : "ltr";
    return "ltr";
  }, [directionProp, dynamic, lang]);

  const asChildElement =
    asChild && React.isValidElement(children) ? children : null;

  const asChildRendered = useRender({
    enabled: Boolean(asChildElement),
    render: asChildElement ?? undefined,
    props: {
      dir: resolved,
      className: cn(
        asChildElement && React.isValidElement(asChildElement)
          ? (asChildElement.props as { className?: string }).className
          : undefined,
        className,
      ),
    },
  });

  return (
    <DirectionProvider direction={resolved}>
      <DirectionContext.Provider value={{ direction: resolved }}>
        {asChildRendered ? (
          asChildRendered
        ) : (
          <div dir={resolved} className={cn(className)}>
            {children}
          </div>
        )}
      </DirectionContext.Provider>
    </DirectionProvider>
  );
}

export default Direction;
