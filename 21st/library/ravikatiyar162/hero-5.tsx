"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { IconPlaceholder } from "@/registry/icons/icon-placeholder";
import {
  TopNavigation2,
  type TopNavigation2Props,
} from "@/components/shadcncraft/pro-marketing/top-navigation/top-navigation-2";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  PageHeading,
  PageHeadingBody,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/shadcncraft/pro-marketing/page-heading";
import { Spinner } from "@/components/ui/spinner";

const schema = z.object({
  email: z.email("Enter an email like maya@example.com"),
});

type Values = z.infer<typeof schema>;

export type Hero5Props = {
  /** Section id for in-page links. */
  anchor?: string;
  /** Content for the embedded TopNavigation2; false hides it. */
  navigation?: TopNavigation2Props | false;
  tagline?: string;
  heading?: string;
  description?: string;
  emailPlaceholder?: string;
  /** Accessible name for the email field. */
  emailLabel?: string;
  buttonLabel?: string;
  /** Button label while the request is pending. */
  submittingLabel?: string;
  /** Initial email value; the field owns it after mount. */
  email?: string;
  onEmailChange?: (email: string) => void;
  /** Your waitlist request. Awaited; reject to keep the form and show an error. */
  onSubmit?: (email: string) => void | Promise<void>;
  /** Replaces the confirmation line the block shows after a successful submit. */
  statusMessage?: string;
  imageSrc?: string;
  imageAlt?: string;
};

export function Hero5({
  anchor,
  navigation,
  tagline = "Early access waitlist",
  heading = "The quiet way to plan your week",
  description = "Halcyon turns your calendar, tasks and notes into one short morning plan. Join the waitlist and be among the first to try it.",
  emailPlaceholder = "maya@example.com",
  emailLabel = "Email address",
  buttonLabel = "Join the waitlist",
  submittingLabel = "Joining",
  email,
  onEmailChange,
  onSubmit,
  statusMessage,
  imageSrc = "https://assets.shadcncraft.com/registry/pro-marketing/heroes/5.webp",
  imageAlt = "A Halcyon member planning the week from a sunlit desk",
}: Hero5Props) {
  const id = React.useId();
  const confirmation = React.useRef<HTMLDivElement>(null);
  const [sentTo, setSentTo] = React.useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: email ?? "" },
  });

  const submit = handleSubmit(async (values) => {
    // No handler means nothing was sent, so the block says so rather than
    // swapping in a confirmation nobody asked for.
    if (!onSubmit) {
      setError("root", {
        message: "Nothing was sent. This form isn't connected yet.",
      });
      return;
    }
    try {
      await onSubmit(values.email);
      setSentTo(values.email);
      reset({ email: "" });
      toast.success("You're on the list", {
        description:
          statusMessage ?? `We'll email ${values.email} when early access opens.`,
      });
    } catch {
      setError("root", {
        message: "Couldn't join the waitlist. Check your connection and try again.",
      });
    }
  });

  // The form unmounts on success, so focus follows it to the confirmation.
  React.useEffect(() => {
    if (sentTo) confirmation.current?.focus();
  }, [sentTo]);

  const error = errors.email ?? errors.root;

  return (
    <>
      {navigation !== false && (
        <div className="sticky top-0 z-50 bg-background">
          <TopNavigation2 brandName="Halcyon" {...navigation} />
        </div>
      )}

      <section id={anchor} className="py-6 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 md:grid-cols-2 lg:px-8">
          {/* Left Column - Page Heading and CTA */}
          <div className="flex min-w-0 flex-col gap-6">
            <PageHeading>
              {tagline && <PageHeadingTagline>{tagline}</PageHeadingTagline>}
              <PageHeadingTitle>{heading}</PageHeadingTitle>
              {description && <PageHeadingBody>{description}</PageHeadingBody>}
            </PageHeading>

            {/* Waitlist Form, on the heading's left edge and one step below it */}
            <div className="flex max-w-md flex-col">
              {sentTo ? (
                <div
                  ref={confirmation}
                  role="status"
                  tabIndex={-1}
                  className="flex animate-in flex-col gap-2 outline-none fade-in motion-reduce:animate-none"
                >
                  <span className="flex items-center gap-2 font-medium">
                    <span className="flex size-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                      <IconPlaceholder
                        lucide="CheckIcon"
                        tabler="IconCheck"
                        hugeicons="Tick02Icon"
                        phosphor="CheckIcon"
                        remixicon="RiCheckLine"
                        aria-hidden
                        className="size-3.5"
                      />
                    </span>
                    You&rsquo;re on the list
                  </span>
                  <p className="text-sm text-muted-foreground">
                    {statusMessage ?? (
                      <>
                        We&rsquo;ll email{" "}
                        <span dir="ltr" className="font-medium text-foreground">
                          {sentTo}
                        </span>{" "}
                        when early access opens.
                      </>
                    )}
                  </p>
                </div>
              ) : (
                <form
                  noValidate
                  // The button stays enabled while joining, so a second press is dropped.
                  onSubmit={(event) => {
                    if (isSubmitting) return event.preventDefault();
                    void submit(event);
                  }}
                  className="flex flex-col gap-2"
                >
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <label htmlFor={`${id}-email`} className="sr-only">
                      {emailLabel}
                    </label>
                    <Input
                      id={`${id}-email`}
                      {...register("email", {
                        onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
                          onEmailChange?.(event.target.value),
                      })}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      dir="ltr"
                      placeholder={emailPlaceholder}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={error ? `${id}-error` : undefined}
                      className="w-full min-w-0 sm:w-auto sm:flex-1"
                    />
                    <Button
                      type="submit"
                      aria-busy={isSubmitting}
                      className="w-full sm:w-auto sm:shrink-0"
                    >
                      {isSubmitting ? (
                        <>
                          <Spinner aria-hidden data-icon="inline-start" />
                          {submittingLabel}
                        </>
                      ) : (
                        <>
                          {buttonLabel}
                          <IconPlaceholder
                            lucide="Mail"
                            tabler="IconMail"
                            hugeicons="Mail01Icon"
                            phosphor="EnvelopeIcon"
                            remixicon="RiMailLine"
                            data-icon="inline-end"
                            aria-hidden
                          />
                        </>
                      )}
                    </Button>
                  </div>
                  {error && (
                    <p
                      id={`${id}-error`}
                      role="alert"
                      className="text-sm text-destructive"
                    >
                      {error.message}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>

          {/* Right Column - Image */}
          <div className="relative aspect-5/4 size-full min-w-0 overflow-clip rounded-xl bg-muted">
            <img src={imageSrc} className="size-full object-cover" alt={imageAlt} />
          </div>
        </div>
      </section>
    </>
  );
}
