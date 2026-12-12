"use client"

// shadcn
import { Badge } from "@/components/ui/badge"

// third-party
import { motion } from "framer-motion"

// project-imports
import { SpotlightCard } from "@/components/uiable/blocks/landing/components/PortfolioSpotlightCard"

// assets
import {
  CheckCircle2,
  Coins,
  ShieldCheck,
  Scale,
  Sparkles,
  Landmark,
  ArrowUpRight,
  TrendingUp,
  Activity,
  FileCheck,
  Cpu,
  Percent,
  type LucideIcon,
} from "lucide-react"

export interface ServiceItem {
  number: string
  category: string
  badge: string
  icon: LucideIcon
  title: string
  description: string
  tags: string[]
  metric: {
    icon: LucideIcon
    label: string
  }
  widget: {
    type: "allocation" | "collar" | "tax" | "syndicate" | "trust"
    title: string
    subtitle?: string
    badge: string
    [key: string]: any
  }
}

export interface FeatureHeaderData {
  badge?: string
  titlePrefix?: string
  titleHighlight?: string
  titleSuffix?: string
  description?: string
  counterLabel?: string
  showCounter?: boolean
}

export interface Bento14Props {
  id?: string
  className?: string
  header?: Partial<FeatureHeaderData>
  services?: ServiceItem[]
}

export const FEATURE_HEADER_DATA: FeatureHeaderData = {
  badge: "My Advisory Disciplines & Experience",
  titlePrefix: "How I Structure & ",
  titleHighlight: "Advise Client Capital",
  titleSuffix: "",
  description:
    "Explore the five core strategic areas I specialize in for founders, executives, and family offices. Every mandate is discretionary, independent, and fiduciary-aligned.",
  counterLabel: "Strategic Disciplines",
  showCounter: true,
}

