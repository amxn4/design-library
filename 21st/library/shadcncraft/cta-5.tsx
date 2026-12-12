"use client";

import { IconPlaceholder } from "@/registry/icons/icon-placeholder";
import { Button } from "@/components/ui/button";
import {
  SectionHeading,
  SectionHeadingBody,
  SectionHeadingTitle,
} from "@/components/shadcncraft/pro-marketing/section-heading";

export type CTA5Props = {
  heading?: string;
  description?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  primaryDisabled?: boolean;
  secondaryDisabled?: boolean;
  features?: string[];
  imageSrc?: string;
  imageAlt?: string;
};

export function CTA5({
  heading = "Ready to Work Smarter with AI?",
  description = "Start today and see how Acme Inc. helps you finish projects faster, with clarity and focus at every step.",
  primaryLabel = "Learn More",
  secondaryLabel = "Book a Demo",
  onPrimaryAction,
  onSecondaryAction,
  primaryDisabled,
  secondaryDisabled,
  features = ["Shared workspaces", "Role-specific views", "Easy collaboration"],
  imageSrc = "https://assets.shadcncraft.com/registry/pro-marketing/cta/5-6.webp",
  imageAlt = "CTA 5",
}: CTA5Props = {}) {
  return (
    <section className="py-6 lg:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 md:grid-cols-2 lg:px-8">
        {/* Left Side -  Heading and Features */}
        <div className="flex flex-col items-start gap-6 lg:pe-9">
          {/* Section Heading */}
          <SectionHeading>
            <SectionHeadingTitle>{heading}</SectionHeadingTitle>
            <SectionHeadingBody>{description}</SectionHeadingBody>
          </SectionHeading>

          {/* List of Features */}
          <ul className="flex flex-col gap-3">
            {features.map((feature, index) => (
              <ListItem key={index}>{feature}</ListItem>
            ))}
          </ul>

          {/* CTA Buttons */}
          <div className="flex w-full flex-col gap-2.5 md:flex-row">
            <Button type="button" onClick={onPrimaryAction} disabled={primaryDisabled}>
              {primaryLabel}
            </Button>
            <Button
              variant="outline"
              type="button"
              onClick={onSecondaryAction}
              disabled={secondaryDisabled}
            >
              {secondaryLabel}
            </Button>
          </div>
        </div>

        {/* Right Side - Image */}
        <div className="relative aspect-square size-full overflow-clip rounded-xl bg-muted lg:rounded-none">
          <img src={imageSrc} alt={imageAlt} className="size-full object-cover" />
        </div>
      </div>
    </section>
  );
}

function ListItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <IconPlaceholder
        lucide="CircleCheck"
        tabler="IconCircleCheck"
        hugeicons="CheckmarkCircle02Icon"
        phosphor="CheckCircleIcon"
        remixicon="RiCheckboxCircleLine"
        className="size-5 shrink-0"
      />
      <span className="text-lg">{children}</span>
    </li>
  );
}
