import { type HTMLMotionProps, motion } from "motion/react";

import { cn } from "@/lib/utils";

type BouncingTextProps = {
    repeat?: boolean | number;
    children: string;
} & Omit<HTMLMotionProps<"p">, "children">;

export const BouncingText = ({ repeat = true, children, className, ...props }: BouncingTextProps) => {
    const repeatCount = repeat === true ? Infinity : repeat === false ? 0 : repeat;
    const text = typeof children === "string" ? children : String(children || "");
    const words = text.split(" ");
    let charIndex = 0;

    return (
        <motion.p className={cn("overflow-hidden", className)} {...props}>
            {words.map((word, wordIdx) => (
                <span key={wordIdx} style={{ display: "inline-block", whiteSpace: "nowrap" }}>
                    {word.split("").map((char, charIdx) => {
                        const currentIndex = charIndex++;
                        return (
                            <motion.span
                                key={charIdx}
                                style={{ display: "inline-block" }}
                                initial={{ y: -200, rotate: 0 }}
                                animate={{
                                    y: [-200, 0, 0, 0, -200],
                                    rotate: [0, -10, 0, 0, 0],
                                }}
                                transition={{
                                    duration: 3,
                                    times: [0, 2 / 6, 3 / 6, 4 / 6, 1],
                                    ease: ["backOut", "backOut", "linear", "backIn"],
                                    repeat: repeatCount,
                                    repeatType: "loop",
                                    delay: currentIndex / 8,
                                }}>
                                {char}
                            </motion.span>
                        );
                    })}
                    {wordIdx < words.length - 1 && <span style={{ display: "inline-block" }}>&nbsp;</span>}
                </span>
            ))}
        </motion.p>
    );
};
