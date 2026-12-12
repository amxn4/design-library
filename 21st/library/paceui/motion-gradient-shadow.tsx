import { type ReactNode } from "react";

import { motion } from "motion/react";

type GradientShadowProps = {
    colors?: string[];
    children: ReactNode;
};

export const GradientShadow = ({
    colors = ["#3b82f6", "#8b5cf6", "#ec4899", "#f97316"],
    children,
}: GradientShadowProps) => {
    // Ensure the gradient is applied correctly
    const gradient = `linear-gradient(90deg, ${colors.join(", ")}, ${colors[0]})`;

    return (
        <div className="group relative inline-block">
            <motion.div
                className="absolute -inset-1 z-0 rounded-md opacity-0 blur-lg transition duration-500 group-hover:opacity-100"
                initial={{ backgroundPosition: "0% 0%" }}
                animate={{ backgroundPosition: "200% 0%" }}
                transition={{
                    backgroundPosition: {
                        duration: 6,
                        ease: "linear",
                        repeat: Infinity,
                    },
                }}
                style={{
                    backgroundImage: gradient,
                    backgroundSize: "200% 100%", // Adjusted for smooth looping
                }}
            />
            <div className="relative z-10">{children}</div>
        </div>
    );
};
