import * as React from "react";
import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

// lib/slot.tsx
type AnyProps = Record<string, unknown>;
function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
    if (typeof ref === "function")
        ref(value);
    else if (ref)
        (ref as React.RefObject<T | null>).current = value;
}
function mergeProps(slotProps: AnyProps, childProps: AnyProps): AnyProps {
    const merged: AnyProps = { ...slotProps, ...childProps };
    for (const key of Object.keys(slotProps)) {
        const slotValue = slotProps[key];
        const childValue = childProps[key];
        if (/^on[A-Z]/.test(key)) {
            if (typeof slotValue === "function" && typeof childValue === "function") {
                merged[key] = (...args: unknown[]) => {
                    childValue(...args);
                    slotValue(...args);
                };
            }
            else if (typeof slotValue === "function") {
                merged[key] = slotValue;
            }
        }
        else if (key === "style") {
            merged[key] = { ...(slotValue as object), ...(childValue as object) };
        }
        else if (key === "className") {
            merged[key] = [slotValue, childValue].filter(Boolean).join(" ");
        }
    }
    return merged;
}
/**
 * Renders its only child with the Slot's props merged in (the `asChild` pattern).
 * Handlers are chained (child first), `style` and `className` are combined.
 */
function Slot({ children, ref, ...props }: React.HTMLAttributes<HTMLElement> & {
    children?: React.ReactNode;
    ref?: React.Ref<HTMLElement>;
}) {
    if (!React.isValidElement(children)) {
        return React.Children.count(children) > 1 ? React.Children.only(null) : null;
    }
    const child = children as React.ReactElement<AnyProps> & {
        props: AnyProps & {
            ref?: React.Ref<HTMLElement>;
        };
    };
    const childRef = child.props.ref;
    const merged = mergeProps(props as AnyProps, child.props);
    // Attach a ref only when someone provided one, so Slot also works in Server Components
    if (ref || childRef) {
        merged.ref = (node: HTMLElement | null) => {
            setRef(ref, node);
            setRef(childRef, node);
        };
    }
    return React.cloneElement(child, merged);
}


// lib/utils.ts
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}


// registry/gooseui/ui/button.tsx
const buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all cursor-pointer select-none touch-manipulation [-webkit-tap-highlight-color:transparent] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive hover:scale-[1.02] active:scale-[0.98]", {
    variants: {
        variant: {
            default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
            destructive: "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
            outline: "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
            secondary: "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
            ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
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
});
function Button({ className, variant, size, asChild = false, squircle = false, style, ...props }: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Apply iOS-style squircle corners (Chrome 139+, fallback to rounded) */
    squircle?: boolean;
}) {
    const Comp = asChild ? Slot : "button";
    return (<Comp data-slot="button" className={cn(buttonVariants({ variant, size }), 
        // Squircle: larger radius only where corner-shape is supported,
        // otherwise the regular rounded-2xl stays
        squircle &&
            "rounded-2xl [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[2rem]", className)} style={style} {...props}/>);
}


// registry/gooseui/ui/morphing-header.tsx
// Scroll-driven: the nearest scroller (the page or a scroll container) drives
// the header from full to compact over the first `compactThreshold` px.
// Without scroll-driven animations the header simply stays full size.
const css = `
@keyframes gooseui-mh-header{to{padding-block:.5rem}}
@keyframes gooseui-mh-logo{to{height:var(--mh-logo-compact)}}
@keyframes gooseui-mh-nav{to{gap:.5rem;font-size:.875rem}}
@media (prefers-reduced-motion:no-preference){
@supports (animation-timeline:scroll()){
[data-gooseui-morphing-header],[data-gooseui-morphing-logo]:not([data-compact]),[data-gooseui-morphing-nav]:not([data-compact]){
animation-timing-function:linear;animation-fill-mode:both;animation-timeline:scroll(nearest);animation-range:0px var(--mh-threshold,100px)}
[data-gooseui-morphing-header]{animation-name:gooseui-mh-header}
[data-gooseui-morphing-logo]:not([data-compact]){animation-name:gooseui-mh-logo}
[data-gooseui-morphing-nav]:not([data-compact]){animation-name:gooseui-mh-nav}
}}
`;
interface MorphingHeaderProps {
    children: React.ReactNode;
    as?: "header" | "div";
    className?: string;
    /** Scroll distance in px over which the header becomes compact */
    compactThreshold?: number;
}
/**
 * Morphing Header
 *
 * Sticky header that shrinks while the page scrolls.
 * Pure CSS: scroll-driven animations on the nearest scroller, no JavaScript.
 */
