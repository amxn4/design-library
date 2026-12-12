import React, { Children, type ReactNode, cloneElement, isValidElement, useMemo } from "react";

import { motion } from "motion/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export type ResponseEffectType =
    "none" | "fade-in" | "fade-in-up" | "fade-in-down" | "blur-in" | "blur-in-up" | "shimmer" | "glow";

export interface ResponseRendererProps {
    content: string;
    effect?: ResponseEffectType;
    className?: string;
}

type MDComponentProps = React.HTMLAttributes<HTMLElement> & { children?: ReactNode };

const EFFECT_CONFIGS: Record<string, any> = {
    "fade-in": { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.25 } },
    "fade-in-up": {
        initial: { opacity: 0, y: 4 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.2, ease: "easeOut" },
    },
    "fade-in-down": {
        initial: { opacity: 0, y: -4 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.2, ease: "easeOut" },
    },
    "blur-in": {
        initial: { opacity: 0, filter: "blur(3px)", y: 2 },
        animate: { opacity: 1, filter: "blur(0px)", y: 0 },
        transition: { duration: 0.25, ease: "easeOut" },
    },
    "blur-in-up": {
        initial: { opacity: 0, filter: "blur(3.5px)", y: 6 },
        animate: { opacity: 1, filter: "blur(0px)", y: 0 },
        transition: { duration: 0.25, ease: "easeOut" },
    },
    shimmer: {
        initial: { opacity: 0, filter: "brightness(1.8)" },
        animate: { opacity: 1, filter: "brightness(1)" },
        transition: { duration: 0.3, ease: "easeOut" },
    },
    glow: {
        initial: { opacity: 0, filter: "drop-shadow(0px 0px 4px rgba(124, 58, 237, 0.6))" },
        animate: { opacity: 1, filter: "drop-shadow(0px 0px 0px transparent)" },
        transition: { duration: 0.3, ease: "easeOut" },
    },
};

const AnimatedText = ({ children, effect = "none" }: { children: ReactNode; effect: ResponseEffectType }) => {
    if (effect === "none" || !children) return <>{children}</>;

    const animationConfig = EFFECT_CONFIGS[effect] || EFFECT_CONFIGS["fade-in"];

    const processNode = (node: ReactNode, index: number): ReactNode => {
        if (typeof node === "string") {
            return (
                <span key={`wrap-${index}`} className="inline">
                    {(node.match(/(\s+|\S+)/g) || []).map((part, partIndex) =>
                        /^\s+$/.test(part) ? (
                            <span key={`${index}-${partIndex}`}>{part}</span>
                        ) : (
                            <motion.span
                                key={`${index}-${partIndex}`}
                                className="inline-block origin-center whitespace-pre"
                                {...animationConfig}>
                                {part}
                            </motion.span>
                        ),
                    )}
                </span>
            );
        }

        if (isValidElement(node)) {
            const element = node as React.ReactElement<{ children?: ReactNode }>;

            if (element.type === "code" || element.type === "pre") return element;

            if (element.props && element.props.children) {
                return cloneElement(element, {
                    key: element.key || `elem-${index}`,
                    children: Children.map(element.props.children, processNode),
                });
            }
        }
        return node;
    };

    return <>{Children.map(children, processNode)}</>;
};

