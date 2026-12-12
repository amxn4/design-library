"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Rating } from "@/components/ui/rating";
import { Textarea } from "@/components/ui/textarea";

export default function RatingOrderFeedback() {
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState<number | null>(null);
  const happy = value !== null && value >= 4;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setValue(null);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">Rate your order</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center sm:text-center">
          <DialogTitle>How was your order?</DialogTitle>
          <DialogDescription>
            Order #4821 was delivered yesterday.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-center py-2">
          <Rating
            aria-label="Order rating"
            size="lg"
            step={1}
            value={value}
            onValueChange={setValue}
          />
        </div>
        {value !== null &&
          (happy ? (
            <p className="text-muted-foreground text-center text-sm">
              Glad you liked it. Would you share it with other shoppers?
            </p>
          ) : (
            <Field>
              <FieldLabel htmlFor="order-issue">What went wrong?</FieldLabel>
              <Textarea
                id="order-issue"
                placeholder="Tell us so we can make it right."
                rows={3}
              />
            </Field>
          ))}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="ghost">Not now</Button>
          </DialogClose>
          <Button disabled={value === null} onClick={() => setOpen(false)}>
            {happy ? "Leave a public review" : "Send feedback"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
