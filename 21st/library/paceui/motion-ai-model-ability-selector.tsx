import { type ComponentProps, type ReactNode, useState } from "react";

import { BrainIcon, CodeIcon, EyeIcon, FileSearch2Icon, SpeechIcon, Wand2Icon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import NumberFlow from "@number-flow/react";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/paceui/motion/dropdown-menu";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/paceui/motion/tooltip";

const abilities = ["vision", "thinking", "code", "speech", "search", "creativity"] as const;

export type AbilityType = (typeof abilities)[number];

const abilityConfig: Record<AbilityType, { color: string; text: string; icon: ReactNode }> = {
    thinking: {
        color: "bg-purple-500/10 hover:bg-purple-500/20 text-purple-500",
        text: "Thinking",
        icon: <BrainIcon className="size-4.5" />,
    },
    code: {
        color: "bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-500",
        text: "Code",
        icon: <CodeIcon className="size-4.5" />,
    },
    vision: {
        color: "bg-green-500/10 hover:bg-green-500/20 text-green-500",
        text: "Vision",
        icon: <EyeIcon className="size-4.5" />,
    },
    creativity: {
        color: "bg-orange-500/10 hover:bg-orange-500/20 text-orange-500",
        text: "Creativity",
        icon: <Wand2Icon className="size-4.5" />,
    },
    search: {
        color: "bg-teal-500/10 hover:bg-teal-500/20 text-teal-500",
        text: "Search",
        icon: <FileSearch2Icon className="size-4.5" />,
    },
    speech: {
        color: "bg-pink-500/10 hover:bg-pink-500/20 text-pink-500",
        text: "Speech",
        icon: <SpeechIcon className="size-4.5" />,
    },
};

type ModelAbilitySelectorProps = ComponentProps<"div"> & {
    buttonVariant?: "ghost" | "outline" | "default";
    defaultSelected?: AbilityType[];
    maxVisible?: number;
};

const spring = { type: "spring", stiffness: 500, damping: 35 } as const;

export const AiModelAbilitySelector = ({
    className,
    buttonVariant = "ghost",
    defaultSelected = ["code", "search"],
    maxVisible = 3,
    ...props
}: ModelAbilitySelectorProps) => {
    const [selected, setSelected] = useState<AbilityType[]>(defaultSelected);

    const toggleAbility = (ability: AbilityType) => {
        setSelected((prev) => (prev.includes(ability) ? prev.filter((c) => c !== ability) : [...prev, ability]));
    };

    const visibleItems = selected.slice(0, maxVisible - 1);
    const overflowItems = selected.slice(maxVisible - 1);
    const hasOverflow = selected.length > maxVisible - 1;
    const singleOverflowIcon = selected.length === maxVisible;
    const count = selected.length - (maxVisible - 1);

    return (
        <TooltipProvider>
            <DropdownMenu>
                <DropdownMenuTrigger
                    nativeButton={false}
                    render={
                        <div className={cn("flex cursor-pointer items-center gap-2", className)} {...props}>
                            {selected.length === 0 ? (
                                <Button
                                    variant={buttonVariant}
                                    className="cursor-pointer h-8 px-2.5 shadow-none ring-0!">
                                    <p className="text-muted-foreground px-1">None</p>
                                </Button>
                            ) : null}

                            <motion.div layout transition={spring} className="flex items-center">
                                <AnimatePresence initial={false}>
                                    {visibleItems.map((cap) => (
                                        <motion.span
                                            key={cap}
                                            initial={{ width: 0, opacity: 0 }}
                                            animate={{ width: "auto", opacity: 1 }}
                                            exit={{ width: 0, opacity: 0 }}
                                            transition={spring}
                                            className="relative">
                                            <motion.span
                                                initial={{ x: -18, opacity: 0 }}
                                                animate={{ x: 0, opacity: 1 }}
                                                exit={{ x: 18, opacity: 0 }}
                                                transition={spring}
                                                className="block pr-1.5">
                                                <Tooltip>
                                                    <TooltipTrigger
                                                        render={
                                                            <div className="bg-card border shadow-2xs flex size-8 cursor-pointer items-center justify-center rounded-md">
                                                                {abilityConfig[cap].icon}
                                                            </div>
                                                        }></TooltipTrigger>
                                                    <TooltipContent>{abilityConfig[cap].text}</TooltipContent>
                                                </Tooltip>
                                            </motion.span>
                                        </motion.span>
                                    ))}

                                    {hasOverflow && (
                                        <motion.span
                                            key="overflow"
                                            initial={{ width: 0, opacity: 0 }}
                                            animate={{ width: "auto", opacity: 1 }}
                                            exit={{ width: 0, opacity: 0 }}
                                            transition={spring}
                                            className="relative">
                                            <motion.span
                                                initial={{ x: -18, opacity: 0 }}
                                                animate={{ x: 0, opacity: 1 }}
                                                exit={{ x: 18, opacity: 0 }}
                                                transition={spring}
                                                className="block pr-1.5">
                                                <Tooltip>
                                                    <TooltipTrigger
                                                        render={
                                                            <div className="border bg-card shadow-2xs flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-md px-1.5 text-xs font-medium tabular-nums">
                                                                {singleOverflowIcon ? (
                                                                    abilityConfig[overflowItems[0]].icon
                                                                ) : (
                                                                    <span className="flex items-center">
                                                                        +<NumberFlow value={count} />
                                                                    </span>
                                                                )}
                                                            </div>
                                                        }></TooltipTrigger>
                                                    <TooltipContent>
                                                        {singleOverflowIcon
                                                            ? abilityConfig[overflowItems[0]].text
                                                            : overflowItems
                                                                .map((cap) => abilityConfig[cap].text)
                                                                .join(", ")}
                                                    </TooltipContent>
                                                </Tooltip>
                                            </motion.span>
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        </div>
                    }></DropdownMenuTrigger>

                <DropdownMenuContent className="w-44 shadow-xs transition-shadow hover:shadow-md" align="start">
                    <AnimatePresence mode="wait">
                        <div className="space-y-0.5">
                            {abilities.map((ability) => (
                                <motion.div
                                    key={ability}
                                    initial={{ opacity: 0, y: -6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -6 }}
                                    transition={spring}
                                    className="relative">
                                    <DropdownMenuCheckboxItem
                                        className="cursor-pointer gap-2"
                                        checked={selected.includes(ability)}
                                        onCheckedChange={() => toggleAbility(ability)}>
                                        {abilityConfig[ability].icon}
                                        {abilityConfig[ability].text}
                                    </DropdownMenuCheckboxItem>
                                </motion.div>
                            ))}
                        </div>
                    </AnimatePresence>
                </DropdownMenuContent>
            </DropdownMenu>
        </TooltipProvider>
    );
};
