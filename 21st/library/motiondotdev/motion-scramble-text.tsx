import { type ComponentProps, useCallback, useEffect, useRef } from "react";

import { animate } from "motion/react";

type ScrambleTextProps = {
    random?: boolean;
    scrambleOnLoad?: boolean;
} & ComponentProps<"div">;

const defaultChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

export const ScrambleText = ({ scrambleOnLoad = true, random = true, ...props }: ScrambleTextProps) => {
    const wrapperRef = useRef<HTMLDivElement | null>(null);
    const originalText = useRef<string | null>(null);
    const isAnimating = useRef<boolean>(false);

    const scramble = useCallback(() => {
        const target = wrapperRef.current;
        if (!target || isAnimating.current) return;

        if (originalText.current === null) {
            originalText.current = target.innerText;
        }

        const text = originalText.current;
        const chars = random ? defaultChars : text.replace(/\s/g, "");
        const length = text.length;

        isAnimating.current = true;

        animate(0, length, {
            duration: 1,
            ease: "easeIn",
            onUpdate: (latest) => {
                const progress = Math.floor(latest);
                let scrambled = "";
                for (let i = 0; i < length; i++) {
                    if (text[i] === " ") {
                        scrambled += " ";
                    } else if (i < progress) {
                        scrambled += text[i];
                    } else {
                        scrambled += chars[Math.floor(Math.random() * chars.length)];
                    }
                }
                target.innerText = scrambled;
            },
            onComplete: () => {
                target.innerText = text;
                isAnimating.current = false;
            },
        });
    }, [random]);

    useEffect(() => {
        if (scrambleOnLoad) scramble();
        const target = wrapperRef.current;
        if (target) {
            target.addEventListener("pointerenter", scramble);
            return () => target.removeEventListener("pointerenter", scramble);
        }
    }, [scramble, scrambleOnLoad]);

    return <div {...props} ref={wrapperRef} />;
};
