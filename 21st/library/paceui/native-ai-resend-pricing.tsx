import { useState } from "react";

import { AlertCircle, Bot, Smartphone } from "lucide-react";

import { useBrowserSupport } from "@/hooks/native-ai/use-browser-support";
import { useNativeAI } from "@/hooks/native-ai/use-native-ai";
import { createSystemContext } from "@/hooks/native-ai/use-native-ai/helpers.ts";
import type { Task } from "@/hooks/native-ai/use-native-ai/types";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog.tsx";
import { BrowserSupport } from "@/components/paceui/native-ai/browser-support";
import { ChatHeader } from "@/components/paceui/native-ai/chat-header";
import { ChatInput } from "@/components/paceui/native-ai/chat-input";
import { ChatMessages } from "@/components/paceui/native-ai/chat-messages";
import { ChatSuggestions } from "@/components/paceui/native-ai/chat-suggestions";
import { RESEND_PRICING } from "@/components/paceui/native-ai/resend-pricing/contexts.ts";

const tasks: Task[] = [
    {
        id: "follow-ups",
        type: "multiple",
        prompt: "Generate exactly 3 concise follow-up questions or prompts that the user might want to ask next based on the conversation.",
    },
];

export const ResendPricing = () => {
    const { isSupported, isMobile } = useBrowserSupport();
    const [inputText, setInputText] = useState<string>("");

    const {
        filteredMessages,
        isLoading,
        isTaskLoading,
        status,
        loadingPercentage,
        sendMessage,
        stop,
        resetChat,
        contextInfo,
        getTaskResult,
    } = useNativeAI({
        initialSystemPrompt: createSystemContext(RESEND_PRICING),
        eagerLoaded: true,
        autoCancelOnNextPrompt: true,
    });

    const handleSend = async (textToSend?: string) => {
        const query = textToSend ?? inputText;
        if (!query.trim()) return;

        setInputText("");
        await sendMessage({
            message: { content: query, role: "user" },
            tasks,
        });
    };

    const followUpResult = getTaskResult("follow-ups");
    const suggestions = followUpResult && Array.isArray(followUpResult.value) ? followUpResult.value : [];

    return (
        <div className="bg-card mx-auto flex h-full w-full max-w-2xl flex-col overflow-hidden rounded-md border">
            <div className="bg-muted/20 border-b px-4 py-3">
                <ChatHeader
                    title="Resend Pricing Demo"
                    isSupported={isSupported}
                    contextInfo={contextInfo}
                    status={status}
                    loadingPercentage={loadingPercentage}
                    onReset={resetChat}
                />
            </div>

            {!isSupported ? (
                <div className="flex h-80 items-center justify-center">
                    <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed p-5 text-center">
                        <div className="flex items-center gap-2 font-medium">
                            {isMobile ? <Smartphone className="size-4.5" /> : <AlertCircle className="size-4.5" />}
                            <p className="max-sm:text-sm">
                                {isMobile ? "Mobile Devices Not Supported" : "Chrome Built-in AI Not Detected"}
                            </p>
                        </div>
                        {isMobile && (
                            <p className="text-muted-foreground max-w-xs text-xs">
                                Native AI models are not supported on mobile devices yet. Please open this on a desktop
                                browser.
                            </p>
                        )}
                        <Dialog>
                            <DialogTrigger
                                render={
                                    <Button className="" variant="outline">
                                        How to Enable It
                                    </Button>
                                }></DialogTrigger>
                            <DialogContent className="min-w-xl p-0">
                                <BrowserSupport />
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
            ) : (
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                    <ChatMessages
                        messages={filteredMessages}
                        isLoading={isLoading}
                        isSupported={isSupported}
                        className="custom-scrollbar max-h-120 min-h-80 overflow-y-auto"
                        effect="fade-in"
                        emptyState={
                            <div className="flex h-80 flex-col items-center justify-center p-6 text-center">
                                <div className="bg-muted rounded-md p-3">
                                    <Bot className="size-7" />
                                </div>
                                <p className="mt-3 font-medium">How can I help you today?</p>
                                <p className="text-muted-foreground mt-1 max-w-xs text-sm">
                                    Ask a question or select a prompt below to start local generation.
                                </p>
                            </div>
                        }
                    />

                    <ChatSuggestions
                        suggestions={suggestions}
                        isLoading={isTaskLoading("follow-ups")}
                        onSelect={handleSend}
                        className="px-3"
                    />

                    <div className="border-t p-3">
                        <ChatInput
                            value={inputText}
                            onChange={setInputText}
                            onSubmit={handleSend}
                            onStop={stop}
                            isLoading={isLoading}
                            isSupported={isSupported}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};
