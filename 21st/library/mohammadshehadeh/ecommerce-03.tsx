// E-commerce 3 from Hirael <https://hirael.com/blocks/ecommerce/ecommerce-03>
// MIT · Mohammad Shehadeh · https://github.com/MohammadShehadeh/hirael

"use client";

import * as React from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import {
  Toggle as TogglePrimitive,
  ToggleGroup as ToggleGroupPrimitive,
} from "radix-ui";

import { cn } from "@/lib/utils";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

// Inlined toggle group (kept local to avoid a separate module resolution hop).
const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-[color,box-shadow] outline-none hover:bg-muted hover:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline:
          "border border-input bg-transparent shadow-xs hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        default: "h-9 min-w-9 px-2",
        sm: "h-8 min-w-8 px-1.5",
        lg: "h-10 min-w-10 px-2.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number;
  }
>({
  size: "default",
  variant: "default",
  spacing: 0,
});

function ToggleGroup({
  className,
  variant,
  size,
  spacing = 0,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> &
  VariantProps<typeof toggleVariants> & {
    spacing?: number;
  }) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit items-center gap-[--spacing(var(--gap))] rounded-md data-[spacing=default]:data-[variant=outline]:shadow-xs",
        className,
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size, spacing }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

function ToggleGroupItem({
  className,
  children,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> &
  VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext);

  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      data-variant={context.variant || variant}
      data-size={context.size || size}
      data-spacing={context.spacing}
      className={cn(
        toggleVariants({
          variant: context.variant || variant,
          size: context.size || size,
        }),
        "w-auto min-w-0 shrink-0 px-3 focus:z-10 focus-visible:z-10",
        "data-[spacing=0]:rounded-none data-[spacing=0]:shadow-none data-[spacing=0]:first:rounded-s-md data-[spacing=0]:last:rounded-e-md data-[spacing=0]:data-[variant=outline]:border-s-0 data-[spacing=0]:data-[variant=outline]:first:border-s",
        className,
      )}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  );
}

// Inlined rating stars (kept local to avoid a separate module resolution hop).
interface RatingProps extends Omit<
  React.ComponentProps<"div">,
  "onChange" | "defaultValue"
> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  max?: number;
  step?: 0.5 | 1;
  readOnly?: boolean;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  name?: string;
  "aria-label"?: string;
}

const ratingSizeMap = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
} as const;

const Rating = ({
  value = 0,
  max = 5,
  size = "md",
  className,
  ...props
}: RatingProps) => {
  const iconSize = ratingSizeMap[size];

  return (
    <div
      data-slot="rating"
      role="img"
      aria-label={props["aria-label"] ?? `Rating: ${value} of ${max}`}
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {Array.from({ length: max }).map((_, i) => {
        const fullValue = i + 1;
        const halfValue = i + 0.5;
        const filled = value >= fullValue;
        const half = !filled && value >= halfValue;

        return (
          <span
            key={i}
            data-slot="rating-item"
            className="relative inline-flex"
          >
            <Star className={cn(iconSize, "text-muted-foreground/40")} />
            {(filled || half) && (
              <Star
                className={cn(
                  iconSize,
                  "absolute inset-0 fill-warning text-warning",
                  half &&
                    "[clip-path:inset(0_50%_0_0)] rtl:[clip-path:inset(0_0_0_50%)]",
                )}
              />
            )}
          </span>
        );
      })}
    </div>
  );
};

const ENTER =
  "animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none";
const SWAP =
  "animate-in fade-in zoom-in-95 duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none";

const stagger = (
  index: number,
  step = 60,
  offset = 0,
): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

// Placeholder photos served from hirael.com. Swap them for your own assets, or
// add the host to `images.remotePatterns` in next.config to keep them.
const PHOTO =
  "data:image/jpeg;base64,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";

const VIEWS = [
  { label: "Front", scale: 1, origin: "50% 50%" },
  { label: "Headband", scale: 2, origin: "70% 22%" },
  { label: "Ear cushion", scale: 2.2, origin: "38% 60%" },
  { label: "Controls", scale: 2.6, origin: "72% 74%" },
] as const;

// Product finishes are catalogue data, so they stay the same in both themes.
const COLOURS = [
  { value: "graphite", label: "Graphite", swatch: "oklch(0.3 0.01 260)" },
  { value: "sand", label: "Sand", swatch: "oklch(0.84 0.035 80)" },
  { value: "sage", label: "Sage", swatch: "oklch(0.68 0.045 150)" },
] as const;