export const ResponseRenderer = ({ content, effect = "none", className }: ResponseRendererProps) => {
    const formattedContent = useMemo(() => formatStreamingMarkdown(content), [content]);

    const components = useMemo(() => {
        const withAnimation =
            (Tag: React.ElementType, defaultClassName: string) =>
            ({ children, ...props }: MDComponentProps) => (
                <Tag className={defaultClassName} {...props}>
                    <AnimatedText effect={effect}>{children}</AnimatedText>
                </Tag>
            );

        return {
            h1: withAnimation("h1", "mb-3 text-2xl font-medium"),
            h2: withAnimation("h2", "mb-2 text-xl font-medium"),
            h3: withAnimation("h3", "mb-1 text-lg font-medium"),
            ul: (props: MDComponentProps) => <ul className="mb-4 list-disc space-y-1 pl-6" {...props} />,
            li: withAnimation("li", "pl-1"),
            strong: withAnimation("span", "font-medium"),
            p: withAnimation("p", "mb-2 last:mb-0"),
            a: withAnimation("a", "text-primary underline underline-offset-4 transition-opacity hover:opacity-80"),
            table: (props: MDComponentProps) => (
                <div className="my-4 w-full overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm" {...props} />
                </div>
            ),
            thead: (props: MDComponentProps) => <thead className="bg-muted/50 border-b" {...props} />,
            tbody: (props: MDComponentProps) => <tbody className="[&_tr:last-child]:border-0" {...props} />,
            tr: (props: MDComponentProps) => <tr className="hover:bg-muted/50 border-b transition-colors" {...props} />,
            th: withAnimation("th", "text-muted-foreground h-10 px-4 text-left align-middle font-medium"),
            td: withAnimation("td", "p-4 align-middle"),
        };
    }, [effect]);

    return (
        <div className={className}>
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components as any}>
                {formattedContent}
            </ReactMarkdown>
        </div>
    );
};

export function formatStreamingMarkdown(input: string): string {
    if (!input) return "";
    const trailingSpaces = input.match(/\s+$/)?.[0] || "";
    let str = trailingSpaces ? input.slice(0, -trailingSpaces.length) : input;
    if (!str) return input;

    str = str
        .replace(/(?:^|\s)(?:[*_~]+|`+|\[|!\[)$/, (match) => match.match(/^\s+/)?.[0] || "")
        .replace(/(?:^|\n)(#{1,6})$/, "");
    if (!str) return trailingSpaces;

    let fence = "";
    for (const line of str.split("\n")) {
        const trimmedLine = line.trimStart();
        if (trimmedLine.startsWith("```") || trimmedLine.startsWith("~~~")) {
            fence = fence && trimmedLine.startsWith(fence) ? "" : fence || trimmedLine.slice(0, 3);
        }
    }
    if (fence) return str + (str.endsWith("\n") ? "" : "\n") + fence + trailingSpaces;

    let inCode = "",
        i = 0;
    const stack: string[] = [];

    while (i < str.length) {
        if (str[i] === "\\" && ++i < str.length) {
            i++;
            continue;
        }

        if (str[i] === "`") {
            const start = i;
            while (i < str.length && str[i] === "`") i++;
            const ticks = str.slice(start, i);
            inCode = inCode ? (inCode === ticks ? "" : inCode) : ticks;
            continue;
        }

        if (inCode) {
            i++;
            continue;
        }

        if (str[i] === "~" && str[i + 1] === "~") {
            const prevChar = i > 0 ? str[i - 1] : " ";
            const nextChar = i + 2 < str.length ? str[i + 2] : "";
            if (stack[stack.length - 1] === "~~" && prevChar !== " ") stack.pop();
            else if (nextChar !== " ") stack.push("~~");
            i += 2;
            continue;
        }

        if (str[i] === "*" || str[i] === "_") {
            const char = str[i],
                start = i;
            while (i < str.length && str[i] === char) i++;

            const delimiter = str.slice(start, i);
            const prevChar = start > 0 ? str[start - 1] : " ";
            const nextChar = i < str.length ? str[i] : "";

            const canOpen = nextChar !== " ",
                canClose = prevChar !== " ",
                topOfStack = stack[stack.length - 1] || "";

            if (canClose && topOfStack.startsWith(char)) {
                if (topOfStack === delimiter) stack.pop();
                else if (i === str.length && delimiter.length < topOfStack.length) continue;
                else if (canOpen) stack.push(delimiter);
            } else if (canOpen) {
                stack.push(delimiter);
            }
            continue;
        }

        if (str[i] === "[") {
            if (str[i + 1] !== " ") stack.push("]");
            i++;
            continue;
        }
        if (str[i] === "]" && stack[stack.length - 1] === "]") {
            stack.pop();
            if (str[++i] === "(") {
                stack.push(")");
                i++;
            }
            continue;
        }
        if (str[i] === ")" && stack[stack.length - 1] === ")") {
            stack.pop();
            i++;
            continue;
        }

        i++;
    }

    return str + (inCode || stack.reverse().join("")) + trailingSpaces;
}
