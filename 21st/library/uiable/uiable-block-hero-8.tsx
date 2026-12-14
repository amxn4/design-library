"use client"

import React, { ComponentProps, KeyboardEvent, createContext, useCallback, useContext, useEffect, useEffect as useEffectCalendar, useEffect as useEffectCarousel, useMemo, useRef, useState, useState as useStateCarousel } from "react"
import { format } from "date-fns"
import Autoplay from "embla-carousel-autoplay"
import { AnimatePresence, motion } from "framer-motion"
import { DayPicker, getDefaultClassNames, type DateRange, type DayButton, type Locale } from "react-day-picker"
import { Bath, Bed, Calendar as CalendarIcon, CheckIcon, ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, Heart, Ruler, Search, Send, Sparkles, Star, User, Users } from "lucide-react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react"
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { Select as SelectPrimitive } from "@base-ui/react/select"

// ---- inlined from src/components/ui/button.tsx ----
// third-party

// types
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "hover:bg-primary-600 [a]:hover:bg-primary-600 bg-primary text-white",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "px-4 py-2 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "px-2.5 px-3 py-1 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "px-5 py-3 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        icon: "size-8",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7",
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

export { Button, buttonVariants };

// ---- inlined from src/components/ui/calendar.tsx ----
// shadcn

// third-party

// assets

// types

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  locale,
  formatters,
  components,
  ...props
}: ComponentProps<typeof DayPicker> & {
  buttonVariant?: ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "group/calendar bg-card p-2 [--cell-radius:calc(var(--radius)+4px)] [--cell-size:--spacing(7)] in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      locale={locale}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString(locale?.code, { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "relative flex flex-col gap-4 md:flex-row",
          defaultClassNames.months
        ),
        month: cn("flex w-full flex-col gap-4", defaultClassNames.month),
        nav: cn(
          "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative rounded-(--cell-radius)",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn(
          "absolute inset-0 bg-popover opacity-0",
          defaultClassNames.dropdown
        ),
        caption_label: cn(
          "font-medium select-none",
          captionLayout === "label"
            ? "text-sm"
            : "flex items-center gap-1 rounded-(--cell-radius) text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
          defaultClassNames.caption_label
        ),
        month_grid: "w-full border-collapse",
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "flex-1 rounded-(--cell-radius) text-[0.8rem] font-normal text-muted-foreground select-none",
          defaultClassNames.weekday
        ),
        week: cn("mt-2 flex w-full", defaultClassNames.week),
        week_number_header: cn(
          "w-(--cell-size) select-none",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "text-[0.8rem] text-muted-foreground select-none",
          defaultClassNames.week_number
        ),
        day: cn(
          "group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center select-none [&:last-child[data-selected=true]_button]:rounded-r-(--cell-radius)",
          props.showWeekNumber
            ? "[&:nth-child(2)[data-selected=true]_button]:rounded-l-(--cell-radius)"
            : "[&:first-child[data-selected=true]_button]:rounded-l-(--cell-radius)",
          defaultClassNames.day
        ),
        range_start: cn(
          "relative isolate z-0 rounded-l-(--cell-radius) bg-primary/10 after:absolute after:inset-y-0 after:right-0 after:w-4 after:bg-primary/10",
          defaultClassNames.range_start
        ),
        range_middle: cn("rounded-none", defaultClassNames.range_middle),
        range_end: cn(
          "relative isolate z-0 rounded-r-(--cell-radius) bg-primary/10 after:absolute after:inset-y-0 after:left-0 after:w-4 after:bg-primary/10",
          defaultClassNames.range_end
        ),
        today: cn(
          "rounded-(--cell-radius) bg-primary/10 text-primary data-[selected=true]:rounded-none",
          defaultClassNames.today
        ),
        outside: cn(
          "text-muted-foreground aria-selected:text-muted-foreground",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-muted-foreground opacity-50",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          )
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon className={cn("size-4", className)} {...props} />
            )
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon
                className={cn("size-4", className)}
                {...props}
              />
            )
          }

          return (
            <ChevronDownIcon className={cn("size-4", className)} {...props} />
          )
        },
        DayButton: ({ ...props }) => (
          <CalendarDayButton locale={locale} {...props} />
        ),
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          )
        },
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale,
  ...props
}: ComponentProps<typeof DayButton> & { locale?: Partial<Locale> }) {
  const defaultClassNames = getDefaultClassNames()

  const ref = useRef<HTMLButtonElement>(null)
  useEffectCalendar(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      variant="ghost"
      size="icon"
      suppressHydrationWarning
      data-day={day.date.toLocaleDateString(locale?.code)}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 border-0 leading-none font-normal group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-[3px] group-data-[focused=true]/day:ring-primary/50 data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:rounded-r-(--cell-radius) data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-primary/10 data-[range-middle=true]:text-foreground data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:rounded-l-(--cell-radius) data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground dark:hover:text-foreground [&>span]:text-xs [&>span]:opacity-70",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton };

// ---- inlined from src/components/ui/carousel.tsx ----
// shadcn

// third-party

// assets

// types
type CarouselApi = UseEmblaCarouselType[1]
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>
type CarouselOptions = UseCarouselParameters[0]
type CarouselPlugin = UseCarouselParameters[1]

type CarouselProps = {
  opts?: CarouselOptions
  plugins?: CarouselPlugin
  orientation?: "horizontal" | "vertical"
  setApi?: (api: CarouselApi) => void
}

type CarouselContextProps = {
  carouselRef: ReturnType<typeof useEmblaCarousel>[0]
  api: ReturnType<typeof useEmblaCarousel>[1]
  scrollPrev: () => void
  scrollNext: () => void
  canScrollPrev: boolean
  canScrollNext: boolean
} & CarouselProps

const CarouselContext = createContext<CarouselContextProps | null>(null)

function useCarousel() {
  const context = useContext(CarouselContext)

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />")
  }

  return context
}

function Carousel({
  orientation = "horizontal",
  opts,
  setApi,
  plugins,
  className,
  children,
  ...props
}: ComponentProps<"div"> & CarouselProps) {
  const [carouselRef, api] = useEmblaCarousel(
    {
      ...opts,
      axis: orientation === "horizontal" ? "x" : "y",
    },
    plugins
  )
  const [canScrollPrev, setCanScrollPrev] = useStateCarousel(false)
  const [canScrollNext, setCanScrollNext] = useStateCarousel(false)

  const onSelect = useCallback((api: CarouselApi) => {
    if (!api) return
    setCanScrollPrev(api.canScrollPrev())
    setCanScrollNext(api.canScrollNext())
  }, [])

  const scrollPrev = useCallback(() => {
    api?.scrollPrev()
  }, [api])

  const scrollNext = useCallback(() => {
    api?.scrollNext()
  }, [api])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        scrollPrev()
      } else if (event.key === "ArrowRight") {
        event.preventDefault()
        scrollNext()
      }
    },
    [scrollPrev, scrollNext]
  )

  useEffectCarousel(() => {
    if (!api || !setApi) return
    setApi(api)
  }, [api, setApi])

  useEffectCarousel(() => {
    if (!api) return
    setTimeout(() => onSelect(api), 0)
    api.on("reInit", onSelect)
    api.on("select", onSelect)

    return () => {
      api?.off("select", onSelect)
    }
  }, [api, onSelect])

  return (
    <CarouselContext.Provider
      value={{
        carouselRef,
        api: api,
        opts,
        orientation:
          orientation || (opts?.axis === "y" ? "vertical" : "horizontal"),
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext,
      }}
    >
      <div
        onKeyDownCapture={handleKeyDown}
        className={cn("relative", className)}
        role="region"
        aria-roledescription="carousel"
        data-slot="carousel"
        {...props}
      >
        {children}
      </div>
    </CarouselContext.Provider>
  )
}

