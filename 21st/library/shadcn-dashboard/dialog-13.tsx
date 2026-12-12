"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Bike,
  Check,
  Loader2,
  Minus,
  Pizza,
  Plus,
  Store,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { Yellowtail } from "next/font/google";

const script = Yellowtail({ weight: "400", subsets: ["latin"] });

const PIZZAS = [
  {
    id: "bella-verde",
    name: "Bella Verde",
    image: "https://images.shadcnspace.com/assets/hero-img/veg-pizza.webp",
    description: "Garden peppers, olives, sweet corn and fresh basil on a tomato base.",
    price: 12,
  },
  {
    id: "paneer-tikka",
    name: "Paneer Tikka",
    image: "https://images.shadcnspace.com/assets/hero-img/paneer-tikka.webp",
    description: "Smoky tandoori paneer, red onion and capsicum with a mint drizzle.",
    price: 14,
  },
  {
    id: "cheese-burst",
    name: "Cheese Burst",
    image: "https://images.shadcnspace.com/assets/hero-img/chees-brust-pizza.webp",
    description: "A molten cheese filled crust under a blanket of four cheeses.",
    price: 15,
  },
  {
    id: "white-pizza",
    name: "White Pizza",
    image: "https://images.shadcnspace.com/assets/hero-img/white-pizza.webp",
    description: "Garlic cream, ricotta, mozzarella and cracked black pepper.",
    price: 13,
  },
];

const SIZES = [
  { value: "small", label: "Small", detail: "8 inch", extra: 0 },
  { value: "medium", label: "Medium", detail: "10 inch", extra: 3 },
  { value: "large", label: "Large", detail: "12 inch", extra: 6 },
] as const;

const CRUSTS = [
  { value: "classic", label: "Classic hand tossed", extra: 0 },
  { value: "thin", label: "Thin and crispy", extra: 0 },
  { value: "stuffed", label: "Cheese stuffed", extra: 2 },
] as const;

const TOPPINGS = [
  { value: "cheese", label: "Extra cheese", extra: 1.5 },
  { value: "olives", label: "Black olives", extra: 1 },
  { value: "jalapeno", label: "Jalapenos", extra: 1 },
  { value: "mushroom", label: "Mushrooms", extra: 1 },
  { value: "paneer", label: "Paneer cubes", extra: 2 },
  { value: "corn", label: "Sweet corn", extra: 1 },
] as const;

const formatPrice = (value: number) => `$${value.toFixed(2)}`;

type SizeValue = (typeof SIZES)[number]["value"];
type CrustValue = (typeof CRUSTS)[number]["value"];
type ToppingValue = (typeof TOPPINGS)[number]["value"];
type Mode = "delivery" | "pickup";
type Status = "form" | "sending" | "done";

const radioClass =
  "data-checked:border-destructive data-checked:bg-destructive dark:data-checked:bg-destructive";

const optionClass =
  "cursor-pointer rounded-2xl border border-border bg-background p-3 transition-colors hover:border-foreground/30 has-data-checked:border-destructive has-data-checked:bg-destructive/5";

const Group = ({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: (labelId: string) => React.ReactNode;
}) => {
  const id = useId();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <span id={id} className="text-sm font-semibold">
          {title}
        </span>
        {hint ? (
          <span className="text-xs text-muted-foreground">{hint}</span>
        ) : null}
      </div>
      {children(id)}
    </div>
  );
};

