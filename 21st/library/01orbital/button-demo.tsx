import { ArrowRightIcon, PlusIcon } from "@phosphor-icons/react/ssr"

import {
  ExampleGrid,
  ExampleGridItem,
} from "@/components/grid/example-grid"
import { DemoLabel } from "@/components/text/demo-label"
import ButtonCloth from "@/components/examples/button/button-cloth-pair"
import ButtonCopyCommand from "@/components/examples/button/button-copy-command"
import ButtonEdgeGlow from "@/components/examples/button/button-edge-glow"
import ButtonFrostedMediaControls from "@/components/examples/button/button-frosted-media-controls"
import ButtonMenu from "@/components/examples/button/button-menu"
import ButtonNeoconstruct from "@/components/examples/button/button-neoconstruct"
import ButtonQuantityCart from "@/components/examples/button/button-quantity-cart-01"
import ButtonSplitPublish from "@/components/examples/button/button-split-publish-01"
import { Button } from "@/components/ui/button"

// The copy: change text here, not in the markup.
const COPY = {
  cta: "Browse components",
  add: "Add component",
  variants: {
    default: "Variant default",
    outline: "Variant outline",
    secondary: "Variant secondary",
    ghost: "Variant ghost",
    destructive: "Variant destructive",
    link: "Variant link",
  },
  // What each button says: a real action, so the variant is named only in
  // its caption.
  labels: {
    default: "Save changes",
    outline: "Export",
    secondary: "Duplicate",
    ghost: "Cancel",
    destructive: "Delete scene",
    link: "View history",
  },
  sizes: {
    xs: "Size xs",
    sm: "Size sm",
    default: "Size default",
    lg: "Size lg",
  },
  labelsBySize: {
    xs: "Export",
    sm: "Export",
    default: "Export",
    lg: "Export",
  },
  iconSizes: {
    "icon-xs": "Size icon-xs",
    "icon-sm": "Size icon-sm",
    icon: "Size icon",
    "icon-lg": "Size icon-lg",
  },
  withIcon: "With an icon at the end",
  examples: {
    menu: "Example: Menu",
    split: "Example: Split publish",
    quantity: "Example: Quantity cart",
    copy: "Example: Copy command",
    neo: "Example: Neoconstruct",
    edge: "Example: Edge glow",
    media: "Example: Frosted media controls",
    cloth: "Example: Cloth pair",
  },
} as const

const VARIANTS = [
  "default",
  "outline",
  "secondary",
  "ghost",
  "destructive",
  "link",
] as const
const SIZES = ["xs", "sm", "default", "lg"] as const
const ICON_SIZES = ["icon-xs", "icon-sm", "icon", "icon-lg"] as const

/** Button in every variant, every size, with an icon and in the four square
 * icon sizes, each captioned, then the examples built from it. */
export default function ButtonDemo() {
  return (
    <div className="grid gap-8 p-6">
      <div className="flex flex-wrap items-start gap-6">
        {VARIANTS.map((variant) => (
          <div key={variant} className="grid justify-items-start gap-4">
            <Button variant={variant}>{COPY.labels[variant]}</Button>
            <DemoLabel>{COPY.variants[variant]}</DemoLabel>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-start gap-6">
        {SIZES.map((size) => (
          <div key={size} className="grid justify-items-start gap-4">
            <div className="flex h-10 items-center">
              <Button size={size} variant="outline">
                {COPY.labelsBySize[size]}
              </Button>
            </div>
            <DemoLabel>{COPY.sizes[size]}</DemoLabel>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <div className="grid justify-items-start gap-4">
          <Button size="lg">
            {COPY.cta}
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
          <DemoLabel>{COPY.withIcon}</DemoLabel>
        </div>
      </div>
      <div className="flex flex-wrap items-start gap-6">
        {ICON_SIZES.map((size) => (
          <div key={size} className="grid justify-items-start gap-4">
            <div className="flex h-10 items-center">
              <Button size={size} variant="outline" aria-label={COPY.add}>
                <PlusIcon />
              </Button>
            </div>
            <DemoLabel>{COPY.iconSizes[size]}</DemoLabel>
          </div>
        ))}
      </div>
      <ExampleGrid>
        <ExampleGridItem name="button-menu" caption={COPY.examples.menu}>
          <ButtonMenu />
        </ExampleGridItem>
        <ExampleGridItem
          name="button-split-publish-01"
          caption={COPY.examples.split}
        >
          <ButtonSplitPublish />
        </ExampleGridItem>
        <ExampleGridItem
          name="button-quantity-cart-01"
          caption={COPY.examples.quantity}
        >
          <ButtonQuantityCart />
        </ExampleGridItem>
        <ExampleGridItem
          name="button-copy-command"
          caption={COPY.examples.copy}
        >
          <ButtonCopyCommand />
        </ExampleGridItem>
        <ExampleGridItem name="button-neoconstruct" caption={COPY.examples.neo}>
          <ButtonNeoconstruct />
        </ExampleGridItem>
        <ExampleGridItem name="button-edge-glow" caption={COPY.examples.edge}>
          <ButtonEdgeGlow />
        </ExampleGridItem>
        <ExampleGridItem
          name="button-frosted-media-controls"
          caption={COPY.examples.media}
        >
          <ButtonFrostedMediaControls />
        </ExampleGridItem>
        <ExampleGridItem name="button-cloth-pair" caption={COPY.examples.cloth}>
          <ButtonCloth />
        </ExampleGridItem>
      </ExampleGrid>
    </div>
  )
}
