"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import {
  Blocks,
  Check,
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Globe,
  Layers,
  Link2,
  Loader2,
  Plus,
  ScanLine,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Zap,
} from "lucide-react";

/**
 * Merges conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Policy document template item shown in the policy generator card.
 */
export interface CompliancePolicyItem {
  /** Unique identifier for the policy draft. */
  id: string;
  /** Document title displayed inside the mini page card. */
  title: string;
}

/**
 * Regional compliance framework item shown in the regional frameworks card.
 */
export interface ComplianceFrameworkItem {
  /** Unique identifier for the framework. */
  id: string;
  /** Short framework code such as GDPR or CCPA. */
  code: string;
  /** Status label shown beneath the code. */
  statusLabel: string;
}

/**
 * Props for the ComplianceBentoGrid component.
 */
export interface ComplianceBentoGridProps {
  /** Small pill label above the section heading. */
  eyebrow?: string;
  /** Main centered section heading. */
  title?: string;
  /** Supporting subtitle below the heading. */
  description?: string;
  /** Policy draft cards rendered in the first bento cell. */
  policies?: CompliancePolicyItem[];
  /** Interactive regional framework cards rendered in the third bento cell. */
  frameworks?: ComplianceFrameworkItem[];
  /** Additional Tailwind classes applied to the outer section. */
  className?: string;
  /** Callback fired when a policy draft card is selected. */
  onSelectPolicy?: (policy: CompliancePolicyItem) => void;
  /** Callback fired when the site scanner export action is triggered. */
  onTriggerScan?: () => void;
  /** Callback fired when a regional framework card is toggled. */
  onToggleFramework?: (
    framework: ComplianceFrameworkItem,
    active: boolean
  ) => void;
}

const DEFAULT_POLICIES: CompliancePolicyItem[] = [
  { id: "privacy", title: "Privacy Policy" },
  { id: "cookie", title: "Cookie Policy" },
  { id: "terms", title: "Terms of use" },
];

const DEFAULT_FRAMEWORKS: ComplianceFrameworkItem[] = [
  { id: "gdpr", code: "GDPR", statusLabel: "Compliant" },
  { id: "ccpa", code: "CCPA", statusLabel: "Compliant" },
];

const SECONDARY_FRAMEWORKS = ["TCF 2.2", "VCDPA", "DMA", "ePrivacy", "LGPD"];

const INTEGRATION_NODES = [
  { id: "commerce", label: "Storefront", icon: ShoppingBag, x: "left-3 top-2" },
  { id: "cms", label: "Headless CMS", icon: Layers, x: "left-1/2 -translate-x-1/2 top-1" },
  { id: "edge", label: "Edge SDK", icon: Zap, x: "right-3 top-2" },
  { id: "builder", label: "Site Builder", icon: Blocks, x: "left-3 bottom-2" },
  { id: "web", label: "Webhooks", icon: Globe, x: "left-1/2 -translate-x-1/2 bottom-1" },
  { id: "api", label: "REST API", icon: Code2, x: "right-3 bottom-2" },
];

function ConcentricArcs() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full text-border/70"
      viewBox="0 0 320 144"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="160" cy="72" r="44" stroke="currentColor" strokeWidth="1" />
      <circle cx="160" cy="72" r="76" stroke="currentColor" strokeWidth="1" />
      <circle cx="160" cy="72" r="108" stroke="currentColor" strokeWidth="1" />
      <circle cx="160" cy="72" r="140" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

interface ComplianceCardShellProps {
  title: string;
  description: string;
  stage: React.ReactNode;
}

function ComplianceCardShell({
  title,
  description,
  stage,
}: ComplianceCardShellProps) {
  return (
    <article className="flex min-h-[268px] flex-col justify-between rounded-2xl border border-border bg-card p-6 text-card-foreground transition-colors duration-200 hover:border-foreground/20">
      <div className="relative flex h-36 w-full flex-col items-center justify-center overflow-hidden rounded-xl bg-muted/25 px-3 py-2">
        <ConcentricArcs />
        <div className="relative z-10 flex h-full w-full flex-col items-center justify-center">
          {stage}
        </div>
      </div>

      <div className="space-y-1.5 pt-4">
        <h3 className="text-base font-semibold tracking-tight text-foreground">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
    </article>
  );
}