function CarouselContent({ className, ...props }: ComponentProps<"div">) {
  const { carouselRef, orientation } = useCarousel()

  return (
    <div
      ref={carouselRef}
      className="overflow-hidden"
      data-slot="carousel-content"
    >
      <div
        className={cn(
          "flex",
          orientation === "horizontal" ? "-ml-4" : "-mt-4 flex-col",
          className
        )}
        {...props}
      />
    </div>
  )
}

function CarouselItem({ className, ...props }: ComponentProps<"div">) {
  const { orientation } = useCarousel()

  return (
    <div
      role="group"
      aria-roledescription="slide"
      data-slot="carousel-item"
      className={cn(
        "min-w-0 shrink-0 grow-0 basis-full",
        orientation === "horizontal" ? "pl-4" : "pt-4",
        className
      )}
      {...props}
    />
  )
}

function CarouselPrevious({
  className,
  variant = "outline",
  size = "icon-sm",
  ...props
}: ComponentProps<typeof Button>) {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel()

  return (
    <Button
      data-slot="carousel-previous"
      variant={variant}
      size={size}
      className={cn(
        "absolute touch-manipulation rounded-full",
        orientation === "horizontal"
          ? "top-1/2 -left-12 -translate-y-1/2"
          : "-top-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      {...props}
    >
      <ChevronLeftIcon />
      <span className="sr-only">Previous slide</span>
    </Button>
  )
}

function CarouselNext({
  className,
  variant = "outline",
  size = "icon-sm",
  ...props
}: ComponentProps<typeof Button>) {
  const { orientation, scrollNext, canScrollNext } = useCarousel()

  return (
    <Button
      data-slot="carousel-next"
      variant={variant}
      size={size}
      className={cn(
        "absolute touch-manipulation rounded-full",
        orientation === "horizontal"
          ? "top-1/2 -right-12 -translate-y-1/2"
          : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90",
        className
      )}
      disabled={!canScrollNext}
      onClick={scrollNext}
      {...props}
    >
      <ChevronRightIcon />
      <span className="sr-only">Next slide</span>
    </Button>
  )
}

export { type CarouselApi, Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext, useCarousel };

// ---- inlined from src/components/ui/label.tsx ----
// third-party

function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex items-center gap-2 leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label };

// ---- inlined from src/components/ui/separator.tsx ----
// third-party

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
        "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        className
      )}
      {...props}
    />
  )
}

