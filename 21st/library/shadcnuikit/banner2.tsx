import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  MegaphoneIcon,
  SparklesIcon,
  TriangleAlertIcon,
  WrenchIcon,
} from "lucide-react";

import {
  Banner,
  BannerClose,
  BannerContent,
  BannerDescription,
  BannerIcon,
  BannerTitle,
} from "@/components/ui/banner";

const banners = [
  {
    variant: "muted",
    icon: MegaphoneIcon,
    title: "Office hours",
    description: "Join the team live every Thursday at 4 PM.",
  },
  {
    variant: "inverted",
    icon: SparklesIcon,
    title: "New templates",
    description: "Twelve fresh starter kits just landed.",
  },
  {
    variant: "outline",
    icon: WrenchIcon,
    title: "Scheduled work",
    description: "Exports pause on Sunday from 2 to 3 AM UTC.",
  },
  {
    variant: "info",
    icon: InfoIcon,
    title: "Heads up",
    description: "Billing moves to the first of each month.",
  },
  {
    variant: "success",
    icon: CircleCheckIcon,
    title: "All systems normal",
    description: "Every region is responding as expected.",
  },
  {
    variant: "warning",
    icon: TriangleAlertIcon,
    title: "Degraded uploads",
    description: "Large files may take longer than usual.",
  },
  {
    variant: "destructive",
    icon: CircleAlertIcon,
    title: "Payment failed",
    description: "Update your card to keep your workspace active.",
  },
] as const;

export default function BannerVariants() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      {banners.map(({ variant, icon: Icon, title, description }) => (
        <Banner key={variant} variant={variant} className="rounded-lg">
          <BannerIcon>
            <Icon />
          </BannerIcon>
          <BannerContent>
            <BannerTitle>{title}</BannerTitle>
            <BannerDescription>{description}</BannerDescription>
          </BannerContent>
          <BannerClose />
        </Banner>
      ))}
    </div>
  );
}
