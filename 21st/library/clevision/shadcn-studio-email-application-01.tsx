'use client'

import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import * as React from 'react'
import { useState, useCallback, useMemo } from 'react'
import { Input as InputPrimitive } from '@base-ui/react/input'
import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { ChevronRightIcon, CheckIcon, XIcon, TagIcon, ArchiveIcon, ShieldAlertIcon, ShieldCheckIcon, InboxIcon, Trash2Icon, StarIcon, ReplyIcon, ReplyAllIcon, ForwardIcon, MoreVerticalIcon, ChevronDownIcon, SendIcon, FileIcon, ArchiveXIcon, TrashIcon, MailIcon, SearchIcon, ArrowDownUpIcon, MenuIcon, ChevronLeftIcon } from 'lucide-react'
import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import * as ResizablePrimitive from 'react-resizable-panels'
import { ScrollArea as ScrollAreaPrimitive } from '@base-ui/react/scroll-area'
import { Separator as SeparatorPrimitive } from '@base-ui/react/separator'
import { Dialog as SheetPrimitive } from '@base-ui/react/dialog'
import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'
import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns'

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 dark:disabled:bg-input/80 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }

function InputGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        "group/input-group relative flex h-8 w-full min-w-0 items-center rounded-lg border border-input transition-colors outline-none in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:bg-input/50 has-disabled:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto dark:bg-input/30 dark:has-disabled:bg-input/80 dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pr-1.5 has-[>[data-align=inline-start]]:[&>input]:pl-1.5",
        className
      )}
      {...props}
    />
  )
}

const inputGroupAddonVariants = cva(
  "flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start":
          "order-first pl-2 has-[>button]:ml-[-0.3rem] has-[>kbd]:ml-[-0.15rem]",
        "inline-end":
          "order-last pr-2 has-[>button]:mr-[-0.3rem] has-[>kbd]:mr-[-0.15rem]",
        "block-start":
          "order-first w-full justify-start px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2",
        "block-end":
          "order-last w-full justify-start px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  }
)

function InputGroupAddon({
  className,
  align = "inline-start",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return
        }
        e.currentTarget.parentElement?.querySelector("input")?.focus()
      }}
      {...props}
    />
  )
}

const inputGroupButtonVariants = cva(
  "flex items-center gap-2 text-sm shadow-none",
  {
    variants: {
      size: {
        xs: "h-6 gap-1 rounded-[calc(var(--radius)-3px)] px-1.5 [&>svg:not([class*='size-'])]:size-3.5",
        sm: "",
        "icon-xs":
          "size-6 rounded-[calc(var(--radius)-3px)] p-0 has-[>svg]:p-0",
        "icon-sm": "size-8 p-0 has-[>svg]:p-0",
      },
    },
    defaultVariants: {
      size: "xs",
    },
  }
)

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size" | "type"> &
  VariantProps<typeof inputGroupButtonVariants> & {
    type?: "button" | "submit" | "reset"
  }) {
  return (
    <Button
      type={type}
      data-size={size}
      variant={variant}
      className={cn(inputGroupButtonVariants({ size }), className)}
      {...props}
    />
  )
}

function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function InputGroupInput({
  className,
  ...props
}: React.ComponentProps<"input">) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        "flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

function InputGroupTextarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <Textarea
      data-slot="input-group-control"
      className={cn(
        "flex-1 resize-none rounded-none border-0 bg-transparent py-2 shadow-none ring-0 focus-visible:ring-0 disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent",
        className
      )}
      {...props}
    />
  )
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
}

function Avatar({
  className,
  size = "default",
  ...props
}: AvatarPrimitive.Root.Props & {
  size?: "default" | "sm" | "lg"
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      className={cn(
        "group/avatar relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:border-border after:mix-blend-darken data-[size=lg]:size-10 data-[size=sm]:size-6 dark:after:mix-blend-lighten",
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn(
        "aspect-square size-full rounded-full object-cover",
        className
      )}
      {...props}
    />
  )
}

function AvatarFallback({
  className,
  ...props
}: AvatarPrimitive.Fallback.Props) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground group-data-[size=sm]/avatar:text-xs",
        className
      )}
      {...props}
    />
  )
}

function AvatarBadge({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground bg-blend-color ring-2 ring-background select-none",
        "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
        "group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2",
        "group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background",
        className
      )}
      {...props}
    />
  )
}

function AvatarGroupCount({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground ring-2 ring-background group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=sm]/avatar-group:size-6 [&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3",
        className
      )}
      {...props}
    />
  )
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarBadge,
}

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        destructive:
          "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/20",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost:
          "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }

