import * as React from "react";

import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { CheckIcon, ChevronRightIcon } from "lucide-react";
import { AnimatePresence, type Transition, motion } from "motion/react";

import { cn } from "@/lib/utils";

interface ContextMenuHighlightContextType {
  highlightLayoutId: string;
  activeItemId: string | null;
  setActiveItem: (id: string) => void;
  clearActiveItemWithDelay: () => void;
}

const ContextMenuHighlightContext =
  React.createContext<ContextMenuHighlightContextType | null>(null);

export interface ContextMenuProps extends ContextMenuPrimitive.Root.Props {}

function ContextMenu({ ...props }: ContextMenuProps) {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />;
}

function ContextMenuPortal({ ...props }: ContextMenuPrimitive.Portal.Props) {
  return (
    <ContextMenuPrimitive.Portal data-slot="context-menu-portal" {...props} />
  );
}

function ContextMenuTrigger({
  className,
  ...props
}: ContextMenuPrimitive.Trigger.Props) {
  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      className={cn("select-none", className)}
      {...props}
    />
  );
}

export interface ContextMenuContentProps
  extends
    ContextMenuPrimitive.Popup.Props,
    Pick<
      ContextMenuPrimitive.Positioner.Props,
      "align" | "alignOffset" | "side" | "sideOffset"
    > {
  transition?: Transition;
}

function ContextMenuContent({
  align = "start",
  alignOffset = 4,
  side = "right",
  sideOffset = 0,
  transition = { type: "spring", stiffness: 380, damping: 26, mass: 0.8 },
  className,
  children,
  ...props
}: ContextMenuContentProps) {
  const parentHighlightContext = React.useContext(ContextMenuHighlightContext);

  const generatedLayoutId = React.useId();
  const highlightLayoutId =
    parentHighlightContext?.highlightLayoutId ?? generatedLayoutId;

  const [localActiveItemId, setLocalActiveItemId] = React.useState<
    string | null
  >(null);
  const timeoutRef = React.useRef<any>(null);

  const setActiveItem =
    parentHighlightContext?.setActiveItem ??
    React.useCallback((id: string) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setLocalActiveItemId(id);
    }, []);

  const clearActiveItemWithDelay =
    parentHighlightContext?.clearActiveItemWithDelay ??
    React.useCallback(() => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setLocalActiveItemId(null);
      }, 180);
    }, []);

  const activeItemId = parentHighlightContext
    ? parentHighlightContext.activeItemId
    : localActiveItemId;

  const highlightValue: ContextMenuHighlightContextType =
    parentHighlightContext ?? {
      highlightLayoutId,
      activeItemId,
      setActiveItem,
      clearActiveItemWithDelay,
    };

  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner
        className="isolate z-50 outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <ContextMenuPrimitive.Popup
          data-slot="context-menu-content"
          {...props}
          render={(popupProps, state) => (
            <AnimatePresence initial={false}>
              {state.open && (
                <motion.div
                  {...popupProps}
                  key="context-menu-content"
                  initial={{
                    opacity: 0,
                    scale: 0.94,
                    y: side === "bottom" ? -8 : side === "top" ? 8 : 0,
                    x: side === "right" ? -8 : side === "left" ? 8 : 0,
                  }}
                  animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
                  exit={{
                    opacity: 0,
                    scale: 0.94,
                    y: side === "bottom" ? -6 : side === "top" ? 6 : 0,
                    x: side === "right" ? -6 : side === "left" ? 6 : 0,
                  }}
                  transition={transition}
                  className={cn(
                    "ring-foreground/10 bg-popover text-popover-foreground z-50 max-h-(--available-height) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-md p-1 shadow-md ring-1 outline-none",
                    className,
                  )}
                >
                  <ContextMenuHighlightContext.Provider value={highlightValue}>
                    <div
                      onPointerLeave={clearActiveItemWithDelay}
                      className="contents"
                    >
                      {children}
                    </div>
                  </ContextMenuHighlightContext.Provider>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  );
}

function ContextMenuGroup({ ...props }: ContextMenuPrimitive.Group.Props) {
  return (
    <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />
  );
}

function ContextMenuLabel({
  className,
  inset,
  ...props
}: ContextMenuPrimitive.GroupLabel.Props & {
  inset?: boolean;
}) {
  return (
    <ContextMenuPrimitive.Group>
      <ContextMenuPrimitive.GroupLabel
        data-slot="context-menu-label"
        data-inset={inset}
        className={cn(
          "text-muted-foreground px-2 py-1.5 text-xs font-medium data-inset:pl-8",
          className,
        )}
        {...props}
      />
    </ContextMenuPrimitive.Group>
  );
}

export interface ContextMenuItemProps extends ContextMenuPrimitive.Item.Props {
  inset?: boolean;
  variant?: "default" | "destructive";
}

function ContextMenuItem({
  className,
  inset,
  variant = "default",
  children,
  ...props
}: ContextMenuItemProps) {
  const highlightContext = React.useContext(ContextMenuHighlightContext);
  const itemId = React.useId();

  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-inset={inset}
      data-variant={variant}
      {...props}
      render={(itemProps, state) => {
        const isCurrentActive = highlightContext?.activeItemId === itemId;

        return (
          <motion.div
            {...itemProps}
            onPointerEnter={(e: any) => {
              itemProps.onPointerEnter?.(e);
              highlightContext?.setActiveItem(itemId);
            }}
            onFocus={(e: any) => {
              itemProps.onFocus?.(e);
              highlightContext?.setActiveItem(itemId);
            }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
              "group/context-menu-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-inset:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              (state.highlighted || isCurrentActive) &&
                (variant === "destructive"
                  ? "text-destructive"
                  : "text-accent-foreground"),
              className,
            )}
          >
            {isCurrentActive && highlightContext?.highlightLayoutId && (
              <motion.div
                layoutId={highlightContext.highlightLayoutId}
                className={cn(
                  "pointer-events-none absolute inset-0 z-0 rounded-sm",
                  variant === "destructive"
                    ? "bg-destructive/10 dark:bg-destructive/20"
                    : "bg-accent",
                )}
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
              />
            )}
            <span className="relative z-10 flex w-full items-center gap-2">
              {children}
            </span>
          </motion.div>
        );
      }}
    />
  );
}

