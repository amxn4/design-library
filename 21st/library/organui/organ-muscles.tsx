"use client"

// OrganUI (organui.com), MIT License. Source: https://github.com/organui/organui/tree/master/packages/registry/registry/base-nova/muscles
// Registry dependencies (organ-viewer, alert, button, popover, progress, select, tooltip) are inlined below; shadcn/ui base-nova primitives are MIT (shadcn).

import { CheckIcon, ChevronDownIcon, ChevronUpIcon, CircleAlertIcon, InfoIcon, MinusIcon, PlusIcon, RotateCcwIcon } from "lucide-react"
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

// Generated from organui/muscles-3d at 1c746c3. The GLB stays in that
// repository under its own licence; see attribution.source.
export const musclesModel: OrganModel = {
  name: "Muscles",
  src: "https://cdn.jsdelivr.net/gh/organui/muscles-3d@1c746c36d12a78c5f3fd452dbe5d29ae869cad04/public/models/muscles.glb",
  bytes: 5624592,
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
      name: "Left lateral",
      direction: [1, 0, 0],
    },
  ],
  structures: [
    {
      id: "frontalis",
      label: "Frontalis",
      group: "Face and scalp",
      color: "#ae3d4c",
      description:
        "Raises the eyebrows and wrinkles the forehead. It is the front belly of the scalp muscle.",
    },
    {
      id: "occipitalis",
      label: "Occipitalis",
      group: "Face and scalp",
      color: "#be6061",
      description:
        "The back belly of the scalp muscle. It pulls the scalp backward over the skull.",
    },
    {
      id: "epicranial-aponeurosis",
      label: "Epicranial aponeurosis",
      group: "Face and scalp",
      color: "#d8c9a8",
      description:
        "A tough sheet of tendon over the top of the skull that joins the frontalis in front to the occipitalis behind.",
    },
    {
      id: "temporoparietalis",
      label: "Temporoparietalis",
      group: "Face and scalp",
      color: "#b35662",
      description:
        "A thin, variable sheet above the ear that helps tighten the scalp.",
    },
    {
      id: "orbicularis-oculi",
      label: "Orbicularis oculi",
      group: "Face and scalp",
      color: "#ca7274",
      description:
        "A ring of muscle around the eye. It closes the eyelids, gently in blinking and tightly in squinting.",
    },
    {
      id: "corrugator-supercilii",
      label: "Corrugator supercilii",
      group: "Face and scalp",
      color: "#ae483d",
      description:
        "Draws the eyebrows down and together, making vertical frown lines above the nose.",
    },
    {
      id: "procerus",
      label: "Procerus",
      group: "Face and scalp",
      color: "#be606c",
      description:
        "Pulls the skin between the eyebrows down, making horizontal wrinkles over the bridge of the nose.",
    },
    {
      id: "nasalis",
      label: "Nasalis",
      group: "Face and scalp",
      color: "#9b3133",
      description: "Compresses or flares the nostrils.",
    },
    {
      id: "depressor-septi-nasi",
      label: "Depressor septi nasi",
      group: "Face and scalp",
      color: "#b35f56",
      description: "Pulls the tip of the nose and the nasal septum downward.",
    },
    {
      id: "levator-labii-superioris-alaeque-nasi",
      label: "Levator labii superioris alaeque nasi",
      group: "Face and scalp",
      color: "#ca727e",
      description: "Lifts the upper lip and flares the nostril, as in a sneer.",
    },
    {
      id: "levator-labii-superioris",
      label: "Levator labii superioris",
      group: "Face and scalp",
      color: "#ae3d3f",
      description: "Raises the upper lip.",
    },
    {
      id: "zygomaticus-minor",
      label: "Zygomaticus minor",
      group: "Face and scalp",
      color: "#be6960",
      description: "Lifts the upper lip, helping to show the upper teeth.",
    },
    {
      id: "zygomaticus-major",
      label: "Zygomaticus major",
      group: "Face and scalp",
      color: "#9b313f",
      description:
        "The main smiling muscle. It draws the corner of the mouth up and out.",
    },
    {
      id: "levator-anguli-oris",
      label: "Levator anguli oris",
      group: "Face and scalp",
      color: "#b35658",
      description: "Raises the corner of the mouth.",
    },
    {
      id: "risorius",
      label: "Risorius",
      group: "Face and scalp",
      color: "#ca7b72",
      description: "Pulls the corner of the mouth sideways.",
    },
    {
      id: "orbicularis-oris",
      label: "Orbicularis oris",
      group: "Face and scalp",
      color: "#ae3d4c",
      description: "Encircles the mouth. It closes and purses the lips.",
    },
    {
      id: "buccinator",
      label: "Buccinator",
      group: "Face and scalp",
      color: "#be6061",
      description:
        "The muscle of the cheek. It presses the cheek against the teeth, keeping food between them while chewing, and helps in blowing.",
    },
    {
      id: "depressor-anguli-oris",
      label: "Depressor anguli oris",
      group: "Face and scalp",
      color: "#9b3c31",
      description: "Pulls the corner of the mouth down, as in frowning.",
    },
    {
      id: "depressor-labii-inferioris",
      label: "Depressor labii inferioris",
      group: "Face and scalp",
      color: "#b35662",
      description: "Draws the lower lip down and out.",
    },
    {
      id: "mentalis",
      label: "Mentalis",
      group: "Face and scalp",
      color: "#ca7274",
      description:
        "Raises and wrinkles the skin of the chin and pushes the lower lip forward, as in pouting.",
    },
    {
      id: "masseter",
      label: "Masseter",
      group: "Chewing",
      color: "#a75144",
      description:
        "The strongest chewing muscle. It runs from the cheekbone to the angle of the jaw and closes the mouth.",
    },
    {
      id: "temporalis",
      label: "Temporalis",
      group: "Chewing",
      color: "#c97254",
      description:
        "A fan-shaped muscle on the side of the skull. It closes the jaw and pulls it backward.",
    },
    {
      id: "medial-pterygoid",
      label: "Medial pterygoid",
      group: "Chewing",
      color: "#8d5c3f",
      description:
        "Lies inside the jaw. It helps close the mouth and moves the jaw from side to side.",
    },
    {
      id: "lateral-pterygoid",
      label: "Lateral pterygoid",
      group: "Chewing",
      color: "#bc5c4e",
      description:
        "Pulls the jaw forward and opens the mouth, and moves it side to side when grinding.",
    },
    {
      id: "platysma",
      label: "Platysma",
      group: "Neck",
      color: "#b2383c",
      description:
        "A broad, thin sheet under the skin of the neck. It tenses the neck skin and helps pull the mouth down.",
    },
    {
      id: "sternocleidomastoid",
      label: "Sternocleidomastoid",
      group: "Neck",
      color: "#b96b64",
      description:
        "Runs from the breastbone and collarbone to behind the ear. One side turns the head to the opposite side; both together bend the neck forward.",
    },
    {
      id: "digastric",
      label: "Digastric",
      group: "Neck",
      color: "#944a38",
      description:
        "A two-bellied muscle under the jaw. It opens the mouth and raises the hyoid bone in swallowing.",
    },
    {
      id: "stylohyoid",
      label: "Stylohyoid",
      group: "Neck",
      color: "#bf4a4e",
      description: "Pulls the hyoid bone up and back during swallowing.",
    },
    {
      id: "mylohyoid",
      label: "Mylohyoid",
      group: "Neck",
      color: "#c77c75",
      description:
        "Forms the floor of the mouth and raises it and the tongue when swallowing.",
    },
    {
      id: "geniohyoid",
      label: "Geniohyoid",
      group: "Neck",
      color: "#b25138",
      description: "Lies above the mylohyoid and pulls the hyoid bone forward.",
    },
    {
      id: "sternohyoid",
      label: "Sternohyoid",
      group: "Neck",
      color: "#b96467",
      description:
        "A strap muscle in the front of the neck that pulls the hyoid bone down after swallowing.",
    },
    {
      id: "omohyoid",
      label: "Omohyoid",
      group: "Neck",
      color: "#944038",
      description:
        "A long, thin strap muscle with two bellies that lowers the hyoid bone.",
    },
    {
      id: "sternothyroid",
      label: "Sternothyroid",
      group: "Neck",
      color: "#bf614a",
      description:
        "A strap muscle beneath the sternohyoid that pulls the larynx down.",
    },
    {
      id: "thyrohyoid",
      label: "Thyrohyoid",
      group: "Neck",
      color: "#c77578",
      description:
        "A short strap muscle that lowers the hyoid bone or raises the larynx.",
    },
    {
      id: "scalenus-anterior",
      label: "Scalenus anterior",
      group: "Neck",
      color: "#b24238",
      description:
        "Runs from the neck vertebrae to the first rib. It bends the neck and lifts the first rib in deep breathing.",
    },
    {
      id: "scalenus-medius",
      label: "Scalenus medius",
      group: "Neck",
      color: "#b97564",
      description:
        "The largest scalene. It bends the neck to the side and lifts the first rib.",
    },
    {
      id: "scalenus-posterior",
      label: "Scalenus posterior",
      group: "Neck",
      color: "#94383b",
      description:
        "The smallest scalene. It lifts the second rib and bends the neck sideways.",
    },
    {
      id: "longus-colli",
      label: "Longus colli",
      group: "Neck",
      color: "#bf544a",
      description:
        "Lies against the front of the neck vertebrae and bends the neck forward.",
    },
    {
      id: "longus-capitis",
      label: "Longus capitis",
      group: "Neck",
      color: "#c78675",
      description:
        "Runs up the front of the neck vertebrae to the skull and bends the head forward.",
    },
    {
      id: "rectus-capitis-anterior",
      label: "Rectus capitis anterior",
      group: "Neck",
      color: "#b2383c",
      description:
        "A short muscle under the skull that bends the head forward at the top joint of the neck.",
    },
    {
      id: "rectus-capitis-lateralis",
      label: "Rectus capitis lateralis",
      group: "Neck",
      color: "#b96b64",
      description:
        "A short muscle under the skull that tilts the head to the side.",
    },
    {
      id: "trapezius",
      label: "Trapezius",
      group: "Back",
      color: "#a24f49",
      description:
        "A large diamond-shaped muscle of the upper back and neck. It lifts, pulls back and lowers the shoulder blades and steadies the head.",
    },
    {
      id: "latissimus-dorsi",
      label: "Latissimus dorsi",
      group: "Back",
      color: "#c16f5c",
      description:
        "The broad muscle of the lower back. It pulls the arm down and back and rotates it inward, as in rowing or climbing.",
    },
    {
      id: "levator-scapulae",
      label: "Levator scapulae",
      group: "Back",
      color: "#975235",
      description:
        "Runs from the upper neck vertebrae to the shoulder blade and lifts it.",
    },
    {
      id: "rhomboid-major",
      label: "Rhomboid major",
      group: "Back",
      color: "#b85851",
      description:
        "Pulls the shoulder blade toward the spine and holds it against the chest wall.",
    },
    {
      id: "rhomboid-minor",
      label: "Rhomboid minor",
      group: "Back",
      color: "#d07e6c",
      description:
        "Above the rhomboid major. It pulls the shoulder blade toward the spine.",
    },
    {
      id: "serratus-posterior-superior",
      label: "Serratus posterior superior",
      group: "Back",
      color: "#a26349",
      description:
        "A thin muscle over the upper ribs at the back that may help lift them.",
    },
    {
      id: "serratus-posterior-inferior",
      label: "Serratus posterior inferior",
      group: "Back",
      color: "#c1635c",
      description:
        "A thin muscle over the lower ribs at the back that may help pull them down.",
    },
    {
      id: "splenius-capitis",
      label: "Splenius capitis",
      group: "Back",
      color: "#974735",
      description:
        "A broad strap at the back of the neck that extends and turns the head.",
    },
    {
      id: "splenius-cervicis",
      label: "Splenius cervicis",
      group: "Back",
      color: "#b87051",
      description: "Below the splenius capitis. It extends and turns the neck.",
    },
    {
      id: "iliocostalis",
      label: "Iliocostalis",
      group: "Back",
      color: "#d0726c",
      description:
        "The outer column of the erector spinae. It straightens the back and bends it to the side.",
    },
    {
      id: "longissimus",
      label: "Longissimus",
      group: "Back",
      color: "#a25949",
      description:
        "The middle and longest column of the erector spinae. It straightens the back and neck.",
    },
    {
      id: "spinalis",
      label: "Spinalis",
      group: "Back",
      color: "#c17b5c",
      description:
        "The inner column of the erector spinae, beside the spinous processes. It straightens the spine.",
    },
    {
      id: "semispinalis",
      label: "Semispinalis",
      group: "Back",
      color: "#973c35",
      description:
        "A deep muscle of the upper back and neck that extends the head and spine.",
    },
    {
      id: "multifidus",
      label: "Multifidus",
      group: "Back",
      color: "#b86451",
      description:
        "Short bundles along the spine that steady the vertebrae, especially in the lower back.",
    },
    {
      id: "rotatores",
      label: "Rotatores",
      group: "Back",
      color: "#d08a6c",
      description:
        "The deepest small muscles of the back. They steady and rotate the vertebrae.",
    },
    {
      id: "interspinales",
      label: "Interspinales",
      group: "Back",
      color: "#a24f49",
      description:
        "Small muscles between the spinous processes of neighbouring vertebrae. They help extend the spine.",
    },
    {
      id: "intertransversarii",
      label: "Intertransversarii",
      group: "Back",
      color: "#c16f5c",
      description:
        "Small muscles between the transverse processes of neighbouring vertebrae. They help bend the spine sideways.",
    },
    {
      id: "levatores-costarum",
      label: "Levatores costarum",
      group: "Back",
      color: "#975235",
      description:
        "Small muscles from the vertebrae to the ribs below that lift the ribs.",
    },
    {
      id: "rectus-capitis-posterior-major",
      label: "Rectus capitis posterior major",
      group: "Back",
      color: "#b85851",
      description:
        "A suboccipital muscle under the base of the skull that extends and turns the head.",
    },
    {
      id: "rectus-capitis-posterior-minor",
      label: "Rectus capitis posterior minor",
      group: "Back",
      color: "#d07e6c",
      description: "A small suboccipital muscle that extends the head.",
    },
    {
      id: "obliquus-capitis-superior",
      label: "Obliquus capitis superior",
      group: "Back",
      color: "#a26349",
      description:
        "A suboccipital muscle that extends the head and tilts it to the side.",
    },
    {
      id: "obliquus-capitis-inferior",
      label: "Obliquus capitis inferior",
      group: "Back",
      color: "#c1635c",
      description:
        "A suboccipital muscle that turns the head at the joint between the first two vertebrae.",
    },
    {
      id: "pectoralis-major",
      label: "Pectoralis major",
      group: "Chest",
      color: "#aa4152",
      description:
        "The large fan-shaped chest muscle. It draws the arm across the body and rotates it inward.",
    },
    {
      id: "pectoralis-minor",
      label: "Pectoralis minor",
      group: "Chest",
      color: "#c5595e",
      description:
        "Lies under the pectoralis major. It pulls the shoulder blade forward and down.",
    },
    {
      id: "subclavius",
      label: "Subclavius",
      group: "Chest",
      color: "#91413b",
      description: "A small muscle under the collarbone that steadies it.",
    },
    {
      id: "serratus-anterior",
      label: "Serratus anterior",
      group: "Chest",
      color: "#c4455a",
      description:
        "Wraps around the side of the chest from the ribs to the shoulder blade. It pulls the shoulder blade forward, as in punching or pushing.",
    },
    {
      id: "external-intercostals",
      label: "External intercostals",
      group: "Chest",
      color: "#c3797d",
      description:
        "The outer layer between the ribs. They lift the ribs when breathing in.",
    },
    {
      id: "internal-intercostals",
      label: "Internal intercostals",
      group: "Chest",
      color: "#aa4841",
      description:
        "The middle layer between the ribs. They help pull the ribs down when breathing out forcefully.",
    },
    {
      id: "innermost-intercostals",
      label: "Innermost intercostals",
      group: "Chest",
      color: "#c5596b",
      description:
        "The deepest layer between the ribs, working with the internal intercostals.",
    },
    {
      id: "transversus-thoracis",
      label: "Transversus thoracis",
      group: "Chest",
      color: "#913b3f",
      description:
        "A thin muscle on the inside of the front chest wall that helps pull the ribs down.",
    },
    {
      id: "diaphragm",
      label: "Diaphragm",
      group: "Chest",
      color: "#c44d45",
      description:
        "The dome-shaped main muscle of breathing. It separates the chest from the abdomen and flattens to draw air into the lungs.",
    },
    {
      id: "rectus-abdominis",
      label: "Rectus abdominis",
      group: "Abdomen",
      color: "#ae543d",
      description:
        "The paired vertical muscle at the front of the abdomen. It bends the trunk forward and supports the abdominal wall.",
    },
    {
      id: "pyramidalis",
      label: "Pyramidalis",
      group: "Abdomen",
      color: "#be7e60",
      description:
        "A small triangular muscle at the lower end of the rectus abdominis. It tenses the linea alba.",
    },
    {
      id: "linea-alba",
      label: "Linea alba",
      group: "Abdomen",
      color: "#d8c9a8",
      description:
        "A band of tendon down the midline of the abdomen where the flat abdominal muscles meet.",
    },
    {
      id: "external-oblique",
      label: "External oblique",
      group: "Abdomen",
      color: "#b36956",
      description:
        "The outermost flat muscle on the side of the abdomen. It bends and turns the trunk and compresses the abdomen.",
    },
    {
      id: "internal-oblique",
      label: "Internal oblique",
      group: "Abdomen",
      color: "#ca8e72",
      description:
        "Beneath the external oblique, with fibres running the other way. It bends and turns the trunk.",
    },
    {
      id: "transversus-abdominis",
      label: "Transversus abdominis",
      group: "Abdomen",
      color: "#ae6e3d",
      description:
        "The deepest flat abdominal muscle. Its fibres run around the abdomen like a belt and compress it.",
    },
    {
      id: "quadratus-lumborum",
      label: "Quadratus lumborum",
      group: "Abdomen",
      color: "#be7360",
      description:
        "Runs from the pelvis to the lowest rib in the back wall of the abdomen. It bends the trunk sideways and steadies the lowest rib.",
    },
    {
      id: "pubococcygeus",
      label: "Pubococcygeus",
      group: "Pelvic floor",
      color: "#a7445d",
      description:
        "Part of the levator ani. It runs from the pubic bone to the tailbone and supports the pelvic organs.",
    },
    {
      id: "puborectalis",
      label: "Puborectalis",
      group: "Pelvic floor",
      color: "#c95464",
      description:
        "Part of the levator ani. It forms a sling around the rectum that helps keep it closed.",
    },
    {
      id: "iliococcygeus",
      label: "Iliococcygeus",
      group: "Pelvic floor",
      color: "#8d3f41",
      description:
        "The back part of the levator ani, forming much of the pelvic floor.",
    },
    {
      id: "coccygeus",
      label: "Coccygeus",
      group: "Pelvic floor",
      color: "#bc4e69",
      description:
        "A small muscle behind the levator ani that supports the pelvic floor and the tailbone.",
    },
    {
      id: "external-anal-sphincter",
      label: "External anal sphincter",
      group: "Pelvic floor",
      color: "#cd707c",
      description:
        "A ring of muscle around the anal canal under voluntary control.",
    },
    {
      id: "deltoid",
      label: "Deltoid",
      group: "Shoulder",
      color: "#b24538",
      description:
        "The rounded muscle over the shoulder. It lifts the arm to the front, to the side and to the back.",
    },
    {
      id: "supraspinatus",
      label: "Supraspinatus",
      group: "Shoulder",
      color: "#b97764",
      description:
        "A rotator cuff muscle above the spine of the shoulder blade. It starts lifting the arm to the side and steadies the shoulder joint.",
    },
    {
      id: "infraspinatus",
      label: "Infraspinatus",
      group: "Shoulder",
      color: "#945738",
      description:
        "A rotator cuff muscle below the spine of the shoulder blade. It rotates the arm outward.",
    },
    {
      id: "teres-minor",
      label: "Teres minor",
      group: "Shoulder",
      color: "#bf564a",
      description: "A small rotator cuff muscle that rotates the arm outward.",
    },
    {
      id: "teres-major",
      label: "Teres major",
      group: "Shoulder",
      color: "#c78775",
      description:
        "Runs from the lower shoulder blade to the upper arm. It pulls the arm down and back and rotates it inward.",
    },
    {
      id: "subscapularis",
      label: "Subscapularis",
      group: "Shoulder",
      color: "#b26138",
      description:
        "The rotator cuff muscle on the front of the shoulder blade. It rotates the arm inward.",
    },
    {
      id: "biceps-brachii",
      label: "Biceps brachii",
      group: "Upper arm",
      color: "#a24950",
      description:
        "The two-headed muscle at the front of the upper arm. It bends the elbow and turns the palm up.",
    },
    {
      id: "brachialis",
      label: "Brachialis",
      group: "Upper arm",
      color: "#c1605c",
      description:
        "Lies under the biceps and is the main muscle that bends the elbow.",
    },
    {
      id: "coracobrachialis",
      label: "Coracobrachialis",
      group: "Upper arm",
      color: "#974435",
      description:
        "A small muscle on the inner upper arm that draws the arm forward and toward the body.",
    },
    {
      id: "triceps-brachii",
      label: "Triceps brachii",
      group: "Upper arm",
      color: "#b8515a",
      description:
        "The three-headed muscle at the back of the upper arm. It straightens the elbow.",
    },
    {
      id: "anconeus",
      label: "Anconeus",
      group: "Upper arm",
      color: "#d06f6c",
      description: "A small muscle behind the elbow that helps straighten it.",
    },
    {
      id: "brachioradialis",
      label: "Brachioradialis",
      group: "Forearm",
      color: "#aa5241",
      description:
        "Runs along the thumb side of the forearm and bends the elbow, especially with the thumb up.",
    },
    {
      id: "pronator-teres",
      label: "Pronator teres",
      group: "Forearm",
      color: "#c57759",
      description: "Turns the palm down and helps bend the elbow.",
    },
    {
      id: "flexor-carpi-radialis",
      label: "Flexor carpi radialis",
      group: "Forearm",
      color: "#915d3b",
      description: "Bends the wrist and tilts the hand toward the thumb.",
    },
    {
      id: "palmaris-longus",
      label: "Palmaris longus",
      group: "Forearm",
      color: "#c45a45",
      description:
        "A slender muscle with a long tendon that tenses the palm. It is absent in some people.",
    },
    {
      id: "flexor-carpi-ulnaris",
      label: "Flexor carpi ulnaris",
      group: "Forearm",
      color: "#c38e79",
      description:
        "Bends the wrist and tilts the hand toward the little finger.",
    },
    {
      id: "flexor-digitorum-superficialis",
      label: "Flexor digitorum superficialis",
      group: "Forearm",
      color: "#aa6b41",
      description: "Bends the middle joints of the four fingers.",
    },
    {
      id: "flexor-digitorum-profundus",
      label: "Flexor digitorum profundus",
      group: "Forearm",
      color: "#c56b59",
      description:
        "A deep forearm muscle that bends the end joints of the four fingers.",
    },
    {
      id: "flexor-pollicis-longus",
      label: "Flexor pollicis longus",
      group: "Forearm",
      color: "#91533b",
      description: "Bends the end joint of the thumb.",
    },
    {
      id: "pronator-quadratus",
      label: "Pronator quadratus",
      group: "Forearm",
      color: "#c47845",
      description:
        "A square muscle above the wrist and the main muscle that turns the palm down.",
    },
    {
      id: "supinator",
      label: "Supinator",
      group: "Forearm",
      color: "#c38679",
      description: "Wraps around the upper radius and turns the palm up.",
    },
    {
      id: "extensor-carpi-radialis-longus",
      label: "Extensor carpi radialis longus",
      group: "Forearm",
      color: "#aa5e41",
      description: "Extends the wrist and tilts the hand toward the thumb.",
    },
    {
      id: "extensor-carpi-radialis-brevis",
      label: "Extensor carpi radialis brevis",
      group: "Forearm",
      color: "#c58459",
      description: "Extends the wrist, working with the longus.",
    },
    {
      id: "extensor-digitorum",
      label: "Extensor digitorum",
      group: "Forearm",
      color: "#91493b",
      description: "Straightens the four fingers and helps extend the wrist.",
    },
    {
      id: "extensor-digiti-minimi",
      label: "Extensor digiti minimi",
      group: "Forearm",
      color: "#c46945",
      description: "Straightens the little finger.",
    },
    {
      id: "extensor-carpi-ulnaris",
      label: "Extensor carpi ulnaris",
      group: "Forearm",
      color: "#c39779",
      description:
        "Extends the wrist and tilts the hand toward the little finger.",
    },
    {
      id: "abductor-pollicis-longus",
      label: "Abductor pollicis longus",
      group: "Forearm",
      color: "#aa5241",
      description:
        "Moves the thumb away from the palm and helps tilt the wrist toward the thumb.",
    },
    {
      id: "extensor-pollicis-brevis",
      label: "Extensor pollicis brevis",
      group: "Forearm",
      color: "#c57759",
      description: "Straightens the base of the thumb.",
    },
    {
      id: "extensor-pollicis-longus",
      label: "Extensor pollicis longus",
      group: "Forearm",
      color: "#915d3b",
      description: "Straightens the end joint of the thumb.",
    },
    {
      id: "extensor-indicis",
      label: "Extensor indicis",
      group: "Forearm",
      color: "#c45a45",
      description: "Straightens the index finger, as in pointing.",
    },
    {
      id: "abductor-pollicis-brevis",
      label: "Abductor pollicis brevis",
      group: "Hand",
      color: "#ae3d54",
      description:
        "Part of the ball of the thumb. It moves the thumb away from the palm.",
    },
    {
      id: "flexor-pollicis-brevis",
      label: "Flexor pollicis brevis",
      group: "Hand",
      color: "#be6068",
      description:
        "Part of the ball of the thumb. It bends the thumb at its base.",
    },
    {
      id: "opponens-pollicis",
      label: "Opponens pollicis",
      group: "Hand",
      color: "#9b3431",
      description:
        "Part of the ball of the thumb. It brings the thumb across the palm to touch the fingers.",
    },
    {
      id: "adductor-pollicis",
      label: "Adductor pollicis",
      group: "Hand",
      color: "#b35669",
      description:
        "A deep muscle of the palm that draws the thumb toward the hand, as in gripping.",
    },
    {
      id: "abductor-digiti-minimi-hand",
      label: "Abductor digiti minimi (hand)",
      group: "Hand",
      color: "#ca727a",
      description:
        "Part of the pad below the little finger. It spreads the little finger away from the others.",
    },
    {
      id: "flexor-digiti-minimi-brevis-hand",
      label: "Flexor digiti minimi brevis (hand)",
      group: "Hand",
      color: "#ae413d",
      description:
        "Part of the pad below the little finger. It bends the little finger at its base.",
    },
    {
      id: "opponens-digiti-minimi-hand",
      label: "Opponens digiti minimi (hand)",
      group: "Hand",
      color: "#be6073",
      description:
        "Part of the pad below the little finger. It draws the little finger toward the thumb and cups the palm.",
    },
    {
      id: "lumbricals-hand",
      label: "Lumbricals (hand)",
      group: "Hand",
      color: "#9b313a",
      description:
        "Four small muscles on the tendons in the palm. They bend the knuckles while straightening the finger joints.",
    },
    {
      id: "palmar-interossei",
      label: "Palmar interossei",
      group: "Hand",
      color: "#b35956",
      description:
        "Small muscles between the bones of the palm that draw the fingers together.",
    },
    {
      id: "dorsal-interossei-hand",
      label: "Dorsal interossei (hand)",
      group: "Hand",
      color: "#ca7284",
      description:
        "Small muscles between the bones of the hand that spread the fingers apart.",
    },
    {
      id: "iliacus",
      label: "Iliacus",
      group: "Hip",
      color: "#a74744",
      description:
        "Fills the inside of the hip bone. With the psoas major it forms the iliopsoas, the strongest hip flexor.",
    },
    {
      id: "psoas-major",
      label: "Psoas major",
      group: "Hip",
      color: "#c96654",
      description:
        "A long muscle beside the lumbar spine that bends the hip and lifts the thigh.",
    },
    {
      id: "gluteus-maximus",
      label: "Gluteus maximus",
      group: "Hip",
      color: "#8d543f",
      description:
        "The largest muscle of the buttock. It extends the hip, as in climbing stairs or rising from a chair.",
    },
    {
      id: "gluteus-medius",
      label: "Gluteus medius",
      group: "Hip",
      color: "#bc514e",
      description:
        "Lies under the gluteus maximus. It moves the thigh out to the side and keeps the pelvis level when walking.",
    },
    {
      id: "gluteus-minimus",
      label: "Gluteus minimus",
      group: "Hip",
      color: "#cd7e70",
      description:
        "The deepest gluteal muscle. It works with the gluteus medius.",
    },
    {
      id: "tensor-fasciae-latae",
      label: "Tensor fasciae latae",
      group: "Hip",
      color: "#a75e44",
      description:
        "A short muscle at the front of the hip that tenses the iliotibial band and helps bend and abduct the hip.",
    },
    {
      id: "piriformis",
      label: "Piriformis",
      group: "Hip",
      color: "#c95854",
      description:
        "A pear-shaped muscle from the sacrum to the top of the thigh bone. It rotates the thigh outward.",
    },
    {
      id: "gemellus-superior",
      label: "Gemellus superior",
      group: "Hip",
      color: "#8d4b3f",
      description:
        "A small muscle above the obturator internus tendon that rotates the thigh outward.",
    },
    {
      id: "obturator-internus",
      label: "Obturator internus",
      group: "Hip",
      color: "#bc6b4e",
      description:
        "Runs from inside the pelvis around the hip bone to the thigh. It rotates the thigh outward.",
    },
    {
      id: "gemellus-inferior",
      label: "Gemellus inferior",
      group: "Hip",
      color: "#cd7370",
      description:
        "A small muscle below the obturator internus tendon that rotates the thigh outward.",
    },
    {
      id: "quadratus-femoris",
      label: "Quadratus femoris",
      group: "Hip",
      color: "#a75344",
      description:
        "A flat, square muscle below the gemelli that rotates the thigh outward.",
    },
    {
      id: "obturator-externus",
      label: "Obturator externus",
      group: "Hip",
      color: "#c97454",
      description:
        "Covers the outside of the pelvic opening and rotates the thigh outward.",
    },
    {
      id: "sartorius",
      label: "Sartorius",
      group: "Thigh",
      color: "#b2383e",
      description:
        "The longest muscle in the body. It crosses the front of the thigh and bends both hip and knee, as when sitting cross-legged.",
    },
    {
      id: "rectus-femoris",
      label: "Rectus femoris",
      group: "Thigh",
      color: "#b96a64",
      description:
        "The part of the quadriceps that crosses the hip. It straightens the knee and helps bend the hip.",
    },
    {
      id: "vastus-lateralis",
      label: "Vastus lateralis",
      group: "Thigh",
      color: "#944938",
      description:
        "The largest part of the quadriceps, on the outer thigh. It straightens the knee.",
    },
    {
      id: "vastus-medialis",
      label: "Vastus medialis",
      group: "Thigh",
      color: "#bf4a50",
      description:
        "The part of the quadriceps on the inner thigh, bulging above the knee. It straightens the knee.",
    },
    {
      id: "vastus-intermedius",
      label: "Vastus intermedius",
      group: "Thigh",
      color: "#c77b75",
      description:
        "The deep part of the quadriceps, under the rectus femoris. It straightens the knee.",
    },
    {
      id: "pectineus",
      label: "Pectineus",
      group: "Thigh",
      color: "#b24f38",
      description:
        "A flat muscle at the top of the inner thigh that bends the hip and draws the thigh inward.",
    },
    {
      id: "adductor-longus",
      label: "Adductor longus",
      group: "Thigh",
      color: "#b96468",
      description: "Draws the thigh inward and helps bend the hip.",
    },
    {
      id: "adductor-brevis",
      label: "Adductor brevis",
      group: "Thigh",
      color: "#943e38",
      description:
        "Lies behind the adductor longus and draws the thigh inward.",
    },
    {
      id: "adductor-magnus",
      label: "Adductor magnus",
      group: "Thigh",
      color: "#bf5f4a",
      description:
        "The largest adductor. It draws the thigh inward, and its hamstring part helps extend the hip.",
    },
    {
      id: "adductor-minimus",
      label: "Adductor minimus",
      group: "Thigh",
      color: "#c77579",
      description:
        "The upper part of the adductor magnus, sometimes described separately. It draws the thigh inward.",
    },
    {
      id: "gracilis",
      label: "Gracilis",
      group: "Thigh",
      color: "#b24038",
      description:
        "A long, thin muscle on the inner thigh that draws the thigh inward and bends the knee.",
    },
    {
      id: "biceps-femoris",
      label: "Biceps femoris",
      group: "Thigh",
      color: "#b97464",
      description:
        "The outer hamstring, with two heads. It bends the knee and extends the hip.",
    },
    {
      id: "semitendinosus",
      label: "Semitendinosus",
      group: "Thigh",
      color: "#94383d",
      description:
        "An inner hamstring with a long tendon. It bends the knee and extends the hip.",
    },
    {
      id: "semimembranosus",
      label: "Semimembranosus",
      group: "Thigh",
      color: "#bf524a",
      description:
        "The deepest inner hamstring. It bends the knee and extends the hip.",
    },
    {
      id: "tibialis-anterior",
      label: "Tibialis anterior",
      group: "Lower leg",
      color: "#a25e49",
      description:
        "Runs down the front of the shin. It lifts the foot and turns the sole inward.",
    },
    {
      id: "extensor-hallucis-longus",
      label: "Extensor hallucis longus",
      group: "Lower leg",
      color: "#c1805c",
      description: "Straightens the big toe and helps lift the foot.",
    },
    {
      id: "extensor-digitorum-longus",
      label: "Extensor digitorum longus",
      group: "Lower leg",
      color: "#976335",
      description: "Straightens the four small toes and helps lift the foot.",
    },
    {
      id: "fibularis-tertius",
      label: "Fibularis tertius",
      group: "Lower leg",
      color: "#b86951",
      description:
        "A small muscle at the front of the lower leg that lifts the foot and turns the sole outward.",
    },
    {
      id: "fibularis-longus",
      label: "Fibularis longus",
      group: "Lower leg",
      color: "#d08f6c",
      description:
        "Runs down the outer leg and under the foot. It points the foot and turns the sole outward.",
    },
    {
      id: "fibularis-brevis",
      label: "Fibularis brevis",
      group: "Lower leg",
      color: "#a27249",
      description: "Beneath the fibularis longus. It turns the sole outward.",
    },
    {
      id: "gastrocnemius",
      label: "Gastrocnemius",
      group: "Lower leg",
      color: "#c1745c",
      description:
        "The two-headed calf muscle. It points the foot and helps bend the knee.",
    },
    {
      id: "soleus",
      label: "Soleus",
      group: "Lower leg",
      color: "#975735",
      description:
        "A broad, flat muscle under the gastrocnemius. It points the foot and steadies the leg when standing.",
    },
    {
      id: "plantaris",
      label: "Plantaris",
      group: "Lower leg",
      color: "#b88151",
      description:
        "A small muscle with a very long, thin tendon behind the knee and calf. It assists the gastrocnemius.",
    },
    {
      id: "calcaneal-tendon",
      label: "Calcaneal (Achilles) tendon",
      group: "Lower leg",
      color: "#d8c9a8",
      description:
        "The Achilles tendon. It joins the gastrocnemius and soleus to the heel bone and is the strongest tendon in the body.",
    },
    {
      id: "popliteus",
      label: "Popliteus",
      group: "Lower leg",
      color: "#a26849",
      description:
        "A small muscle behind the knee that unlocks the straightened knee by rotating the leg.",
    },
    {
      id: "flexor-digitorum-longus",
      label: "Flexor digitorum longus",
      group: "Lower leg",
      color: "#c18b5c",
      description:
        "A deep calf muscle that bends the four small toes and helps point the foot.",
    },
    {
      id: "flexor-hallucis-longus",
      label: "Flexor hallucis longus",
      group: "Lower leg",
      color: "#974c35",
      description:
        "A deep calf muscle that bends the big toe and helps push off when walking.",
    },
    {
      id: "tibialis-posterior",
      label: "Tibialis posterior",
      group: "Lower leg",
      color: "#b87551",
      description:
        "The deepest calf muscle. It points the foot, turns the sole inward and supports the arch.",
    },
    {
      id: "extensor-digitorum-brevis",
      label: "Extensor digitorum brevis",
      group: "Foot",
      color: "#aa4141",
      description:
        "A small muscle on the top of the foot that straightens the toes.",
    },
    {
      id: "extensor-hallucis-brevis",
      label: "Extensor hallucis brevis",
      group: "Foot",
      color: "#c56659",
      description:
        "A small muscle on the top of the foot that straightens the big toe.",
    },
    {
      id: "abductor-hallucis",
      label: "Abductor hallucis",
      group: "Foot",
      color: "#914f3b",
      description:
        "Runs along the inner edge of the sole and moves the big toe away from the others.",
    },
    {
      id: "flexor-digitorum-brevis",
      label: "Flexor digitorum brevis",
      group: "Foot",
      color: "#c44545",
      description:
        "Lies in the middle of the sole and bends the four small toes.",
    },
    {
      id: "abductor-digiti-minimi-foot",
      label: "Abductor digiti minimi (foot)",
      group: "Foot",
      color: "#c38279",
      description:
        "Runs along the outer edge of the sole and moves the little toe outward.",
    },
    {
      id: "quadratus-plantae",
      label: "Quadratus plantae",
      group: "Foot",
      color: "#aa5941",
      description:
        "A flat muscle in the sole that straightens the pull of the long toe flexor.",
    },
    {
      id: "lumbricals-foot",
      label: "Lumbricals (foot)",
      group: "Foot",
      color: "#c55959",
      description:
        "Four small muscles in the sole that bend the toes at their bases.",
    },
    {
      id: "flexor-hallucis-brevis",
      label: "Flexor hallucis brevis",
      group: "Foot",
      color: "#91453b",
      description:
        "A short muscle in the sole that bends the big toe at its base.",
    },
    {
      id: "adductor-hallucis",
      label: "Adductor hallucis",
      group: "Foot",
      color: "#c46345",
      description:
        "A deep muscle of the sole with two heads that draws the big toe toward the others.",
    },
    {
      id: "flexor-digiti-minimi-brevis-foot",
      label: "Flexor digiti minimi brevis (foot)",
      group: "Foot",
      color: "#c37979",
      description: "Bends the little toe at its base.",
    },
    {
      id: "opponens-digiti-minimi-foot",
      label: "Opponens digiti minimi (foot)",
      group: "Foot",
      color: "#aa4d41",
      description:
        "A small, inconstant slip in the sole that draws the fifth metatarsal inward.",
    },
    {
      id: "plantar-interossei",
      label: "Plantar interossei",
      group: "Foot",
      color: "#c57259",
      description:
        "Small muscles between the bones of the sole that draw the toes together.",
    },
    {
      id: "dorsal-interossei-foot",
      label: "Dorsal interossei (foot)",
      group: "Foot",
      color: "#913b3b",
      description:
        "Small muscles between the bones of the foot that spread the toes apart.",
    },
  ],
  attribution: {
    credit:
      "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution-Share Alike 2.1 Japan",
    license: "CC BY-SA 2.1 JP",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en",
    source:
      "https://github.com/organui/muscles-3d/blob/1c746c36d12a78c5f3fd452dbe5d29ae869cad04/public/models/ATTRIBUTION.md",
  },
}

export type MusclesProps = Omit<OrganViewerProps, "model">

export function Muscles(props: MusclesProps) {
  return <OrganViewer model={musclesModel} {...props} />
}

export default Muscles
