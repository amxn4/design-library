import { type ComponentProps, type ReactNode, useState } from "react";

import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

type ProfilePeekProps = Omit<ComponentProps<"div">, "content"> & {
    trigger?: ReactNode;
    content?: ReactNode;
};

export const ProfilePeek = ({ trigger, content, className, ...props }: ProfilePeekProps) => {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <div
            {...props}
            className={cn("relative z-0 inline-flex perspective-[1000px] outline-none", className)}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocus={() => setIsHovered(true)}
            onBlur={() => setIsHovered(false)}
            onClick={() => setIsHovered((prev) => !prev)}
            tabIndex={0}>
            <AnimatePresence>
                {isHovered && (
                    <motion.div
                        initial={{
                            opacity: 0,
                            scale: 0.9,
                            y: -40,
                            rotateX: -25,
                            rotateY: 25,
                        }}
                        animate={{
                            opacity: 1,
                            scale: 1,
                            y: 0,
                            rotateX: 0,
                            rotateY: 0,
                        }}
                        exit={{
                            opacity: 0,
                            scale: 0.9,
                            y: -40,
                            rotateX: -25,
                            rotateY: 25,
                            transition: { duration: 0.3 },
                        }}
                        transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 28,
                            mass: 0.8,
                        }}
                        className="absolute -top-4 -left-4 z-10 origin-[top_left] transform-3d">
                        <motion.div
                            initial={{ y: -10, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.15, duration: 0.3 }}>
                            {content}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div
                animate={{ scale: isHovered ? 1.05 : 1 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="relative z-10">
                {trigger}
            </motion.div>
        </div>
    );
};