export { Separator };

// ---- inlined from src/components/ui/field.tsx ----
// shadcn

// third-party

// types

function FieldSet({ className, ...props }: React.ComponentProps<"fieldset">) {
  return (
    <fieldset
      data-slot="field-set"
      className={cn(
        "flex flex-col gap-4 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        className
      )}
      {...props}
    />
  )
}

function FieldLegend({
  className,
  variant = "legend",
  ...props
}: React.ComponentProps<"legend"> & { variant?: "legend" | "label" }) {
  return (
    <legend
      data-slot="field-legend"
      data-variant={variant}
      className={cn(
        "mb-1.5 font-medium data-[variant=label]:text-sm data-[variant=legend]:text-base",
        className
      )}
      {...props}
    />
  )
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-group"
      className={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-5 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4",
        className
      )}
      {...props}
    />
  )
}

const fieldVariants = cva(
  "group/field flex w-full gap-2 data-[invalid=true]:text-destructive",
  {
    variants: {
      orientation: {
        vertical: "flex-col *:w-full [&>.sr-only]:w-auto",
        horizontal:
          "flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-0.5",
        responsive:
          "flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-0.5",
      },
    },
    defaultVariants: {
      orientation: "vertical",
    },
  }
)

function Field({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof fieldVariants>) {
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={orientation}
      className={cn(fieldVariants({ orientation }), className)}
      {...props}
    />
  )
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-content"
      className={cn(
        "group/field-content flex flex-1 flex-col gap-0.5 leading-snug",
        className
      )}
      {...props}
    />
  )
}

function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof Label>) {
  return (
    <Label
      data-slot="field-label"
      className={cn(
        "group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50 has-data-checked:border-primary/30 has-data-checked:bg-primary/5 has-[>[data-slot=field]]:rounded-lg has-[>[data-slot=field]]:border *:data-[slot=field]:p-2.5 dark:has-data-checked:border-primary/20 dark:has-data-checked:bg-primary/10",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col",
        className
      )}
      {...props}
    />
  )
}

function FieldTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="field-label"
      className={cn(
        "flex w-fit items-center gap-2 leading-snug font-medium group-data-[disabled=true]/field:opacity-50",
        className
      )}
      {...props}
    />
  )
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn(
        "text-left leading-normal font-normal text-muted-foreground group-has-data-horizontal/field:text-balance [[data-variant=legend]+&]:-mt-1.5",
        "last:mt-0 nth-last-2:-mt-1",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className
      )}
      {...props}
    />
  )
}

function FieldSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  children?: React.ReactNode
}) {
  return (
    <div
      data-slot="field-separator"
      data-content={!!children}
      className={cn(
        "relative -my-2 h-5 group-data-[variant=outline]/field-group:-mb-2",
        className
      )}
      {...props}
    >
      <Separator className="absolute inset-0 top-1/2" />
      {children && (
        <span
          className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
          data-slot="field-separator-content"
        >
          {children}
        </span>
      )}
    </div>
  )
}

function FieldError({
  className,
  children,
  errors,
  ...props
}: React.ComponentProps<"div"> & {
  errors?: Array<{ message?: string } | undefined>
}) {
  const content = useMemo(() => {
    if (children) {
      return children
    }

    if (!errors?.length) {
      return null
    }

    const uniqueErrors = [
      ...new Map(errors.map((error) => [error?.message, error])).values(),
    ]

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message
    }

    return (
      <ul className="ml-4 flex list-disc flex-col gap-1">
        {uniqueErrors.map(
          (error, index) =>
            error?.message && <li key={index}>{error.message}</li>
        )}
      </ul>
    )
  }, [children, errors])

  if (!content) {
    return null
  }

  return (
    <div
      role="alert"
      data-slot="field-error"
      className={cn("font-normal text-destructive", className)}
      {...props}
    >
      {content}
    </div>
  )
}

export { Field, FieldLabel, FieldDescription, FieldError, FieldGroup, FieldLegend, FieldSeparator, FieldSet, FieldContent, FieldTitle };

// ---- inlined from src/components/ui/input.tsx ----
// third-party