function DropdownMenu({ ...props }: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({ ...props }: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  className,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="isolate z-50 outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn("z-50 max-h-(--available-height) w-(--anchor-width) min-w-32 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 outline-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:overflow-hidden data-closed:fade-out-0 data-closed:zoom-out-95", className )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn(
        "px-1.5 py-1 text-xs font-medium text-muted-foreground data-inset:pl-7",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "group/dropdown-menu-item relative flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:pl-7 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive dark:data-[variant=destructive]:focus:bg-destructive/20 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[variant=destructive]:*:[svg]:text-destructive",
        className
      )}
      {...props}
    />
  )
}

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "flex cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:pl-7 data-popup-open:bg-accent data-popup-open:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ml-auto" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = -3,
  side = "right",
  sideOffset = 0,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      className={cn("w-auto min-w-[96px] rounded-lg bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10 duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", className )}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(
        "relative flex cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground focus:**:text-accent-foreground data-inset:pl-7 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-2 flex items-center justify-center"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <MenuPrimitive.CheckboxItemIndicator>
          <CheckIcon
          />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return (
    <MenuPrimitive.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  )
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(
        "relative flex cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground focus:**:text-accent-foreground data-inset:pl-7 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-2 flex items-center justify-center"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <MenuPrimitive.RadioItemIndicator>
          <CheckIcon
          />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}

function Popover({ ...props }: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            "z-50 flex w-72 origin-(--transform-origin) flex-col gap-2.5 rounded-lg bg-popover p-2.5 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-0.5 text-sm", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}

function ResizablePanelGroup({
  className,
  ...props
}: ResizablePrimitive.GroupProps) {
  return (
    <ResizablePrimitive.Group
      data-slot="resizable-panel-group"
      className={cn(
        "flex h-full w-full aria-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    />
  )
}

function ResizablePanel({ ...props }: ResizablePrimitive.PanelProps) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />
}

function ResizableHandle({
  withHandle,
  className,
  ...props
}: ResizablePrimitive.SeparatorProps & {
  withHandle?: boolean
}) {
  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      className={cn(
        "relative flex w-px items-center justify-center bg-border ring-offset-background after:absolute after:inset-y-0 after:left-1/2 after:w-1 after:-translate-x-1/2 focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-1 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2 [&[aria-orientation=horizontal]>div]:rotate-90",
        className
      )}
      {...props}
    >
      {withHandle && (
        <div className="z-10 flex h-6 w-1 shrink-0 rounded-lg bg-border" />
      )}
    </ResizablePrimitive.Separator>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }

function ScrollArea({
  className,
  children,
  ...props
}: ScrollAreaPrimitive.Root.Props) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className="size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "flex touch-none p-px transition-colors select-none data-horizontal:h-2.5 data-horizontal:flex-col data-horizontal:border-t data-horizontal:border-t-transparent data-vertical:h-full data-vertical:w-2.5 data-vertical:border-l data-vertical:border-l-transparent",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full bg-border"
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export { ScrollArea, ScrollBar }

function Separator({
  className,
  orientation = "horizontal",
  ...props
}: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        className
      )}
      {...props}
    />
  )
}

export { Separator }

function Sheet({ ...props }: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({ ...props }: SheetPrimitive.Trigger.Props) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/10 transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 supports-backdrop-filter:backdrop-blur-xs",
        className
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
}) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          "fixed z-50 flex flex-col gap-4 bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg transition duration-200 ease-in-out data-ending-style:opacity-0 data-starting-style:opacity-0 data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=bottom]:data-ending-style:translate-y-[2.5rem] data-[side=bottom]:data-starting-style:translate-y-[2.5rem] data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=left]:data-ending-style:translate-x-[-2.5rem] data-[side=left]:data-starting-style:translate-x-[-2.5rem] data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=right]:data-ending-style:translate-x-[2.5rem] data-[side=right]:data-starting-style:translate-x-[2.5rem] data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=top]:data-ending-style:translate-y-[-2.5rem] data-[side=top]:data-starting-style:translate-y-[-2.5rem] data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-3 right-3"
                size="icon-sm"
              />
            }
          >
            <XIcon
            />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-0.5 p-4", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn(
        "font-heading text-base font-medium text-foreground",
        className
      )}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}

function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-transparent transition-all outline-none group-has-[:focus-visible]/field-label:border-transparent group-has-[:focus-visible]/field-label:ring-0 after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-full bg-background ring-0 transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-foreground"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }

function TooltipProvider({
  delay = 0,
  ...props
}: TooltipPrimitive.Provider.Props) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delay={delay}
      {...props}
    />
  )
}

function Tooltip({ ...props }: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<
    TooltipPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  >) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-50"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs text-background has-data-[slot=kbd]:pr-1.5 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
          {...props}
        >
          {children}
          <TooltipPrimitive.Arrow className="z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5" />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }

const MailThreadMessage = ({
  message,
  avatar,
  variant = 'card'
}: {
  message: ThreadMessage
  avatar?: string
  variant?: 'card' | 'plain'
}) => {
  // Vars
  const content = (
    <>
      <div className='mb-4 flex items-start gap-3'>
        <Avatar className='size-9 shrink-0'>
          <AvatarImage src={avatar} alt={message.from} />
          <AvatarFallback>{getInitialsFromName(message.from)}</AvatarFallback>
        </Avatar>
        <div className='flex-1'>
          <div className='flex items-center justify-between gap-2'>
            <span className='text-sm font-semibold'>{message.from}</span>
            <span className='text-muted-foreground shrink-0 text-xs'>{formatMailDate(message.date)}</span>
          </div>
          <div className='text-muted-foreground text-xs'>{message.fromEmail}</div>
        </div>
      </div>
      <div className='text-foreground/80 text-sm whitespace-pre-wrap'>{message.body}</div>
    </>
  )

  if (variant === 'plain') {
    return <div className='px-3'>{content}</div>
  }

  return <div className='border-border/60 bg-muted/20 rounded-lg border p-4'>{content}</div>
}

const LabelManager = ({ labels }: { labels: EmailLabel[] }) => {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant='ghost' size='icon' title='Manage labels'>
            <TagIcon className='size-4' />
            <span className='sr-only'>Manage labels</span>
          </Button>
        }
      />
      <PopoverContent align='start' className='flex w-40 flex-col gap-1 p-1'>
        {MAIL_LABEL_NAV_ITEMS.map(labelItem => {
          const labelStyle = MAIL_LABEL_STYLES.find(labelStyleItem => labelStyleItem.id === labelItem.id)
          const isActive = labels.includes(labelItem.id)

          return (
            <Button
              key={labelItem.id}
              type='button'
              variant='ghost'
              size='sm'
              title={labelItem.label}
              className='w-full justify-start gap-2'
            >
              <span className={cn('size-2.5 shrink-0 rounded-full', labelStyle?.color)} />
              <span className='flex-1 text-left'>{labelItem.label}</span>
              {isActive && (
                <CheckIcon className='size-4 shrink-0' />
              )}
            </Button>
          )
        })}
      </PopoverContent>
    </Popover>
  )
}

