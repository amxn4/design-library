"use client"

import * as React from "react"
import type { ComponentProps } from "react"
import { Minus, Plus, RefreshCcw } from "lucide-react"
import { motion } from "motion/react"
import {
  ReactZoomPanPinchContentRef,
  TransformComponent,
  TransformWrapper,
  useControls,
} from "react-zoom-pan-pinch"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type TransformWrapperProps = ComponentProps<typeof TransformWrapper>
interface ProductGalleryProps extends React.HTMLAttributes<HTMLDivElement> {
  productImages: string[]
  className?: string
}
interface ProductGalleryContextValue {
  productImages: string[]
  activePreviewImage: number
  setActivePreviewImage: React.Dispatch<React.SetStateAction<number>>
}
interface ProductGalleryPreviewImageProps extends TransformWrapperProps {
  initialScale?: number
  maxScale?: number
  className?: string
}
interface ProductGalleryThumbsWrapProps
  extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
}
interface ProductGalleryThumbProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  thumbImageUrl: string
  index: number
  className?: string
}
interface ControlsProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
  buttonStyles?: string
}
const ProductGalleryContext = React.createContext<
  ProductGalleryContextValue | undefined
>(undefined)

function useProductGalleryContext() {
  const context = React.useContext(ProductGalleryContext)
  if (!context) {
    throw new Error(
      "useProductGalleryContext must be used within a ProductGalleryContext"
    )
  }
  return context
}

export function ProductGallery({
  productImages,
  children,
  className,
  ...props
}: ProductGalleryProps) {
  const [activePreviewImage, setActivePreviewImage] = React.useState<number>(0)
  const contextValue = React.useMemo(
    () => ({ productImages, activePreviewImage, setActivePreviewImage }),
    [productImages, activePreviewImage]
  )

  return (
    <ProductGalleryContext.Provider value={contextValue}>
      <section className={className} {...props}>
        {children}
      </section>
    </ProductGalleryContext.Provider>
  )
}

export function ProductGalleryPreviewImage({
  initialScale = 1,
  maxScale = 4,
  children,
  className,
  ...props
}: ProductGalleryPreviewImageProps & {
  children?:
    | React.ReactNode
    | ((ref: ReactZoomPanPinchContentRef) => React.ReactNode)
}) {
  const { productImages, activePreviewImage } = useProductGalleryContext()

  if (!productImages.length) {
    return <div className="p-4 text-center">No images available</div>
  }

  const imgSrc = productImages[activePreviewImage] || productImages[0]

  return (
    <TransformWrapper
      initialScale={initialScale}
      maxScale={maxScale}
      centerOnInit={true}
      {...props}
    >
      <TransformComponent
        contentClass={cn("size-[450px] flex justify-center items-center",className)}
      >
        <img
          src={imgSrc}
          alt="Product preview"
          className="object-contain max-h-full max-w-full"
        />
      </TransformComponent>
      {typeof children === "function"
        ? children({} as ReactZoomPanPinchContentRef)
        : children}
    </TransformWrapper>
  )
}

export const Controls = ({
  className,
  buttonStyles,
  ...props
}: ControlsProps) => {
  const { zoomIn, zoomOut, resetTransform } = useControls()

  return (
    <div className={className} {...props}>
      <Button
        aria-label="zoom in preview image"
        variant={"secondary"}
        className={cn("rounded-none", buttonStyles)}
        onClick={() => zoomIn()}
      >
        <Plus width={12} height={12} />
      </Button>
      <Button
        aria-label="zoom out preview image"
        variant={"secondary"}
        className={cn("rounded-none", buttonStyles)}
        onClick={() => zoomOut()}
      >
        <Minus width={12} height={12} />
      </Button>
      <Button
        aria-label="reset preview image zoom"
        variant={"secondary"}
        className={cn("rounded-none", buttonStyles)}
        onClick={() => resetTransform()}
      >
        <RefreshCcw width={12} height={12} />
      </Button>
    </div>
  )
}

export function ProductGalleryThumbsWrap({
  children,
  className,
  ...props
}: ProductGalleryThumbsWrapProps) {
  const { activePreviewImage, productImages, setActivePreviewImage } =
    useProductGalleryContext()
  const handleKeys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      (e.key === "ArrowRight" || e.key === "ArrowDown") &&
      activePreviewImage < productImages.length - 1
    ) {
      setActivePreviewImage(activePreviewImage + 1)
    }
    if (
      (e.key === "ArrowLeft" || e.key === "ArrowUp") &&
      activePreviewImage > 0
    ) {
      setActivePreviewImage(activePreviewImage - 1)
    }
  }

  return (
    <div
      onKeyDown={handleKeys}
      className={className}
      id="product-gallery-thumbs"
      {...props}
    >
      {children}
    </div>
  )
}
export function ProductGalleryThumb({
  index,
  thumbImageUrl,
  className,
  ...props
}: ProductGalleryThumbProps) {
  const { activePreviewImage, setActivePreviewImage } =
    useProductGalleryContext()
  const isActive = index === activePreviewImage
  const handleSelect = () => setActivePreviewImage(index)

  return (
    <button
      type="button"
      onMouseOverCapture={handleSelect}
      onFocus={handleSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          handleSelect()
        }
      }}
      className={cn(
        "relative flex size-14 items-center justify-center rounded-[inherit] focus:outline-none focus:ring-2 focus:ring-gray-600 p-1",
        className
      )}
      {...props}
    >
      <motion.img
        src={thumbImageUrl}
        animate={isActive ? { opacity: 1 } : { opacity: 0.7 }}
        alt={`Preview ${index + 1}`}
        className="h-auto max-h-[calc(100%-10px)] w-full max-w-[calc(100%-10px)]"
      />
      {isActive && (
        <motion.div
          layoutId="product-gallery-thumbs "
          className="pointer-events-none absolute inset-0 size-full rounded-[inherit]  border border-gray-800"
        />
      )}
    </button>
  )
}
