import * as React from "react";
import {
    TokenInput as BaseTokenInput,
    TokenInputEditor as BaseTokenInputEditor,
    type TokenInputProps as BaseTokenInputProps,
    TokenInputToken as BaseTokenInputToken,
    TokenInputTokenRemove as BaseTokenInputTokenRemove,
    type TokenInputValue,
    createTokenInputController,
    defaultCodec,
    fromText,
    toLabel,
    toText,
} from "@ui-sdk/react/token-input";
import {
    TriggerMenu as BaseTriggerMenu,
    TriggerMenuContent as BaseTriggerMenuContent,
    TriggerMenuEmpty as BaseTriggerMenuEmpty,
    TriggerMenuHint as BaseTriggerMenuHint,
    TriggerMenuItem as BaseTriggerMenuItem,
    TriggerMenuList as BaseTriggerMenuList,
    TriggerMenuStatus as BaseTriggerMenuStatus,
    type TriggerMenuProps,
    createTriggerMenuController,
} from "@ui-sdk/react/trigger-menu";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

export {
    createTokenInputController,
    createTriggerMenuController,
    defaultCodec,
    fromText,
    toLabel,
    toText,
};
export type {
    TextEditorAdapter,
    TextRange,
    Token,
    TokenCodec,
    TokenDeletion,
    TokenInputApi,
    TokenInputChangeOptions,
    TokenInputController,
    TokenInputEditorState,
    TokenInputOptions,
    TokenInputPrimitive,
    TokenInputSubmitDetails,
    TokenInputTokenState,
    TokenInputValue,
    TokenInputValueChangeDetails,
    TokenInputValueChangeReason,
    TokenInsert,
    UndoStackOptions,
} from "@ui-sdk/react/token-input";
export type {
    TriggerArgument,
    TriggerBoundary,
    TriggerDefinition,
    TriggerItemsLoader,
    TriggerMatch,
    TriggerMenuContentProps,
    TriggerMenuContentState,
    TriggerMenuController,
    TriggerMenuData,
    TriggerMenuDataGroup,
    TriggerMenuDataItem,
    TriggerMenuEmptyState,
    TriggerMenuHintState,
    TriggerMenuItemProps,
    TriggerMenuItemState,
    TriggerMenuOpenChangeReason,
    TriggerMenuOptions,
    TriggerMenuQueryChangeReason,
    TriggerMenuSelectDetails,
    TriggerMenuStatusState,
} from "@ui-sdk/react/trigger-menu";

interface TokenInputContextValue {
    controller: ReturnType<typeof createTokenInputController>;
}

const TokenInputContext = React.createContext<TokenInputContextValue | null>(null);

interface TokenItemContextValue {
    requestRemove: () => void;
}

const TokenItemContext = React.createContext<TokenItemContextValue | null>(null);

export interface TokenInputProps extends BaseTokenInputProps {
    className?: string;
}

export function TokenInput({ className, children, controller, ...props }: TokenInputProps) {
    const internalController = React.useMemo(() => createTokenInputController(), []);
    const activeController = controller ?? internalController;

    return (
        <TokenInputContext.Provider value={{ controller: activeController }}>
            <div
                className={cn(
                    "group/token-input relative flex w-full flex-col rounded-xl border bg-card",
                    className
                )}
            >
                <BaseTokenInput controller={activeController} {...props}>
                    {children}
                </BaseTokenInput>
            </div>
        </TokenInputContext.Provider>
    );
}

export type TokenInputEditorProps = React.ComponentProps<typeof BaseTokenInputEditor>;

export function TokenInputEditor({ className, ...props }: TokenInputEditorProps) {
    return (
        <BaseTokenInputEditor
            className={cn(
                "min-h-48 w-full px-3.5 py-3 text-sm leading-relaxed outline-none whitespace-pre-wrap break-words",
                "data-empty:before:pointer-events-none data-empty:before:text-muted-foreground data-empty:before:content-[attr(aria-placeholder)]",
                "data-disabled:cursor-not-allowed data-disabled:opacity-50",
                className
            )}
            {...props}
        />
    );
}

export type TokenInputTokenProps = React.ComponentProps<typeof BaseTokenInputToken>;

