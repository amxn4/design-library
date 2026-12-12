"use client";

import {
  useEffect,
  useId,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Building2, CalendarDays, Check, House, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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

// Transparent cutout of the health sensor
const SENSOR_IMAGE =
  "https://images.shadcnspace.com/assets/landing-page/sensor-chip.webp";

const PLANS = [
  { id: "essential", name: "Essential", price: 189, cadence: "one time", text: "A full snapshot of where your body is today." },
  { id: "complete", name: "Complete", price: 349, cadence: "one time", text: "Everything we measure, with a call to talk it through." },
  { id: "ongoing", name: "Ongoing", price: 49, cadence: "per month", text: "Keep watching the markers that matter to you." },
];

const TIME_SLOTS = ["7:30 AM", "8:30 AM", "9:30 AM", "11:00 AM", "1:30 PM", "3:00 PM"];

const formatPrice = (value: number) => `$${value}`;

// Checked radios pick up the sensor blue
const radioClass =
  "data-checked:border-chart-3 data-checked:bg-chart-3 dark:data-checked:bg-chart-3";

type Mode = "home" | "lab";
type Status = "form" | "sending" | "done";

// A nurse visit for the blood draw costs a little extra
const HOME_VISIT = 29;

const optionClass =
  "cursor-pointer rounded-2xl border border-border bg-background p-3 transition-colors hover:border-foreground/30 has-data-checked:border-chart-3 has-data-checked:bg-chart-3/5";

const tomorrow = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 1);
  return date;
};

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

