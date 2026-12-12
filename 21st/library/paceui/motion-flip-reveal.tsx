import { type ComponentProps, createContext, useContext, useMemo } from "react";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";

type FlipRevealContextType = {
    keys: string[];
    showClass: string;
    hideClass: string;
};

const FlipRevealContext = createContext<FlipRevealContextType | null>(null);

type FlipRevealItemProps = {
    flipKey: string;
} & ComponentProps<typeof motion.div>;

export const FlipRevealItem = ({ flipKey, className = "", ...props }: FlipRevealItemProps) => {
    const context = useContext(FlipRevealContext);

    if (!context) {
        return <motion.div layout className={className} {...props} />;
    }

    const { keys, showClass } = context;
    const isShow = !!flipKey && (keys.includes("all") || keys.includes(flipKey));

    return (
        <AnimatePresence mode="popLayout">
            {isShow && (
                <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                    transition={{
                        opacity: { duration: 0.4 },
                        scale: { duration: 0.4 },
                        layout: { duration: 0.6, ease: "easeInOut" },
                    }}
                    className={`${className} ${showClass}`.trim()}
                    data-flip={flipKey}
                    style={{ originX: 0.5, originY: 0.5, ...props.style }}
                    {...props}
                />
            )}
        </AnimatePresence>
    );
};

type FlipRevealProps = {
    keys: string[];
    showClass?: string;
    hideClass?: string;
} & ComponentProps<typeof motion.div>;

export const FlipReveal = ({
    keys,
    hideClass = "",
    showClass = "",
    className = "",
    style,
    ...props
}: FlipRevealProps) => {
    // Stable context identity so parent re-renders with unchanged keys don't
    // cascade into every item (each item runs layout measurements on render).
    const value = useMemo(() => ({ keys, showClass, hideClass }), [keys, showClass, hideClass]);
    return (
        <FlipRevealContext.Provider value={value}>
            <LayoutGroup>
                <motion.div layout className={className} style={{ position: "relative", ...style }} {...props} />
            </LayoutGroup>
        </FlipRevealContext.Provider>
    );
};
