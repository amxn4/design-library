"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig } from "framer-motion";
import {
  Bookmark,
  Grid3x3,
  Newspaper,
  UtensilsCrossed,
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
 * Navigation link inside a topic column, secondary list, or legal bar.
 */
export interface NewsroomFooterLink {
  /** Visible link label. */
  label: string;
  /** Destination URL. */
  href: string;
}

/**
 * Topic sitemap column rendered in the five-column directory.
 */
export interface NewsroomTopicColumn {
  /** Section heading displayed in uppercase tracking style. */
  title: string;
  /** Ordered list of topic links. */
  links: NewsroomFooterLink[];
}

/**
 * Highlighted subscription action with a leading icon in the Subscribe column.
 */
export interface NewsroomSubscriptionLink {
  /** Icon key identifying which Lucide icon to render. */
  icon: "newspaper" | "digital" | "crossword" | "cooking";
  /** Bold link label. */
  label: string;
  /** Destination URL. */
  href: string;
}

/**
 * Props for the EditorialNewsroomFooter component.
 */
export interface EditorialNewsroomFooterProps {
  /** Publication masthead title rendered at the top of the footer. */
  brandName?: string;
  /** Five topic sitemap columns (`News`, `Opinion`, `Arts`, `Living`, `More`). */
  topicColumns?: NewsroomTopicColumn[];
  /** Heading for the right-hand subscription column. */
  subscribeTitle?: string;
  /** Bold icon-prefixed subscription links. */
  subscriptionLinks?: NewsroomSubscriptionLink[];
  /** Secondary membership and newsletter links below the primary offers. */
  membershipLinks?: NewsroomFooterLink[];
  /** App and edition links below the hairline divider. */
  editionLinks?: NewsroomFooterLink[];
  /** Currently active edition label (highlights the active edition option). */
  defaultEdition?: string;
  /** Copyright notice at the start of the bottom legal bar. */
  copyrightText?: string;
  /** Compact legal and utility links in the bottom bar. */
  legalLinks?: NewsroomFooterLink[];
  /** Optional className applied to the outer footer element. */
  className?: string;
  /** Callback fired when an edition or app link is clicked. */
  onEditionSelect?: (link: NewsroomFooterLink) => void;
  /** Callback fired when any navigation, subscription, or legal link is clicked. */
  onLinkClick?: (link: NewsroomFooterLink) => void;
}

const DEFAULT_TOPIC_COLUMNS: NewsroomTopicColumn[] = [
  {
    title: "News",
    links: [
      { label: "Home Page", href: "#home" },
      { label: "World", href: "#world" },
      { label: "National", href: "#national" },
      { label: "Politics", href: "#politics" },
      { label: "Metro", href: "#metro" },
      { label: "Business", href: "#business" },
      { label: "Tech", href: "#tech" },
      { label: "Science", href: "#science" },
      { label: "Sports", href: "#sports" },
      { label: "Obituaries", href: "#obituaries" },
      { label: "Today's Edition", href: "#todays-edition" },
      { label: "Corrections", href: "#corrections" },
    ],
  },
  {
    title: "Opinion",
    links: [
      { label: "Today's Opinion", href: "#todays-opinion" },
      { label: "Columnists", href: "#columnists" },
      { label: "Editorials", href: "#editorials" },
      { label: "Guest Essays", href: "#guest-essays" },
      { label: "Letters", href: "#letters" },
      { label: "Sunday Review", href: "#sunday-review" },
      { label: "Video: Opinion", href: "#video-opinion" },
    ],
  },
  {
    title: "Arts",
    links: [
      { label: "Today's Arts", href: "#todays-arts" },
      { label: "Art & Design", href: "#art-design" },
      { label: "Books", href: "#books" },
      { label: "Dance", href: "#dance" },
      { label: "Movies", href: "#movies" },
      { label: "Music", href: "#music" },
      { label: "Pop Culture", href: "#pop-culture" },
      { label: "Television", href: "#television" },
      { label: "Theater", href: "#theater" },
      { label: "Video: Arts", href: "#video-arts" },
    ],
  },
  {
    title: "Living",
    links: [
      { label: "Automobiles", href: "#automobiles" },
      { label: "Crossword", href: "#crossword" },
      { label: "Education", href: "#education" },
      { label: "Food", href: "#food" },
      { label: "Health", href: "#health" },
      { label: "Jobs", href: "#jobs" },
      { label: "Magazine", href: "#magazine" },
      { label: "Family", href: "#family" },
      { label: "Real Estate", href: "#real-estate" },
      { label: "Style", href: "#style" },
      { label: "Weekend", href: "#weekend" },
      { label: "Travel", href: "#travel" },
    ],
  },
  {
    title: "More",
    links: [
      { label: "Reader Center", href: "#reader-center" },
      { label: "Product Reviews", href: "#product-reviews" },
      { label: "Live Events", href: "#live-events" },
      { label: "Learning Network", href: "#learning-network" },
      { label: "Tools & Services", href: "#tools-services" },
      { label: "City Guide", href: "#city-guide" },
      { label: "Multimedia", href: "#multimedia" },
      { label: "Photography", href: "#photography" },
      { label: "Video", href: "#video" },
      { label: "Newsletters", href: "#newsletters" },
      { label: "Dispatch Store", href: "#store" },
      { label: "Manage My Account", href: "#account" },
    ],
  },
];

const DEFAULT_SUBSCRIPTION_LINKS: NewsroomSubscriptionLink[] = [
  { icon: "newspaper", label: "Home Delivery", href: "#home-delivery" },
  { icon: "digital", label: "Digital Subscriptions", href: "#digital-subscriptions" },
  { icon: "crossword", label: "Crossword", href: "#subscribe-crossword" },
  { icon: "cooking", label: "Cooking", href: "#subscribe-cooking" },
];

const DEFAULT_MEMBERSHIP_LINKS: NewsroomFooterLink[] = [
  { label: "Email Newsletters", href: "#email-newsletters" },
  { label: "Corporate Subscriptions", href: "#corporate-subscriptions" },
  { label: "Education Rate", href: "#education-rate" },
];

const DEFAULT_EDITION_LINKS: NewsroomFooterLink[] = [
  { label: "Mobile Applications", href: "#mobile-apps" },
  { label: "Replica Edition", href: "#replica-edition" },
  { label: "International", href: "#international" },
  { label: "Espanol", href: "#espanol" },
];

const DEFAULT_LEGAL_LINKS: NewsroomFooterLink[] = [
  { label: "Contact Us", href: "#contact" },
  { label: "Work with us", href: "#careers" },
  { label: "Advertise", href: "#advertise" },
  { label: "Brand Studio", href: "#brand-studio" },
  { label: "Your Ad Choices", href: "#ad-choices" },
  { label: "Privacy", href: "#privacy" },
  { label: "Terms of Service", href: "#terms-of-service" },
  { label: "Terms of Sale", href: "#terms-of-sale" },
  { label: "Site Map", href: "#site-map" },
  { label: "Help", href: "#help" },
  { label: "Subscriptions", href: "#subscriptions" },
];

function MastheadMark() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-6 w-6 shrink-0 text-foreground"
    >
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M7 8H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M7 12H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M7 16H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function SubscriptionIcon({
  icon,
}: {
  icon: NewsroomSubscriptionLink["icon"];
}) {
  switch (icon) {
    case "newspaper":
      return (
        <Newspaper
          className="h-4 w-4 shrink-0 text-foreground"
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case "digital":
      return (
        <Bookmark
          className="h-4 w-4 shrink-0 text-foreground"
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case "crossword":
      return (
        <Grid3x3
          className="h-4 w-4 shrink-0 text-foreground"
          strokeWidth={2}
          aria-hidden="true"
        />
      );
    case "cooking":
      return (
        <UtensilsCrossed
          className="h-4 w-4 shrink-0 text-foreground"
          strokeWidth={2}
          aria-hidden="true"
        />
      );
  }
}

/**
 * Clean newsroom and publication sitemap footer with a broadsheet double-rule
 * masthead, five topic link columns, a left-bordered subscription column,
 * and a compact bottom legal bar.
 */
export function EditorialNewsroomFooter({
  brandName = "The Daily Dispatch",
  topicColumns = DEFAULT_TOPIC_COLUMNS,
  subscribeTitle = "Subscribe",
  subscriptionLinks = DEFAULT_SUBSCRIPTION_LINKS,
  membershipLinks = DEFAULT_MEMBERSHIP_LINKS,
  editionLinks = DEFAULT_EDITION_LINKS,
  defaultEdition = "International",
  copyrightText = "\u00A9 2026 The Daily Dispatch Company",
  legalLinks = DEFAULT_LEGAL_LINKS,
  className,
  onEditionSelect,
  onLinkClick,
}: EditorialNewsroomFooterProps) {
  const [activeEdition, setActiveEdition] = React.useState(defaultEdition);

  React.useEffect(() => {
    setActiveEdition(defaultEdition);
  }, [defaultEdition]);

  return (
    <MotionConfig reducedMotion="user">
      <footer
        className={cn(
          "w-full bg-card font-sans text-card-foreground",
          className
        )}
      >
        <div className="mx-auto max-w-7xl px-6 pb-10 pt-8 lg:px-8">
          <div className="border-t-2 border-foreground/80">
            <div className="mt-1 border-t border-border pt-6">
              <a
                href="#masthead"
                onClick={(event) => {
                  if (onLinkClick) {
                    event.preventDefault();
                    onLinkClick({ label: brandName, href: "#masthead" });
                  }
                }}
                className={cn(
                  "inline-flex items-center gap-2.5 rounded-sm py-1",
                  FOCUS_RING
                )}
              >
                <MastheadMark />
                <span className="text-xl font-medium leading-normal tracking-tight text-foreground sm:text-2xl sm:font-semibold">
                  {brandName}
                </span>
              </a>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {topicColumns.map((column) => (
              <nav
                key={column.title}
                aria-label={`${column.title} sections`}
                className="min-w-0"
              >
                <h2 className="mb-3 text-xs font-semibold uppercase leading-normal tracking-wider text-foreground">
                  {column.title}
                </h2>
                <ul className="space-y-0.5 sm:space-y-1.5">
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
                          "inline-flex min-h-11 items-center rounded-sm text-xs font-normal leading-normal text-muted-foreground transition-colors hover:text-foreground hover:underline sm:min-h-0",
                          FOCUS_RING
                        )}
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <div className="col-span-2 min-w-0 border-t border-border pt-6 sm:col-span-1 sm:border-t-0 sm:pt-0 lg:border-l lg:border-border lg:pl-6">
              <h2 className="mb-3 text-xs font-semibold uppercase leading-normal tracking-wider text-foreground">
                {subscribeTitle}
              </h2>

              <ul className="space-y-1 sm:space-y-2.5">
                {subscriptionLinks.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      onClick={(event) => {
                        if (onLinkClick) {
                          event.preventDefault();
                          onLinkClick({ label: item.label, href: item.href });
                        }
                      }}
                      className={cn(
                        "inline-flex min-h-11 items-center gap-2.5 rounded-sm text-sm font-semibold leading-normal text-foreground transition-colors hover:text-primary sm:min-h-0",
                        FOCUS_RING
                      )}
                    >
                      <SubscriptionIcon icon={item.icon} />
                      <span>{item.label}</span>
                    </a>
                  </li>
                ))}
              </ul>

              <ul className="mt-4 space-y-0.5 sm:space-y-1.5">
                {membershipLinks.map((link) => (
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
                        "inline-flex min-h-11 items-center rounded-sm text-xs font-normal leading-normal text-muted-foreground transition-colors hover:text-foreground hover:underline sm:min-h-0",
                        FOCUS_RING
                      )}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>

              <div className="my-4 border-t border-border" />

              <ul className="space-y-0.5 sm:space-y-1.5">
                {editionLinks.map((link) => {
                  const isActive = link.label === activeEdition;
                  return (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        aria-current={isActive ? "true" : undefined}
                        onClick={(event) => {
                          event.preventDefault();
                          setActiveEdition(link.label);
                          onEditionSelect?.(link);
                          onLinkClick?.(link);
                        }}
                        className={cn(
                          "inline-flex min-h-11 items-center rounded-sm text-xs leading-normal transition-colors hover:text-foreground hover:underline sm:min-h-0",
                          isActive
                            ? "font-semibold text-foreground"
                            : "font-normal text-muted-foreground",
                          FOCUS_RING
                        )}
                      >
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-border pt-5">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-center text-xs font-normal leading-normal text-muted-foreground">
              <span>{copyrightText}</span>
              {legalLinks.map((link) => (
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
                    "inline-flex min-h-11 items-center rounded-sm transition-colors hover:text-foreground hover:underline sm:min-h-0",
                    FOCUS_RING
                  )}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </MotionConfig>
  );
}

export default EditorialNewsroomFooter;
