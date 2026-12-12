import { IconPlaceholder } from "@/registry/icons/icon-placeholder";
import { cn } from "@/lib/utils";
import {
  FeatureStack,
  FeatureStackContent,
  FeatureStackDescription,
  FeatureStackHeader,
  FeatureStackMedia,
  FeatureStackTitle,
} from "@/components/shadcncraft/pro-marketing/feature-stack";
import {
  SectionHeading,
  SectionHeadingBody,
  SectionHeadingTagline,
  SectionHeadingTitle,
} from "@/components/shadcncraft/pro-marketing/section-heading";

export type Benefits1Feature = {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  /** Checklist lines under the description. */
  items?: string[];
  /** Screenshot for light mode. */
  imageLight: string;
  /** Screenshot for dark mode. */
  imageDark: string;
};

export type Benefits1Props = {
  /** Section id for in-page links. */
  anchor?: string;
  tagline?: string;
  heading?: string;
  description?: string;
  features?: Benefits1Feature[];
};

export function Benefits1({
  anchor,
  tagline = "Benefits",
  heading = "Your AI edge in every project",
  description = "Acme Inc. keeps your workflow smooth and your team aligned, so you deliver stronger results in less time.",
  features = DEFAULT_FEATURES,
}: Benefits1Props) {
  return (
    <section id={anchor} className="py-12 lg:py-20">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 lg:gap-16 lg:px-8">
        {/* Section Heading */}
        <SectionHeading alignment="center" size="sm" className="w-full max-w-2xl">
          {tagline && <SectionHeadingTagline>{tagline}</SectionHeadingTagline>}
          <SectionHeadingTitle>{heading}</SectionHeadingTitle>
          {description && <SectionHeadingBody>{description}</SectionHeadingBody>}
        </SectionHeading>

        {/* Features - the screenshot swaps sides on every other row from md */}
        <div className="flex w-full flex-col gap-10 lg:gap-16">
          {features.map((feature, index) => {
            const flipped = index % 2 === 1;

            return (
              <div
                key={index}
                className={cn(
                  "grid items-center gap-6 md:gap-10 lg:gap-16",
                  flipped ? "md:grid-cols-[7fr_5fr]" : "md:grid-cols-[5fr_7fr]"
                )}
              >
                <FeatureStack alignment="left" size="sm" className="max-w-md">
                  {feature.icon && (
                    <FeatureStackMedia variant="featured">
                      {feature.icon}
                    </FeatureStackMedia>
                  )}
                  <FeatureStackHeader className="gap-2">
                    <FeatureStackTitle className="text-xl">
                      {feature.title}
                    </FeatureStackTitle>
                    {feature.description && (
                      <FeatureStackDescription className="text-base">
                        {feature.description}
                      </FeatureStackDescription>
                    )}
                  </FeatureStackHeader>
                  {feature.items && feature.items.length > 0 && (
                    <FeatureStackContent>
                      <ul className="flex flex-col gap-2">
                        {feature.items.map((item, index) => (
                          <ListItem key={index}>{item}</ListItem>
                        ))}
                      </ul>
                    </FeatureStackContent>
                  )}
                </FeatureStack>

                {/* The whole screenshot, framed by the panel */}
                <div
                  data-slot="feature-image"
                  className={cn(
                    "order-first w-full rounded-xl bg-muted p-3 sm:p-5 lg:p-6",
                    !flipped && "md:order-last"
                  )}
                >
                  <div className="overflow-hidden rounded-lg border bg-background shadow-sm">
                    <img
                      src={feature.imageLight}
                      width={1440}
                      height={810}
                      className="block h-auto w-full dark:hidden"
                      alt={feature.title}
                    />
                    <img
                      src={feature.imageDark}
                      width={1440}
                      height={810}
                      className="hidden h-auto w-full dark:block"
                      alt={feature.title}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ListItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-sm">
      <IconPlaceholder
        lucide="Check"
        tabler="IconCheck"
        hugeicons="Tick02Icon"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
        className="mt-0.5 size-4 shrink-0 text-primary"
      />
      <span>{children}</span>
    </li>
  );
}

// Real app screenshots from the site. Each ships as one image for both themes,
// so the dark slot repeats the light one.
const DEFAULT_FEATURES: Benefits1Feature[] = [
  {
    icon: (
      <IconPlaceholder
        lucide="Activity"
        tabler="IconActivity"
        hugeicons="Activity01Icon"
        phosphor="ActivityIcon"
        remixicon="RiPulseLine"
      />
    ),
    title: "Smarter analytics",
    description:
      "Turn data into clarity with AI-powered insights that help you act faster and more confidently.",
    items: [
      "Automated dashboards with zero setup",
      "Real-time tracking and reporting",
      "Clear recommendations for next steps",
    ],
    imageLight:
      "https://assets.shadcncraft.com/images/site/sales-marketing-dashboard.webp",
    imageDark:
      "https://assets.shadcncraft.com/images/site/sales-marketing-dashboard.webp",
  },
  {
    icon: (
      <IconPlaceholder
        lucide="Workflow"
        tabler="IconGitBranch"
        hugeicons="WorkflowCircle01Icon"
        phosphor="FlowArrowIcon"
        remixicon="RiGitBranchLine"
      />
    ),
    title: "Seamless workflow",
    description:
      "Stay in the zone without constant context switching across apps and tools.",
    items: [
      "Integrated project and task management",
      "Instant syncing across your existing stack",
      "Focus-first design to minimize distractions",
    ],
    imageLight: "https://assets.shadcncraft.com/images/site/banking-app.webp",
    imageDark: "https://assets.shadcncraft.com/images/site/banking-app.webp",
  },
  {
    icon: (
      <IconPlaceholder
        lucide="Users"
        tabler="IconUsers"
        hugeicons="UserGroupIcon"
        phosphor="UsersIcon"
        remixicon="RiGroupLine"
      />
    ),
    title: "Team alignment",
    description:
      "Keep everyone on the same page with a single source of truth for projects and decisions.",
    items: [
      "Shared workspaces for cross-team visibility",
      "Role-specific views for clarity and efficiency",
      "Easy collaboration without messy handovers",
    ],
    imageLight: "https://assets.shadcncraft.com/images/site/hr-dash-th.webp",
    imageDark: "https://assets.shadcncraft.com/images/site/hr-dash-th.webp",
  },
];
