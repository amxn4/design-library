"use client"

// OrganUI (organui.com), MIT License. Source: https://github.com/organui/organui/tree/master/packages/registry/registry/base-nova/acl-rupture
// Registry dependencies (condition-model, organ-viewer, alert, button, popover, progress, select, tooltip, condition-viewer, badge, joints) are inlined below; shadcn/ui base-nova primitives are MIT (shadcn).

import { ArrowDownIcon, ArrowUpIcon, CheckIcon, ChevronDownIcon, ChevronUpIcon, CircleAlertIcon, InfoIcon, MinusIcon, PauseIcon, PlayIcon, PlusIcon, RotateCcwIcon, TriangleAlertIcon } from "lucide-react"
import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"
import { AmbientLight, Box3, Color, DirectionalLight, HemisphereLight, Mesh, MeshStandardMaterial, PerspectiveCamera, Raycaster, Scene, Spherical, Vector2, Vector3, WebGLRenderer, type Group, type Intersection, type Material, type Object3D } from "three"
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

const alertVariants = cva(
  "group/alert relative grid w-full gap-0.5 rounded-lg border px-2.5 py-2 text-left text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pr-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive:
          "bg-card text-destructive *:data-[slot=alert-description]:text-destructive/90 *:[svg]:text-current",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "font-medium group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-sm text-balance text-muted-foreground md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
        className
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cn("absolute top-2 right-2", className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }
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

export { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger }
function Progress({
  className,
  children,
  value,
  ...props
}: ProgressPrimitive.Root.Props) {
  return (
    <ProgressPrimitive.Root
      value={value}
      data-slot="progress"
      className={cn("flex flex-wrap gap-3", className)}
      {...props}
    >
      {children}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  )
}

function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      className={cn(
        "relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-muted",
        className
      )}
      data-slot="progress-track"
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: ProgressPrimitive.Indicator.Props) {
  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      className={cn("h-full bg-primary transition-all", className)}
      {...props}
    />
  )
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      className={cn("text-sm font-medium", className)}
      data-slot="progress-label"
      {...props}
    />
  )
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      className={cn(
        "ml-auto text-sm text-muted-foreground tabular-nums",
        className
      )}
      data-slot="progress-value"
      {...props}
    />
  )
}

export { Progress, ProgressTrack, ProgressIndicator, ProgressLabel, ProgressValue }
const Select = SelectPrimitive.Root

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1 p-1", className)}
      {...props}
    />
  )
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("flex flex-1 text-left", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "flex w-fit items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon
        render={
          <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
        }
      />
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  >) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="isolate z-50"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={alignItemWithTrigger}
          className={cn(
            "cn-menu-target cn-menu-translucent relative isolate z-50 max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
          {...props}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn("px-1.5 py-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronUpIcon />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronDownIcon />
    </SelectPrimitive.ScrollDownArrow>
  )
}

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue }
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
export type OrganStructure = {
  /** Mesh name, or `userData.structureId`, of the structure in the GLB. */
  id: string
  label: string
  /** Interface grouping, as shown in the explorer's anatomy panel. */
  group: string
  color: string
  description?: string
}

export type OrganView = {
  name: string
  /**
   * Camera direction from the framing centre in model space: +x is the
   * patient's left, +y superior and +z anterior.
   */
  direction: readonly [number, number, number]
  /** Frame only these structures. Defaults to the whole model. */
  structureIds?: readonly string[]
}

export type OrganModel = {
  name: string
  /** GLB URL: a commit-pinned file in the organ's explorer repository, or one served by organui.com. */
  src: string
  /** Expected size in bytes, for progress when the server sends no length. */
  bytes?: number
  structures: readonly OrganStructure[]
  views: readonly OrganView[]
  defaultView: string
  /** Structures the explorer hides on first load. */
  hiddenIds?: readonly string[]
  /** Structures drawn see-through, so the ones inside them show, such as fat over a gland. */
  translucentIds?: readonly string[]
  attribution: {
    credit: string
    license: string
    licenseUrl: string
    source: string
  }
}

export type OrganViewerHandle = {
  setView: (name: string) => void
  zoom: (factor: number) => void
  rotate: (azimuth: number, polar?: number) => void
  reset: () => void
}

export type OrganViewerProps = Omit<React.ComponentProps<"div">, "ref"> & {
  /** The model: its GLB, structures, named views and credit. */
  model: OrganModel
  /** Overrides `model.src`, for example to serve the GLB yourself. */
  src?: string
  /** The selected structure id, or null. */
  selectedId?: string | null
  /** Called with the structure a reader selects. */
  onSelectionChange?: (id: string) => void
  /** Missing IDs are visible, matching the anatomy tree's contract. */
  visibility?: Readonly<Record<string, boolean>>
  /** The named view shown first. */
  defaultView?: string
  /** Called with the view name, or null once the camera is rotated freely. */
  onViewChange?: (view: string | null) => void
  /** Shows the view menu, zoom and reset buttons. Defaults to true. */
  controls?: boolean
  /** Shows a button that opens the model credit and licence link. Keep it unless you credit the model elsewhere. */
  attribution?: boolean
  /** The accessible name of the viewer. */
  label?: string
  /** Sets views, zooms, rotates and resets from your own controls. */
  ref?: React.Ref<OrganViewerHandle>
}