export function TokenInputToken({ className, ...props }: TokenInputTokenProps) {
    const tokenInputContext = React.useContext(TokenInputContext);
    const [isRemoving, setIsRemoving] = React.useState(false);
    const removeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

    React.useEffect(() => {
        return () => {
            if (removeTimerRef.current) {
                clearTimeout(removeTimerRef.current);
            }
        };
    }, []);

    return (
        <BaseTokenInputToken
            {...props}
            render={(
                {
                    children: tokenChildren,
                    className: tokenClassName,
                    onAnimationStart: _onAnimationStart,
                    onDrag: _onDrag,
                    onDragEnd: _onDragEnd,
                    onDragStart: _onDragStart,
                    style: _style,
                    ...tokenProps
                },
                state
            ) => {
                const requestRemove = () => {
                    if (isRemoving) return;
                    const tokenId = state.token.id;
                    if (!tokenId || !tokenInputContext) return;
                    setIsRemoving(true);
                    removeTimerRef.current = setTimeout(() => {
                        const current = tokenInputContext.controller.getValue();
                        const idx = current.findIndex(
                            (seg) => typeof seg !== "string" && seg.id === tokenId
                        );
                        if (idx === -1) {
                            tokenInputContext.controller.removeToken(tokenId);
                            return;
                        }
                        const withoutToken = current.filter((_, index) => index !== idx);
                        const merged: TokenInputValue = [];
                        for (const seg of withoutToken) {
                            const prev = merged[merged.length - 1];
                            if (typeof seg === "string" && typeof prev === "string") {
                                merged[merged.length - 1] =
                                    prev.endsWith(" ") && seg.startsWith(" ")
                                        ? prev + seg.slice(1)
                                        : prev + seg;
                            } else {
                                merged.push(seg);
                            }
                        }
                        if (
                            idx === 0 &&
                            typeof merged[0] === "string" &&
                            merged[0].startsWith(" ")
                        ) {
                            merged[0] = merged[0].slice(1);
                        }
                        tokenInputContext.controller.setValue(merged, {
                            reason: "remove-press",
                        });
                    }, 180);
                };

                return (
                    <TokenItemContext.Provider value={{ requestRemove }}>
                        <motion.span
                            initial={{ opacity: 0, x: 8 }}
                            animate={isRemoving ? { opacity: 0, x: 8 } : { opacity: 1, x: 0 }}
                            whileHover={!isRemoving ? { opacity: 0.75 } : undefined}
                            transition={{ duration: 0.2, ease: "easeInOut" }}
                            className={cn(
                                "mx-0.5 inline-flex cursor-pointer items-center gap-1 rounded-md border bg-muted/80 px-1.5 py-0.5 align-baseline text-xs font-medium",
                                "data-selected:border-ring data-selected:bg-muted data-selected:ring-1 data-selected:ring-ring/40",
                                "data-pending:animate-pulse data-pending:opacity-75",
                                "data-unresolved:border-destructive/50 data-unresolved:bg-destructive/10",
                                typeof tokenClassName === "string" ? tokenClassName : undefined,
                                typeof className === "string" ? className : undefined
                            )}
                            {...tokenProps}
                        >
                            {tokenChildren}
                        </motion.span>
                    </TokenItemContext.Provider>
                );
            }}
        />
    );
}

export type TokenInputTokenRemoveProps = React.ComponentProps<typeof BaseTokenInputTokenRemove>;

export function TokenInputTokenRemove({
    className,
    children,
    onClick,
    onPointerDown,
    ...props
}: TokenInputTokenRemoveProps) {
    const tokenItemContext = React.useContext(TokenItemContext);

    return (
        <BaseTokenInputTokenRemove
            className={cn(
                "inline-flex size-3.5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground",
                className
            )}
            onPointerDown={(event) => {
                onPointerDown?.(event);
                if (!event.defaultPrevented && tokenItemContext) {
                    event.preventDefault();
                }
            }}
            onClick={(event) => {
                onClick?.(event);
                if (!event.defaultPrevented && tokenItemContext) {
                    event.preventDefault();
                    tokenItemContext.requestRemove();
                }
            }}
            {...props}
        >
            {children}
        </BaseTokenInputTokenRemove>
    );
}

export function TokenInputTriggerMenu<T = string>(props: TriggerMenuProps<T>) {
    return <BaseTriggerMenu {...props} />;
}

export type TokenInputTriggerMenuContentProps = React.ComponentProps<
    typeof BaseTriggerMenuContent
>;

export function TokenInputTriggerMenuContent({
    className,
    sideOffset = 6,
    ...props
}: TokenInputTriggerMenuContentProps) {
    return (
        <BaseTriggerMenuContent
            sideOffset={sideOffset}
            className={cn(
                "z-50 min-w-60 max-w-80 overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground origin-(--transform-origin) transition-[opacity,scale] duration-150",
                "data-starting-style:scale-96 data-starting-style:opacity-0",
                "data-ending-style:scale-96 data-ending-style:opacity-0",
                "motion-reduce:transition-none",
                className
            )}
            {...props}
        />
    );
}

export type TokenInputTriggerMenuListProps = React.ComponentProps<
    typeof BaseTriggerMenuList
>;

export function TokenInputTriggerMenuList({
    className,
    ...props
}: TokenInputTriggerMenuListProps) {
    return (
        <BaseTriggerMenuList
            className={cn(
                "custom-scrollbar flex max-h-60 flex-col gap-0.5 overflow-y-auto",
                className
            )}
            {...props}
        />
    );
}

export function TokenInputTriggerMenuItem<T = string>({
    className,
    ...props
}: React.ComponentProps<typeof BaseTriggerMenuItem<T>>) {
    return (
        <BaseTriggerMenuItem
            className={cn(
                "flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-sm outline-none transition-colors",
                "data-highlighted:bg-muted",
                "data-disabled:pointer-events-none data-disabled:opacity-50",
                className
            )}
            {...props}
        />
    );
}

export type TokenInputTriggerMenuEmptyProps = React.ComponentProps<
    typeof BaseTriggerMenuEmpty
>;

export function TokenInputTriggerMenuEmpty({
    className,
    ...props
}: TokenInputTriggerMenuEmptyProps) {
    return (
        <BaseTriggerMenuEmpty
            className={cn(
                "hidden px-2.5 py-3 text-center text-xs text-muted-foreground data-empty:block",
                className
            )}
            {...props}
        />
    );
}

export type TokenInputTriggerMenuStatusProps = React.ComponentProps<
    typeof BaseTriggerMenuStatus
>;

export function TokenInputTriggerMenuStatus({
    className,
    ...props
}: TokenInputTriggerMenuStatusProps) {
    return <BaseTriggerMenuStatus className={cn("sr-only", className)} {...props} />;
}

export type TokenInputTriggerMenuHintProps = React.ComponentProps<
    typeof BaseTriggerMenuHint
>;

export function TokenInputTriggerMenuHint({
    className,
    ...props
}: TokenInputTriggerMenuHintProps) {
    return (
        <BaseTriggerMenuHint
            className={cn("pointer-events-none text-muted-foreground/60", className)}
            {...props}
        />
    );
}