type Colour = (typeof COLOURS)[number]["value"];

const SIZES = ["S", "M", "L", "XL"] as const;

type Size = (typeof SIZES)[number];

const STOCK: Record<Colour, Record<Size, number>> = {
  graphite: { S: 12, M: 3, L: 8, XL: 0 },
  sand: { S: 0, M: 6, L: 2, XL: 5 },
  sage: { S: 4, M: 0, L: 0, XL: 9 },
};

const DETAILS = [
  {
    value: "details",
    title: "Details",
    body: "40 mm drivers, active noise cancelling with a transparency mode, and 32 hours of playback per charge. Ten minutes on USB-C gives you four hours. Pairs with two devices at once.",
  },
  {
    value: "materials",
    title: "Materials & care",
    body: "Protein leather cushions over memory foam, an aluminium headband slider and a recycled nylon case. Wipe the cushions with a damp cloth. Replacement cushions are $29 a pair.",
  },
  {
    value: "shipping",
    title: "Shipping & returns",
    body: "Free standard shipping on orders over $200, otherwise $8. Returns are free for 60 days if the headphones come back in their case. Covered by a two-year warranty.",
  },
] as const;

const MAX_WITHOUT_SIZE = 10;

const formatIndex = (index: number) => String(index + 1).padStart(2, "0");

const subscribeNever = () => () => {};

const getDeliveryDate = () => {
  const date = new Date();
  let businessDays = 4;
  while (businessDays > 0) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) businessDays -= 1;
  }
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
};

const getServerDeliveryDate = () => null;

