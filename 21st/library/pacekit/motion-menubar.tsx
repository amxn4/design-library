import * as React from "react";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Menubar as MenubarPrimitive } from "@base-ui/react/menubar";
import { CheckIcon, ChevronRightIcon } from "lucide-react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

interface MenubarTransitionContextType {
  /** Called by MenubarMenu when a menu opens. Pass the trigger element to measure position. */
  notifyMenuOpen: (triggerElement: HTMLElement | null) => {
    isCrossTransition: boolean;
    direction: number;
  };
  /** Called by MenubarMenu when a menu closes. Pass the trigger element to store position. */
  notifyMenuClose: (triggerElement: HTMLElement | null) => void;
  /** Whether the current open is a cross-menu transition */
  isCrossTransitionRef: React.RefObject<boolean>;
  /** Direction of the transition: -1 (left), 1 (right), 0 (none) */
  directionRef: React.RefObject<number>;
}

const MenubarTransitionContext =
  React.createContext<MenubarTransitionContextType | null>(null);

interface MenubarTriggerHighlightContextType {
  highlightLayoutId: string;
  activeTriggerId: string | null;
  hasActiveTrigger: boolean;
  setActiveTrigger: (id: string) => void;
  clearActiveTriggerWithDelay: () => void;
}

const MenubarTriggerHighlightContext =
  React.createContext<MenubarTriggerHighlightContextType | null>(null);

interface MenubarHighlightContextType {
  highlightLayoutId: string;
  activeItemId: string | null;
  setActiveItem: (id: string) => void;
  clearActiveItemWithDelay: () => void;
}

const MenubarHighlightContext =
  React.createContext<MenubarHighlightContextType | null>(null);

export interface MenubarProps extends MenubarPrimitive.Props {}

function Menubar({ className, children, ...props }: MenubarProps) {
  const generatedLayoutId = React.useId();
  const [activeTriggerId, setActiveTriggerId] = React.useState<string | null>(
    null,
  );
  const [hasActiveTrigger, setHasActiveTrigger] = React.useState(false);
  const triggerTimeoutRef = React.useRef<any>(null);

  const setActiveTrigger = React.useCallback((id: string) => {
    if (triggerTimeoutRef.current) clearTimeout(triggerTimeoutRef.current);
    setActiveTriggerId(id);
    setHasActiveTrigger(true);
  }, []);

  const clearActiveTriggerWithDelay = React.useCallback(() => {
    if (triggerTimeoutRef.current) clearTimeout(triggerTimeoutRef.current);
    triggerTimeoutRef.current = setTimeout(() => {
      setActiveTriggerId(null);
      setHasActiveTrigger(false);
    }, 180);
  }, []);

  const triggerHighlightValue = React.useMemo(
    () => ({
      highlightLayoutId: generatedLayoutId,
      activeTriggerId,
      hasActiveTrigger,
      setActiveTrigger,
      clearActiveTriggerWithDelay,
    }),
    [
      generatedLayoutId,
      activeTriggerId,
      hasActiveTrigger,
      setActiveTrigger,
      clearActiveTriggerWithDelay,
    ],
  );

  // --- Cross-menu transition tracking ---
  const lastTriggerXRef = React.useRef<number | null>(null);
  const pendingCloseXRef = React.useRef<number | null>(null);
  const isCrossTransitionRef = React.useRef(false);
  const directionRef = React.useRef(0);
  const clearPendingCloseTimerRef = React.useRef<any>(null);

  const notifyMenuOpen = React.useCallback(
    (triggerElement: HTMLElement | null) => {
      if (clearPendingCloseTimerRef.current) {
        clearTimeout(clearPendingCloseTimerRef.current);
        clearPendingCloseTimerRef.current = null;
      }

      const triggerX = triggerElement?.getBoundingClientRect().left ?? null;

      if (pendingCloseXRef.current !== null && triggerX !== null) {
        // A menu was recently closed - this is a cross-transition
        isCrossTransitionRef.current = true;
        directionRef.current =
          triggerX > pendingCloseXRef.current
            ? 1
            : triggerX < pendingCloseXRef.current
              ? -1
              : 0;
      } else {
        isCrossTransitionRef.current = false;
        directionRef.current = 0;
      }

      pendingCloseXRef.current = null;
      if (triggerX !== null) lastTriggerXRef.current = triggerX;

      return {
        isCrossTransition: isCrossTransitionRef.current,
        direction: directionRef.current,
      };
    },
    [],
  );

  const notifyMenuClose = React.useCallback(
    (triggerElement: HTMLElement | null) => {
      const triggerX =
        triggerElement?.getBoundingClientRect().left ?? lastTriggerXRef.current;
      pendingCloseXRef.current = triggerX;

      // Clear pending close after a short window - if no new menu opens, it's not a cross-transition
      clearPendingCloseTimerRef.current = setTimeout(() => {
        pendingCloseXRef.current = null;
        isCrossTransitionRef.current = false;
        directionRef.current = 0;
      }, 200);
    },
    [],
  );

  const transitionValue = React.useMemo(
    () => ({
      notifyMenuOpen,
      notifyMenuClose,
      isCrossTransitionRef,
      directionRef,
    }),
    [notifyMenuOpen, notifyMenuClose],
  );

  return (
    <MenubarTransitionContext.Provider value={transitionValue}>
      <MenubarTriggerHighlightContext.Provider value={triggerHighlightValue}>
        <MenubarPrimitive
          data-slot="menubar"
          className={cn(
            "bg-background flex h-9 items-center gap-1 rounded-md border p-1 shadow-xs outline-none select-none",
            className,
          )}
          onPointerLeave={clearActiveTriggerWithDelay}
          {...props}
        >
          {children}
        </MenubarPrimitive>
      </MenubarTriggerHighlightContext.Provider>
    </MenubarTransitionContext.Provider>
  );
}

