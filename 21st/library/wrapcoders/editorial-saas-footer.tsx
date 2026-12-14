"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check, ChevronDown } from "lucide-react";

/**
 * Combines conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * Navigation link inside an editorial footer column or legal line.
 */
export interface EditorialFooterLink {
  /** Visible link label. */
  label: string;
  /** Destination URL. */
  href: string;
}

/**
 * Navigation column displayed in the five-column grid.
 */
export interface EditorialFooterColumn {
  /** Column heading text. */
  title: string;
  /** Ordered list of links under this heading. */
  links: EditorialFooterLink[];
}

/**
 * Featured editorial publication callout block on the right side of the footer.
 */
export interface EditorialPublicationItem {
  /** Unique identifier selecting the geometric publication mark. */
  id: string;
  /** Primary publication or brand title. */
  title: string;
  /** Optional lighter subtitle beside the title (e.g. "presents"). */
  subtitle?: string;
  /** Short editorial description below the heading. */
  description: string;
  /** Call-to-action label rendered with a trailing arrow. */
  ctaLabel: string;
  /** Destination URL for the publication callout. */
  href: string;
  /** Visual mark style variant. */
  markVariant: "studio" | "journal";
}

/**
 * Mobile app store badge configuration.
 */
export interface EditorialStoreBadge {
  /** Store identifier used to render the glyph. */
  store: "app-store" | "google-play";
  /** Small secondary line above the store name. */
  eyebrow: string;
  /** Store display name. */
  label: string;
  /** Destination store URL. */
  href: string;
}

/**
 * Social profile link in the bottom utility row.
 */
export interface EditorialSocialLink {
  /** Social network identifier. */
  network:
    | "facebook"
    | "x"
    | "instagram"
    | "linkedin"
    | "youtube"
    | "pinterest";
  /** Accessible label for screen readers. */
  label: string;
  /** Destination profile URL. */
  href: string;
}

/**
 * Language option available in the footer dropdown.
 */
export interface EditorialLanguageOption {
  /** ISO language code. */
  code: string;
  /** Display name of the language. */
  label: string;
}

/**
 * Props for the EditorialSaasFooter component.
 */
export interface EditorialSaasFooterProps {
  /** Brand name referenced in the legal notice. */
  brandName?: string;
  /** Five navigation columns on the left. */
  columns?: EditorialFooterColumn[];
  /** Two featured publication callout blocks on the right. */
  publications?: EditorialPublicationItem[];
  /** Mobile app store download badges. */
  storeBadges?: EditorialStoreBadge[];
  /** Social profile links beside the store badges. */
  socialLinks?: EditorialSocialLink[];
  /** Language options shown in the interactive dropdown. */
  languages?: EditorialLanguageOption[];
  /** Initially selected language code. */
  defaultLanguage?: string;
  /** Copyright and legal notice paragraph. */
  legalNotice?: string;
  /** Inline legal action links appended after the legal notice. */
  legalLinks?: EditorialFooterLink[];
  /** Optional className applied to the outer footer element. */
  className?: string;
  /** Callback fired when the selected language changes. */
  onLanguageChange?: (language: EditorialLanguageOption) => void;
  /** Callback fired when an app store badge is clicked. */
  onStoreClick?: (badge: EditorialStoreBadge) => void;
  /** Callback fired when a publication callout CTA is clicked. */
  onPublicationClick?: (publication: EditorialPublicationItem) => void;
  /** Callback fired when a navigation or legal link is clicked. */
  onLinkClick?: (link: EditorialFooterLink) => void;
}