function MorphingHeader({ children, as: Tag = "header", className, compactThreshold = 100, }: MorphingHeaderProps) {
    return (<Tag data-gooseui-morphing-header="" className={cn("sticky top-0 z-50 w-full border-b bg-background/95 py-4 backdrop-blur", className)} style={{ "--mh-threshold": `${compactThreshold}px` } as React.CSSProperties} aria-label={Tag === "header" ? "Site header" : undefined}>
      <style href="gooseui-morphing-header" precedence="default">
        {css}
      </style>
      <div className="mx-auto max-w-screen-xl px-4">{children}</div>
    </Tag>);
}
interface MorphingLogoProps {
    src: string;
    alt?: string;
    className?: string;
    /** Compact size */
    compactSize?: number;
    /** Full size */
    fullSize?: number;
    /** Always show the compact size, without the scroll animation */
    isCompact?: boolean;
}
/**
 * Morphing Logo
 *
 * Logo that shrinks from `fullSize` to `compactSize` together with the header.
 */
function MorphingLogo({ src, alt = "", className, compactSize = 32, fullSize = 48, isCompact = false, }: MorphingLogoProps) {
    return (<img src={src} alt={alt} data-gooseui-morphing-logo="" data-compact={isCompact || undefined} className={cn("w-auto", className)} style={{
            height: isCompact ? compactSize : fullSize,
            "--mh-logo-compact": `${compactSize}px`,
        } as React.CSSProperties}/>);
}
interface MorphingNavProps {
    children: React.ReactNode;
    className?: string;
    /** Always show the compact spacing, without the scroll animation */
    isCompact?: boolean;
}
/**
 * Morphing Nav
 *
 * Navigation whose gap and font size shrink together with the header.
 */
function MorphingNav({ children, className, isCompact = false, }: MorphingNavProps) {
    return (<nav data-gooseui-morphing-nav="" data-compact={isCompact || undefined} className={cn("flex items-center", isCompact ? "gap-2 text-sm" : "gap-4", className)}>
      {children}
    </nav>);
}


// header-morphing.tsx
/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */
export interface HeaderMorphingLink {
    label: string;
    href: string;
}
export interface HeaderMorphingProps {
    /** Brand name next to the logo. */
    brand?: string;
    /** Logo image URL. By default a small inline "B" mark. */
    logoSrc?: string;
    links?: HeaderMorphingLink[];
    ctaLabel?: string;
    ctaHref?: string;
    /** Scroll distance in px over which the header becomes compact. */
    compactThreshold?: number;
    /** Use "div" when the header lives inside a scroll container demo. */
    as?: "header" | "div";
    className?: string;
    /** Render links with your router's link component. */
    renderLink?: (props: {
        href: string;
        className?: string;
        children: React.ReactNode;
    }) => React.ReactNode;
}
const DEFAULT_LOGO = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="10" fill="#8b5cf6" fill-opacity=".2"/><text x="24" y="32" text-anchor="middle" font-family="system-ui,sans-serif" font-size="22" font-weight="700" fill="#8b5cf6">B</text></svg>')}`;
const DEFAULT_LINKS: HeaderMorphingLink[] = [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "About", href: "#about" },
];
const defaultRenderLink: NonNullable<HeaderMorphingProps["renderLink"]> = ({ children, ...props }) => <a {...props}>{children}</a>;
/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */
/**
 * Sticky header that shrinks while the page scrolls: padding, logo height and
 * nav spacing follow the scroll position. Pure CSS (scroll-driven animations),
 * no JavaScript. Without browser support the header stays full size.
 */
export function HeaderMorphing({ brand = "Brand", logoSrc = DEFAULT_LOGO, links = DEFAULT_LINKS, ctaLabel = "Get started", ctaHref = "#get-started", compactThreshold = 80, as, className, renderLink = defaultRenderLink, }: HeaderMorphingProps) {
    return (<MorphingHeader as={as} compactThreshold={compactThreshold} className={className}>
      <div className="flex items-center justify-between gap-4">
        {renderLink({
            href: "/",
            className: "flex cursor-pointer items-center gap-3",
            children: (<>
              <MorphingLogo src={logoSrc} alt="" fullSize={48} compactSize={32}/>
              <span className="font-semibold">{brand}</span>
            </>),
        })}

        <div className="flex items-center gap-4">
          <MorphingNav className="hidden whitespace-nowrap sm:flex">
            {links.map((link) => (<span key={link.href + link.label}>
                {renderLink({
                href: link.href,
                className: "cursor-pointer text-muted-foreground transition-colors hover:text-foreground",
                children: link.label,
            })}
              </span>))}
          </MorphingNav>
          <Button size="sm" asChild className="cursor-pointer">
            <a href={ctaHref}>{ctaLabel}</a>
          </Button>
        </div>
      </div>
    </MorphingHeader>);
}