const LABEL_MANAGE_STATUSES = new Set<Email['status']>(['inbox', 'sent', 'archive'])

const MailDisplayContent = ({ email }: { email: Email }) => {
  // States
  const [replyMessageBody, setReplyMessageBody] = useState(() => (email.status === 'drafts' ? email.body : ''))
  const [isEarlierMessagesExpanded, setIsEarlierMessagesExpanded] = useState(false)

  // Vars
  const threadMessages = email.thread.messages
  const earlierThreadMessages = threadMessages.slice(0, -1)
  const latestThreadMessage = threadMessages[threadMessages.length - 1]
  const earlierMessageCount = earlierThreadMessages.length

  const isDraft = email.status === 'drafts'
  const isSent = email.status === 'sent'
  const canManageLabels = LABEL_MANAGE_STATUSES.has(email.status)

  const recipientName = isSent || isDraft ? (email.to ?? 'Unknown') : email.from
  const recipientEmail = isSent || isDraft ? (email.toEmail ?? '') : email.fromEmail

  const getThreadMessageAvatar = (message: ThreadMessage) => {
    if (message.isFromMe) {
      return MAIL_CURRENT_USER.avatar
    }

    if (message.from === email.from) {
      return email.avatar
    }

    return undefined
  }

  return (
    <div className='flex h-full min-h-0 flex-col'>
      <div className='flex items-center gap-1 p-1 max-lg:justify-end lg:p-3'>
        <div className='hidden items-center lg:flex'>
          {(email.status === 'inbox' || email.status === 'sent' || email.status === 'drafts') && (
            <Tooltip>
              <TooltipTrigger render={<Button variant='ghost' size='icon' title='Archive' />}>
                <ArchiveIcon className='size-4' />
                <span className='sr-only'>Archive</span>
              </TooltipTrigger>
              <TooltipContent>Archive</TooltipContent>
            </Tooltip>
          )}

          {email.status === 'inbox' && (
            <Tooltip>
              <TooltipTrigger render={<Button variant='ghost' size='icon' title='Move to spam' />}>
                <ShieldAlertIcon className='size-4' />
                <span className='sr-only'>Move to spam</span>
              </TooltipTrigger>
              <TooltipContent>Move to spam</TooltipContent>
            </Tooltip>
          )}

          {email.status === 'spam' && (
            <Tooltip>
              <TooltipTrigger render={<Button variant='ghost' size='icon' title='Not spam' />}>
                <ShieldCheckIcon className='size-4' />
                <span className='sr-only'>Not spam</span>
              </TooltipTrigger>
              <TooltipContent>Not spam</TooltipContent>
            </Tooltip>
          )}

          {(email.status === 'trash' || email.status === 'archive') && (
            <Tooltip>
              <TooltipTrigger render={<Button variant='ghost' size='icon' title='Restore to inbox' />}>
                <InboxIcon className='size-4' />
                <span className='sr-only'>Restore to inbox</span>
              </TooltipTrigger>
              <TooltipContent>Restore to inbox</TooltipContent>
            </Tooltip>
          )}

          {(email.status === 'inbox' ||
            email.status === 'sent' ||
            email.status === 'drafts' ||
            email.status === 'spam' ||
            email.status === 'archive') && (
            <Tooltip>
              <TooltipTrigger render={<Button variant='ghost' size='icon' title='Move to trash' />}>
                <Trash2Icon className='size-4' />
                <span className='sr-only'>Move to trash</span>
              </TooltipTrigger>
              <TooltipContent>Move to trash</TooltipContent>
            </Tooltip>
          )}

          {(email.status === 'spam' || email.status === 'trash') && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant='ghost'
                    size='icon'
                    title='Delete permanently'
                    className='text-destructive hover:text-destructive'
                  />
                }
              >
                <Trash2Icon className='size-4' />
                <span className='sr-only'>Delete permanently</span>
              </TooltipTrigger>
              <TooltipContent>Delete permanently</TooltipContent>
            </Tooltip>
          )}

          {canManageLabels && <LabelManager labels={email.labels} />}
        </div>

        <Separator orientation='vertical' className='hidden h-6 data-vertical:self-center lg:block' />
        <div className='hidden min-w-0 flex-1 items-center gap-2 lg:flex'>
          <Tooltip>
            <TooltipTrigger render={<Button variant='ghost' size='icon' title={email.isStarred ? 'Unstar' : 'Star'} />}>
              <StarIcon className={cn('size-4', email.isStarred && 'fill-primary text-primary')} />
              <span className='sr-only'>{email.isStarred ? 'Unstar' : 'Star'}</span>
            </TooltipTrigger>
            <TooltipContent>{email.isStarred ? 'Unstar' : 'Star'}</TooltipContent>
          </Tooltip>
          {email.labels.length > 0 && (
            <div className='flex min-w-0 flex-wrap items-center gap-1.5'>
              {email.labels.map(label => {
                const labelStyle = MAIL_LABEL_STYLES.find(style => style.id === label)

                return (
                  <Badge key={label} variant='outline' className='px-1.5 max-xl:border-0 max-xl:p-0'>
                    <span className={cn('size-1.5 shrink-0 rounded-full', labelStyle?.color)} />
                    <span className='max-xl:hidden'>{label}</span>
                  </Badge>
                )
              })}
            </div>
          )}
        </div>

        <div className='flex shrink-0 items-center gap-0.5'>
          <Tooltip>
            <TooltipTrigger render={<Button variant='ghost' size='icon' disabled={isSent} />}>
              <ReplyIcon className='size-4' />
              <span className='sr-only'>Reply</span>
            </TooltipTrigger>
            <TooltipContent>Reply</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger render={<Button variant='ghost' size='icon' />}>
              <ReplyAllIcon className='size-4' />
              <span className='sr-only'>Reply all</span>
            </TooltipTrigger>
            <TooltipContent>Reply all</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger render={<Button variant='ghost' size='icon' />}>
              <ForwardIcon className='size-4' />
              <span className='sr-only'>Forward</span>
            </TooltipTrigger>
            <TooltipContent>Forward</TooltipContent>
          </Tooltip>
          <Separator orientation='vertical' className='mx-1 h-6 data-vertical:self-center' />
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant='ghost' size='icon' />}>
              <MoreVerticalIcon className='size-4' />
              <span className='sr-only'>More</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem>{email.isRead ? 'Mark as unread' : 'Mark as read'}</DropdownMenuItem>
              <DropdownMenuItem>{email.isStarred ? 'Unstar thread' : 'Star thread'}</DropdownMenuItem>
              {(email.status === 'inbox' || email.status === 'sent' || email.status === 'drafts') && (
                <DropdownMenuItem>Archive</DropdownMenuItem>
              )}
              {email.status === 'inbox' && <DropdownMenuItem>Move to spam</DropdownMenuItem>}
              {email.status === 'spam' && <DropdownMenuItem>Not spam</DropdownMenuItem>}
              {(email.status === 'trash' || email.status === 'archive') && (
                <DropdownMenuItem>Restore to inbox</DropdownMenuItem>
              )}
              {email.status === 'drafts' && <DropdownMenuItem>Send draft</DropdownMenuItem>}
              {(email.status === 'inbox' ||
                email.status === 'sent' ||
                email.status === 'drafts' ||
                email.status === 'spam' ||
                email.status === 'archive') && <DropdownMenuItem variant='destructive'>Move to trash</DropdownMenuItem>}
              {(email.status === 'spam' || email.status === 'trash') && (
                <DropdownMenuItem variant='destructive'>Delete permanently</DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <Separator />

      <div className='flex min-h-0 flex-1 flex-col overflow-hidden'>
        <div className='border-border border-b p-3'>
          <div className='flex items-start justify-between gap-4'>
            <div className='flex min-w-0 flex-1 items-start gap-3'>
              <Avatar size='lg' className='shrink-0 max-md:hidden'>
                {!isSent && !isDraft && <AvatarImage src={email.avatar} alt={email.from} />}
                <AvatarFallback>{getInitialsFromName(recipientName)}</AvatarFallback>
              </Avatar>
              <div className='min-w-0 flex-1'>
                <h2 className='text-foreground line-clamp-2 text-base leading-snug font-medium tracking-tight md:font-semibold'>
                  {email.subject}
                </h2>
                {isSent || isDraft ? (
                  <>
                    <p className='text-foreground mt-1 text-sm font-medium'>
                      <span className='text-muted-foreground font-normal'>To: </span>
                      {recipientName}
                    </p>
                    {recipientEmail && <p className='text-muted-foreground mt-0.5 text-xs'>{recipientEmail}</p>}
                  </>
                ) : (
                  <>
                    <p className='text-foreground mt-1 text-sm font-medium'>{email.from}</p>
                    <p className='text-muted-foreground mt-0.5 text-xs'>Reply-To: {email.fromEmail}</p>
                  </>
                )}
              </div>
            </div>
            <span className='text-muted-foreground shrink-0 pt-0.5 text-xs'>{formatMailDate(email.date)}</span>
          </div>
        </div>

        <div className='flex-1 overflow-auto p-3'>
          <div className='flex flex-col gap-5'>
            {earlierMessageCount > 0 && (
              <button
                type='button'
                className='text-muted-foreground hover:text-foreground flex w-full items-center gap-2 text-sm font-medium transition-colors'
                onClick={() => setIsEarlierMessagesExpanded(currentValue => !currentValue)}
              >
                <ChevronDownIcon className={cn('size-4 transition-transform', isEarlierMessagesExpanded && 'rotate-180')} />
                {earlierMessageCount} earlier {earlierMessageCount === 1 ? 'message' : 'messages'}
              </button>
            )}

            {isEarlierMessagesExpanded &&
              earlierThreadMessages.map(threadMessage => (
                <MailThreadMessage
                  key={threadMessage.id}
                  message={threadMessage}
                  avatar={getThreadMessageAvatar(threadMessage)}
                />
              ))}

            {latestThreadMessage && (
              <MailThreadMessage
                message={latestThreadMessage}
                avatar={getThreadMessageAvatar(latestThreadMessage)}
                variant='plain'
              />
            )}
          </div>
        </div>

        <div className='border-border mt-auto border-t p-3'>
          <form onSubmit={event => event.preventDefault()}>
            <div className='border-border bg-muted/20 overflow-hidden rounded-lg border'>
              <Textarea
                className='max-h-40 resize-none overflow-y-auto rounded-none border-0 bg-transparent p-2 text-sm shadow-none focus-visible:ring-0 max-md:min-h-10 md:px-4 md:py-3'
                placeholder={isDraft ? 'Edit your draft...' : `Reply to ${recipientName}...`}
                value={replyMessageBody}
                onChange={event => setReplyMessageBody(event.target.value)}
              />
              <div className='border-border flex items-center justify-between border-t p-2 md:px-4 md:py-2.5'>
                <div className='flex items-center gap-2'>
                  <Switch id='mute-thread' />
                  <label htmlFor='mute-thread' className='text-muted-foreground text-sm'>
                    Mute this thread
                  </label>
                </div>
                <Button
                  type='submit'
                  variant='secondary'
                  size='sm'
                  title={isDraft ? 'Send draft' : 'Send reply'}
                  className='gap-1.5 rounded-lg px-4'
                  disabled={!replyMessageBody.trim()}
                >
                  Send
                  <SendIcon className='size-4' />
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

const MailDisplay = ({ email }: { email: Email | null }) => {
  if (!email) {
    return (
      <div className='text-muted-foreground flex h-full flex-col items-center justify-center gap-2 p-10 text-center'>
        <p className='text-foreground text-sm font-medium'>No message selected</p>
        <p className='text-xs'>Choose an email from the list to read it here.</p>
      </div>
    )
  }

  return <MailDisplayContent key={email.id} email={email} />
}

const MailItem = ({ email, isSelected, onClick }: { email: Email; isSelected: boolean; onClick: () => void }) => {
  // Vars
  const threadMessageCount = email.thread.messages.length

  return (
    <button
      type='button'
      onClick={onClick}
      className={cn(
        'relative flex w-full items-start gap-3 rounded-md border border-transparent p-3 text-left text-sm transition-colors',
        isSelected ? 'bg-accent border-border' : 'hover:bg-muted/40'
      )}
    >
      <Avatar className='size-10 shrink-0'>
        <AvatarImage src={email.avatar} alt={email.from} />
        <AvatarFallback>{getInitialsFromName(email.from)}</AvatarFallback>
      </Avatar>
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <div className='flex items-center gap-2'>
          <span
            className={cn(
              'min-w-0 flex-1 truncate text-sm',
              !email.isRead ? 'text-foreground font-semibold' : 'text-foreground/80'
            )}
          >
            {email.from}
          </span>
          {email.isStarred && (
            <StarIcon className='fill-primary text-primary size-3.5 shrink-0' />
          )}
          <span className='text-muted-foreground shrink-0 text-[11px] tabular-nums'>{formatMailDate(email.date)}</span>
        </div>
        <p
          className={cn(
            'line-clamp-1 flex items-center justify-between gap-1 text-xs leading-snug',
            !email.isRead ? 'text-foreground font-semibold' : 'text-foreground/75'
          )}
        >
          <span>
            {email.subject}
            {threadMessageCount > 1 && (
              <span className='text-muted-foreground ml-1 font-normal'>({threadMessageCount})</span>
            )}
          </span>
          {email.labels.length > 0 && (
            <span className='flex flex-1 justify-end gap-1'>
              {email.labels.map(label => {
                const labelStyle = MAIL_LABEL_STYLES.find(style => style.id === label)

                return <span key={label} className={cn('size-1.5 shrink-0 rounded-full', labelStyle?.color)}></span>
              })}
            </span>
          )}
        </p>
        <p className='text-muted-foreground line-clamp-1 text-[11px] leading-relaxed'>{email.preview}</p>
      </div>
    </button>
  )
}

const MailList = ({
  emails,
  selectedEmailId,
  onEmailSelect
}: {
  emails: Email[]
  selectedEmailId: string | null
  onEmailSelect: (email: Email) => void
}) => {
  if (emails.length === 0) {
    return (
      <div className='text-muted-foreground flex flex-1 flex-col items-center justify-center gap-2 p-10 text-center'>
        <InboxIcon className='text-muted-foreground/40 size-9' />
        <p className='text-foreground text-sm font-medium'>No messages</p>
        <p className='text-xs'>This folder is empty.</p>
      </div>
    )
  }

  return (
    <ScrollArea className='min-h-0 flex-1'>
      <div className='flex flex-col p-3 pt-0'>
        {emails.map(email => (
          <MailItem
            key={email.id}
            email={email}
            isSelected={selectedEmailId === email.id}
            onClick={() => onEmailSelect(email)}
          />
        ))}
      </div>
    </ScrollArea>
  )
}

const renderStatusIcon = (status: EmailStatus) => {
  switch (status) {
    case 'inbox':
      return (
        <InboxIcon className='size-4 shrink-0 opacity-70' />
      )
    case 'sent':
      return (
        <SendIcon className='size-4 shrink-0 opacity-70' />
      )
    case 'drafts':
      return (
        <FileIcon className='size-4 shrink-0 opacity-70' />
      )
    case 'spam':
      return (
        <ArchiveXIcon className='size-4 shrink-0 opacity-70' />
      )
    case 'trash':
      return (
        <TrashIcon className='size-4 shrink-0 opacity-70' />
      )
    case 'archive':
      return (
        <ArchiveIcon className='size-4 shrink-0 opacity-70' />
      )
  }
}

const MailNav = ({
  statusNavItems,
  labelNavItems,
  activeStatus,
  activeLabel,
  activeNavType,
  onStatusChange,
  onLabelChange
}: {
  statusNavItems: MailNavStatusItemWithCount[]
  labelNavItems: MailNavLabelItemWithCount[]
  activeStatus: EmailStatus
  activeLabel: EmailLabel | null
  activeNavType: MailNavType
  onStatusChange: (status: EmailStatus) => void
  onLabelChange: (label: EmailLabel) => void
}) => {
  return (
    <div className='flex flex-1 flex-col gap-4 overflow-auto p-3 max-lg:pt-0'>
      <div>
        <p className='text-muted-foreground px-2 pb-2.5 text-[11px] font-medium uppercase'>Mailboxes</p>
        <nav className='grid gap-1'>
          {statusNavItems.map(statusItem => {
            const isStatusActive = activeNavType === 'status' && activeStatus === statusItem.id

            return (
              <Tooltip key={statusItem.id}>
                <TooltipTrigger
                  render={
                    <Button
                      variant='ghost'
                      className={cn(
                        'justify-start gap-2.5 px-3',
                        isStatusActive
                          ? 'bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground'
                          : 'text-foreground/80 hover:bg-muted/60'
                      )}
                      onClick={() => onStatusChange(statusItem.id)}
                    />
                  }
                >
                  {renderStatusIcon(statusItem.id)}
                  {statusItem.label}
                  {statusItem.count > 0 && (
                    <span className='text-muted-foreground ml-auto text-xs tabular-nums'>{statusItem.count}</span>
                  )}
                </TooltipTrigger>
                <TooltipContent side='right' className='flex items-center gap-2'>
                  {statusItem.label}
                  {statusItem.count > 0 && <span className='text-primary-foreground ml-auto'>{statusItem.count}</span>}
                </TooltipContent>
              </Tooltip>
            )
          })}
        </nav>
      </div>

      <Separator />

      <div>
        <p className='text-muted-foreground px-2 pb-2.5 text-[11px] font-medium uppercase'>Labels</p>
        <nav className='grid gap-1'>
          {labelNavItems.map(labelItem => {
            const labelStyle = MAIL_LABEL_STYLES.find(labelStyleItem => labelStyleItem.id === labelItem.id)
            const isLabelActive = activeNavType === 'label' && activeLabel === labelItem.id

            return (
              <Tooltip key={labelItem.id}>
                <TooltipTrigger
                  render={
                    <Button
                      variant='ghost'
                      className={cn(
                        'justify-start gap-2.5 px-3',
                        isLabelActive
                          ? 'bg-accent text-accent-foreground hover:bg-accent hover:text-accent-foreground'
                          : 'text-foreground/80 hover:bg-muted/60'
                      )}
                      onClick={() => onLabelChange(labelItem.id)}
                    />
                  }
                >
                  <span className={cn('size-2 shrink-0 rounded-full', labelStyle?.color)} />
                  {labelItem.label}
                  {labelItem.count > 0 && (
                    <span className='text-muted-foreground ml-auto text-xs tabular-nums'>{labelItem.count}</span>
                  )}
                </TooltipTrigger>
                <TooltipContent side='right' className='flex items-center gap-2'>
                  {labelItem.label}
                  {labelItem.count > 0 && <span className='text-primary-foreground ml-auto'>{labelItem.count}</span>}
                </TooltipContent>
              </Tooltip>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

export type ThreadMessage = {
  id: string
  from: string
  fromEmail: string
  body: string
  date: Date
  isFromMe?: boolean
}

export type EmailLabel = 'social' | 'updates' | 'forums' | 'shopping' | 'promotions'

export type EmailStatus = 'inbox' | 'sent' | 'drafts' | 'spam' | 'trash' | 'archive'

export type Email = {
  id: string
  from: string
  fromEmail: string
  to?: string
  toEmail?: string
  avatar?: string
  subject: string
  preview: string
  body: string
  date: Date
  isRead: boolean
  isStarred: boolean
  labels: EmailLabel[]
  status: EmailStatus
  thread: {
    messages: ThreadMessage[]
  }
}

export type MailFilterTab = 'all' | 'unread'
export type MailNavType = 'status' | 'label'

export type MailNavStatusItem = { id: EmailStatus; label: string }
export type MailNavLabelItem = { id: EmailLabel; label: string }
export type MailNavLabelStyle = MailNavLabelItem & { color: string }
export type MailNavStatusItemWithCount = MailNavStatusItem & { count: number }
export type MailNavLabelItemWithCount = MailNavLabelItem & { count: number }

export const MAIL_CURRENT_USER = {
  name: 'You',
  email: 'you@example.com',
  avatar: undefined as string | undefined
}

export const MAIL_STATUS_NAV_ITEMS: MailNavStatusItem[] = [
  { id: 'inbox', label: 'Inbox' },
  { id: 'drafts', label: 'Drafts' },
  { id: 'sent', label: 'Sent' },
  { id: 'spam', label: 'Spam' },
  { id: 'trash', label: 'Trash' },
  { id: 'archive', label: 'Archive' }
]

export const MAIL_LABEL_NAV_ITEMS: MailNavLabelItem[] = [
  { id: 'social', label: 'Social' },
  { id: 'updates', label: 'Updates' },
  { id: 'forums', label: 'Forums' },
  { id: 'shopping', label: 'Shopping' },
  { id: 'promotions', label: 'Promotions' }
]

export const MAIL_LABEL_STYLES: MailNavLabelStyle[] = [
  { id: 'social', label: 'Social', color: 'bg-violet-500' },
  { id: 'updates', label: 'Updates', color: 'bg-teal-500' },
  { id: 'forums', label: 'Forums', color: 'bg-orange-500' },
  { id: 'shopping', label: 'Shopping', color: 'bg-lime-500' },
  { id: 'promotions', label: 'Promotions', color: 'bg-pink-500' }
]

export const getInitialsFromName = (name: string) =>
  name
    .split(' ')
    .map(namePart => namePart[0])
    .join('')

export const formatMailDate = (date: Date) => {
  const diffMs = Date.now() - date.getTime()

  if (diffMs < 60_000) return 'Just now'
  if (isToday(date)) return formatDistanceToNow(date, { addSuffix: true }).replace(/^about /, '')
  if (isYesterday(date)) return 'Yesterday'

  return format(date, 'MMM d')
}

const useMailApp = (initialEmails: Email[]) => {
  // States
  const [emails] = useState<Email[]>(initialEmails)
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeStatus, setActiveStatus] = useState<EmailStatus>('inbox')
  const [activeLabel, setActiveLabel] = useState<EmailLabel | null>(null)
  const [activeNavType, setActiveNavType] = useState<MailNavType>('status')
  const [filterTab, setFilterTab] = useState<MailFilterTab>('all')

  const statusCounts = useMemo(() => {
    const counts: Record<EmailStatus, number> = {
      inbox: 0,
      sent: 0,
      drafts: 0,
      spam: 0,
      trash: 0,
      archive: 0
    }

    for (const email of emails) {
      counts[email.status] += 1
    }

    return counts
  }, [emails])

  const labelCounts = useMemo(() => {
    const counts: Record<EmailLabel, number> = {
      social: 0,
      updates: 0,
      forums: 0,
      shopping: 0,
      promotions: 0
    }

    for (const email of emails) {
      if (email.status === 'inbox') {
        for (const label of email.labels) {
          counts[label] += 1
        }
      }
    }

    return counts
  }, [emails])

  const filteredEmails = useMemo(() => {
    const normalizedSearchQuery = searchQuery.trim().toLowerCase()

    return emails.filter(email => {
      if (activeNavType === 'label') {
        if (email.status !== 'inbox' || !activeLabel || !email.labels.includes(activeLabel)) {
          return false
        }
      } else if (email.status !== activeStatus) {
        return false
      }

      if (!normalizedSearchQuery) {
        return true
      }

      return (
        email.subject.toLowerCase().includes(normalizedSearchQuery) ||
        email.from.toLowerCase().includes(normalizedSearchQuery) ||
        email.preview.toLowerCase().includes(normalizedSearchQuery) ||
        email.body.toLowerCase().includes(normalizedSearchQuery)
      )
    })
  }, [activeLabel, activeNavType, activeStatus, emails, searchQuery])

  const visibleEmails = useMemo(() => {
    if (filterTab === 'unread') {
      return filteredEmails.filter(email => !email.isRead)
    }

    return filteredEmails
  }, [filterTab, filteredEmails])

  const selectedEmail = useMemo(() => {
    if (selectedEmailId) {
      const selectedEmail = emails.find(email => email.id === selectedEmailId)

      if (selectedEmail && visibleEmails.some(email => email.id === selectedEmail.id)) {
        return selectedEmail
      }
    }

    return visibleEmails[0] ?? null
  }, [emails, selectedEmailId, visibleEmails])

  const unreadCount = useMemo(() => filteredEmails.filter(email => !email.isRead).length, [filteredEmails])

  const handleStatusChange = useCallback((status: EmailStatus) => {
    setActiveNavType('status')
    setActiveStatus(status)
    setActiveLabel(null)
    setSelectedEmailId(null)
  }, [])

  const handleLabelChange = useCallback((label: EmailLabel) => {
    setActiveNavType('label')
    setActiveLabel(label)
    setSelectedEmailId(null)
  }, [])

  const handleEmailSelect = useCallback((email: Email) => {
    setSelectedEmailId(email.id)
  }, [])

  return {
    activeStatus,
    activeLabel,
    activeNavType,
    filterTab,
    searchQuery,
    statusCounts,
    labelCounts,
    visibleEmails,
    selectedEmail,
    unreadCount,
    setFilterTab,
    setSearchQuery,
    handleStatusChange,
    handleLabelChange,
    handleEmailSelect
  }
}

const EmailApplication01 = ({ mailData }: { mailData: Email[] }) => {
  // States
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [mobileView, setMobileView] = useState<'list' | 'detail'>('list')

  // Hooks
  const {
    activeStatus,
    activeLabel,
    activeNavType,
    filterTab,
    searchQuery,
    statusCounts,
    labelCounts,
    visibleEmails,
    selectedEmail,
    unreadCount,
    setFilterTab,
    setSearchQuery,
    handleStatusChange,
    handleLabelChange,
    handleEmailSelect
  } = useMailApp(mailData)

  const statusNavItems = useMemo(
    () =>
      MAIL_STATUS_NAV_ITEMS.map(statusItem => ({
        ...statusItem,
        count: statusCounts[statusItem.id]
      })),
    [statusCounts]
  )

  const labelNavItems = useMemo(
    () =>
      MAIL_LABEL_NAV_ITEMS.map(labelItem => ({
        ...labelItem,
        count: labelCounts[labelItem.id]
      })),
    [labelCounts]
  )

  const activeViewLabel = useMemo(() => {
    if (activeNavType === 'label' && activeLabel) {
      return MAIL_LABEL_NAV_ITEMS.find(labelItem => labelItem.id === activeLabel)?.label ?? 'Mail'
    }

    return statusNavItems.find(statusItem => statusItem.id === activeStatus)?.label ?? 'Mail'
  }, [activeLabel, activeNavType, activeStatus, statusNavItems])

  const handleEmailSelectWithMobile = (email: Email) => {
    handleEmailSelect(email)
    setMobileView('detail')
  }

  return (
    <section className='p-3 2xl:py-16'>
      <div className='mx-auto max-w-7xl 2xl:px-6'>
        <div className='flex h-[calc(100dvh-12rem)] min-h-225 flex-col sm:h-[calc(100dvh-11rem)] 2xl:min-h-200'>
          {/* Desktop layout */}
          <div className='hidden h-full lg:flex'>
            <ResizablePanelGroup
              orientation='horizontal'
              className='border-border bg-background h-full items-stretch overflow-hidden rounded-lg border'
            >
              <ResizablePanel defaultSize='15%' minSize='14%' className='bg-card flex flex-col'>
                <div className='p-3'>
                  <Button className='w-full'>
                    <MailIcon className='mr-2 size-4' />
                    Compose
                  </Button>
                </div>
                <Separator />
                <MailNav
                  statusNavItems={statusNavItems}
                  labelNavItems={labelNavItems}
                  activeStatus={activeStatus}
                  activeLabel={activeLabel}
                  activeNavType={activeNavType}
                  onStatusChange={handleStatusChange}
                  onLabelChange={handleLabelChange}
                />
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel
                defaultSize='30%'
                minSize='24%'
                className='bg-background flex min-h-0 flex-col overflow-hidden!'
              >
                <Tabs
                  value={filterTab}
                  onValueChange={value => setFilterTab(value as typeof filterTab)}
                  className='flex min-h-0 flex-1 flex-col gap-3'
                >
                  <div className='flex items-center gap-3 p-3 pb-0'>
                    <h1 className='text-xl font-bold'>{activeViewLabel}</h1>
                    <TabsList className='bg-muted/60 ml-auto'>
                      <TabsTrigger value='all' className='font-normal'>
                        All mail
                      </TabsTrigger>
                      <TabsTrigger value='unread' className='font-normal'>
                        Unread{unreadCount > 0 ? ` (${unreadCount})` : ''}
                      </TabsTrigger>
                    </TabsList>
                  </div>
                  <Separator />
                  <div className='flex items-center gap-2 px-3'>
                    <InputGroup className='relative flex-1'>
                      <InputGroupAddon>
                        <SearchIcon className='size-4' />
                        <span className='sr-only'>Search</span>
                      </InputGroupAddon>
                      <InputGroupInput
                        type='search'
                        placeholder='Search mail'
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className='[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none'
                      />
                    </InputGroup>
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant='outline' size='icon' className='shrink-0' />}>
                        <ArrowDownUpIcon className='size-4' />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align='end'>
                        <DropdownMenuItem>Default order</DropdownMenuItem>
                        <DropdownMenuItem>Newest first</DropdownMenuItem>
                        <DropdownMenuItem>Oldest first</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <TabsContent value='all' className='m-0 flex min-h-0 flex-1 flex-col'>
                    <MailList
                      emails={visibleEmails}
                      selectedEmailId={selectedEmail?.id ?? null}
                      onEmailSelect={handleEmailSelectWithMobile}
                    />
                  </TabsContent>
                  <TabsContent value='unread' className='m-0 flex min-h-0 flex-1 flex-col'>
                    <MailList
                      emails={visibleEmails}
                      selectedEmailId={selectedEmail?.id ?? null}
                      onEmailSelect={handleEmailSelectWithMobile}
                    />
                  </TabsContent>
                </Tabs>
              </ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize='55%' minSize='37%' className='bg-background flex min-h-0 flex-col'>
                <MailDisplay email={selectedEmail} />
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
          {/* Mobile layout */}
          <div className='border-border flex h-full flex-col overflow-hidden rounded-lg border lg:hidden'>
            {mobileView === 'list' && (
              <div className='flex h-full flex-col'>
                <div className='border-border flex items-center gap-2 border-b px-3 py-2'>
                  <button
                    type='button'
                    className='hover:bg-muted rounded-md p-1.5'
                    onClick={() => setIsMobileSidebarOpen(true)}
                  >
                    <MenuIcon className='size-5' />
                  </button>
                  <h1 className='flex-1 text-lg font-semibold'>{activeViewLabel}</h1>
                  <div className='bg-muted/60 flex gap-1 rounded-md p-1'>
                    <button
                      type='button'
                      onClick={() => setFilterTab('all')}
                      className={cn(
                        'rounded-md px-3 py-1 text-sm font-medium transition-colors',
                        filterTab === 'all' ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-muted'
                      )}
                    >
                      All
                    </button>
                    <button
                      type='button'
                      onClick={() => setFilterTab('unread')}
                      className={cn(
                        'rounded-md px-3 py-1 text-sm font-medium transition-colors',
                        filterTab === 'unread'
                          ? 'bg-foreground text-background'
                          : 'text-muted-foreground hover:bg-muted'
                      )}
                    >
                      Unread {unreadCount > 0 ? `(${unreadCount})` : ''}
                    </button>
                  </div>
                </div>
                <div className='flex gap-2 p-3'>
                  <InputGroup className='relative flex-1'>
                    <InputGroupAddon>
                      <SearchIcon className='size-4' />
                      <span className='sr-only'>Search</span>
                    </InputGroupAddon>
                    <InputGroupInput
                      type='search'
                      placeholder='Search mail'
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className='[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none'
                    />
                  </InputGroup>
                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant='outline' size='icon' className='shrink-0' />}>
                      <ArrowDownUpIcon className='size-4' />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align='end'>
                      <DropdownMenuItem>Default order</DropdownMenuItem>
                      <DropdownMenuItem>Newest first</DropdownMenuItem>
                      <DropdownMenuItem>Oldest first</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <MailList
                  emails={visibleEmails}
                  selectedEmailId={selectedEmail?.id ?? null}
                  onEmailSelect={handleEmailSelectWithMobile}
                />
              </div>
            )}
            {mobileView === 'detail' && (
              <div className='relative flex h-full flex-col'>
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  className='absolute top-1.5 left-2 p-0 lg:hidden'
                  onClick={() => setMobileView('list')}
                >
                  <ChevronLeftIcon className='size-4' />
                  {activeViewLabel}
                </Button>
                <MailDisplay email={selectedEmail} />
              </div>
            )}
          </div>
        </div>
        <Sheet open={isMobileSidebarOpen} onOpenChange={setIsMobileSidebarOpen}>
          <SheetContent side='left' showCloseButton={false}>
            <SheetTitle className='sr-only'>Mailboxes</SheetTitle>
            <SheetDescription className='sr-only'>Compose a new email or browse mailboxes and labels.</SheetDescription>
            <div className='border-border border-b p-3'>
              <Button className='w-full'>
                <MailIcon
                />
                Compose
              </Button>
            </div>
            <MailNav
              statusNavItems={statusNavItems}
              labelNavItems={labelNavItems}
              activeStatus={activeStatus}
              activeLabel={activeLabel}
              activeNavType={activeNavType}
              onStatusChange={status => {
                handleStatusChange(status)
                setIsMobileSidebarOpen(false)
                setMobileView('list')
              }}
              onLabelChange={label => {
                handleLabelChange(label)
                setIsMobileSidebarOpen(false)
                setMobileView('list')
              }}
            />
          </SheetContent>
        </Sheet>
      </div>
    </section>
  )
}

export default EmailApplication01
