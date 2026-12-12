import { useEffect, useRef, useState } from "react";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import { DotLoader } from "@/components/paceui/dot-display/dot-loader";

export type DotFlowProps = {
    items: {
        title: string;
        frames: number[][];
        duration?: number;
        repeatCount?: number;
    }[];
    isPlaying?: boolean;
};

export const DotFlow = ({ items, isPlaying = true }: DotFlowProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLDivElement>(null);
    const [index, setIndex] = useState(0);
    const isTransitioning = useRef(false);

    const safeIndex = items.length > 0 ? index % items.length : 0;
    const currentItem = items[safeIndex];

    const { contextSafe } = useGSAP();

    useEffect(() => {
        if (!containerRef.current || !textRef.current) return;

        const newWidth = textRef.current.offsetWidth + 1;

        gsap.to(containerRef.current, {
            width: newWidth,
            duration: 0.3,
            ease: "power2.out",
        });
    }, [safeIndex, items]);

    useEffect(() => {
        setIndex(0);
        isTransitioning.current = false;
        if (containerRef.current) {
            gsap.killTweensOf(containerRef.current);
            gsap.set(containerRef.current, { y: 0, opacity: 1, filter: "blur(0px)" });
        }
    }, [items]);

    const next = contextSafe(() => {
        const el = containerRef.current;
        if (!el || isTransitioning.current || items.length === 0) return;

        isTransitioning.current = true;

        gsap.to(el, {
            y: 12,
            opacity: 0,
            filter: "blur(4px)",
            duration: 0.25,
            ease: "power2.in",
            onComplete: () => {
                setIndex((prev) => (prev + 1) % items.length);
                gsap.fromTo(
                    el,
                    { y: -12, opacity: 0, filter: "blur(4px)" },
                    {
                        y: 0,
                        opacity: 1,
                        filter: "blur(0px)",
                        duration: 0.35,
                        ease: "power2.out",
                        onComplete: () => {
                            isTransitioning.current = false;
                        },
                    },
                );
            },
        });
    });

    return (
        <div className="bg-card/40 flex items-center gap-5 rounded-md border px-4 py-3">
            <DotLoader
                key={safeIndex}
                frames={currentItem?.frames ?? []}
                onComplete={next}
                className="shrink-0 gap-0.5"
                isPlaying={isPlaying}
                repeatCount={currentItem?.repeatCount ?? 1}
                duration={currentItem?.duration ?? 150}
                dotClassName="bg-foreground/15 [&.active]:bg-foreground size-1.5 rounded-full"
            />
            <div ref={containerRef} className="relative overflow-hidden">
                <div ref={textRef} className="inline-block font-medium whitespace-nowrap max-sm:text-sm">
                    {currentItem?.title ?? ""}
                </div>
            </div>
        </div>
    );
};