export interface MenubarMenuProps extends MenuPrimitive.Root.Props {}

/** Context to pass the trigger element ref from MenubarTrigger to MenubarMenu */
interface MenubarMenuTriggerRefContextType {
  triggerRef: React.RefObject<HTMLElement | null>;
  setTriggerElement: (el: HTMLElement | null) => void;
}

const MenubarMenuTriggerRefContext =
  React.createContext<MenubarMenuTriggerRefContextType | null>(null);

function MenubarMenu({ onOpenChange, ...props }: MenubarMenuProps) {
  const transitionContext = React.useContext(MenubarTransitionContext);

  const triggerRef = React.useRef<HTMLElement | null>(null);
  const setTriggerElement = React.useCallback((el: HTMLElement | null) => {
    triggerRef.current = el;
  }, []);

  const triggerRefValue = React.useMemo(
    () => ({ triggerRef, setTriggerElement }),
    [setTriggerElement],
  );

  const handleOpenChange = React.useCallback(
    (open: boolean, eventDetails: any) => {
      if (open) {
        transitionContext?.notifyMenuOpen(triggerRef.current);
      } else {
        transitionContext?.notifyMenuClose(triggerRef.current);
      }
      onOpenChange?.(open, eventDetails);
    },
    [transitionContext, onOpenChange],
  );

  return (
    <MenubarMenuTriggerRefContext.Provider value={triggerRefValue}>
      <MenuPrimitive.Root
        data-slot="menubar-menu"
        onOpenChange={handleOpenChange}
        {...props}
      />
    </MenubarMenuTriggerRefContext.Provider>
  );
}

function MenubarPortal({ ...props }: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal data-slot="menubar-portal" {...props} />;
}

export interface MenubarTriggerProps extends MenuPrimitive.Trigger.Props {}

