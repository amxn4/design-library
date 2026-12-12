import { type ComponentProps, type MouseEvent, type ReactNode, useEffect } from "react";

import { stagger, useAnimate } from "motion/react";

import { cn } from "@/lib/utils";

type TextFallButtonProps = {
    effectOnHover?: boolean;
    effectOnLoad?: boolean;
} & ComponentProps<"button">;

const getText = (node: ReactNode): string => {
    if (typeof node === "string" || typeof node === "number") {
        return String(node);
    }
    if (Array.isArray(node)) {
        return node.map(getText).join("");
    }
    return "";
};

export const TextFallButton = ({
    className,
    children,
    effectOnHover = true,
    effectOnLoad = true,
    ...props
}: TextFallButtonProps) => {
    const [scope, animate] = useAnimate<HTMLButtonElement>();

    const triggerTextFallEffect = () => {
        if (!scope.current) return;

        animate(scope.current, { scale: [1, 0.95, 1], y: [0, 4, 0] }, { duration: 0.3, times: [0, 0.33, 1] });

        animate(
            ".char",
            { y: [-60, 0] },
            {
                duration: 1,
                delay: stagger(0.05),
                type: "spring",
                bounce: 0.5,
            },
        );
    };

    useEffect(() => {
        if (effectOnLoad) {
            triggerTextFallEffect();
        }
    }, [effectOnLoad]);

    const onClick = (e: MouseEvent<HTMLButtonElement>) => {
        triggerTextFallEffect();
        props.onClick?.(e);
    };

    const textString = getText(children);

    return (
        <button
            {...props}
            ref={scope}
            onMouseEnter={(e) => {
                if (effectOnHover) triggerTextFallEffect();
                props.onMouseEnter?.(e);
            }}
            onClick={onClick}
            className={cn("relative overflow-hidden", className)}>
            <span className="absolute inset-0 flex items-center justify-center">
                {textString.split("").map((char, index) => (
                    <span key={index} className="char inline-block" style={{ whiteSpace: "pre" }}>
                        {char}
                    </span>
                ))}
            </span>
            <span className="opacity-0">{children}</span>
        </button>
    );
};
