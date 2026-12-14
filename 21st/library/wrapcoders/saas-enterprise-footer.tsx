"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion, AnimatePresence } from "framer-motion";
import {
  Check,
  ChevronDown,
  Globe,
  PersonStanding,
  ShieldCheck,
} from "lucide-react";

/**
 * Combines conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * Navigation link item inside a footer column or utility strip.
 */
export interface EnterpriseFooterLink {
  /** Visible link label. */
  label: string;
  /** Destination URL. */
  href: string;
}

/**
 * Column of navigation links in the main footer grid.
 */
export interface EnterpriseFooterColumn {
  /** Column heading text. */
  title: string;
  /** Ordered list of links under this heading. */
  links: EnterpriseFooterLink[];
}

/**
 * Mobile app store badge configuration.
 */
export interface EnterpriseStoreBadge {
  /** Store identifier used to select the icon glyph. */
  store: "google-play" | "app-store";
  /** Small uppercase or secondary line above the store name. */
  eyebrow: string;
  /** Store display name. */
  label: string;
  /** Destination store URL. */
  href: string;
}

/**
 * Compliance or security certification seal shown in the bottom bar.
 */
export interface EnterpriseTrustSeal {
  /** Short badge code displayed inside the seal (e.g. "ISO", "SOC2"). */
  code: string;
  /** Accessible full description of the certification. */
  label: string;
  /** Optional link to trust center or security report. */
  href?: string;
}

/**
 * Social profile link rendered as a circular icon button.
 */
export interface EnterpriseSocialLink {
  /** Social network identifier. */
  network: "x" | "linkedin" | "facebook" | "youtube" | "instagram";
  /** Accessible button label. */
  label: string;
  /** Destination profile URL. */
  href: string;
}

/**
 * Language option available in the footer locale selector.
 */
export interface EnterpriseLanguageOption {
  /** ISO locale or language code. */
  code: string;
  /** Human-readable language name. */
  label: string;
}

/**
 * Props for the SaasEnterpriseFooter component.
 */
export interface SaasEnterpriseFooterProps {
  /** Brand wordmark displayed next to the geometric mark. */
  brandName?: string;
  /** Optional subtitle or domain suffix beside the brand name. */
  brandSuffix?: string;
  /** Copyright notice rendered below the brand mark. */
  copyrightText?: string;
  /** Mobile app store download badges. */
  storeBadges?: EnterpriseStoreBadge[];
  /** Four structured navigation link columns. */
  columns?: EnterpriseFooterColumn[];
  /** Status and security links at the start of the bottom strip. */
  statusLinks?: EnterpriseFooterLink[];
  /** Compliance and certification seal badges. */
  trustSeals?: EnterpriseTrustSeal[];
  /** Legal and accessibility links in the bottom strip. */
  legalLinks?: EnterpriseFooterLink[];
  /** Available language options for the interactive selector. */
  languages?: EnterpriseLanguageOption[];
  /** Initially selected language code. */
  defaultLanguage?: string;
  /** Circular social media icon links on the bottom right. */
  socialLinks?: EnterpriseSocialLink[];
  /** Optional className applied to the outer footer element. */
  className?: string;
  /** Callback fired when a user selects a language. */
  onLanguageChange?: (language: EnterpriseLanguageOption) => void;
  /** Callback fired when a store badge is clicked. */
  onStoreClick?: (badge: EnterpriseStoreBadge) => void;
  /** Callback fired when any footer link is clicked. */
  onLinkClick?: (link: EnterpriseFooterLink) => void;
}

const DEFAULT_STORE_BADGES: EnterpriseStoreBadge[] = [
  {
    store: "google-play",
    eyebrow: "Get it on",
    label: "Google Play",
    href: "#google-play",
  },
  {
    store: "app-store",
    eyebrow: "Download on the",
    label: "App Store",
    href: "#app-store",
  },
];