const Ecommerce03 = () => {
  const [view, setView] = React.useState(0);
  const [colour, setColour] = React.useState<Colour>("graphite");
  const [size, setSize] = React.useState<Size | "">("");
  const [quantity, setQuantity] = React.useState(1);
  const [added, setAdded] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const addedTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const deliveryDate = React.useSyncExternalStore(
    subscribeNever,
    getDeliveryDate,
    getServerDeliveryDate,
  );

  React.useEffect(() => () => clearTimeout(addedTimer.current), []);

  const colourLabel = COLOURS.find((c) => c.value === colour)?.label ?? "";
  const soldOut = SIZES.filter((s) => STOCK[colour][s] === 0);
  const stock = size ? STOCK[colour][size] : MAX_WITHOUT_SIZE;
  const clampedQuantity = Math.min(Math.max(quantity, 1), stock);

  const showView = (next: number) =>
    setView((next + VIEWS.length) % VIEWS.length);

  const changeColour = (next: unknown) => {
    const nextColour = next as Colour;
    setColour(nextColour);
    if (size && STOCK[nextColour][size] === 0) setSize("");
  };

  const changeQuantity = (next: number) => {
    if (Number.isNaN(next)) return;
    setQuantity(Math.min(Math.max(next, 1), stock));
  };

  const addToCart = () => {
    clearTimeout(addedTimer.current);
    setAdded(true);
    addedTimer.current = setTimeout(() => setAdded(false), 1500);
  };

  return (
    <section
      data-slot="product-detail"
      className="bg-background py-16 md:py-24"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 md:px-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div
          data-slot="product-gallery"
          className={cn(
            ENTER,
            "flex flex-col gap-3 lg:sticky lg:top-8 lg:self-start",
          )}
        >
          <div className="group/gallery relative aspect-square overflow-hidden rounded-lg border border-border bg-muted">
            {VIEWS.map((item, index) => (
              <img
                key={item.label}
                src={PHOTO}
                alt={`Atlas Wireless Headphones, ${item.label.toLowerCase()} view`}
                aria-hidden={index !== view}
                style={{
                  transform: `scale(${item.scale})`,
                  transformOrigin: item.origin,
                }}
                className={cn(
                  "absolute inset-0 h-full w-full object-cover object-[70%_50%] transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  index === view ? "opacity-100" : "opacity-0",
                )}
              />
            ))}
            <span
              dir="ltr"
              className="absolute start-3 top-3 rounded-md bg-background/85 px-2 py-1 text-xs tabular-nums text-muted-foreground backdrop-blur"
            >
              {formatIndex(view)}
              <span className="mx-1.5 text-border">|</span>
              {formatIndex(VIEWS.length - 1)}
            </span>
            <div className="absolute end-3 bottom-3 flex gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Previous view"
                onClick={() => showView(view - 1)}
                className="rounded-full bg-background/85 backdrop-blur"
              >
                <ChevronLeft className="rtl:rotate-180" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Next view"
                onClick={() => showView(view + 1)}
                className="rounded-full bg-background/85 backdrop-blur"
              >
                <ChevronRight className="rtl:rotate-180" />
              </Button>
            </div>
          </div>

          <div
            data-slot="product-thumbnails"
            style={stagger(0, 0, 160)}
            className={cn(ENTER, "grid grid-cols-4 gap-3")}
          >
            {VIEWS.map((item, index) => (
              <button
                key={item.label}
                type="button"
                aria-label={`Show ${item.label.toLowerCase()} view`}
                aria-current={index === view}
                onClick={() => setView(index)}
                className={cn(
                  "relative aspect-square overflow-hidden rounded-md border border-border bg-muted outline-none ring-offset-2 ring-offset-background transition-[box-shadow,opacity] duration-150 focus-visible:ring-2 focus-visible:ring-ring",
                  index === view
                    ? "ring-2 ring-foreground"
                    : "opacity-70 hover:opacity-100",
                )}
              >
                <img
                  src={PHOTO}
                  alt=""
                  style={{
                    transform: `scale(${item.scale})`,
                    transformOrigin: item.origin,
                  }}
                  className="absolute inset-0 h-full w-full object-cover object-[70%_50%]"
                />
              </button>
            ))}
          </div>
        </div>

        <div data-slot="product-info" className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <Breadcrumb className={ENTER}>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="#">Shop</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="#">Audio</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Atlas Wireless</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <h2
              style={stagger(1)}
              className={cn(
                ENTER,
                "text-balance text-3xl font-semibold tracking-tight sm:text-4xl",
              )}
            >
              Atlas Wireless Headphones
            </h2>
            <div
              style={stagger(2)}
              className={cn(ENTER, "flex items-center gap-2 text-sm")}
            >
              <Rating
                value={4.7}
                step={0.5}
                readOnly
                size="sm"
                aria-label="Rated 4.7 out of 5"
              />
              <span className="tabular-nums">4.7</span>
              <a
                href="#reviews"
                className="text-muted-foreground underline-offset-4 transition-colors duration-150 hover:text-foreground hover:underline"
              >
                (214 reviews)
              </a>
            </div>
            <div
              style={stagger(3)}
              className={cn(
                ENTER,
                "flex flex-wrap items-baseline gap-x-3 gap-y-2",
              )}
            >
              <span className="text-2xl font-semibold tabular-nums">$249</span>
              <span className="text-base tabular-nums text-muted-foreground line-through">
                <span className="sr-only">Was </span>$299
              </span>
              <Badge
                variant="outline"
                className="self-center border-warm/40 text-warm"
              >
                Save $50
              </Badge>
            </div>
          </div>

          <div
            style={stagger(4)}
            className={cn(
              ENTER,
              "flex flex-col gap-6 border-t border-border pt-8",
            )}
          >
            <div data-slot="product-colour" className="flex flex-col gap-3">
              <p id="ecommerce-03-colour" className="text-sm font-medium">
                Colour{" "}
                <span className="font-normal text-muted-foreground">
                  {colourLabel}
                </span>
              </p>
              <RadioGroup
                aria-labelledby="ecommerce-03-colour"
                value={colour}
                onValueChange={changeColour}
                className="flex gap-3"
              >
                {COLOURS.map((option) => (
                  <RadioGroupItem
                    key={option.value}
                    value={option.value}
                    aria-label={option.label}
                    style={{ backgroundColor: option.swatch }}
                    className="size-8 border-foreground/15 ring-offset-2 ring-offset-background transition-shadow duration-150 data-[state=checked]:ring-2 data-[state=checked]:ring-foreground [&_[data-slot=radio-group-indicator]]:hidden"
                  />
                ))}
              </RadioGroup>
            </div>

            <div data-slot="product-size" className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-4">
                <p id="ecommerce-03-size" className="text-sm font-medium">
                  Headband size
                </p>
                <a
                  href="#size-guide"
                  className="text-xs text-muted-foreground underline-offset-4 transition-colors duration-150 hover:text-foreground hover:underline"
                >
                  Size guide
                </a>
              </div>
              <ToggleGroup
                type="single"
                variant="outline"
                spacing={2}
                aria-labelledby="ecommerce-03-size"
                value={size}
                onValueChange={(next) => next && setSize(next as Size)}
                className="grid w-full grid-cols-4"
              >
                {SIZES.map((option) => {
                  const unavailable = STOCK[colour][option] === 0;
                  return (
                    <ToggleGroupItem
                      key={option}
                      value={option}
                      disabled={unavailable}
                      aria-label={
                        unavailable
                          ? `${option}, sold out in ${colourLabel}`
                          : option
                      }
                      className="h-10 w-full tabular-nums disabled:line-through data-[state=on]:border-foreground"
                    >
                      {option}
                    </ToggleGroupItem>
                  );
                })}
              </ToggleGroup>
              <p className="min-h-4 text-xs text-muted-foreground">
                {soldOut.length > 0
                  ? `${soldOut.join(" and ")} sold out in ${colourLabel}`
                  : `Every size in stock in ${colourLabel}`}
              </p>
            </div>

            <div data-slot="product-quantity" className="flex flex-col gap-3">
              <label
                htmlFor="ecommerce-03-quantity"
                className="text-sm font-medium"
              >
                Quantity
              </label>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <InputGroup className="w-32">
                  <InputGroupAddon>
                    <InputGroupButton
                      size="icon-xs"
                      aria-label="Decrease quantity"
                      disabled={clampedQuantity <= 1}
                      onClick={() => changeQuantity(clampedQuantity - 1)}
                    >
                      <Minus />
                    </InputGroupButton>
                  </InputGroupAddon>
                  <InputGroupInput
                    id="ecommerce-03-quantity"
                    inputMode="numeric"
                    value={clampedQuantity}
                    onChange={(event) =>
                      changeQuantity(Number.parseInt(event.target.value, 10))
                    }
                    className="text-center tabular-nums"
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-xs"
                      aria-label="Increase quantity"
                      disabled={clampedQuantity >= stock}
                      onClick={() => changeQuantity(clampedQuantity + 1)}
                    >
                      <Plus />
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {size && stock <= 3 && (
                  <span
                    key={`${colour}-${size}`}
                    className={cn(SWAP, "text-sm text-warning")}
                  >
                    Only {stock} left
                  </span>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                size="lg"
                disabled={!size}
                onClick={addToCart}
                className="flex-1"
              >
                {added ? (
                  <span
                    key="added"
                    className={cn(SWAP, "inline-flex items-center gap-2")}
                  >
                    <Check />
                    Added
                  </span>
                ) : (
                  <span
                    key="add"
                    className={cn(SWAP, "inline-flex items-center gap-2")}
                  >
                    <ShoppingBag />
                    {size ? "Add to cart" : "Choose a size"}
                  </span>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-lg"
                aria-pressed={saved}
                aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                onClick={() => setSaved((prev) => !prev)}
              >
                <Heart
                  className={cn(
                    "transition-transform duration-150",
                    saved && "scale-110 fill-current",
                  )}
                />
              </Button>
            </div>
            <p aria-live="polite" className="sr-only">
              {added ? `Added ${clampedQuantity} to your cart` : ""}
            </p>

            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2.5">
                <Truck aria-hidden className="size-4 shrink-0" />
                <span>
                  Order today, arrives by{" "}
                  {deliveryDate ? (
                    <span className="font-medium text-foreground">
                      {deliveryDate}
                    </span>
                  ) : (
                    <span
                      aria-hidden
                      className="inline-block h-3.5 w-20 translate-y-0.5 rounded bg-muted"
                    />
                  )}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <RotateCcw aria-hidden className="size-4 shrink-0" />
                Free returns for 60 days
              </li>
            </ul>
          </div>

          <Accordion
            type="single"
            collapsible
            defaultValue="details"
            style={stagger(5)}
            className={cn(ENTER, "border-t border-border")}
          >
            {DETAILS.map((item) => (
              <AccordionItem key={item.value} value={item.value}>
                <AccordionTrigger>{item.title}</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-muted-foreground">
                  {item.body}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default Ecommerce03;
