"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import { Menu, X, Activity, ExternalLink } from "lucide-react";
type ClassValue = string | number | boolean | undefined | null | { [key: string]: any } | ClassValue[];

/**
 * Self-contained zero-dependency className merger
 */
export function cn(...inputs: ClassValue[]): string {
  const classes: string[] = [];
  for (const input of inputs) {
    if (!input) continue;
    if (typeof input === "string") {
      classes.push(input);
    } else if (Array.isArray(input)) {
      classes.push(cn(...input));
    } else if (typeof input === "object") {
      for (const key in input) {
        if (input[key]) classes.push(key);
      }
    }
  }
  return classes.join(" ");
}

export interface NavLinkItem {
  label: string;
  href: string;
  isActive?: boolean;
}

export interface IntegrationTelemetry {
  status: "active" | "synced" | "healthy" | "idle";
  latency?: string;
  uptime?: string;
  events?: string;
  description?: string;
}

export interface IntegrationNode {
  id: string;
  name: string;
  icon: "stripe" | "zapier" | "dropbox" | "whatsapp" | "wise" | React.ReactNode;
  color: string;
  glowColor: string;
  borderColor: string;
  position: {
    top: string;
    left?: string;
    right?: string;
  };
  telemetry: IntegrationTelemetry;
  size?: number; // orb diameter in px
}

export interface CTAButton {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
  ariaLabel?: string;
  target?: string;
  rel?: string;
}

export interface AnnouncementBadge {
  label: string;
  badge?: string;
  href: string;
  target?: string;
  rel?: string;
}

export interface AppIntegrationHeroProps {
  brandName?: string;
  brandLogo?: React.ReactNode;
  brandHref?: string;
  navLinks?: NavLinkItem[];
  navCta?: CTAButton;
  announcementBadge?: AnnouncementBadge | null;
  title?: string;
  titleHighlight?: string;
  subtitle?: string;
  primaryCta?: CTAButton;
  secondaryCta?: CTAButton;
  nodes?: IntegrationNode[];
  telemetryCtaHref?: string;
  enableParallax?: boolean;
  enablePulseBeam?: boolean;
  onNodeSelect?: (node: IntegrationNode) => void;
  className?: string;
}

// -------------------------------------------------------------
// Razor-Sharp Vector Brand Logos (Exact match to reference image)
// -------------------------------------------------------------

function StripeLogo({ className }: { className?: string }) {
  return (
    <svg
      width="54"
      height="22"
      viewBox="0 0 64 24"
      className={className}
      aria-hidden="true"
    >
      <text
        x="32"
        y="17"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="17"
        fontWeight="700"
        letterSpacing="-0.5px"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      >
        stripe
      </text>
    </svg>
  );
}

function ZapierLogo({ className }: { className?: string }) {
  return (
    <svg
      width="58"
      height="18"
      viewBox="0 0 88 24"
      className={className}
      aria-hidden="true"
    >
      {/* Zapier Asterisk */}
      <rect x="0" y="10" width="10" height="3" rx="1.5" fill="#ffffff" />
      <rect
        x="3.5"
        y="6.5"
        width="3"
        height="10"
        rx="1.5"
        fill="#ffffff"
        transform="rotate(60 5 11.5)"
      />
      <rect
        x="3.5"
        y="6.5"
        width="3"
        height="10"
        rx="1.5"
        fill="#ffffff"
        transform="rotate(-60 5 11.5)"
      />
      {/* Zapier Text */}
      <text
        x="15"
        y="17"
        fill="#ffffff"
        fontSize="16"
        fontWeight="700"
        letterSpacing="-0.4px"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
      >
        zapier
      </text>
    </svg>
  );
}

function DropboxLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 43 40"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="m12.8 0-12.8 8.4 8.7 7 12.8-8.2-8.7-7.2zm17.4 0-8.7 7.2 12.8 8.2 8.7-7-12.8-8.4zm-17.4 22.6-8.7-7-12.8 8.4 12.8 8.2 8.7-9.6zm17.4 0 8.7 9.6 12.8-8.2-12.8-8.4-8.7 7zm-8.7 2.2-8.7 7.2-4.1-3.4v2.7l12.8 7.7 12.8-7.7v-2.7l-4.1 3.4-8.7-7.2z" />
    </svg>
  );
}

function WhatsappLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm5.78 14.07c-.24.68-1.4 1.3-1.94 1.39-.5.08-1.14.12-3.66-.92-3.23-1.33-5.28-4.63-5.44-4.85-.16-.22-1.3-1.74-1.3-3.32 0-1.58.82-2.35 1.12-2.67.29-.32.64-.4.86-.4.22 0 .43 0 .62.01.2.01.47-.08.73.56.27.68.92 2.25 1 2.41.08.16.13.36.03.57-.1.21-.15.34-.3.52-.16.18-.33.4-.47.54-.16.15-.32.32-.14.63.18.31.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.49 1.54.31.16.49.13.67-.08.19-.21.79-.92 1-1.24.21-.31.43-.26.72-.15.29.11 1.84.87 2.16 1.03.32.16.53.24.61.37.08.14.08.79-.16 1.47z" />
    </svg>
  );
}

function WebflowWiseLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 20"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M28 0 18.2 20h-7.1l4.7-9.5h-.2L11 20H4L0 0h6.6l2.4 11.2h.2L13.8 0h5.6l2.4 11.2h.2L24.6 0H28z" />
    </svg>
  );
}

// Interlocking infinity symbol at top-left
function InterlockingInfinityLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 54 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="16"
        cy="14"
        r="8"
        stroke="currentColor"
        strokeWidth="4"
        className="text-white"
      />
      <circle
        cx="38"
        cy="14"
        r="8"
        stroke="currentColor"
        strokeWidth="4"
        className="text-white"
      />
      <path
        d="M22.5 9.5 L31.5 18.5 M22.5 18.5 L31.5 9.5"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        className="text-white"
      />
    </svg>
  );
}

// -------------------------------------------------------------
// Default 5 Integration Nodes precisely matched to reference
// -------------------------------------------------------------
const DEFAULT_NODES: IntegrationNode[] = [
  {
    id: "stripe",
    name: "Stripe",
    icon: "stripe",
    color: "#8b5cf6",
    glowColor: "rgba(139, 92, 246, 0.65)",
    borderColor: "rgba(196, 181, 253, 0.45)",
    position: {
      top: "26%",
      left: "16%",
    },
    telemetry: {
      status: "active",
      latency: "12ms",
      uptime: "99.99%",
      events: "14.2k/min",
      description: "Instant billing webhooks & payment orchestration",
    },
    size: 78,
  },
  {
    id: "zapier",
    name: "Zapier",
    icon: "zapier",
    color: "#f97316",
    glowColor: "rgba(249, 115, 22, 0.7)",
    borderColor: "rgba(253, 186, 116, 0.45)",
    position: {
      top: "68%",
      left: "8%",
    },
    telemetry: {
      status: "synced",
      latency: "28ms",
      uptime: "99.95%",
      events: "6.8k/min",
      description: "Multi-step automated app connectors & triggers",
    },
    size: 80,
  },
  {
    id: "dropbox",
    name: "Dropbox",
    icon: "dropbox",
    color: "#0284c7",
    glowColor: "rgba(14, 165, 233, 0.7)",
    borderColor: "rgba(125, 211, 252, 0.45)",
    position: {
      top: "82%",
      left: "42%",
    },
    telemetry: {
      status: "healthy",
      latency: "19ms",
      uptime: "100.0%",
      events: "3.1k/min",
      description: "Encrypted enterprise cloud asset sync & webhooks",
    },
    size: 70,
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    icon: "whatsapp",
    color: "#16a34a",
    glowColor: "rgba(34, 197, 94, 0.7)",
    borderColor: "rgba(134, 239, 172, 0.45)",
    position: {
      top: "72%",
      right: "22%",
    },
    telemetry: {
      status: "active",
      latency: "9ms",
      uptime: "99.98%",
      events: "28.4k/min",
      description: "Real-time automated customer messaging triggers",
    },
    size: 72,
  },
  {
    id: "wise",
    name: "Wise",
    icon: "wise",
    color: "#1d4ed8",
    glowColor: "rgba(37, 99, 235, 0.7)",
    borderColor: "rgba(147, 197, 253, 0.45)",
    position: {
      top: "48%",
      right: "6%",
    },
    telemetry: {
      status: "active",
      latency: "22ms",
      uptime: "99.99%",
      events: "8.9k/min",
      description: "Global payout settlement & webhooks integration",
    },
    size: 70,
  },
];