const DEFAULT_COLUMNS: EnterpriseFooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Product overview", href: "#product-overview" },
      { label: "Pricing", href: "#pricing" },
      { label: "Enterprise", href: "#enterprise" },
      { label: "Small-medium business", href: "#smb" },
      { label: "Templates", href: "#templates" },
      { label: "Apps marketplace", href: "#marketplace" },
      { label: "Integrations", href: "#integrations" },
      { label: "Developers", href: "#developers" },
      { label: "Education", href: "#education" },
      { label: "Work OS", href: "#work-os" },
      { label: "Nonprofits", href: "#nonprofits" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "#about" },
      { label: "Contact us", href: "#contact" },
      { label: "Careers", href: "#careers" },
      { label: "Find a partner", href: "#find-partner" },
      { label: "Become a partner", href: "#become-partner" },
      { label: "Affiliates", href: "#affiliates" },
      { label: "In the news", href: "#news" },
      { label: "Investor relations", href: "#investors" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "Marketing", href: "#marketing" },
      { label: "Sales and CRM", href: "#sales-crm" },
      { label: "IT", href: "#it" },
      { label: "Software development", href: "#software-development" },
      { label: "HR", href: "#hr" },
      { label: "Operations", href: "#operations" },
      { label: "Project management", href: "#project-management" },
      { label: "Inventory tracking", href: "#inventory-tracking" },
      { label: "Remote work", href: "#remote-work" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Support", href: "#support" },
      { label: "Daily webinars", href: "#webinars" },
      { label: "Community", href: "#community" },
      { label: "Customer stories", href: "#customer-stories" },
      { label: "Reviews", href: "#reviews" },
      { label: "Video tutorials", href: "#video-tutorials" },
      { label: "Marketplace partners", href: "#marketplace-partners" },
      { label: "Blog", href: "#blog" },
      { label: "Podcast", href: "#podcast" },
    ],
  },
];

const DEFAULT_STATUS_LINKS: EnterpriseFooterLink[] = [
  { label: "Status", href: "#status" },
  { label: "Security", href: "#security" },
];

const DEFAULT_TRUST_SEALS: EnterpriseTrustSeal[] = [
  { code: "ISO", label: "ISO 27001 certified", href: "#iso-27001" },
  { code: "GDPR", label: "GDPR compliant", href: "#gdpr" },
  { code: "SOC2", label: "SOC 2 Type II audited", href: "#soc2" },
  { code: "HIPAA", label: "HIPAA ready", href: "#hipaa" },
];

const DEFAULT_LEGAL_LINKS: EnterpriseFooterLink[] = [
  { label: "Terms and privacy", href: "#terms" },
  { label: "Privacy policy", href: "#privacy" },
  { label: "Accessibility statement", href: "#accessibility" },
];

const DEFAULT_LANGUAGES: EnterpriseLanguageOption[] = [
  { code: "en", label: "English" },
  { code: "es", label: "Espanol" },
  { code: "fr", label: "Francais" },
  { code: "de", label: "Deutsch" },
  { code: "ja", label: "Japanese" },
];

const DEFAULT_SOCIAL_LINKS: EnterpriseSocialLink[] = [
  { network: "x", label: "PulseWork on X", href: "#social-x" },
  { network: "linkedin", label: "PulseWork on LinkedIn", href: "#social-linkedin" },
  { network: "facebook", label: "PulseWork on Facebook", href: "#social-facebook" },
  { network: "youtube", label: "PulseWork on YouTube", href: "#social-youtube" },
  { network: "instagram", label: "PulseWork on Instagram", href: "#social-instagram" },
];

function BrandMark() {
  return (
    <svg
      width="24"
      height="20"
      viewBox="0 0 24 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-primary"
    >
      <rect
        x="1"
        y="4"
        width="5"
        height="14"
        rx="2.5"
        transform="rotate(-24 1 4)"
        fill="currentColor"
        opacity="0.55"
      />
      <rect
        x="8.5"
        y="4"
        width="5"
        height="14"
        rx="2.5"
        transform="rotate(-24 8.5 4)"
        fill="currentColor"
        opacity="0.85"
      />
      <circle cx="19.5" cy="14.5" r="2.75" fill="currentColor" />
    </svg>
  );
}

function StoreGlyph({ store }: { store: EnterpriseStoreBadge["store"] }) {
  if (store === "google-play") {
    return (
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-5 w-5 shrink-0"
      >
        <path
          d="M4.5 3.2C4.2 3.5 4 4 4 4.6v14.8c0 .6.2 1.1.5 1.4l.1.1 8.3-8.3v-.2L4.6 3.1l-.1.1z"
          fill="currentColor"
          opacity="0.85"
        />
        <path
          d="M15.7 15.3l-2.8-2.8v-.2l2.8-2.8.1.1 3.3 1.9c.9.5.9 1.4 0 1.9l-3.3 1.9-.1 0z"
          fill="currentColor"
        />
        <path
          d="M15.8 15.2L12.9 12.3 4.5 20.7c.3.3.9.4 1.5 0l9.8-5.5z"
          fill="currentColor"
          opacity="0.7"
        />
        <path
          d="M15.8 8.8L6 3.3c-.6-.4-1.2-.3-1.5 0l8.4 8.4 2.9-2.9z"
          fill="currentColor"
          opacity="0.95"
        />
      </svg>
    );
  }

  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
    >
      <path d="M16.7 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3.1-1.7-1.3-.1-2.6.8-3.2.8-.7 0-1.7-.8-2.8-.7-1.4 0-2.8.8-3.5 2.1-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1 2.6-2.1.8-1.2 1.2-2.4 1.2-2.5 0-.1-2.4-.9-2.4-3.4zM14.5 6.2c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.6.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2z" />
    </svg>
  );
}

