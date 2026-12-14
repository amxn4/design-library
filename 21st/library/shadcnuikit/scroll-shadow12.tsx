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
import { Label } from "@/components/ui/label";
import { ScrollShadow } from "@/components/ui/scroll-shadow";
import { Switch } from "@/components/ui/switch";

const settings = [
  { id: "comments", label: "Comments", description: "When someone replies to your comment.", on: true },
  { id: "mentions", label: "Mentions", description: "When someone mentions you in a task.", on: true },
  { id: "assignments", label: "Assignments", description: "When a task is assigned to you.", on: true },
  { id: "due-dates", label: "Due dates", description: "A day before a task is due.", on: false },
  { id: "status", label: "Status changes", description: "When a task you follow moves column.", on: false },
  { id: "invites", label: "Invites", description: "When you are invited to a project.", on: true },
  { id: "digest", label: "Weekly digest", description: "A summary of activity every Monday.", on: true },
  { id: "billing", label: "Billing", description: "Receipts and failed payment alerts.", on: true },
  { id: "security", label: "Security", description: "New sign ins and password changes.", on: true },
  { id: "product", label: "Product news", description: "New features and improvements.", on: false },
];

export default function ScrollShadowSettingsDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Notification settings</Button>
      </DialogTrigger>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <DialogHeader className="border-b p-4">
          <DialogTitle>Notifications</DialogTitle>
          <DialogDescription>Choose what you want to be emailed about.</DialogDescription>
        </DialogHeader>
        <ScrollShadow aria-label="Notification options" className="max-h-80">
          <div className="flex flex-col divide-y px-4">
            {settings.map((setting) => (
              <div key={setting.id} className="flex items-center justify-between gap-4 py-3">
                <div className="flex flex-col gap-0.5">
                  <Label htmlFor={`notify-${setting.id}`}>{setting.label}</Label>
                  <span className="text-xs text-muted-foreground">{setting.description}</span>
                </div>
                <Switch id={`notify-${setting.id}`} defaultChecked={setting.on} />
              </div>
            ))}
          </div>
        </ScrollShadow>
        <DialogFooter className="m-0 rounded-b-xl border-t p-4">
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Save changes</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
