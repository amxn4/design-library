import { type HTMLMotionProps, type Target, type TargetAndTransition, motion } from "motion/react";

type EffectType = "fadeIn" | "slideInRight" | "zoomIn" | "blurIn";

export type RevealOnScrollProps = Omit<HTMLMotionProps<"div">, "initial" | "whileInView" | "viewport"> & {
    effect?: EffectType;
    scrollTriggerVars?: HTMLMotionProps<"div">["viewport"];
    fromVars?: Target;
    toVars?: TargetAndTransition;
};

export const RevealOnScroll = ({
    effect = "fadeIn",
    scrollTriggerVars,
    fromVars,
    toVars,
    ...props
}: RevealOnScrollProps) => {
    const presets: Record<EffectType, { initial: Target; whileInView: TargetAndTransition }> = {
        fadeIn: {
            initial: { opacity: 0, y: 50 },
            whileInView: { opacity: 1, y: 0 },
        },
        slideInRight: {
            initial: { x: 100, opacity: 0 },
            whileInView: { x: 0, opacity: 1 },
        },
        zoomIn: {
            initial: { scale: 0.8, opacity: 0 },
            whileInView: { scale: 1, opacity: 1 },
        },
        blurIn: {
            initial: { y: 30, opacity: 0, filter: "blur(10px)" },
            whileInView: { y: 0, opacity: 1, filter: "blur(0px)" },
        },
    };

    const preset = presets[effect] || presets.fadeIn;
    const mergedInitial = { ...preset.initial, ...fromVars };
    const mergedWhileInView = { ...preset.whileInView, ...toVars };

    return (
        <motion.div
            initial={mergedInitial}
            whileInView={mergedWhileInView}
            viewport={{ margin: "0px 0px -20% 0px", once: false, ...scrollTriggerVars }}
            transition={{ duration: 1, ...toVars?.transition }}
            {...props}
        />
    );
};
