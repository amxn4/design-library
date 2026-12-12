import { IconPlaceholder } from "@/registry/icons/icon-placeholder";
import {
  Metric,
  MetricActionButton,
  MetricLabel,
  MetricSubLabel,
} from "@/components/shadcncraft/pro-marketing/metric";
import {
  SectionHeading,
  SectionHeadingBody,
  SectionHeadingTitle,
} from "@/components/shadcncraft/pro-marketing/section-heading";

export type Metrics2Item = {
  /** Display value, shown verbatim ("98%", "$1.2M"). */
  value: string;
  label: string;
  /** Link-style button under the metric; omit to hide it. */
  actionLabel?: string;
};

const DEFAULT_METRICS: Metrics2Item[] = [
  {
    value: "12,500+",
    label: "Projects completed",
    actionLabel: "Our clients",
  },
  {
    value: "38% faster",
    label: "Delivery across teams",
    actionLabel: "Learn more",
  },
  {
    value: "94%",
    label: "User satisfaction",
    actionLabel: "See feedback",
  },
  {
    value: "8 zones",
    label: "With active customers",
    actionLabel: "Our users",
  },
];

export type Metrics2Props = {
  /** Section id for in-page links. */
  anchor?: string;
  heading?: string;
  description?: string;
  metrics?: Metrics2Item[];
  /** Called with the metric whose action button was pressed. */
  onMetricAction?: (metric: Metrics2Item, index: number) => void;
  metricActionsDisabled?: boolean;
};

export function Metrics2({
  anchor,
  heading = "Trusted by Teams Everywhere",
  description = "Acme Inc. is helping thousands of creators and companies move faster, work smarter, and deliver with confidence.",
  metrics = DEFAULT_METRICS,
  onMetricAction,
  metricActionsDisabled,
}: Metrics2Props) {
  return (
    <section id={anchor} className="py-6 lg:py-20">
      <div className="mx-auto flex max-w-7xl flex-col gap-16 px-5 lg:px-8">
        {/* Section Heading */}
        <SectionHeading className="w-full max-w-3xl lg:mx-auto lg:items-center lg:text-center">
          <SectionHeadingTitle>{heading}</SectionHeadingTitle>
          {description && <SectionHeadingBody>{description}</SectionHeadingBody>}
        </SectionHeading>

        {/* Metrics */}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4 lg:gap-9">
          {metrics.map((metric, index) => (
            <Metric key={index}>
              <MetricLabel>{metric.value}</MetricLabel>
              <MetricSubLabel>{metric.label}</MetricSubLabel>
              {metric.actionLabel && (
                <MetricActionButton
                  className="mt-auto"
                  onClick={onMetricAction && (() => onMetricAction(metric, index))}
                  disabled={metricActionsDisabled}
                >
                  {metric.actionLabel}{" "}
                  <IconPlaceholder
                    lucide="ArrowRight"
                    className="rtl:-scale-x-100"
                    tabler="IconArrowRight"
                    hugeicons="ArrowRight01Icon"
                    phosphor="ArrowRightIcon"
                    remixicon="RiArrowRightLine"
                  />
                </MetricActionButton>
              )}
            </Metric>
          ))}
        </div>
      </div>
    </section>
  );
}