const DEFAULT_NAV_LINKS: NavLinkItem[] = [
  { label: "Home", href: "#", isActive: true },
  { label: "Enterprise", href: "#" },
  { label: "Pricing", href: "#" },
  { label: "About", href: "#" },
];

const DEFAULT_REFERRAL_URL = "#";

export default function AppIntegrationHero({
  brandName,
  brandLogo,
  brandHref = DEFAULT_REFERRAL_URL,
  navLinks = DEFAULT_NAV_LINKS,
  navCta = {
    label: "Create an account",
    href: DEFAULT_REFERRAL_URL,
    target: "_blank",
    rel: "noopener noreferrer",
  },
  announcementBadge = {
    badge: "21st.dev",
    label: "Explore Community Registry →",
    href: DEFAULT_REFERRAL_URL,
    target: "_blank",
    rel: "noopener noreferrer",
  },
  title = "Build Smarter",
  titleHighlight = "Workflows, Faster",
  subtitle = "From simple automations to complex integrations, we make it easy to connect the dots between your tools.",
  primaryCta = {
    label: "Get started",
    href: DEFAULT_REFERRAL_URL,
    target: "_blank",
    rel: "noopener noreferrer",
  },
  secondaryCta = {
    label: "Book a demo",
    href: DEFAULT_REFERRAL_URL,
    target: "_blank",
    rel: "noopener noreferrer",
  },
  nodes = DEFAULT_NODES,
  telemetryCtaHref = DEFAULT_REFERRAL_URL,
  enableParallax = true,
  enablePulseBeam = true,
  onNodeSelect,
  className,
}: AppIntegrationHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Motion preference detection
  useEffect(() => {
    if (typeof window !== "undefined") {
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      setPrefersReducedMotion(mediaQuery.matches);
      const listener = (e: MediaQueryListEvent) =>
        setPrefersReducedMotion(e.matches);
      mediaQuery.addEventListener("change", listener);
      return () => mediaQuery.removeEventListener("change", listener);
    }
  }, []);

  // Subtle 3D mouse parallax
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableParallax || prefersReducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === activeNodeId) || null,
    [nodes, activeNodeId]
  );

  const handleNodeClick = (node: IntegrationNode) => {
    setActiveNodeId(node.id === activeNodeId ? null : node.id);
    if (onNodeSelect) {
      onNodeSelect(node);
    }
  };

  const renderNodeIcon = (node: IntegrationNode) => {
    if (React.isValidElement(node.icon)) {
      return node.icon;
    }
    switch (node.icon) {
      case "stripe":
        return <StripeLogo className="w-14 h-auto text-white" />;
      case "zapier":
        return <ZapierLogo className="w-16 h-auto text-white" />;
      case "dropbox":
        return <DropboxLogo className="w-7 h-7 text-white" />;
      case "whatsapp":
        return <WhatsappLogo className="w-7 h-7 text-white" />;
      case "wise":
        return <WebflowWiseLogo className="w-7 h-auto text-white" />;
      default:
        return <Activity className="w-7 h-7 text-white" />;
    }
  };

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="App Integration Celestial Hero"
      className={cn(
        "relative w-full min-h-[720px] md:min-h-[860px] lg:min-h-[940px] overflow-hidden select-none bg-[#020512] text-white flex flex-col justify-between font-sans",
        className
      )}
    >
      {/* 1. Deep Space Cosmic Background with Radial Nebular Bloom */}
      <div
        className="absolute inset-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        {/* Deep space base gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_100%_90%_at_50%_0%,#091336_0%,#030718_55%,#01030b_100%)]" />

        {/* Luminous cyan-blue atmospheric bloom behind horizon */}
        <div className="absolute top-[35%] left-1/2 -translate-x-1/2 w-[min(900px,100vw)] h-[min(500px,60vh)] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.3)_0%,rgba(14,165,233,0.15)_40%,transparent_75%)] blur-3xl opacity-80" />

        {/* Pristine Crisp Starfield */}
        <div
          className="absolute inset-0 opacity-55 transition-transform duration-300 ease-out"
          style={{
            transform: enableParallax
              ? `translate3d(${mousePos.x * -16}px, ${mousePos.y * -16}px, 0)`
              : "none",
          }}
        >
          {/* Micro stars with realistic cosmos coordinates */}
          <span className="absolute top-[14%] left-[18%] w-1 h-1 rounded-full bg-white shadow-[0_0_5px_#fff] opacity-80" />
          <span className="absolute top-[22%] left-[42%] w-1.5 h-1.5 rounded-full bg-blue-200 shadow-[0_0_7px_#60a5fa] opacity-90 animate-twinkle" />
          <span className="absolute top-[16%] right-[22%] w-1 h-1 rounded-full bg-white opacity-60" />
          <span className="absolute top-[38%] left-[7%] w-1 h-1 rounded-full bg-purple-200 opacity-70" />
          <span className="absolute top-[42%] right-[11%] w-1.5 h-1.5 rounded-full bg-cyan-100 shadow-[0_0_6px_#fff] opacity-85 animate-twinkle" />
          <span className="absolute top-[60%] left-[25%] w-1 h-1 rounded-full bg-white opacity-50" />
          <span className="absolute top-[68%] right-[34%] w-1 h-1 rounded-full bg-cyan-200 opacity-60" />
          <span className="absolute top-[28%] left-[84%] w-1 h-1 rounded-full bg-indigo-200 opacity-55" />
          <span className="absolute top-[9%] left-[64%] w-1 h-1 rounded-full bg-white opacity-70" />
        </div>
      </div>

      {/* 2. Top Navigation Bar (Matches Reference Image Clean Layout) */}
      <header className="relative z-30 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 pt-7 sm:pt-9">
        <nav
          className="flex items-center justify-between"
          role="navigation"
          aria-label="Main Navigation"
        >
          {/* Brand Logo - clean infinity mark matching reference */}
          <a
            href={brandHref}
            target={brandHref.startsWith("http") ? "_blank" : undefined}
            rel={brandHref.startsWith("http") ? "noopener noreferrer" : undefined}
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-full"
            aria-label={brandName ? `${brandName} Home` : "Home"}
          >
            {brandLogo ? (
              brandLogo
            ) : (
              <InterlockingInfinityLogo className="w-11 h-6 sm:w-13 sm:h-7 drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]" />
            )}
            {brandName && (
              <span className="text-base font-semibold tracking-tight text-white/95">
                {brandName}
              </span>
            )}
          </a>

          {/* Desktop Navigation Links (Centered, clean typography) */}
          <div className="hidden md:flex items-center gap-10 text-sm font-normal">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className={cn(
                  "py-1 text-slate-300 hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm tracking-wide",
                  link.isActive && "text-white font-medium"
                )}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop Right CTA - Pill with deep blue glow */}
          <div className="hidden md:flex items-center">
            {navCta && (
              <a
                href={navCta.href || "#"}
                target={navCta.target || (navCta.href?.startsWith("http") ? "_blank" : undefined)}
                rel={navCta.rel || (navCta.href?.startsWith("http") ? "noopener noreferrer" : undefined)}
                onClick={navCta.onClick}
                className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium text-white rounded-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 hover:brightness-110 border border-blue-400/35 shadow-[0_0_24px_rgba(37,99,235,0.45)] transition-[background-color,box-shadow,filter] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                aria-label={navCta.ariaLabel || navCta.label}
              >
                {navCta.label}
              </a>
            )}
          </div>

          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-full text-slate-300 hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors duration-200"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </nav>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 p-4 rounded-2xl bg-[#081028]/95 backdrop-blur-2xl border border-white/10 shadow-2xl flex flex-col gap-3 animate-in fade-in duration-200">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 text-sm font-medium text-slate-200 hover:text-white hover:bg-white/5 rounded-lg transition-colors duration-150"
              >
                {link.label}
              </a>
            ))}
            {navCta && (
              <div className="pt-2 border-t border-white/10">
                <a
                  href={navCta.href || "#"}
                  target={navCta.target || (navCta.href?.startsWith("http") ? "_blank" : undefined)}
                  rel={navCta.rel || (navCta.href?.startsWith("http") ? "noopener noreferrer" : undefined)}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navCta.onClick?.();
                  }}
                  className="w-full flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white rounded-full bg-blue-600 hover:bg-blue-500 shadow-[0_0_18px_rgba(37,99,235,0.4)] transition-colors duration-150"
                >
                  {navCta.label}
                </a>
              </div>
            )}
          </div>
        )}
      </header>

      {/* 3. Central Hero Content (Title, Subtitle & Dual CTA Buttons) */}
      <main
        className="relative z-20 w-full max-w-4xl mx-auto px-4 sm:px-6 text-center my-auto pt-6 pb-14 sm:pb-20"
        style={{
          transform: enableParallax
            ? `translate3d(${mousePos.x * 10}px, ${mousePos.y * 10}px, 0)`
            : "none",
        }}
      >
        <div className="space-y-6 sm:space-y-7">
          {/* Announcement Badge */}
          {announcementBadge && (
            <div className="inline-flex items-center justify-center mb-1">
              <a
                href={announcementBadge.href}
                target={announcementBadge.target || (announcementBadge.href.startsWith("http") ? "_blank" : undefined)}
                rel={announcementBadge.rel || (announcementBadge.href.startsWith("http") ? "noopener noreferrer" : undefined)}
                className="group inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-medium text-slate-300 bg-blue-950/40 hover:bg-blue-900/40 border border-blue-500/25 hover:border-blue-400/40 backdrop-blur-md shadow-[0_0_15px_rgba(37,99,235,0.15)] transition-[background-color,border-color,color] duration-200"
              >
                {announcementBadge.badge && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/30 uppercase tracking-wider">
                    {announcementBadge.badge}
                  </span>
                )}
                <span className="group-hover:text-white transition-colors duration-200">
                  {announcementBadge.label}
                </span>
              </a>
            </div>
          )}

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[4.5rem] font-semibold text-white tracking-[-0.035em] leading-[1.08] sm:leading-[1.1]">
            <span>{title}</span>
            <br />
            <span className="text-white drop-shadow-[0_2px_18px_rgba(255,255,255,0.25)]">
              {titleHighlight}
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base md:text-lg text-slate-300/85 max-w-xl mx-auto leading-relaxed font-normal">
            {subtitle}
          </p>

          {/* Action / CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 pt-3">
            {primaryCta && (
              <a
                href={primaryCta.href || "#"}
                target={primaryCta.target || (primaryCta.href?.startsWith("http") ? "_blank" : undefined)}
                rel={primaryCta.rel || (primaryCta.href?.startsWith("http") ? "noopener noreferrer" : undefined)}
                onClick={primaryCta.onClick}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 sm:px-9 py-3.5 text-sm sm:text-base font-medium text-white rounded-full bg-gradient-to-b from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 hover:brightness-110 border border-blue-400/40 shadow-[0_0_32px_rgba(37,99,235,0.5)] transition-[background-color,box-shadow,filter] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                aria-label={primaryCta.ariaLabel || primaryCta.label}
              >
                {primaryCta.label}
              </a>
            )}

            {secondaryCta && (
              <a
                href={secondaryCta.href || "#"}
                target={secondaryCta.target || (secondaryCta.href?.startsWith("http") ? "_blank" : undefined)}
                rel={secondaryCta.rel || (secondaryCta.href?.startsWith("http") ? "noopener noreferrer" : undefined)}
                onClick={secondaryCta.onClick}
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 sm:px-9 py-3.5 text-sm sm:text-base font-medium text-white/90 hover:text-white rounded-full bg-slate-900/60 hover:bg-slate-800/80 border border-white/10 backdrop-blur-xl shadow-[0_4px_24px_rgba(0,0,0,0.35)] transition-[background-color,border-color] duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                aria-label={secondaryCta.ariaLabel || secondaryCta.label}
              >
                {secondaryCta.label}
              </a>
            )}
          </div>
        </div>
      </main>

      {/* 4. Giant Curved Celestial Planet Horizon Arc & Concentric Orbital Guides */}
      <div
        className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden"
        aria-hidden="true"
        style={{
          transform: enableParallax
            ? `translate3d(${mousePos.x * 14}px, ${mousePos.y * 14}px, 0)`
            : "none",
        }}
      >
        <svg
          viewBox="0 0 1600 1000"
          className="absolute inset-0 w-full h-full object-cover"
          fill="none"
        >
          <defs>
            {/* Planet sphere body deep cosmic gradient */}
            <radialGradient id="planetBody" cx="50%" cy="20%" r="80%">
              <stop offset="0%" stopColor="#081438" />
              <stop offset="35%" stopColor="#040920" />
              <stop offset="70%" stopColor="#020412" />
              <stop offset="100%" stopColor="#010208" />
            </radialGradient>

            {/* Glowing cyan atmospheric rim gradient following the curve */}
            <linearGradient id="horizonArcGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="15%" stopColor="rgba(37, 99, 235, 0.2)" />
              <stop offset="35%" stopColor="rgba(56, 189, 248, 0.85)" />
              <stop offset="50%" stopColor="#7dd3fc" />
              <stop offset="65%" stopColor="rgba(56, 189, 248, 0.85)" />
              <stop offset="85%" stopColor="rgba(37, 99, 235, 0.2)" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>

            {/* Wide atmospheric haze filter */}
            <filter id="hazeBlur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="16" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Colossal Celestial Planet Horizon Body (Apex at 610px, perfectly framing buttons) */}
          <ellipse
            cx="800"
            cy="1320"
            rx="980"
            ry="710"
            fill="url(#planetBody)"
          />

          {/* Wide Atmospheric Haze along the planet curvature */}
          <ellipse
            cx="800"
            cy="1320"
            rx="980"
            ry="710"
            stroke="url(#horizonArcGlow)"
            strokeWidth="20"
            opacity="0.35"
            filter="url(#hazeBlur)"
          />

          {/* Crisp Luminous Cyan Horizon Arc Rim Light */}
          <ellipse
            cx="800"
            cy="1320"
            rx="980"
            ry="710"
            stroke="url(#horizonArcGlow)"
            strokeWidth="3"
            opacity="0.95"
          />

          {/* Inner orbit guide arc (intersects Dropbox) */}
          <ellipse
            cx="800"
            cy="1320"
            rx="820"
            ry="590"
            stroke="rgba(56, 189, 248, 0.22)"
            strokeWidth="1.2"
          />
          {/* Middle orbit guide arc (intersects WhatsApp) */}
          <ellipse
            cx="800"
            cy="1320"
            rx="1020"
            ry="740"
            stroke="rgba(59, 130, 246, 0.26)"
            strokeWidth="1.2"
          />
          {/* Outer orbit guide arc (intersects Stripe & Zapier & Wise) */}
          <ellipse
            cx="800"
            cy="1320"
            rx="1240"
            ry="910"
            stroke="rgba(99, 102, 241, 0.2)"
            strokeWidth="1.2"
            strokeDasharray="6 8"
          />

          {/* Dynamic connecting energy pulse beam on active selection */}
          {enablePulseBeam && selectedNode && (
            <ellipse
              cx="800"
              cy="1320"
              rx="1020"
              ry="740"
              stroke="rgba(56, 189, 248, 0.75)"
              strokeWidth="2.5"
              strokeDasharray="28 180"
              className="animate-pulse"
            />
          )}
        </svg>
      </div>

      {/* 5. Floating 3D Glowing App Integration Spheres */}
      <div className="absolute inset-0 pointer-events-none z-20">
        {nodes.map((node) => {
          const isSelected = selectedNode?.id === node.id;
          const orbSize = node.size || 74;

          return (
            <div
              key={node.id}
              className="absolute pointer-events-auto transition-transform duration-300"
              style={{
                top: node.position.top,
                left: node.position.left,
                right: node.position.right,
                transform: enableParallax
                  ? `translate3d(${mousePos.x * 22}px, ${mousePos.y * 22}px, 0)`
                  : "none",
              }}
            >
              {/* 3D Glass Orb Button */}
              <button
                type="button"
                onClick={() => handleNodeClick(node)}
                aria-label={`Inspect ${node.name} integration`}
                aria-pressed={isSelected}
                className={cn(
                  "group relative flex items-center justify-center rounded-full transition-[box-shadow,background-color] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:ring-blue-400 active:scale-95",
                  isSelected && "ring-2 ring-white/70"
                )}
                style={{
                  width: `${orbSize}px`,
                  height: `${orbSize}px`,
                }}
              >
                {/* 1. Deep atmospheric outer glow bloom */}
                <div
                  className="absolute inset-0 rounded-full blur-2xl opacity-80 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{
                    backgroundColor: node.color,
                    boxShadow: `0 0 50px ${node.glowColor}`,
                  }}
                />

                {/* 2. 3D Glass Sphere Body with Specular Highlights */}
                <div
                  className="relative w-full h-full rounded-full flex items-center justify-center overflow-hidden backdrop-blur-md transition-[border-color,background-color] duration-300"
                  style={{
                    background: `radial-gradient(circle at 35% 25%, rgba(255, 255, 255, 0.28) 0%, ${node.color}dd 35%, rgba(6, 11, 28, 0.92) 80%, rgba(2, 5, 16, 0.98) 100%)`,
                    border: `1.5px solid ${isSelected ? "#ffffff" : node.borderColor}`,
                    boxShadow: `inset 0 3px 6px rgba(255,255,255,0.45), inset 0 -3px 8px rgba(0,0,0,0.6), 0 0 25px ${node.glowColor}`,
                  }}
                >
                  {/* Top-left specular sheen curvature */}
                  <div className="absolute top-1 left-2 right-2 h-1/3 rounded-full bg-gradient-to-b from-white/45 via-white/10 to-transparent pointer-events-none" />

                  {/* App Icon Mark */}
                  <div className="relative z-10 flex items-center justify-center drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
                    {renderNodeIcon(node)}
                  </div>
                </div>

                {/* Pulsing selection sonar ring */}
                {isSelected && (
                  <span
                    className="absolute -inset-2.5 rounded-full border border-white/60 animate-ping opacity-30 pointer-events-none"
                    aria-hidden="true"
                  />
                )}
              </button>

              {/* Interactive Telemetry HUD Popover on Selected/Active */}
              {isSelected && (
                <div
                  role="dialog"
                  aria-label={`${node.name} Details`}
                  className={cn(
                    "absolute z-40 w-64 p-3.5 rounded-2xl bg-[#060c20]/95 backdrop-blur-2xl border border-white/15 text-left shadow-[0_12px_40px_rgba(0,0,0,0.7)] animate-in fade-in duration-200",
                    node.position.right
                      ? "right-0 sm:right-full sm:mr-3 top-full sm:top-0 mt-2 sm:mt-0"
                      : "left-0 sm:left-full sm:ml-3 top-full sm:top-0 mt-2 sm:mt-0"
                  )}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full animate-pulse"
                        style={{ backgroundColor: node.color }}
                      />
                      <span className="text-sm font-semibold text-white">
                        {node.name}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      {node.telemetry.status}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                    {node.telemetry.description}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-[11px]">
                    <div>
                      <span className="text-slate-400 block font-mono">
                        LATENCY
                      </span>
                      <span className="text-white font-medium">
                        {node.telemetry.latency || "12ms"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-mono">
                        UPTIME
                      </span>
                      <span className="text-white font-medium">
                        {node.telemetry.uptime || "99.9%"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-col gap-2">
                    <a
                      href={telemetryCtaHref}
                      target={telemetryCtaHref.startsWith("http") ? "_blank" : undefined}
                      rel={telemetryCtaHref.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="w-full py-1.5 px-3 text-center text-xs font-medium text-blue-300 hover:text-white bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/30 rounded-lg transition-colors duration-150 flex items-center justify-center gap-1.5"
                    >
                      <span>Deploy via 21st.dev</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setActiveNodeId(null)}
                      className="w-full py-1 text-center text-xs font-medium text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors duration-150"
                    >
                      Close Telemetry
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 6. Baseline Cosmic Vignette */}
      <div
        className="relative z-10 w-full h-12 bg-gradient-to-t from-[#01030a] to-transparent pointer-events-none"
        aria-hidden="true"
      />
    </section>
  );
}
