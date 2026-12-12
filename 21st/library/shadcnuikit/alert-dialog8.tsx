"use client";

import * as React from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export default function AlertDialogAsync() {
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  async function cancelSubscription() {
    setPending(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setPending(false);
    setOpen(false);
    toast.success("Your subscription ends on December 31.");
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Cancel subscription</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel your Pro plan?</AlertDialogTitle>
          <AlertDialogDescription>
            You keep Pro features until the end of the billing period. After
            that your workspace moves to the Free plan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Keep plan</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={cancelSubscription}
          >
            {pending && <Spinner />}
            {pending ? "Cancelling" : "Cancel plan"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
