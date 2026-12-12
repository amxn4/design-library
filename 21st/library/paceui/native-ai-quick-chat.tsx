import { useState } from "react";

import { AlertCircle, Bot, Smartphone } from "lucide-react";

import { useBrowserSupport } from "@/hooks/native-ai/use-browser-support";
import { useNativeAI } from "@/hooks/native-ai/use-native-ai";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog.tsx";
import { BrowserSupport } from "@/components/paceui/native-ai/browser-support";
import { ChatHeader } from "@/components/paceui/native-ai/chat-header";
import { ChatInput } from "@/components/paceui/native-ai/chat-input";
import { ChatMessages } from "@/components/paceui/native-ai/chat-messages";

export const QuickChat = () => {
    const { isSupported, isMobile } = useBrowserSupport();
    const [inputText, setInputText] = useState<string>("");

    const { isLoading, status, loadingPercentage, messages, sendMessage, stop, resetChat, contextInfo } = useNativeAI({
        initialSystemPrompt: "You are a helpful assistant",
    });

    const handleSend = async () => {
        if (!inputText.trim() || isLoading) return;

        const query = inputText;
        setInputText("");
        await sendMessage({ message: { content: query, role: "user" } });
    };

    return (
        <div className="bg-card mx-auto flex h-full w-full max-w-2xl flex-col overflow-hidden rounded-md border">
            <div className="bg-muted/20 border-b px-4 py-3">
                <ChatHeader
                    title="Quick Chat"
                    isSupported={isSupported}
                    contextInfo={contextInfo}
                    status={status}
                    loadingPercentage={loadingPercentage}
                    onReset={resetChat}
                />
            </div>

            {!isSupported ? (
                <div className="flex h-80 items-center justify-center">
                    <div className="m-3 flex flex-col items-center justify-center gap-3 rounded-md border border-dashed p-4 text-center sm:p-5">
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
                            <DialogContent className="w-sm p-0 md:min-w-xl">
                                <BrowserSupport className="max-h-[80dvh]" />
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>
            ) : (
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                    <ChatMessages
                        messages={messages}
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
                                    Ask a question to start local generation.
                                </p>
                            </div>
                        }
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