export const FEATURE_SERVICES: ServiceItem[] = [
  {
    number: "01",
    category: "Exit & Public Markets",
    badge: "Flagship Mandate",
    icon: Coins,
    title: "Tech Founder Liquidity & Core Portfolio Management",
    description:
      "I structure post-acquisition liquidity into a multi-asset compound engine across global index equities, private credit, and tactical cash reserves to sustain generational prosperity without sacrificing upside.",
    tags: [
      "Post-Exit Liquidity Blueprint",
      "Thematic Equity Models",
      "Quarterly Rebalancing",
    ],
    metric: {
      icon: TrendingUp,
      label: "Target Net Compound Rate: 9.2%–11.5%",
    },
    widget: {
      type: "allocation",
      title: "Discretionary Allocation Engine",
      badge: "LIVE MODEL",
      items: [
        { label: "Global Core Index Equities", value: "60% • $7.2M", pct: 60 },
        { label: "Private Senior Debt & Yield", value: "25% • $3.0M", pct: 25 },
        { label: "Tactical Cash & T-Bills", value: "15% • $1.8M", pct: 15 },
      ],
      stats: [
        { label: "Sharpe Ratio", value: "1.84" },
        { label: "Max Drawdown", value: "-7.2%" },
        { label: "Rebalance Drift", value: "Automated" },
      ],
    },
  },
  {
    number: "02",
    category: "Risk & Hedging",
    badge: "Risk Shield",
    icon: ShieldCheck,
    title: "Executive Stock Option Hedging & Downside Collars",
    description:
      "I design systematic derivative overlays, options collars, and non-correlated asset buffers to protect concentrated equity positions without triggering immediate taxable sales or losing upside participation.",
    tags: [
      "Concentrated Stock Hedging",
      "83(b) Optimization",
      "Downside Collars",
    ],
    metric: {
      icon: ShieldCheck,
      label: "Zero Forced Liquidation Risk",
    },
    widget: {
      type: "collar",
      title: "Zero-Cost Collar Risk Simulator",
      badge: "$8.5M TECH EQUITY",
      cards: [
        {
          label: "Downside Put Floor",
          value: "$92.00",
          note: "Max downside capped at -10%",
        },
        {
          label: "Upside Call Ceiling",
          value: "$138.00",
          note: "+35% upside retained",
        },
      ],
      rows: [
        { label: "Net Out-of-Pocket Cost:", value: "$0.00 (Zero Premium)" },
        { label: "Capital Gains Triggered:", value: "0% (Deferred)" },
      ],
    },
  },
  {
    number: "03",
    category: "Tax Efficiency",
    badge: "Algorithmic Engine",
    icon: Scale,
    title: "Automated Tax-Loss Harvesting & Asset Placement",
    description:
      "I execute continuous year-round algorithmic tax harvesting and strategic multi-entity account placement (taxable vs. tax-deferred vs. trusts) to convert market volatility into substantial tax alpha.",
    tags: ["Year-Round Harvesting", "Entity Structuring", "Retained Alpha"],
    metric: {
      icon: Cpu,
      label: "~1.4% Avg. Annual Retained Tax Alpha",
    },
    widget: {
      type: "tax",
      title: "Tax Harvest Telemetry • 2026 YTD",
      badge: "+$76,440 SAVINGS",
      rows: [
        { label: "Harvested Capital Losses", value: "-$218,400" },
        { label: "Offset Cap Gains Liability", value: "-$76,440 Taxes" },
        { label: "Tracking Error vs Benchmark", value: "0.02%" },
      ],
      footer: {
        label: "Algorithm Frequency: Continuous Automated Scan",
        status: "ACTIVE",
      },
    },
  },
  {
    number: "04",
    category: "Alternative Markets",
    badge: "Direct Co-Invest",
    icon: Sparkles,
    title: "Pre-IPO Allocations & Private Venture Syndicates",
    description:
      "I grant clients direct co-investment allocations into vetted Series B+ tech leaders, pre-IPO secondaries, and institutional private debt funds alongside top tier Sand Hill Road venture firms.",
    tags: ["Pre-IPO Access", "Direct Venture Flow", "Private Debt Yield"],
    metric: {
      icon: Sparkles,
      label: "Direct Cap Table Allocations",
    },
    widget: {
      type: "syndicate",
      title: "Private Syndicate Ticket #408",
      subtitle: "Enterprise AI Cloud Infrastructure",
      badge: "ALLOCATION OPEN",
      stats: [
        { label: "Round", value: "Series C Secondary" },
        { label: "Valuation", value: "$1.8B" },
        { label: "Discount", value: "18.5% Off" },
        { label: "Min Ticket", value: "$100,000" },
      ],
      footer: {
        label: "Co-investing alongside:",
        value: "Tier-1 Silicon Valley VC Partners",
      },
    },
  },
  {
    number: "05",
    category: "Estate & Legacy",
    badge: "Generational Wealth",
    icon: Landmark,
    title: "Family Office Governance & Succession Blueprints",
    description:
      "I advise families on intergenerational trust architecture, family constitutions, philanthropic foundations, and next-gen financial literacy governance to protect wealth across decades.",
    tags: ["Irrevocable Trusts", "Next-Gen Mentorship", "Legacy Governance"],
    metric: {
      icon: Landmark,
      label: "Multi-Generational Continuity Framework",
    },
    widget: {
      type: "trust",
      title: "Intergenerational Trust Architecture",
      badge: "DELAWARE JURISDICTION",
      primary: {
        title: "1. Primary Family Revocable Living Trust",
        tag: "Core Asset Hub",
        desc: "Total asset management & incapacity administration",
      },
      subTiers: [
        {
          title: "2. Dynasty Trust (GST-Exempt)",
          desc: "Shields descendants from estate taxes in perpetuity",
        },
        {
          title: "3. Philanthropic Foundation / DAF",
          desc: "Immediate 30% AGI tax deduction + legacy giving",
        },
      ],
      footer: {
        label: "Family Constitution: Ratified",
        value: "Annual Assembly Active",
      },
    },
  },
]

