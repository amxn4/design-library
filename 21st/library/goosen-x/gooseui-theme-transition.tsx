"use client";

import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import * as React from "react";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { useTheme } from "next-themes";
import { useCallback } from "react";

// registry/gooseui/lib/theme-view-transition.ts
type ThemeTransitionVariant = "fade" | "scale" | "slide" | "circle" | "wipe" | "blur" | "diamond";
type ThemeTransitionOptions = {
    variant?: ThemeTransitionVariant;
    /** Transition duration in ms. */
    duration?: number;
    /** CSS easing function. */
    easing?: string;
};
/** Viewport point the circle and diamond grow from. */
type ThemeTransitionOrigin = {
    x: number;
    y: number;
};
const STYLE_ATTR = "data-gooseui-theme-transition";
function buildCss(variant: ThemeTransitionVariant, duration: number, easing: string, origin: ThemeTransitionOrigin) {
    const timing = `${duration}ms ${easing} both`;
    const base = `::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal;}`;
    switch (variant) {
        case "fade":
            return `::view-transition-old(root),::view-transition-new(root){animation-duration:${duration}ms;animation-timing-function:${easing};}`;
        case "scale":
            return `${base}
@keyframes gooseui-tt-scale{from{opacity:0;transform:scale(1.06)}to{opacity:1;transform:scale(1)}}
::view-transition-new(root){animation:gooseui-tt-scale ${timing};}`;
        case "slide":
            return `${base}
@keyframes gooseui-tt-slide{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
::view-transition-new(root){animation:gooseui-tt-slide ${timing};}`;
        case "wipe":
            return `${base}
@keyframes gooseui-tt-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
::view-transition-new(root){animation:gooseui-tt-wipe ${timing};}`;
        case "blur":
            return `${base}
@keyframes gooseui-tt-blur{from{opacity:1;filter:blur(0)}to{opacity:0;filter:blur(24px)}}
::view-transition-old(root){z-index:1;animation:gooseui-tt-blur ${timing};}
::view-transition-new(root){z-index:0;}`;
        case "circle": {
            const { x, y } = origin;
            const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
            return `${base}
@keyframes gooseui-tt-circle{from{clip-path:circle(0px at ${x}px ${y}px)}to{clip-path:circle(${Math.ceil(r)}px at ${x}px ${y}px)}}
::view-transition-new(root){animation:gooseui-tt-circle ${timing};}`;
        }
        case "diamond": {
            const { x, y } = origin;
            // The diamond must reach the farthest corner: |dx| + |dy| <= r
            const r = Math.ceil(Math.max(x, window.innerWidth - x) +
                Math.max(y, window.innerHeight - y));
            return `${base}
@keyframes gooseui-tt-diamond{from{clip-path:polygon(${x}px ${y}px,${x}px ${y}px,${x}px ${y}px,${x}px ${y}px)}to{clip-path:polygon(${x}px ${y - r}px,${x + r}px ${y}px,${x}px ${y + r}px,${x - r}px ${y}px)}}
::view-transition-new(root){animation:gooseui-tt-diamond ${timing};}`;
        }
    }
}
function canAnimate() {
    return (typeof document !== "undefined" &&
        typeof document.startViewTransition === "function" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}
/**
 * Runs `apply` (the function that actually changes the theme) inside a View
 * Transition. Without the API, or with `prefers-reduced-motion: reduce`, it
 * just calls `apply` right away.
 */
function startThemeTransition(apply: () => void, { variant = "circle", duration = 500, easing = "ease-in-out", origin, }: ThemeTransitionOptions & {
    origin?: ThemeTransitionOrigin;
} = {}) {
    if (!canAnimate()) {
        apply();
        return;
    }
    const point = origin ?? {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
    };
    const style = document.createElement("style");
    style.setAttribute(STYLE_ATTR, "");
    style.textContent = buildCss(variant, duration, easing, point);
    document.head.appendChild(style);
    const transition = document.startViewTransition(() => {
        // Commit the theme change synchronously so the new snapshot sees it
        flushSync(apply);
    });
    // A skipped transition rejects these promises; the theme is applied anyway
    transition.ready.catch(() => { });
    transition.finished.finally(() => style.remove()).catch(() => { });
}
/** Click point, or the element center for keyboard activation. */
function getTransitionOrigin(event: MouseEvent<HTMLElement>): ThemeTransitionOrigin {
    if (event.detail > 0)
        return { x: event.clientX, y: event.clientY };
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}


// lib/utils.ts
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}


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