function SocialGlyph({ network }: { network: EnterpriseSocialLink["network"] }) {
  switch (network) {
    case "x":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
          <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
        </svg>
      );
    case "facebook":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.4V21h3.1z" />
        </svg>
      );
    case "youtube":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
        </svg>
      );
    case "instagram":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
  }
}

/**
 * Multi-column SaaS enterprise footer with brand lockup, app store badges,
 * structured navigation columns, compliance seals, interactive language selector,
 * and circular social icon buttons.
 */
export function SaasEnterpriseFooter({
  brandName = "PulseWork",
  brandSuffix = ".io",
  copyrightText = "All rights reserved \u00A9 2026 PulseWork",
  storeBadges = DEFAULT_STORE_BADGES,
  columns = DEFAULT_COLUMNS,
  statusLinks = DEFAULT_STATUS_LINKS,
  trustSeals = DEFAULT_TRUST_SEALS,
  legalLinks = DEFAULT_LEGAL_LINKS,
  languages = DEFAULT_LANGUAGES,
  defaultLanguage = "en",
  socialLinks = DEFAULT_SOCIAL_LINKS,
  className,
  onLanguageChange,
  onStoreClick,
  onLinkClick,
}: SaasEnterpriseFooterProps) {
  const [selectedCode, setSelectedCode] = React.useState(defaultLanguage);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [focusedIndex, setFocusedIndex] = React.useState(0);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const optionRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const listboxId = React.useId();

  React.useEffect(() => {
    setSelectedCode(defaultLanguage);
  }, [defaultLanguage]);

  const selectedLanguage =
    languages.find((lang) => lang.code === selectedCode) ?? languages[0];

  React.useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  React.useEffect(() => {
    if (menuOpen) {
      optionRefs.current[focusedIndex]?.focus();
    }
  }, [menuOpen, focusedIndex]);

  const openMenu = () => {
    const activeIndex = Math.max(
      0,
      languages.findIndex((lang) => lang.code === selectedLanguage?.code)
    );
    setFocusedIndex(activeIndex);
    setMenuOpen(true);
  };

  const selectLanguage = (lang: EnterpriseLanguageOption) => {
    setSelectedCode(lang.code);
    setMenuOpen(false);
    onLanguageChange?.(lang);
    triggerRef.current?.focus();
  };

  const handleListboxKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>
  ) => {
    if (languages.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % languages.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setFocusedIndex(
        (prev) => (prev - 1 + languages.length) % languages.length
      );
    } else if (event.key === "Home") {
      event.preventDefault();
      setFocusedIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setFocusedIndex(languages.length - 1);
    } else if (event.key === "Tab") {
      setMenuOpen(false);
    }
  };

  const handleTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openMenu();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <footer
        className={cn(
          "w-full border-t border-border bg-card font-sans text-card-foreground",
          className
        )}
      >
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="flex flex-col items-start gap-4 lg:col-span-4">
              <a
                href="#top"
                onClick={(event) => {
                  if (onLinkClick) {
                    event.preventDefault();
                    onLinkClick({ label: brandName, href: "#top" });
                  }
                }}
                className={cn(
                  "inline-flex items-center gap-2.5 rounded-md py-1",
                  FOCUS_RING
                )}
              >
                <BrandMark />
                <span className="text-xl font-medium leading-normal tracking-tight text-foreground">
                  {brandName}
                  {brandSuffix && (
                    <span className="font-normal text-muted-foreground">
                      {brandSuffix}
                    </span>
                  )}
                </span>
              </a>

              <p className="text-xs font-normal leading-normal text-muted-foreground">
                {copyrightText}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {storeBadges.map((badge) => (
                  <a
                    key={badge.store}
                    href={badge.href}
                    onClick={(event) => {
                      if (onStoreClick) {
                        event.preventDefault();
                        onStoreClick(badge);
                      }
                    }}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2.5 rounded-lg border border-border bg-foreground px-3.5 py-2 text-background transition-opacity hover:opacity-90",
                      FOCUS_RING
                    )}
                  >
                    <StoreGlyph store={badge.store} />
                    <span className="flex flex-col items-start text-left leading-normal">
                      <span className="text-xs font-normal leading-normal opacity-80">
                        {badge.eyebrow}
                      </span>
                      <span className="text-sm font-semibold leading-normal tracking-tight">
                        {badge.label}
                      </span>
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <nav
              aria-label="Footer navigation"
              className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8"
            >
              {columns.map((column) => (
                <div key={column.title}>
                  <h2 className="mb-4 text-sm font-semibold leading-normal tracking-tight text-foreground">
                    {column.title}
                  </h2>
                  <ul className="space-y-1 sm:space-y-2.5">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          onClick={(event) => {
                            if (onLinkClick) {
                              event.preventDefault();
                              onLinkClick(link);
                            }
                          }}
                          className={cn(
                            "inline-flex min-h-11 items-center rounded-sm text-sm font-normal leading-normal text-muted-foreground transition-colors hover:text-foreground sm:min-h-0",
                            FOCUS_RING
                          )}
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="mt-12 flex flex-col gap-6 border-t border-border pt-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <div className="flex flex-wrap items-center gap-4">
                {statusLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={(event) => {
                      if (onLinkClick) {
                        event.preventDefault();
                        onLinkClick(link);
                      }
                    }}
                    className={cn(
                      "inline-flex min-h-11 items-center rounded-sm text-xs font-normal leading-normal text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground",
                      FOCUS_RING
                    )}
                  >
                    {link.label}
                  </a>
                ))}
              </div>

              <div
                className="flex flex-wrap items-center gap-2"
                aria-label="Security and compliance certifications"
              >
                {trustSeals.map((seal) => {
                  const content = (
                    <>
                      <ShieldCheck
                        className="h-4 w-4 shrink-0 text-primary"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-semibold leading-normal tracking-tight text-foreground">
                        {seal.code}
                      </span>
                    </>
                  );

                  if (seal.href) {
                    return (
                      <a
                        key={seal.code}
                        href={seal.href}
                        aria-label={seal.label}
                        title={seal.label}
                        onClick={(event) => {
                          if (onLinkClick) {
                            event.preventDefault();
                            onLinkClick({ label: seal.label, href: seal.href! });
                          }
                        }}
                        className={cn(
                          "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3 transition-colors hover:bg-muted",
                          FOCUS_RING
                        )}
                      >
                        {content}
                      </a>
                    );
                  }

                  return (
                    <span
                      key={seal.code}
                      title={seal.label}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-muted/60 px-3"
                    >
                      {content}
                    </span>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                {legalLinks.map((link, index) => {
                  const isAccessibility =
                    index === legalLinks.length - 1 ||
                    link.label.toLowerCase().includes("accessibility");

                  return (
                    <a
                      key={link.label}
                      href={link.href}
                      onClick={(event) => {
                        if (onLinkClick) {
                          event.preventDefault();
                          onLinkClick(link);
                        }
                      }}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-1.5 rounded-sm text-xs font-normal leading-normal text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground",
                        FOCUS_RING
                      )}
                    >
                      {isAccessibility && (
                        <PersonStanding
                          className="h-4 w-4 shrink-0 text-foreground"
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      )}
                      <span>{link.label}</span>
                    </a>
                  );
                })}
              </div>

              {languages.length > 0 && selectedLanguage && (
                <div ref={containerRef} className="relative">
                  <button
                    ref={triggerRef}
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={menuOpen}
                    aria-controls={listboxId}
                    onClick={() => (menuOpen ? setMenuOpen(false) : openMenu())}
                    onKeyDown={handleTriggerKeyDown}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 rounded-lg border border-input bg-background px-3 py-2 text-xs font-medium leading-normal text-foreground transition-colors hover:bg-accent",
                      FOCUS_RING
                    )}
                  >
                    <Globe
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>{selectedLanguage.label}</span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150",
                        menuOpen && "rotate-180"
                      )}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence>
                    {menuOpen && (
                      <motion.div
                        id={listboxId}
                        role="listbox"
                        aria-label="Select language"
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.14 }}
                        onKeyDown={handleListboxKeyDown}
                        className="absolute bottom-full left-0 z-30 mb-2 min-w-40 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md"
                      >
                        {languages.map((lang, idx) => {
                          const isSelected = lang.code === selectedLanguage.code;
                          return (
                            <button
                              key={lang.code}
                              ref={(el) => {
                                optionRefs.current[idx] = el;
                              }}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onClick={() => selectLanguage(lang)}
                              className={cn(
                                "flex min-h-11 w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-xs leading-normal transition-colors hover:bg-accent hover:text-accent-foreground",
                                isSelected && "font-semibold text-foreground",
                                FOCUS_RING
                              )}
                            >
                              <span>{lang.label}</span>
                              {isSelected && (
                                <Check
                                  className="h-4 w-4 shrink-0 text-primary"
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {socialLinks.map((item) => (
                <a
                  key={item.network}
                  href={item.href}
                  aria-label={item.label}
                  onClick={(event) => {
                    if (onLinkClick) {
                      event.preventDefault();
                      onLinkClick({ label: item.label, href: item.href });
                    }
                  }}
                  className={cn(
                    "inline-flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-muted text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground",
                    FOCUS_RING
                  )}
                >
                  <SocialGlyph network={item.network} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </MotionConfig>
  );
}

export default SaasEnterpriseFooter;
