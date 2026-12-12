import { type HTMLMotionProps, type Variants, motion } from "motion/react";

import { cn } from "@/lib/utils";

type SquashTextProps = {
    repeat?: boolean | number;
} & HTMLMotionProps<"div">;

const childVariants: Variants = {
    initial: { opacity: 0, y: -100, scaleX: 1, scaleY: 1, rotate: 0 },
    animate: ({ i, repeat, charsLen }: { i: number; repeat: boolean | number; charsLen: number }) => {
        const progress = i / (charsLen - 1 || 1);
        const staggerDelay = (1 - Math.cos((progress * Math.PI) / 2)) * 0.1;
        const customRot = 15 - ((i * 13) % 30);

        return {
            opacity: [0, 0.5, 0.625, 0.75, 1, 1, 1, 1, 1, 1, 1, 1],
            y: [-100, 0, 0, 0, -40, 0, 0, 0, -15, 0, 0, 0],
            scaleX: [1, 1, 1.5, 1, 1, 1, 1.25, 1, 1, 1, 1.1, 1],
            scaleY: [1, 1, 0.8, 1, 1, 1, 0.9, 1, 1, 1, 0.95, 1],
            rotate: [0, 0, customRot, 0, 0, 0, customRot * 0.5, 0, 0, 0, customRot * 0.25, 0],
            transition: {
                duration: 1.5,
                delay: staggerDelay,
                times: [0, 0.2, 0.25, 0.3, 0.5, 0.7, 0.725, 0.75, 0.85, 0.95, 0.975, 1],
                ease: [
                    "easeIn",
                    "easeOut",
                    "easeIn",
                    "easeOut",
                    "easeIn",
                    "easeOut",
                    "easeIn",
                    "easeOut",
                    "easeIn",
                    "easeOut",
                    "easeIn",
                ],
                repeat: repeat === true ? Infinity : repeat === false ? 0 : repeat,
                repeatDelay: 0,
            },
        };
    },
};

export const SquashText = ({ repeat = true, children, className, ...props }: SquashTextProps) => {
    const text = String(children);
    const chars = text.split("");

    return (
        <motion.div className={cn("overflow-hidden", className)} initial="initial" animate="animate" {...props}>
            {chars.map((char, i) => (
                <motion.span
                    key={i}
                    custom={{ i, repeat, charsLen: chars.length }}
                    variants={childVariants}
                    style={{
                        display: "inline-block",
                        whiteSpace: char === " " ? "pre" : "normal",
                        transformOrigin: "50% 100%",
                    }}>
                    {char}
                </motion.span>
            ))}
        </motion.div>
    );
};