// registry/gooseui/ui/theme-toggle.tsx
const iconProps = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
} as const;
interface IconState {
    className?: string;
    animate: boolean;
    visible: boolean;
    pending: boolean;
    rotate: string;
}
function Sun({ className, animate, visible, pending, rotate }: IconState) {
    return (<svg className={cn("gooseui-theme-toggle-icon", className)} data-icon="sun" data-animate={animate} data-visible={visible} data-pending={pending || undefined} style={{ "--gooseui-tt-rotate": rotate } as React.CSSProperties} {...iconProps}>
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
    </svg>);
}
function Moon({ className, animate, visible, pending, rotate }: IconState) {
    return (<svg className={cn("gooseui-theme-toggle-icon", className)} data-icon="moon" data-animate={animate} data-visible={visible} data-pending={pending || undefined} style={{ "--gooseui-tt-rotate": rotate } as React.CSSProperties} {...iconProps}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
    </svg>);
}
// Keyframes вместо transition: next-themes (disableTransitionOnChange)
// вставляет `* { transition: none !important }`, animation он не глушит.
// Анимируем свойства rotate/scale (Tailwind v4), чтобы конечный кадр
// совпадал со статичными классами.
const styles = `
@keyframes gooseui-theme-toggle-in {
  from { rotate: var(--gooseui-tt-rotate); scale: 0; opacity: 0; }
  to { rotate: 0deg; scale: 1; opacity: 1; }
}
@keyframes gooseui-theme-toggle-out {
  from { rotate: 0deg; scale: 1; opacity: 1; }
  to { rotate: var(--gooseui-tt-rotate); scale: 0; opacity: 0; }
}
.gooseui-theme-toggle-icon[data-animate="true"][data-visible="true"] {
  animation: gooseui-theme-toggle-in 300ms ease both;
}
.gooseui-theme-toggle-icon[data-animate="true"][data-visible="false"] {
  animation: gooseui-theme-toggle-out 300ms ease both;
}
/* theme не передан (до монтирования): иконка следует классу .dark на предке */
.gooseui-theme-toggle-icon[data-pending][data-icon="moon"] { display: none; }
.dark .gooseui-theme-toggle-icon[data-pending][data-icon="moon"] { display: block; }
.dark .gooseui-theme-toggle-icon[data-pending][data-icon="sun"] { display: none; }
@media (prefers-reduced-motion: reduce) {
  .gooseui-theme-toggle-icon { animation: none !important; }
}
`;
type Theme = "light" | "dark";
type ThemeToggleTransition = "none" | ThemeTransitionVariant;
interface ThemeToggleProps extends Omit<React.ComponentProps<typeof Button>, "onChange" | "size"> {
    /** Можно не передавать до монтирования: иконка берётся из класса .dark. */
    theme?: Theme;
    onThemeChange: (theme: Theme) => void;
    size?: number;
    /**
     * Как сменяется тема. "none" переключает мгновенно; остальные значения
     * идут через View Transitions API, а без него (или при
     * prefers-reduced-motion) тема меняется сразу.
     */
    transition?: ThemeToggleTransition;
    /** Длительность перехода в мс (если transition не "none"). */
    duration?: number;
    /** CSS-функция плавности перехода (если transition не "none"). */
    easing?: string;
}
function ThemeToggle({ theme, onThemeChange, size = 24, transition = "none", duration, easing, className, onClick, ...props }: ThemeToggleProps) {
    const pending = theme === undefined;
    const dark = theme === "dark";
    // Анимация только после клика пользователя: первый рендер и
    // переход undefined -> реальная тема остаются статичными.
    const [animate, setAnimate] = React.useState(false);
    return (<Button type="button" variant="ghost" size="icon" className={cn("cursor-pointer text-muted-foreground", className)} aria-label={pending ? "Toggle theme"
            : dark ? "Switch to light mode"
                : "Switch to dark mode"} onClick={(event) => {
            onClick?.(event);
            if (event.defaultPrevented)
                return;
            setAnimate(true);
            const isDark = pending ? document.documentElement.classList.contains("dark")
                : dark;
            const next: Theme = isDark ? "light" : "dark";
            if (transition === "none") {
                onThemeChange(next);
                return;
            }
            startThemeTransition(() => onThemeChange(next), {
                variant: transition,
                duration,
                easing,
                origin: getTransitionOrigin(event),
            });
        }} {...props}>
      <style href="gooseui-theme-toggle" precedence="default">
        {styles}
      </style>
      <span className="relative block shrink-0" style={{ width: size, height: size }} aria-hidden="true">
        <Sun animate={animate} visible={!dark} pending={pending} rotate="90deg" className={cn("absolute inset-0 size-full", !pending &&
            (dark ? "rotate-90 scale-0 opacity-0"
                : "rotate-0 scale-100 opacity-100"))}/>
        <Moon animate={animate} visible={dark} pending={pending} rotate="-90deg" className={cn("absolute inset-0 size-full", !pending &&
            (dark ? "rotate-0 scale-100 opacity-100"
                : "-rotate-90 scale-0 opacity-0"))}/>
      </span>
    </Button>);
}


