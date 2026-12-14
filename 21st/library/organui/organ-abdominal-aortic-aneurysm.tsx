"use client"

// OrganUI (organui.com), MIT License. Source: https://github.com/organui/organui/tree/master/packages/registry/registry/base-nova/abdominal-aortic-aneurysm
// Registry dependencies (condition-model, organ-viewer, alert, button, popover, progress, select, tooltip, condition-viewer, badge, vessels) are inlined below; shadcn/ui base-nova primitives are MIT (shadcn).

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

// Generated from organui/vessels-3d at 74be339. The GLB stays in that
// repository under its own licence; see attribution.source.
export const vesselsModel: OrganModel = {
  name: "Vessels",
  src: "https://cdn.jsdelivr.net/gh/organui/vessels-3d@74be339badd85f1d3d93e585ed2a5a79c7679342/public/models/vessels.glb",
  bytes: 2419320,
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
      name: "Head and neck",
      direction: [0, 0, 1],
      structureIds: ["carotid-arteries", "vertebral-arteries", "jugular-veins"],
    },
    {
      name: "Chest",
      direction: [0, 0, 1],
      structureIds: [
        "ascending-aorta",
        "aortic-arch",
        "thoracic-aorta",
        "brachiocephalic-trunk",
        "internal-thoracic-arteries",
        "pulmonary-trunk",
        "pulmonary-arteries",
        "pulmonary-veins",
        "superior-vena-cava",
        "brachiocephalic-veins",
        "azygos-system",
      ],
    },
    {
      name: "Abdomen and pelvis",
      direction: [0, 0, 1],
      structureIds: [
        "abdominal-aorta",
        "celiac-trunk",
        "hepatic-artery",
        "splenic-artery",
        "superior-mesenteric-artery",
        "inferior-mesenteric-artery",
        "renal-arteries",
        "inferior-vena-cava",
        "renal-veins",
        "portal-vein",
        "splenic-mesenteric-veins",
        "common-iliac-arteries",
        "internal-iliac-arteries",
        "external-iliac-arteries",
        "common-iliac-veins",
        "internal-iliac-veins",
        "external-iliac-veins",
      ],
    },
    {
      name: "Legs",
      direction: [0, 0, 1],
      structureIds: [
        "femoral-arteries",
        "deep-femoral-arteries",
        "popliteal-arteries",
        "anterior-tibial-arteries",
        "posterior-tibial-arteries",
        "fibular-arteries",
        "foot-arteries",
        "femoral-veins",
        "popliteal-veins",
        "great-saphenous-veins",
        "small-saphenous-veins",
      ],
    },
  ],
  structures: [
    {
      id: "carotid-arteries",
      label: "Carotid arteries",
      group: "Head and neck",
      color: "#c0463f",
      description:
        "The main arteries of the neck. Each common carotid artery divides into an internal branch for the brain and an external branch for the face and scalp.",
    },
    {
      id: "vertebral-arteries",
      label: "Vertebral arteries",
      group: "Head and neck",
      color: "#d0675a",
      description:
        "Rise from the subclavian arteries through openings in the neck vertebrae and join at the base of the skull to help supply the brain.",
    },
    {
      id: "jugular-veins",
      label: "Jugular veins",
      group: "Head and neck",
      color: "#4f74a8",
      description:
        "Drain blood from the brain, face and neck. The internal jugular vein runs beside the carotid artery and joins the subclavian vein behind the collarbone.",
    },
    {
      id: "ascending-aorta",
      label: "Ascending aorta",
      group: "Chest",
      color: "#b23a36",
      description:
        "The first part of the aorta, the body’s largest artery. It leaves the left ventricle of the heart and rises toward the neck.",
    },
    {
      id: "aortic-arch",
      label: "Aortic arch",
      group: "Chest",
      color: "#a8322f",
      description:
        "Curves backward and to the left over the heart. The brachiocephalic trunk, left common carotid and left subclavian arteries leave its top.",
    },
    {
      id: "thoracic-aorta",
      label: "Thoracic aorta",
      group: "Chest",
      color: "#9e2c2b",
      description:
        "The descending aorta in the chest. It runs down beside the spine behind the heart, giving branches to the ribs, oesophagus and airways, to pass through the diaphragm.",
    },
    {
      id: "brachiocephalic-trunk",
      label: "Brachiocephalic trunk",
      group: "Chest",
      color: "#c4524a",
      description:
        "The first branch of the aortic arch. It divides into the right subclavian and right common carotid arteries.",
    },
    {
      id: "internal-thoracic-arteries",
      label: "Internal thoracic arteries",
      group: "Chest",
      color: "#d97a68",
      description:
        "Run down the inside of the front chest wall, beside the breastbone, and supply the chest wall and breasts.",
    },
    {
      id: "pulmonary-trunk",
      label: "Pulmonary trunk",
      group: "Chest",
      color: "#6a6fb0",
      description:
        "Carries blood low in oxygen from the right ventricle of the heart and divides into the right and left pulmonary arteries.",
    },
    {
      id: "pulmonary-arteries",
      label: "Pulmonary arteries",
      group: "Chest",
      color: "#7f84c2",
      description:
        "Carry blood from the pulmonary trunk to each lung to pick up oxygen.",
    },
    {
      id: "pulmonary-veins",
      label: "Pulmonary veins",
      group: "Chest",
      color: "#d4707c",
      description:
        "Four short veins, two from each lung, that bring blood rich in oxygen back to the left atrium of the heart.",
    },
    {
      id: "superior-vena-cava",
      label: "Superior vena cava",
      group: "Chest",
      color: "#3f5f96",
      description:
        "Formed by the two brachiocephalic veins. It returns blood from the head, neck and arms to the right atrium.",
    },
    {
      id: "brachiocephalic-veins",
      label: "Brachiocephalic veins",
      group: "Chest",
      color: "#5677ab",
      description:
        "Each forms where the internal jugular and subclavian veins meet. The left one crosses in front of the aortic arch to join the right.",
    },
    {
      id: "azygos-system",
      label: "Azygos system",
      group: "Chest",
      color: "#7090bd",
      description:
        "Veins along the spine that drain the back of the chest wall and empty into the superior vena cava.",
    },
    {
      id: "subclavian-arteries",
      label: "Subclavian arteries",
      group: "Arms",
      color: "#bb4d43",
      description:
        "Arch over the top of each lung behind the collarbone. They supply the arms and give off the vertebral and internal thoracic arteries.",
    },
    {
      id: "axillary-arteries",
      label: "Axillary arteries",
      group: "Arms",
      color: "#c75d4f",
      description:
        "Continue the subclavian arteries through the armpit and become the brachial arteries.",
    },
    {
      id: "brachial-arteries",
      label: "Brachial arteries",
      group: "Arms",
      color: "#d06c5b",
      description:
        "Run down the inner side of the upper arm. This is the artery used for blood pressure readings at the elbow.",
    },
    {
      id: "radial-arteries",
      label: "Radial arteries",
      group: "Arms",
      color: "#d97a66",
      description:
        "Run along the thumb side of the forearm. The pulse is usually felt over this artery at the wrist.",
    },
    {
      id: "ulnar-arteries",
      label: "Ulnar arteries",
      group: "Arms",
      color: "#e08b75",
      description:
        "Run along the little-finger side of the forearm toward the palm.",
    },
    {
      id: "palmar-arches",
      label: "Deep palmar arches",
      group: "Arms",
      color: "#e79c86",
      description:
        "Loops across the palm, formed mainly by the radial artery, that send branches to the fingers.",
    },
    {
      id: "subclavian-veins",
      label: "Subclavian veins",
      group: "Arms",
      color: "#5a7cb0",
      description:
        "Carry blood from the arms under the collarbone to meet the internal jugular veins.",
    },
    {
      id: "axillary-veins",
      label: "Axillary veins",
      group: "Arms",
      color: "#6688bb",
      description:
        "Collect blood from the arm in the armpit and continue as the subclavian veins.",
    },
    {
      id: "cephalic-veins",
      label: "Cephalic veins",
      group: "Arms",
      color: "#7896c4",
      description:
        "Surface veins on the thumb side of the arm. They rise to the shoulder and empty into the axillary veins.",
    },
    {
      id: "basilic-veins",
      label: "Basilic veins",
      group: "Arms",
      color: "#88a3cc",
      description:
        "Surface veins on the little-finger side of the arm. Near the elbow they are a common site for drawing blood.",
    },
    {
      id: "abdominal-aorta",
      label: "Abdominal aorta",
      group: "Abdomen",
      color: "#a5302d",
      description:
        "Continues the aorta from the diaphragm down in front of the spine, giving off the arteries to the gut, kidneys and adrenals, and divides into the two common iliac arteries in front of the fourth lumbar vertebra.",
    },
    {
      id: "celiac-trunk",
      label: "Celiac trunk",
      group: "Abdomen",
      color: "#b8463f",
      description:
        "A short branch from the front of the aorta just below the diaphragm. It supplies the stomach, liver, spleen and pancreas.",
    },
    {
      id: "hepatic-artery",
      label: "Hepatic artery",
      group: "Abdomen",
      color: "#cf6a58",
      description: "Runs from the celiac trunk to the liver.",
    },
    {
      id: "splenic-artery",
      label: "Splenic artery",
      group: "Abdomen",
      color: "#a93f3c",
      description:
        "A winding artery from the celiac trunk along the top of the pancreas to the spleen.",
    },
    {
      id: "superior-mesenteric-artery",
      label: "Superior mesenteric artery",
      group: "Abdomen",
      color: "#c25a4c",
      description:
        "Leaves the aorta just below the celiac trunk and supplies the small intestine and the first half of the large intestine.",
    },
    {
      id: "inferior-mesenteric-artery",
      label: "Inferior mesenteric artery",
      group: "Abdomen",
      color: "#d47b66",
      description:
        "Leaves the lower aorta and supplies the last part of the large intestine.",
    },
    {
      id: "renal-arteries",
      label: "Renal arteries",
      group: "Abdomen",
      color: "#bf5148",
      description:
        "Leave the sides of the aorta and divide as they enter each kidney. Together they carry about a fifth of the blood the heart pumps.",
    },
    {
      id: "inferior-vena-cava",
      label: "Inferior vena cava",
      group: "Abdomen",
      color: "#38598f",
      description:
        "The body’s largest vein. It runs up the right side of the aorta and returns blood from the legs and abdomen to the right atrium.",
    },
    {
      id: "renal-veins",
      label: "Renal veins",
      group: "Abdomen",
      color: "#5b7db1",
      description:
        "Drain the kidneys into the inferior vena cava. The left one is longer and crosses in front of the aorta.",
    },
    {
      id: "portal-vein",
      label: "Portal vein",
      group: "Abdomen",
      color: "#4a6aa0",
      description:
        "Carries blood from the intestines, stomach, pancreas and spleen to the liver, which processes it before it reaches the rest of the body.",
    },
    {
      id: "splenic-mesenteric-veins",
      label: "Splenic and mesenteric veins",
      group: "Abdomen",
      color: "#7c99c6",
      description:
        "Drain the spleen and the intestines and join behind the pancreas to form the portal vein.",
    },
    {
      id: "common-iliac-arteries",
      label: "Common iliac arteries",
      group: "Pelvis",
      color: "#b5433d",
      description:
        "The two branches the aorta divides into at about the level of the navel. Each divides again into an internal and an external iliac artery.",
    },
    {
      id: "internal-iliac-arteries",
      label: "Internal iliac arteries",
      group: "Pelvis",
      color: "#d07362",
      description:
        "Supply the pelvic organs, the buttocks and the inner thigh.",
    },
    {
      id: "external-iliac-arteries",
      label: "External iliac arteries",
      group: "Pelvis",
      color: "#c25549",
      description:
        "Run along the brim of the pelvis and pass under the groin ligament to become the femoral arteries.",
    },
    {
      id: "common-iliac-veins",
      label: "Common iliac veins",
      group: "Pelvis",
      color: "#4565a0",
      description:
        "Join in front of the lower spine to form the inferior vena cava.",
    },
    {
      id: "internal-iliac-veins",
      label: "Internal iliac veins",
      group: "Pelvis",
      color: "#7392c2",
      description: "Drain the pelvic organs and the buttocks.",
    },
    {
      id: "external-iliac-veins",
      label: "External iliac veins",
      group: "Pelvis",
      color: "#5978ad",
      description: "Continue the femoral veins up into the pelvis.",
    },
    {
      id: "femoral-arteries",
      label: "Femoral arteries",
      group: "Legs",
      color: "#bd4b42",
      description:
        "The main arteries of the thigh. A pulse can be felt in the groin, and the artery is a common entry point for catheter procedures.",
    },
    {
      id: "deep-femoral-arteries",
      label: "Deep femoral arteries",
      group: "Legs",
      color: "#d37665",
      description:
        "Large branches of the femoral arteries that supply the deep thigh muscles.",
    },
    {
      id: "popliteal-arteries",
      label: "Popliteal arteries",
      group: "Legs",
      color: "#c65c4e",
      description:
        "Continue the femoral arteries behind the knee and divide into the tibial arteries.",
    },
    {
      id: "anterior-tibial-arteries",
      label: "Anterior tibial arteries",
      group: "Legs",
      color: "#d9826c",
      description:
        "Supply the front of the lower leg and continue onto the top of the foot.",
    },
    {
      id: "posterior-tibial-arteries",
      label: "Posterior tibial arteries",
      group: "Legs",
      color: "#cc6a59",
      description:
        "Run down the back of the lower leg and pass behind the inner ankle into the sole of the foot.",
    },
    {
      id: "fibular-arteries",
      label: "Fibular arteries",
      group: "Legs",
      color: "#e3957d",
      description:
        "Branches of the posterior tibial arteries that run along the fibula, the thinner bone of the lower leg.",
    },
    {
      id: "foot-arteries",
      label: "Foot arteries",
      group: "Legs",
      color: "#eaa58e",
      description:
        "The dorsalis pedis artery on top of the foot, where a pulse can be felt, and the plantar arch across the sole.",
    },
    {
      id: "femoral-veins",
      label: "Femoral veins",
      group: "Legs",
      color: "#4e6fa6",
      description:
        "Deep veins of the thigh that run beside the femoral arteries. Clots in these veins are a form of deep vein thrombosis.",
    },
    {
      id: "popliteal-veins",
      label: "Popliteal veins",
      group: "Legs",
      color: "#6283b8",
      description:
        "Deep veins behind the knee that continue upward as the femoral veins.",
    },
    {
      id: "great-saphenous-veins",
      label: "Great saphenous veins",
      group: "Legs",
      color: "#809dc9",
      description:
        "The longest veins in the body. They run just under the skin from the inner ankle to the groin, where they join the femoral veins.",
    },
    {
      id: "small-saphenous-veins",
      label: "Small saphenous veins",
      group: "Legs",
      color: "#93acd2",
      description:
        "Surface veins that run up the back of the calf from the outer ankle and join the popliteal veins.",
    },
  ],
  attribution: {
    credit:
      "BodyParts3D / Anatomography, © The Database Center for Life Science. CC BY-SA 2.1 Japan. Adapted by OrganUI.",
    license: "CC BY-SA 2.1 JP",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en",
    source:
      "https://github.com/organui/vessels-3d/blob/74be339badd85f1d3d93e585ed2a5a79c7679342/public/models/ATTRIBUTION.md",
  },
}

