"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  ChevronDown,
  Globe,
  Heart,
  Menu,
  Search,
  ShoppingCart,
  X,
} from "lucide-react";

/**
 * Merge Tailwind CSS class names safely.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface StorefrontLinkItem {
  /** Unique identifier for the link. */
  id: string;
  /** Display label for the navigation link. */
  label: string;
  /** Destination URL. */
  href?: string;
}

export interface StorefrontMegaColumn {
  /** Unique identifier for the column. */
  id: string;
  /** Uppercase heading rendered above a horizontal rule. */
  title: string;
  /** Vertical list of links below the rule. */
  links: StorefrontLinkItem[];
}

export interface StorefrontNavTab {
  /** Unique identifier for the primary tab. */
  id: string;
  /** Uppercase label such as NEW ARRIVALS or MEN. */
  label: string;
  /** Five-column mega menu structure for this tab. */
  columns: StorefrontMegaColumn[];
}

export interface StorefrontRegionOption {
  /** Short region code such as US or FR. */
  code: string;
  /** Full region label. */
  label: string;
}

export interface StorefrontMegaHeaderProps {
  /** Storefront brand wordmark. */
  brandName?: string;
  /** Destination URL for the brand link. */
  brandHref?: string;
  /** Available regions in the top utility bar switcher. */
  regions?: StorefrontRegionOption[];
  /** Region code selected on initial render. */
  defaultRegionCode?: string;
  /** Sign-in link label in the inverted top bar. */
  signInLabel?: string;
  /** Favorites label in the inverted top bar. */
  favoritesLabel?: string;
  /** Number of favorited items. */
  favoritesCount?: number;
  /** Cart action label in the inverted top bar. */
  cartLabel?: string;
  /** Number of items in the cart. */
  cartCount?: number;
  /** Primary uppercase tabs and their 5-column mega menu lists. */
  tabs?: StorefrontNavTab[];
  /** Tab ID expanded on initial render (or null for closed). */
  defaultOpenTab?: string | null;
  /** Placeholder text inside the expandable search bar. */
  searchPlaceholder?: string;
  /** Callback invoked when a mega menu link is selected. */
  onSelectLink?: (link: StorefrontLinkItem, tab: StorefrontNavTab) => void;
  /** Callback invoked when a search query is submitted. */
  onSearchSubmit?: (query: string) => void;
  /** Callback invoked when Sign In is clicked. */
  onSignInClick?: () => void;
  /** Callback invoked when Favorites is clicked. */
  onFavoritesClick?: () => void;
  /** Callback invoked when View Cart is clicked. */
  onCartClick?: () => void;
  /** Callback invoked when the region changes. */
  onRegionChange?: (region: StorefrontRegionOption) => void;
  /** Additional Tailwind classes on the outer header wrapper. */
  className?: string;
}

const DEFAULT_REGIONS: StorefrontRegionOption[] = [
  { code: "US", label: "United States (EN)" },
  { code: "FR", label: "France (FR)" },
  { code: "UK", label: "United Kingdom (EN)" },
  { code: "DE", label: "Germany (DE)" },
];

