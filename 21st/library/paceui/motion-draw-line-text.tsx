import { type ComponentProps, useEffect, useRef, useState } from "react";

import { animate, stagger } from "motion/react";

type DrawTextProps = {
    afterFill?: boolean;
    color?: string;
    fontSize?: number;
    letterSpacing?: number;
    oneByOne?: boolean;
    strokeWidth?: number;
    text: string;
    wordSpacing?: number;
} & ComponentProps<"svg">;

export const DrawLineText = ({
    text,
    oneByOne = true,
    afterFill = true,
    color = "black",
    fontSize = 40,
    wordSpacing = 10,
    strokeWidth = 1,
    letterSpacing = 0,
    ...props
}: DrawTextProps) => {
    const wrapperRef = useRef<SVGSVGElement | null>(null);

    // We use React state to store the exact layout instead of mutating the DOM directly
    const [layout, setLayout] = useState<{
        width: number;
        height: number;
        chars: { x: number; length: number; char: string; isSpace: boolean }[];
    } | null>(null);

    // Phase 1: Wait for fonts, then measure the layout
    useEffect(() => {
        const svgElement = wrapperRef.current;
        if (!svgElement) return;

        let isCancelled = false;

        // document.fonts.ready guarantees custom fonts have loaded before measuring
        document.fonts.ready.then(() => {
            if (isCancelled) return;

            const children = Array.from(svgElement.querySelectorAll("text"));
            let totalWidth = 0;
            let maxHeight = fontSize * 1.2;
            const charsData: { x: number; length: number; char: string; isSpace: boolean }[] = [];

            children.forEach((el, index) => {
                const char = text[index];
                const isSpace = char === " ";
                const elementWidth = el.getComputedTextLength();
                const rectHeight = el.getBoundingClientRect().height;

                if (rectHeight > maxHeight) maxHeight = rectHeight;

                const actualWidth = isSpace ? wordSpacing : elementWidth;
                const x = totalWidth;

                // Simulates path length for text outlines
                const length = actualWidth * 8;

                totalWidth += actualWidth + (index !== children.length - 1 ? letterSpacing : 0);

                charsData.push({ x, length, char, isSpace });
            });

            // Trigger re-render with actual positioned layout
            setLayout({
                width: totalWidth,
                height: maxHeight,
                chars: charsData,
            });
        });

        return () => {
            isCancelled = true;
        };
    }, [text, fontSize, wordSpacing, letterSpacing]);

    // Phase 2: Animate only once the layout state is established
    useEffect(() => {
        if (!layout) return;

        const svgElement = wrapperRef.current;
        if (!svgElement) return;

        const textChildren = Array.from(svgElement.querySelectorAll("text")).filter((_, i) => !layout.chars[i].isSpace);

        if (textChildren.length === 0) return;

        const sequence: any[] = [
            [
                textChildren,
                { strokeDashoffset: 0 },
                { duration: 2.5, ease: "linear", delay: oneByOne ? stagger(0.8) : 0 },
            ],
        ];

        if (afterFill) {
            sequence.push([
                textChildren,
                { fillOpacity: 1 },
                {
                    duration: 0.6,
                    ease: "easeIn",
                    delay: stagger(0.2 / textChildren.length, { from: "center" }),
                },
            ]);
        }

        const animation = animate(sequence);

        return () => {
            animation.stop();
        };
    }, [layout, afterFill, oneByOne]);

    // If layout isn't calculated yet, render a hidden "measuring tape" version
    if (!layout) {
        return (
            <svg
                {...props}
                ref={wrapperRef}
                style={{
                    opacity: 0,
                    position: "absolute", // prevents layout shifts
                    pointerEvents: "none",
                    visibility: "hidden",
                }}>
                {text.split("").map((char, i) => (
                    <text key={i} y={fontSize} style={{ fontSize, strokeWidth: `${strokeWidth}px` }}>
                        {char}
                    </text>
                ))}
            </svg>
        );
    }

    // Render the final, visible component ready for animation
    return (
        <svg
            {...props}
            ref={wrapperRef}
            width={layout.width}
            height={layout.height}
            style={{
                userSelect: "none",
                overflow: "visible",
                ...props.style,
            }}>
            {layout.chars.map((charData, i) => (
                <text
                    key={i}
                    x={charData.x}
                    y={fontSize}
                    style={{
                        stroke: color,
                        fill: color,
                        fillOpacity: 0,
                        fontSize: fontSize,
                        strokeWidth: `${strokeWidth}px`,
                        strokeDasharray: `${charData.length}px`,
                        strokeDashoffset: `${charData.length}px`, // Starts fully hidden
                    }}>
                    {charData.char}
                </text>
            ))}
        </svg>
    );
};