// theme-transition.tsx
export { getTransitionOrigin as getTransitionOrigin, startThemeTransition as startThemeTransition, type ThemeTransitionOptions as ThemeTransitionOptions, type ThemeTransitionOrigin as ThemeTransitionOrigin, type ThemeTransitionVariant as ThemeTransitionVariant };
/** `useTheme` from next-themes with a View Transition around every theme change. */
export function useThemeTransition({ variant = "circle", duration = 500, easing = "ease-in-out", }: ThemeTransitionOptions = {}) {
    const themeState = useTheme();
    const { setTheme: applyTheme, resolvedTheme } = themeState;
    const setTheme = useCallback((theme: string, origin?: ThemeTransitionOrigin) => {
        startThemeTransition(() => applyTheme(theme), {
            variant,
            duration,
            easing,
            origin,
        });
    }, [applyTheme, variant, duration, easing]);
    const toggleTheme = useCallback((origin?: ThemeTransitionOrigin) => {
        setTheme(resolvedTheme === "dark" ? "light" : "dark", origin);
    }, [resolvedTheme, setTheme]);
    return { ...themeState, setTheme, toggleTheme };
}
export type ThemeTransitionToggleProps = Omit<ThemeToggleProps, "theme" | "onThemeChange" | "transition" | "children" | "variant"> & ThemeTransitionOptions & {
    labels?: {
        toLight?: string;
        toDark?: string;
    };
};
/**
 * @deprecated Use `<ThemeToggle transition="circle" />` from
 * `@gooseui/theme-toggle` with next-themes instead. This wrapper is kept for
 * backward compatibility and only wires ThemeToggle to next-themes.
 */
export function ThemeTransitionToggle({ variant = "circle", duration, easing, labels, ...props }: ThemeTransitionToggleProps) {
    const { resolvedTheme, setTheme } = useTheme();
    const theme = resolvedTheme === undefined
        ? undefined : resolvedTheme === "dark"
        ? "dark"
        : "light";
    const label = labels ? theme === "dark"
        ? (labels.toLight ?? "Switch to light theme")
        : (labels.toDark ?? "Switch to dark theme")
        : undefined;
    return (<ThemeToggle theme={theme} onThemeChange={setTheme} transition={variant} duration={duration} easing={easing} {...(label ? { "aria-label": label, title: label } : {})} {...props}/>);
}

