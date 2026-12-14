import * as React from "react";

import { Combobox as ComboboxPrimitive } from "@base-ui/react";
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react";
import { AnimatePresence, type Transition, motion } from "motion/react";

import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

interface ComboboxHighlightContextType {
  highlightLayoutId: string;
  activeItemId: string | null;
  setActiveItem: (id: string) => void;
  clearActiveItemWithDelay: () => void;
}

const ComboboxHighlightContext =
  React.createContext<ComboboxHighlightContextType | null>(null);

export type ComboboxProps<
  ItemValue = any,
  Multiple extends boolean = boolean,
> = ComboboxPrimitive.Root.Props<ItemValue, Multiple>;

function Combobox<ItemValue = any, Multiple extends boolean = boolean>({
  ...props
}: ComboboxProps<ItemValue, Multiple>) {
  return <ComboboxPrimitive.Root data-slot="combobox" {...props} />;
}

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

export interface ComboboxTriggerProps extends ComboboxPrimitive.Trigger.Props {}

function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxTriggerProps) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon className="text-muted-foreground pointer-events-none size-4 transition-transform duration-200 in-data-[popup-open]:rotate-180" />
    </ComboboxPrimitive.Trigger>
  );
}

export interface ComboboxClearProps extends ComboboxPrimitive.Clear.Props {}

function ComboboxClear({ className, ...props }: ComboboxClearProps) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn(className)}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  );
}

const ComboboxInputGroup = ComboboxPrimitive.InputGroup;

export interface ComboboxInputProps extends ComboboxPrimitive.Input.Props {
  showTrigger?: boolean;
  showClear?: boolean;
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: ComboboxInputProps) {
  return (
    <ComboboxPrimitive.InputGroup
      className={cn("w-auto", className)}
      render={<InputGroup />}
    >
      <ComboboxPrimitive.Input
        render={<InputGroupInput disabled={disabled} />}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <ComboboxTrigger
            render={
              <InputGroupButton
                size="icon-xs"
                variant="ghost"
                data-slot="input-group-button"
                className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
                disabled={disabled}
              />
            }
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </ComboboxPrimitive.InputGroup>
  );
}

export interface ComboboxContentProps
  extends
    ComboboxPrimitive.Popup.Props,
    Pick<
      ComboboxPrimitive.Positioner.Props,
      "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
    > {
  transition?: Transition;
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  transition = { type: "spring", stiffness: 380, damping: 26, mass: 0.8 },
  children,
  ...props
}: ComboboxContentProps) {
  const parentHighlightContext = React.useContext(ComboboxHighlightContext);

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

  const highlightValue: ComboboxHighlightContextType =
    parentHighlightContext ?? {
      highlightLayoutId,
      activeItemId,
      setActiveItem,
      clearActiveItemWithDelay,
    };

  return (
    <ComboboxPrimitive.Portal keepMounted>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          {...props}
          render={(popupProps, state) => (
            <AnimatePresence initial={false}>
              {state.open && (
                <motion.div
                  {...popupProps}
                  key="combobox-popup"
                  initial={{
                    opacity: 0,
                    scale: 0.95,
                    y: side === "bottom" ? -8 : side === "top" ? 8 : 0,
                    x: side === "right" ? -10 : side === "left" ? 10 : 0,
                  }}
                  animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
                  exit={{
                    opacity: 0,
                    scale: 0.95,
                    y: side === "bottom" ? -6 : side === "top" ? 6 : 0,
                    x: side === "right" ? -8 : side === "left" ? 8 : 0,
                  }}
                  transition={transition}
                  className={cn(
                    "bg-popover text-popover-foreground ring-foreground/10 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:border-input/30 group/combobox-content relative max-h-(--available-height) max-h-72 w-(--anchor-width) max-w-(--available-width) min-w-36 origin-(--transform-origin) overflow-hidden rounded-md shadow-md ring-1 *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:shadow-none",
                    className,
                  )}
                >
                  <ComboboxHighlightContext.Provider value={highlightValue}>
                    <div
                      onPointerLeave={clearActiveItemWithDelay}
                      className="contents"
                    >
                      {children}
                    </div>
                  </ComboboxHighlightContext.Provider>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        "no-scrollbar max-h-[min(calc(--spacing(72)-(--spacing(9))),calc(var(--available-height)-(--spacing(9))))] scroll-py-1 overflow-y-auto overscroll-contain p-1 data-empty:p-0",
        className,
      )}
      {...props}
    />
  );
}

export interface ComboboxItemProps extends ComboboxPrimitive.Item.Props {}

function ComboboxItem({ className, children, ...props }: ComboboxItemProps) {
  const highlightContext = React.useContext(ComboboxHighlightContext);
  const itemId = React.useId();

  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      {...props}
      render={(itemProps, state) => {
        const isCurrentActive =
          highlightContext?.activeItemId === itemId || state.highlighted;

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
              "group/combobox-item relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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
            <span className="relative z-10 flex w-full items-center gap-2">
              {children}
            </span>
            <span
              className="pointer-events-none absolute right-2 z-10 flex size-4 items-center justify-center"
              data-slot="combobox-item-indicator"
            >
              <ComboboxPrimitive.ItemIndicator>
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className="flex items-center justify-center"
                >
                  <CheckIcon className="pointer-events-none size-4" />
                </motion.span>
              </ComboboxPrimitive.ItemIndicator>
            </span>
          </motion.div>
        );
      }}
    />
  );
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      className={cn(className)}
      {...props}
    />
  );
}