function FeatureWidget({ widget }: { widget: ServiceItem["widget"] }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-emerald-500/20 bg-card/95 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <div className="flex items-center gap-2">
          {widget.type === "allocation" && (
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500 dark:bg-emerald-400" />
          )}
          {widget.type === "collar" && (
            <Percent className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          )}
          {widget.type === "tax" && (
            <Activity className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          )}
          {widget.type === "trust" && (
            <FileCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          )}
          <div className="flex flex-col gap-0.5">
            <div className="text-xs font-semibold text-foreground">
              {widget.title}
            </div>
            {widget.subtitle && (
              <div className="text-xs text-muted-foreground">
                {widget.subtitle}
              </div>
            )}
          </div>
        </div>
        <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
          {widget.badge}
        </span>
      </div>

      {widget.type === "allocation" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3">
            {widget.items?.map((item: any, i: number) => (
              <div key={i} className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <span className="text-foreground">{item.label}</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">
                    {item.value}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-emerald-500 to-teal-400"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2 border-t border-border/50 pt-3 text-center">
            {widget.stats?.map((s: any, i: number) => (
              <div
                key={i}
                className="flex flex-col gap-0.5 rounded-lg bg-muted/50 p-2"
              >
                <div className="text-xs text-muted-foreground uppercase">
                  {s.label}
                </div>
                <div className="font-mono text-xs font-bold text-emerald-600 sm:text-sm dark:text-emerald-400">
                  {s.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {widget.type === "collar" && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            {widget.cards?.map((c: any, i: number) => (
              <div
                key={i}
                className={`flex flex-col gap-0.5 rounded-lg p-3 ${
                  i === 0
                    ? "border border-emerald-500/30 bg-emerald-500/5"
                    : "border border-border bg-muted/50"
                }`}
              >
                <div className="text-xs text-muted-foreground">{c.label}</div>
                <div className="font-mono text-xl font-bold text-foreground">
                  {c.value}
                </div>
                <div className="text-xs text-emerald-600 dark:text-emerald-400">
                  {c.note}
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-lg bg-muted/50 p-2.5 text-xs text-muted-foreground">
            {widget.rows?.map((r: any, i: number) => (
              <div key={i} className="flex justify-between py-0.5 font-mono">
                <span className="text-muted-foreground">{r.label}</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {r.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {widget.type === "tax" && (
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-2 font-mono text-xs">
            {widget.rows?.map((r: any, i: number) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-lg bg-muted/50 p-2"
              >
                <span className="text-foreground">{r.label}</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  {r.value}
                </span>
              </div>
            ))}
          </div>
          {widget.footer && (
            <div className="flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5 text-xs text-emerald-700 dark:text-emerald-300">
              <span>{widget.footer.label}</span>
              <span className="font-mono font-semibold">
                {widget.footer.status}
              </span>
            </div>
          )}
        </div>
      )}

      {widget.type === "syndicate" && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {widget.stats?.map((s: any, i: number) => (
              <div
                key={i}
                className="flex flex-col gap-0.5 rounded-lg bg-muted/50 p-2 text-center"
              >
                <div className="text-xs text-muted-foreground uppercase">
                  {s.label}
                </div>
                <div className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {s.value}
                </div>
              </div>
            ))}
          </div>
          {widget.footer && (
            <div className="flex items-center justify-between rounded-lg border border-border/50 bg-muted/50 p-2.5 text-xs">
              <span className="text-muted-foreground">
                {widget.footer.label}
              </span>
              <span className="font-semibold text-foreground">
                {widget.footer.value}
              </span>
            </div>
          )}
        </div>
      )}

      {widget.type === "trust" && (
        <div className="flex flex-col gap-2 text-xs">
          {widget.primary && (
            <div className="flex flex-col gap-0.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-2.5">
              <div className="flex justify-between font-semibold text-foreground">
                <span>{widget.primary.title}</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">
                  {widget.primary.tag}
                </span>
              </div>
              <div className="text-xs text-muted-foreground">
                {widget.primary.desc}
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {widget.subTiers?.map((sub: any, i: number) => (
              <div
                key={i}
                className="flex flex-col gap-0.5 rounded-lg border border-border bg-muted/50 p-2.5"
              >
                <div className="font-semibold text-foreground">{sub.title}</div>
                <div className="text-xs text-muted-foreground">{sub.desc}</div>
              </div>
            ))}
          </div>
          {widget.footer && (
            <div className="flex justify-between border-t border-border/50 pt-2 text-xs text-muted-foreground">
              <span>{widget.footer.label}</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">
                {widget.footer.value}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

//  ------------------------------ | BENTO 14 | ------------------------------  //

export default function Bento14({
  id = "services",
  className = "",
  header,
  services = FEATURE_SERVICES,
}: Bento14Props) {
  const currentHeader = { ...FEATURE_HEADER_DATA, ...header }

  return (
    <section
      id={id}
      className={`dark relative overflow-hidden bg-background py-8 text-foreground sm:py-12 lg:py-16 ${className}`.trim()}
    >
      <div className="pointer-events-none absolute end-1/4 -top-24 h-138 w-138 rounded-full bg-emerald-500/5 blur-3xl" />
      <div className="pointer-events-none absolute start-1/4 -bottom-24 h-125 w-125 rounded-full bg-teal-500/5 blur-3xl" />

      <div className="relative z-10 container mx-auto flex max-w-7xl flex-col gap-12 px-4 sm:px-6 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6 }}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="flex max-w-2xl flex-col items-start gap-4">
            {currentHeader.badge && (
              <Badge
                variant="default"
                className="rounded-full border-emerald-500/30 bg-emerald-500/10 text-emerald-600 shadow-sm shadow-emerald-500/15 dark:text-emerald-400"
              >
                {currentHeader.badge}
              </Badge>
            )}
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
              {currentHeader.titlePrefix}
              {currentHeader.titleHighlight && (
                <span className="bg-linear-to-r from-emerald-500 to-teal-400 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-300">
                  {currentHeader.titleHighlight}
                </span>
              )}
              {currentHeader.titleSuffix}
            </h2>
            {currentHeader.description && (
              <p className="text-base text-muted-foreground sm:text-lg">
                {currentHeader.description}
              </p>
            )}
          </div>

          {currentHeader.showCounter && currentHeader.counterLabel && (
            <div className="hidden shrink-0 items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs whitespace-nowrap text-muted-foreground md:flex">
              <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-500 dark:bg-emerald-400" />
              {services.length} {currentHeader.counterLabel}
            </div>
          )}
        </motion.div>

        <div className="flex flex-col gap-6 sm:gap-8">
          {services.map((service, index) => {
            const Icon = service.icon
            const MetricIcon = service.metric.icon

            return (
              <SpotlightCard
                key={service.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="group relative rounded-2xl border border-border bg-card/90 p-6 transition-all duration-300 hover:border-emerald-500/40 hover:bg-card hover:shadow-xl hover:shadow-emerald-500/10 sm:p-8"
              >
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
                  <div className="flex flex-col justify-center gap-4 lg:col-span-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 font-mono text-xs font-bold text-emerald-600 shadow-sm shadow-emerald-500/15 sm:h-8 sm:w-8 sm:text-sm dark:text-emerald-400">
                        {service.number}
                      </span>
                      <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                        {service.category}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {service.badge}
                      </span>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 shadow-sm shadow-emerald-500/15 transition-all duration-300 group-hover:scale-105 group-hover:border-emerald-400/40 group-hover:bg-emerald-500/20 group-hover:text-emerald-500 dark:text-emerald-400 dark:group-hover:text-emerald-300">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-emerald-500 sm:text-2xl dark:group-hover:text-emerald-300">
                        {service.title}
                      </h3>
                    </div>

                    <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {service.description}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {service.tags.map((item, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border/50 bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground transition-colors group-hover:border-emerald-500/20 group-hover:bg-emerald-500/5 group-hover:text-emerald-700 dark:group-hover:text-emerald-200"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          {item}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5 font-medium text-emerald-600 sm:text-sm dark:text-emerald-400/90">
                        <MetricIcon className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        {service.metric.label}
                      </span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-500 dark:group-hover:text-emerald-400" />
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <FeatureWidget widget={service.widget} />
                  </div>
                </div>
              </SpotlightCard>
            )
          })}
        </div>
      </div>
    </section>
  )
}