const DEFAULT_TABS: StorefrontNavTab[] = [
  {
    id: "new-arrivals",
    label: "NEW ARRIVALS",
    columns: [
      {
        id: "na-drops",
        title: "LATEST DROPS",
        links: [
          { id: "na-spring", label: "Spring Releases", href: "#spring" },
          { id: "na-limited", label: "Numbered Editions", href: "#limited" },
          { id: "na-collab", label: "Field Collaborations", href: "#collab" },
        ],
      },
      {
        id: "na-watches",
        title: "NEW WATCHES",
        links: [
          { id: "na-solar", label: "Solar Chrono", href: "#solar" },
          { id: "na-dive", label: "Tide Digital", href: "#tide" },
          { id: "na-field", label: "Field Automatic", href: "#field" },
        ],
      },
      {
        id: "na-packs",
        title: "CARRY & PACKS",
        links: [
          { id: "na-daypack", label: "Commuter Packs", href: "#daypack" },
          { id: "na-duffel", label: "Weatherproof Duffels", href: "#duffel" },
          { id: "na-slings", label: "Crossbody Slings", href: "#slings" },
        ],
      },
      {
        id: "na-apparel",
        title: "OUTERWEAR",
        links: [
          { id: "na-shells", label: "Ripstop Shells", href: "#shells" },
          { id: "na-fleece", label: "Thermal Fleece", href: "#fleece" },
          { id: "na-tees", label: "Heavyweight Tees", href: "#tees" },
        ],
      },
      {
        id: "na-highlights",
        title: "CURATED SETS",
        links: [
          { id: "na-kit", label: "Weekend Travel Kit", href: "#kit" },
          { id: "na-gift", label: "Gift Editions", href: "#gifts" },
        ],
      },
    ],
  },
  {
    id: "men",
    label: "MEN",
    columns: [
      {
        id: "men-featured",
        title: "FEATURED",
        links: [
          { id: "m-new", label: "New Arrivals", href: "#men-new" },
          { id: "m-best", label: "Best Sellers", href: "#men-best" },
          { id: "m-signature", label: "Signature Editions", href: "#men-sig" },
        ],
      },
      {
        id: "men-watches",
        title: "WATCHES",
        links: [
          { id: "m-classic", label: "Classics", href: "#men-classics" },
          { id: "m-surf", label: "Surf & Tide", href: "#men-surf" },
          { id: "m-digital", label: "Digital", href: "#men-digital" },
          { id: "m-steel", label: "Stainless Steel", href: "#men-steel" },
          { id: "m-leather", label: "Leather Straps", href: "#men-leather" },
          { id: "m-silicone", label: "Silicone & Rubber", href: "#men-silicone" },
        ],
      },
      {
        id: "men-accessories",
        title: "ACCESSORIES",
        links: [
          { id: "m-audio", label: "Portable Audio", href: "#men-audio" },
          { id: "m-bags", label: "Backpacks & Bags", href: "#men-bags" },
          { id: "m-wallets", label: "Leather Wallets", href: "#men-wallets" },
          { id: "m-caps", label: "Caps & Beanies", href: "#men-caps" },
          { id: "m-cases", label: "Tech Sleeves", href: "#men-cases" },
          { id: "m-belts", label: "Webbing Belts", href: "#men-belts" },
        ],
      },
      {
        id: "men-apparel",
        title: "APPAREL",
        links: [
          { id: "m-tees", label: "Tees & Overshirts", href: "#men-tees" },
          { id: "m-jackets", label: "Jackets", href: "#men-jackets" },
          { id: "m-hoodies", label: "Hoodies & Crewnecks", href: "#men-hoodies" },
          { id: "m-shirts", label: "Woven Shirts", href: "#men-shirts" },
          { id: "m-tanks", label: "Base Layers", href: "#men-tanks" },
        ],
      },
      {
        id: "men-trends",
        title: "MEN'S TRENDS",
        links: [
          { id: "m-bronze", label: "Brushed Bronze", href: "#men-bronze" },
          { id: "m-pacific", label: "Coastal Utility", href: "#men-pacific" },
          { id: "m-repel", label: "Water Repellent", href: "#men-repel" },
          { id: "m-origami", label: "Modular Carry", href: "#men-modular" },
          { id: "m-matte", label: "Matte Monochrome", href: "#men-matte" },
        ],
      },
    ],
  },
  {
    id: "women",
    label: "WOMEN",
    columns: [
      {
        id: "w-featured",
        title: "FEATURED",
        links: [
          { id: "w-new", label: "New Arrivals", href: "#women-new" },
          { id: "w-best", label: "Best Sellers", href: "#women-best" },
          { id: "w-gifts", label: "Curated Gifts", href: "#women-gifts" },
        ],
      },
      {
        id: "w-watches",
        title: "WATCHES",
        links: [
          { id: "w-petite", label: "Minimalist Dials", href: "#women-dials" },
          { id: "w-mesh", label: "Milanese Mesh", href: "#women-mesh" },
          { id: "w-surf", label: "Tide & Surf", href: "#women-surf" },
          { id: "w-gold", label: "Brushed Gold Tone", href: "#women-gold" },
          { id: "w-leather", label: "Italian Leather", href: "#women-leather" },
        ],
      },
      {
        id: "w-accessories",
        title: "ACCESSORIES",
        links: [
          { id: "w-totes", label: "Everyday Totes", href: "#women-totes" },
          { id: "w-packs", label: "Compact Packs", href: "#women-packs" },
          { id: "w-wallets", label: "Card Holders", href: "#women-wallets" },
          { id: "w-hats", label: "Knit Beanies", href: "#women-hats" },
        ],
      },
      {
        id: "w-apparel",
        title: "APPAREL",
        links: [
          { id: "w-coats", label: "Rain Shells", href: "#women-coats" },
          { id: "w-fleece", label: "Half-Zip Fleece", href: "#women-fleece" },
          { id: "w-knit", label: "Ribbed Knitwear", href: "#women-knit" },
        ],
      },
      {
        id: "w-trends",
        title: "WOMEN'S TRENDS",
        links: [
          { id: "w-sand", label: "Warm Sandstone", href: "#women-sand" },
          { id: "w-pearl", label: "Mother of Pearl", href: "#women-pearl" },
          { id: "w-recycle", label: "Ocean-Bound Nylon", href: "#women-nylon" },
        ],
      },
    ],
  },
  {
    id: "watches",
    label: "WATCHES",
    columns: [
      {
        id: "wt-movement",
        title: "BY MOVEMENT",
        links: [
          { id: "wt-auto", label: "Swiss Automatic", href: "#watches-auto" },
          { id: "wt-solar", label: "Solar Quartz", href: "#watches-solar" },
          { id: "wt-digital", label: "Multi-Function Digital", href: "#watches-dig" },
        ],
      },
      {
        id: "wt-size",
        title: "BY CASE SIZE",
        links: [
          { id: "wt-34", label: "Compact (32-36mm)", href: "#watches-34" },
          { id: "wt-40", label: "Classic (38-42mm)", href: "#watches-40" },
          { id: "wt-44", label: "Oversized (44mm+)", href: "#watches-44" },
        ],
      },
      {
        id: "wt-water",
        title: "WATER RATING",
        links: [
          { id: "wt-50m", label: "50M Everyday", href: "#watches-50m" },
          { id: "wt-100m", label: "100M Surf & Swim", href: "#watches-100m" },
          { id: "wt-200m", label: "200M Dive Rated", href: "#watches-200m" },
        ],
      },
      {
        id: "wt-straps",
        title: "STRAPS",
        links: [
          { id: "wt-steel", label: "Solid Link Steel", href: "#straps-steel" },
          { id: "wt-nato", label: "Recycled Webbing", href: "#straps-nato" },
          { id: "wt-rubber", label: "Fluoroelastomer", href: "#straps-rubber" },
        ],
      },
      {
        id: "wt-service",
        title: "CARE & SERVICE",
        links: [
          { id: "wt-warranty", label: "5-Year Warranty", href: "#warranty" },
          { id: "wt-battery", label: "Battery & Seals", href: "#battery" },
        ],
      },
    ],
  },
  {
    id: "stories",
    label: "STORIES",
    columns: [
      {
        id: "st-journal",
        title: "FIELD JOURNAL",
        links: [
          { id: "st-fjord", label: "Winter Fjord Crossing", href: "#fjord" },
          { id: "st-swell", label: "Cold Water Swell", href: "#swell" },
        ],
      },
      {
        id: "st-design",
        title: "DESIGN LAB",
        links: [
          { id: "st-cases", label: "Machined Casework", href: "#casework" },
          { id: "st-lume", label: "Low-Light Legibility", href: "#lume" },
        ],
      },
      {
        id: "st-impact",
        title: "MATERIALS",
        links: [
          { id: "st-plastics", label: "Ocean Plastic Recovery", href: "#ocean" },
          { id: "st-repair", label: "Repairability Charter", href: "#repair" },
        ],
      },
      {
        id: "st-team",
        title: "AMBASSADORS",
        links: [
          { id: "st-surf", label: "Surf Collective", href: "#surf-team" },
          { id: "st-alpine", label: "Alpine Guides", href: "#alpine-team" },
        ],
      },
      {
        id: "st-events",
        title: "COMMUNITY",
        links: [
          { id: "st-cleanups", label: "Coastal Cleanups", href: "#cleanups" },
          { id: "st-stores", label: "Workshop Sessions", href: "#workshops" },
        ],
      },
    ],
  },
  {
    id: "trends",
    label: "TRENDS",
    columns: [
      {
        id: "tr-materials",
        title: "MATERIALS",
        links: [
          { id: "tr-titanium", label: "Grade 2 Titanium", href: "#titanium" },
          { id: "tr-ceramic", label: "Matte Ceramic", href: "#ceramic" },
        ],
      },
      {
        id: "tr-colors",
        title: "PALETTES",
        links: [
          { id: "tr-slate", label: "Nordic Slate", href: "#slate" },
          { id: "tr-ochre", label: "Signal Ochre", href: "#ochre" },
        ],
      },
      {
        id: "tr-carry",
        title: "UTILITY CARRY",
        links: [
          { id: "tr-modular", label: "Modular Pouches", href: "#pouches" },
          { id: "tr-dry", label: "Welded Dry Bags", href: "#dry-bags" },
        ],
      },
      {
        id: "tr-tech",
        title: "HYBRID TECH",
        links: [
          { id: "tr-tide", label: "Dual-Time Tide", href: "#dual-tide" },
          { id: "tr-solar", label: "Zero-Charge Solar", href: "#zero-solar" },
        ],
      },
      {
        id: "tr-archive",
        title: "REISSUES",
        links: [
          { id: "tr-1998", label: "1998 Heritage Chrono", href: "#reissue-1998" },
          { id: "tr-2004", label: "2004 Expedition", href: "#reissue-2004" },
        ],
      },
    ],
  },
];

function NordicLogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 2.5C12 2.5 18.5 10.2 18.5 15.2C18.5 18.8 15.6 21.5 12 21.5C8.4 21.5 5.5 18.8 5.5 15.2C5.5 10.2 12 2.5 12 2.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M12 7.5L15 15.5H9L12 7.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * High-contrast storefront header featuring an inverted utility bar, boxed
 * category tabs, a five-column mega menu with horizontal section rules, and a
 * bottom dismiss strip.
 */
export function StorefrontMegaHeader({
  brandName = "NORDIC GEAR",
  brandHref = "#home",
  regions = DEFAULT_REGIONS,
  defaultRegionCode = "US",
  signInLabel = "SIGN IN",
  favoritesLabel = "FAVORITES",
  favoritesCount = 0,
  cartLabel = "VIEW CART",
  cartCount = 0,
  tabs = DEFAULT_TABS,
  defaultOpenTab = "men",
  searchPlaceholder = "Search watches, packs, and gear...",
  onSelectLink,
  onSearchSubmit,
  onSignInClick,
  onFavoritesClick,
  onCartClick,
  onRegionChange,
  className,
}: StorefrontMegaHeaderProps) {
  const [openTab, setOpenTab] = useState<string | null>(defaultOpenTab);
  const [regionMenuOpen, setRegionMenuOpen] = useState<boolean>(false);
  const [selectedRegion, setSelectedRegion] = useState<StorefrontRegionOption>(
    regions.find((r) => r.code === defaultRegionCode) ?? regions[0]
  );
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [mobileTabId, setMobileTabId] = useState<string>(
    defaultOpenTab ?? tabs[0]?.id ?? "men"
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setOpenTab(defaultOpenTab);
  }, [defaultOpenTab]);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenTab(null);
        setRegionMenuOpen(false);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpenTab(null);
        setRegionMenuOpen(false);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const activeTab = tabs.find((tab) => tab.id === openTab) ?? null;

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (searchQuery.trim()) {
      onSearchSubmit?.(searchQuery.trim());
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        className={cn(
          "relative w-full bg-background text-foreground font-sans",
          className
        )}
      >
        {/* Inverted Top Utility Bar */}
        <div className="w-full bg-primary text-primary-foreground">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 text-xs sm:px-6 lg:px-8">
            <div className="relative">
              <button
                type="button"
                aria-expanded={regionMenuOpen}
                aria-label="Select storefront region"
                onClick={() => setRegionMenuOpen((prev) => !prev)}
                className="inline-flex min-h-11 items-center gap-1.5 px-2 font-semibold uppercase leading-normal tracking-wider text-primary-foreground transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                <Globe className="h-4 w-4" strokeWidth={2} />
                <span>{selectedRegion.code}</span>
                <ChevronDown className="h-4 w-4" strokeWidth={2} />
              </button>

              {regionMenuOpen && (
                <div
                  role="menu"
                  aria-label="Storefront regions"
                  className="absolute left-0 top-full z-30 mt-1 w-48 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md"
                >
                  {regions.map((region) => (
                    <button
                      key={region.code}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setSelectedRegion(region);
                        setRegionMenuOpen(false);
                        onRegionChange?.(region);
                      }}
                      className={cn(
                        "flex min-h-11 w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs leading-normal transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        selectedRegion.code === region.code &&
                          "bg-muted font-semibold text-foreground"
                      )}
                    >
                      <span>{region.label}</span>
                      <span className="text-muted-foreground">
                        {region.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center divide-x divide-primary-foreground/20">
              <button
                type="button"
                onClick={onSignInClick}
                className="hidden min-h-11 items-center px-4 text-xs font-semibold uppercase leading-normal tracking-wider text-primary-foreground/90 transition-colors hover:text-primary-foreground sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                {signInLabel}
              </button>

              <button
                type="button"
                onClick={onFavoritesClick}
                className="inline-flex min-h-11 items-center gap-2 px-3 text-xs font-semibold uppercase leading-normal tracking-wider text-primary-foreground/90 transition-colors hover:text-primary-foreground sm:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                <Heart className="h-4 w-4 shrink-0" strokeWidth={2} />
                <span className="hidden md:inline">{favoritesLabel}</span>
                <span className="rounded-sm bg-primary-foreground/15 px-1.5 py-0.5 text-xs font-semibold tabular-nums text-primary-foreground">
                  {favoritesCount}
                </span>
              </button>

              <button
                type="button"
                onClick={onCartClick}
                className="inline-flex min-h-11 items-center gap-2 pl-3 text-xs font-semibold uppercase leading-normal tracking-wider text-primary-foreground/90 transition-colors hover:text-primary-foreground sm:pl-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                <ShoppingCart
                  className="h-4 w-4 shrink-0"
                  strokeWidth={2}
                />
                <span className="hidden sm:inline">{cartLabel}</span>
                <span className="rounded-sm bg-destructive px-1.5 py-0.5 text-xs font-semibold tabular-nums text-destructive-foreground">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Header Bar */}
        <header className="w-full border-b border-border bg-background">
          <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <a
              href={brandHref}
              className="inline-flex shrink-0 items-center gap-2 rounded-md py-1 pr-1 text-foreground transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span className="text-base font-bold tracking-widest uppercase sm:text-lg">
                {brandName}
              </span>
              <NordicLogoMark className="h-5 w-5 text-foreground" />
            </a>

            <nav
              aria-label="Storefront categories"
              className="hidden items-center gap-2 lg:flex"
            >
              {tabs.map((tab) => {
                const isActive = openTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-expanded={isActive}
                    onClick={() =>
                      setOpenTab((prev) => (prev === tab.id ? null : tab.id))
                    }
                    className={cn(
                      "min-h-11 px-4 py-2 text-xs font-semibold uppercase leading-normal tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      isActive
                        ? "border border-foreground border-b-2 bg-background text-foreground"
                        : "border border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={searchOpen ? "Close search" : "Open search"}
                aria-expanded={searchOpen}
                onClick={() => setSearchOpen((prev) => !prev)}
                className="hidden h-11 w-11 min-h-11 min-w-11 items-center justify-center border border-border bg-background text-foreground transition-colors hover:bg-muted lg:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {searchOpen ? (
                  <X className="h-4 w-4" strokeWidth={2} />
                ) : (
                  <Search className="h-4 w-4" strokeWidth={2} />
                )}
              </button>

              <button
                type="button"
                aria-label={
                  mobileOpen ? "Close navigation menu" : "Open navigation menu"
                }
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center border border-border bg-background text-foreground transition-colors hover:bg-muted lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {mobileOpen ? (
                  <X className="h-5 w-5" strokeWidth={2} />
                ) : (
                  <Menu className="h-5 w-5" strokeWidth={2} />
                )}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {searchOpen && (
              <motion.div
                key="storefront-search-bar"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="hidden overflow-hidden border-t border-border bg-muted/30 lg:block"
              >
                <form
                  onSubmit={handleSearchSubmit}
                  className="mx-auto flex max-w-3xl items-center gap-3 px-6 py-3"
                >
                  <Search
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                    strokeWidth={2}
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder={searchPlaceholder}
                    className="min-h-11 flex-1 bg-transparent px-2 text-sm leading-normal text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  />
                  <button
                    type="submit"
                    className="min-h-11 bg-primary px-4 py-2 text-xs font-semibold uppercase leading-normal tracking-wider text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Search
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Desktop 5-Column Mega Menu + Bottom Dark Dismiss Strip */}
        <AnimatePresence initial={false}>
          {activeTab && (
            <motion.section
              key={`storefront-mega-${activeTab.id}`}
              aria-label={`${activeTab.label} mega menu`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="hidden bg-background lg:block"
            >
              <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid grid-cols-5 gap-8">
                  {activeTab.columns.map((column) => (
                    <div key={column.id}>
                      <h3 className="border-b border-border pb-3 text-xs font-bold uppercase leading-normal tracking-wider text-foreground">
                        {column.title}
                      </h3>
                      <ul className="mt-3 flex flex-col gap-0.5">
                        {column.links.map((link) => (
                          <li key={link.id}>
                            <a
                              href={link.href ?? "#"}
                              onClick={(event) => {
                                if (onSelectLink) {
                                  event.preventDefault();
                                  onSelectLink(link, activeTab);
                                }
                              }}
                              className="inline-flex min-h-11 items-center rounded-sm text-xs font-normal leading-normal text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            >
                              {link.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="w-full bg-primary py-3 text-primary-foreground">
                <div className="mx-auto flex max-w-7xl items-center justify-center px-4">
                  <button
                    type="button"
                    aria-label="Close category menu"
                    onClick={() => setOpenTab(null)}
                    className="flex h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-full border border-primary-foreground/60 bg-primary text-primary-foreground transition-colors hover:bg-primary-foreground hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
                  >
                    <X className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Mobile Drawer */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              key="storefront-mobile-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="overflow-hidden border-b border-border bg-card lg:hidden"
            >
              <div className="flex flex-col gap-4 px-4 py-5">
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center gap-2 border border-border bg-background px-3 py-1"
                >
                  <Search
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                    strokeWidth={2}
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder={searchPlaceholder}
                    className="min-h-11 flex-1 bg-transparent text-sm leading-normal text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  />
                </form>

                <div className="flex flex-col gap-2">
                  {tabs.map((tab) => {
                    const expanded = mobileTabId === tab.id;
                    return (
                      <div
                        key={tab.id}
                        className="border border-border bg-background"
                      >
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() =>
                            setMobileTabId((prev) =>
                              prev === tab.id ? "" : tab.id
                            )
                          }
                          className="flex min-h-11 w-full items-center justify-between px-4 py-2 text-xs font-semibold uppercase leading-normal tracking-wider text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <span>{tab.label}</span>
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 text-muted-foreground transition-transform",
                              expanded && "rotate-180"
                            )}
                            strokeWidth={2}
                          />
                        </button>

                        {expanded && (
                          <div className="grid grid-cols-1 gap-4 border-t border-border px-4 py-4 sm:grid-cols-2">
                            {tab.columns.map((col) => (
                              <div key={col.id}>
                                <p className="border-b border-border pb-2 text-xs font-bold uppercase leading-normal tracking-wider text-foreground">
                                  {col.title}
                                </p>
                                <ul className="mt-2 flex flex-col gap-1">
                                  {col.links.map((link) => (
                                    <li key={link.id}>
                                      <a
                                        href={link.href ?? "#"}
                                        onClick={(event) => {
                                          if (onSelectLink) {
                                            event.preventDefault();
                                            onSelectLink(link, tab);
                                          }
                                          setMobileOpen(false);
                                        }}
                                        className="flex min-h-11 items-center px-1 text-sm leading-normal text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                      >
                                        {link.label}
                                      </a>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onSignInClick}
                  className="flex min-h-11 w-full items-center justify-center border border-border bg-primary px-4 py-2 text-xs font-semibold uppercase leading-normal tracking-wider text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {signInLabel}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default StorefrontMegaHeader;
