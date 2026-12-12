import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

import {
    BrainIcon,
    CodeIcon,
    EyeIcon,
    FileSearch2Icon,
    LanguagesIcon,
    LayersIcon,
    SpeechIcon,
    VariableIcon,
    VideoIcon,
    Wand2Icon,
    WrenchIcon,
} from "lucide-react";

import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/paceui/motion/dropdown-menu";
import { Swap } from "@/components/paceui/motion/swap";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/paceui/motion/tooltip";

type ModelCapability =
    | "vision"
    | "thinking"
    | "code"
    | "speech"
    | "search"
    | "tools"
    | "multimodal"
    | "video"
    | "math"
    | "multilingual"
    | "creativity";

export type ModelOption = {
    value: string;
    image: string;
    name: string;
    darkInvertImage?: boolean;
    description: string;
    capabilities: ModelCapability[];
};

type ModelSelectorProps = ComponentProps<typeof Button> & {
    showCapabilities?: boolean;
    showDescription?: boolean;
};

const models: ModelOption[] = [
    {
        value: "anthropic-claude-opus-5-5",
        image: "https://unpkg.com/@lobehub/icons-static-svg@latest/icons/claude-color.svg",
        name: "Claude Opus 5.5",
        description: "Industry-leading intelligence with a focus on coding, complex reasoning, and nuance.",
        capabilities: ["thinking", "code", "vision", "tools"],
    },
    {
        value: "openai-gpt-6-1-sol",
        image: "https://unpkg.com/@lobehub/icons-static-svg@latest/icons/openai.svg",
        name: "GPT-6.1 Sol",
        darkInvertImage: true,
        description: "Omni model supporting seamless text, audio, and vision integration.",
        capabilities: ["vision", "code", "speech", "tools", "multimodal"],
    },
    {
        value: "google-gemini-4-argon",
        image: "https://unpkg.com/@lobehub/icons-static-svg@latest/icons/gemini-color.svg",
        name: "Gemini 4 Argon",
        description: "Next-generation performance with ultra-long context windows.",
        capabilities: ["vision", "thinking", "speech", "tools", "video"],
    },
    {
        value: "xai-grok-4-7",
        image: "https://unpkg.com/@lobehub/icons-static-svg@latest/icons/grok.svg",
        name: "Grok 4.7",
        darkInvertImage: true,
        description: "Real-time information processing with enhanced logical reasoning.",
        capabilities: ["thinking", "search", "code"],
    },
    {
        value: "mistral-large-4",
        image: "https://unpkg.com/@lobehub/icons-static-svg@latest/icons/mistral-color.svg",
        name: "Mistral Large 4",
        description: "European powerhouse optimized for multilingual reasoning.",
        capabilities: ["thinking", "code", "multilingual"],
    },
    {
        value: "deepseek-v3",
        image: "https://unpkg.com/@lobehub/icons-static-svg@latest/icons/deepseek-color.svg",
        name: "DeepSeek-V3",
        description: "High-performance Mixture-of-Experts model for advanced logic.",
        capabilities: ["thinking", "code", "math"],
    },
    {
        value: "meta-llama-3-1-405b",
        image: "https://unpkg.com/@lobehub/icons-static-svg@latest/icons/meta-color.svg",
        name: "Llama 3.1 (405B)",
        description: "The premier open-source model for complex reasoning and scale.",
        capabilities: ["thinking", "code", "tools"],
    },
    {
        value: "stability-sd3-ultra",
        image: "https://unpkg.com/@lobehub/icons-static-svg@latest/icons/stability-color.svg",
        name: "Stable Diffusion 3 Ultra",
        description: "State-of-the-art text-to-image with superior prompt adherence.",
        capabilities: ["vision", "creativity"],
    },
    {
        value: "midjourney-v6-1",
        image: "https://unpkg.com/@lobehub/icons-static-svg@latest/icons/midjourney.svg",
        name: "Midjourney v6.1",
        darkInvertImage: true,
        description: "Highly aesthetic and photorealistic image generation.",
        capabilities: ["vision", "creativity"],
    },
    {
        value: "perplexity-sonar-pro",
        image: "https://unpkg.com/@lobehub/icons-static-svg@latest/icons/perplexity-color.svg",
        name: "Sonar Pro",
        description: "Search-centric model designed for cited, real-time factual answers.",
        capabilities: ["search", "thinking"],
    },
];

const spring = { type: "spring", stiffness: 500, damping: 35 } as const;