export type VesselsProps = Omit<OrganViewerProps, "model">

export function Vessels(props: VesselsProps) {
  return <OrganViewer model={vesselsModel} {...props} />
}

// An infrarenal abdominal aortic aneurysm, the commonest kind: silent while it
// grows, so it is found by screening or by chance, and its size decides when
// the risk of rupture outweighs the risk of repair.
export const abdominalAorticAneurysm: Condition = {
  name: "Abdominal aortic aneurysm",
  code: "I71.4",
  summary:
    "A permanent widening of the abdominal aorta to 3 cm or more, most often below the kidneys, in older men who smoke. It grows silently, often slowly, and is repaired once the risk of rupture is high.",
  scales: [
    {
      id: "vessels",
      label: "Blood vessels",
      model: vesselsModel,
      defaultView: "Abdomen and pelvis",
      findings: {
        "abdominal-aorta": {
          affected: true,
          description:
            "Below the renal arteries the wall has weakened as elastin and smooth muscle break down, and the aorta has widened to 4.2 cm. A pulsatile, expansile mass may be felt above the navel, but most cause no symptoms.",
        },
        "thoracic-aorta": {
          affected: false,
          description:
            "Normal here. An aneurysm can also form in the chest, so the CT angiogram before a repair covers the whole aorta.",
        },
        "renal-arteries": {
          affected: false,
          description:
            "Arise from normal aorta above the aneurysm. The length of healthy neck below them decides whether a stent graft can seal there.",
        },
        "common-iliac-arteries": {
          affected: false,
          description:
            "Normal here, though the aneurysm often extends into them, and they carry the stent graft's legs.",
        },
        "inferior-mesenteric-artery": {
          affected: false,
          description:
            "Arises from the front of the aneurysm. A repair covers or ties it, and the left colon then relies on its other supply.",
        },
        "superior-mesenteric-artery": {
          affected: false,
          description: "Arises from normal aorta above the aneurysm.",
        },
        "inferior-vena-cava": {
          affected: false,
          description:
            "Lies to the right of the aorta, close to it but not involved.",
        },
        "popliteal-arteries": {
          affected: false,
          description:
            "Normal here. About one in ten people with an aortic aneurysm also has a popliteal one, so both knees are examined.",
        },
      },
    },
  ],
  stages: [
    {
      id: "small",
      label: "Small",
      time: "Years",
      summary:
        "From 3.0 to 5.4 cm, growing a few millimetres a year. Found by screening or on a scan for something else. Watched with ultrasound, as repair carries more risk than rupture at this size; stopping smoking slows growth.",
    },
    {
      id: "large",
      label: "Large",
      time: "Years later",
      summary:
        "At 5.5 cm or more (5.0 cm in women) the risk of rupture outweighs the risk of repair, as it does for one over 4 cm growing more than 1 cm a year, or one causing symptoms. Repaired with a stent graft or open surgery.",
      findings: {
        vessels: {
          "abdominal-aorta": {
            affected: true,
            description:
              "Widened to 5.8 cm, lined with layered clot that leaves a channel for flow. Tenderness or back pain means it may be about to rupture and needs same-day review.",
          },
          "common-iliac-arteries": {
            affected: true,
            description:
              "Dilated to 2 cm where the aneurysm continues into them. The stent graft's legs can still seal here, with wider flared ends.",
          },
        },
      },
      investigations: [
        { name: "CT angiogram", result: "5.8 cm aneurysm", flag: "abnormal" },
        { name: "Infrarenal neck", result: "18 mm long" },
        { name: "eGFR", result: "62 mL/min", flag: "low" },
        { name: "Echo", result: "Normal function" },
      ],
    },
    {
      id: "ruptured",
      label: "Ruptured",
      alternative: true,
      time: "Without repair",
      summary:
        "Sudden abdominal or back pain and collapse, sometimes with a pulsatile mass. About 8 in 10 die, many before reaching hospital; the rest need repair within hours. Rupture is rare below 5.5 cm.",
      findings: {
        vessels: {
          "abdominal-aorta": {
            affected: true,
            description:
              "Ruptured through its back wall into the retroperitoneum, where the surrounding tissue briefly contains the bleeding. A rupture into the free abdomen is rapidly fatal.",
          },
          "inferior-vena-cava": {
            affected: false,
            description:
              "Squeezed by the blood around it. Rarely the aneurysm ruptures into it, an aortocaval fistula.",
          },
        },
      },
      investigations: [
        { name: "Blood pressure", result: "78/40 mmHg", flag: "low" },
        { name: "Haemoglobin", result: "84 g/L", flag: "low" },
        { name: "Lactate", result: "5.2 mmol/L", flag: "high" },
        {
          name: "CT angiogram",
          result: "Retroperitoneal haematoma",
          flag: "abnormal",
        },
      ],
    },
  ],
  events: [
    {
      stage: "small",
      label: "Screening",
      time: "Men at 65",
      description:
        "In the UK, a single ultrasound of the aorta for men in the year they turn 65, which halves deaths from rupture.",
    },
    {
      stage: "small",
      label: "Surveillance",
      description:
        "Ultrasound every year from 3.0 to 4.4 cm and every three months from 4.5 to 5.4 cm, with help to stop smoking, a statin, blood pressure control and usually aspirin, for the heart risk that comes with it.",
    },
    {
      stage: "large",
      label: "Referral",
      time: "Within 2 weeks",
      description:
        "To a vascular service, which assesses fitness for surgery and plans the repair on a CT angiogram.",
    },
    {
      stage: "large",
      label: "Repair",
      description:
        "Open repair replaces the aneurysm with a graft; a stent graft (EVAR) placed through the groin is easier to recover from but needs lifelong scans to check it stays sealed.",
    },
    {
      stage: "ruptured",
      label: "Emergency repair",
      description:
        "Straight to theatre, giving only enough fluid to keep the patient conscious until the aorta is clamped or sealed. EVAR is preferred when the anatomy allows.",
    },
  ],
  investigations: [
    { name: "Ultrasound aorta", result: "4.2 cm", flag: "high" },
    { name: "Blood pressure", result: "152/88 mmHg", flag: "high" },
    { name: "Smoking", result: "Current", flag: "abnormal" },
  ],
}

/** The vessels with a small aneurysm, the stage the viewer opens on. */
export const abdominalAorticAneurysmModel = conditionModel(
  abdominalAorticAneurysm
)

export type AbdominalAorticAneurysmProps = Omit<
  ConditionViewerProps,
  "condition"
>

export function AbdominalAorticAneurysm(props: AbdominalAorticAneurysmProps) {
  return <ConditionViewer condition={abdominalAorticAneurysm} {...props} />
}

export default AbdominalAorticAneurysm
