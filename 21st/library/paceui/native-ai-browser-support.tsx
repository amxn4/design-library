import { type ReactNode, useState } from "react";

import copy from "copy-to-clipboard";
import { Check, CheckCircle2, Copy, Cpu, Loader2, RefreshCw, Smartphone } from "lucide-react";

import { SUPPORTED_NATIVE_BROWSERS, useBrowserSupport } from "@/hooks/native-ai/use-browser-support";
import { cn } from "@/lib/utils.ts";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type SupportedBrowser = "chrome" | "firefox" | "edge" | "safari";

const BROWSER_INSTRUCTIONS: Record<SupportedBrowser, ReactNode[]> = {
    chrome: [
        <>
            <CopyableCode>chrome://settings/system</CopyableCode>: Ensure Hardware Acceleration
        </>,
        <>
            <CopyableCode>chrome://flags/#prompt-api-for-gemini-nano</CopyableCode>: Set it to{" "}
            <span className="font-medium">Enabled</span>.
        </>,
        <>
            <CopyableCode>chrome://flags/#optimization-guide-on-device-model</CopyableCode>: Set it to{" "}
            <span className="font-medium">Enabled BypassPerfRequirement</span>.
        </>,
        <>
            <CopyableCode>chrome://components</CopyableCode>: Local{" "}
            <span className="text-foreground font-medium">Optimization Guide On Device Model</span>, and click{" "}
            <span className="text-foreground font-medium">Check for update</span> to finish downloading the local model.
        </>,
        <>
            Click <span className="text-foreground font-medium">Relaunch</span> to restart Chrome.
        </>,
    ],
    firefox: [
        <>
            Open <CopyableCode>about:config</CopyableCode> in your address bar and accept the warning.
        </>,
        <>
            Search for <span className="font-medium">dom.webgpu.enabled</span> and set it to{" "}
            <span className="text-foreground font-medium">true</span>.
        </>,
        <>
            Search for <span className="font-medium">gfx.webrender.all</span> and ensure it is set to{" "}
            <span className="text-foreground font-medium">true</span> for GPU acceleration.
        </>,
        <>Restart Firefox to enable WebGPU hardware-accelerated local AI execution.</>,
    ],
    edge: [
        <>
            Open <CopyableCode>edge://settings/system</CopyableCode> and ensure{" "}
            <span className="text-foreground font-medium">Use graphics acceleration when available</span> is ON.
        </>,
        <>
            Navigate to <CopyableCode>edge://flags/#enable-webgpu-developer-features</CopyableCode> and set to{" "}
            <span className="text-foreground font-medium">Enabled</span>.
        </>,
        <>
            Optional (Edge Dev/Canary): Open <CopyableCode>edge://flags/#prompt-api-for-gemini-nano</CopyableCode> and
            set to <span className="text-foreground font-medium">Enabled</span>.
        </>,
        <>
            Click <span className="text-foreground font-medium">Restart</span> to reload Edge and activate local model
            execution.
        </>,
    ],
    safari: [
        <>
            Open Safari <span className="font-medium">Settings</span> (
            <kbd className="bg-muted/80 rounded border px-1.5 py-0.5 font-mono text-xs">⌘ ,</kbd>) and switch to the{" "}
            <span className="text-foreground font-medium">Advanced</span> tab.
        </>,
        <>
            Check <span className="text-foreground font-medium">"Show features for web developers"</span> at the bottom.
        </>,
        <>
            In the top menu bar, open <span className="text-foreground font-medium">Develop &gt; Feature Flags</span>{" "}
            and ensure <span className="text-foreground font-medium">WebGPU</span> is checked.
        </>,
        <>Reload the page to execute models locally on Apple Silicon / Metal GPU.</>,
    ],
};

function CopyableCode({ children }: { children: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        const success = await copy(children);
        if (success) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <Button
            type="button"
            onClick={handleCopy}
            title="Click to copy URL"
            size="sm"
            className="gap-1.5 px-2.5"
            variant="secondary">
            <span>{children}</span>
            {copied ? (
                <Check className="size-3.5 shrink-0 text-emerald-500" />
            ) : (
                <Copy className="size-3.5 shrink-0 opacity-60 transition-opacity hover:opacity-100" />
            )}
        </Button>
    );
}

