"use client";

import React, { useState } from "react";
import {
  Bot,
  Zap,
  Sliders,
  TrendingUp,
  Activity,
  Menu,
  X,
  Workflow,
} from "lucide-react";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Inline portable utility
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ---------------------------------------------------------------------------
// Type Definitions
// ---------------------------------------------------------------------------

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface NavActionItem {
  label: string;
  href?: string;
  variant?: "primary" | "secondary" | "ghost";
  onClick?: () => void;
}

export interface NavigationProps {
  logo?: {
    text: string;
    href?: string;
  };
  links?: NavLinkItem[];
  actions?: NavActionItem[];
}

export interface WorkflowNodeItem {
  id: string;
  title: string;
  iconName: "automation" | "scalability" | "flexibility" | "realtime";
  metric: string;
  description: string;
}

export interface LogoItem {
  name: string;
  symbol: React.ReactNode;
}

export interface HeroActionProps {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface AiSaasHeroProps {
  className?: string;
  navigation?: NavigationProps;
  badge?: {
    text: string;
    href?: string;
  };
  headline?: {
    line1?: string;
    line2?: string;
    highlight: string;
  };
  subheadline?: string;
  primaryAction?: HeroActionProps;
  secondaryAction?: HeroActionProps;
  workflow?: {
    nodes?: WorkflowNodeItem[];
  };
  socialProof?: {
    kicker?: string;
    logos?: LogoItem[];
  };
}

// ---------------------------------------------------------------------------
// Iconic 5-Pixel "X" Crosshair Accent (Directly from ai-saas-hero reference)
// ---------------------------------------------------------------------------

export function PixelCrosshair({
  className,
  size = 18,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 18 18"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("text-primary flex-shrink-0 select-none", className)}
      aria-hidden="true"
    >
      {/* 5-pixel 'X' crosshair matrix */}
      {/* Top row */}
      <rect x="1" y="1" width="4.5" height="4.5" rx="0.5" />
      <rect x="12.5" y="1" width="4.5" height="4.5" rx="0.5" />
      {/* Center pixel */}
      <rect x="6.75" y="6.75" width="4.5" height="4.5" rx="0.5" />
      {/* Bottom row */}
      <rect x="1" y="12.5" width="4.5" height="4.5" rx="0.5" />
      <rect x="12.5" y="12.5" width="4.5" height="4.5" rx="0.5" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Default Brand Logos (Authentic Scalable Vector Geometry)
// ---------------------------------------------------------------------------

export const DEFAULT_LOGOS: LogoItem[] = [
  {
    name: "Galileo",
    symbol: (
      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <path d="M12 3A9 9 0 0 1 12 21A5.5 5.5 0 0 0 12 3Z" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: "Hourglass",
    symbol: (
      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
        <path d="M6 2H18V6L14 10V14L18 18V22H6V18L10 14V10L6 6V2Z" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: "Sisyphus",
    symbol: (
      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
        <path d="M13 2L4 14H12L11 22L20 10H12L13 2Z" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: "Interlock",
    symbol: (
      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
        <path
          d="M8 6A6 6 0 1 0 18.5 14L16.2 12.3A3.5 3.5 0 1 1 8 6Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        <circle cx="15.5" cy="15.5" r="3.5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      </svg>
    ),
  },
  {
    name: "CloudWatch",
    symbol: (
      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
        <path
          d="M6 18A5 5 0 0 1 6.5 8.1A6 6 0 0 1 17.5 7.5A4.5 4.5 0 0 1 18 18H6Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    name: "scale",
    symbol: (
      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
        <rect x="3" y="13" width="7" height="8" rx="1.5" fill="currentColor" />
        <rect x="13" y="3" width="7" height="18" rx="1.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: "ramp",
    symbol: (
      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
        <path
          d="M4 19H19L19 14L9 14L19 5L16 5L4 16V19Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    name: "BOOM",
    symbol: (
      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3" fill="currentColor" />
        <path
          d="M12 2V6M12 18V22M2 12H6M18 12H22M4.9 4.9L7.8 7.8M16.2 16.2L19.1 19.1M4.9 19.1L7.8 16.2M16.2 7.8L19.1 4.9"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

// ---------------------------------------------------------------------------
// Default Workflow Nodes
// ---------------------------------------------------------------------------

export const DEFAULT_WORKFLOW_NODES: WorkflowNodeItem[] = [
  {
    id: "automation",
    title: "Automation",
    iconName: "automation",
    metric: "99.4% Multi-agent execution",
    description: "Multi-agent autonomous triggers with error self-healing.",
  },
  {
    id: "scalability",
    title: "Scalability",
    iconName: "scalability",
    metric: "100k+ req/sec global edge",
    description: "Elastic clustering across global edge regions instantly.",
  },
  {
    id: "flexibility",
    title: "Flexibility",
    iconName: "flexibility",
    metric: "50+ Enterprise connectors",
    description: "Plug-and-play integrations with CRM, ERP, and LLM APIs.",
  },
  {
    id: "realtime",
    title: "Real-Time",
    iconName: "realtime",
    metric: "12ms End-to-end sync",
    description: "Sub-millisecond event streaming and live telemetry sync.",
  },
];

// Helper to render node icons
function renderNodeIcon(name: WorkflowNodeItem["iconName"]) {
  switch (name) {
    case "automation":
      return <Bot className="h-3.5 w-3.5 text-primary" />;
    case "scalability":
      return <TrendingUp className="h-3.5 w-3.5 text-primary" />;
    case "flexibility":
      return <Sliders className="h-3.5 w-3.5 text-primary" />;
    case "realtime":
      return <Activity className="h-3.5 w-3.5 text-primary" />;
    default:
      return <Zap className="h-3.5 w-3.5 text-primary" />;
  }
}

// ---------------------------------------------------------------------------
// Main Component: AiSaasHero
// ---------------------------------------------------------------------------

export default function AiSaasHero({
  className,
  navigation = {
    logo: { text: "Quize.net" },
    links: [
      { label: "Home", href: "#" },
      { label: "About us", href: "#about" },
      { label: "Pricing", href: "#pricing" },
      { label: "Features", href: "#features" },
      { label: "Integrations", href: "#integrations" },
      { label: "Blog", href: "#blog" },
    ],
    actions: [
      { label: "Sign In", variant: "ghost", href: "#" },
      { label: "Start a free demo", variant: "primary", href: "#" },
    ],
  },
  badge = {
    text: "SASS THAT GROW YOUR BUSINESS BUILT BY AI",
    href: "#",
  },
  headline = {
    line1: "Smarter AI",
    line2: "workflows",
    highlight: "happier users.",
  },
  subheadline = "Analyze and optimize every customer interaction with AI-driven insights, automatically improving workflows.",
  primaryAction = {
    label: "Try for free",
    href: "#",
  },
  secondaryAction = {
    label: "Book a demo",
    href: "#",
  },
  workflow = {
    nodes: DEFAULT_WORKFLOW_NODES,
  },
  socialProof = {
    kicker: "GROWTH FOR THE NEXT GENERATION",
    logos: DEFAULT_LOGOS,
  },
}: AiSaasHeroProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNodeId, setActiveNodeId] = useState<string>("automation");
  const nodes = workflow.nodes ?? DEFAULT_WORKFLOW_NODES;

  return (
    <section
      className={cn(
        "relative w-full overflow-hidden bg-background text-foreground transition-colors duration-200",
        className
      )}
      aria-label="AI SaaS Platform Hero"
    >
      {/* Background Architectural Grid Pattern */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.35] dark:opacity-[0.18]"
        aria-hidden="true"
      >
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="hero-grid-pattern"
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-border/70"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-grid-pattern)" />
        </svg>
      </div>

      {/* Subtle radial spotlight glow behind hero */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[480px] w-full max-w-3xl -translate-x-1/2 rounded-full bg-primary/5 blur-3xl"
        aria-hidden="true"
      />

      {/* Architectural Corner Pixel Viewfinders */}
      <div className="pointer-events-none absolute left-8 top-6 hidden lg:block opacity-35">
        <PixelCrosshair size={14} className="text-muted-foreground" />
      </div>
      <div className="pointer-events-none absolute right-8 top-6 hidden lg:block opacity-35">
        <PixelCrosshair size={14} className="text-muted-foreground" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ================================================================= */}
        {/* NAVIGATION BAR                                                    */}
        {/* ================================================================= */}
        <header className="relative flex h-20 items-center justify-between border-b border-border/40">
          {/* Brand Logo (Exact typographic style from reference) */}
          <a
            href={navigation.logo?.href ?? "/"}
            className="text-xl sm:text-2xl font-bold tracking-tight text-foreground hover:opacity-90 transition-opacity duration-200"
          >
            {navigation.logo?.text ?? "Quize.net"}
          </a>

          {/* Desktop Navigation Links */}
          <nav
            className="hidden md:flex items-center gap-7 lg:gap-9"
            aria-label="Main Navigation"
          >
            {navigation.links?.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-xs lg:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {navigation.actions?.map((action) => {
              if (action.variant === "primary") {
                return (
                  <a
                    key={action.label}
                    href={action.href ?? "#"}
                    onClick={action.onClick}
                    className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors duration-200"
                  >
                    {action.label}
                  </a>
                );
              }
              return (
                <a
                  key={action.label}
                  href={action.href ?? "#"}
                  onClick={action.onClick}
                  className="inline-flex h-10 items-center justify-center rounded-lg px-3.5 text-xs font-medium text-foreground hover:bg-muted transition-colors duration-200"
                >
                  {action.label}
                </a>
              );
            })}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground hover:bg-muted transition-colors duration-200"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          {/* Mobile Dropdown Panel */}
          {mobileMenuOpen && (
            <div className="absolute left-0 top-full z-50 w-full rounded-xl border border-border bg-card p-6 shadow-xl md:hidden mt-2">
              <nav className="flex flex-col gap-4">
                {navigation.links?.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-medium text-foreground hover:text-primary transition-colors duration-200"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="pt-4 border-t border-border flex flex-col gap-2.5">
                  {navigation.actions?.map((action) => (
                    <a
                      key={action.label}
                      href={action.href ?? "#"}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        action.onClick?.();
                      }}
                      className={cn(
                        "inline-flex h-10 items-center justify-center rounded-lg text-sm font-medium transition-colors duration-200",
                        action.variant === "primary"
                          ? "bg-primary text-primary-foreground hover:bg-primary/90"
                          : "border border-border text-foreground hover:bg-muted"
                      )}
                    >
                      {action.label}
                    </a>
                  ))}
                </div>
              </nav>
            </div>
          )}
        </header>

        {/* ================================================================= */}
        {/* MAIN HERO SECTION (TWO-COLUMN ARCHITECTURE)                      */}
        {/* ================================================================= */}
        <div className="grid grid-cols-1 items-center gap-12 py-12 sm:py-16 lg:grid-cols-12 lg:gap-16 lg:py-20">
          {/* Left Column: Headline, Copy & CTAs */}
          <div className="flex flex-col items-start lg:col-span-6 xl:col-span-6">
            {/* Technical Kicker Badge */}
            {badge?.text && (
              badge.href ? (
                <a
                  href={badge.href}
                  target={badge.href.startsWith("http") ? "_blank" : undefined}
                  rel={badge.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="group mb-6 inline-flex items-center gap-2 rounded-md bg-muted/50 px-2.5 py-1 text-[11px] font-mono font-medium uppercase tracking-wider text-muted-foreground border border-border/60 hover:border-primary/50 hover:text-foreground transition-colors duration-200"
                >
                  <PixelCrosshair size={10} className="text-primary" />
                  <span>{badge.text}</span>
                  <span className="text-muted-foreground/60 group-hover:text-primary transition-colors duration-200">
                    →
                  </span>
                </a>
              ) : (
                <div className="mb-6 inline-flex items-center gap-2 rounded-md bg-muted/50 px-2.5 py-1 text-[11px] font-mono font-medium uppercase tracking-wider text-muted-foreground border border-border/60">
                  <PixelCrosshair size={10} className="text-primary" />
                  <span>{badge.text}</span>
                </div>
              )
            )}

            {/* Main Title (3-Line Command Presence from Reference) */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[3.85rem] font-bold tracking-tight text-foreground leading-[1.08] mb-6">
              {headline.line1 ?? "Smarter AI"}{" "}
              <br className="hidden sm:inline" />
              {headline.line2 ?? "workflows"}{" "}
              <br className="hidden sm:inline" />
              <span className="text-primary font-bold">
                {headline.highlight}
              </span>
            </h1>

            {/* Subheadline Copy */}
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-lg mb-8">
              {subheadline}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 w-full sm:w-auto">
              {primaryAction && (
                <a
                  href={primaryAction.href ?? "#"}
                  onClick={primaryAction.onClick}
                  className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-lg border border-border/80 bg-background px-6 text-sm font-medium text-foreground hover:bg-muted/80 transition-colors duration-200 shadow-xs"
                >
                  {primaryAction.label}
                </a>
              )}
              {secondaryAction && (
                <a
                  href={secondaryAction.href ?? "#"}
                  onClick={secondaryAction.onClick}
                  className="inline-flex h-11 w-full sm:w-auto items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors duration-200"
                >
                  {secondaryAction.label}
                </a>
              )}
            </div>
          </div>

          {/* Right Column: AI Workflow Diagram Canvas */}
          <div className="lg:col-span-6 xl:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-md lg:max-w-lg">
              {/* Four Iconic Corner Pixel Accents (Framing Outer Corners) */}
              <div className="absolute -top-3.5 -left-3.5 z-20">
                <PixelCrosshair size={18} className="text-primary" />
              </div>
              <div className="absolute -top-3.5 -right-3.5 z-20">
                <PixelCrosshair size={18} className="text-primary" />
              </div>
              <div className="absolute -bottom-3.5 -left-3.5 z-20">
                <PixelCrosshair size={18} className="text-primary" />
              </div>
              <div className="absolute -bottom-3.5 -right-3.5 z-20">
                <PixelCrosshair size={18} className="text-primary" />
              </div>

              {/* Card Container Frame */}
              <div className="relative aspect-[4/3.3] w-full overflow-hidden rounded-2xl border border-border/80 bg-card/60 p-6 sm:p-8 backdrop-blur-xs shadow-xs">
                {/* Internal Dot Matrix Background */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-20"
                  aria-hidden="true"
                >
                  <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern
                        id="canvas-dot-grid"
                        width="18"
                        height="18"
                        patternUnits="userSpaceOnUse"
                      >
                        <circle cx="2" cy="2" r="1" fill="currentColor" className="text-muted-foreground" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#canvas-dot-grid)" />
                  </svg>
                </div>

                {/* SVG Connecting Flow Lines (Central Core to 4 Leaf Nodes) */}
                <svg
                  className="absolute inset-0 h-full w-full pointer-events-none"
                  viewBox="0 0 460 360"
                  preserveAspectRatio="xMidYMid meet"
                  aria-hidden="true"
                >
                  <defs>
                    {/* Glowing packet filter */}
                    <filter id="packet-glow" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="1.5" result="blur" />
                      <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                  </defs>

                  {/* Top-Left Curve: Center Hub (230, 158) -> Node (140, 48) */}
                  <path
                    d="M 230 158 C 230 90, 185 48, 140 48"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    className="text-border"
                  />
                  <path
                    d="M 230 158 C 230 90, 185 48, 140 48"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    className="text-primary animate-dash-flow opacity-70"
                  />

                  {/* Top-Right Curve: Center Hub (230, 158) -> Node (320, 48) */}
                  <path
                    d="M 230 158 C 230 90, 275 48, 320 48"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    className="text-border"
                  />
                  <path
                    d="M 230 158 C 230 90, 275 48, 320 48"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    className="text-primary animate-dash-flow opacity-70"
                  />

                  {/* Bottom-Left Curve: Center Hub (230, 202) -> Node (140, 312) */}
                  <path
                    d="M 230 202 C 230 270, 185 312, 140 312"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    className="text-border"
                  />
                  <path
                    d="M 230 202 C 230 270, 185 312, 140 312"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    className="text-primary animate-dash-flow opacity-70"
                  />

                  {/* Bottom-Right Curve: Center Hub (230, 202) -> Node (320, 312) */}
                  <path
                    d="M 230 202 C 230 270, 275 312, 320 312"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    className="text-border"
                  />
                  <path
                    d="M 230 202 C 230 270, 275 312, 320 312"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                    className="text-primary animate-dash-flow opacity-70"
                  />

                  {/* Animated Traveling Data Packets */}
                  <circle r="2.5" fill="currentColor" className="text-primary" filter="url(#packet-glow)">
                    <animateMotion
                      path="M 230 158 C 230 90, 185 48, 140 48"
                      dur="2.4s"
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle r="2.5" fill="currentColor" className="text-primary" filter="url(#packet-glow)">
                    <animateMotion
                      path="M 230 158 C 230 90, 275 48, 320 48"
                      dur="2.8s"
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle r="2.5" fill="currentColor" className="text-primary" filter="url(#packet-glow)">
                    <animateMotion
                      path="M 230 202 C 230 270, 185 312, 140 312"
                      dur="3.1s"
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle r="2.5" fill="currentColor" className="text-primary" filter="url(#packet-glow)">
                    <animateMotion
                      path="M 230 202 C 230 270, 275 312, 320 312"
                      dur="2.6s"
                      repeatCount="indefinite"
                    />
                  </circle>
                </svg>

                {/* Nodes Layout Container */}
                <div className="relative h-full w-full flex flex-col justify-between">
                  {/* Top Nodes Row */}
                  <div className="flex items-center justify-between w-full z-10">
                    {/* Top-Left: Automation */}
                    {nodes[0] && (
                      <button
                        type="button"
                        onClick={() => setActiveNodeId(nodes[0].id)}
                        className={cn(
                          "group relative flex items-center gap-2 rounded-lg border bg-background/95 px-3 py-1.5 text-left shadow-xs backdrop-blur-xs transition-colors duration-200 cursor-pointer",
                          activeNodeId === nodes[0].id
                            ? "border-primary ring-1 ring-primary/40"
                            : "border-border/80 hover:border-primary/50"
                        )}
                        aria-pressed={activeNodeId === nodes[0].id}
                        title={nodes[0].metric}
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-primary/10 text-primary">
                          {renderNodeIcon(nodes[0].iconName)}
                        </span>
                        <span className="text-xs font-medium text-foreground">
                          {nodes[0].title}
                        </span>
                        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                      </button>
                    )}

                    {/* Top-Right: Scalability */}
                    {nodes[1] && (
                      <button
                        type="button"
                        onClick={() => setActiveNodeId(nodes[1].id)}
                        className={cn(
                          "group relative flex items-center gap-2 rounded-lg border bg-background/95 px-3 py-1.5 text-left shadow-xs backdrop-blur-xs transition-colors duration-200 cursor-pointer",
                          activeNodeId === nodes[1].id
                            ? "border-primary ring-1 ring-primary/40"
                            : "border-border/80 hover:border-primary/50"
                        )}
                        aria-pressed={activeNodeId === nodes[1].id}
                        title={nodes[1].metric}
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-primary/10 text-primary">
                          {renderNodeIcon(nodes[1].iconName)}
                        </span>
                        <span className="text-xs font-medium text-foreground">
                          {nodes[1].title}
                        </span>
                        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                      </button>
                    )}
                  </div>

                  {/* Center Hub Node */}
                  <div className="my-auto flex items-center justify-center z-10">
                    <div className="relative group">
                      {/* Radiating pulse ring */}
                      <div className="absolute -inset-2 rounded-xl bg-primary/20 animate-pulse blur-xs" />

                      {/* Main Center Cube / Node */}
                      <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/25 transition-transform duration-200 active:scale-95">
                        <Workflow className="h-5 w-5" />
                      </div>
                    </div>
                  </div>

                  {/* Bottom Nodes Row */}
                  <div className="flex items-center justify-between w-full z-10">
                    {/* Bottom-Left: Flexibility */}
                    {nodes[2] && (
                      <button
                        type="button"
                        onClick={() => setActiveNodeId(nodes[2].id)}
                        className={cn(
                          "group relative flex items-center gap-2 rounded-lg border bg-background/95 px-3 py-1.5 text-left shadow-xs backdrop-blur-xs transition-colors duration-200 cursor-pointer",
                          activeNodeId === nodes[2].id
                            ? "border-primary ring-1 ring-primary/40"
                            : "border-border/80 hover:border-primary/50"
                        )}
                        aria-pressed={activeNodeId === nodes[2].id}
                        title={nodes[2].metric}
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-primary/10 text-primary">
                          {renderNodeIcon(nodes[2].iconName)}
                        </span>
                        <span className="text-xs font-medium text-foreground">
                          {nodes[2].title}
                        </span>
                        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                      </button>
                    )}

                    {/* Bottom-Right: Real-Time */}
                    {nodes[3] && (
                      <button
                        type="button"
                        onClick={() => setActiveNodeId(nodes[3].id)}
                        className={cn(
                          "group relative flex items-center gap-2 rounded-lg border bg-background/95 px-3 py-1.5 text-left shadow-xs backdrop-blur-xs transition-colors duration-200 cursor-pointer",
                          activeNodeId === nodes[3].id
                            ? "border-primary ring-1 ring-primary/40"
                            : "border-border/80 hover:border-primary/50"
                        )}
                        aria-pressed={activeNodeId === nodes[3].id}
                        title={nodes[3].metric}
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-primary/10 text-primary">
                          {renderNodeIcon(nodes[3].iconName)}
                        </span>
                        <span className="text-xs font-medium text-foreground">
                          {nodes[3].title}
                        </span>
                        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================= */}
        {/* BOTTOM SOCIAL PROOF / LOGO CLOUD                                  */}
        {/* ================================================================= */}
        <div className="mt-8 sm:mt-10 pb-12 sm:pb-16 border-t border-border/40 pt-8 sm:pt-10">
          {/* Centered Kicker with Pixel Crosshairs */}
          {socialProof?.kicker && (
            <div className="flex items-center justify-center gap-2.5 mb-7">
              <PixelCrosshair size={11} className="text-muted-foreground/60" />
              <span className="text-[11px] font-mono font-medium uppercase tracking-widest text-muted-foreground">
                {socialProof.kicker}
              </span>
              <PixelCrosshair size={11} className="text-muted-foreground/60" />
            </div>
          )}

          {/* Clean Vector Logos Grid with hairline dividers */}
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 sm:gap-x-8 opacity-75 hover:opacity-95 transition-opacity duration-200">
            {socialProof?.logos?.map((logo, index) => (
              <React.Fragment key={logo.name}>
                <div
                  className="flex items-center gap-2 text-foreground/80 hover:text-foreground transition-colors duration-200 group cursor-default"
                  title={logo.name}
                >
                  <span className="text-foreground/70 group-hover:text-primary transition-colors duration-200">
                    {logo.symbol}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold tracking-tight">
                    {logo.name}
                  </span>
                </div>
                {index < (socialProof.logos?.length ?? 0) - 1 && (
                  <span className="hidden sm:inline-block text-border text-xs select-none" aria-hidden="true">
                    |
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Minimal Bottom Pagination Track Indicator */}
          <div className="mt-8 flex justify-center">
            <div
              className="relative h-0.5 w-24 rounded-full bg-muted overflow-hidden"
              role="presentation"
            >
              <div className="absolute left-1/2 top-0 h-full w-4 -translate-x-1/2 rounded-full bg-primary transition-transform duration-300" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