function Input({ className, type, ...props }: ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "disabled:bg-secondary-200/10 block w-full rounded-lg border border-border bg-input px-3 py-[.8rem] text-base placeholder:text-[#bec8d0] focus:border-primary focus:outline-none disabled:pointer-events-none dark:focus:border-primary",
        className
      )}
      {...props}
    />
  )
}

export { Input };

// ---- inlined from src/components/ui/popover.tsx ----
// third-party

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
            "z-50 flex w-72 origin-(--transform-origin) flex-col gap-2.5 rounded-lg bg-popover p-4 text-sm text-popover-foreground shadow-[0_4px_24px_0_rgba(62,57,107,.18)] ring-0 ring-foreground/10 outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: ComponentProps<"div">) {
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

export { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger };

// ---- inlined from src/components/ui/select.tsx ----
// third-party

// assets

const Select = SelectPrimitive.Root

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1 p-4", className)}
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
        "disabled:bg-secondary-200/10 flex w-fit items-center justify-between gap-1.5 rounded-lg border border-border bg-input py-[.8rem] pr-3 pl-3 text-base whitespace-nowrap transition-colors outline-none select-none focus:border-primary focus:outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-[#bec8d0] data-[size=sm]:rounded-[min(var(--radius),10px)] *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:hover:bg-input/50 dark:focus:border-primary dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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
            "relative isolate z-50 max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-[0_4px_24px_0_rgba(62,57,107,.18)] ring-0 ring-foreground/10 duration-100 data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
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
      className={cn("px-2 py-1.5 text-sm text-muted-foreground", className)}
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
        "relative flex w-full cursor-default items-center gap-1.5 rounded-lg py-1.5 pr-8 pl-2 text-base outline-hidden select-none focus:bg-background focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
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
}: ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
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
}: ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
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

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue };

// shadcn

// third-party
// types

// lucide icons
// assets

const navLinks = [
  { name: "Home", href: "#" },
  { name: "Feature", href: "#" },
  { name: "Pricing", href: "#" },
  { name: "About", href: "#" },
  { name: "Contact", href: "#" },
]

const Gallery = [
  {
    title: "Hidden Quill Haven",
    location: "New York, USA",
    guests: "4 Guests",
    beds: "2 Beds",
    baths: "2 Baths",
    area: "1500 ft²",
    price: "$246",
    rating: "4.9",
    images: "https://cdn.21st.dev/assets/mirror/d3/d386272f26424c0608ca1425bd1dc4c3f87005bca8e3aef500d4a8e4f19a8138.png",
  },
  {
    title: "Coastal Haven Lodge",
    location: "Andalusia, Spain",
    guests: "5 Guests",
    beds: "3 Beds",
    baths: "2 Baths",
    area: "1600 ft²",
    price: "$299",
    rating: "4.8",
    images: "https://cdn.21st.dev/assets/mirror/a8/a8e72e5f78cd9a31b29f90ec172f57312726a65520afd20016cec65f99c533be.png",
  },
  {
    title: "Brass Lantern Inn",
    location: "Paris, France",
    guests: "6 Guests",
    beds: "3 Beds",
    baths: "2 Baths",
    area: "1500 ft²",
    price: "$325",
    rating: "4.5",
    images: "https://cdn.21st.dev/assets/mirror/e1/e1ad900e284d4fedf355a989649125148466d67d99ea535183d4f0d3f4d0fcf4.png",
  },
  {
    title: "Sunset Breeze Villa",
    location: "Santorini, Greece",
    guests: "4 Guests",
    beds: "2 Beds",
    baths: "2 Baths",
    area: "1400 ft²",
    price: "$280",
    rating: "4.7",
    images: "https://cdn.21st.dev/assets/mirror/12/124a1475c707ab91f832a22fc2baf9b3d84a5e566bca0cbaf3cf3533898d5771.png",
  },
  {
    title: "Alpine Timber Chalet",
    location: "Zermatt, Switzerland",
    guests: "8 Guests",
    beds: "4 Beds",
    baths: "3 Baths",
    area: "2200 ft²",
    price: "$450",
    rating: "4.9",
    images: "https://cdn.21st.dev/assets/mirror/84/848207dcbad128e8de644d6fecf5c186e712b83f53cf254435c7e0e2b1635ade.png",
  },
  {
    title: "Serene Lakefront Cabin",
    location: "Lake Tahoe, USA",
    guests: "6 Guests",
    beds: "3 Beds",
    baths: "2 Baths",
    area: "1800 ft²",
    price: "$310",
    rating: "4.6",
    images: "https://cdn.21st.dev/assets/mirror/8c/8c4554afc6382adb324d47ddbf9822c1dfb8354e0bb3ce4d3fa80027b44c6a1a.png",
  },
  {
    title: "Whispering Palms Resort",
    location: "Bali, Indonesia",
    guests: "2 Guests",
    beds: "1 Bed",
    baths: "1 Bath",
    area: "950 ft²",
    price: "$190",
    rating: "4.8",
    images: "https://cdn.21st.dev/assets/mirror/ca/cab3dd96b4b319af42c82bc8624d8cb332c84ba86ef0499008f076fae573ddee.png",
  },
  {
    title: "Majestic Peaks Lodge",
    location: "Banff, Canada",
    guests: "6 Guests",
    beds: "3 Beds",
    baths: "3 Baths",
    area: "2000 ft²",
    price: "$390",
    rating: "4.9",
    images: "https://cdn.21st.dev/assets/mirror/a8/a8878a6a4dbf566be5e13dcc5c9bdd662b30b5f80ce32100d91bdb15daff53a0.png",
  },
  {
    title: "Urban Loft Suites",
    location: "Tokyo, Japan",
    guests: "3 Guests",
    beds: "2 Beds",
    baths: "1 Bath",
    area: "1100 ft²",
    price: "$260",
    rating: "4.7",
    images: "https://cdn.21st.dev/assets/mirror/e6/e6300795f3e1869aeacef270b616243c75055e07862c42bb96a8769231354ed4.png",
  },
  {
    title: "Golden Sands Villa",
    location: "Dubai, UAE",
    guests: "5 Guests",
    beds: "3 Beds",
    baths: "3 Baths",
    area: "1750 ft²",
    price: "$380",
    rating: "4.8",
    images: "https://cdn.21st.dev/assets/mirror/0e/0ef230713c7d928c23b324286e55220828fd0030223ef24b1437974186735c55.png",
  },
  {
    title: "Eco Canopy Lodge",
    location: "Monteverde, Costa Rica",
    guests: "4 Guests",
    beds: "2 Beds",
    baths: "2 Baths",
    area: "1350 ft²",
    price: "$220",
    rating: "4.6",
    images: "https://cdn.21st.dev/assets/mirror/11/117251e4a52a8cf4aa6bc5441864b00fca47255ec39f2b52cc021909541b9fb7.png",
  },
]
//  ------------------------------ | HERO 8 | ------------------------------  //

