"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import { Check, Lock, ShieldCheck, Sparkles } from "lucide-react";

/**
 * Merges conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Validation mode supported in the Validation column.
 */
export type ComplianceValidationMode = "Business" | "Safe";

/**
 * Node item rendered on the Visibility concentric radar stage.
 */
export interface ComplianceVisibilityNode {
  /** Unique identifier for the radar node. */
  id: string;
  /** Pill label shown on the radar rings. */
  label: string;
  /** Short readout shown when the node is active. */
  metric: string;
}

/**
 * Props for the AgentComplianceBento component.
 */
export interface AgentComplianceBentoProps {
  /** Main centered heading in the top architectural band. */
  title?: string;
  /** Supporting two-line subtitle below the main heading. */
  description?: string;
  /** Title for the featured workflow automation band. */
  workflowTitle?: string;
  /** Description for the featured workflow automation band. */
  workflowDescription?: string;
  /** Policy engine card header label. */
  engineLabel?: string;
  /** Initial accuracy percentage shown in the circular SVG ring. */
  accuracyPercent?: number;
  /** Verified accuracy percentage shown when the live policy check is toggled. */
  verifiedAccuracyPercent?: number;
  /** Initial validation mode switch selection. */
  defaultValidationMode?: ComplianceValidationMode;
  /** Clickable node pills rendered over the Visibility radar rings. */
  visibilityNodes?: ComplianceVisibilityNode[];
  /** Callback fired when the circular accuracy ring policy check is toggled. */
  onTogglePolicyCheck?: (verified: boolean, accuracy: number) => void;
  /** Callback fired when the Validation mode switches between Business and Safe. */
  onValidationModeChange?: (mode: ComplianceValidationMode) => void;
  /** Callback fired when a Visibility radar node is clicked. */
  onSelectVisibilityNode?: (node: ComplianceVisibilityNode) => void;
  /** Additional Tailwind classes applied to the outer section. */
  className?: string;
}

const VALIDATION_STAGES = [
  "Construct model",
  "Implementation model",
  "Test cases",
] as const;

const DEFAULT_VISIBILITY_NODES: ComplianceVisibilityNode[] = [
  { id: "audit", label: "Audit report", metric: "142 checks" },
  { id: "transparency", label: "Transparency", metric: "100% traced" },
  { id: "agentic-log", label: "Agentic log", metric: "0 anomalies" },
];

const POLICY_CODE_LINES: Array<{ text: string; highlightOnVerify?: boolean }> = [
  { text: 'provider "shieldnet" {' },
  { text: "  api_token = var.shield_api_key" },
  { text: "  network   = var.shield_network" },
  { text: "}" },
  { text: "" },
  { text: 'resource "shieldnet_virtual_network" "core_vnet" {' },
  { text: "  # Policy guardrail configurations", highlightOnVerify: true },
  { text: "}" },
  { text: "" },
  { text: 'resource "shieldnet_user_group" "engineers" {' },
  { text: '  name = "Engineering Team"' },
  { text: "}" },
  { text: "" },
  { text: 'resource "shieldnet_service_resource" "main_db" {' },
  { text: '  name              = "MainDB Server"' },
  { text: '  address           = "main.db.internal"' },
  {
    text: "  remote_network_id = shieldnet_virtual_network.core_vnet.id",
    highlightOnVerify: true,
  },
  { text: "}" },
];

/**
 * Hairline architectural compliance bento grid for AI agent governance and verification.
 */