const capabilityStyles: Record<ModelCapability, { text: string; icon: ReactNode }> = {
    thinking: {
        text: "Thinking",
        icon: <BrainIcon className="size-4" />,
    },
    code: {
        text: "Code",
        icon: <CodeIcon className="size-4" />,
    },
    vision: {
        text: "Vision",
        icon: <EyeIcon className="size-4" />,
    },
    creativity: {
        text: "Creativity",
        icon: <Wand2Icon className="size-4" />,
    },
    search: {
        text: "Search",
        icon: <FileSearch2Icon className="size-4" />,
    },
    speech: {
        text: "Speech",
        icon: <SpeechIcon className="size-4" />,
    },
    tools: {
        text: "Tools",
        icon: <WrenchIcon className="size-4" />,
    },
    video: {
        text: "Video",
        icon: <VideoIcon className="size-4" />,
    },
    multilingual: {
        text: "Global",
        icon: <LanguagesIcon className="size-4" />,
    },
    multimodal: {
        text: "Multimodal",
        icon: <LayersIcon className="size-4" />,
    },
    math: {
        text: "Math",
        icon: <VariableIcon className="size-4" />,
    },
};

const defaultCapabilityStyle = {
    text: "Thinking",
    icon: <BrainIcon className="size-4" />,
};

const CapabilityBadge = ({ capability }: { capability: ModelCapability }) => {
    const { text, icon } = capabilityStyles[capability] ?? defaultCapabilityStyle;

    return (
        <Tooltip>
            <TooltipTrigger
                render={<div className="border hover:bg-muted/80 rounded-md p-1.5">{icon}</div>}
            ></TooltipTrigger>
            <TooltipContent>
                <p>{text}</p>
            </TooltipContent>
        </Tooltip>
    );
};

export const AiModelSelector = ({
    showDescription = true,
    showCapabilities = true,
    variant = "outline",
    className,
    ...props
}: ModelSelectorProps) => {
    const [selectedModel, setSelectedModel] = useState<string>(models[0].value);

    const selectedModelItem = useMemo(() => {
        return models.find((item) => item.value === selectedModel) ?? models[0];
    }, [selectedModel]);

    const capabilityBadges = useMemo(
        () =>
            selectedModelItem.capabilities.map((capability) => (
                <motion.span
                    key={capability}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={spring}
                    className="relative inline-flex">
                    <CapabilityBadge capability={capability} />
                </motion.span>
            )),
        [selectedModelItem.capabilities],
    );

    return (
        <TooltipProvider>
            <DropdownMenu>
                <DropdownMenuTrigger
                    nativeButton={false}
                    render={
                        <div className="flex items-center gap-2">
                            <Button
                                {...props}
                                variant={variant}
                                className={cn(
                                    "h-8 max-w-full cursor-pointer overflow-hidden px-2.5 shadow-none select-none",
                                    className,
                                )}>
                                <Swap state={selectedModelItem} effects={["blur", "slideDown", "opacity"]}>
                                    {(state) => (
                                        <div className="flex max-w-full items-center gap-2">
                                            <img
                                                src={state.image}
                                                className={cn("size-4 shrink-0", { "dark:invert": state.darkInvertImage })}
                                                alt={`${state.name} logo`}
                                            />
                                            <p className="truncate text-xs font-medium sm:text-sm">{state.name}</p>
                                        </div>
                                    )}
                                </Swap>
                            </Button>

                            {showCapabilities && (
                                <div className="flex items-center gap-0.5 sm:flex">
                                    <AnimatePresence initial={false} mode="popLayout">
                                        {capabilityBadges}
                                    </AnimatePresence>
                                </div>
                            )}
                        </div>
                    }></DropdownMenuTrigger>
                <DropdownMenuContent className="w-80 max-w-[calc(100vw-2rem)] shadow-none" align="start">
                    <ScrollArea className="h-80">
                        <AnimatePresence mode="wait">
                            <div className="space-y-0.5">
                                {models.map((item) => (
                                    <motion.div
                                        key={item.value}
                                        initial={{ opacity: 0, y: -6 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -6 }}
                                        transition={spring}
                                        className="relative">
                                        <DropdownMenuItem
                                            key={item.value}
                                            onClick={() => setSelectedModel(item.value)}
                                            className={cn("group relative cursor-pointer gap-3", {
                                                "bg-accent": selectedModel === item.value,
                                            })}>
                                            <img
                                                src={item.image}
                                                alt={`${item.name} logo`}
                                                className={cn("size-5 shrink-0 sm:size-6", {
                                                    "dark:invert": item.darkInvertImage,
                                                })}
                                            />
                                            <div className="min-w-0 grow">
                                                <div className="flex items-center gap-2">
                                                    <p className="grow truncate text-sm font-medium">{item.name}</p>
                                                </div>
                                                {showDescription && (
                                                    <p className="text-muted-foreground mt-0.5 line-clamp-1 text-xs">
                                                        {item.description}
                                                    </p>
                                                )}
                                            </div>
                                        </DropdownMenuItem>
                                    </motion.div>
                                ))}
                            </div>
                        </AnimatePresence>
                    </ScrollArea>
                </DropdownMenuContent>
            </DropdownMenu>
        </TooltipProvider>
    );
};