function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn("text-muted-foreground px-2 py-1.5 text-xs", className)}
      {...props}
    />
  );
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  );
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "text-muted-foreground hidden w-full justify-center py-2 text-center text-sm group-data-empty/combobox-content:flex",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("bg-border -mx-1 my-1 h-px", className)}
      {...props}
    />
  );
}

export interface ComboboxChipsProps
  extends
    React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips>,
    ComboboxPrimitive.Chips.Props {}

function ComboboxChips({ className, children, ...props }: ComboboxChipsProps) {
  return (
    <ComboboxPrimitive.InputGroup
      className={cn(
        "dark:bg-input/30 border-input focus-within:border-ring focus-within:ring-ring/50 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:ring-destructive/40 has-aria-invalid:border-destructive dark:has-aria-invalid:border-destructive/50 flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border bg-transparent bg-clip-padding px-2.5 py-1.5 text-sm shadow-xs transition-[color,box-shadow] focus-within:ring-[3px] has-aria-invalid:ring-[3px] has-data-[slot=combobox-chip]:px-1.5",
        className,
      )}
    >
      <ComboboxPrimitive.Chips
        data-slot="combobox-chips"
        className="flex w-full flex-wrap items-center gap-1.5"
        {...props}
      >
        {children}
      </ComboboxPrimitive.Chips>
    </ComboboxPrimitive.InputGroup>
  );
}

export interface ComboboxChipProps extends ComboboxPrimitive.Chip.Props {
  showRemove?: boolean;
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: ComboboxChipProps) {
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      {...props}
      render={(chipProps) => (
        <motion.div
          {...chipProps}
          layout
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ type: "spring", stiffness: 450, damping: 28 }}
          className={cn(
            "bg-muted text-foreground flex h-[calc(--spacing(5.5))] w-fit items-center justify-center gap-1 rounded-sm px-1.5 text-xs font-medium whitespace-nowrap has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pr-0",
            className,
          )}
        >
          {children}
          {showRemove && (
            <ComboboxPrimitive.ChipRemove
              render={<Button variant="ghost" size="icon-xs" />}
              className="-ml-1 opacity-50 hover:opacity-100"
              data-slot="combobox-chip-remove"
            >
              <XIcon className="pointer-events-none" />
            </ComboboxPrimitive.ChipRemove>
          )}
        </motion.div>
      )}
    />
  );
}

function ComboboxChipsInput({
  className,
  ...props
}: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn("min-w-16 flex-1 outline-none", className)}
      {...props}
    />
  );
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null);
}

export {
  Combobox,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipsInput,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
};

export default Combobox;