function MenubarTrigger({
  className,
  children,
  ...props
}: MenubarTriggerProps) {
  const highlightContext = React.useContext(MenubarTriggerHighlightContext);
  const menuTriggerRefContext = React.useContext(MenubarMenuTriggerRefContext);
  const triggerId = React.useId();

  return (
    <MenuPrimitive.Trigger
      data-slot="menubar-trigger"
      nativeButton={false}
      {...props}
      render={(triggerProps, state) => {
        const isCurrentActive = highlightContext?.activeTriggerId === triggerId;
        const canGlide = highlightContext?.hasActiveTrigger;

        return (
          <motion.div
            {...triggerProps}
            ref={(el: HTMLDivElement | null) => {
              (triggerProps as any).ref?.(el);
              menuTriggerRefContext?.setTriggerElement(el);
            }}
            onPointerEnter={(e: any) => {
              triggerProps.onPointerEnter?.(e);
              highlightContext?.setActiveTrigger(triggerId);
            }}
            onFocus={(e: any) => {
              triggerProps.onFocus?.(e);
              highlightContext?.setActiveTrigger(triggerId);
            }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
              "relative flex cursor-default items-center rounded-sm px-2 py-1 text-sm font-medium outline-hidden select-none",
              (state.open || isCurrentActive) && "text-accent-foreground",
              className,
            )}
          >
            {isCurrentActive && highlightContext?.highlightLayoutId ? (
              canGlide ? (
                <motion.div
                  layoutId={highlightContext.highlightLayoutId}
                  className="bg-muted pointer-events-none absolute inset-0 z-0 rounded-sm"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                />
              ) : (
                <motion.div
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 1 }}
                  transition={{ duration: 0.12 }}
                  className="bg-muted pointer-events-none absolute inset-0 z-0 rounded-sm"
                />
              )
            ) : state.open ? (
              <div className="bg-muted pointer-events-none absolute inset-0 z-0 rounded-sm" />
            ) : null}
            <span className="relative z-10 flex items-center gap-1">
              {children}
            </span>
          </motion.div>
        );
      }}
    />
  );
}

export interface MenubarContentProps
  extends
    MenuPrimitive.Popup.Props,
    Pick<
      MenuPrimitive.Positioner.Props,
      "align" | "alignOffset" | "side" | "sideOffset"
    > {}

function MenubarContent({
  align = "start",
  alignOffset = -4,
  side = "bottom",
  sideOffset = 8,
  className,
  children,
  ...props
}: MenubarContentProps) {
  const parentHighlightContext = React.useContext(MenubarHighlightContext);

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

  const highlightValue: MenubarHighlightContextType =
    parentHighlightContext ?? {
      highlightLayoutId,
      activeItemId,
      setActiveItem,
      clearActiveItemWithDelay,
    };

  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="isolate z-500 outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot="menubar-content"
          {...props}
          className={cn(
            "bg-popover text-popover-foreground ring-foreground/10 z-50 flex min-w-36 origin-(--transform-origin) flex-col gap-0.5 overflow-x-hidden overflow-y-auto rounded-md p-1 shadow-md ring-1 outline-none",
            "transition-[opacity,transform,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "data-starting-style:-translate-y-1.5 data-starting-style:scale-96 data-starting-style:opacity-0",
            "data-ending-style:-translate-y-1.5 data-ending-style:scale-96 data-ending-style:opacity-0 data-ending-style:duration-150",
            className,
          )}
        >
          <MenubarHighlightContext.Provider value={highlightValue}>
            <div onPointerLeave={clearActiveItemWithDelay} className="contents">
              {children}
            </div>
          </MenubarHighlightContext.Provider>
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

function MenubarGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="menubar-group" {...props} />;
}

function MenubarLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.Group>
      <MenuPrimitive.GroupLabel
        data-slot="menubar-label"
        data-inset={inset}
        className={cn(
          "text-muted-foreground px-2 py-1.5 text-xs font-medium select-none data-inset:pl-8",
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Group>
  );
}

export interface MenubarItemProps extends MenuPrimitive.Item.Props {
  inset?: boolean;
  variant?: "default" | "destructive";
}

