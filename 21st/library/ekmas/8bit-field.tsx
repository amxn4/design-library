"use client";

import * as React from "react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { cva, type VariantProps } from "class-variance-authority";
import { Input as InputPrimitive } from "@base-ui/react/input";

/**
 * 8bit/ui Field — https://8bit.cnlibs.com/docs/field
 *
 * The 8-bit look (pixel-notched corners, pixel borders and focus rings) lives
 * in the 8bit/ui global stylesheet. The rules this component needs are
 * inlined below and injected once at load, so this file is self-contained.
 * Pixel size is controlled with --pixel-size. Headings use `font-heading`,
 * which falls back to --font-heading, then --font-pixel, then the inherited
 * font.
 *
 * Bundled with: label.tsx, separator.tsx, input.tsx.
 */

const PIXEL_STYLES = `
:where(.px-rounded-sm) {
  --px: var(--pixel-size, 3px);
  --px-shape: polygon(
    0 var(--px),
    var(--px) var(--px),
    var(--px) 0,
    calc(100% - var(--px)) 0,
    calc(100% - var(--px)) var(--px),
    100% var(--px),
    100% calc(100% - var(--px)),
    calc(100% - var(--px)) calc(100% - var(--px)),
    calc(100% - var(--px)) 100%,
    var(--px) 100%,
    var(--px) calc(100% - var(--px)),
    0 calc(100% - var(--px))
  );
  border-radius: 0;
  clip-path: var(--px-shape);
}
:where(.px-border-sm) {
  position: relative;
  isolation: isolate;
  &::before {
    --px: var(--pixel-size, 3px);
    --pw: var(--px-border-width, 2px);
    --pxw: calc(var(--px) + var(--pw));
    position: absolute;
    inset: var(--px-border-offset, 0px);
    z-index: -1;
    pointer-events: none;
    content: "";
    background: var(--px-border-color, var(--border));
    clip-path: polygon(
      /* outer edge, clockwise */ 0 var(--px),
      var(--px) var(--px),
      var(--px) 0,
      calc(100% - var(--px)) 0,
      calc(100% - var(--px)) var(--px),
      100% var(--px),
      100% calc(100% - var(--px)),
      calc(100% - var(--px)) calc(100% - var(--px)),
      calc(100% - var(--px)) 100%,
      var(--px) 100%,
      var(--px) calc(100% - var(--px)),
      0 calc(100% - var(--px)),
      0 var(--px),
      /* inner edge, counter-clockwise */ var(--pw) var(--pxw),
      var(--pw) calc(100% - var(--pxw)),
      var(--pxw) calc(100% - var(--pxw)),
      var(--pxw) calc(100% - var(--pw)),
      calc(100% - var(--pxw)) calc(100% - var(--pw)),
      calc(100% - var(--pxw)) calc(100% - var(--pxw)),
      calc(100% - var(--pw)) calc(100% - var(--pxw)),
      calc(100% - var(--pw)) var(--pxw),
      calc(100% - var(--pxw)) var(--pxw),
      calc(100% - var(--pxw)) var(--pw),
      var(--pxw) var(--pw),
      var(--pxw) var(--pxw),
      var(--pw) var(--pxw)
    );
  }
}
:where(.font-heading) {
  font-family: var(--font-heading, var(--font-pixel, inherit));
}
`;

const PIXEL_STYLE_ID = "8bit-field-styles";

function ensurePixelStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(PIXEL_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = PIXEL_STYLE_ID;
  style.textContent = PIXEL_STYLES;
  document.head.appendChild(style);
}

ensurePixelStyles();

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-heading select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Label };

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
  );
}

export { Separator };

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex flex-col gap-6 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className
      )}
      {...props}
    />
  );
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-3 font-heading data-[variant=label]:text-sm data-[variant=legend]:text-base",
        className
      )}
      {...props}
    />
  );
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-7 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4",
        className
      )}
      {...props}
    />
  );
}

const fieldVariants = cva(
  "group/field flex w-full gap-3 data-[invalid=true]:text-destructive",
  {
    variants: {
      orientation: {
        vertical: "flex-col *:w-full [&>.sr-only]:w-auto",
        horizontal:
          "flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
        responsive:
          "flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
      },
    },
    defaultVariants: {
      orientation: "vertical",
    },
  }
);

function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  );
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn(
        "group/field-content flex flex-1 flex-col gap-1 leading-snug",
        className
      )}
      {...props}
    />
  );
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2 leading-snug font-heading group-data-[disabled=true]/field:opacity-50 has-data-checked:border-primary/30 has-data-checked:bg-primary/5 has-[>[data-slot=field]]:px-rounded-sm has-[>[data-slot=field]]:px-border-sm has-[>[data-slot=field]]:[--pixel-size:3px] *:data-[slot=field]:p-3 dark:has-data-checked:border-primary/20 dark:has-data-checked:bg-primary/10",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col",
        className
      )}
      {...props}
    />
  );
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        "flex w-fit items-center gap-2 text-sm group-data-[disabled=true]/field:opacity-50",
        className
      )}
      {...props}
    />
  );
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "text-left text-sm leading-normal font-normal text-muted-foreground group-has-data-horizontal/field:text-balance [[data-variant=legend]+&]:-mt-1.5",
        "last:mt-0 nth-last-2:-mt-1",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className
      )}
      {...props}
    />
  );
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: React.ReactNode;
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        "relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2",
        className
      )}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children && (
        <span
          className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  );
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & {
  errors?: Array<{ message?: string } | undefined>;
}) {
  const content = useMemo(() => {
    if (children) {
      return children;
    }

    if (!errors?.length) {
      return null;
    }

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ];

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message;
    }

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map(
          (error, index) =>
            error?.message && <li key={index}>{error.message}</li>
        )}
      </ul>
    );
  }, [children, errors]);

  if (!content) {
    return null;
  }

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn("text-sm font-normal text-destructive", className)}
      {...props}
    >
      {content}
    </div>
  );
}

export {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
};

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <div
      data-slot="input-wrapper"
      className={cn(
        "px-rounded-sm px-border-sm [--pixel-size:3px] [--px-border-color:var(--input)] has-[input:focus-visible]:[--px-border-color:var(--ring)] has-[input:disabled]:opacity-50 has-[input[aria-invalid=true]]:[--px-border-color:var(--destructive)]",
        className
      )}
    >
      <InputPrimitive
        type={type}
        data-slot="input"
        className="h-9 w-full min-w-0 bg-transparent px-2.5 py-1 text-base transition-[color] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed md:text-sm"
        {...props}
      />
    </div>
  );
}

export { Input };