function ContextMenuSub({ ...props }: ContextMenuPrimitive.SubmenuRoot.Props) {
  return (
    <ContextMenuPrimitive.SubmenuRoot data-slot="context-menu-sub" {...props} />
  );
}

export interface ContextMenuSubTriggerProps
  extends ContextMenuPrimitive.SubmenuTrigger.Props {
  inset?: boolean;
}

function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: ContextMenuSubTriggerProps) {
  const highlightContext = React.useContext(ContextMenuHighlightContext);
  const itemId = React.useId();

  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      data-inset={inset}
      {...props}
      render={(triggerProps, state) => {
        const isCurrentActive = highlightContext?.activeItemId === itemId;

        return (
          <motion.div
            {...triggerProps}
            onPointerEnter={(e: any) => {
              triggerProps.onPointerEnter?.(e);
              highlightContext?.setActiveItem(itemId);
            }}
            onFocus={(e: any) => {
              triggerProps.onFocus?.(e);
              highlightContext?.setActiveItem(itemId);
            }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
              "group/context-menu-sub-trigger relative flex cursor-default items-center rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-inset:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              (state.highlighted || state.open || isCurrentActive) &&
                "text-accent-foreground",
              className,
            )}
          >
            {isCurrentActive && highlightContext?.highlightLayoutId ? (
              <motion.div
                layoutId={highlightContext.highlightLayoutId}
                className="bg-accent pointer-events-none absolute inset-0 z-0 rounded-sm"
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
              />
            ) : state.open ? (
              <div className="bg-accent/60 pointer-events-none absolute inset-0 z-0 rounded-sm" />
            ) : null}
            <span className="relative z-10 flex w-full items-center">
              {children}
            </span>
            <ChevronRightIcon className="relative z-10 ml-auto" />
          </motion.div>
        );
      }}
    />
  );
}

