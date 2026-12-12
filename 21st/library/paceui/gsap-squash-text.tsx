import { type ComponentProps, useRef } from "react";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";

import { cn } from "@/lib/utils";

type SquashTextProps = {
    repeat?: boolean | number;
} & ComponentProps<"div">;

export const SquashText = ({ repeat = true, children, className, ...props }: SquashTextProps) => {
    const text = String(children);
    const chars = text.split("");
    const containerRef = useRef<HTMLDivElement | null>(null);

    useGSAP(
        () => {
            if (!containerRef.current) return;
            const elements = containerRef.current.querySelectorAll<HTMLSpanElement>(".squash-char");
            if (!elements.length) return;

            const charsLen = elements.length;
            const repeatCount = repeat === true ? -1 : repeat === false ? 0 : repeat;

            elements.forEach((el, i) => {
                const progress = i / (charsLen - 1 || 1);
                const staggerDelay = (1 - Math.cos((progress * Math.PI) / 2)) * 0.1;
                const customRot = 15 - ((i * 13) % 30);

                gsap.fromTo(
                    el,
                    {
                        opacity: 0,
                        y: -100,
                        scaleX: 1,
                        scaleY: 1,
                        rotate: 0,
                    },
                    {
                        keyframes: [
                            { duration: 0.3, y: 0, opacity: 0.5, scaleX: 1, scaleY: 1, rotate: 0, ease: "power1.in" },
                            { duration: 0.075, y: 0, opacity: 0.625, scaleX: 1.5, scaleY: 0.8, rotate: customRot, ease: "power1.out" },
                            { duration: 0.075, y: 0, opacity: 0.75, scaleX: 1, scaleY: 1, rotate: 0, ease: "power1.in" },
                            { duration: 0.3, y: -40, opacity: 1, scaleX: 1, scaleY: 1, rotate: 0, ease: "power1.out" },
                            { duration: 0.3, y: 0, opacity: 1, scaleX: 1, scaleY: 1, rotate: 0, ease: "power1.in" },
                            { duration: 0.0375, y: 0, opacity: 1, scaleX: 1.25, scaleY: 0.9, rotate: customRot * 0.5, ease: "power1.out" },
                            { duration: 0.0375, y: 0, opacity: 1, scaleX: 1, scaleY: 1, rotate: 0, ease: "power1.in" },
                            { duration: 0.15, y: -15, opacity: 1, scaleX: 1, scaleY: 1, rotate: 0, ease: "power1.out" },
                            { duration: 0.15, y: 0, opacity: 1, scaleX: 1, scaleY: 1, rotate: 0, ease: "power1.in" },
                            { duration: 0.0375, y: 0, opacity: 1, scaleX: 1.1, scaleY: 0.95, rotate: customRot * 0.25, ease: "power1.out" },
                            { duration: 0.0375, y: 0, opacity: 1, scaleX: 1, scaleY: 1, rotate: 0, ease: "power1.in" },
                        ],
                        delay: staggerDelay,
                        repeat: repeatCount,
                        repeatDelay: 0,
                    },
                );
            });
        },
        { scope: containerRef, dependencies: [repeat, text] },
    );

    return (
        <div ref={containerRef} className={cn("overflow-hidden", className)} {...props}>
            {chars.map((char, i) => (
                <span
                    key={i}
                    className="squash-char"
                    style={{
                        display: "inline-block",
                        whiteSpace: char === " " ? "pre" : "normal",
                        transformOrigin: "50% 100%",
                    }}>
                    {char}
                </span>
            ))}
        </div>
    );
};