function BrowserTabContent({ browser }: { browser: SupportedBrowser }) {
    const isSupported = SUPPORTED_NATIVE_BROWSERS.includes(browser);

    if (!isSupported) {
        return (
            <div className="text-muted-foreground rounded-md border border-dashed p-6 text-center text-sm">
                This browser is not yet supported natively. Please use a supported browser like Chrome.
            </div>
        );
    }

    return (
        <ol className="list-inside list-decimal space-y-3 text-sm leading-relaxed">
            {BROWSER_INSTRUCTIONS[browser].map((step, idx) => (
                <li key={idx}>{step}</li>
            ))}
        </ol>
    );
}

export const BrowserSupport = ({ className }: { className?: string }) => {
    const { isLoading, isSupported, isMobile, engine, errorReason, detectedBrowser, recheck } = useBrowserSupport();
    const browsers: SupportedBrowser[] = ["chrome", "firefox", "edge", "safari"];

    if (isLoading) {
        return (
            <Card className="mx-auto my-8 w-full max-w-2xl p-8 text-center shadow-md">
                <Loader2 className="text-muted-foreground mx-auto h-8 w-8 animate-spin" />
                <p className="text-muted-foreground mt-2 text-sm">Checking browser AI support...</p>
            </Card>
        );
    }

    return (
        <Card className={cn("flex flex-col border-none shadow-none", className)}>
            <CardHeader>
                <CardTitle className="text-lg">Native AI Browser Support</CardTitle>
                <CardDescription>
                    {isSupported
                        ? engine === "polyfill-webllm"
                            ? "Your browser is ready with WebGPU local AI fallback processing."
                            : "Your browser is successfully configured for Chrome native AI processing."
                        : isMobile
                          ? "Mobile devices are not supported yet. Please switch to a desktop browser."
                          : "This application requires built-in local AI or WebGPU hardware acceleration on your device."}
                </CardDescription>
            </CardHeader>

            <CardContent className="flex min-h-0 grow flex-col">
                <Alert variant={isMobile ? "destructive" : "default"}>
                    {isSupported ? (
                        <CheckCircle2 className="size-4.5" />
                    ) : isMobile ? (
                        <Smartphone className="size-4" />
                    ) : (
                        <Cpu className="size-4" />
                    )}
                    <AlertTitle className="font-medium">
                        {isSupported
                            ? "You're ready to go!"
                            : isMobile
                              ? "Mobile Devices Not Supported"
                              : "AI Support Check Failed"}
                    </AlertTitle>
                    <AlertDescription className="mt-1 text-xs leading-relaxed opacity-90">
                        {isSupported
                            ? engine === "polyfill-webllm"
                                ? "WebGPU Local AI Polyfill is active on your browser. AI tasks run 100% on your device."
                                : "Chrome Built-in AI is active on your device. You can start typing and generating text locally."
                            : errorReason ||
                              "Your browser does not currently support local AI APIs or WebGPU acceleration."}
                    </AlertDescription>
                </Alert>

                <div className="custom-scrollbar grow overflow-y-auto">
                    <Tabs defaultValue={detectedBrowser} className="mt-4 w-full">
                        <TabsList className="bg-muted/60 p-1">
                            {browsers.map((browser) => (
                                <TabsTrigger
                                    key={browser}
                                    value={browser}
                                    className="font-medium capitalize shadow-none">
                                    {browser}
                                </TabsTrigger>
                            ))}
                        </TabsList>

                        {browsers.map((browser) => (
                            <TabsContent key={browser} value={browser} className="mt-3">
                                <BrowserTabContent browser={browser} />
                            </TabsContent>
                        ))}
                    </Tabs>
                </div>
            </CardContent>

            <CardFooter className="flex justify-end px-6">
                <Button onClick={recheck} variant="outline" className="gap-2.5">
                    <RefreshCw className="size-4" />
                    Re-check Support
                </Button>
            </CardFooter>
        </Card>
    );
};

export { BrowserSupport as SetupCard, BrowserSupport as NativeAiBrowserSupport };
