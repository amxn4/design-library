"use client";

import * as React from "react";
import { CircleCheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useConfetti } from "@/components/ui/confetti-cannon";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export default function ConfettiFormSuccess() {
  const { fire } = useConfetti();
  const submitRef = React.useRef<HTMLButtonElement>(null);
  const [status, setStatus] = React.useState<"idle" | "pending" | "done">("idle");
  const [email, setEmail] = React.useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("pending");
    await new Promise((resolve) => setTimeout(resolve, 900));
    fire({ preset: "realistic", from: submitRef.current, announcement: "You are on the list" });
    setStatus("done");
  }

  return (
    <Card className="w-full max-w-sm">
      {status === "done" ? (
        <CardContent className="flex flex-col items-center gap-3 py-6 text-center">
          <div className="bg-muted flex size-10 items-center justify-center rounded-full">
            <CircleCheckIcon className="size-5" />
          </div>
          <div className="space-y-1">
            <p className="font-medium">You are on the list</p>
            <p className="text-muted-foreground text-sm">
              We will email {email} as soon as early access opens.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setEmail("");
              setStatus("idle");
            }}
          >
            Use another email
          </Button>
        </CardContent>
      ) : (
        <>
          <CardHeader>
            <CardTitle>Join the waitlist</CardTitle>
            <CardDescription>Be the first to try the new workspace.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Field>
                <FieldLabel htmlFor="waitlist-email">Email</FieldLabel>
                <Input
                  id="waitlist-email"
                  type="email"
                  required
                  placeholder="you@company.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <FieldDescription>No spam. One email when we launch.</FieldDescription>
              </Field>
              <Button ref={submitRef} type="submit" disabled={status === "pending"}>
                {status === "pending" && <Spinner />}
                Request access
              </Button>
            </form>
          </CardContent>
        </>
      )}
    </Card>
  );
}
