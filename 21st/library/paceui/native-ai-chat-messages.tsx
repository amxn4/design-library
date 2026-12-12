import { type ReactNode, useEffect, useRef, useState } from "react";

import { ArrowDown, BotIcon, UserIcon } from "lucide-react";

import type { Message } from "@/hooks/native-ai/use-native-ai/types.ts";
import { cn } from "@/lib/utils.ts";

import { Button } from "@/components/ui/button.tsx";
import { type ResponseEffectType, ResponseRenderer } from "@/components/paceui/native-ai/response-renderer";
import { Spinner } from "@/components/ui/spinner.tsx";

export interface ChatMessagesProps {
    messages: Message[];
    isLoading?: boolean;
    isSupported?: boolean;
    emptyState?: ReactNode;
    className?: string;
    effect?: ResponseEffectType;
}

export const ChatMessages = ({ messages, isSupported = false, emptyState, className, effect }: ChatMessagesProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    const [isAtBottom, setIsAtBottom] = useState(true);
    const isAtBottomRef = useRef(true);
    const prevMessagesLengthRef = useRef(0);

    const chatMessages = messages.filter((m) => m.role !== "system");

    const checkIfAtBottom = () => {
        const container = containerRef.current;
        if (!container) return true;

        return container.scrollHeight - container.scrollTop - container.clientHeight <= 80;
    };

    const scrollToBottom = (smooth = true) => {
        const container = containerRef.current;
        if (!container) return;
        container.scrollTo({
            top: container.scrollHeight,
            behavior: smooth ? "smooth" : "auto",
        });
        setIsAtBottom(true);
        isAtBottomRef.current = true;
    };

    const handleScroll = () => {
        const atBottom = checkIfAtBottom();
        setIsAtBottom(atBottom);
        isAtBottomRef.current = atBottom;
    };

    useEffect(() => {
        const currentLength = chatMessages.length;
        const isNewMessageAdded = currentLength > prevMessagesLengthRef.current;
        prevMessagesLengthRef.current = currentLength;

        const isLastUser = chatMessages[chatMessages.length - 1]?.role === "user";

        if (isNewMessageAdded && isLastUser) {
            scrollToBottom(true);
        }
    }, [chatMessages]);

    useEffect(() => {
        const container = containerRef.current;
        const content = contentRef.current;
        if (!container || !content) return;

        const handleResize = () => {
            if (isAtBottomRef.current) {
                container.scrollTo({
                    top: container.scrollHeight,
                    behavior: "auto",
                });
            }
        };

        const observer = new ResizeObserver(handleResize);
        observer.observe(content);

        return () => observer.disconnect();
    }, []);

    return (
        <div className="relative flex min-h-0 flex-col overflow-hidden">
            <div ref={containerRef} onScroll={handleScroll} className={className}>
                {chatMessages.length === 0 && isSupported && emptyState}
                <div ref={contentRef} className="space-y-4 p-4">
                    {chatMessages.map((message, index) => {
                        const isUser = message.role === "user";
                        return (
                            <div key={index} className={cn("flex gap-3", isUser ? "justify-end" : "justify-start")}>
                                {!isUser && (
                                    <div className="bg-card flex size-8 shrink-0 items-center justify-center rounded-md border">
                                        <BotIcon className="size-4.5" />
                                    </div>
                                )}

                                <div
                                    className={cn(
                                        "max-w-[80%] rounded-md border px-4 py-2.5 text-sm",
                                        isUser ? "bg-muted rounded-br-none" : "bg-card rounded-bl-none",
                                    )}>
                                    {message.content ? (
                                        <ResponseRenderer effect={effect} content={message.content} />
                                    ) : (
                                        <div className="text-muted-foreground flex items-center gap-2 py-0.5">
                                            <Spinner className="text-primary size-4" />
                                            <span className="text-xs">Thinking...</span>
                                        </div>
                                    )}
                                </div>

                                {isUser && (
                                    <div className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-md border">
                                        <UserIcon className="size-4" />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            <Button
                size="sm"
                variant="outline"
                onClick={() => scrollToBottom(true)}
                aria-label="Scroll to bottom"
                className={cn(
                    "absolute -bottom-5 left-1/2 z-0 -translate-x-1/2 opacity-0 transition-all duration-300",
                    !isAtBottom && chatMessages.length > 0 && "bottom-3 z-10 opacity-100",
                )}>
                <ArrowDown className="size-3.5" />
                <span>Scroll to bottom</span>
            </Button>
        </div>
    );
};
