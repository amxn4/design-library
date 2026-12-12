import {
    CheckIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    CopyIcon,
    InfoIcon,
    MoonIcon,
    PencilIcon,
    SunIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

import { type BlockViewerProps, BlockViewerProvider, useBlockViewer } from "./block-viewer-context";

export const BlockViewer = (props: BlockViewerProps) => {
    return (
        <BlockViewerProvider {...props}>
            <BlockWindow />
        </BlockViewerProvider>
    );
};

const BlockWindow = () => {
    const { title, selectedVariant } = useBlockViewer();

    return (
        <div className="flex min-h-[85vh] flex-col p-8 xl:p-16">
            <div className="fixed inset-0 -z-1 bg-[radial-gradient(#7f7f7f_1px,transparent_1px)] bg-size-[16px_16px] opacity-15"></div>

            <div className="flex flex-col items-center justify-center">
                <p className="text-2xl font-semibold">{title}</p>
                <p className="text-muted-foreground text-sm">Select a variant to add a component</p>
            </div>
            <div className="mt-8 flex grow flex-col justify-center">
                <div className="relative flex h-full min-h-36 w-full items-center justify-center overflow-hidden p-2">
                    {selectedVariant}
                </div>
            </div>
            <div className="fixed inset-x-0 bottom-6 flex items-center justify-center xl:bottom-8">
                <BlockTool />
            </div>
        </div>
    );
};

const BlockTool = () => {
    const { next, variants, theme, updateTheme, previous, goTo, selectedIndex, showPickedTooltip, onPicked } =
        useBlockViewer();

    return (
        <div>
            <div className="bg-card flex items-center rounded-md border py-2 ps-4 pe-2">
                <p className="font-medium">PaceUI</p>
                <div className="bg-border ms-3 me-1 h-6 w-px"></div>
                <div className="flex items-center justify-center gap-0.5">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="cursor-pointer"
                        aria-label="Previous variant"
                        onClick={previous}>
                        <ChevronLeftIcon className="size-4" />
                    </Button>
                    {variants.map((_, index) => (
                        <Button
                            key={index}
                            onClick={() => goTo(index)}
                            className="cursor-pointer shadow-none"
                            variant={selectedIndex == index ? "outline" : "ghost"}
                            size="icon">
                            {index + 1}
                        </Button>
                    ))}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="cursor-pointer"
                        aria-label="Next variant"
                        onClick={next}>
                        <ChevronRightIcon className="size-4" />
                    </Button>
                </div>
                <div className="bg-border mx-1 h-6 w-px"></div>
                <div className="flex items-center">
                    <Button
                        onClick={() => updateTheme(theme === "light" ? "dark" : "light")}
                        size="icon"
                        variant="ghost"
                        aria-label="Toggle theme">
                        {theme === "light" ? <MoonIcon /> : <SunIcon />}
                    </Button>
                    <EditVariantMenu />
                    <Tooltip open={showPickedTooltip}>
                        <TooltipTrigger
                            render={
                                <Button variant="secondary" onClick={onPicked}>
                                    Pick This
                                </Button>
                            }
                        />
                        <TooltipContent>Copied prompt! Paste into your agent to resume</TooltipContent>
                    </Tooltip>
                </div>
            </div>
            <div className="not-hover:text-muted-foreground mt-1.5 flex items-center justify-center gap-1.5 text-xs transition-all">
                <InfoIcon className="size-3.5" />
                <p>Paste the suggested prompt into your IDE where the agent is running</p>
            </div>
        </div>
    );
};

const EditVariantMenu = () => {
    const { selectedIndex, variantReview, setVariantReview, copied, onCopy } = useBlockViewer();
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon"
                        className="cursor-pointer shadow-none"
                        aria-label="Edit variant"
                        onClick={() => console.log("edit")}>
                        <PencilIcon />
                    </Button>
                }
            />
            <DropdownMenuContent side="top" align="center" className="w-72 p-0 shadow-xs">
                <div className="p-4">
                    <Label htmlFor="variant-review" className="text-sm font-medium">
                        Describe the changes for Variant {selectedIndex + 1}?
                    </Label>
                    <Textarea
                        id="variant-review"
                        className="mt-3 h-12 shadow-none placeholder:text-xs"
                        value={variantReview}
                        placeholder="Make it more concise, or use a friendlier tone"
                        onChange={(e) => setVariantReview(e.target.value)}
                        onKeyDown={(e) => e.stopPropagation()}
                    />
                    <div className="mt-3 flex items-center gap-2 text-sm">
                        <Button
                            size="xs"
                            variant="outline"
                            className="shadow-none"
                            onClick={onCopy}
                            disabled={copied || !variantReview.length}>
                            {copied ? <CheckIcon /> : <CopyIcon />}
                            Copy
                        </Button>
                        <p className="text-muted-foreground text-xs">prompt and paste to agent</p>
                    </div>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};