function MenubarItem({
  className,
  inset,
  variant = "default",
  children,
  ...props
}: MenubarItemProps) {
  const highlightContext = React.useContext(MenubarHighlightContext);
  const itemId = React.useId();

  return (
    <MenuPrimitive.Item
      data-slot="menubar-item"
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
              "group/menubar-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-inset:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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

function MenubarSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="menubar-sub" {...props} />;
}

export interface MenubarSubTriggerProps
  extends MenuPrimitive.SubmenuTrigger.Props {
  inset?: boolean;
}

function MenubarSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenubarSubTriggerProps) {
  const highlightContext = React.useContext(MenubarHighlightContext);
  const itemId = React.useId();

  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="menubar-sub-trigger"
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
              "group/menubar-sub-trigger relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-inset:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              (state.highlighted || state.open || isCurrentActive) &&
                "text-accent-foreground",
              className,
            )}
            {...props}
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
            <span className="relative z-10 flex w-full items-center gap-2">
              {children}
            </span>
            <ChevronRightIcon className="relative z-10 ml-auto" />
          </motion.div>
        );
      }}
    />
  );
}

function MenubarSubContent({
  align = "start",
  alignOffset = -3,
  side = "right",
  sideOffset = 4,
  className,
  ...props
}: React.ComponentProps<typeof MenubarContent>) {
  return (
    <MenubarContent
      data-slot="menubar-sub-content"
      className={cn("w-auto min-w-[120px] shadow-lg", className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  );
}

export interface MenubarCheckboxItemProps
  extends MenuPrimitive.CheckboxItem.Props {}

function MenubarCheckboxItem({
  className,
  children,
  checked,
  ...props
}: MenubarCheckboxItemProps) {
  const highlightContext = React.useContext(MenubarHighlightContext);
  const itemId = React.useId();

  return (
    <MenuPrimitive.CheckboxItem
      data-slot="menubar-checkbox-item"
      className={cn(
        "group/menubar-checkbox-item relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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
              "group/menubar-checkbox-item relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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
            <span
              className="pointer-events-none absolute left-2 z-10 flex size-4 items-center justify-center [&_svg:not([class*='size-'])]:size-4"
              data-slot="menubar-checkbox-item-indicator"
            >
              <MenuPrimitive.CheckboxItemIndicator>
                <motion.span
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className="flex items-center justify-center"
                >
                  <CheckIcon />
                </motion.span>
              </MenuPrimitive.CheckboxItemIndicator>
            </span>
            <span className="relative z-10 flex items-center gap-2">
              {children}
            </span>
          </motion.div>
        );
      }}
    />
  );
}

function MenubarRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return (
    <MenuPrimitive.RadioGroup data-slot="menubar-radio-group" {...props} />
  );
}

export interface MenubarRadioItemProps extends MenuPrimitive.RadioItem.Props {}

function MenubarRadioItem({
  className,
  children,
  ...props
}: MenubarRadioItemProps) {
  const highlightContext = React.useContext(MenubarHighlightContext);
  const itemId = React.useId();

  return (
    <MenuPrimitive.RadioItem
      data-slot="menubar-radio-item"
      className={cn(
        "group/menubar-radio-item relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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
              "group/menubar-radio-item relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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
            <span
              className="pointer-events-none absolute left-2 z-10 flex size-4 items-center justify-center [&_svg:not([class*='size-'])]:size-4"
              data-slot="menubar-radio-item-indicator"
            >
              <MenuPrimitive.RadioItemIndicator>
                <motion.span
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className="flex items-center justify-center"
                >
                  <CheckIcon />
                </motion.span>
              </MenuPrimitive.RadioItemIndicator>
            </span>
            <span className="relative z-10 flex items-center gap-2">
              {children}
            </span>
          </motion.div>
        );
      }}
    />
  );
}

function MenubarSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="menubar-separator"
      className={cn("bg-border -mx-1 my-1 h-px", className)}
      {...props}
    />
  );
}

function MenubarShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menubar-shortcut"
      className={cn(
        "text-muted-foreground group-hover/menubar-item:text-accent-foreground ml-auto text-xs tracking-widest",
        className,
      )}
      {...props}
    />
  );
}

export {
  Menubar,
  MenubarPortal,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarGroup,
  MenubarSeparator,
  MenubarLabel,
  MenubarItem,
  MenubarShortcut,
  MenubarCheckboxItem,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSub,
  MenubarSubTrigger,
  MenubarSubContent,
};

export default Menubar;