const Group = ({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: (labelId: string) => ReactNode;
}) => {
  const id = useId();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <span id={id} className="text-sm font-medium">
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

export default function Dialog14() {
  const reduced = useReducedMotion() ?? false;
  const fieldId = useId();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(PLANS[1].id);
  const [mode, setMode] = useState<Mode>("home");
  const [date, setDate] = useState<Date | undefined>();
  const [slot, setSlot] = useState(TIME_SLOTS[1]);
  const [status, setStatus] = useState<Status>("form");
  const [missingDate, setMissingDate] = useState(false);

  // Every time the popup opens, start fresh with tomorrow picked
  useEffect(() => {
    if (!open) return;
    setStatus("form");
    setDate(tomorrow());
    setMissingDate(false);
  }, [open]);

  const plan = PLANS.find((item) => item.id === selected) ?? PLANS[0];
  const visit = mode === "home" ? HOME_VISIT : 0;
  const total = plan.price + visit;

  const pickPlan = (value: string) => setSelected(value);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!date) {
      setMissingDate(true);
      return;
    }
    setStatus("sending");
    window.setTimeout(() => setStatus("done"), 900);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="h-11 cursor-pointer gap-2 rounded-lg bg-chart-3 px-6 text-sm font-medium text-white hover:bg-chart-3/90" />
        }
      >
        <CalendarDays className="size-4" />
        Book my test
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="flex max-h-11/12 flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-5xl md:flex-row"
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

        {/* Plan summary */}
        <div className="relative flex shrink-0 items-center gap-5 overflow-hidden bg-chart-3 p-5 text-white md:w-2/5 md:flex-col md:items-stretch md:justify-between md:p-8">
          <svg aria-hidden className="pointer-events-none absolute inset-0 size-full text-white/10">
            <defs>
              <pattern id="dialog-16-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M32 0H0V32" fill="none" stroke="currentColor" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#dialog-16-grid)" />
          </svg>

          <div className="relative w-20 shrink-0 sm:w-28 md:mx-auto md:w-full md:max-w-60">
            <div className="absolute inset-1/4 rounded-full bg-white/30 blur-2xl" />
            <motion.img
              src={SENSOR_IMAGE}
              alt=""
              draggable={false}
              animate={reduced ? undefined : { y: [0, -10, 0], rotate: [-4, 4, -4] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="relative block aspect-square w-full object-contain drop-shadow-2xl"
            />
          </div>

          <div className="relative flex min-w-0 flex-col gap-2 md:gap-4">
            <span className="font-mono text-xs font-medium tracking-wider text-white/80">
              YOUR TEST
            </span>
            <DialogTitle className="text-2xl leading-tight font-normal tracking-tight md:text-4xl">
              {plan.name} plan
            </DialogTitle>
            <DialogDescription className="hidden text-sm text-white/85 sm:block">
              {plan.text}
            </DialogDescription>

            <dl className="mt-2 hidden flex-col gap-2 border-t border-white/25 pt-4 text-sm md:flex">
              <div className="flex justify-between">
                <dt className="text-white/80">Plan</dt>
                <dd>
                  {formatPrice(plan.price)} {plan.cadence}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/80">Blood draw</dt>
                <dd>{visit ? formatPrice(visit) : "Free at the lab"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-white/80">Sensor shipping</dt>
                <dd>Free</dd>
              </div>
              {date ? (
                <div className="flex justify-between gap-4">
                  <dt className="text-white/80">Appointment</dt>
                  <dd className="text-right">
                    {date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, {slot}
                  </dd>
                </div>
              ) : null}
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
                  className="flex size-20 items-center justify-center rounded-full bg-chart-3 text-white shadow-xl shadow-chart-3/25"
                >
                  <Check className="size-9" strokeWidth={3} />
                </motion.span>
                <div className="flex flex-col gap-2" role="status">
                  <h3 className="text-3xl font-normal tracking-tight">
                    You are booked
                  </h3>
                  <p className="max-w-sm text-pretty text-muted-foreground">
                    {plan.name} plan, {date ? formatDate(date) : ""} at {slot}.{" "}
                    {mode === "home"
                      ? "A nurse will come to your address, and your sensor ships today."
                      : "Bring a photo ID to the lab. Your sensor ships today."}
                  </p>
                </div>
                <DialogClose
                  render={
                    <Button className="h-12 cursor-pointer rounded-lg bg-foreground px-8 text-sm font-medium text-background hover:bg-foreground/90" />
                  }
                >
                  Done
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
                  <Group title="Plan">
                    {(labelId) => (
                      <RadioGroup
                        aria-labelledby={labelId}
                        value={selected}
                        onValueChange={(value) => pickPlan(value as string)}
                        className="grid gap-2 sm:grid-cols-3"
                      >
                        {PLANS.map((item) => (
                          <Label
                            key={item.id}
                            className={cn(optionClass, "items-start gap-2.5")}
                          >
                            <RadioGroupItem value={item.id} className={radioClass} />
                            <span className="flex flex-col gap-1">
                              <span>{item.name}</span>
                              <span className="text-xs font-normal text-muted-foreground">
                                {formatPrice(item.price)} {item.cadence}
                              </span>
                            </span>
                          </Label>
                        ))}
                      </RadioGroup>
                    )}
                  </Group>

                  <Group title="Blood draw">
                    {(labelId) => (
                      <div
                        role="group"
                        aria-labelledby={labelId}
                        className="grid gap-2 sm:grid-cols-2"
                      >
                        {(
                          [
                            {
                              value: "home",
                              label: "At home",
                              detail: `A nurse visits you, +${formatPrice(HOME_VISIT)}`,
                              icon: House,
                            },
                            {
                              value: "lab",
                              label: "At a lab",
                              detail: "Walk in to a partner lab, free",
                              icon: Building2,
                            },
                          ] as const
                        ).map(({ value, label, detail, icon: Icon }) => (
                          <button
                            key={value}
                            type="button"
                            aria-pressed={mode === value}
                            onClick={() => setMode(value)}
                            className={cn(
                              "flex cursor-pointer items-start gap-3 rounded-2xl border p-3 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                              mode === value
                                ? "border-chart-3 bg-chart-3/5"
                                : "border-border hover:border-foreground/30",
                            )}
                          >
                            <span
                              className={cn(
                                "flex size-9 shrink-0 items-center justify-center rounded-xl",
                                mode === value
                                  ? "bg-chart-3 text-white"
                                  : "bg-muted text-muted-foreground",
                              )}
                            >
                              <Icon aria-hidden className="size-4" />
                            </span>
                            <span className="flex flex-col gap-0.5">
                              <span className="text-sm font-medium">{label}</span>
                              <span className="text-xs text-muted-foreground">
                                {detail}
                              </span>
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </Group>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <Group title="Date" hint={date ? formatDate(date) : "Pick a day"}>
                      {() => (
                        <div className="flex flex-col gap-2">
                          <div className="w-fit rounded-2xl border border-border p-1">
                            <Calendar
                              mode="single"
                              selected={date}
                              onSelect={(next) => {
                                setDate(next);
                                setMissingDate(false);
                              }}
                              disabled={{ before: tomorrow() }}
                              style={{ "--cell-size": "2.25rem" } as CSSProperties}
                              className="rounded-xl"
                            />
                          </div>
                          {missingDate ? (
                            <p role="alert" className="text-sm text-destructive">
                              Pick a day for your appointment.
                            </p>
                          ) : null}
                        </div>
                      )}
                    </Group>

                    <Group title="Time">
                      {(labelId) => (
                        <RadioGroup
                          aria-labelledby={labelId}
                          value={slot}
                          onValueChange={(value) => setSlot(value as string)}
                          className="grid grid-cols-2 content-start gap-2"
                        >
                          {TIME_SLOTS.map((time) => (
                            <Label
                              key={time}
                              className={cn(optionClass, "gap-2.5 py-2.5")}
                            >
                              <RadioGroupItem value={time} className={radioClass} />
                              <span className="tabular-nums">{time}</span>
                            </Label>
                          ))}
                        </RadioGroup>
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
                      <Label htmlFor={`${fieldId}-email`}>Email</Label>
                      <Input
                        id={`${fieldId}-email`}
                        name="email"
                        type="email"
                        autoComplete="email"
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
                    {mode === "home" ? (
                      <div className="flex flex-col gap-2 sm:col-span-2">
                        <Label htmlFor={`${fieldId}-address`}>Home address</Label>
                        <Input
                          id={`${fieldId}-address`}
                          name="address"
                          autoComplete="street-address"
                          required
                          className="h-11 rounded-xl px-3"
                        />
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2">
                        <Label htmlFor={`${fieldId}-zip`}>ZIP code for the nearest lab</Label>
                        <Input
                          id={`${fieldId}-zip`}
                          name="zip"
                          inputMode="numeric"
                          autoComplete="postal-code"
                          required
                          className="h-11 rounded-xl px-3"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-border bg-muted/50 p-5 sm:px-8">
                  <span className="flex flex-col">
                    <span className="text-xs text-muted-foreground">Total today</span>
                    <span className="text-2xl font-medium tracking-tight tabular-nums">
                      {formatPrice(total)}
                    </span>
                  </span>
                  <Button
                    type="submit"
                    disabled={status === "sending"}
                    className="h-12 cursor-pointer gap-2 rounded-lg bg-chart-3 px-6 text-sm font-medium text-white hover:bg-chart-3/90"
                  >
                    {status === "sending" ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Booking
                      </>
                    ) : (
                      "Confirm booking"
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
