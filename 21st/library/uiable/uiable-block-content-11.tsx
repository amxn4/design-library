"use client"

import { ComponentProps, KeyboardEvent, createContext, useCallback, useContext, useEffect, useState } from "react"
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar"
import { cn } from "@/lib/utils"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react"
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"

// ---- inlined from src/components/ui/avatar.tsx ----
// third-party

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

function AvatarBadge({ className, ...props }: ComponentProps<"span">) {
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

function AvatarGroup({ className, ...props }: ComponentProps<"div">) {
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

function AvatarGroupCount({ className, ...props }: ComponentProps<"div">) {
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

export { Avatar, AvatarImage, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarBadge };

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
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)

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

  useEffect(() => {
    if (!api || !setApi) return
    setApi(api)
  }, [api, setApi])

  useEffect(() => {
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

// ---- inlined from src/components/ui/dialog.tsx ----
// shadcn

// third-party

// assets

function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-gray-900/20 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg bg-card p-6 text-base shadow-[0_0_15px_-3px_rgb(0,0,0,0.1)] ring-0 ring-foreground/10 duration-100 outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-2 right-2"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "border-t-border-border -mx-6 -mb-6 flex flex-col-reverse gap-2 rounded-b-lg border-t bg-background p-5 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("h5", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-base text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger };

// ---- inlined from src/components/ui/tabs.tsx ----
// third-party

// types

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
        "group/tabs flex gap-2 data-[orientation=horizontal]:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list inline-flex w-fit items-center justify-center rounded-lg p-1.5 text-muted-foreground group-data-[orientation=horizontal]/tabs:h-12 group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        default: "bg-background",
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
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-lg border border-transparent px-3 py-1.5 text-base font-medium whitespace-nowrap text-foreground/60 transition-all group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-sm group-data-[variant=line]/tabs-list:data-active:shadow-none data-active:hover:text-white [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent group-data-[variant=line]/tabs-list:data-active:text-primary group-data-[variant=line]/tabs-list:data-active:hover:text-primary dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:bg-primary data-active:text-white dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-white",
        "after:absolute after:bg-primary after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5 group-data-[orientation=vertical]/tabs:after:inset-y-0 group-data-[orientation=vertical]/tabs:after:-right-1 group-data-[orientation=vertical]/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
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
      className={cn("flex-1 text-base outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };

// shadcn

type GalleryItem = {
  title: string
  images: string
  description: string
  userName: string
  userImage: string
  buttonText: string
  align?: string
}

const ContentsVehicle: GalleryItem[] = [
  {
    title: "Shelby Mustang GT500",
    images: "https://cdn.21st.dev/assets/mirror/e1/e1971f6fe2666c7031b52e965cfc8ff6005a2015c6b1972a0eade4ca75f2c0b1.png",
    description:
      "Experience the raw power and aggressive styling of the iconic Shelby Mustang GT500, engineered for thrilling performance on every drive.",
    userName: "James Carter",
    userImage: "https://cdn.21st.dev/assets/mirror/8e/8ed4a86553323bb8ec479d3040d399a973a0656ca40c8e40ba703f88669a6c7b.png",
    buttonText: "View Details",
    align: "left",
  },
  {
    title: "Ford Mustang Shelby",
    images: "https://cdn.21st.dev/assets/mirror/52/528f526959fdae5e0f340ea3e550c84e1ab64b89440ac91209f932c2541eb786.png",
    description:
      "A bold combination of muscular design, racing heritage, and unmatched road presence built for enthusiasts.",
    userName: "Sophia Miller",
    userImage: "https://cdn.21st.dev/assets/mirror/9a/9ab0cb49c3367d649fcbbdae3d097d8cdebf48373f5b114f520378f888bf5857.png",
    buttonText: "Explore Now",
    align: "left",
  },
  {
    title: "BMW M4 Red Edition",
    images: "https://cdn.21st.dev/assets/mirror/cd/cdfb56efcdd758af3885b07a891120c468336580ffc94c2d0a4c929689e78961.png",
    description:
      "A striking red BMW M4 featuring sporty design, premium comfort, and dynamic performance for every journey.",
    userName: "Emma Johnson",
    userImage: "https://cdn.21st.dev/assets/mirror/54/54acbd3a9d47b706b5e934deabe3a9dd2e58cd525dd3a4e524cd4cfbf9c85b58.png",
    buttonText: "Learn More",
    align: "left",
  },
  {
    title: "Nissan GT-R",
    images: "https://cdn.21st.dev/assets/mirror/6e/6ed6d77bfb9d5fceae43b4417a36046f116774098f2e3d724ea9bab961bbac91.png",
    description:
      "Known as the Godzilla of sports cars, the Nissan GT-R offers incredible speed, advanced technology, and legendary performance.",
    userName: "Olivia Wilson",
    userImage: "https://cdn.21st.dev/assets/mirror/a1/a1452fcbbe859de0a4080cbcfd882e19694b6b9466d5dcd69a406cbb32be17d2.png",
    buttonText: "See More",
    align: "left",
  },
  {
    title: "Maserati GranTurismo",
    images: "https://cdn.21st.dev/assets/mirror/be/bed66e53761a8cb8277ea9a8eaf4db536e2a05cbb23497583ebb15c16c57eb0c.png",
    description:
      "Italian elegance meets exhilarating performance with the Maserati GranTurismo, crafted for luxury and excitement.",
    userName: "Daniel Harris",
    userImage: "https://cdn.21st.dev/assets/mirror/f7/f7ab4a1340108703b60d672c72c61a882f530a2f874208c569f2de27d39d4d92.png",
    buttonText: "Discover",
    align: "left",
  },
  {
    title: "BMW M4 Competition",
    images: "https://cdn.21st.dev/assets/mirror/ca/caeac882a480a614fc680458b37af7ed08e977c236c9a576e28d2c5e3035fe0f.png",
    description:
      "Luxury meets high performance with the BMW M4 Competition, delivering precision handling and an unforgettable driving experience.",
    userName: "Ethan Brooks",
    userImage: "https://cdn.21st.dev/assets/mirror/fc/fc648dd2f47867e5fc6d796731c97c40746beee333ba5ceca512cd69f08fc5eb.png",
    buttonText: "View Car",
    align: "left",
  },
  {
    title: "BMW 3 Series",
    images: "https://cdn.21st.dev/assets/mirror/37/37686f73929f6c3fb8f3872cde31763916060f51f4e31eeae40446fdf67fa0fd.png",
    description:
      "The perfect balance of executive luxury, innovative technology, and everyday driving comfort in the BMW 3 Series.",
    userName: "Michael Scott",
    userImage: "https://cdn.21st.dev/assets/mirror/2e/2e25271e9157a421465c5edde0050852cfc441c2d2681e68c8e2963efc2ee3b7.png",
    buttonText: "View Details",
    align: "left",
  },
  {
    title: "Ford Mustang Dark Horse",
    images: "https://cdn.21st.dev/assets/mirror/ec/ec4063e6df6783136bfac23c141f4dbbe8df707683dc503f67b66ba15a1f83a2.png",
    description:
      "A modern American muscle car designed with track-ready performance, bold styling, and an unmistakable road presence.",
    userName: "Ava Thompson",
    userImage: "https://cdn.21st.dev/assets/mirror/b6/b6f847ba665b205cf785cf37c7807aeaa9d559ac4ba35a6f3eee2a2203f5287b.png",
    buttonText: "Explore Now",
    align: "left",
  },
]

const ContentsDestination: GalleryItem[] = [
  {
    title: "Maldives Paradise Beach",
    images: "https://cdn.21st.dev/assets/mirror/55/55336a09f4f94dc00d5c5fdd4bcd070c125b3487be3568760f03da325255ab3a.png",
    description:
      "Relax on crystal-clear turquoise waters, white sandy beaches, and luxurious overwater villas in the breathtaking Maldives.",
    userName: "Emma Wilson",
    userImage: "https://cdn.21st.dev/assets/mirror/8e/8ed4a86553323bb8ec479d3040d399a973a0656ca40c8e40ba703f88669a6c7b.png",
    buttonText: "Explore Destination",
    align: "center",
  },
  {
    title: "Bora Bora Lagoon",
    images: "https://cdn.21st.dev/assets/mirror/ee/ee845d5eccd140712ebf1186d0564cb671d3c435c2157c02c346d53641c13e9b.png",
    description:
      "Experience the beauty of Bora Bora with its vibrant blue lagoon, tropical scenery, and unforgettable island adventures.",
    userName: "Daniel Carter",
    userImage: "https://cdn.21st.dev/assets/mirror/9a/9ab0cb49c3367d649fcbbdae3d097d8cdebf48373f5b114f520378f888bf5857.png",
    buttonText: "View Details",
    align: "center",
  },
  {
    title: "Canary Islands Coast",
    images: "https://cdn.21st.dev/assets/mirror/04/04e984665ff2a73d20aa89c134504b0a50b195616c0f0d32e366a124fd9d9af0.png",
    description:
      "Discover dramatic volcanic landscapes, scenic coastal roads, and golden beaches perfect for your next getaway.",
    userName: "Sophia Miller",
    userImage: "https://cdn.21st.dev/assets/mirror/fc/fc648dd2f47867e5fc6d796731c97c40746beee333ba5ceca512cd69f08fc5eb.png",
    buttonText: "Discover More",
    align: "center",
  },
  {
    title: "Hallstatt, Austria",
    images: "https://cdn.21st.dev/assets/mirror/20/20bc6349aba27315f3b0df629f482a8a59bdd77947d242643add60f6a34ab5bf.png",
    description:
      "Stroll through the charming lakeside village of Hallstatt, surrounded by majestic mountains and timeless architecture.",
    userName: "James Anderson",
    userImage: "https://cdn.21st.dev/assets/mirror/a1/a1452fcbbe859de0a4080cbcfd882e19694b6b9466d5dcd69a406cbb32be17d2.png",
    buttonText: "Visit Now",
    align: "center",
  },
  {
    title: "Tropical Island Escape",
    images: "https://cdn.21st.dev/assets/mirror/70/701dba48e0c35b69416baff53503d10fbd241685ac638781f1609a4372035aea.png",
    description:
      "Escape to a peaceful island paradise featuring swaying palm trees, pristine beaches, and crystal-clear ocean views.",
    userName: "Olivia Johnson",
    userImage: "https://cdn.21st.dev/assets/mirror/f7/f7ab4a1340108703b60d672c72c61a882f530a2f874208c569f2de27d39d4d92.png",
    buttonText: "Book Trip",
    align: "center",
  },
  {
    title: "Monument Valley",
    images: "https://cdn.21st.dev/assets/mirror/a1/a1ea8b94be79a62973cee3e9eaee370e1078e4f7861cc08b4c970fd1d17eaf69.png",
    description:
      "Witness the iconic sandstone buttes and breathtaking desert landscapes that define the American Southwest.",
    userName: "Michael Brown",
    userImage: "https://cdn.21st.dev/assets/mirror/54/54acbd3a9d47b706b5e934deabe3a9dd2e58cd525dd3a4e524cd4cfbf9c85b58.png",
    buttonText: "Explore",
    align: "center",
  },
  {
    title: "Coastal Lighthouse Drive",
    images: "https://cdn.21st.dev/assets/mirror/49/4916b9a26936985c87e0ae27f5648732971b9417126f64793bb3a6d4a7390743.png",
    description:
      "Enjoy scenic ocean views, winding coastal roads, and picturesque lighthouses on an unforgettable seaside journey.",
    userName: "Ethan Brooks",
    userImage: "https://cdn.21st.dev/assets/mirror/2e/2e25271e9157a421465c5edde0050852cfc441c2d2681e68c8e2963efc2ee3b7.png",
    buttonText: "See More",
    align: "center",
  },
  {
    title: "Tower Bridge, London",
    images: "https://cdn.21st.dev/assets/mirror/e2/e27c5c5a120a62f8146f49eb1dbf0a020d4d78c0bd6c7e893c9d161cac9cce3c.png",
    description:
      "Visit one of London's most famous landmarks, where historic architecture meets the vibrant atmosphere of the River Thames.",
    userName: "Ava Thompson",
    userImage: "https://cdn.21st.dev/assets/mirror/b6/b6f847ba665b205cf785cf37c7807aeaa9d559ac4ba35a6f3eee2a2203f5287b.png",
    buttonText: "Explore City",
    align: "center",
  },
]

const ContentsPeople: GalleryItem[] = [
  {
    title: "Winter Fashion Style",
    images: "https://cdn.21st.dev/assets/mirror/76/76522ff7966f17787440eb6b764441527a449da2f4efd0ac21af9e1f363d6ba3.png",
    description:
      "Stay cozy and stylish with a modern winter look featuring warm layers, soft accessories, and timeless fashion.",
    userName: "Emma Wilson",
    userImage: "https://cdn.21st.dev/assets/mirror/8e/8ed4a86553323bb8ec479d3040d399a973a0656ca40c8e40ba703f88669a6c7b.png",
    buttonText: "View Profile",
    align: "center",
  },
  {
    title: "Natural Portrait",
    images: "https://cdn.21st.dev/assets/mirror/76/76d788f9410a1abc79f152d21c8569178a131ecebe5b16aac9893605ad5bb881.png",
    description:
      "A clean and elegant portrait showcasing natural beauty, confidence, and a calm outdoor atmosphere.",
    userName: "Daniel Carter",
    userImage: "https://cdn.21st.dev/assets/mirror/9a/9ab0cb49c3367d649fcbbdae3d097d8cdebf48373f5b114f520378f888bf5857.png",
    buttonText: "Learn More",
    align: "center",
  },
  {
    title: "Golden Hour Beauty",
    images: "https://cdn.21st.dev/assets/mirror/df/df39c8223cbac59e7927fa26763162700cb2c2c04eef4061586502ac5260c50e.png",
    description:
      "Captured during sunset, this portrait highlights warm lighting, minimal style, and a peaceful setting.",
    userName: "Sophia Miller",
    userImage: "https://cdn.21st.dev/assets/mirror/fc/fc648dd2f47867e5fc6d796731c97c40746beee333ba5ceca512cd69f08fc5eb.png",
    buttonText: "View Story",
    align: "center",
  },
  {
    title: "Creative Summer Vibes",
    images: "https://cdn.21st.dev/assets/mirror/4b/4bfd1e9d6d3c55f1c2215628b4020403c93048deb52f52fa5478d600c11f62a3.png",
    description:
      "Express your personality with vibrant colors, trendy outfits, and playful confidence in every moment.",
    userName: "James Anderson",
    userImage: "https://cdn.21st.dev/assets/mirror/a1/a1452fcbbe859de0a4080cbcfd882e19694b6b9466d5dcd69a406cbb32be17d2.png",
    buttonText: "Explore Style",
    align: "center",
  },
  {
    title: "Casual Everyday Look",
    images: "https://cdn.21st.dev/assets/mirror/a3/a39c8d67becc197d9f9203cfb29a58cc3c657382715fce7fc3aa496217922560.png",
    description:
      "A relaxed lifestyle portrait featuring casual fashion, genuine smiles, and effortless everyday charm.",
    userName: "Olivia Johnson",
    userImage: "https://cdn.21st.dev/assets/mirror/f7/f7ab4a1340108703b60d672c72c61a882f530a2f874208c569f2de27d39d4d92.png",
    buttonText: "See Profile",
    align: "center",
  },
  {
    title: "Modern Workspace",
    images: "https://cdn.21st.dev/assets/mirror/fc/fc3dd5922c06e936c254959df1721f9f2c5811654fb2a5f595244798efd406a6.png",
    description:
      "A bright and inspiring workspace portrait reflecting creativity, productivity, and a positive mindset.",
    userName: "Michael Brown",
    userImage: "https://cdn.21st.dev/assets/mirror/54/54acbd3a9d47b706b5e934deabe3a9dd2e58cd525dd3a4e524cd4cfbf9c85b58.png",
    buttonText: "Read More",
    align: "center",
  },
  {
    title: "Outdoor Lifestyle",
    images: "https://cdn.21st.dev/assets/mirror/e9/e92ed5a280dfd9a1cf5681cb2214bac4d3a39cba676bf83d45f501ece443f040.png",
    description:
      "Enjoy fresh air and natural surroundings while embracing a simple, confident, and modern lifestyle.",
    userName: "Ethan Brooks",
    userImage: "https://cdn.21st.dev/assets/mirror/2e/2e25271e9157a421465c5edde0050852cfc441c2d2681e68c8e2963efc2ee3b7.png",
    buttonText: "Discover",
    align: "center",
  },
  {
    title: "Confident Smile",
    images: "https://cdn.21st.dev/assets/mirror/20/20a94494ff46345bd58bbd71c3e86f51c19897859d4b96f5da0c44bb05036143.png",
    description:
      "A cheerful portrait that captures confidence, positivity, and an approachable personality in a natural setting.",
    userName: "Ava Thompson",
    userImage: "https://cdn.21st.dev/assets/mirror/b6/b6f847ba665b205cf785cf37c7807aeaa9d559ac4ba35a6f3eee2a2203f5287b.png",
    buttonText: "Meet Now",
    align: "center",
  },
]

type ContentImageProps = {
  gallery: GalleryItem
}

const ContentImage = ({ gallery }: ContentImageProps) => (
  <div className="h-full w-full bg-card shadow-[0_0_40px_-8px_#4680ff38]">
    <div className="relative h-full w-full overflow-hidden">
      <div
        className="absolute inset-0 z-10 w-full transition-all duration-500"
        style={{
          backgroundImage: `url(${gallery.images})`,
          backgroundSize: "cover",
          backgroundPosition: gallery.align || "left",
        }}
      ></div>
      <div className="absolute inset-0 z-20 flex justify-center px-8 py-16">
        <div className="absolute inset-0 bg-linear-to-b from-black/80 to-transparent to-20%"></div>
        <div className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent to-20%"></div>
        <div className="flex h-full flex-col justify-end gap-6">
          <Dialog>
            <DialogTrigger className="z-30">
              <div className="relative z-40 mx-auto flex cursor-pointer flex-col gap-2 rounded-lg p-4 backdrop-blur-md">
                <h2 className="text-lg font-medium text-slate-100 md:text-xl lg:text-2xl">
                  {gallery.title}
                </h2>
              </div>
            </DialogTrigger>

            <DialogContent className="w-300! max-w-full! overflow-hidden border-4! border-solid! border-slate-900 bg-slate-900 p-0 shadow-none [&>button]:rounded-full [&>button]:bg-slate-800 [&>button]:text-slate-100 [&>button:hover]:text-slate-900">
              <div className="flex flex-col items-center xl:flex-row">
                <div className="basis-full xl:basis-6/12">
                  <img
                    src={gallery.images}
                    alt="Team meeting in a conference room"
                    className="w-full rounded-xl"
                  />
                </div>
                <div className="basis-full xl:basis-6/12">
                  <div className="flex flex-col items-start gap-4 p-4 md:gap-6 md:p-6">
                    <h2 className="text-lg font-medium text-slate-100 sm:text-3xl">
                      {gallery.title}
                    </h2>
                    <p className="max-w-200 text-slate-300">
                      {gallery.description}
                    </p>
                    <div className="flex flex-row items-center gap-4">
                      <Avatar className="size-10! shrink-0 backdrop-blur-md after:border-0">
                        <AvatarImage
                          src={gallery.userImage}
                          alt={gallery.userName}
                        />
                        <AvatarFallback>
                          {gallery.userName.split(" ")[0].charAt(0) +
                            gallery.userName.split(" ")[1].charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grow">
                        <div className="text-base font-medium text-slate-200 sm:text-lg">
                          {gallery.userName}
                        </div>
                      </div>
                    </div>
                    <Button className="rounded-full border-0 border-b-2 border-b-blue-700 bg-blue-500 hover:translate-y-1 hover:opacity-90">
                      {gallery.buttonText}
                    </Button>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  </div>
)
//  ------------------------------ | CONTENT 11 | ------------------------------  //

export default function Content11() {
  return (
    <section className="overflow-hidden">
      <div className="mx-auto w-full">
        <div className="flex w-full flex-col items-center gap-5 sm:gap-12">
          <Tabs defaultValue="vehicle" className="w-full items-center gap-0">
            <TabsList className="absolute inset-x-auto top-5 z-20 rounded-full bg-slate-900/10 backdrop-blur-lg">
              <TabsTrigger
                className="rounded-full border-0 px-5 py-1 text-lg text-white/80 uppercase hover:text-white dark:text-white/80 dark:hover:text-white data-active:bg-slate-800/50 dark:data-active:bg-slate-800/50"
                value="vehicle"
              >
                Vehicle
              </TabsTrigger>
              <TabsTrigger
                className="rounded-full border-0 px-5 py-1 text-lg text-white/80 uppercase hover:text-white dark:text-white/80 dark:hover:text-white data-active:bg-slate-800/50 dark:data-active:bg-slate-800/50"
                value="destination"
              >
                Destination
              </TabsTrigger>
              <TabsTrigger
                className="rounded-full border-0 px-5 py-1 text-lg text-white/80 uppercase hover:text-white dark:text-white/80 dark:hover:text-white data-active:bg-slate-800/50 dark:data-active:bg-slate-800/50"
                value="people"
              >
                People
              </TabsTrigger>
            </TabsList>
            <TabsContent value="vehicle" className="mt-0 w-full">
              <Carousel
                opts={{
                  align: "start",
                  loop: false,
                }}
                className="w-full"
              >
                <CarouselContent>
                  {ContentsVehicle.map((gallery, idx) => (
                    <CarouselItem
                      key={idx}
                      className="group h-screen min-h-180 basis-full cursor-move pl-0 md:basis-6/12 lg:basis-3/12"
                    >
                      <ContentImage gallery={gallery} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </TabsContent>
            <TabsContent value="destination" className="mt-0 w-full">
              <Carousel
                opts={{
                  align: "start",
                  loop: false,
                }}
                className="w-full"
              >
                <CarouselContent>
                  {ContentsDestination.map((gallery, idx) => (
                    <CarouselItem
                      key={idx}
                      className="group h-screen min-h-180 basis-full cursor-move pl-0 md:basis-6/12 lg:basis-3/12"
                    >
                      <ContentImage gallery={gallery} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </TabsContent>
            <TabsContent value="people" className="mt-0 w-full">
              <Carousel
                opts={{
                  align: "start",
                  loop: false,
                }}
                className="w-full"
              >
                <CarouselContent>
                  {ContentsPeople.map((gallery, idx) => (
                    <CarouselItem
                      key={idx}
                      className="group h-screen min-h-180 basis-full cursor-move pl-0 md:basis-6/12 lg:basis-3/12"
                    >
                      <ContentImage gallery={gallery} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </section>
  )
}