export default function Dialog13() {
  const reduced = useReducedMotion() ?? false;
  const fieldId = useId();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(PIZZAS[0].id);
  const [size, setSize] = useState<SizeValue>("medium");
  const [crust, setCrust] = useState<CrustValue>("classic");
  const [toppings, setToppings] = useState<ToppingValue[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [mode, setMode] = useState<Mode>("delivery");
  const [status, setStatus] = useState<Status>("form");

  // Every time the popup opens, start a fresh order
  useEffect(() => {
    if (!open) return;
    setStatus("form");
    setQuantity(1);
    setToppings([]);
  }, [open]);

  const pizza = PIZZAS.find((item) => item.id === selected) ?? PIZZAS[0];
  const sizeExtra = SIZES.find((item) => item.value === size)?.extra ?? 0;
  const crustExtra = CRUSTS.find((item) => item.value === crust)?.extra ?? 0;
  const toppingsExtra = TOPPINGS.filter((item) =>
    toppings.includes(item.value),
  ).reduce((sum, item) => sum + item.extra, 0);
  const each = pizza.price + sizeExtra + crustExtra + toppingsExtra;
  const total = each * quantity;

  const toggleTopping = (value: ToppingValue, checked: boolean) =>
    setToppings((current) =>
      checked ? [...current, value] : current.filter((item) => item !== value),
    );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("sending");
    window.setTimeout(() => setStatus("done"), 900);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="h-11 cursor-pointer gap-2 rounded-full bg-destructive px-6 text-sm font-medium text-white hover:bg-destructive/90" />
        }
      >
        <Pizza className="size-4" />
        Order a pizza
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-11/12 flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-4xl md:flex-row"
      >
        <DialogClose
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close"
              className="absolute top-3 right-3 z-10 size-9 cursor-pointer rounded-full bg-background/80 text-foreground backdrop-blur-md hover:bg-muted"
            />
          }
        >
          <X className="size-4" />
        </DialogClose>

        {/* Pizza preview */}
        <div className="relative flex shrink-0 items-center gap-5 overflow-hidden bg-destructive p-5 text-white md:w-2/5 md:flex-col md:justify-between md:p-8">
          <div className="relative w-24 shrink-0 sm:w-32 md:w-full md:max-w-72">
            <div className="absolute inset-0 rounded-full bg-white/10 blur-2xl" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={pizza.id}
                src={pizza.image}
                alt={pizza.name}
                draggable={false}
                initial={reduced ? false : { opacity: 0, rotate: -90, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, rotate: 90, scale: 0.8 }}
                transition={{ type: "spring", stiffness: 120, damping: 18 }}
                className="relative block aspect-square w-full object-contain drop-shadow-2xl"
              />
            </AnimatePresence>
          </div>

          <div className="flex min-w-0 flex-col gap-2 md:w-full md:gap-4">
            <span className={cn(script.className, "text-2xl text-white/80 md:text-3xl")}>
              Your order
            </span>
            <DialogTitle className="text-2xl leading-tight font-bold tracking-tighter md:text-3xl">
              {pizza.name}
            </DialogTitle>
            <DialogDescription className="hidden text-sm text-white/80 sm:block">
              {pizza.description}
            </DialogDescription>

            <dl className="mt-2 hidden flex-col gap-2 border-t border-white/20 pt-4 text-sm md:flex">
              <div className="flex justify-between">
                <dt className="text-white/75">Base price</dt>
                <dd>{formatPrice(pizza.price)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/75">Size and crust</dt>
                <dd>{formatPrice(sizeExtra + crustExtra)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/75">Toppings</dt>
                <dd>{formatPrice(toppingsExtra)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/75">Quantity</dt>
                <dd>x {quantity}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/75">Delivery</dt>
                <dd>Free</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Form or success */}
        <div className="flex min-h-0 flex-1 flex-col">
          <AnimatePresence mode="wait" initial={false}>
            {status === "done" ? (
              <motion.div
                key="done"
                initial={reduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-1 flex-col items-center justify-center gap-5 p-8 text-center sm:p-12"
              >
                <motion.span
                  initial={reduced ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                  className="flex size-20 items-center justify-center rounded-full bg-destructive text-white shadow-xl shadow-destructive/25"
                >
                  <Check className="size-9" strokeWidth={3} />
                </motion.span>
                <div className="flex flex-col gap-2" role="status">
                  <h3 className="text-3xl font-bold tracking-tighter">
                    Order placed!
                  </h3>
                  <p className="max-w-sm text-pretty text-muted-foreground">
                    {quantity} x {pizza.name} is going into the oven.{" "}
                    {mode === "delivery"
                      ? "It will be at your door in about 30 minutes."
                      : "It will be ready to pick up in about 20 minutes."}
                  </p>
                </div>
                <DialogClose
                  render={
                    <Button className="h-12 cursor-pointer rounded-full bg-destructive px-8 text-base font-medium text-white hover:bg-destructive/90" />
                  }
                >
                  Back to the menu
                </DialogClose>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                initial={false}
                exit={reduced ? undefined : { opacity: 0, y: -16 }}
                className="flex min-h-0 flex-1 flex-col"
              >
                <div className="flex flex-col gap-6 overflow-y-auto p-5 sm:p-8">
                  <Group title="Choose pizza">
                    {(labelId) => (
                      <RadioGroup
                        aria-labelledby={labelId}
                        value={selected}
                        onValueChange={(value) => setSelected(value as string)}
                        className="grid grid-cols-4 gap-2"
                      >
                        {PIZZAS.map((item) => (
                          <Label
                            key={item.id}
                            className={cn(optionClass, "relative flex-col gap-2 p-2")}
                          >
                            <RadioGroupItem
                              value={item.id}
                              className={cn(radioClass, "absolute top-2 left-2")}
                            />
                            <img
                              src={item.image}
                              alt=""
                              className="aspect-square w-full object-contain"
                            />
                            <span className="text-center text-xs leading-tight">
                              {item.name}
                            </span>
                          </Label>
                        ))}
                      </RadioGroup>
                    )}
                  </Group>

                  <Group title="Size">
                    {(labelId) => (
                      <RadioGroup
                        aria-labelledby={labelId}
                        value={size}
                        onValueChange={(value) => setSize(value as SizeValue)}
                        className="grid grid-cols-3 gap-2"
                      >
                        {SIZES.map((item) => (
                          <Label
                            key={item.value}
                            className={cn(optionClass, "items-start gap-2.5")}
                          >
                            <RadioGroupItem value={item.value} className={radioClass} />
                            <span className="flex flex-col gap-1">
                              <span>{item.label}</span>
                              <span className="text-xs font-normal text-muted-foreground">
                                {item.detail}
                                {item.extra ? ` +${formatPrice(item.extra)}` : ""}
                              </span>
                            </span>
                          </Label>
                        ))}
                      </RadioGroup>
                    )}
                  </Group>

                  <Group title="Crust">
                    {(labelId) => (
                      <RadioGroup
                        aria-labelledby={labelId}
                        value={crust}
                        onValueChange={(value) => setCrust(value as CrustValue)}
                        className="grid gap-2 sm:grid-cols-3"
                      >
                        {CRUSTS.map((item) => (
                          <Label
                            key={item.value}
                            className={cn(optionClass, "items-start gap-2.5")}
                          >
                            <RadioGroupItem value={item.value} className={radioClass} />
                            <span className="flex flex-col gap-1">
                              <span>{item.label}</span>
                              <span className="text-xs font-normal text-muted-foreground">
                                {item.extra ? `+${formatPrice(item.extra)}` : "Included"}
                              </span>
                            </span>
                          </Label>
                        ))}
                      </RadioGroup>
                    )}
                  </Group>

                  <Group title="Extra toppings" hint="Pick as many as you like">
                    {(labelId) => (
                      <div
                        role="group"
                        aria-labelledby={labelId}
                        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
                      >
                        {TOPPINGS.map((item) => (
                          <Label
                            key={item.value}
                            className={cn(optionClass, "gap-2.5")}
                          >
                            <Checkbox
                              checked={toppings.includes(item.value)}
                              onCheckedChange={(checked) =>
                                toggleTopping(item.value, checked)
                              }
                              className={radioClass}
                            />
                            <span className="flex flex-col gap-1">
                              <span>{item.label}</span>
                              <span className="text-xs font-normal text-muted-foreground">
                                +{formatPrice(item.extra)}
                              </span>
                            </span>
                          </Label>
                        ))}
                      </div>
                    )}
                  </Group>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <Group title="Quantity">
                      {() => (
                        <div className="flex w-fit items-center gap-1 rounded-full border border-border p-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Remove one"
                            disabled={quantity <= 1}
                            onClick={() => setQuantity((current) => current - 1)}
                            className="size-9 cursor-pointer rounded-full hover:bg-muted"
                          >
                            <Minus className="size-4" />
                          </Button>
                          <output
                            aria-live="polite"
                            className="w-8 text-center text-base font-semibold tabular-nums"
                          >
                            {quantity}
                          </output>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Add one"
                            disabled={quantity >= 10}
                            onClick={() => setQuantity((current) => current + 1)}
                            className="size-9 cursor-pointer rounded-full hover:bg-muted"
                          >
                            <Plus className="size-4" />
                          </Button>
                        </div>
                      )}
                    </Group>

                    <Group title="How do you want it?">
                      {(labelId) => (
                        <div
                          role="group"
                          aria-labelledby={labelId}
                          className="flex w-fit items-center gap-1 rounded-full border border-border bg-muted/60 p-1"
                        >
                          {(
                            [
                              { value: "delivery", label: "Delivery", icon: Bike },
                              { value: "pickup", label: "Pickup", icon: Store },
                            ] as const
                          ).map(({ value, label, icon: Icon }) => (
                            <Button
                              key={value}
                              type="button"
                              variant="ghost"
                              aria-pressed={mode === value}
                              onClick={() => setMode(value)}
                              className={cn(
                                "h-9 cursor-pointer gap-1.5 rounded-full px-4 text-sm font-medium",
                                mode === value
                                  ? "bg-destructive text-white hover:bg-destructive hover:text-white"
                                  : "text-foreground hover:bg-foreground/10 hover:text-foreground",
                              )}
                            >
                              <Icon className="size-4" />
                              {label}
                            </Button>
                          ))}
                        </div>
                      )}
                    </Group>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor={`${fieldId}-name`}>Full name</Label>
                      <Input
                        id={`${fieldId}-name`}
                        name="name"
                        autoComplete="name"
                        required
                        className="h-11 rounded-xl px-3"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor={`${fieldId}-phone`}>Phone number</Label>
                      <Input
                        id={`${fieldId}-phone`}
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        required
                        className="h-11 rounded-xl px-3"
                      />
                    </div>
                    {mode === "delivery" ? (
                      <div className="flex flex-col gap-2 sm:col-span-2">
                        <Label htmlFor={`${fieldId}-address`}>
                          Delivery address
                        </Label>
                        <Input
                          id={`${fieldId}-address`}
                          name="address"
                          autoComplete="street-address"
                          required
                          className="h-11 rounded-xl px-3"
                        />
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-border bg-muted/50 p-5 sm:px-8">
                  <span className="flex flex-col">
                    <span className="text-xs text-muted-foreground">Total</span>
                    <span className="text-2xl font-bold tracking-tight tabular-nums">
                      {formatPrice(total)}
                    </span>
                  </span>
                  <Button
                    type="submit"
                    disabled={status === "sending"}
                    className="h-12 cursor-pointer gap-2 rounded-full bg-destructive px-6 text-base font-medium text-white hover:bg-destructive/90"
                  >
                    {status === "sending" ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Placing order
                      </>
                    ) : (
                      "Place Order"
                    )}
                  </Button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
