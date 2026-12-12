import * as React from "react";

import { CheckIcon, RotateCcwIcon, StarIcon } from "lucide-react";
import { AnimatePresence, type Transition, motion } from "motion/react";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const containerTransition: Transition = {
    type: "spring",
    stiffness: 420,
    damping: 28,
    mass: 0.8,
};

const microTransition: Transition = {
    type: "spring",
    stiffness: 450,
    damping: 22,
};

export interface RatingSubmitData {
    rating: number;
    review: string;
}

interface RatingContextValue {
    activeColorClassName?: string;
    allowClear: boolean;
    disabled: boolean;
    handleReset: () => void;
    handleSubmit: (e?: React.FormEvent) => void;
    hoverValue: number;
    inactiveColorClassName?: string;
    isOpen: boolean;
    isSubmitted: boolean;
    max: number;
    ratingLabels: string[];
    readOnly: boolean;
    review: string;
    setHoverValue: (value: number) => void;
    setIsOpen: (open: boolean) => void;
    setIsSubmitted: (submitted: boolean) => void;
    setReview: (review: string) => void;
    setValue: (value: number) => void;
    showLabel: boolean;
    value: number;
}

const RatingContext = React.createContext<RatingContextValue | null>(null);

export function useRating() {
    const context = React.useContext(RatingContext);
    if (!context) {
        throw new Error("Rating subcomponents must be used within a Rating component.");
    }
    return context;
}

export interface RatingStarsProps extends React.ComponentProps<"div"> {
    starClassName?: string;
}