export function AgentComplianceBento({
  title = "Compliance built for AI agents",
  description = "Establish clear operational limits and keep automated workflows aligned with company truth.",
  workflowTitle = "Workflow automation",
  workflowDescription = "Automate policy verification, enforce runtime boundaries, and audit agent actions from one shared workspace.",
  engineLabel = "EchelonAI Workflow Automation",
  accuracyPercent = 97,
  verifiedAccuracyPercent = 99,
  defaultValidationMode = "Business",
  visibilityNodes = DEFAULT_VISIBILITY_NODES,
  onTogglePolicyCheck,
  onValidationModeChange,
  onSelectVisibilityNode,
  className,
}: AgentComplianceBentoProps) {
  const [policyVerified, setPolicyVerified] = React.useState(false);
  const [validationMode, setValidationMode] =
    React.useState<ComplianceValidationMode>(defaultValidationMode);
  const [vulnerabilityScanned, setVulnerabilityScanned] = React.useState(false);
  const [activeNodeId, setActiveNodeId] = React.useState<string>(
    visibilityNodes[0]?.id ?? "audit"
  );

  const patternId = React.useId();

  React.useEffect(() => {
    setValidationMode(defaultValidationMode);
  }, [defaultValidationMode]);

  const currentAccuracy = policyVerified
    ? verifiedAccuracyPercent
    : accuracyPercent;
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const dashOffset =
    circumference - (Math.min(Math.max(currentAccuracy, 0), 100) / 100) * circumference;

  const handleTogglePolicy = () => {
    const next = !policyVerified;
    setPolicyVerified(next);
    onTogglePolicyCheck?.(
      next,
      next ? verifiedAccuracyPercent : accuracyPercent
    );
  };

  const handleModeChange = (mode: ComplianceValidationMode) => {
    setValidationMode(mode);
    onValidationModeChange?.(mode);
  };

  const handleSelectNode = (node: ComplianceVisibilityNode) => {
    setActiveNodeId(node.id);
    onSelectVisibilityNode?.(node);
  };

  const activeNode =
    visibilityNodes.find((n) => n.id === activeNodeId) ?? visibilityNodes[0];

  const nodePositions = [
    "left-2 top-1/2 -translate-y-1/2",
    "right-2 top-3",
    "right-4 bottom-3",
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="AI agent compliance bento"
        className={cn(
          "mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16",
          className
        )}
      >
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          {/* Top Header Band */}
          <div className="border-b border-border px-6 py-10 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {title}
            </h2>
            <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          </div>

          {/* Featured Wide Workflow Band */}
          <div className="border-b border-border p-6 sm:p-8">
            <div className="relative overflow-hidden rounded-xl border border-border bg-muted/20 p-5 sm:p-6">
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full text-border/70"
              >
                <defs>
                  <pattern
                    id={patternId}
                    width="16"
                    height="16"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="1.5" cy="1.5" r="1" fill="currentColor" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill={`url(#${patternId})`} />
              </svg>

              <div className="relative z-10">
                <div className="mb-5">
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    {workflowTitle}
                  </h3>
                  <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {workflowDescription}
                  </p>
                </div>

                {/* Inner Split Policy Card */}
                <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-primary/10 text-primary">
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-medium text-foreground sm:text-sm">
                        {engineLabel}
                      </span>
                    </div>

                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
                        policyVerified
                          ? "border-primary/30 bg-primary/10 text-primary"
                          : "border-border bg-muted/50 text-muted-foreground"
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          policyVerified ? "bg-primary" : "bg-muted-foreground"
                        )}
                      />
                      <span>
                        {policyVerified ? "Live check verified" : "Policy active"}
                      </span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
                    {/* Left: Monospace Policy-as-Code Snippet */}
                    <div className="bg-muted/10 p-4 sm:p-5 lg:col-span-7">
                      <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-muted-foreground">
                        <code>
                          {POLICY_CODE_LINES.map((line, index) => (
                            <span
                              key={index}
                              className={cn(
                                "block rounded px-1.5 transition-colors",
                                policyVerified && line.highlightOnVerify
                                  ? "bg-primary/10 text-foreground"
                                  : line.text.startsWith("provider") ||
                                      line.text.startsWith("resource")
                                    ? "font-medium text-foreground"
                                    : ""
                              )}
                            >
                              {line.text || " "}
                            </span>
                          ))}
                        </code>
                      </pre>
                    </div>

                    {/* Right: Clickable Accuracy Ring */}
                    <div className="flex flex-col items-center justify-center bg-card p-6 text-center lg:col-span-5">
                      <button
                        type="button"
                        onClick={handleTogglePolicy}
                        aria-pressed={policyVerified}
                        className={cn(
                          "group flex flex-col items-center rounded-2xl border border-transparent p-3 transition-colors hover:border-border hover:bg-muted/20",
                          FOCUS_RING
                        )}
                      >
                        <div className="relative flex h-32 w-32 items-center justify-center">
                          <svg
                            viewBox="0 0 120 120"
                            className="h-full w-full -rotate-90"
                            aria-hidden="true"
                          >
                            <circle
                              cx="60"
                              cy="60"
                              r={radius}
                              fill="none"
                              strokeWidth="10"
                              className="stroke-muted"
                            />
                            <motion.circle
                              cx="60"
                              cy="60"
                              r={radius}
                              fill="none"
                              strokeWidth="10"
                              strokeLinecap="round"
                              strokeDasharray={circumference}
                              animate={{ strokeDashoffset: dashOffset }}
                              transition={{ duration: 0.35, ease: "easeOut" }}
                              className="stroke-primary"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                              {currentAccuracy}%
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {policyVerified ? "Verified" : "Achieved"}
                            </span>
                          </div>
                        </div>

                        <span className="mt-2 text-xs font-medium text-foreground">
                          Performance accuracy
                        </span>
                        <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 px-2.5 py-0.5 text-[11px] text-muted-foreground transition-colors group-hover:border-primary/30 group-hover:text-foreground">
                          {policyVerified ? (
                            <>
                              <Check className="h-3 w-3 text-primary" aria-hidden="true" />
                              <span>Policy check passed</span>
                            </>
                          ) : (
                            <span>Click to verify policy</span>
                          )}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom 3 Equal Columns */}
          <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
            {/* Column 1: Validation */}
            <div className="flex min-h-[300px] flex-col justify-between p-6">
              <div className="flex h-44 flex-col items-center justify-center">
                <div
                  role="group"
                  aria-label="Validation mode"
                  className="mb-3.5 inline-flex items-center rounded-lg border border-border bg-muted/50 p-0.5"
                >
                  {(["Business", "Safe"] as const).map((mode) => {
                    const active = validationMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleModeChange(mode)}
                        className={cn(
                          "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                          FOCUS_RING,
                          active
                            ? "bg-card text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {mode}
                      </button>
                    );
                  })}
                </div>

                <div className="w-full max-w-[216px] space-y-2">
                  {VALIDATION_STAGES.map((stage, idx) => {
                    const isHighlighted =
                      validationMode === "Safe" ? idx >= 1 : idx <= 1;
                    return (
                      <div
                        key={stage}
                        className={cn(
                          "flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                          isHighlighted
                            ? "border-primary/40 bg-primary/5 text-foreground"
                            : "border-border bg-card text-muted-foreground"
                        )}
                      >
                        <span>{stage}</span>
                        {isHighlighted && (
                          <Check
                            className="h-3.5 w-3.5 text-primary"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                  Validation
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Continuously refresh AI agents with the latest company context
                  as information evolves.
                </p>
              </div>
            </div>

            {/* Column 2: Vulnerability */}
            <div className="flex min-h-[300px] flex-col justify-between p-6">
              <div className="relative flex h-44 items-center justify-center overflow-hidden">
                {/* Left Ghost Card */}
                <div
                  aria-hidden="true"
                  className="hidden -translate-x-2 scale-90 flex-col items-center gap-1.5 rounded-xl border border-border/60 bg-muted/20 px-4 py-4 opacity-45 sm:flex"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card">
                    <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <span className="text-[10px] font-medium text-muted-foreground">
                    Insights
                  </span>
                </div>

                {/* Center Interactive Shield Card */}
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  aria-pressed={vulnerabilityScanned}
                  onClick={() => setVulnerabilityScanned((prev) => !prev)}
                  className={cn(
                    "relative z-10 mx-2 flex flex-col items-center gap-2 rounded-xl border bg-card px-5 py-4 shadow-sm transition-colors",
                    FOCUS_RING,
                    vulnerabilityScanned
                      ? "border-primary ring-1 ring-primary/20"
                      : "border-border hover:border-foreground/30"
                  )}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                    {vulnerabilityScanned ? (
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Lock className="h-5 w-5" aria-hidden="true" />
                    )}
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold text-foreground">
                      Secured insights
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground tabular-nums">
                      {vulnerabilityScanned
                        ? "0 exceptions detected"
                        : "Real-time scan ready"}
                    </p>
                  </div>
                </motion.button>

                {/* Right Ghost Card */}
                <div
                  aria-hidden="true"
                  className="hidden translate-x-2 scale-90 flex-col items-center gap-1.5 rounded-xl border border-border/60 bg-muted/20 px-4 py-4 opacity-45 sm:flex"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card">
                    <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                  <span className="text-[10px] font-medium text-muted-foreground">
                    Insights
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                  Vulnerability
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Spot misalignments and hidden risks immediately through
                  real-time conflict and exception insights.
                </p>
              </div>
            </div>

            {/* Column 3: Visibility */}
            <div className="flex min-h-[300px] flex-col justify-between p-6">
              <div className="relative flex h-44 items-center justify-center">
                {/* Concentric Radar Rings */}
                <div
                  aria-hidden="true"
                  className="relative flex h-36 w-36 items-center justify-center rounded-full border border-border bg-muted/15"
                >
                  <div className="flex h-24 w-24 items-center justify-center rounded-full border border-border bg-muted/20">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/25 bg-primary/10">
                      <span className="h-2 w-2 rounded-full bg-primary" />
                    </div>
                  </div>
                </div>

                {/* Clickable Radar Node Pills */}
                {visibilityNodes.slice(0, 3).map((node, index) => {
                  const isActive = node.id === activeNode?.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectNode(node)}
                      className={cn(
                        "absolute z-10 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-sm transition-colors",
                        FOCUS_RING,
                        nodePositions[index],
                        isActive
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground hover:border-foreground/30"
                      )}
                    >
                      {node.label}
                    </button>
                  );
                })}

                {activeNode && (
                  <span className="absolute bottom-0 left-2 rounded-md border border-border bg-card px-2 py-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
                    {activeNode.metric}
                  </span>
                )}
              </div>

              <div>
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                  Visibility
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  Gain complete transparency into agent logic with detailed
                  decision-path audit trails.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default AgentComplianceBento;
