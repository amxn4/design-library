"use client";
// An inline newsletter signup: one row with the email field and the button joined in an input group, and a consent line
// under it (what you get, how often, unsubscribe any time, a privacy link). It is a real <form> that posts to `action`,
// so it works without JavaScript. With `onSubscribe` it stays on the page instead: the button says it is busy, a failure
// keeps the address and says so, and a success says to check the inbox. The address is checked before anything is sent.
import { useState, type FormEvent } from "react";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

export type NewsletterFieldInlineProps = {
  /** Id of the email field; the label, consent line and messages hang off it. */
  id: string;
  /** Where the form posts when there is no `onSubscribe`. */
  action: string;
  /** Name of the email field in the post. */
  name: string;
  label: string;
  placeholder: string;
  /** The address in the field at the start. */
  defaultValue: string;
  submitLabel: string;
  submittingLabel: string;
  /** What is in it, one short sentence. */
  what: string;
  /** How often it comes. */
  frequency: string;
  unsubscribe: string;
  privacyLabel: string;
  privacyHref: string;
  /** Shown when the address is empty or not an address. */
  invalidText: string;
  /** Shown when `onSubscribe` fails; the address stays in the field. */
  errorText: string;
  /** Shown in place of the consent line once `onSubscribe` succeeded. */
  doneText: string;
  /** Subscribes on the page instead of posting; reject (or throw) when it failed. Left out: the form posts to `action`. */
  onSubscribe?: (email: string) => Promise<void>;
  disabled?: boolean;
  className?: string;
};

export const newsletterFieldInlineDefaults: NewsletterFieldInlineProps = {
  id: "newsletter-email",
  action: "/newsletter/subscribe",
  name: "email",
  label: "Get the product notes",
  placeholder: "you@example.com",
  defaultValue: "",
  submitLabel: "Subscribe",
  submittingLabel: "Subscribing…",
  what: "What we shipped, what is next and one tip to get more out of it.",
  frequency: "One email a month.",
  unsubscribe: "Unsubscribe any time.",
  privacyLabel: "Privacy",
  privacyHref: "#privacy",
  invalidText: "Enter an email address, like name@example.com.",
  errorText:
    "We couldn’t sign you up just now. Your address is still here, so try again in a moment.",
  doneText: "Almost done: open the email we just sent to confirm.",
};

type Status = "idle" | "invalid" | "submitting" | "error" | "done";

/** An email field and a Subscribe button in one row, with a consent line under it. */
export function NewsletterFieldInline(
  props: Partial<NewsletterFieldInlineProps>,
) {
  const c = { ...newsletterFieldInlineDefaults, ...props };
  const [status, setStatus] = useState<Status>("idle");
  const ids = { consent: `${c.id}-consent`, message: `${c.id}-message` };
  const submitting = status === "submitting";
  const message =
    status === "invalid"
      ? c.invalidText
      : status === "error"
        ? c.errorText
        : null;

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    const input = e.currentTarget.elements.namedItem(
      c.name,
    ) as HTMLInputElement | null;
    if (submitting) {
      e.preventDefault();
      return;
    }
    if (!input || !looksLikeEmail(input.value)) {
      e.preventDefault();
      setStatus("invalid");
      input?.focus();
      return;
    }
    if (!c.onSubscribe) {
      // A real post: let the browser send it, and show it is on its way.
      setStatus("submitting");
      return;
    }
    e.preventDefault();
    setStatus("submitting");
    try {
      await c.onSubscribe(input.value.trim());
      setStatus("done");
    } catch {
      setStatus("error");
      input.focus();
    }
  };

  return (
    <form
      action={c.action}
      method="post"
      noValidate
      aria-busy={submitting}
      onSubmit={onSubmit}
      className={cn(
        "flex w-full flex-col text-sm text-foreground",
        c.className,
      )}
    >
      <Field data-disabled={c.disabled || undefined} className="gap-2">
        <FieldLabel htmlFor={c.id}>{c.label}</FieldLabel>
        <InputGroup className="h-9 border-muted-foreground/80 has-[[data-slot=input-group-control]:focus-visible]:border-foreground">
          <InputGroupInput
            id={c.id}
            name={c.name}
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            placeholder={c.placeholder}
            defaultValue={c.defaultValue}
            disabled={c.disabled}
            readOnly={submitting}
            aria-invalid={status === "invalid" || undefined}
            aria-describedby={[message ? ids.message : "", ids.consent]
              .filter(Boolean)
              .join(" ")}
            onChange={() => {
              if (
                status === "invalid" ||
                status === "error" ||
                status === "done"
              )
                setStatus("idle");
            }}
            className="px-3"
          />
          <InputGroupAddon align="inline-end" className="pr-1">
            <InputGroupButton
              type="submit"
              size="sm"
              variant="default"
              disabled={c.disabled}
              aria-disabled={submitting || undefined}
              className="px-3"
            >
              {submitting ? (
                <LoaderCircle
                  aria-hidden="true"
                  className="size-4 animate-spin motion-reduce:animate-none"
                />
              ) : null}
              {submitting ? c.submittingLabel : c.submitLabel}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        {message ? (
          <p
            id={ids.message}
            className="flex items-start gap-2 text-destructive"
          >
            <CircleAlert
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
            />
            <span>
              <span className="sr-only">Error: </span>
              {message}
            </span>
          </p>
        ) : null}
        {status === "done" ? (
          <p id={ids.consent} className="flex items-start gap-2">
            <CircleCheck
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-success"
            />
            <span>{c.doneText}</span>
          </p>
        ) : (
          <p
            id={ids.consent}
            className="text-muted-foreground"
          >
            {c.what} {c.frequency} {c.unsubscribe}{" "}
            <a
              href={c.privacyHref}
              className="rounded-sm font-medium text-foreground underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {c.privacyLabel}
            </a>
          </p>
        )}
      </Field>
      <p role="status" className="sr-only">
        {submitting
          ? c.submittingLabel
          : status === "done"
            ? c.doneText
            : status === "error"
              ? c.errorText
              : ""}
      </p>
    </form>
  );
}

/** Something@domain.tld: stricter than the browser, which lets "name@host" through. */
function looksLikeEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}
