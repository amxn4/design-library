import type { ReactNode } from "react";

import { RotateCcw, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";

export type AIStatus = "loading" | "ready" | "lazy" | string;

export interface ContextInfo {
    used: number;
    window: number;
}

export interface ChatHeaderProps {
    title?: string;
    logo?: ReactNode;
    icon?: ReactNode;
    isSupported?: boolean;
    contextInfo?: ContextInfo | null;
    status?: AIStatus;
    loadingPercentage?: number | null;
    onReset?: () => void;
}

interface ContextProgressRingProps {
    used: number;
    window: number;
    size?: number;
    strokeWidth?: number;
}

export function ContextProgressRing({
    used,
    window: contextWindow,
    size = 18,
    strokeWidth = 2.5,
}: ContextProgressRingProps) {
    const percentage = contextWindow ? Math.min(100, Math.max(0, Math.round((used / contextWindow) * 100))) : 0;

    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
        <Popover>
            <PopoverTrigger
                openOnHover
                render={
                    <button
                        type="button"
                        aria-label="View context window usage"
                        className="relative inline-flex cursor-pointer items-center justify-center focus:outline-none">
                        <svg width={size} height={size} className="-rotate-90 transform">
                            <circle
                                cx={size / 2}
                                cy={size / 2}
                                r={radius}
                                className="stroke-muted-foreground/20"
                                strokeWidth={strokeWidth}
                                fill="transparent"
                            />
                            <circle
                                cx={size / 2}
                                cy={size / 2}
                                r={radius}
                                className="stroke-primary transition-all duration-300 ease-in-out"
                                strokeWidth={strokeWidth}
                                strokeDasharray={circumference}
                                strokeDashoffset={strokeDashoffset}
                                strokeLinecap="round"
                                fill="transparent"
                            />
                        </svg>
                    </button>
                }
            />
            <PopoverContent side="bottom" align="center" className="w-auto p-3 text-xs">
                <div className="space-y-1.5">
                    <p className="font-medium">Context Window Usage ({percentage}%)</p>
                    <p className="font-mono opacity-85">
                        {used.toLocaleString()} / {contextWindow.toLocaleString()} tokens
                    </p>
                </div>
            </PopoverContent>
        </Popover>
    );
}

export const ChatHeader = ({
    title = "AI Assistant",
    logo,
    icon,
    isSupported = false,
    contextInfo,
    status = "ready",
    loadingPercentage,
    onReset,
}: ChatHeaderProps) => {
    const renderIcon = logo ?? icon ?? <Sparkles className="size-5" />;
    const normalizedStatus = typeof status === "string" ? status.toLowerCase() : "ready";

    return (
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="bg-muted flex items-center justify-center rounded-md p-2">{renderIcon}</div>
                <p className="font-medium">{title}</p>
            </div>

            <div className="flex items-center gap-1.5">
                {contextInfo && <ContextProgressRing used={contextInfo.used} window={contextInfo.window} />}
                {onReset && (
                    <Popover>
                        <PopoverTrigger
                            render={
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    className="group"
                                    onClick={onReset}
                                    aria-label="Reset chat">
                                    <RotateCcw className="size-4 transition-all duration-300 group-hover:-rotate-30" />
                                </Button>
                            }
                        />
                        <PopoverContent side="bottom" align="center" className="w-auto p-2 text-xs">
                            Reset chat
                        </PopoverContent>
                    </Popover>
                )}
                {isSupported && (
                    <div className="ms-auto flex items-center gap-2">
                        {normalizedStatus === "loading" && (
                            <Badge variant="outline" className="h-6.5 gap-1.5 px-2.5">
                                <Spinner className="size-3" />
                                Loading
                                {typeof loadingPercentage === "number" && loadingPercentage > 0
                                    ? ` ${loadingPercentage}%`
                                    : ""}
                            </Badge>
                        )}
                        {normalizedStatus === "ready" && (
                            <Badge variant="outline" className="h-6.5 gap-1.5 px-2.5">
                                <span className="bg-primary size-1.5 rounded-full" />
                                Ready
                            </Badge>
                        )}
                        {normalizedStatus === "lazy" && (
                            <Badge variant="outline" className="h-6.5 gap-1.5 px-2.5">
                                <span className="size-1.5 rounded-full" />
                                Lazy
                            </Badge>
                        )}
                        {!["loading", "ready", "lazy"].includes(normalizedStatus) && (
                            <Badge variant="outline" className="h-6.5 gap-1.5 px-2.5">
                                {status}
                            </Badge>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
