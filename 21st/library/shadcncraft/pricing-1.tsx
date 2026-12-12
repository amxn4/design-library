import {
  PricingCards,
  type PricingCardsProps,
} from "@/components/shadcncraft/pro-marketing/pricing/pricing-1/components/pricing-cards";
import {
  SectionHeading,
  SectionHeadingBody,
  SectionHeadingTagline,
  SectionHeadingTitle,
} from "@/components/shadcncraft/pro-marketing/section-heading";

export interface Pricing1Props extends PricingCardsProps {
  tagline?: string;
  heading?: string;
  description?: string;
}

export function Pricing1({
  tagline = "Pricing",
  heading = "Simple Pricing, Smarter Work",
  description = "Acme Inc. has a plan designed to help you move faster.",
  ...cardsProps
}: Pricing1Props = {}) {
  return (
    <section className="overflow-x-clip py-6 lg:py-20">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-16 px-5 lg:px-8">
        {/* Section Heading */}
        <SectionHeading>
          <SectionHeadingTagline>{tagline}</SectionHeadingTagline>
          <SectionHeadingTitle>{heading}</SectionHeadingTitle>
          <SectionHeadingBody>{description}</SectionHeadingBody>
        </SectionHeading>

        {/* Pricing Cards */}
        <PricingCards {...cardsProps} />
      </div>
    </section>
  );
}