function ContextMenuSubContent({
  align = "start",
  alignOffset = -3,
  side = "right",
  sideOffset = 4,
  className,
  ...props
}: React.ComponentProps<typeof ContextMenuContent>) {
  return (
    <ContextMenuContent
      data-slot="context-menu-sub-content"
      className={cn("w-auto min-w-[140px] shadow-lg", className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  );
}

export interface ContextMenuCheckboxItemProps
  extends ContextMenuPrimitive.CheckboxItem.Props {}

function ContextMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: ContextMenuCheckboxItemProps) {
  const highlightContext = React.useContext(ContextMenuHighlightContext);
  const itemId = React.useId();

  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      className={cn(
        "group/context-menu-checkbox-item relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      checked={checked}
      {...props}
      render={(itemProps, state) => {
        const isCurrentActive = highlightContext?.activeItemId === itemId;

        return (
          <motion.div
            {...itemProps}
            onPointerEnter={(e: any) => {
              itemProps.onPointerEnter?.(e);
              highlightContext?.setActiveItem(itemId);
            }}
            onFocus={(e: any) => {
              itemProps.onFocus?.(e);
              highlightContext?.setActiveItem(itemId);
            }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
              "group/context-menu-checkbox-item relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              (state.highlighted || isCurrentActive) &&
                "text-accent-foreground",
              className,
            )}
          >
            {isCurrentActive && highlightContext?.highlightLayoutId && (
              <motion.div
                layoutId={highlightContext.highlightLayoutId}
                className="bg-accent pointer-events-none absolute inset-0 z-0 rounded-sm"
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {children}
            </span>
            <span
              className="pointer-events-none absolute right-2 z-10 flex items-center justify-center"
              data-slot="context-menu-checkbox-item-indicator"
            >
              <ContextMenuPrimitive.CheckboxItemIndicator>
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className="flex items-center justify-center"
                >
                  <CheckIcon />
                </motion.span>
              </ContextMenuPrimitive.CheckboxItemIndicator>
            </span>
          </motion.div>
        );
      }}
    />
  );
}

function ContextMenuRadioGroup({
  ...props
}: ContextMenuPrimitive.RadioGroup.Props) {
  return (
    <ContextMenuPrimitive.RadioGroup
      data-slot="context-menu-radio-group"
      {...props}
    />
  );
}

export interface ContextMenuRadioItemProps
  extends ContextMenuPrimitive.RadioItem.Props {}

function ContextMenuRadioItem({
  className,
  children,
  ...props
}: ContextMenuRadioItemProps) {
  const highlightContext = React.useContext(ContextMenuHighlightContext);
  const itemId = React.useId();

  return (
    <ContextMenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      className={cn(
        "group/context-menu-radio-item relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
      render={(itemProps, state) => {
        const isCurrentActive = highlightContext?.activeItemId === itemId;

        return (
          <motion.div
            {...itemProps}
            onPointerEnter={(e: any) => {
              itemProps.onPointerEnter?.(e);
              highlightContext?.setActiveItem(itemId);
            }}
            onFocus={(e: any) => {
              itemProps.onFocus?.(e);
              highlightContext?.setActiveItem(itemId);
            }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
              "group/context-menu-radio-item relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              (state.highlighted || isCurrentActive) &&
                "text-accent-foreground",
              className,
            )}
          >
            {isCurrentActive && highlightContext?.highlightLayoutId && (
              <motion.div
                layoutId={highlightContext.highlightLayoutId}
                className="bg-accent pointer-events-none absolute inset-0 z-0 rounded-sm"
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              {children}
            </span>
            <span
              className="pointer-events-none absolute right-2 z-10 flex items-center justify-center"
              data-slot="context-menu-radio-item-indicator"
            >
              <ContextMenuPrimitive.RadioItemIndicator>
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className="flex items-center justify-center"
                >
                  <CheckIcon />
                </motion.span>
              </ContextMenuPrimitive.RadioItemIndicator>
            </span>
          </motion.div>
        );
      }}
    />
  );
}

function ContextMenuSeparator({
  className,
  ...props
}: ContextMenuPrimitive.Separator.Props) {
  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={cn("bg-border -mx-1 my-1 h-px", className)}
      {...props}
    />
  );
}

function ContextMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="context-menu-shortcut"
      className={cn(
        "text-muted-foreground group-focus/context-menu-item:text-accent-foreground ml-auto text-xs tracking-widest",
        className,
      )}
      {...props}
    />
  );
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuGroup,
  ContextMenuPortal,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuRadioGroup,
};

export default ContextMenu;
