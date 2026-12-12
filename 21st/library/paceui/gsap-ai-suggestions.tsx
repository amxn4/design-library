import { type ComponentProps, useRef } from "react";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

export type AISuggestionsProps = ComponentProps<typeof ScrollArea> & {
    show?: boolean;
    gradientClassName?: string;
    contentClassName?: string;
    showStartGradient?: boolean;
    showEndGradient?: boolean;
};

export const AISuggestions = ({
    className,
    children,
    show = true,
    gradientClassName,
    contentClassName,
    showStartGradient = true,
    showEndGradient = true,
    ...props
}: AISuggestionsProps) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useGSAP(
        () => {
            const el = containerRef.current;
            if (!el) return;

            if (show) {
                gsap.to(el, {
                    height: "auto",
                    opacity: 1,
                    filter: "blur(0px)",
                    duration: 0.5,
                    ease: "power2.out",
                    pointerEvents: "auto",
                });
            } else {
                gsap.to(el, {
                    height: 0,
                    opacity: 0,
                    filter: "blur(8px)",
                    duration: 0.5,
                    ease: "power2.in",
                    pointerEvents: "none",
                });
            }
        },
        { dependencies: [show] },
    );

    return (
        <ScrollArea
            ref={containerRef}
            className={cn("relative w-full overflow-x-auto whitespace-nowrap", className)}
            {...props}>
            <div
                className={cn(
                    "relative flex w-max flex-nowrap items-center gap-2 ps-6 pe-6",
                    contentClassName,
                )}>
                {children}
            </div>
            {showStartGradient && (
                <div
                    className={cn(
                        "from-background pointer-events-none absolute inset-y-0 start-0 z-10 w-5 bg-linear-to-r to-transparent",
                        gradientClassName,
                    )}
                />
            )}
            {showEndGradient && (
                <div
                    className={cn(
                        "from-background pointer-events-none absolute inset-y-0 end-0 z-10 w-5 bg-linear-to-l to-transparent",
                        gradientClassName,
                    )}
                />
            )}
            <ScrollBar className="hidden" orientation="horizontal" />
        </ScrollArea>
    );
};

export type AISuggestionProps = ComponentProps<typeof Button> & {
    suggestion?: string;
};

export const AISuggestion = ({
    suggestion,
    variant = "outline",
    size = "sm",
    children,
    className,
    ...props
}: AISuggestionProps) => {
    return (
        <Button type="button" size={size} variant={variant} className={cn("shrink-0", className)} {...props}>
            {children || suggestion}
        </Button>
    );
};