export default function Hero8() {
  const [isOpen, setIsOpen] = useState(false)
  const [api, setApi] = useState<CarouselApi>()
  const [currentImage, setCurrentImage] = useState(Gallery[0].images)
  const [likedItems, setLikedItems] = useState<Record<number, boolean>>({})

  const toggleLike = (idx: number) => {
    setLikedItems((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }))
  }

  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [adults, setAdults] = useState("2 Adults")
  const [childrenCount, setChildrenCount] = useState("1 Child")

  useEffect(() => {
    const handleResize = () => {
      setIsOpen(false)
    }
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  useEffect(() => {
    if (!api) return

    const onSelect = () => {
      const selectedIndex = api.selectedScrollSnap()
      const item = Gallery[selectedIndex]
      if (item) {
        setCurrentImage(item.images)
      }
    }

    api.on("select", onSelect)
    onSelect()

    return () => {
      api.off("select", onSelect)
    }
  }, [api])

  const plugin = React.useMemo(() => Autoplay({ delay: 2000 }), [])
  const dateText = dateRange?.from
    ? dateRange.to
      ? `${format(dateRange.from, "dd MMM yyyy")} - ${format(
          dateRange.to,
          "dd MMM yyyy"
        )}`
      : format(dateRange.from, "dd MMM yyyy")
    : null
  return (
    <div className="relative min-h-screen overflow-hidden py-12 sm:py-32 md:py-24">
      <div className="absolute inset-0 z-10 bg-linear-to-t from-card/50 to-cyan-200 opacity-60 dark:to-cyan-800"></div>
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-500"
        style={{ backgroundImage: `url('${currentImage}')` }}
      ></div>
      <div className="relative z-30 flex flex-col gap-6">
        <div className="container mx-auto px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="basis-full lg:basis-6/12">
              <div className="relative flex flex-col gap-6 rounded-lg bg-card/20 p-6 backdrop-blur-2xl sm:gap-10 lg:rounded-3xl lg:p-8">
                <div className="relative rounded-full bg-card/50 p-3 shadow-[0_0_40px_-8px_#4680ff38] backdrop-blur-md">
                  <div className="flex flex-row items-center justify-between gap-10">
                    <div className="flex flex-row items-center gap-3">
                      <svg
                        className="size-8 text-cyan-500"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          opacity="0.3"
                          d="M21.5315 11.5857L20.75 10.9605V21.25H22C22.4142 21.25 22.75 21.5858 22.75 22C22.75 22.4143 22.4142 22.75 22 22.75H2.00003C1.58581 22.75 1.25003 22.4143 1.25003 22C1.25003 21.5858 1.58581 21.25 2.00003 21.25H3.25003V10.9605L2.46855 11.5857C2.1451 11.8445 1.67313 11.792 1.41438 11.4686C1.15562 11.1451 1.20806 10.6731 1.53151 10.4144L9.65742 3.91366C11.027 2.818 12.9731 2.818 14.3426 3.91366L22.4685 10.4144C22.792 10.6731 22.8444 11.1451 22.5857 11.4686C22.3269 11.792 21.855 11.8445 21.5315 11.5857ZM12 6.75004C10.4812 6.75004 9.25003 7.98126 9.25003 9.50004C9.25003 11.0188 10.4812 12.25 12 12.25C13.5188 12.25 14.75 11.0188 14.75 9.50004C14.75 7.98126 13.5188 6.75004 12 6.75004ZM13.7459 13.3116C13.2871 13.25 12.7143 13.25 12.0494 13.25H11.9507C11.2858 13.25 10.7129 13.25 10.2542 13.3116C9.76255 13.3777 9.29128 13.5268 8.90904 13.9091C8.52679 14.2913 8.37773 14.7626 8.31163 15.2542C8.24996 15.7129 8.24999 16.2858 8.25003 16.9507L8.25003 21.25H9.75003H14.25H15.75L15.75 16.9507L15.75 16.8271C15.7498 16.2146 15.7462 15.6843 15.6884 15.2542C15.6223 14.7626 15.4733 14.2913 15.091 13.9091C14.7088 13.5268 14.2375 13.3777 13.7459 13.3116Z"
                          fill="currentColor"
                        />
                        <g opacity="0.5">
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M10.75 9.5C10.75 8.80964 11.3096 8.25 12 8.25C12.6904 8.25 13.25 8.80964 13.25 9.5C13.25 10.1904 12.6904 10.75 12 10.75C11.3096 10.75 10.75 10.1904 10.75 9.5Z"
                            fill="currentColor"
                          />
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M10.75 9.5C10.75 8.80964 11.3096 8.25 12 8.25C12.6904 8.25 13.25 8.80964 13.25 9.5C13.25 10.1904 12.6904 10.75 12 10.75C11.3096 10.75 10.75 10.1904 10.75 9.5Z"
                            fill="currentColor"
                          />
                        </g>
                        <path
                          d="M12.0494 13.25C12.7142 13.25 13.2871 13.2499 13.7458 13.3116C14.2375 13.3777 14.7087 13.5268 15.091 13.909C15.4732 14.2913 15.6223 14.7625 15.6884 15.2542C15.7462 15.6842 15.7498 16.2146 15.75 16.827L15.75 21.25H8.25L8.25 16.9506C8.24997 16.2858 8.24993 15.7129 8.31161 15.2542C8.37771 14.7625 8.52677 14.2913 8.90901 13.909C9.29126 13.5268 9.76252 13.3777 10.2542 13.3116C10.7129 13.2499 11.2858 13.25 11.9506 13.25H12.0494Z"
                          fill="currentColor"
                        />
                        <path
                          d="M16 3H18.5C18.7761 3 19 3.22386 19 3.5L19 7.63955L15.5 4.83955V3.5C15.5 3.22386 15.7239 3 16 3Z"
                          fill="currentColor"
                        />
                      </svg>
                      <span className="text-lg font-medium text-slate-900 sm:text-xl dark:text-slate-100">
                        Nestora
                      </span>
                    </div>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -20 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -20 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="absolute top-full left-0 z-20 w-full"
                        >
                          <div className="mt-2 flex flex-col gap-2 rounded-2xl bg-card p-4 shadow-[0_0_40px_-8px_#4680ff38] backdrop-blur-md">
                            {navLinks.map((item) => (
                              <a
                                key={item.name}
                                className="rounded-lg px-3 py-1.5 text-slate-600 hover:bg-cyan-500/10 hover:text-cyan-500 dark:text-slate-300"
                                href={item.href}
                              >
                                {item.name}
                              </a>
                            ))}
                            <Button className="rounded-full border-0 border-b-2 border-b-slate-900 bg-slate-800 shadow-[0_8px_10px_-2px_#8f8f8f6b] lg:flex">
                              Buy Now
                            </Button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <div className="hidden flex-row gap-2 text-slate-600 md:flex dark:text-slate-300">
                      {navLinks.map((item) => (
                        <a
                          key={item.name}
                          className="rounded-full px-3 py-1.5 hover:bg-cyan-500/10 hover:text-cyan-500"
                          href={item.href}
                        >
                          {item.name}
                        </a>
                      ))}
                    </div>
                    <Button className="hidden rounded-full border-0 border-b-2 border-b-slate-900 bg-slate-800 shadow-[0_8px_10px_-2px_#8f8f8f6b] hover:translate-y-1 hover:opacity-90 md:flex">
                      Buy Now
                    </Button>
                    <div className="flex md:hidden">
                      <Button
                        size="icon-lg"
                        className="rounded-full bg-cyan-500 shadow-[0_8px_10px_-2px_#8f8f8f6b]"
                        onClick={() => setIsOpen(!isOpen)}
                      >
                        {isOpen ? (
                          <svg
                            className="size-5"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              d="M12 22c5.5 0 10-4.5 10-10S17.5 2 12 2 2 6.5 2 12s4.5 10 10 10ZM9.17 14.83l5.66-5.66M14.83 14.83 9.17 9.17"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            ></path>
                          </svg>
                        ) : (
                          <svg
                            className="size-5"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                          >
                            <path
                              d="M3 7h18M3 12h18M3 17h18"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                            ></path>
                          </svg>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-start gap-5">
                  <div className="-z-10 flex items-center gap-1 rounded-r-lg border-l-2 border-sky-500 bg-sky-500/20 px-3 py-2 text-sky-500 backdrop-blur-md">
                    <Sparkles className="size-5 text-orange-500" />
                    <span className="text-md font-semibold">
                      125.8k Happy Customers
                    </span>
                  </div>
                  <h1 className="text-lg font-normal text-slate-900 sm:text-4xl dark:text-slate-100">
                    Unwind in Stunning Resorts, Stay in Elegant Hotels.
                  </h1>
                  <p className="text-base text-slate-700 dark:text-slate-300">
                    Escape to a world of comfort and luxury with stunning
                    resorts and elegant hotels. Whether you're planning a
                    relaxing vacation or a memorable getaway, enjoy exceptional
                    hospitality, premium amenities, and unforgettable
                    experiences in beautiful destinations.
                  </p>
                  <div className="flex flex-row flex-wrap gap-4">
                    <Button className="rounded-full border-0 border-b-2 border-b-cyan-700 bg-cyan-500 shadow-[0_8px_10px_-2px_#8f8f8f6b] hover:translate-y-1 hover:opacity-90 lg:flex">
                      Explore Deals
                    </Button>
                    <Button className="rounded-full bg-card text-card-foreground hover:translate-y-1 hover:opacity-90">
                      Book Now
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <div className="basis-full lg:basis-6/12">
              <div className="relative flex flex-col gap-6 rounded-lg bg-card/20 p-6 backdrop-blur-2xl sm:gap-10 lg:rounded-3xl lg:p-8">
                <div className="flex flex-col gap-6">
                  <Field>
                    <FieldLabel htmlFor="whereto">Where to</FieldLabel>
                    <div className="relative w-120 max-w-full">
                      <div className="absolute inset-y-0 left-0 z-10 flex items-center pl-3.5">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg text-cyan-500">
                          <Send className="size-5 md:size-6" />
                        </div>
                      </div>
                      <Input
                        className="border-0 bg-card/50 py-5 pl-16 shadow-[0_0_40px_-8px_#4680ff38] backdrop-blur-md"
                        id="whereto"
                        type="text"
                        placeholder="Where to"
                      />
                    </div>
                  </Field>
                  <Field>
                    <FieldLabel>Date</FieldLabel>
                    <div className="relative w-120 max-w-full">
                      <div className="absolute inset-y-0 left-0 z-10 flex items-center pl-3.5">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg text-cyan-500">
                          <CalendarIcon className="size-5 md:size-6" />
                        </div>
                      </div>
                      <Popover>
                        <PopoverTrigger className="disabled:bg-secondary-200/10 block w-full rounded-lg border-0 border-border bg-card/50 px-3 py-5 pl-16 text-base shadow-[0_0_40px_-8px_#4680ff38] backdrop-blur-md placeholder:text-[#bec8d0] focus:border-primary focus:outline-none disabled:pointer-events-none dark:focus:border-primary">
                          <div className="flex w-full flex-col overflow-hidden text-left">
                            <span className="truncate text-sm font-medium">
                              {dateText ? (
                                dateText
                              ) : (
                                <span className="text-[#bec8d0]">
                                  Select date
                                </span>
                              )}
                            </span>
                          </div>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="range"
                            selected={dateRange}
                            onSelect={setDateRange}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </Field>
                  <Field>
                    <FieldLabel>Travelers</FieldLabel>
                    <div className="relative w-120 max-w-full">
                      <div className="absolute inset-y-0 left-0 z-10 flex items-center pl-3.5">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg text-cyan-500">
                          <User className="size-5 md:size-6" />
                        </div>
                      </div>

                      <div className="disabled:bg-secondary-200/10 block w-full rounded-lg border-0 border-border bg-card/50 px-3 py-5 pl-16 text-base shadow-[0_0_40px_-8px_#4680ff38] backdrop-blur-md placeholder:text-[#bec8d0] focus:border-primary focus:outline-none disabled:pointer-events-none dark:focus:border-primary">
                        <div className="flex w-full flex-col overflow-hidden text-left">
                          <span className="truncate text-sm font-medium">
                            <div className="flex items-center gap-2">
                              <Select
                                value={adults}
                                onValueChange={(val) => val && setAdults(val)}
                              >
                                <SelectTrigger className="h-auto border-none bg-transparent p-0 font-medium shadow-none focus:ring-0 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center dark:text-slate-100">
                                  <SelectValue placeholder="Adults" />
                                </SelectTrigger>
                                <SelectContent align="start">
                                  <SelectItem value="1 Adult">
                                    1 Adult
                                  </SelectItem>
                                  <SelectItem value="2 Adults">
                                    2 Adults
                                  </SelectItem>
                                  <SelectItem value="3 Adults">
                                    3 Adults
                                  </SelectItem>
                                  <SelectItem value="4 Adults">
                                    4 Adults
                                  </SelectItem>
                                  <SelectItem value="5+ Adults">
                                    5+ Adults
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                              <span className="text-xs font-semibold text-slate-500">
                                •
                              </span>
                              <Select
                                value={childrenCount}
                                onValueChange={(val) =>
                                  val && setChildrenCount(val)
                                }
                              >
                                <SelectTrigger className="h-auto border-none bg-transparent p-0 font-medium shadow-none focus:ring-0 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center dark:text-slate-100">
                                  <SelectValue placeholder="Children" />
                                </SelectTrigger>
                                <SelectContent align="start">
                                  <SelectItem value="0 Child">
                                    0 Child
                                  </SelectItem>
                                  <SelectItem value="1 Child">
                                    1 Child
                                  </SelectItem>
                                  <SelectItem value="2 Children">
                                    2 Children
                                  </SelectItem>
                                  <SelectItem value="3 Children">
                                    3 Children
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </span>
                        </div>
                      </div>
                    </div>
                  </Field>
                  <Button
                    size="lg"
                    className="flex w-full items-center justify-center gap-2 rounded-full border-0 border-b-2 border-b-cyan-700 bg-cyan-500 shadow-[0_8px_10px_-2px_#8f8f8f6b] hover:translate-y-1 hover:opacity-90"
                  >
                    <Search className="size-5" />
                    <span>Search</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="relative w-full overflow-hidden">
          <Carousel
            setApi={setApi}
            opts={{ align: "center", loop: true }}
            className="w-full"
            plugins={[plugin]}
            onMouseEnter={() => plugin.stop()}
            onMouseLeave={() => plugin.reset()}
          >
            <CarouselContent>
              {Gallery.map((gallery, idx) => (
                <CarouselItem
                  key={idx}
                  className="basis-3/4 pl-4 sm:basis-1/2 lg:basis-1/4"
                >
                  <div className="group relative aspect-[6/5] w-full overflow-hidden rounded-3xl bg-card shadow-lg">
                    <img
                      src={gallery.images}
                      alt={gallery.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

                    <button
                      onClick={() => toggleLike(idx)}
                      className="absolute top-4 right-4 z-20 flex size-10 items-center justify-center rounded-full bg-white text-slate-800 shadow-md transition-colors hover:bg-slate-100"
                    >
                      <Heart
                        className={`size-5 transition-colors duration-300 ${
                          likedItems[idx]
                            ? "fill-red-500 text-red-500"
                            : "text-slate-800"
                        }`}
                      />
                    </button>

                    <div className="absolute inset-0 z-20 flex flex-col justify-end p-5">
                      <div className="flex flex-col gap-2">
                        <div>
                          <h3 className="text-xl leading-tight text-white">
                            {gallery.title}
                          </h3>
                          <p className="mt-0.5 text-base text-white/90">
                            {gallery.location}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-white/80">
                          <span className="flex items-center gap-1">
                            <Users className="size-3.5" />
                            {gallery.guests}
                          </span>
                          <span className="flex items-center gap-1">
                            <Bed className="size-3.5" />
                            {gallery.beds}
                          </span>
                          <span className="flex items-center gap-1">
                            <Bath className="size-3.5" />
                            {gallery.baths}
                          </span>
                          <span className="flex items-center gap-1">
                            <Ruler className="size-3.5" />
                            {gallery.area}
                          </span>
                        </div>

                        <div className="mt-1 flex items-center justify-between border-t border-white/10 pt-2.5">
                          <span className="text-lg font-bold text-lime-500">
                            {gallery.price}
                            <span className="text-xs font-normal text-white/80">
                              /night
                            </span>
                          </span>
                          <span className="flex items-center gap-1 text-sm font-medium text-white/90">
                            <Star className="size-4 fill-amber-500 text-amber-500" />
                            {gallery.rating}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>
      </div>
    </div>
  )
}