/** Rows for the OrganUI anatomy tree: non-selectable groups of coloured leaves. */
export function organAnatomyNodes(model: OrganModel) {
  const groups = [...new Set(model.structures.map(({ group }) => group))]
  return groups.map((group) => ({
    id: `group-${group.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    label: group,
    selectable: false,
    children: model.structures
      .filter((structure) => structure.group === group)
      .map(({ id, label, color }) => ({ id, label, color })),
  }))
}

/** The explorer's initial visibility, as an anatomy tree visibility map. */
export function organDefaultVisibility(
  model: OrganModel
): Record<string, boolean> {
  return Object.fromEntries((model.hiddenIds ?? []).map((id) => [id, false]))
}

// Shared with every OrganUI explorer so named views fill the stage by the same
// rule whatever the organ's shape.
const FRAME_FILL = 0.8
const STAGE_TONE = new Color("#e4e3dc")
// How long a recolour fades, in milliseconds.
const FADE_MS = 450
// A model without the item's structures is the wrong file, not a network
// problem, so its message does not suggest checking the connection.
const MISMATCH = "The model does not contain the expected structures."

// Faded parts blend towards the stage, so its tone follows the theme: the
// theme's --muted, resolved through a canvas because three.js cannot parse
// oklch(), and read again when the theme changes. Returns a count that
// changes each time, for effects that repaint.
function useStageTone(host: React.RefObject<HTMLElement | null>) {
  const [version, setVersion] = React.useState(0)
  React.useEffect(() => {
    const read = () => {
      const muted = host.current
        ? getComputedStyle(host.current).getPropertyValue("--muted").trim()
        : ""
      const context = muted
        ? document
            .createElement("canvas")
            .getContext("2d", { willReadFrequently: true })
        : null
      if (!context) return
      context.fillStyle = muted
      context.fillRect(0, 0, 1, 1)
      const [r, g, b] = context.getImageData(0, 0, 1, 1).data
      STAGE_TONE.setStyle(`rgb(${r}, ${g}, ${b})`)
      setVersion((count) => count + 1)
    }
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    })
    const scheme = matchMedia("(prefers-color-scheme: dark)")
    scheme.addEventListener("change", read)
    return () => {
      observer.disconnect()
      scheme.removeEventListener("change", read)
    }
  }, [host])
  return version
}

function surfacePoints(meshes: Mesh[], stride = 16) {
  const points: Vector3[] = []
  for (const mesh of meshes) {
    mesh.updateWorldMatrix(true, false)
    const position = mesh.geometry.getAttribute("position")
    for (let i = 0; i < position.count; i += stride)
      points.push(
        new Vector3()
          .fromBufferAttribute(position, i)
          .applyMatrix4(mesh.matrixWorld)
      )
  }
  return points
}

// Distance along `direction` at which every sampled point sits inside
// FRAME_FILL of the frustum.
function fitDistance(
  points: Vector3[],
  center: Vector3,
  direction: Vector3,
  fov: number,
  aspect: number
) {
  const forward = direction.clone().normalize()
  const right = new Vector3(0, 1, 0).cross(forward)
  if (right.lengthSq() < 1e-8) right.set(1, 0, 0)
  right.normalize()
  const up = forward.clone().cross(right).normalize()
  const tanV = Math.tan((fov * Math.PI) / 360) * FRAME_FILL
  const tanH = tanV * aspect
  const offset = new Vector3()
  let distance = 0
  for (const point of points) {
    offset.subVectors(point, center)
    distance = Math.max(
      distance,
      offset.dot(forward) +
        Math.max(
          Math.abs(offset.dot(right)) / tanH,
          Math.abs(offset.dot(up)) / tanV
        )
    )
  }
  return distance
}

// Ghosts stay pickable when nothing solid is behind them, but solid anatomy
// seen through a translucent shell wins the click.
function pickVisibleMesh(hits: Intersection<Object3D>[]) {
  const meshes = hits
    .map(({ object }) => object)
    .filter((object): object is Mesh => {
      if (!(object instanceof Mesh)) return false
      for (let parent: Object3D | null = object; parent; parent = parent.parent)
        if (!parent.visible) return false
      return true
    })
  return (
    meshes.find((mesh) => {
      const material = mesh.material as Material
      return !material.transparent || material.opacity >= 1
    }) ?? meshes[0]
  )
}

// A structure may be a mesh, or a node whose meshes are its children.
function structureId(object: Object3D, known: ReadonlySet<string>) {
  for (let node: Object3D | null = object; node; node = node.parent) {
    const id: string = node.userData.structureId || node.name
    if (known.has(id)) return id
  }
}

function dispose(model: Group) {
  model.traverse((object) => {
    if (!(object instanceof Mesh)) return
    object.geometry.dispose()
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material]
    materials.forEach((material: Material) => material.dispose())
  })
}

async function loadModel(
  src: string,
  expected: number | undefined,
  signal: AbortSignal,
  onProgress: (percent: number) => void
) {
  const response = await fetch(src, { signal })
  if (!response.ok)
    throw new Error(`The model request returned HTTP ${response.status}.`)
  const total = Number(response.headers.get("content-length")) || expected || 0
  const reader = response.body?.getReader()
  let data: ArrayBuffer
  if (reader) {
    const chunks: Uint8Array[] = []
    let received = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      chunks.push(value)
      received += value.length
      if (total) onProgress(Math.min(95, Math.round((received / total) * 95)))
    }
    const bytes = new Uint8Array(received)
    let offset = 0
    for (const chunk of chunks) {
      bytes.set(chunk, offset)
      offset += chunk.length
    }
    data = bytes.buffer
  } else data = await response.arrayBuffer()
  if (
    data.byteLength < 12 ||
    new DataView(data).getUint32(0, true) !== 0x46546c67
  )
    throw new Error("The model file is missing or is not a valid GLB.")
  return (await new GLTFLoader().parseAsync(data, "")).scene
}

type Engine = OrganViewerHandle & {
  paint: (
    selectedId: string | null,
    visibility: Readonly<Record<string, boolean>>
  ) => void
}

function ToolbarButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={label}
            onClick={onClick}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )
}

export function OrganViewer({
  model,
  src = model.src,
  selectedId = null,
  onSelectionChange,
  visibility,
  defaultView = model.defaultView,
  onViewChange,
  controls = true,
  attribution = true,
  label = `Interactive ${model.name.toLowerCase()} model`,
  className,
  ref,
  ...props
}: OrganViewerProps) {
  const host = React.useRef<HTMLDivElement>(null)
  const tone = useStageTone(host)
  const [attempt, setAttempt] = React.useState(0)
  // Load results are keyed by request so a new src or retry starts clean
  // without resetting state inside the effect.
  const request = `${attempt}:${src}`
  const [result, setResult] = React.useState<{
    request: string
    scene?: Group
    error?: string
  } | null>(null)
  const [loading, setLoading] = React.useState({ request, progress: 0 })
  const scene = result?.request === request ? (result.scene ?? null) : null
  const error = result?.request === request ? (result.error ?? null) : null
  const progress = loading.request === request ? loading.progress : 0
  const [graphicsFailed, setGraphicsFailed] = React.useState(false)
  const [engine, setEngine] = React.useState<Engine | null>(null)
  const [view, setView] = React.useState<string | null>(defaultView)
  const [interacted, setInteracted] = React.useState(false)
  const latest = React.useRef({
    model,
    defaultView,
    onSelectionChange,
    onViewChange,
  })
  React.useLayoutEffect(() => {
    latest.current = { model, defaultView, onSelectionChange, onViewChange }
  })
  const instructions = React.useId()

  const shown = React.useMemo(
    () => visibility ?? organDefaultVisibility(model),
    [visibility, model]
  )
  const viewRef = React.useRef(view)
  const changeView = React.useCallback((next: string | null) => {
    if (viewRef.current === next) return
    viewRef.current = next
    setView(next)
    latest.current.onViewChange?.(next)
  }, [])

  React.useEffect(() => {
    const abort = new AbortController()
    let loaded: Group | null = null
    const timeout = setTimeout(() => abort.abort("timeout"), 60_000)
    loadModel(src, latest.current.model.bytes, abort.signal, (percent) =>
      setLoading({ request, progress: percent })
    )
      .then((group) => {
        loaded = group
        if (abort.signal.aborted) return dispose(group)
        const known = new Set(
          latest.current.model.structures.map(({ id }) => id)
        )
        const found = new Set<string>()
        group.traverse((object) => {
          const id = object instanceof Mesh && structureId(object, known)
          if (id) found.add(id)
        })
        const missing = [...known].filter((id) => !found.has(id))
        if (missing.length) throw new Error(MISMATCH)
        setResult({ request, scene: group })
      })
      .catch((reason: unknown) => {
        if (abort.signal.aborted && abort.signal.reason !== "timeout") return
        setResult({
          request,
          error:
            abort.signal.reason === "timeout"
              ? "The download timed out."
              : reason instanceof Error
                ? reason.message
                : "The model could not be decoded.",
        })
      })
      .finally(() => clearTimeout(timeout))
    return () => {
      abort.abort("unmount")
      clearTimeout(timeout)
      if (loaded) dispose(loaded)
    }
  }, [src, request])

  React.useEffect(() => {
    const container = host.current
    if (!scene || !container || graphicsFailed) return
    const structures = new Map(
      latest.current.model.structures.map((structure) => [
        structure.id,
        structure,
      ])
    )
    const meshes = new Map<string, Mesh[]>()
    const known = new Set(structures.keys())
    scene.traverse((object) => {
      const id = object instanceof Mesh && structureId(object, known)
      if (!id) return
      // Materials may be shared in the GLB, but emphasis is per structure.
      const source = object.material as MeshStandardMaterial
      object.material =
        source instanceof MeshStandardMaterial
          ? source.clone()
          : new MeshStandardMaterial()
      meshes.set(id, [...(meshes.get(id) ?? []), object])
    })

    const canvas = document.createElement("canvas")
    canvas.className = "block size-full touch-none outline-none"
    canvas.setAttribute("aria-hidden", "true")
    container.prepend(canvas)
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      })
    } catch {
      canvas.remove()
      // WebGL is an external system; its failure is reported once per attempt.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGraphicsFailed(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    const stage = new Scene()
    stage.add(new AmbientLight("#ffffff", 0.8))
    stage.add(new HemisphereLight("#fffcf3", "#a49b8f", 1.6))
    const lights: [number[], number, string][] = [
      [[-4, 6, 6], 2.6, "#fff5e6"],
      [[5, 1, -4], 1.8, "#e1edff"],
      [[-3, -3, 0], 0.45, "#ffffff"],
    ]
    for (const [position, intensity, color] of lights) {
      const light = new DirectionalLight(color, intensity)
      light.position.set(position[0]!, position[1]!, position[2]!)
      stage.add(light)
    }
    stage.add(scene)
    const camera = new PerspectiveCamera(34, 1, 0.05, 100)
    const orbit = new OrbitControls(camera, canvas)
    orbit.enablePan = false
    orbit.rotateSpeed = 0.65
    orbit.zoomSpeed = 0.8
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const applyMotion = () => (orbit.enableDamping = !motion.matches)
    applyMotion()
    motion.addEventListener("change", applyMotion)

    const allMeshes = [...meshes.values()].flat()
    const points = surfacePoints(allMeshes)
    const center = new Box3().setFromPoints(points).getCenter(new Vector3())
    const radius =
      new Box3().setFromObject(scene).getSize(new Vector3()).length() / 2
    const framing = new Map(
      latest.current.model.views.map((entry) => {
        const subset = entry.structureIds?.flatMap((id) => meshes.get(id) ?? [])
        const framed = subset?.length ? surfacePoints(subset) : points
        const target = subset?.length
          ? new Box3().setFromPoints(framed).getCenter(new Vector3())
          : center
        return [entry.name, { entry, framed, target }]
      })
    )
    // Views of a few structures, such as the head of a whole-body model, may
    // come closer than the whole model allows.
    const closest = Math.min(
      radius,
      ...[...framing.values()].map(
        ({ framed }) =>
          new Box3().setFromPoints(framed).getSize(new Vector3()).length() / 2
      )
    )
    camera.near = closest / 100
    camera.far = radius * 20
    orbit.minDistance = closest * 1.25
    orbit.maxDistance = radius * 6

    // Colours fading from one paint to the next, such as a condition moving to
    // its next stage.
    const fades = new Map<
      MeshStandardMaterial,
      { from: Color; to: Color; start: number }
    >()
    let dirty = true
    const render = () => (dirty = true)
    let frame = 0
    const tick = (now: number) => {
      for (const [material, fade] of fades) {
        const t = Math.min(1, (now - fade.start) / FADE_MS)
        material.color.lerpColors(fade.from, fade.to, t * (2 - t))
        if (t === 1) fades.delete(material)
        dirty = true
      }
      if (orbit.update() || dirty) {
        renderer.render(stage, camera)
        dirty = false
      }
      frame = requestAnimationFrame(tick)
    }

    let current: string | null = latest.current.defaultView
    const preset = (name: string) => {
      const target = framing.get(name) ?? framing.values().next().value
      if (!target) return
      orbit.reset()
      const direction = new Vector3(...target.entry.direction).normalize()
      const distance = Math.min(
        orbit.maxDistance,
        Math.max(
          orbit.minDistance,
          fitDistance(
            target.framed,
            target.target,
            direction,
            camera.fov,
            camera.aspect
          )
        )
      )
      orbit.target.copy(target.target)
      camera.position
        .copy(direction)
        .multiplyScalar(distance)
        .add(target.target)
      camera.lookAt(target.target)
      orbit.update()
      current = target.entry.name
      changeView(current)
      render()
    }

    const resize = () => {
      const width = container.clientWidth
      const height = container.clientHeight
      if (!width || !height) return
      const aspect = width / height
      const changed = Math.abs(aspect - camera.aspect) > 1e-6
      renderer.setSize(width, height, false)
      camera.aspect = aspect
      camera.updateProjectionMatrix()
      // A named view is refitted; a free camera keeps its target and distance.
      if (changed && current) preset(current)
      render()
    }
    const observer = new ResizeObserver(resize)
    observer.observe(container)
    camera.aspect = container.clientWidth / Math.max(1, container.clientHeight)
    renderer.setSize(container.clientWidth, container.clientHeight, false)
    camera.updateProjectionMatrix()
    preset(latest.current.defaultView)

    let interacting = false
    const lastRotation = camera.quaternion.clone()
    const onStart = () => (interacting = true)
    const onEnd = () => (interacting = false)
    const onChange = () => {
      if (interacting) {
        setInteracted(true)
        if (1 - Math.abs(lastRotation.dot(camera.quaternion)) > 1e-10) {
          current = null
          changeView(null)
        }
      }
      lastRotation.copy(camera.quaternion)
      render()
    }
    orbit.addEventListener("start", onStart)
    orbit.addEventListener("end", onEnd)
    orbit.addEventListener("change", onChange)

    const raycaster = new Raycaster()
    const down = new Vector2()
    const onPointerDown = (event: PointerEvent) =>
      down.set(event.clientX, event.clientY)
    const onPointerUp = (event: PointerEvent) => {
      if (down.distanceTo(new Vector2(event.clientX, event.clientY)) > 4) return
      const bounds = canvas.getBoundingClientRect()
      raycaster.setFromCamera(
        new Vector2(
          ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
          -((event.clientY - bounds.top) / bounds.height) * 2 + 1
        ),
        camera
      )
      const mesh = pickVisibleMesh(raycaster.intersectObjects(allMeshes, false))
      const id = mesh && structureId(mesh, known)
      if (id) latest.current.onSelectionChange?.(id)
    }
    canvas.addEventListener("pointerdown", onPointerDown)
    canvas.addEventListener("pointerup", onPointerUp)
    const onContextLost = (event: Event) => {
      event.preventDefault()
      setGraphicsFailed(true)
    }
    canvas.addEventListener("webglcontextlost", onContextLost)

    const ghosts = new Map<string, Color>()
    setEngine({
      paint(selected, shown) {
        // Colours come from the current model, so a model that recolours the
        // same structures, such as a condition stage, repaints without a reload.
        const colors = new Map(
          latest.current.model.structures.map(({ id, color }) => [id, color])
        )
        const translucent = new Set(latest.current.model.translucentIds)
        for (const [id, list] of meshes) {
          const color = colors.get(id) ?? structures.get(id)!.color
          const state = !selected
            ? "normal"
            : id === selected
              ? "selected"
              : "ghosted"
          const key = `${color}/${STAGE_TONE.getHexString()}`
          let ghost = ghosts.get(key)
          if (!ghost) {
            ghost = new Color(color).lerp(STAGE_TONE, 0.5)
            ghosts.set(key, ghost)
          }
          for (const mesh of list) {
            const material = mesh.material as MeshStandardMaterial
            mesh.visible = shown[id] !== false
            const target = state === "ghosted" ? ghost : new Color(color)
            // A structure recoloured in the same state, such as at a condition's
            // next stage, fades to its new colour. A first paint, a selection
            // change and reduced motion apply at once.
            const fade =
              !motion.matches &&
              material.userData.state === state &&
              !material.color.equals(target)
            if (!fade) {
              fades.delete(material)
              material.color.copy(target)
            } else if (!fades.get(material)?.to.equals(target)) {
              fades.set(material, {
                from: material.color.clone(),
                to: target.clone(),
                start: performance.now(),
              })
            }
            material.userData.state = state
            material.emissive.set(state === "selected" ? color : "#000000")
            material.emissiveIntensity = state === "selected" ? 0.35 : 0
            // A translucent structure stays see-through until it is selected.
            const clear = state === "normal" && translucent.has(id) ? 0.3 : 1
            material.transparent = state === "ghosted" || clear < 1
            material.opacity = state === "ghosted" ? 0.22 : clear
            material.depthWrite = state !== "ghosted" && clear === 1
            material.roughness = 0.58
            // glTF defaults to fully metallic when a file omits the factor.
            material.metalness = 0
            material.needsUpdate = true
          }
        }
        render()
      },
      setView: preset,
      reset: () => preset(latest.current.defaultView),
      zoom(factor) {
        const offset = camera.position.clone().sub(orbit.target)
        offset.setLength(
          Math.min(
            orbit.maxDistance,
            Math.max(orbit.minDistance, offset.length() * factor)
          )
        )
        camera.position.copy(orbit.target).add(offset)
        orbit.update()
        setInteracted(true)
        render()
      },
      rotate(azimuth, polar = 0) {
        const spherical = new Spherical().setFromVector3(
          camera.position.clone().sub(orbit.target)
        )
        spherical.theta += azimuth
        spherical.phi += polar
        spherical.makeSafe()
        camera.position
          .copy(orbit.target)
          .add(new Vector3().setFromSpherical(spherical))
        orbit.update()
        current = null
        changeView(null)
        setInteracted(true)
        render()
      },
    })
    frame = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frame)
      setEngine(null)
      observer.disconnect()
      motion.removeEventListener("change", applyMotion)
      canvas.removeEventListener("pointerdown", onPointerDown)
      canvas.removeEventListener("pointerup", onPointerUp)
      canvas.removeEventListener("webglcontextlost", onContextLost)
      orbit.dispose()
      stage.remove(scene)
      renderer.dispose()
      canvas.remove()
    }
  }, [scene, graphicsFailed, changeView])

  React.useEffect(() => {
    engine?.paint(selectedId, shown)
  }, [engine, selectedId, shown, tone, model])

  React.useImperativeHandle(
    ref,
    () => ({
      setView: (name) => engine?.setView(name),
      zoom: (factor) => engine?.zoom(factor),
      rotate: (azimuth, polar) => engine?.rotate(azimuth, polar),
      reset: () => engine?.reset(),
    }),
    [engine]
  )

  const retry = () => {
    setGraphicsFailed(false)
    setAttempt((n) => n + 1)
  }
  const message = error
    ? {
        title: `The ${model.name.toLowerCase()} model couldn’t load`,
        text:
          error === MISMATCH
            ? `${error} Check that src points to this model's file.`
            : `${error} Check your connection and try again.`,
      }
    : graphicsFailed
      ? {
          title: "3D view unavailable",
          text: "WebGL could not start or its connection was interrupted. Try again, or use a browser with hardware acceleration enabled.",
        }
      : null

  return (
    <div
      data-slot="organ-viewer"
      {...props}
      ref={host}
      role="region"
      aria-label={label}
      aria-describedby={instructions}
      tabIndex={0}
      className={cn(
        "relative h-[28rem] w-full overflow-hidden rounded-xl border bg-muted/30 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring",
        className
      )}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || !engine) return
        const actions: Record<string, () => void> = {
          ArrowLeft: () => engine.rotate(-0.2),
          ArrowRight: () => engine.rotate(0.2),
          ArrowUp: () => engine.rotate(0, -0.2),
          ArrowDown: () => engine.rotate(0, 0.2),
          "+": () => engine.zoom(0.85),
          "=": () => engine.zoom(0.85),
          "-": () => engine.zoom(1.18),
        }
        const action = actions[event.key]
        if (!action) return
        event.preventDefault()
        action()
      }}
    >
      <p id={instructions} className="sr-only">
        Drag or use the arrow keys to rotate, and scroll, pinch or press plus
        and minus to zoom. Click a structure to select it.
      </p>
      {message ? (
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <Alert className="max-w-sm">
            <CircleAlertIcon aria-hidden="true" />
            <AlertTitle>{message.title}</AlertTitle>
            <AlertDescription>
              <p>{message.text}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={retry}
                className="mt-3 text-foreground"
              >
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      ) : !scene ? (
        <div
          role="status"
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6"
        >
          <Progress
            value={progress}
            aria-label={`Loading ${model.name.toLowerCase()} model`}
            className="w-40"
          />
          <p className="text-muted-foreground">{progress}% · Loading anatomy</p>
        </div>
      ) : null}
      {engine && controls && (
        <TooltipProvider>
          <div
            role="toolbar"
            aria-label="View controls"
            className="absolute top-2 right-2 flex items-center gap-0.5 rounded-lg border bg-background/90 p-1 shadow-sm backdrop-blur"
          >
            <Select
              items={[
                { label: "Custom view", value: null },
                ...model.views.map(({ name }) => ({
                  label: name,
                  value: name,
                })),
              ]}
              value={view}
              onValueChange={(next) => {
                if (next) engine.setView(next)
              }}
            >
              <SelectTrigger aria-label="View" className="border-transparent">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {model.views.map(({ name }) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            <ToolbarButton label="Zoom in" onClick={() => engine.zoom(0.85)}>
              <PlusIcon aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton label="Zoom out" onClick={() => engine.zoom(1.18)}>
              <MinusIcon aria-hidden="true" />
            </ToolbarButton>
            <ToolbarButton label="Reset view" onClick={() => engine.reset()}>
              <RotateCcwIcon aria-hidden="true" />
            </ToolbarButton>
          </div>
        </TooltipProvider>
      )}
      {engine && !interacted && (
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs text-muted-foreground"
        >
          Drag to rotate · Scroll or pinch to zoom
        </p>
      )}
      {attribution && (
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Model credit"
                className="absolute right-2 bottom-2 text-muted-foreground"
              />
            }
          >
            <InfoIcon aria-hidden="true" />
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="end"
            aria-label="Model credit"
            className="w-64 text-xs"
          >
            <a
              href={model.attribution.source}
              className="underline-offset-2 hover:underline"
            >
              {model.attribution.credit}
            </a>
            <a
              href={model.attribution.licenseUrl}
              className="text-muted-foreground underline-offset-2 hover:underline"
            >
              {model.attribution.license}
            </a>
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}

// The data a condition is made of, and the organ model it shows at each scale
// and stage. Plain data and functions, so server code can use them too.

export type ConditionFinding = {
  /** Whether the condition involves the structure. */
  affected: boolean
  /** Replaces the structure's anatomical label, such as "Portal tracts". */
  label?: string
  /** What the condition does to the structure, or why it is spared. */
  description: string
}

export type ConditionScale = {
  /** The name of the organ or tissue item the model comes from, such as "liver". */
  id: string
  /** The name the scale switch shows, such as "Liver" or "Lobule". */
  label: string
  model: OrganModel
  /** The named view the model opens on, where the condition shows best. Defaults to the model's own. */
  defaultView?: string
  /** Structures drawn see-through so the condition inside them shows, such as the fat over a breast's lobes. Defaults to the model's own. */
  translucentIds?: readonly string[]
  /** Findings by structure ID. Structures without one are spared and keep their anatomical description. */
  findings: Readonly<Record<string, ConditionFinding>>
}

export type ConditionInvestigation = {
  name: string
  result: string
  /** The direction of an abnormal result, shown bold with an arrow. */
  flag?: "high" | "low" | "abnormal"
}

export type ConditionStage = {
  id: string
  label: string
  /** When the stage comes in a typical course, such as "Days 3–7". */
  time?: string
  /** Marks a stage that is an alternative to the one before it, not what follows it, such as an untreated course beside a treated one. */
  alternative?: boolean
  /** What happens at this stage, in a sentence or two. */
  summary: string
  /** Findings that replace the scale's own at this stage, by scale ID, then structure ID. */
  findings?: Readonly<
    Record<string, Readonly<Record<string, ConditionFinding>>>
  >
  /** Replaces the condition's investigations at this stage. */
  investigations?: readonly ConditionInvestigation[]
}

export type ConditionEvent = {
  /** The stage it happens in, by ID. */
  stage: string
  /** A short name for the timeline, such as "PCI". */
  label: string
  /** When it happens, such as "Within 120 min". */
  time?: string
  /** What it is and why it matters then. */
  description: string
}

export type Condition = {
  name: string
  /** The ICD-10 code. */
  code: string
  summary: string
  /** One model per scale, the default first. */
  scales: readonly ConditionScale[]
  /** The course of the condition, the default first. */
  stages?: readonly ConditionStage[]
  /** Treatments, tests and turning points along the course, in order. */
  events?: readonly ConditionEvent[]
  investigations?: readonly ConditionInvestigation[]
}

// Affected structures share one amber, so a condition that involves a whole
// organ still reads as affected, and spared ones one muted tone. Amber, not
// red: red is kept for critical results.
export const AFFECTED = "#e0892f"
export const SPARED = "#a9a59c"

export function scaleOf(condition: Condition, id?: string) {
  return (
    condition.scales.find((scale) => scale.id === id) ?? condition.scales[0]!
  )
}

export function stageOf(condition: Condition, id?: string) {
  return (
    condition.stages?.find((stage) => stage.id === id) ?? condition.stages?.[0]
  )
}

/**
 * One scale of a condition at one stage, as an organ model: the base model's
 * GLB, views and credit, with its structures grouped as affected or spared,
 * the affected ones first.
 */
export function conditionModel(
  condition: Condition,
  scaleId?: string,
  stageId?: string
): OrganModel {
  const scale = scaleOf(condition, scaleId)
  const findings = {
    ...scale.findings,
    ...stageOf(condition, stageId)?.findings?.[scale.id],
  }
  return {
    ...scale.model,
    name: condition.name,
    defaultView: scale.defaultView ?? scale.model.defaultView,
    translucentIds: scale.translucentIds ?? scale.model.translucentIds,
    structures: scale.model.structures
      .map((structure) => {
        const finding = findings[structure.id]
        return {
          ...structure,
          label: finding?.label ?? structure.label,
          group: finding?.affected ? "Affected" : "Spared",
          color: finding?.affected ? AFFECTED : SPARED,
          description: finding?.description ?? structure.description,
        }
      })
      .sort(
        (a, b) =>
          Number(b.group === "Affected") - Number(a.group === "Affected")
      ),
  }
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
function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void
) {
  const [inner, setInner] = React.useState(defaultValue)
  const controlled = value !== undefined
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setInner(next)
      onChange?.(next)
    },
    [controlled, onChange]
  )
  return [controlled ? value : inner, set] as const
}

export type ConditionViewerProps = Omit<
  OrganViewerProps,
  "model" | "selectedId" | "onSelectionChange"
> & {
  /** The condition: its scales, stages, findings and investigations. */
  condition: Condition
  /** The scale shown, by ID. */
  scale?: string
  /** The scale shown first when `scale` is not set. Defaults to the first. */
  defaultScale?: string
  /** Called with the scale a reader chooses. */
  onScaleChange?: (scale: string) => void
  /** The stage shown, by ID. */
  stage?: string
  /** The stage shown first when `stage` is not set. Defaults to the first. */
  defaultStage?: string
  /** Called with the stage a reader chooses. */
  onStageChange?: (stage: string) => void
  /** The selected structure ID, or null. */
  selectedId?: string | null
  /** Called with the structure a reader selects, or null when they clear it. */
  onSelectionChange?: (id: string | null) => void
  /** Shows the panel with the scales, findings and investigations. Defaults to true. */
  panel?: boolean
  /** Shows the course under the model as a timeline, with its events and a play button. Defaults to true; a condition with one stage has none. */
  timeline?: boolean
}

export function ConditionViewer({
  condition,
  scale: scaleProp,
  defaultScale = condition.scales[0]!.id,
  onScaleChange,
  stage: stageProp,
  defaultStage = condition.stages?.[0]?.id ?? "",
  onStageChange,
  selectedId: selectedProp,
  onSelectionChange,
  panel = true,
  timeline = true,
  label,
  className,
  ...props
}: ConditionViewerProps) {
  const [scaleId, setScaleId] = useControllable(
    scaleProp,
    defaultScale,
    onScaleChange
  )
  const [stageId, setStageId] = useControllable(
    stageProp,
    defaultStage,
    onStageChange
  )
  const [selectedId, setSelectedId] = useControllable<string | null>(
    selectedProp,
    null,
    onSelectionChange
  )
  const scale = scaleOf(condition, scaleId)
  const stage = stageOf(condition, stageId)
  const model = React.useMemo(
    () => conditionModel(condition, scale.id, stage?.id),
    [condition, scale.id, stage?.id]
  )
  const changeScale = (next: string) => {
    if (next === scale.id) return
    setScaleId(next)
    // Each scale has its own structures.
    setSelectedId(null)
  }
  return (
    // Side by side when the component itself is wide enough, so it fits a
    // narrow column as well as a full page.
    <div
      data-slot="condition-viewer"
      className={cn("@container min-w-0", className)}
    >
      <div
        className={cn(
          "grid gap-4",
          panel && "@3xl:grid-cols-[minmax(0,1fr)_20rem]"
        )}
      >
        <div className="flex min-w-0 flex-col gap-3">
          <OrganViewer
            // A new scale is a new model file.
            key={scale.id}
            model={model}
            selectedId={selectedId}
            onSelectionChange={setSelectedId}
            label={
              label ??
              `Interactive ${condition.name.toLowerCase()} model${
                condition.scales.length > 1
                  ? `, ${scale.label.toLowerCase()}`
                  : ""
              }`
            }
            {...props}
          />
          {timeline && stage && (condition.stages?.length ?? 0) > 1 && (
            <ConditionTimeline
              condition={condition}
              stage={stage}
              onStageChange={setStageId}
            />
          )}
        </div>
        {panel && (
          <ConditionPanel
            condition={condition}
            model={model}
            scale={scale}
            stage={stage}
            selectedId={selectedId}
            onScaleChange={changeScale}
            onSelectionChange={setSelectedId}
          />
        )}
      </div>
    </div>
  )
}

function ConditionPanel({
  condition,
  model,
  scale,
  stage,
  selectedId,
  onScaleChange,
  onSelectionChange,
}: {
  condition: Condition
  model: OrganModel
  scale: ConditionScale
  stage?: ConditionStage
  selectedId: string | null
  onScaleChange: (scale: string) => void
  onSelectionChange: (id: string | null) => void
}) {
  const title = React.useId()
  const investigations = stage?.investigations ?? condition.investigations ?? []
  return (
    // Beside the model, the panel takes the height the model and timeline
    // set, rather than setting it, and scrolls.
    <section
      aria-labelledby={title}
      className="flex min-w-0 flex-col gap-5 rounded-xl border p-4 text-sm @3xl:h-0 @3xl:min-h-full @3xl:overflow-y-auto"
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-3">
          <p id={title} className="leading-snug font-semibold">
            {condition.name}
          </p>
          <Badge variant="outline" className="shrink-0 font-mono">
            <span className="sr-only">ICD-10 </span>
            {condition.code}
          </Badge>
        </div>
        <p className="text-muted-foreground">{condition.summary}</p>
      </div>
      {condition.scales.length > 1 && (
        <Choice
          label="Scale"
          options={condition.scales}
          value={scale.id}
          onChange={onScaleChange}
        />
      )}
      <Findings
        // Each scale starts with its spared structures folded.
        key={scale.id}
        model={model}
        noted={
          new Set(
            Object.keys({
              ...scale.findings,
              ...stage?.findings?.[scale.id],
            })
          )
        }
        selectedId={selectedId}
        onSelectionChange={onSelectionChange}
      />
      {investigations.length > 0 && (
        <Investigations investigations={investigations} />
      )}
    </section>
  )
}

// The course as a timeline: each stage at its typical time, the events along
// it, and play to step through. The model recolours as the stage changes.
function ConditionTimeline({
  condition,
  stage,
  onStageChange,
}: {
  condition: Condition
  stage: ConditionStage
  onStageChange: (stage: string) => void
}) {
  const stages = React.useMemo(() => condition.stages ?? [], [condition.stages])
  const index = stages.findIndex(({ id }) => id === stage.id)
  const [playing, setPlaying] = React.useState(false)
  const [event, setEvent] = React.useState<ConditionEvent | null>(null)
  // Each stage shows for a few seconds, then the next; playing stops on the
  // last stage of the course.
  React.useEffect(() => {
    const next = stages[index + 1]
    if (!playing || !next) return
    const timer = setTimeout(() => {
      onStageChange(next.id)
      if (index + 2 === stages.length) setPlaying(false)
    }, 2500)
    return () => clearTimeout(timer)
  }, [playing, index, stages, onStageChange])
  const choose = (id: string) => {
    setPlaying(false)
    setEvent(null)
    onStageChange(id)
  }
  const shown = event?.stage === stage.id ? event : null
  // The stages are one tab stop: the arrow keys, Home and End move along the
  // course and show each stage on the way.
  const buttons = React.useRef<(HTMLButtonElement | null)[]>([])
  const onKeyDown = (keyEvent: React.KeyboardEvent) => {
    const last = stages.length - 1
    const next = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: last,
    }[keyEvent.key]
    if (next === undefined) return
    keyEvent.preventDefault()
    const target = Math.min(Math.max(next, 0), last)
    choose(stages[target]!.id)
    buttons.current[target]?.focus()
  }
  // The stages on the way to the current one. An alternative stage follows
  // the stage its siblings follow, not the sibling drawn before it.
  const path = new Set<number>()
  for (let i = index; i >= 0;) {
    path.add(i)
    let first = i
    while (first > 0 && stages[first]!.alternative) first--
    i = first - 1
  }
  return (
    <div
      data-slot="condition-timeline"
      className="@container flex min-w-0 flex-col gap-3 rounded-xl border p-3 text-sm"
    >
      <div className="flex items-start gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={playing ? "Pause the course" : "Play the course"}
          onClick={() => {
            setEvent(null)
            // Playing from the end starts the course again.
            if (!playing && index === stages.length - 1)
              onStageChange(stages[0]!.id)
            setPlaying(!playing)
          }}
          className="mt-0.5 shrink-0"
        >
          {playing ? (
            <PauseIcon aria-hidden="true" />
          ) : (
            <PlayIcon aria-hidden="true" />
          )}
        </Button>
        {/* Down the side in a narrow space, such as a phone; across once
            each stage has room for its name. */}
        <ol
          aria-label="Course"
          className="flex min-w-0 flex-1 flex-col @lg:grid"
          style={{
            gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))`,
          }}
        >
          {stages.map((item, i) => {
            const current = i === index
            const reached = path.has(i)
            const events = (condition.events ?? []).filter(
              (entry) => entry.stage === item.id
            )
            return (
              <li
                key={item.id}
                className="flex min-w-0 gap-2 @lg:flex-col @lg:gap-1"
              >
                {/* The track: a line in from the previous stage, a dot, and a
                    line out to the next. An alternative stage is dashed. */}
                <div
                  aria-hidden="true"
                  className="flex w-3 shrink-0 flex-col items-center @lg:h-3 @lg:w-auto @lg:flex-row"
                >
                  <Segment
                    edge="in"
                    hidden={i === 0}
                    reached={reached && !item.alternative && path.has(i - 1)}
                    dashed={item.alternative}
                  />
                  <span
                    className={cn(
                      "size-2.5 shrink-0 rounded-full border-2 border-foreground/30 bg-background transition-colors",
                      reached && "border-foreground",
                      current && "bg-foreground"
                    )}
                  />
                  <Segment
                    edge="out"
                    hidden={i === stages.length - 1}
                    reached={
                      reached && path.has(i + 1) && !stages[i + 1]!.alternative
                    }
                    dashed={stages[i + 1]?.alternative}
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col items-start gap-1 pb-3 @lg:items-center @lg:pb-0">
                  <button
                    ref={(button) => {
                      buttons.current[i] = button
                    }}
                    type="button"
                    aria-pressed={current}
                    tabIndex={current ? 0 : -1}
                    onClick={() => choose(item.id)}
                    onKeyDown={onKeyDown}
                    className="flex max-w-full flex-col items-start rounded-md px-1 py-0.5 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring @lg:items-center @lg:text-center"
                  >
                    <span
                      className={cn(
                        "leading-snug break-words hyphens-auto text-muted-foreground",
                        current && "font-medium text-foreground"
                      )}
                    >
                      {item.alternative && (
                        <span className="font-normal text-muted-foreground">
                          or{" "}
                        </span>
                      )}
                      {item.label}
                    </span>
                    {item.time && (
                      <span className="text-xs text-muted-foreground">
                        {item.time}
                      </span>
                    )}
                  </button>
                  {events.length > 0 && (
                    <ul className="flex max-w-full flex-col items-start gap-0.5 @lg:items-center">
                      {events.map((entry) => (
                        <li key={entry.label}>
                          <button
                            type="button"
                            aria-pressed={shown === entry}
                            onClick={() => {
                              setPlaying(false)
                              onStageChange(entry.stage)
                              setEvent(shown === entry ? null : entry)
                            }}
                            className="flex max-w-full items-center gap-1.5 rounded-md px-1.5 py-0.5 text-left text-xs break-words hyphens-auto text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-muted aria-pressed:text-foreground"
                          >
                            <span
                              aria-hidden="true"
                              className="size-1.5 shrink-0 rotate-45 bg-current"
                            />
                            {entry.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </div>
      <p aria-live="polite" className="text-muted-foreground">
        {shown ? (
          <>
            <span className="font-medium text-foreground">
              {shown.label}
              {shown.time && `, ${shown.time.toLowerCase()}`}:
            </span>{" "}
            {shown.description}
          </>
        ) : (
          <>
            <span className="font-medium text-foreground">{stage.label}:</span>{" "}
            {stage.summary}
          </>
        )}
      </p>
    </div>
  )
}

// One side of a stage's dot. Down the side, the line in is a short stub that
// meets the line out of the stage above, which runs the length of its row.
function Segment({
  edge,
  hidden,
  reached,
  dashed,
}: {
  edge: "in" | "out"
  hidden: boolean
  reached: boolean
  dashed?: boolean
}) {
  return (
    <span
      className={cn(
        "w-0 border-l-2 border-foreground/15 transition-colors @lg:h-0 @lg:w-auto @lg:flex-1 @lg:border-t-2 @lg:border-l-0",
        edge === "in" ? "h-1.5" : "flex-1",
        reached && "border-foreground",
        dashed && "border-dashed",
        hidden && "invisible"
      )}
    />
  )
}

function Choice({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { id: string; label: string }[]
  value: string
  onChange: (value: string) => void
}) {
  const id = React.useId()
  return (
    <div className="flex flex-col gap-1.5">
      <span id={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={id}
        className="flex flex-wrap gap-0.5 rounded-lg bg-muted p-[3px]"
      >
        {options.map((option) => (
          <Button
            key={option.id}
            type="button"
            size="sm"
            variant="ghost"
            aria-pressed={option.id === value}
            onClick={() => onChange(option.id)}
            className="h-7 flex-1 px-2 text-foreground/60 aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm dark:text-muted-foreground"
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  )
}

function Findings({
  model,
  noted,
  selectedId,
  onSelectionChange,
}: {
  model: OrganModel
  noted: ReadonlySet<string>
  selectedId: string | null
  onSelectionChange: (id: string | null) => void
}) {
  const list = React.useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = React.useState(false)
  // A structure picked in 3D scrolls its finding into view.
  React.useEffect(() => {
    if (!selectedId) return
    list.current
      ?.querySelector(`[data-structure="${CSS.escape(selectedId)}"]`)
      ?.scrollIntoView({ block: "nearest" })
  }, [selectedId])
  const row = (structure: OrganModel["structures"][number]) => {
    const selected = structure.id === selectedId
    const affected = structure.group === "Affected"
    return (
      <li key={structure.id} data-structure={structure.id}>
        <button
          type="button"
          aria-pressed={selected}
          onClick={() => onSelectionChange(selected ? null : structure.id)}
          className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-muted"
        >
          <span
            aria-hidden="true"
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: structure.color }}
          />
          <span className={cn("min-w-0 flex-1", affected && "font-medium")}>
            {structure.label}
          </span>
        </button>
        {selected && structure.description && (
          <p className="pt-1 pr-2 pb-2 pl-7 text-muted-foreground">
            {structure.description}
          </p>
        )}
      </li>
    )
  }
  const affected = model.structures.filter(({ group }) => group === "Affected")
  const spared = model.structures.filter(({ group }) => group === "Spared")
  // Spared structures the condition says something about come first; the rest
  // of the model folds away, unless one of them is selected.
  const shown = spared.filter(({ id }) => noted.has(id))
  const folded = spared.filter(({ id }) => !noted.has(id))
  const open = expanded || folded.some(({ id }) => id === selectedId)
  return (
    <div ref={list} className="flex flex-col gap-4">
      {affected.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Affected · {affected.length}
          </span>
          <ul className="-mx-2 flex flex-col">{affected.map(row)}</ul>
        </div>
      )}
      {spared.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">
            Spared · {spared.length}
          </span>
          <ul className="-mx-2 flex flex-col">
            {shown.map(row)}
            {open && folded.map(row)}
          </ul>
          {folded.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={open}
              onClick={() => setExpanded(!open)}
              className="-mx-2 h-7 self-start px-2 text-muted-foreground"
            >
              {open
                ? "Show fewer"
                : `Show ${folded.length} more ${folded.length === 1 ? "structure" : "structures"}`}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

const flagLabels = { high: "High", low: "Low", abnormal: "Abnormal" }

function Investigations({
  investigations,
}: {
  investigations: readonly ConditionInvestigation[]
}) {
  const id = React.useId()
  return (
    <div className="flex flex-col gap-1.5">
      <span id={id} className="text-xs font-medium text-muted-foreground">
        Investigations
      </span>
      <dl
        aria-labelledby={id}
        className="grid grid-cols-[minmax(min-content,1fr)_auto] gap-x-3 gap-y-1.5"
      >
        {investigations.map(({ name, result, flag }) => (
          <React.Fragment key={name}>
            <dt className="text-muted-foreground">{name}</dt>
            <dd
              className={cn(
                "flex items-center justify-end gap-1 text-right",
                flag && "font-semibold"
              )}
            >
              {result}
              {flag && (
                <>
                  <FlagIcon flag={flag} />
                  <span className="sr-only">({flagLabels[flag]})</span>
                </>
              )}
            </dd>
          </React.Fragment>
        ))}
      </dl>
    </div>
  )
}

function FlagIcon({
  flag,
}: {
  flag: NonNullable<ConditionInvestigation["flag"]>
}) {
  if (flag === "high")
    return (
      <ArrowUpIcon aria-hidden="true"
        className="size-4 shrink-0" />
    )
  if (flag === "low")
    return (
      <ArrowDownIcon aria-hidden="true"
        className="size-4 shrink-0" />
    )
  return (
    <TriangleAlertIcon aria-hidden="true"
      className="size-4 shrink-0" />
  )
}

// Generated by scripts/models/joints/prepare.ts from Z-Anatomy. The GLB is
// served from organui.com under its own licence; see attribution.source.
export const jointsModel: OrganModel = {
  name: "Joints",
  src: "https://organui.com/models/joints.glb",
  bytes: 2919668,
  defaultView: "Anterior",
  views: [
    {
      name: "Anterior",
      direction: [0, 0, 1],
    },
    {
      name: "Posterior",
      direction: [0, 0, -1],
    },
    {
      name: "Right lateral",
      direction: [-1, 0, 0],
    },
    {
      name: "Head and neck",
      direction: [-1, 0.1, 0.4],
      structureIds: [
        "articular-capsule-of-temporomandibular-joint",
        "articular-disc-of-temporomandibular-joint",
        "lateral-temporomandibular-ligament",
        "sphenomandibular-ligament",
        "stylomandibular-ligament",
        "pterygospinous-ligament",
        "stylohyoid-ligament",
        "median-thyrohyoid-ligament",
        "lateral-thyrohyoid-ligament",
        "quadrangular-membrane",
        "median-cricothyroid-ligament",
        "cricopharyngeal-ligament",
      ],
    },
    {
      name: "Spine",
      direction: [-0.45, 0, -1],
      structureIds: [
        "anterior-longitudinal-ligament",
        "posterior-longitudinal-ligament",
        "ligamenta-flava",
        "interspinous-ligaments",
        "supraspinous-ligament",
        "nuchal-ligament",
        "intertransverse-ligaments",
        "intercornual-ligament",
        "cervical-intervertebral-discs",
        "thoracic-intervertebral-discs",
        "lumbar-intervertebral-discs",
        "sacrococcygeal-symphysis",
      ],
    },
    {
      name: "Shoulders",
      direction: [0, 0.35, 1],
      structureIds: [
        "articular-capsule-of-sternoclavicular-joint",
        "articular-disc-of-sternoclavicular-joint",
        "anterior-sternoclavicular-ligament",
        "posterior-sternoclavicular-ligament",
        "interclavicular-ligament",
        "costoclavicular-ligament",
        "articular-capsule-of-acromioclavicular-joint",
        "articular-disc-of-acromioclavicular-joint",
        "acromioclavicular-ligament",
        "conoid-ligament",
        "trapezoid-ligament",
        "coraco-acromial-ligament",
        "superior-transverse-scapular-ligament",
        "inferior-transverse-scapular-ligament",
        "articular-capsule-of-glenohumeral-joint",
        "glenoid-labrum",
        "superior-glenohumeral-ligament",
        "middle-glenohumeral-ligament",
        "inferior-glenohumeral-ligament",
        "coracohumeral-ligament",
        "transverse-humeral-ligament",
      ],
    },
    {
      name: "Pelvis and hips",
      direction: [0, 0.1, 1],
      structureIds: [
        "anterior-sacro-iliac-ligament",
        "interosseous-sacro-iliac-ligament",
        "posterior-sacro-iliac-ligament",
        "iliolumbar-ligament",
        "sacrotuberous-ligament",
        "sacrospinous-ligament",
        "obturator-membrane",
        "pubic-symphysis",
        "superior-pubic-ligament",
        "inferior-pubic-ligament",
        "articular-capsule-of-hip-joint",
        "acetabular-labrum",
        "transverse-acetabular-ligament",
        "ligament-of-head-of-femur",
        "descending-part-of-iliofemoral-ligament",
        "transverse-part-of-iliofemoral-ligament",
        "pubofemoral-ligament",
        "ischiofemoral-ligament",
        "zona-orbicularis",
        "frenula-capsulae",
      ],
    },
    {
      name: "Knees",
      direction: [0, 0, 1],
      structureIds: [
        "articular-capsule-of-knee-joint",
        "anterior-cruciate-ligament",
        "posterior-cruciate-ligament",
        "medial-meniscus",
        "lateral-meniscus",
        "transverse-ligament-of-knee",
        "anterior-meniscotibial-ligament-medial-meniscus",
        "posterior-meniscotibial-ligament-medial-meniscus",
        "anterior-meniscotibial-ligament-lateral-meniscus",
        "posterior-meniscotibial-ligament-lateral-meniscus",
        "superficial-part-of-tibial-collateral-ligament",
        "deep-part-of-tibial-collateral-ligament",
        "fibular-collateral-ligament",
        "oblique-popliteal-ligament",
        "arcuate-popliteal-ligament",
        "popliteofibular-ligament",
        "meniscopatellar-ligament",
        "infrapatellar-fat-pad",
        "articular-capsule-of-superior-tibiofibular-joint",
        "anterior-ligament-of-fibular-head",
        "posterior-ligament-of-fibular-head",
      ],
    },
    {
      name: "Feet",
      direction: [0, 0.9, 1],
      structureIds: [
        "talocalcaneal-interosseous-ligament",
        "anterior-talocalcaneal-ligament",
        "lateral-talocalcaneal-ligament",
        "medial-talocalcaneal-ligament",
        "posterior-talocalcaneal-ligament",
        "talonavicular-ligament",
        "plantar-calcaneonavicular-ligament",
        "calcaneonavicular-ligament",
        "calcaneocuboid-ligament",
        "dorsal-calcaneocuboid-ligament",
        "plantar-calcaneocuboid-ligament",
        "long-plantar-ligament",
        "dorsal-cuboideonavicular-ligament",
        "plantar-cuboideonavicular-ligament",
        "dorsal-cuneonavicular-ligaments",
        "plantar-cuneonavicular-ligaments",
        "dorsal-intercuneiform-ligaments",
        "plantar-intercuneiform-ligaments",
        "intercuneiform-interosseous-ligaments",
        "dorsal-cuneocuboid-ligament",
        "plantar-cuneocuboid-ligament",
        "cuneocuboid-interosseous-ligament",
        "dorsal-tarsometatarsal-ligaments",
        "plantar-tarsometatarsal-ligaments",
        "cuneometatarsal-interosseous-ligaments",
        "dorsal-metatarsal-ligaments",
        "plantar-metatarsal-ligaments",
        "metatarsal-interosseous-ligaments",
        "intersesamoid-ligament",
        "articular-capsules-of-metatarsophalangeal-joints",
        "collateral-metatarsophalangeal-ligaments",
        "plantar-metatarsophalangeal-ligaments",
        "deep-transverse-metatarsal-ligament",
        "articular-capsule-of-interphalangeal-joint-of-great-toe",
        "articular-capsules-of-proximal-interphalangeal-joints-of-foot",
        "articular-capsules-of-distal-interphalangeal-joints-of-foot",
        "collateral-interphalangeal-ligaments-of-foot",
        "plantar-interphalangeal-ligaments",
      ],
    },
  ],
  structures: [
    {
      id: "articular-capsule-of-temporomandibular-joint",
      label: "Articular capsule of temporomandibular joint",
      group: "Jaw and skull base",
      color: "#8fb0c8",
      description:
        "The loose fibrous sleeve around the jaw joint, attached to the temporal bone and the neck of the mandible.",
    },
    {
      id: "articular-disc-of-temporomandibular-joint",
      label: "Articular disc of temporomandibular joint",
      group: "Jaw and skull base",
      color: "#2f8f8c",
      description:
        "A fibrous plate dividing the jaw joint into upper and lower compartments, so the condyle can both glide and hinge.",
    },
    {
      id: "lateral-temporomandibular-ligament",
      label: "Lateral temporomandibular ligament",
      group: "Jaw and skull base",
      color: "#3f78a8",
      description:
        "The thickened outer wall of the jaw joint capsule. It stops the condyle from sliding too far back or down.",
    },
    {
      id: "sphenomandibular-ligament",
      label: "Sphenomandibular ligament",
      group: "Jaw and skull base",
      color: "#5689b5",
      description:
        "A thin band from the sphenoid spine to the lingula of the mandible, inside the jaw joint.",
    },
    {
      id: "stylomandibular-ligament",
      label: "Stylomandibular ligament",
      group: "Jaw and skull base",
      color: "#3f78a8",
      description:
        "A band from the styloid process to the angle of the mandible that limits forward movement of the jaw.",
    },
    {
      id: "pterygospinous-ligament",
      label: "Pterygospinous ligament",
      group: "Jaw and skull base",
      color: "#5689b5",
      description:
        "A small band between the lateral pterygoid plate and the sphenoid spine. It sometimes ossifies.",
    },
    {
      id: "stylohyoid-ligament",
      label: "Stylohyoid ligament",
      group: "Jaw and skull base",
      color: "#3f78a8",
      description:
        "A fibrous cord from the tip of the styloid process to the lesser horn of the hyoid bone.",
    },
    {
      id: "median-thyrohyoid-ligament",
      label: "Median thyrohyoid ligament",
      group: "Larynx",
      color: "#3f78a8",
      description:
        "The thick middle part of the thyrohyoid membrane, joining the thyroid cartilage to the hyoid bone.",
    },
    {
      id: "lateral-thyrohyoid-ligament",
      label: "Lateral thyrohyoid ligament",
      group: "Larynx",
      color: "#5689b5",
      description:
        "The rounded back edge of the thyrohyoid membrane, from the superior horn of the thyroid cartilage to the hyoid.",
    },
    {
      id: "quadrangular-membrane",
      label: "Quadrangular membrane",
      group: "Larynx",
      color: "#7fa37c",
      description:
        "A sheet of connective tissue from the epiglottis to the arytenoid cartilage. Its lower edge forms the vestibular fold.",
    },
    {
      id: "median-cricothyroid-ligament",
      label: "Median cricothyroid ligament",
      group: "Larynx",
      color: "#3f78a8",
      description:
        "The membrane between the thyroid and cricoid cartilages at the front of the neck, the site of an emergency cricothyrotomy.",
    },
    {
      id: "cricopharyngeal-ligament",
      label: "Cricopharyngeal ligament",
      group: "Larynx",
      color: "#5689b5",
      description:
        "A band from the corniculate cartilages to the back of the cricoid lamina, near the crico-arytenoid joint.",
    },
    {
      id: "anterior-longitudinal-ligament",
      label: "Anterior longitudinal ligament",
      group: "Vertebral column",
      color: "#3f78a8",
      description:
        "A broad band down the front of the vertebral bodies and discs from the skull to the sacrum. It limits bending backward.",
    },
    {
      id: "posterior-longitudinal-ligament",
      label: "Posterior longitudinal ligament",
      group: "Vertebral column",
      color: "#5689b5",
      description:
        "A band down the backs of the vertebral bodies, inside the vertebral canal. It limits bending forward.",
    },
    {
      id: "ligamenta-flava",
      label: "Ligamenta flava",
      group: "Vertebral column",
      color: "#3f78a8",
      description:
        "Elastic yellow ligaments joining the laminae of neighbouring vertebrae. They help straighten the spine after bending.",
    },
    {
      id: "interspinous-ligaments",
      label: "Interspinous ligaments",
      group: "Vertebral column",
      color: "#5689b5",
      description: "Thin sheets joining neighbouring spinous processes.",
    },
    {
      id: "supraspinous-ligament",
      label: "Supraspinous ligament",
      group: "Vertebral column",
      color: "#3f78a8",
      description:
        "A strong cord along the tips of the spinous processes from C7 to the sacrum.",
    },
    {
      id: "nuchal-ligament",
      label: "Nuchal ligament",
      group: "Vertebral column",
      color: "#5689b5",
      description:
        "The upward continuation of the supraspinous ligament in the neck, from C7 to the occipital bone. It anchors neck muscles.",
    },
    {
      id: "intertransverse-ligaments",
      label: "Intertransverse ligaments",
      group: "Vertebral column",
      color: "#3f78a8",
      description:
        "Thin bands between neighbouring transverse processes, most developed in the lumbar spine.",
    },
    {
      id: "intercornual-ligament",
      label: "Intercornual ligament",
      group: "Vertebral column",
      color: "#5689b5",
      description:
        "Joins the cornua of the sacrum and coccyx at the sacrococcygeal joint.",
    },
    {
      id: "cervical-intervertebral-discs",
      label: "Cervical intervertebral discs",
      group: "Vertebral column",
      color: "#2f8f8c",
      description:
        "The 6 discs from C2–C3 to C7–T1. Each has a fibrous ring, the anulus fibrosus, around a soft core.",
    },
    {
      id: "thoracic-intervertebral-discs",
      label: "Thoracic intervertebral discs",
      group: "Vertebral column",
      color: "#45a19c",
      description:
        "The 12 discs from T1–T2 to T12–L1. Each has a fibrous ring, the anulus fibrosus, around a soft core.",
    },
    {
      id: "lumbar-intervertebral-discs",
      label: "Lumbar intervertebral discs",
      group: "Vertebral column",
      color: "#2f8f8c",
      description:
        "The 5 discs from L1–L2 to L5–S1. Each has a fibrous ring, the anulus fibrosus, around a soft core.",
    },
    {
      id: "sacrococcygeal-symphysis",
      label: "Sacrococcygeal symphysis",
      group: "Vertebral column",
      color: "#45a19c",
      description:
        "The fibrocartilaginous joint between the sacrum and the coccyx.",
    },
    {
      id: "radiate-ligament-of-head-of-rib",
      label: "Radiate ligament of head of rib",
      group: "Thorax",
      color: "#3f78a8",
      description:
        "A fan-shaped band from the head of a rib to the two vertebral bodies and the disc it meets.",
    },
    {
      id: "intra-articular-ligament-of-head-of-rib",
      label: "Intra-articular ligament of head of rib",
      group: "Thorax",
      color: "#5689b5",
      description:
        "A short band inside the joint of the head of a rib, from the crest of the head to the intervertebral disc.",
    },
    {
      id: "costotransverse-ligament",
      label: "Costotransverse ligament",
      group: "Thorax",
      color: "#3f78a8",
      description:
        "Joins the neck of a rib to the transverse process of its vertebra.",
    },
    {
      id: "external-intercostal-membrane",
      label: "External intercostal membrane",
      group: "Thorax",
      color: "#7fa37c",
      description:
        "The thin sheet that replaces the external intercostal muscles near the sternum, between the costal cartilages.",
    },
    {
      id: "internal-intercostal-membrane",
      label: "Internal intercostal membrane",
      group: "Thorax",
      color: "#93b48e",
      description:
        "The thin sheet that replaces the internal intercostal muscles near the spine, between the ribs.",
    },
    {
      id: "articular-capsule-of-sternoclavicular-joint",
      label: "Articular capsule of sternoclavicular joint",
      group: "Shoulder girdle",
      color: "#8fb0c8",
      description:
        "The fibrous capsule of the joint between the clavicle and the manubrium, the only bony joint between arm and trunk.",
    },
    {
      id: "articular-disc-of-sternoclavicular-joint",
      label: "Articular disc of sternoclavicular joint",
      group: "Shoulder girdle",
      color: "#2f8f8c",
      description:
        "A disc dividing the sternoclavicular joint in two. It absorbs force passed along the clavicle.",
    },
    {
      id: "anterior-sternoclavicular-ligament",
      label: "Anterior sternoclavicular ligament",
      group: "Shoulder girdle",
      color: "#3f78a8",
      description: "Reinforces the front of the sternoclavicular joint.",
    },
    {
      id: "posterior-sternoclavicular-ligament",
      label: "Posterior sternoclavicular ligament",
      group: "Shoulder girdle",
      color: "#5689b5",
      description: "Reinforces the back of the sternoclavicular joint.",
    },
    {
      id: "interclavicular-ligament",
      label: "Interclavicular ligament",
      group: "Shoulder girdle",
      color: "#3f78a8",
      description:
        "Joins the inner ends of the two clavicles across the top of the manubrium.",
    },
    {
      id: "costoclavicular-ligament",
      label: "Costoclavicular ligament",
      group: "Shoulder girdle",
      color: "#5689b5",
      description:
        "A strong band from the first rib to the underside of the clavicle that limits elevation of the shoulder.",
    },
    {
      id: "articular-capsule-of-acromioclavicular-joint",
      label: "Articular capsule of acromioclavicular joint",
      group: "Shoulder girdle",
      color: "#a2bfd3",
      description:
        "The fibrous capsule of the joint between the clavicle and the acromion of the scapula.",
    },
    {
      id: "articular-disc-of-acromioclavicular-joint",
      label: "Articular disc of acromioclavicular joint",
      group: "Shoulder girdle",
      color: "#45a19c",
      description:
        "An often incomplete disc inside the acromioclavicular joint.",
    },
    {
      id: "acromioclavicular-ligament",
      label: "Acromioclavicular ligament",
      group: "Shoulder girdle",
      color: "#3f78a8",
      description:
        "Strengthens the top of the acromioclavicular joint capsule.",
    },
    {
      id: "conoid-ligament",
      label: "Conoid ligament",
      group: "Shoulder girdle",
      color: "#5689b5",
      description:
        "The cone-shaped inner part of the coracoclavicular ligament, from the coracoid process to the conoid tubercle of the clavicle.",
    },
    {
      id: "trapezoid-ligament",
      label: "Trapezoid ligament",
      group: "Shoulder girdle",
      color: "#3f78a8",
      description:
        "The flat outer part of the coracoclavicular ligament. With the conoid ligament it suspends the scapula from the clavicle.",
    },
    {
      id: "coraco-acromial-ligament",
      label: "Coraco-acromial ligament",
      group: "Shoulder girdle",
      color: "#5689b5",
      description:
        "Spans the coracoid process and the acromion, forming a roof over the shoulder joint.",
    },
    {
      id: "superior-transverse-scapular-ligament",
      label: "Superior transverse scapular ligament",
      group: "Shoulder girdle",
      color: "#3f78a8",
      description:
        "Bridges the suprascapular notch. The suprascapular nerve passes beneath it.",
    },
    {
      id: "inferior-transverse-scapular-ligament",
      label: "Inferior transverse scapular ligament",
      group: "Shoulder girdle",
      color: "#5689b5",
      description:
        "Bridges the spinoglenoid notch at the base of the spine of the scapula.",
    },
    {
      id: "articular-capsule-of-glenohumeral-joint",
      label: "Articular capsule of glenohumeral joint",
      group: "Shoulder",
      color: "#8fb0c8",
      description:
        "The loose capsule of the shoulder joint, which allows its wide range of movement.",
    },
    {
      id: "glenoid-labrum",
      label: "Glenoid labrum",
      group: "Shoulder",
      color: "#2f8f8c",
      description:
        "A fibrocartilage rim that deepens the shallow glenoid cavity of the scapula.",
    },
    {
      id: "superior-glenohumeral-ligament",
      label: "Superior glenohumeral ligament",
      group: "Shoulder",
      color: "#3f78a8",
      description: "A thickening of the upper front of the shoulder capsule.",
    },
    {
      id: "middle-glenohumeral-ligament",
      label: "Middle glenohumeral ligament",
      group: "Shoulder",
      color: "#5689b5",
      description:
        "A thickening of the front of the shoulder capsule that limits outward rotation.",
    },
    {
      id: "inferior-glenohumeral-ligament",
      label: "Inferior glenohumeral ligament",
      group: "Shoulder",
      color: "#3f78a8",
      description:
        "The strongest glenohumeral ligament. It steadies the raised, outward-rotated arm against dislocation.",
    },
    {
      id: "coracohumeral-ligament",
      label: "Coracohumeral ligament",
      group: "Shoulder",
      color: "#5689b5",
      description:
        "A broad band from the coracoid process to the greater tubercle of the humerus, over the top of the joint.",
    },
    {
      id: "transverse-humeral-ligament",
      label: "Transverse humeral ligament",
      group: "Shoulder",
      color: "#3f78a8",
      description:
        "Bridges the intertubercular groove and holds the long tendon of biceps in place.",
    },
    {
      id: "articular-capsule-of-elbow-joint",
      label: "Articular capsule of elbow joint",
      group: "Elbow and forearm",
      color: "#8fb0c8",
      description:
        "The capsule enclosing the humero-ulnar, humeroradial and proximal radio-ulnar joints.",
    },
    {
      id: "ulnar-collateral-ligament",
      label: "Ulnar collateral ligament",
      group: "Elbow and forearm",
      color: "#3f78a8",
      description:
        "A triangular band on the inner side of the elbow that resists sideways force opening the joint.",
    },
    {
      id: "radial-collateral-ligament",
      label: "Radial collateral ligament",
      group: "Elbow and forearm",
      color: "#5689b5",
      description:
        "A fan-shaped band on the outer side of the elbow, blending with the annular ligament.",
    },
    {
      id: "annular-ligament-of-radius",
      label: "Annular ligament of radius",
      group: "Elbow and forearm",
      color: "#3f78a8",
      description:
        "A ring around the head of the radius that holds it against the ulna while it turns.",
    },
    {
      id: "quadrate-ligament",
      label: "Quadrate ligament",
      group: "Elbow and forearm",
      color: "#5689b5",
      description:
        "A short band from the radial notch of the ulna to the neck of the radius.",
    },
    {
      id: "interosseous-membrane-of-forearm",
      label: "Interosseous membrane of forearm",
      group: "Elbow and forearm",
      color: "#7fa37c",
      description:
        "A fibrous sheet joining the radius and ulna. It passes force from the radius to the ulna and anchors forearm muscles.",
    },
    {
      id: "oblique-cord",
      label: "Oblique cord",
      group: "Elbow and forearm",
      color: "#3f78a8",
      description:
        "A small band from the ulnar tuberosity to the radius, above the interosseous membrane.",
    },
    {
      id: "articular-disc-of-distal-radio-ulnar-joint",
      label: "Articular disc of distal radio-ulnar joint",
      group: "Wrist",
      color: "#2f8f8c",
      description:
        "The triangular fibrocartilage between the ulna and the carpal bones.",
    },
    {
      id: "palmar-radio-ulnar-ligament",
      label: "Palmar radio-ulnar ligament",
      group: "Wrist",
      color: "#3f78a8",
      description: "Reinforces the front of the distal radio-ulnar joint.",
    },
    {
      id: "dorsal-radio-ulnar-ligament",
      label: "Dorsal radio-ulnar ligament",
      group: "Wrist",
      color: "#5689b5",
      description: "Reinforces the back of the distal radio-ulnar joint.",
    },
    {
      id: "articular-capsule-of-radiocarpal-joint",
      label: "Articular capsule of radiocarpal joint",
      group: "Wrist",
      color: "#8fb0c8",
      description:
        "The capsule of the wrist joint between the radius and the first row of carpal bones.",
    },
    {
      id: "radial-collateral-ligament-of-wrist-joint",
      label: "Radial collateral ligament of wrist joint",
      group: "Wrist",
      color: "#3f78a8",
      description:
        "Runs from the radial styloid to the scaphoid on the thumb side of the wrist.",
    },
    {
      id: "ulnar-collateral-ligament-of-wrist-joint",
      label: "Ulnar collateral ligament of wrist joint",
      group: "Wrist",
      color: "#5689b5",
      description:
        "Runs from the ulnar styloid to the triquetrum and pisiform on the little-finger side of the wrist.",
    },
    {
      id: "dorsal-radiocarpal-ligament",
      label: "Dorsal radiocarpal ligament",
      group: "Wrist",
      color: "#3f78a8",
      description:
        "Runs obliquely from the back of the radius to the carpal bones.",
    },
    {
      id: "radioscaphocapitate-ligament",
      label: "Radioscaphocapitate ligament",
      group: "Wrist",
      color: "#5689b5",
      description:
        "A palmar band from the radius across the scaphoid to the capitate.",
    },
    {
      id: "radiocapitate-ligament",
      label: "Radiocapitate ligament",
      group: "Wrist",
      color: "#3f78a8",
      description: "A palmar band from the radius to the capitate.",
    },
    {
      id: "ulnolunate-ligament",
      label: "Ulnolunate ligament",
      group: "Wrist",
      color: "#5689b5",
      description:
        "A palmar band from the triangular fibrocartilage to the lunate.",
    },
    {
      id: "ulnotriquetral-ligament",
      label: "Ulnotriquetral ligament",
      group: "Wrist",
      color: "#3f78a8",
      description:
        "A palmar band from the triangular fibrocartilage to the triquetrum.",
    },
    {
      id: "ulnocapitate-ligament",
      label: "Ulnocapitate ligament",
      group: "Wrist",
      color: "#5689b5",
      description: "A palmar band from the ulnar head to the capitate.",
    },
    {
      id: "ulnopisiform-ligament",
      label: "Ulnopisiform ligament",
      group: "Wrist",
      color: "#3f78a8",
      description:
        "A small band from the ulnar side of the wrist to the pisiform.",
    },
    {
      id: "dorsal-ulnocarpal-ligament",
      label: "Dorsal ulnocarpal ligament",
      group: "Wrist",
      color: "#5689b5",
      description:
        "A band on the back of the wrist from the ulnar side to the carpal bones.",
    },
    {
      id: "radiate-carpal-ligament",
      label: "Radiate carpal ligament",
      group: "Wrist",
      color: "#3f78a8",
      description:
        "Fibres radiating from the palmar side of the capitate to the surrounding carpal bones.",
    },
    {
      id: "dorsal-intercarpal-ligaments",
      label: "Dorsal intercarpal ligaments",
      group: "Wrist",
      color: "#5689b5",
      description:
        "Bands joining the carpal bones across the back of the wrist.",
    },
    {
      id: "dorsal-scaphotriquetral-ligament",
      label: "Dorsal scaphotriquetral ligament",
      group: "Wrist",
      color: "#3f78a8",
      description:
        "Part of the dorsal intercarpal ligament from the scaphoid to the triquetrum.",
    },
    {
      id: "palmar-scaphotriquetral-ligament",
      label: "Palmar scaphotriquetral ligament",
      group: "Wrist",
      color: "#5689b5",
      description: "A palmar band from the scaphoid to the triquetrum.",
    },
    {
      id: "scapholunate-interosseous-ligament",
      label: "Scapholunate interosseous ligament",
      group: "Wrist",
      color: "#3f78a8",
      description:
        "Joins the scaphoid and lunate. Its tear is the most common cause of carpal instability.",
    },
    {
      id: "lunotriquetral-interosseous-ligament",
      label: "Lunotriquetral interosseous ligament",
      group: "Wrist",
      color: "#5689b5",
      description: "Joins the lunate and triquetrum.",
    },
    {
      id: "palmar-lunotriquetral-ligament",
      label: "Palmar lunotriquetral ligament",
      group: "Wrist",
      color: "#3f78a8",
      description: "Joins the palmar surfaces of the lunate and triquetrum.",
    },
    {
      id: "scaphocapitate-ligament",
      label: "Scaphocapitate ligament",
      group: "Wrist",
      color: "#5689b5",
      description: "A palmar band from the scaphoid to the capitate.",
    },
    {
      id: "triquetrocapitate-ligament",
      label: "Triquetrocapitate ligament",
      group: "Wrist",
      color: "#3f78a8",
      description: "A palmar band from the triquetrum to the capitate.",
    },
    {
      id: "triquetrohamate-ligament",
      label: "Triquetrohamate ligament",
      group: "Wrist",
      color: "#5689b5",
      description: "Joins the triquetrum and hamate.",
    },
    {
      id: "scaphotrapeziotrapezoidal-ligament",
      label: "Scaphotrapeziotrapezoidal ligament",
      group: "Wrist",
      color: "#3f78a8",
      description:
        "Joins the scaphoid to the trapezium and trapezoid at the base of the thumb.",
    },
    {
      id: "trapeziotrapezoidal-interosseous-ligament",
      label: "Trapeziotrapezoidal interosseous ligament",
      group: "Wrist",
      color: "#5689b5",
      description: "Joins the trapezium and trapezoid.",
    },
    {
      id: "trapezoideocapitate-interosseous-ligament",
      label: "Trapezoideocapitate interosseous ligament",
      group: "Wrist",
      color: "#3f78a8",
      description: "Joins the trapezoid and capitate inside their joint.",
    },
    {
      id: "palmar-trapezoideocapitate-ligament",
      label: "Palmar trapezoideocapitate ligament",
      group: "Wrist",
      color: "#5689b5",
      description: "Joins the palmar surfaces of the trapezoid and capitate.",
    },
    {
      id: "capitohamate-interosseous-ligament",
      label: "Capitohamate interosseous ligament",
      group: "Wrist",
      color: "#3f78a8",
      description: "Joins the capitate and hamate inside their joint.",
    },
    {
      id: "palmar-capitohamate-ligament",
      label: "Palmar capitohamate ligament",
      group: "Wrist",
      color: "#5689b5",
      description: "Joins the palmar surfaces of the capitate and hamate.",
    },
    {
      id: "pisotriquetral-ligament",
      label: "Pisotriquetral ligament",
      group: "Wrist",
      color: "#3f78a8",
      description: "Holds the pisiform against the triquetrum.",
    },
    {
      id: "pisohamate-ligament",
      label: "Pisohamate ligament",
      group: "Wrist",
      color: "#5689b5",
      description:
        "Continues the pull of flexor carpi ulnaris from the pisiform to the hook of the hamate.",
    },
    {
      id: "pisometacarpal-ligament",
      label: "Pisometacarpal ligament",
      group: "Wrist",
      color: "#3f78a8",
      description:
        "Continues the pull of flexor carpi ulnaris from the pisiform to the base of the fifth metacarpal.",
    },
    {
      id: "palmar-carpometacarpal-ligaments",
      label: "Palmar carpometacarpal ligaments",
      group: "Hand",
      color: "#3f78a8",
      description:
        "Join the distal carpal bones to the bases of the metacarpals on the palm side.",
    },
    {
      id: "dorsal-carpometacarpal-ligaments",
      label: "Dorsal carpometacarpal ligaments",
      group: "Hand",
      color: "#5689b5",
      description:
        "Join the distal carpal bones to the bases of the metacarpals on the back of the hand.",
    },
    {
      id: "palmar-metacarpal-ligaments",
      label: "Palmar metacarpal ligaments",
      group: "Hand",
      color: "#3f78a8",
      description:
        "Join the bases of neighbouring metacarpals on the palm side.",
    },
    {
      id: "dorsal-metacarpal-ligaments",
      label: "Dorsal metacarpal ligaments",
      group: "Hand",
      color: "#5689b5",
      description:
        "Join the bases of neighbouring metacarpals on the back of the hand.",
    },
    {
      id: "interosseous-metacarpal-ligaments",
      label: "Interosseous metacarpal ligaments",
      group: "Hand",
      color: "#3f78a8",
      description:
        "Join the bases of neighbouring metacarpals between their joint surfaces.",
    },
    {
      id: "articular-capsules-of-metacarpophalangeal-joints",
      label: "Articular capsules of metacarpophalangeal joints",
      group: "Hand",
      color: "#8fb0c8",
      description:
        "The capsules of the knuckle joints between the metacarpals and the proximal phalanges.",
    },
    {
      id: "collateral-metacarpophalangeal-ligaments",
      label: "Collateral metacarpophalangeal ligaments",
      group: "Hand",
      color: "#5689b5",
      description:
        "Strengthen the sides of the knuckle joints. They are tight when the fingers are bent.",
    },
    {
      id: "deep-transverse-metacarpal-ligament",
      label: "Deep transverse metacarpal ligament",
      group: "Hand",
      color: "#3f78a8",
      description:
        "Joins the palmar plates of the second to fifth knuckle joints, holding the metacarpal heads together.",
    },
    {
      id: "articular-capsules-of-proximal-interphalangeal-joints",
      label: "Articular capsules of proximal interphalangeal joints",
      group: "Hand",
      color: "#a2bfd3",
      description: "The capsules of the middle finger joints.",
    },
    {
      id: "articular-capsules-of-distal-interphalangeal-joints",
      label: "Articular capsules of distal interphalangeal joints",
      group: "Hand",
      color: "#8fb0c8",
      description: "The capsules of the finger joints nearest the fingertips.",
    },
    {
      id: "collateral-interphalangeal-ligaments-of-hand",
      label: "Collateral interphalangeal ligaments of hand",
      group: "Hand",
      color: "#5689b5",
      description:
        "Strengthen the sides of the finger joints and keep them moving as hinges.",
    },
    {
      id: "palmar-interphalangeal-ligaments",
      label: "Palmar interphalangeal ligaments",
      group: "Hand",
      color: "#3f78a8",
      description:
        "Thick palmar plates on the front of the finger joints that stop them bending backward.",
    },
    {
      id: "anterior-sacro-iliac-ligament",
      label: "Anterior sacro-iliac ligament",
      group: "Pelvis",
      color: "#3f78a8",
      description: "A thin sheet across the front of the sacro-iliac joint.",
    },
    {
      id: "interosseous-sacro-iliac-ligament",
      label: "Interosseous sacro-iliac ligament",
      group: "Pelvis",
      color: "#5689b5",
      description:
        "Short, very strong fibres filling the gap between sacrum and ilium behind the joint, the main bond of the sacro-iliac joint.",
    },
    {
      id: "posterior-sacro-iliac-ligament",
      label: "Posterior sacro-iliac ligament",
      group: "Pelvis",
      color: "#3f78a8",
      description:
        "Bands from the back of the sacrum to the ilium that cover the interosseous ligament.",
    },
    {
      id: "iliolumbar-ligament",
      label: "Iliolumbar ligament",
      group: "Pelvis",
      color: "#5689b5",
      description:
        "Joins the transverse process of L5 to the iliac crest and anchors the lowest vertebra to the pelvis.",
    },
    {
      id: "sacrotuberous-ligament",
      label: "Sacrotuberous ligament",
      group: "Pelvis",
      color: "#3f78a8",
      description:
        "A long band from the sacrum and coccyx to the ischial tuberosity. It resists the sacrum tipping forward.",
    },
    {
      id: "sacrospinous-ligament",
      label: "Sacrospinous ligament",
      group: "Pelvis",
      color: "#5689b5",
      description:
        "A triangular band from the sacrum to the ischial spine. It divides the greater and lesser sciatic foramina.",
    },
    {
      id: "obturator-membrane",
      label: "Obturator membrane",
      group: "Pelvis",
      color: "#7fa37c",
      description:
        "A fibrous sheet closing the obturator foramen, leaving a gap above for the obturator vessels and nerve.",
    },
    {
      id: "pubic-symphysis",
      label: "Pubic symphysis",
      group: "Pelvis",
      color: "#2f8f8c",
      description:
        "The cartilaginous joint between the two pubic bones, built around the fibrocartilage interpubic disc.",
    },
    {
      id: "superior-pubic-ligament",
      label: "Superior pubic ligament",
      group: "Pelvis",
      color: "#3f78a8",
      description:
        "Runs along the top of the pubic symphysis between the pubic tubercles.",
    },
    {
      id: "inferior-pubic-ligament",
      label: "Inferior pubic ligament",
      group: "Pelvis",
      color: "#5689b5",
      description:
        "An arched band along the lower edge of the pubic symphysis, rounding off the pubic arch.",
    },
    {
      id: "articular-capsule-of-hip-joint",
      label: "Articular capsule of hip joint",
      group: "Hip",
      color: "#8fb0c8",
      description:
        "The strong capsule of the hip joint, from the rim of the acetabulum to the neck of the femur.",
    },
    {
      id: "acetabular-labrum",
      label: "Acetabular labrum",
      group: "Hip",
      color: "#2f8f8c",
      description:
        "A fibrocartilage rim that deepens the acetabulum and grips the head of the femur.",
    },
    {
      id: "transverse-acetabular-ligament",
      label: "Transverse acetabular ligament",
      group: "Hip",
      color: "#3f78a8",
      description:
        "Bridges the acetabular notch, completing the ring of the labrum.",
    },
    {
      id: "ligament-of-head-of-femur",
      label: "Ligament of head of femur",
      group: "Hip",
      color: "#5689b5",
      description:
        "A flat band from the acetabular notch to the fovea of the femoral head. It carries a small artery to the head.",
    },
    {
      id: "descending-part-of-iliofemoral-ligament",
      label: "Descending part of iliofemoral ligament",
      group: "Hip",
      color: "#3f78a8",
      description:
        "The inner limb of the Y-shaped iliofemoral ligament, the strongest ligament in the body. It stops the hip extending too far.",
    },
    {
      id: "transverse-part-of-iliofemoral-ligament",
      label: "Transverse part of iliofemoral ligament",
      group: "Hip",
      color: "#5689b5",
      description:
        "The outer limb of the Y-shaped iliofemoral ligament, to the upper intertrochanteric line.",
    },
    {
      id: "pubofemoral-ligament",
      label: "Pubofemoral ligament",
      group: "Hip",
      color: "#3f78a8",
      description:
        "Strengthens the front and underside of the hip capsule and limits spreading of the legs.",
    },
    {
      id: "ischiofemoral-ligament",
      label: "Ischiofemoral ligament",
      group: "Hip",
      color: "#5689b5",
      description:
        "Spirals from the ischium over the back of the hip capsule and limits inward rotation.",
    },
    {
      id: "zona-orbicularis",
      label: "Zona orbicularis",
      group: "Hip",
      color: "#3f78a8",
      description:
        "Circular fibres of the hip capsule that collar the neck of the femur.",
    },
    {
      id: "frenula-capsulae",
      label: "Frenula capsulae",
      group: "Hip",
      color: "#a2bfd3",
      description:
        "Folds of synovial membrane running along the neck of the femur inside the hip capsule.",
    },
    {
      id: "articular-capsule-of-knee-joint",
      label: "Articular capsule of knee joint",
      group: "Knee",
      color: "#8fb0c8",
      description:
        "The thin fibrous capsule of the knee, reinforced by surrounding tendons and ligaments.",
    },
    {
      id: "anterior-cruciate-ligament",
      label: "Anterior cruciate ligament",
      group: "Knee",
      color: "#3f78a8",
      description:
        "Crosses inside the knee from the front of the tibia to the lateral femoral condyle. It stops the tibia sliding forward.",
    },
    {
      id: "posterior-cruciate-ligament",
      label: "Posterior cruciate ligament",
      group: "Knee",
      color: "#5689b5",
      description:
        "Crosses inside the knee from the back of the tibia to the medial femoral condyle. It stops the tibia sliding backward.",
    },
    {
      id: "medial-meniscus",
      label: "Medial meniscus",
      group: "Knee",
      color: "#2f8f8c",
      description:
        "A C-shaped fibrocartilage on the medial tibial plateau. It is fixed to the capsule, which makes it the meniscus most often torn.",
    },
    {
      id: "lateral-meniscus",
      label: "Lateral meniscus",
      group: "Knee",
      color: "#45a19c",
      description:
        "A nearly circular fibrocartilage on the lateral tibial plateau, more mobile than the medial meniscus.",
    },
    {
      id: "transverse-ligament-of-knee",
      label: "Transverse ligament of knee",
      group: "Knee",
      color: "#3f78a8",
      description: "Joins the front edges of the two menisci.",
    },
    {
      id: "anterior-meniscotibial-ligament-medial-meniscus",
      label: "Anterior meniscotibial ligament (medial meniscus)",
      group: "Knee",
      color: "#5689b5",
      description:
        "Anchors the front horn of the medial meniscus to the tibia.",
    },
    {
      id: "posterior-meniscotibial-ligament-medial-meniscus",
      label: "Posterior meniscotibial ligament (medial meniscus)",
      group: "Knee",
      color: "#3f78a8",
      description: "Anchors the back horn of the medial meniscus to the tibia.",
    },
    {
      id: "anterior-meniscotibial-ligament-lateral-meniscus",
      label: "Anterior meniscotibial ligament (lateral meniscus)",
      group: "Knee",
      color: "#5689b5",
      description:
        "Anchors the front horn of the lateral meniscus to the tibia.",
    },
    {
      id: "posterior-meniscotibial-ligament-lateral-meniscus",
      label: "Posterior meniscotibial ligament (lateral meniscus)",
      group: "Knee",
      color: "#3f78a8",
      description:
        "Anchors the back horn of the lateral meniscus to the tibia.",
    },
    {
      id: "superficial-part-of-tibial-collateral-ligament",
      label: "Superficial part of tibial collateral ligament",
      group: "Knee",
      color: "#5689b5",
      description:
        "The long outer layer of the medial collateral ligament, from the medial femoral epicondyle to the tibia. It resists the knee bending inward.",
    },
    {
      id: "deep-part-of-tibial-collateral-ligament",
      label: "Deep part of tibial collateral ligament",
      group: "Knee",
      color: "#3f78a8",
      description:
        "The short inner layer of the medial collateral ligament, attached to the medial meniscus.",
    },
    {
      id: "fibular-collateral-ligament",
      label: "Fibular collateral ligament",
      group: "Knee",
      color: "#5689b5",
      description:
        "A cord from the lateral femoral epicondyle to the head of the fibula. It resists the knee bending outward.",
    },
    {
      id: "oblique-popliteal-ligament",
      label: "Oblique popliteal ligament",
      group: "Knee",
      color: "#3f78a8",
      description:
        "An expansion of the semimembranosus tendon across the back of the knee capsule.",
    },
    {
      id: "arcuate-popliteal-ligament",
      label: "Arcuate popliteal ligament",
      group: "Knee",
      color: "#5689b5",
      description:
        "A Y-shaped band arching over the popliteus tendon at the back of the knee.",
    },
    {
      id: "popliteofibular-ligament",
      label: "Popliteofibular ligament",
      group: "Knee",
      color: "#3f78a8",
      description:
        "Joins the popliteus tendon to the head of the fibula and steadies the back of the outer knee.",
    },
    {
      id: "meniscopatellar-ligament",
      label: "Meniscopatellar ligament",
      group: "Knee",
      color: "#5689b5",
      description: "A band from the side of the patella to the meniscus.",
    },
    {
      id: "infrapatellar-fat-pad",
      label: "Infrapatellar fat pad",
      group: "Knee",
      color: "#dfbd6c",
      description:
        "A pad of fat behind the patellar ligament, inside the capsule but outside the synovial cavity.",
    },
    {
      id: "articular-capsule-of-superior-tibiofibular-joint",
      label: "Articular capsule of superior tibiofibular joint",
      group: "Knee",
      color: "#a2bfd3",
      description:
        "The capsule of the small joint between the head of the fibula and the lateral condyle of the tibia.",
    },
    {
      id: "anterior-ligament-of-fibular-head",
      label: "Anterior ligament of fibular head",
      group: "Knee",
      color: "#3f78a8",
      description: "Reinforces the front of the superior tibiofibular joint.",
    },
    {
      id: "posterior-ligament-of-fibular-head",
      label: "Posterior ligament of fibular head",
      group: "Knee",
      color: "#5689b5",
      description: "Reinforces the back of the superior tibiofibular joint.",
    },
    {
      id: "interosseous-membrane-of-leg",
      label: "Interosseous membrane of leg",
      group: "Leg and ankle",
      color: "#7fa37c",
      description:
        "A fibrous sheet joining the tibia and fibula that separates the front and back muscles of the leg.",
    },
    {
      id: "anterior-tibiofibular-ligament",
      label: "Anterior tibiofibular ligament",
      group: "Leg and ankle",
      color: "#3f78a8",
      description:
        "Joins the lower ends of the tibia and fibula at the front of the ankle. It is injured in a high ankle sprain.",
    },
    {
      id: "posterior-tibiofibular-ligament",
      label: "Posterior tibiofibular ligament",
      group: "Leg and ankle",
      color: "#5689b5",
      description:
        "Joins the lower ends of the tibia and fibula at the back of the ankle.",
    },
    {
      id: "transverse-tibiofibular-ligament",
      label: "Transverse tibiofibular ligament",
      group: "Leg and ankle",
      color: "#3f78a8",
      description:
        "The deep lower part of the posterior tibiofibular ligament, deepening the ankle socket from behind.",
    },
    {
      id: "anterior-talofibular-ligament",
      label: "Anterior talofibular ligament",
      group: "Leg and ankle",
      color: "#5689b5",
      description:
        "Joins the lateral malleolus to the talus. It is the ligament most often torn in an ankle sprain.",
    },
    {
      id: "calcaneofibular-ligament",
      label: "Calcaneofibular ligament",
      group: "Leg and ankle",
      color: "#3f78a8",
      description:
        "A cord from the tip of the lateral malleolus to the calcaneus.",
    },
    {
      id: "posterior-talofibular-ligament",
      label: "Posterior talofibular ligament",
      group: "Leg and ankle",
      color: "#5689b5",
      description:
        "The strongest of the lateral ankle ligaments, from the lateral malleolus to the back of the talus.",
    },
    {
      id: "tibionavicular-ligament",
      label: "Tibionavicular ligament",
      group: "Leg and ankle",
      color: "#3f78a8",
      description:
        "The front part of the deltoid ligament, from the medial malleolus to the navicular.",
    },
    {
      id: "tibiocalcaneal-ligament",
      label: "Tibiocalcaneal ligament",
      group: "Leg and ankle",
      color: "#5689b5",
      description:
        "The middle part of the deltoid ligament, from the medial malleolus to the sustentaculum tali of the calcaneus.",
    },
    {
      id: "posterior-tibiotalar-ligament",
      label: "Posterior tibiotalar ligament",
      group: "Leg and ankle",
      color: "#3f78a8",
      description:
        "The back part of the deltoid ligament, from the medial malleolus to the talus.",
    },
    {
      id: "talocalcaneal-interosseous-ligament",
      label: "Talocalcaneal interosseous ligament",
      group: "Foot",
      color: "#3f78a8",
      description:
        "A strong band in the tarsal sinus joining the talus and calcaneus.",
    },
    {
      id: "anterior-talocalcaneal-ligament",
      label: "Anterior talocalcaneal ligament",
      group: "Foot",
      color: "#5689b5",
      description:
        "Joins the neck of the talus to the calcaneus in front of the subtalar joint.",
    },
    {
      id: "lateral-talocalcaneal-ligament",
      label: "Lateral talocalcaneal ligament",
      group: "Foot",
      color: "#3f78a8",
      description: "Joins the outer sides of the talus and calcaneus.",
    },
    {
      id: "medial-talocalcaneal-ligament",
      label: "Medial talocalcaneal ligament",
      group: "Foot",
      color: "#5689b5",
      description: "Joins the inner sides of the talus and calcaneus.",
    },
    {
      id: "posterior-talocalcaneal-ligament",
      label: "Posterior talocalcaneal ligament",
      group: "Foot",
      color: "#3f78a8",
      description: "Joins the back of the talus to the calcaneus.",
    },
    {
      id: "talonavicular-ligament",
      label: "Talonavicular ligament",
      group: "Foot",
      color: "#5689b5",
      description: "Joins the neck of the talus to the top of the navicular.",
    },
    {
      id: "plantar-calcaneonavicular-ligament",
      label: "Plantar calcaneonavicular ligament",
      group: "Foot",
      color: "#3f78a8",
      description:
        "The spring ligament, from the sustentaculum tali to the navicular. It supports the head of the talus and the arch.",
    },
    {
      id: "calcaneonavicular-ligament",
      label: "Calcaneonavicular ligament",
      group: "Foot",
      color: "#5689b5",
      description:
        "The inner limb of the bifurcate ligament, from the calcaneus to the navicular.",
    },
    {
      id: "calcaneocuboid-ligament",
      label: "Calcaneocuboid ligament",
      group: "Foot",
      color: "#3f78a8",
      description:
        "The outer limb of the bifurcate ligament, from the calcaneus to the cuboid.",
    },
    {
      id: "dorsal-calcaneocuboid-ligament",
      label: "Dorsal calcaneocuboid ligament",
      group: "Foot",
      color: "#5689b5",
      description: "Joins the tops of the calcaneus and cuboid.",
    },
    {
      id: "plantar-calcaneocuboid-ligament",
      label: "Plantar calcaneocuboid ligament",
      group: "Foot",
      color: "#3f78a8",
      description:
        "The short plantar ligament, a deep band from the calcaneus to the cuboid that supports the lateral arch.",
    },
    {
      id: "long-plantar-ligament",
      label: "Long plantar ligament",
      group: "Foot",
      color: "#5689b5",
      description:
        "The longest ligament of the foot, from the calcaneus to the cuboid and the bases of the outer metatarsals.",
    },
    {
      id: "dorsal-cuboideonavicular-ligament",
      label: "Dorsal cuboideonavicular ligament",
      group: "Foot",
      color: "#3f78a8",
      description: "Joins the tops of the cuboid and navicular.",
    },
    {
      id: "plantar-cuboideonavicular-ligament",
      label: "Plantar cuboideonavicular ligament",
      group: "Foot",
      color: "#5689b5",
      description: "Joins the soles of the cuboid and navicular.",
    },
    {
      id: "dorsal-cuneonavicular-ligaments",
      label: "Dorsal cuneonavicular ligaments",
      group: "Foot",
      color: "#3f78a8",
      description:
        "Join the navicular to the three cuneiforms on the top of the foot.",
    },
    {
      id: "plantar-cuneonavicular-ligaments",
      label: "Plantar cuneonavicular ligaments",
      group: "Foot",
      color: "#5689b5",
      description: "Join the navicular to the three cuneiforms on the sole.",
    },
    {
      id: "dorsal-intercuneiform-ligaments",
      label: "Dorsal intercuneiform ligaments",
      group: "Foot",
      color: "#3f78a8",
      description: "Join neighbouring cuneiforms on the top of the foot.",
    },
    {
      id: "plantar-intercuneiform-ligaments",
      label: "Plantar intercuneiform ligaments",
      group: "Foot",
      color: "#5689b5",
      description: "Join neighbouring cuneiforms on the sole.",
    },
    {
      id: "intercuneiform-interosseous-ligaments",
      label: "Intercuneiform interosseous ligaments",
      group: "Foot",
      color: "#3f78a8",
      description: "Join neighbouring cuneiforms between their joint surfaces.",
    },
    {
      id: "dorsal-cuneocuboid-ligament",
      label: "Dorsal cuneocuboid ligament",
      group: "Foot",
      color: "#5689b5",
      description:
        "Joins the lateral cuneiform and cuboid on the top of the foot.",
    },
    {
      id: "plantar-cuneocuboid-ligament",
      label: "Plantar cuneocuboid ligament",
      group: "Foot",
      color: "#3f78a8",
      description: "Joins the lateral cuneiform and cuboid on the sole.",
    },
    {
      id: "cuneocuboid-interosseous-ligament",
      label: "Cuneocuboid interosseous ligament",
      group: "Foot",
      color: "#5689b5",
      description:
        "Joins the lateral cuneiform and cuboid between their joint surfaces.",
    },
    {
      id: "dorsal-tarsometatarsal-ligaments",
      label: "Dorsal tarsometatarsal ligaments",
      group: "Foot",
      color: "#3f78a8",
      description:
        "Join the cuneiforms and cuboid to the bases of the metatarsals on the top of the foot.",
    },
    {
      id: "plantar-tarsometatarsal-ligaments",
      label: "Plantar tarsometatarsal ligaments",
      group: "Foot",
      color: "#5689b5",
      description:
        "Join the cuneiforms and cuboid to the bases of the metatarsals on the sole.",
    },
    {
      id: "cuneometatarsal-interosseous-ligaments",
      label: "Cuneometatarsal interosseous ligaments",
      group: "Foot",
      color: "#3f78a8",
      description:
        "Includes the Lisfranc ligament, from the medial cuneiform to the base of the second metatarsal.",
    },
    {
      id: "dorsal-metatarsal-ligaments",
      label: "Dorsal metatarsal ligaments",
      group: "Foot",
      color: "#5689b5",
      description:
        "Join the bases of neighbouring metatarsals on the top of the foot.",
    },
    {
      id: "plantar-metatarsal-ligaments",
      label: "Plantar metatarsal ligaments",
      group: "Foot",
      color: "#3f78a8",
      description: "Join the bases of neighbouring metatarsals on the sole.",
    },
    {
      id: "metatarsal-interosseous-ligaments",
      label: "Metatarsal interosseous ligaments",
      group: "Foot",
      color: "#5689b5",
      description:
        "Join the bases of neighbouring metatarsals between their joint surfaces.",
    },
    {
      id: "intersesamoid-ligament",
      label: "Intersesamoid ligament",
      group: "Foot",
      color: "#3f78a8",
      description:
        "Joins the two sesamoid bones under the head of the first metatarsal.",
    },
    {
      id: "articular-capsules-of-metatarsophalangeal-joints",
      label: "Articular capsules of metatarsophalangeal joints",
      group: "Foot",
      color: "#8fb0c8",
      description:
        "The capsules of the joints between the metatarsals and the proximal phalanges of the toes.",
    },
    {
      id: "collateral-metatarsophalangeal-ligaments",
      label: "Collateral metatarsophalangeal ligaments",
      group: "Foot",
      color: "#5689b5",
      description: "Strengthen the sides of the metatarsophalangeal joints.",
    },
    {
      id: "plantar-metatarsophalangeal-ligaments",
      label: "Plantar metatarsophalangeal ligaments",
      group: "Foot",
      color: "#3f78a8",
      description: "Thick plantar plates under the metatarsophalangeal joints.",
    },
    {
      id: "deep-transverse-metatarsal-ligament",
      label: "Deep transverse metatarsal ligament",
      group: "Foot",
      color: "#5689b5",
      description:
        "Joins the plantar plates of all five metatarsophalangeal joints, tying the metatarsal heads together.",
    },
    {
      id: "articular-capsule-of-interphalangeal-joint-of-great-toe",
      label: "Articular capsule of interphalangeal joint of great toe",
      group: "Foot",
      color: "#a2bfd3",
      description: "The capsule of the single joint of the big toe.",
    },
    {
      id: "articular-capsules-of-proximal-interphalangeal-joints-of-foot",
      label: "Articular capsules of proximal interphalangeal joints of foot",
      group: "Foot",
      color: "#8fb0c8",
      description: "The capsules of the first joints of the lesser toes.",
    },
    {
      id: "articular-capsules-of-distal-interphalangeal-joints-of-foot",
      label: "Articular capsules of distal interphalangeal joints of foot",
      group: "Foot",
      color: "#a2bfd3",
      description: "The capsules of the toe joints nearest the tips.",
    },
    {
      id: "collateral-interphalangeal-ligaments-of-foot",
      label: "Collateral interphalangeal ligaments of foot",
      group: "Foot",
      color: "#3f78a8",
      description: "Strengthen the sides of the toe joints.",
    },
    {
      id: "plantar-interphalangeal-ligaments",
      label: "Plantar interphalangeal ligaments",
      group: "Foot",
      color: "#5689b5",
      description: "Plantar plates under the toe joints.",
    },
    {
      id: "skull-hyoid-and-larynx",
      label: "Skull, hyoid and larynx",
      group: "Bones",
      color: "#ece6d8",
      description:
        "Bones shown for context, simplified from the same Z-Anatomy model. The skeleton component has every bone on its own.",
    },
    {
      id: "vertebrae",
      label: "Vertebrae",
      group: "Bones",
      color: "#e3dccb",
      description:
        "Bones shown for context, simplified from the same Z-Anatomy model. The skeleton component has every bone on its own.",
    },
    {
      id: "thoracic-cage",
      label: "Thoracic cage",
      group: "Bones",
      color: "#ece6d8",
      description:
        "Bones shown for context, simplified from the same Z-Anatomy model. The skeleton component has every bone on its own.",
    },
    {
      id: "bones-of-shoulder-girdle-and-arm",
      label: "Bones of shoulder girdle and arm",
      group: "Bones",
      color: "#e3dccb",
      description:
        "Bones shown for context, simplified from the same Z-Anatomy model. The skeleton component has every bone on its own.",
    },
    {
      id: "hip-bones",
      label: "Hip bones",
      group: "Bones",
      color: "#ece6d8",
      description:
        "Bones shown for context, simplified from the same Z-Anatomy model. The skeleton component has every bone on its own.",
    },
    {
      id: "bones-of-leg-and-foot",
      label: "Bones of leg and foot",
      group: "Bones",
      color: "#e3dccb",
      description:
        "Bones shown for context, simplified from the same Z-Anatomy model. The skeleton component has every bone on its own.",
    },
  ],
  attribution: {
    credit:
      "Z-Anatomy, based in part on BodyParts3D, © The Database Center for Life Science, licensed under CC Attribution-Share Alike 4.0",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    source:
      "https://github.com/organui/organui/blob/master/apps/web/public/models/joints.ATTRIBUTION.md",
  },
}

export type JointsProps = Omit<OrganViewerProps, "model">

export function Joints(props: JointsProps) {
  return <OrganViewer model={jointsModel} {...props} />
}

// A rupture of the anterior cruciate ligament with the medial collateral
// ligament and medial meniscus, the "unhappy triad", on the knees of the
// whole-body joints model.
export const aclRupture: Condition = {
  name: "ACL rupture",
  code: "S83.7",
  summary:
    "A twist on a planted foot tears the anterior cruciate ligament, often with the medial collateral ligament and medial meniscus. Without it the knee can give way when pivoting.",
  scales: [
    {
      id: "joints",
      label: "Knees",
      model: jointsModel,
      defaultView: "Knees",
      findings: {
        "anterior-cruciate-ligament": {
          affected: true,
          description:
            "Torn, usually near its femoral end, with an audible pop. It stops the tibia sliding forward on the femur, so the Lachman test shows extra movement with a soft end point.",
        },
        "superficial-part-of-tibial-collateral-ligament": {
          affected: true,
          description:
            "Torn by the valgus force that bends the knee inwards. Opening on the inside of the knee is tested with it slightly bent.",
        },
        "deep-part-of-tibial-collateral-ligament": {
          affected: true,
          description:
            "Torn with the superficial part. It is attached to the medial meniscus, which tears with it.",
        },
        "medial-meniscus": {
          affected: true,
          description:
            "Torn at its back and edge, where the collateral ligament holds it. It can catch. A torn piece that locks the knee needs urgent surgery.",
        },
        "articular-capsule-of-knee-joint": {
          affected: true,
          description:
            "Swells with blood within hours (haemarthrosis), from the torn ligament's vessels.",
        },
        "posterior-cruciate-ligament": {
          affected: false,
          description:
            "Intact: no posterior sag of the tibia. It is torn by a blow to the front of a bent knee instead.",
        },
        "lateral-meniscus": {
          affected: false,
          description:
            "Intact here, though it is the meniscus most often torn at the time of an ACL tear.",
        },
        "fibular-collateral-ligament": {
          affected: false,
          description: "Intact: the outside of the knee is stable.",
        },
      },
    },
  ],
  stages: [
    {
      id: "acute",
      label: "Acute",
      time: "Weeks 0–6",
      summary:
        "Pain, a swollen knee within hours and inability to carry on playing. Rest, ice, a brace and physiotherapy start at once; MRI confirms what is torn.",
    },
    {
      id: "reconstructed",
      label: "Reconstructed",
      time: "Months 2–12",
      summary:
        "People who want to return to pivoting sport, or whose knee keeps giving way, have the ligament reconstructed once the knee settles. Return to sport takes at least nine months after surgery.",
      findings: {
        joints: {
          "anterior-cruciate-ligament": {
            affected: true,
            description:
              "Replaced by a graft of hamstring, patellar or quadriceps tendon, passed through tunnels in the femur and tibia. It remodels into a ligament over one to two years.",
          },
          "superficial-part-of-tibial-collateral-ligament": {
            affected: false,
            description:
              "Healed in a brace; the medial collateral ligament usually heals without surgery.",
          },
          "deep-part-of-tibial-collateral-ligament": {
            affected: false,
            description: "Healed with the superficial part.",
          },
          "medial-meniscus": {
            affected: true,
            description:
              "Repaired with sutures at the same operation, to keep as much meniscus as possible.",
          },
          "articular-capsule-of-knee-joint": {
            affected: false,
            description: "The swelling has settled.",
          },
        },
      },
      investigations: [
        { name: "Lachman test", result: "Firm end point" },
        { name: "Range of motion", result: "0–135°" },
        { name: "Hop test", result: "92% of other side" },
      ],
    },
    {
      id: "deficient",
      label: "Without reconstruction",
      alternative: true,
      time: "Years",
      summary:
        "Many knees do well with rehabilitation alone. In some the knee keeps giving way when pivoting. Each episode can tear the menisci and wear the cartilage, raising the risk of osteoarthritis.",
      findings: {
        joints: {
          "anterior-cruciate-ligament": {
            affected: true,
            description:
              "Not functioning; the stump has scarred to the posterior cruciate ligament. The outer tibia slips forward and rotates when pivoting (positive pivot shift).",
          },
          "superficial-part-of-tibial-collateral-ligament": {
            affected: false,
            description:
              "Healed without surgery, sometimes with a little residual laxity.",
          },
          "deep-part-of-tibial-collateral-ligament": {
            affected: false,
            description: "Healed with the superficial part.",
          },
          "medial-meniscus": {
            affected: true,
            description:
              "Torn again with each episode of giving way. Losing it overloads the cartilage beneath and speeds osteoarthritis.",
          },
          "lateral-meniscus": {
            affected: true,
            description: "Now torn too, from repeated instability.",
          },
          "articular-capsule-of-knee-joint": {
            affected: true,
            description:
              "Recurrent effusions after each episode, and the joint lining thickens as osteoarthritis begins.",
          },
        },
      },
      investigations: [
        { name: "Pivot shift", result: "Positive", flag: "abnormal" },
        { name: "MRI", result: "Bucket-handle tear", flag: "abnormal" },
        { name: "X-ray", result: "Early joint space loss", flag: "abnormal" },
      ],
    },
  ],
  events: [
    {
      stage: "acute",
      label: "Lachman test",
      description:
        "The tibia slides forward on the femur with a soft end point; the most sensitive test for a torn ACL.",
    },
    {
      stage: "acute",
      label: "MRI",
      description:
        "Confirms the ACL tear and shows the collateral ligament, meniscus and bone bruising that come with it.",
    },
    {
      stage: "reconstructed",
      label: "Reconstruction",
      description:
        "Once the swelling settles and the knee moves fully, a tendon graft replaces the ligament, and a torn meniscus is repaired at the same operation.",
    },
    {
      stage: "reconstructed",
      label: "Return to sport",
      time: "9 months after surgery",
      description:
        "After rehabilitation and tests of strength and hopping against the other leg; returning earlier raises the risk of tearing it again.",
    },
    {
      stage: "deficient",
      label: "Rehabilitation",
      description:
        "Structured strength and balance training, with or without giving up pivoting sport. If the knee still gives way, a delayed reconstruction is offered.",
    },
  ],
  investigations: [
    { name: "Lachman test", result: "Positive", flag: "abnormal" },
    { name: "Valgus stress", result: "Opens at 30°", flag: "abnormal" },
    { name: "X-ray", result: "No fracture" },
    { name: "MRI", result: "ACL, MCL, meniscus tears", flag: "abnormal" },
  ],
}

/** The knees just after the injury, the stage the viewer opens on. */
export const aclRuptureModel = conditionModel(aclRupture)

export type AclRuptureProps = Omit<ConditionViewerProps, "condition">

export function AclRupture(props: AclRuptureProps) {
  return <ConditionViewer condition={aclRupture} {...props} />
}

export default AclRupture