export function RatingStars({ className, starClassName, ...props }: RatingStarsProps) {
    const {
        activeColorClassName,
        disabled,
        hoverValue,
        inactiveColorClassName,
        max,
        readOnly,
        setHoverValue,
        setValue,
        value,
    } = useRating();

    const displayScore = hoverValue > 0 ? hoverValue : value;
    const fillPercentage = Math.max(0, Math.min(100, (displayScore / max) * 100));

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (disabled || readOnly) return;

        if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            const next = Math.min(max, value + 1);
            setValue(next);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            const next = Math.max(1, value - 1);
            setValue(next);
        }
    };

    return (
        <div
            data-slot="rating-stars"
            role="radiogroup"
            aria-label="Rating"
            tabIndex={disabled || readOnly ? -1 : 0}
            onKeyDown={handleKeyDown}
            onMouseLeave={() => {
                if (!disabled && !readOnly) {
                    setHoverValue(0);
                }
            }}
            className={cn("relative inline-flex items-center outline-none select-none", className)}
            {...props}>
            <div className="inline-flex items-center gap-0.5">
                {Array.from({ length: max }, (_, index) => {
                    const starNumber = index + 1;

                    return (
                        <button
                            key={starNumber}
                            type="button"
                            role="radio"
                            aria-checked={value === starNumber}
                            aria-label={`${starNumber} star${starNumber > 1 ? "s" : ""}`}
                            disabled={disabled || readOnly}
                            onClick={() => setValue(starNumber)}
                            onMouseEnter={() => {
                                if (!disabled && !readOnly) {
                                    setHoverValue(starNumber);
                                }
                            }}
                            className={cn(
                                "relative inline-flex size-5 cursor-pointer items-center justify-center rounded-sm transition-transform active:scale-90 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50",
                                starClassName,
                            )}>
                            <StarIcon
                                className={cn(
                                    "size-5 shrink-0 transition-colors",
                                    inactiveColorClassName ?? "fill-muted/25 text-muted-foreground/30",
                                )}
                            />
                        </button>
                    );
                })}
            </div>

            <motion.div
                className="pointer-events-none absolute inset-y-0 start-0 overflow-hidden"
                initial={false}
                animate={{ width: `${fillPercentage}%` }}
                transition={{
                    type: "spring",
                    stiffness: 85,
                    damping: 16,
                    mass: 0.8,
                }}>
                <div className="inline-flex items-center gap-0.5">
                    {Array.from({ length: max }, (_, index) => (
                        <div
                            key={index}
                            className={cn(
                                "inline-flex size-5 shrink-0 items-center justify-center",
                                starClassName,
                            )}>
                            <StarIcon
                                className={cn(
                                    "size-5 shrink-0",
                                    activeColorClassName ??
                                        "fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400",
                                )}
                            />
                        </div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}

export interface RatingValueLabelProps extends React.ComponentProps<"span"> {}

const labelVariants = {
    initial: {
        y: 10,
        opacity: 0,
    },
    animate: {
        y: 0,
        opacity: 1,
        transition: {
            duration: 0.2,
            ease: "easeOut",
        },
    },
    exit: {
        y: -10,
        opacity: 0,
        transition: {
            duration: 0.15,
            ease: "easeIn",
        },
    },
};

export function RatingValueLabel({ className, ...props }: RatingValueLabelProps) {
    const { hoverValue, max, ratingLabels, value } = useRating();

    const displayScore = hoverValue > 0 ? hoverValue : value;
    const label = displayScore > 0 ? ratingLabels[displayScore - 1] ?? `${displayScore} / ${max}` : null;

    return (
        <span
            data-slot="rating-value-label"
            className="relative inline-flex h-5 items-center justify-end overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
                {label ? (
                    <motion.span
                        key={label}
                        variants={labelVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className={cn("text-muted-foreground text-xs font-medium whitespace-nowrap", className)}
                        {...props}>
                        {label}
                    </motion.span>
                ) : null}
            </AnimatePresence>
        </span>
    );
}

export interface RatingContentProps extends React.ComponentProps<"div"> {
    transition?: Transition;
}

export function RatingContent({ className, transition, children, ...props }: RatingContentProps) {
    const { isOpen } = useRating();

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="rating-content"
                    data-slot="rating-content"
                    initial={{ height: 0, opacity: 0, y: -6 }}
                    animate={{ height: "auto", opacity: 1, y: 0 }}
                    exit={{ height: 0, opacity: 0, y: -6 }}
                    transition={
                        transition ?? {
                            height: { duration: 0.35, ease: [0.32, 0.72, 0, 1] },
                            opacity: { duration: 0.25, ease: "easeOut" },
                            y: { duration: 0.3, ease: [0.32, 0.72, 0, 1] },
                        }
                    }
                    className="overflow-hidden">
                    <div className={cn("pt-3", className)} {...props}>
                        {children}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export interface RatingTextareaProps extends React.ComponentProps<typeof Textarea> {}

export function RatingTextarea({
    className,
    placeholder = "Write your review...",
    value: controlledValue,
    onChange,
    ...props
}: RatingTextareaProps) {
    const { disabled, readOnly, review, setReview } = useRating();

    return (
        <Textarea
            data-slot="rating-textarea"
            value={controlledValue !== undefined ? controlledValue : review}
            onChange={(e) => {
                setReview(e.target.value);
                onChange?.(e);
            }}
            disabled={disabled}
            readOnly={readOnly}
            placeholder={placeholder}
            className={className}
            {...props}
        />
    );
}

export interface RatingSubmitProps extends React.ComponentProps<typeof Button> {}

export function RatingSubmit({
    className,
    children = "Submit Review",
    disabled: controlledDisabled,
    ...props
}: RatingSubmitProps) {
    const { disabled, handleSubmit, isSubmitted, value } = useRating();

    return (
        <Button
            type="button"
            onClick={() => handleSubmit()}
            disabled={controlledDisabled !== undefined ? controlledDisabled : disabled || value === 0 || isSubmitted}
            className={className}
            {...props}>
            {children}
        </Button>
    );
}

export interface RatingResetProps extends React.ComponentProps<typeof Button> {}

export function RatingReset({
    className,
    children = "Clear",
    ...props
}: RatingResetProps) {
    const { handleReset } = useRating();

    return (
        <Button
            type="button"
            variant="ghost"
            onClick={handleReset}
            className={className}
            {...props}>
            {children}
        </Button>
    );
}

export interface RatingSubmittedProps extends React.ComponentProps<"div"> {
    message?: string;
    onReset?: () => void;
}

export function RatingSubmitted({
    className,
    message = "Thank you for your feedback!",
    onReset,
    children,
    ...props
}: RatingSubmittedProps) {
    const { handleReset, isSubmitted, value } = useRating();

    if (!isSubmitted) return null;

    return (
        <motion.div
            data-slot="rating-submitted"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={containerTransition}
            className={cn(
                "flex flex-col items-center justify-center gap-2 py-4 text-center",
                className,
            )}
            {...props}>
            {children ?? (
                <>
                    <div className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-full">
                        <CheckIcon className="size-4" />
                    </div>
                    <div className="space-y-0.5">
                        <p className="text-sm font-medium">{message}</p>
                        <p className="text-muted-foreground text-xs">
                            Rated {value} out of 5 stars
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                            handleReset();
                            onReset?.();
                        }}
                        className="mt-1">
                        <RotateCcwIcon className="size-4" />
                        <span>Submit another</span>
                    </Button>
                </>
            )}
        </motion.div>
    );
}

export interface RatingProps {
    activeColorClassName?: string;
    allowClear?: boolean;
    children?: React.ReactNode;
    className?: string;
    defaultOpen?: boolean;
    defaultReview?: string;
    defaultValue?: number;
    disabled?: boolean;
    inactiveColorClassName?: string;
    max?: number;
    onOpenChange?: (open: boolean) => void;
    onReviewChange?: (review: string) => void;
    onSubmit?: (data: RatingSubmitData) => void;
    onValueChange?: (value: number) => void;
    open?: boolean;
    placeholder?: string;
    ratingLabels?: string[];
    readOnly?: boolean;
    review?: string;
    showLabel?: boolean;
    submitLabel?: string;
    submittedMessage?: string;
    uncollapseOnRate?: boolean;
    value?: number;
}

export function Rating({
    activeColorClassName,
    allowClear = false,
    children,
    className,
    defaultOpen,
    defaultReview = "",
    defaultValue = 0,
    disabled = false,
    inactiveColorClassName,
    max = 5,
    onOpenChange,
    onReviewChange,
    onSubmit,
    onValueChange,
    open,
    placeholder = "Tell us about your experience...",
    ratingLabels = ["Poor", "Fair", "Good", "Very Good", "Excellent"],
    readOnly = false,
    review,
    showLabel = true,
    submitLabel = "Submit Review",
    submittedMessage = "Thank you for your feedback!",
    uncollapseOnRate = true,
    value,
}: RatingProps) {
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
    const isControlledValue = value !== undefined;
    const currentValue = isControlledValue ? value : uncontrolledValue;

    const [hoverValue, setHoverValue] = React.useState(0);

    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen ?? (currentValue > 0));
    const isControlledOpen = open !== undefined;
    const isCurrentOpen = isControlledOpen ? open : uncontrolledOpen;

    const [uncontrolledReview, setUncontrolledReview] = React.useState(defaultReview);
    const isControlledReview = review !== undefined;
    const currentReview = isControlledReview ? review : uncontrolledReview;

    const [isSubmitted, setIsSubmitted] = React.useState(false);

    const setValue = (score: number) => {
        if (disabled || readOnly) return;
        const nextValue = allowClear && currentValue === score ? 0 : score;
        if (!isControlledValue) {
            setUncontrolledValue(nextValue);
        }
        onValueChange?.(nextValue);

        if (uncollapseOnRate && nextValue > 0) {
            if (!isControlledOpen) {
                setUncontrolledOpen(true);
            }
            onOpenChange?.(true);
        }
    };

    const handleSetOpen = (nextOpen: boolean) => {
        if (!isControlledOpen) {
            setUncontrolledOpen(nextOpen);
        }
        onOpenChange?.(nextOpen);
    };

    const handleSetReview = (text: string) => {
        if (!isControlledReview) {
            setUncontrolledReview(text);
        }
        onReviewChange?.(text);
    };

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (disabled || readOnly || currentValue === 0) return;
        onSubmit?.({
            rating: currentValue,
            review: currentReview,
        });
        setIsSubmitted(true);
    };

    const handleReset = () => {
        if (!isControlledValue) {
            setUncontrolledValue(0);
        }
        onValueChange?.(0);

        if (!isControlledReview) {
            setUncontrolledReview("");
        }
        onReviewChange?.("");

        if (!isControlledOpen) {
            setUncontrolledOpen(false);
        }
        onOpenChange?.(false);

        setIsSubmitted(false);
    };

    const contextValue = React.useMemo<RatingContextValue>(
        () => ({
            activeColorClassName,
            allowClear,
            disabled,
            handleReset,
            handleSubmit,
            hoverValue,
            inactiveColorClassName,
            isOpen: isCurrentOpen,
            isSubmitted,
            max,
            ratingLabels,
            readOnly,
            review: currentReview,
            setHoverValue,
            setIsOpen: handleSetOpen,
            setIsSubmitted,
            setReview: handleSetReview,
            setValue,
            showLabel,
            value: currentValue,
        }),
        [
            activeColorClassName,
            allowClear,
            currentReview,
            currentValue,
            disabled,
            hoverValue,
            inactiveColorClassName,
            isCurrentOpen,
            isSubmitted,
            max,
            ratingLabels,
            readOnly,
            showLabel,
        ],
    );

    return (
        <RatingContext.Provider value={contextValue}>
            <motion.div
                layout
                transition={containerTransition}
                data-slot="rating"
                className={cn("w-full space-y-2", className)}>
                {children ? (
                    children
                ) : isSubmitted ? (
                    <RatingSubmitted message={submittedMessage} />
                ) : (
                    <>
                        <div className="flex items-center justify-between gap-3">
                            <RatingStars />
                            {showLabel && <RatingValueLabel />}
                        </div>
                        <RatingContent>
                            <div className="space-y-3">
                                <RatingTextarea placeholder={placeholder} />
                                <div className="flex items-center justify-between gap-2">
                                    <RatingReset />
                                    <RatingSubmit>{submitLabel}</RatingSubmit>
                                </div>
                            </div>
                        </RatingContent>
                    </>
                )}
            </motion.div>
        </RatingContext.Provider>
    );
}
