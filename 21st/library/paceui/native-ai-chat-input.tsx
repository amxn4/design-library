import { type KeyboardEvent } from "react";

import { Loader2, Send, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface ChatInputProps {
    value: string;
    onChange: (value: string) => void;
    onSubmit: () => void;
    onStop?: () => void;
    onFocus?: () => void;
    isLoading?: boolean;
    isSupported?: boolean;
    placeholder?: string;
}

export const ChatInput = ({
    value,
    onChange,
    onSubmit,
    onStop,
    onFocus,
    isLoading = false,
    isSupported = false,
    placeholder = "Type your message...",
}: ChatInputProps) => {
    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (isLoading && onStop) {
                onStop();
            } else {
                onSubmit();
            }
        }
    };

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault();
                if (isLoading && onStop) {
                    onStop();
                } else {
                    onSubmit();
                }
            }}
            className="flex items-center gap-2">
            <Input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onFocus={onFocus}
                onKeyDown={handleKeyDown}
                placeholder={isSupported ? placeholder : "AI disabled"}
                disabled={!isSupported || (isLoading && !onStop)}
                className="grow shadow-none"
            />
            {isLoading && onStop ? (
                <Button
                    size="icon"
                    variant="destructive"
                    onClick={onStop}
                    title="Stop streaming"
                    aria-label="Stop streaming">
                    <Square />
                </Button>
            ) : (
                <Button
                    type="submit"
                    size="icon"
                    disabled={!isSupported || isLoading || !value.trim()}
                    aria-label="Send message">
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
            )}
        </form>
    );
};
