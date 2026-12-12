import { type ComponentProps, useEffect, useRef } from "react";

import { animate, stagger } from "motion/react";

import { cn } from "@/lib/utils";

type LayeredStackProps = ComponentProps<"div"> & {};

export const LayeredStack = ({ children, className, ...props }: LayeredStackProps) => {
    const containerRef = useRef<HTMLDivElement>(null);

    const stackCards = () => {
        const container = containerRef.current;
        if (!container) return;

        const cards = Array.from(container.children) as HTMLElement[];

        cards.forEach((card, i) => {
            const left = card.offsetLeft;
            const top = card.offsetTop;
            const width = card.offsetWidth;
            const height = card.offsetHeight;

            const offsetX = container.clientWidth / 2 - width / 2 - left;
            const offsetY = container.clientHeight / 2 - height / 2 - top;

            animate(
                card,
                {
                    x: offsetX,
                    y: offsetY,
                    rotate: Math.random() * 30 - 15,
                    zIndex: 100 - i,
                },
                {
                    duration: 0.5,
                    ease: "easeOut",
                },
            );
        });
    };

    const resetCards = () => {
        const container = containerRef.current;
        if (!container) return;

        const cards = Array.from(container.children) as HTMLElement[];

        animate(
            cards,
            {
                x: 0,
                y: 0,
                zIndex: 1,
                rotate: 0,
            },
            {
                duration: 0.6,
                ease: "easeOut",
                delay: stagger(0.05),
            },
        );
    };

    useEffect(() => {
        stackCards();
    }, []);

    return (
        <div
            ref={containerRef}
            onMouseEnter={resetCards}
            onMouseLeave={stackCards}
            className={cn("relative", className)}
            {...props}>
            {children}
        </div>
    );
};