/**
 * Six-card compliance and security bento grid with interactive stage previews.
 */
export function ComplianceBentoGrid({
  eyebrow = "Stay compliant",
  title = "Automated privacy and compliance workflows",
  description = "Manage policy drafts, site scans, regional rules, and access logs in one workspace.",
  policies = DEFAULT_POLICIES,
  frameworks = DEFAULT_FRAMEWORKS,
  className,
  onSelectPolicy,
  onTriggerScan,
  onToggleFramework,
}: ComplianceBentoGridProps) {
  const safePolicies = policies.length > 0 ? policies : DEFAULT_POLICIES;
  const safeFrameworks =
    frameworks.length > 0 ? frameworks : DEFAULT_FRAMEWORKS;

  const [activePolicyId, setActivePolicyId] = React.useState(
    safePolicies[0].id
  );
  const [scanCount, setScanCount] = React.useState(0);
  const [activeFrameworkIds, setActiveFrameworkIds] = React.useState<string[]>(
    safeFrameworks.map((item) => item.id)
  );
  const [sealVerified, setSealVerified] = React.useState(true);
  const [ssoRevealed, setSsoRevealed] = React.useState(false);
  const [selectedIntegration, setSelectedIntegration] = React.useState<string>(
    "Browse integrations"
  );

  const handleToggleFramework = (framework: ComplianceFrameworkItem) => {
    const isCurrentlyActive = activeFrameworkIds.includes(framework.id);
    const nextActive = !isCurrentlyActive;
    setActiveFrameworkIds((prev) =>
      nextActive
        ? [...prev, framework.id]
        : prev.filter((id) => id !== framework.id)
    );
    onToggleFramework?.(framework, nextActive);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        className={cn(
          "mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8",
          className
        )}
      >
        <div className="mx-auto mb-10 max-w-2xl space-y-3 text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <Link2 className="h-3 w-3 text-primary" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>
          <h2 className="mx-auto max-w-xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h2>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* Card 1: Policy draft generator */}
          <ComplianceCardShell
            title="Policy draft generator"
            description="Generate and update privacy, cookie, and terms documents from your site scan in one click."
            stage={
              <div className="flex w-full flex-col items-center gap-3">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground shadow-sm">
                  <Sparkles
                    className="h-3.5 w-3.5 text-primary"
                    aria-hidden="true"
                  />
                  <span>Generating</span>
                </div>

                <div className="grid w-full max-w-[264px] grid-cols-3 gap-2">
                  {safePolicies.slice(0, 3).map((policy) => {
                    const isSelected = policy.id === activePolicyId;
                    return (
                      <button
                        key={policy.id}
                        type="button"
                        onClick={() => {
                          setActivePolicyId(policy.id);
                          onSelectPolicy?.(policy);
                        }}
                        aria-pressed={isSelected}
                        className={cn(
                          "flex flex-col items-start justify-between gap-2 rounded-lg border p-2 text-left transition-colors",
                          isSelected
                            ? "border-primary bg-background shadow-sm"
                            : "border-border bg-background/85 hover:border-foreground/30",
                          FOCUS_RING
                        )}
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-muted text-foreground">
                          {isSelected ? (
                            <Check
                              className="h-2.5 w-2.5 text-primary"
                              aria-hidden="true"
                            />
                          ) : (
                            <Loader2
                              className="h-2.5 w-2.5 text-muted-foreground"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="text-[11px] font-medium leading-tight text-foreground">
                          {policy.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            }
          />

          {/* Card 2: Automated scan */}
          <ComplianceCardShell
            title="Automated site scanning"
            description="Run scheduled domain crawls and export cookie and tracker inventories as CSV reports."
            stage={
              <div className="flex w-full items-center justify-center gap-2.5">
                <div className="flex w-24 flex-col items-center gap-1.5 rounded-xl border border-border bg-background p-2.5 shadow-sm">
                  <div className="flex h-8 w-10 items-center justify-center rounded-md border border-border bg-muted/40">
                    <ScanLine
                      className="h-4 w-4 text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-center text-[11px] font-medium leading-tight text-foreground">
                    Site scanner
                  </span>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    setScanCount((prev) => prev + 1);
                    onTriggerScan?.();
                  }}
                  aria-label="Run site scan and export CSV report"
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition-colors hover:border-primary hover:text-primary",
                    FOCUS_RING
                  )}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                </motion.button>

                <div className="flex w-24 flex-col gap-1.5 rounded-xl border border-border bg-background p-2.5 shadow-sm">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-medium text-foreground">
                      Report
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
                      <FileSpreadsheet
                        className="h-2.5 w-2.5"
                        aria-hidden="true"
                      />
                      CSV
                    </span>
                  </div>
                  <div className="space-y-1 pt-0.5">
                    <div className="h-1 w-full rounded-full bg-muted" />
                    <div className="h-1 w-4/5 rounded-full bg-muted" />
                    <div className="h-1 w-3/5 rounded-full bg-muted" />
                  </div>
                  {scanCount > 0 && (
                    <span className="font-mono text-[10px] text-primary">
                      Synced #{scanCount}
                    </span>
                  )}
                </div>
              </div>
            }
          />

          {/* Card 3: Regional frameworks */}
          <ComplianceCardShell
            title="Regional frameworks"
            description="Apply regional consent rules for GDPR, CCPA, LGPD, and DMA across every visitor region."
            stage={
              <div className="flex w-full flex-col items-center justify-center gap-2">
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {SECONDARY_FRAMEWORKS.slice(0, 2).map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-sm"
                    >
                      <CheckCircle2
                        className="h-2.5 w-2.5 text-primary"
                        aria-hidden="true"
                      />
                      {item}
                    </span>
                  ))}
                </div>

                <div className="grid w-full max-w-[236px] grid-cols-2 gap-2">
                  {safeFrameworks.slice(0, 2).map((framework) => {
                    const isActive = activeFrameworkIds.includes(framework.id);
                    return (
                      <button
                        key={framework.id}
                        type="button"
                        onClick={() => handleToggleFramework(framework)}
                        aria-pressed={isActive}
                        className={cn(
                          "flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-colors",
                          isActive
                            ? "border-primary bg-background shadow-sm"
                            : "border-border bg-background/80 opacity-70 hover:border-foreground/30",
                          FOCUS_RING
                        )}
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border bg-muted/40">
                          <Globe
                            className="h-3.5 w-3.5 text-primary"
                            aria-hidden="true"
                          />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold leading-tight text-foreground">
                            {framework.code}
                          </span>
                          <span className="block truncate text-[10px] text-muted-foreground">
                            {isActive ? framework.statusLabel : "Paused"}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {SECONDARY_FRAMEWORKS.slice(2).map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-background px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-sm"
                    >
                      <CheckCircle2
                        className="h-2.5 w-2.5 text-primary"
                        aria-hidden="true"
                      />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            }
          />

          {/* Card 4: Verified partner seal */}
          <ComplianceCardShell
            title="Verified partner seal"
            description="Serve certified consent signals audited against current browser and ad-tech standards."
            stage={
              <div className="flex items-center justify-center gap-4">
                <div
                  aria-hidden="true"
                  className="flex h-12 w-10 items-center justify-center rounded-xl border border-border bg-background/60 opacity-50"
                >
                  <Shield className="h-5 w-5 text-muted-foreground" />
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setSealVerified((prev) => !prev)}
                  aria-pressed={sealVerified}
                  aria-label="Toggle verified partner seal details"
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-2xl border px-5 py-3 shadow-sm transition-colors",
                    sealVerified
                      ? "border-primary/50 bg-background"
                      : "border-border bg-background/90",
                    FOCUS_RING
                  )}
                >
                  <ShieldCheck
                    className={cn(
                      "h-6 w-6",
                      sealVerified ? "text-primary" : "text-muted-foreground"
                    )}
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-semibold leading-tight text-foreground">
                    Certified CMP
                  </span>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {sealVerified ? "Partner verified" : "Audit pending"}
                  </span>
                </motion.button>

                <div
                  aria-hidden="true"
                  className="flex h-12 w-10 items-center justify-center rounded-xl border border-border bg-background/60 opacity-50"
                >
                  <Shield className="h-5 w-5 text-muted-foreground" />
                </div>
              </div>
            }
          />

          {/* Card 5: Access control */}
          <ComplianceCardShell
            title="Access control"
            description="Enforce role-based permissions and single sign-on across every workspace and team account."
            stage={
              <div className="relative flex w-full max-w-[236px] flex-col items-center justify-center">
                <button
                  type="button"
                  onClick={() => setSsoRevealed((prev) => !prev)}
                  aria-label={
                    ssoRevealed
                      ? "Hide masked workspace token"
                      : "Reveal workspace SSO status"
                  }
                  className={cn(
                    "relative z-20 -mb-2.5 inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-1 font-mono text-xs tracking-widest text-foreground shadow-sm transition-colors hover:border-foreground/30",
                    FOCUS_RING
                  )}
                >
                  <span>{ssoRevealed ? "SSO-VERIFIED" : "******"}</span>
                  {ssoRevealed ? (
                    <EyeOff
                      className="h-3 w-3 text-muted-foreground"
                      aria-hidden="true"
                    />
                  ) : (
                    <Eye
                      className="h-3 w-3 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                </button>

                <div className="w-full space-y-1.5 rounded-xl border border-border bg-background p-3 pt-4 shadow-sm">
                  {[0, 1, 2].map((row) => (
                    <div
                      key={row}
                      className="grid grid-cols-5 gap-1.5"
                      aria-hidden="true"
                    >
                      {[0, 1, 2, 3, 4].map((cell) => (
                        <span
                          key={cell}
                          className={cn(
                            "h-2 rounded-sm",
                            (row + cell) % 2 === 0 ? "bg-muted" : "bg-muted/60"
                          )}
                        />
                      ))}
                    </div>
                  ))}
                </div>

                <div className="relative z-20 -mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-[11px] font-medium text-primary-foreground shadow-sm">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  <span>Single sign-on</span>
                </div>
              </div>
            }
          />

          {/* Card 6: Native integrations */}
          <ComplianceCardShell
            title="Native integrations"
            description="Connect storefronts, CMS platforms, and tag managers with prebuilt connectors."
            stage={
              <div className="relative flex h-full w-full items-center justify-center">
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full text-border"
                  viewBox="0 0 280 128"
                  fill="none"
                  aria-hidden="true"
                >
                  <line x1="36" y1="22" x2="140" y2="64" stroke="currentColor" strokeWidth="1" />
                  <line x1="140" y1="16" x2="140" y2="64" stroke="currentColor" strokeWidth="1" />
                  <line x1="244" y1="22" x2="140" y2="64" stroke="currentColor" strokeWidth="1" />
                  <line x1="36" y1="106" x2="140" y2="64" stroke="currentColor" strokeWidth="1" />
                  <line x1="140" y1="112" x2="140" y2="64" stroke="currentColor" strokeWidth="1" />
                  <line x1="244" y1="106" x2="140" y2="64" stroke="currentColor" strokeWidth="1" />
                </svg>

                {INTEGRATION_NODES.map((node) => {
                  const Icon = node.icon;
                  const isActive = selectedIntegration === node.label;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedIntegration(node.label)}
                      aria-label={`Select ${node.label} integration`}
                      className={cn(
                        "absolute z-10 flex h-7 w-7 items-center justify-center rounded-full border shadow-sm transition-colors",
                        node.x,
                        isActive
                          ? "border-primary bg-background text-primary"
                          : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                        FOCUS_RING
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  );
                })}

                <div className="relative z-10 w-36 rounded-xl border border-border bg-background px-3 py-2 text-center shadow-sm">
                  <div className="truncate text-[11px] font-medium text-foreground">
                    {selectedIntegration}
                  </div>
                  <div className="mt-1.5 space-y-1">
                    <div className="mx-auto h-1 w-20 rounded-full bg-muted" />
                    <div className="mx-auto h-1 w-14 rounded-full bg-muted" />
                  </div>
                </div>
              </div>
            }
          />
        </div>
      </section>
    </MotionConfig>
  );
}

export default ComplianceBentoGrid;