const DEFAULT_COLUMNS: EditorialFooterColumn[] = [
  {
    title: "Products",
    links: [
      { label: "Why Mailcraft?", href: "#why-mailcraft" },
      { label: "Product Updates", href: "#product-updates" },
      { label: "Email Marketing", href: "#email-marketing" },
      { label: "Websites", href: "#websites" },
      { label: "Transactional Email", href: "#transactional-email" },
      { label: "How We Compare", href: "#compare" },
      { label: "GDPR Compliance", href: "#gdpr" },
      { label: "Security", href: "#security" },
      { label: "Status", href: "#status" },
      { label: "Mobile App", href: "#mobile-app" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Guides & Tutorials", href: "#guides" },
      { label: "Marketing Tips", href: "#marketing-tips" },
      { label: "Free Marketing Tools", href: "#free-tools" },
      { label: "Marketing Glossary", href: "#glossary" },
      { label: "Browse by Topic", href: "#topics" },
      { label: "Integrations Directory", href: "#integrations" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Agencies & Freelancers", href: "#agencies" },
      { label: "Developers", href: "#developers" },
      { label: "Events", href: "#events" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Our Story", href: "#our-story" },
      { label: "Newsroom", href: "#newsroom" },
      { label: "Annual Report", href: "#annual-report" },
      { label: "Careers", href: "#careers" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Contact Us", href: "#contact" },
      { label: "Hire an Expert", href: "#hire-expert" },
    ],
  },
];

const DEFAULT_PUBLICATIONS: EditorialPublicationItem[] = [
  {
    id: "presents",
    title: "Mailcraft",
    subtitle: "presents",
    description:
      "Films, podcasts, and original series that celebrate independent builders and growing teams.",
    ctaLabel: "Check it out",
    href: "#presents",
    markVariant: "studio",
  },
  {
    id: "courier",
    title: "Courier",
    description:
      "Expert insights, industry trends, and practical stories that help you live and work on your own terms.",
    ctaLabel: "Learn more",
    href: "#courier",
    markVariant: "journal",
  },
];

const DEFAULT_STORE_BADGES: EditorialStoreBadge[] = [
  {
    store: "app-store",
    eyebrow: "Download on the",
    label: "App Store",
    href: "#app-store",
  },
  {
    store: "google-play",
    eyebrow: "Get it on",
    label: "Google Play",
    href: "#google-play",
  },
];

const DEFAULT_SOCIAL_LINKS: EditorialSocialLink[] = [
  { network: "facebook", label: "Mailcraft on Facebook", href: "#facebook" },
  { network: "x", label: "Mailcraft on X", href: "#x" },
  { network: "instagram", label: "Mailcraft on Instagram", href: "#instagram" },
  { network: "linkedin", label: "Mailcraft on LinkedIn", href: "#linkedin" },
  { network: "youtube", label: "Mailcraft on YouTube", href: "#youtube" },
  { network: "pinterest", label: "Mailcraft on Pinterest", href: "#pinterest" },
];

const DEFAULT_LANGUAGES: EditorialLanguageOption[] = [
  { code: "en", label: "English" },
  { code: "es", label: "Espanol" },
  { code: "fr", label: "Francais" },
  { code: "de", label: "Deutsch" },
  { code: "pt", label: "Portugues" },
];

const DEFAULT_LEGAL_LINKS: EditorialFooterLink[] = [
  { label: "Privacy & Terms", href: "#privacy-terms" },
  { label: "Cookie Preferences", href: "#cookie-preferences" },
];

function PublicationMark({
  variant,
}: {
  variant: EditorialPublicationItem["markVariant"];
}) {
  if (variant === "studio") {
    return (
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className="h-6 w-6 shrink-0 text-foreground"
      >
        <circle cx="14" cy="14" r="12" stroke="currentColor" strokeWidth="2" />
        <path
          d="M11 9.5L19 14L11 18.5V9.5Z"
          fill="currentColor"
        />
      </svg>
    );
  }

  return (
    <svg
      width="32"
      height="24"
      viewBox="0 0 36 24"
      fill="none"
      aria-hidden="true"
      className="h-6 w-8 shrink-0 text-foreground"
    >
      <circle cx="10" cy="12" r="8" stroke="currentColor" strokeWidth="2" />
      <path d="M10 4A8 8 0 0 1 18 12H10V4Z" fill="currentColor" />
      <path d="M22 4L19 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="29" cy="12" r="5" fill="currentColor" />
    </svg>
  );
}

function StoreGlyph({ store }: { store: EditorialStoreBadge["store"] }) {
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

function SocialGlyph({ network }: { network: EditorialSocialLink["network"] }) {
  switch (network) {
    case "facebook":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.4V21h3.1z" />
        </svg>
      );
    case "x":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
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
    case "linkedin":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
          <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
        </svg>
      );
    case "youtube":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
        </svg>
      );
    case "pinterest":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
          <path d="M12 2a10 10 0 0 0-3.6 19.3c0-.8 0-1.8.2-2.7l1.3-5.4s-.3-.7-.3-1.7c0-1.6.9-2.8 2.1-2.8 1 0 1.4.7 1.4 1.6 0 1-.6 2.5-1 3.9-.3 1.2.6 2.1 1.7 2.1 2.1 0 3.5-2.7 3.5-5.8 0-2.4-1.6-4.2-4.5-4.2-3.3 0-5.4 2.5-5.4 5.2 0 1 .3 1.6.8 2.1.2.2.2.3.1.6l-.3 1c-.1.3-.4.4-.7.3-1.9-.8-2.8-2.9-2.8-5.3 0-3.9 3.3-8.6 9.8-8.6 5.3 0 8.7 3.8 8.7 7.9 0 5.4-3 9.5-7.4 9.5-1.5 0-2.9-.8-3.4-1.7l-.9 3.6c-.3 1.1-1 2.2-1.5 3A10 10 0 1 0 12 2z" />
        </svg>
      );
  }
}

/**
 * Editorial SaaS footer featuring five navigation columns, two featured
 * publication callouts, mobile app store badges, social icon links, an
 * interactive language selector, and legal attribution.
 */
export function EditorialSaasFooter({
  brandName = "Mailcraft",
  columns = DEFAULT_COLUMNS,
  publications = DEFAULT_PUBLICATIONS,
  storeBadges = DEFAULT_STORE_BADGES,
  socialLinks = DEFAULT_SOCIAL_LINKS,
  languages = DEFAULT_LANGUAGES,
  defaultLanguage = "en",
  legalNotice,
  legalLinks = DEFAULT_LEGAL_LINKS,
  className,
  onLanguageChange,
  onStoreClick,
  onPublicationClick,
  onLinkClick,
}: EditorialSaasFooterProps) {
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

  const resolvedLegalNotice =
    legalNotice ??
    `\u00A9 2001-2026 All Rights Reserved. ${brandName} is a registered brand mark. App Store is a service mark of Apple Inc. Google Play is a trademark of Google LLC.`;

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

  const selectLanguage = (lang: EditorialLanguageOption) => {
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
          "w-full border-t border-border bg-muted/40 font-sans text-foreground",
          className
        )}
      >
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
            <nav
              aria-label="Footer navigation"
              className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:grid-cols-5 lg:col-span-8"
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

            <div className="flex flex-col gap-8 lg:col-span-4 lg:pl-4">
              {publications.map((pub) => (
                <article key={pub.id} className="flex flex-col items-start">
                  <div className="flex items-center gap-2.5">
                    <PublicationMark variant={pub.markVariant} />
                    <div className="flex items-baseline gap-1.5">
                      <h3 className="text-xl font-medium leading-normal tracking-tight text-foreground">
                        {pub.title}
                      </h3>
                      {pub.subtitle && (
                        <span className="text-sm font-normal leading-normal text-muted-foreground">
                          {pub.subtitle}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-3 max-w-xs text-sm font-normal leading-normal text-muted-foreground">
                    {pub.description}
                  </p>

                  <a
                    href={pub.href}
                    onClick={(event) => {
                      if (onPublicationClick) {
                        event.preventDefault();
                        onPublicationClick(pub);
                      }
                    }}
                    className={cn(
                      "group mt-3 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold leading-normal text-foreground transition-colors hover:text-primary sm:min-h-0",
                      FOCUS_RING
                    )}
                  >
                    <span>{pub.ctaLabel}</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </a>
                </article>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t border-border pt-10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex flex-col gap-6 sm:flex-row sm:flex-wrap sm:items-center lg:pt-1">
                <div className="flex flex-wrap items-center gap-3">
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

                <div className="flex flex-wrap items-center gap-1.5">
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
                        "inline-flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                        FOCUS_RING
                      )}
                    >
                      <SocialGlyph network={item.network} />
                    </a>
                  ))}
                </div>
              </div>

              <div className="flex flex-col items-start gap-4 lg:max-w-sm">
                {languages.length > 0 && selectedLanguage && (
                  <div ref={containerRef} className="relative">
                    <button
                      ref={triggerRef}
                      type="button"
                      aria-haspopup="listbox"
                      aria-expanded={menuOpen}
                      aria-controls={listboxId}
                      onClick={() =>
                        menuOpen ? setMenuOpen(false) : openMenu()
                      }
                      onKeyDown={handleTriggerKeyDown}
                      className={cn(
                        "inline-flex min-h-11 w-44 items-center justify-between gap-3 rounded-lg border border-input bg-background px-3.5 py-2 text-sm font-medium leading-normal text-foreground transition-colors hover:bg-accent",
                        FOCUS_RING
                      )}
                    >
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
                          className="absolute bottom-full left-0 z-30 mb-2 w-44 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md"
                        >
                          {languages.map((lang, idx) => {
                            const isSelected =
                              lang.code === selectedLanguage.code;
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
                                  "flex min-h-11 w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm leading-normal transition-colors hover:bg-accent hover:text-accent-foreground",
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

                <p className="text-xs font-normal leading-normal text-muted-foreground">
                  {resolvedLegalNotice}{" "}
                  {legalLinks.map((link, index) => (
                    <React.Fragment key={link.label}>
                      {index > 0 && (
                        <span className="mx-1.5 text-border" aria-hidden="true">
                          |
                        </span>
                      )}
                      <a
                        href={link.href}
                        onClick={(event) => {
                          if (onLinkClick) {
                            event.preventDefault();
                            onLinkClick(link);
                          }
                        }}
                        className={cn(
                          "rounded-sm font-semibold text-foreground underline-offset-4 hover:underline",
                          FOCUS_RING
                        )}
                      >
                        {link.label}
                      </a>
                    </React.Fragment>
                  ))}
                </p>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </MotionConfig>
  );
}

export default EditorialSaasFooter;
