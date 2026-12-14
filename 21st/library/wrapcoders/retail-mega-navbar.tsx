"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  ChevronDown,
  Globe,
  Menu,
  Search,
  ShoppingCart,
  Smartphone,
  User,
  X,
} from "lucide-react";

/**
 * Merge Tailwind CSS class names safely.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface RetailCategoryLink {
  /** Unique identifier for the link. */
  id: string;
  /** Visible link label. */
  label: string;
  /** Target URL. */
  href?: string;
}

export interface RetailMegaColumn {
  /** Unique identifier for the column. */
  id: string;
  /** Uppercase column header such as FEATURED or CASUAL. */
  title: string;
  /** Links listed vertically in the column. */
  links: RetailCategoryLink[];
}

export interface RetailCategoryTab {
  /** Unique identifier for the category tab. */
  id: string;
  /** Uppercase tab label such as MEN or WOMEN. */
  label: string;
  /** Four hairline-divided mega menu columns for this category. */
  columns: RetailMegaColumn[];
}

export interface RetailRegionOption {
  /** Region code such as US or UK. */
  code: string;
  /** Human-readable region label. */
  label: string;
}

export interface RetailMegaNavbarProps {
  /** Storefront brand name. */
  brandName?: string;
  /** Destination URL for the brand mark. */
  brandHref?: string;
  /** Support telephone number displayed in the top utility bar. */
  supportPhone?: string;
  /** Centered promotional message in the top utility bar. */
  promoNotice?: string;
  /** Signed-in customer greeting displayed in the top utility bar. */
  accountGreeting?: string;
  /** Current cart item count displayed beside the cart icon. */
  cartCount?: number;
  /** Available shipping regions for the utility bar switcher. */
  regions?: RetailRegionOption[];
  /** Initially selected region code. */
  defaultRegionCode?: string;
  /** Category tabs and their 4-column mega menu definitions. */
  categories?: RetailCategoryTab[];
  /** Category ID opened on initial render (or null for closed). */
  defaultOpenCategory?: string | null;
  /** Placeholder text for the expandable search input. */
  searchPlaceholder?: string;
  /** Callback invoked when a mega menu link is selected. */
  onSelectLink?: (
    link: RetailCategoryLink,
    category: RetailCategoryTab
  ) => void;
  /** Callback invoked when a search query is submitted. */
  onSearchSubmit?: (query: string) => void;
  /** Callback invoked when the cart button is clicked. */
  onCartClick?: () => void;
  /** Callback invoked when the account greeting button is clicked. */
  onAccountClick?: () => void;
  /** Callback invoked when the region changes. */
  onRegionChange?: (region: RetailRegionOption) => void;
  /** Additional Tailwind classes on the outer header wrapper. */
  className?: string;
}

const DEFAULT_REGIONS: RetailRegionOption[] = [
  { code: "US", label: "United States (USD)" },
  { code: "CA", label: "Canada (CAD)" },
  { code: "UK", label: "United Kingdom (GBP)" },
  { code: "EU", label: "Europe (EUR)" },
];

const DEFAULT_CATEGORIES: RetailCategoryTab[] = [
  {
    id: "men",
    label: "MEN",
    columns: [
      {
        id: "men-featured",
        title: "FEATURED",
        links: [
          { id: "m-spring", label: "Spring Collection", href: "#spring" },
          { id: "m-heritage", label: "Heritage Series", href: "#heritage" },
          { id: "m-basics", label: "Everyday Basics", href: "#basics" },
          { id: "m-court", label: "Court Collection", href: "#court" },
          { id: "m-best", label: "Best Sellers", href: "#best-sellers" },
          { id: "m-last", label: "Last Call", href: "#last-call" },
        ],
      },
      {
        id: "men-casual",
        title: "CASUAL",
        links: [
          { id: "m-anthem", label: "Anthem", href: "#anthem" },
          { id: "m-americana", label: "Americana", href: "#americana" },
          { id: "m-desert", label: "Desert Series", href: "#desert" },
          { id: "m-signature", label: "Signature Line", href: "#signature" },
          { id: "m-city", label: "City Edition", href: "#city" },
          { id: "m-legends", label: "Classic Legends", href: "#legends" },
          { id: "m-solids", label: "Uncommon Solids", href: "#solids" },
        ],
      },
      {
        id: "men-performance",
        title: "PERFORMANCE",
        links: [
          { id: "m-athletic", label: "Athletic", href: "#athletic" },
          { id: "m-basketball", label: "Basketball", href: "#basketball" },
          { id: "m-running", label: "Running", href: "#running" },
          { id: "m-moto", label: "Moto", href: "#moto" },
          { id: "m-golf", label: "Golf", href: "#golf" },
          { id: "m-snow", label: "Snow", href: "#snow" },
          { id: "m-skate", label: "Skateboarding", href: "#skate" },
        ],
      },
      {
        id: "men-premium",
        title: "PREMIUM",
        links: [
          { id: "m-reserve", label: "The Reserve", href: "#reserve" },
          { id: "m-topstitch", label: "Topstitch", href: "#topstitch" },
          { id: "m-200", label: "200 Needle", href: "#fine-200-needle" },
          { id: "m-canvas", label: "Canvas (Custom)", href: "#canvas" },
        ],
      },
    ],
  },
  {
    id: "women",
    label: "WOMEN",
    columns: [
      {
        id: "women-featured",
        title: "FEATURED",
        links: [
          { id: "w-new", label: "New Arrivals", href: "#women-new" },
          { id: "w-studio", label: "Studio Capsule", href: "#women-studio" },
          { id: "w-bundles", label: "3-Pack Bundles", href: "#women-bundles" },
          { id: "w-best", label: "Best Sellers", href: "#women-best" },
          { id: "w-archive", label: "Archive Picks", href: "#women-archive" },
        ],
      },
      {
        id: "women-casual",
        title: "CASUAL",
        links: [
          { id: "w-crew", label: "Ribbed Crew", href: "#women-crew" },
          { id: "w-no-show", label: "No-Show Socks", href: "#women-no-show" },
          { id: "w-merino", label: "Soft Merino", href: "#women-merino" },
          { id: "w-florals", label: "Botanical Prints", href: "#women-florals" },
          { id: "w-solids", label: "Daily Solids", href: "#women-solids" },
        ],
      },
      {
        id: "women-performance",
        title: "PERFORMANCE",
        links: [
          { id: "w-run", label: "Distance Running", href: "#women-run" },
          { id: "w-training", label: "Studio Training", href: "#women-training" },
          { id: "w-trail", label: "Trail & Hike", href: "#women-trail" },
          { id: "w-cycling", label: "Cycling", href: "#women-cycling" },
          { id: "w-ski", label: "Alpine Snow", href: "#women-ski" },
        ],
      },
      {
        id: "women-premium",
        title: "PREMIUM",
        links: [
          { id: "w-cashmere", label: "Cashmere Blend", href: "#women-cashmere" },
          { id: "w-lounge", label: "Lounge Knit", href: "#women-lounge" },
          { id: "w-gift", label: "Gift Boxes", href: "#women-gift" },
        ],
      },
    ],
  },
  {
    id: "kids",
    label: "KIDS",
    columns: [
      {
        id: "kids-featured",
        title: "FEATURED",
        links: [
          { id: "k-new", label: "Spring Colors", href: "#kids-new" },
          { id: "k-packs", label: "School Multi-Packs", href: "#kids-packs" },
          { id: "k-best", label: "Top Rated", href: "#kids-best" },
        ],
      },
      {
        id: "kids-casual",
        title: "CASUAL",
        links: [
          { id: "k-youth", label: "Youth Crew", href: "#kids-crew" },
          { id: "k-toddler", label: "Toddler Grip", href: "#kids-toddler" },
          { id: "k-stripes", label: "Classic Stripes", href: "#kids-stripes" },
        ],
      },
      {
        id: "kids-performance",
        title: "PERFORMANCE",
        links: [
          { id: "k-soccer", label: "Youth Soccer", href: "#kids-soccer" },
          { id: "k-hoops", label: "Youth Basketball", href: "#kids-hoops" },
          { id: "k-snow", label: "Junior Snow", href: "#kids-snow" },
        ],
      },
      {
        id: "kids-premium",
        title: "PREMIUM",
        links: [
          { id: "k-organic", label: "Combed Cotton", href: "#kids-organic" },
          { id: "k-sets", label: "Matching Family Sets", href: "#kids-sets" },
        ],
      },
    ],
  },
  {
    id: "collabs",
    label: "COLLABS",
    columns: [
      {
        id: "col-featured",
        title: "FEATURED",
        links: [
          { id: "c-2026", label: "2026 Capsules", href: "#collabs-2026" },
          { id: "c-limited", label: "Numbered Drops", href: "#collabs-limited" },
          { id: "c-archive", label: "Vault Editions", href: "#collabs-archive" },
        ],
      },
      {
        id: "col-casual",
        title: "CASUAL",
        links: [
          { id: "c-artists", label: "Illustrator Series", href: "#collabs-art" },
          { id: "c-print", label: "Print Studio", href: "#collabs-print" },
          { id: "c-music", label: "Sound Collective", href: "#collabs-sound" },
        ],
      },
      {
        id: "col-performance",
        title: "PERFORMANCE",
        links: [
          { id: "c-track", label: "Track Club", href: "#collabs-track" },
          { id: "c-surf", label: "Coastal Surf", href: "#collabs-surf" },
          { id: "c-climb", label: "Alpine Guild", href: "#collabs-climb" },
        ],
      },
      {
        id: "col-premium",
        title: "PREMIUM",
        links: [
          { id: "c-atelier", label: "Atelier Wool", href: "#collabs-atelier" },
          { id: "c-custom", label: "Custom Team Orders", href: "#collabs-custom" },
        ],
      },
    ],
  },
  {
    id: "creators",
    label: "CREATORS",
    columns: [
      {
        id: "cr-featured",
        title: "FEATURED",
        links: [
          { id: "cr-roster", label: "Creator Roster", href: "#creators-roster" },
          { id: "cr-stories", label: "Field Stories", href: "#creators-stories" },
        ],
      },
      {
        id: "cr-casual",
        title: "CASUAL",
        links: [
          { id: "cr-designers", label: "Visual Artists", href: "#creators-art" },
          { id: "cr-photo", label: "Photographers", href: "#creators-photo" },
        ],
      },
      {
        id: "cr-performance",
        title: "PERFORMANCE",
        links: [
          { id: "cr-skate", label: "Skate Team", href: "#creators-skate" },
          { id: "cr-trail", label: "Ultra Runners", href: "#creators-trail" },
        ],
      },
      {
        id: "cr-premium",
        title: "PREMIUM",
        links: [
          { id: "cr-kits", label: "Signature Kits", href: "#creators-kits" },
          { id: "cr-apply", label: "Apply to Join", href: "#creators-apply" },
        ],
      },
    ],
  },
  {
    id: "discover",
    label: "DISCOVER",
    columns: [
      {
        id: "d-featured",
        title: "FEATURED",
        links: [
          { id: "d-story", label: "Our Craft", href: "#discover-craft" },
          { id: "d-stores", label: "Flagship Stores", href: "#discover-stores" },
        ],
      },
      {
        id: "d-casual",
        title: "CASUAL",
        links: [
          { id: "d-care", label: "Garment Care", href: "#discover-care" },
          { id: "d-fit", label: "Size & Fit Guide", href: "#discover-fit" },
        ],
      },
      {
        id: "d-performance",
        title: "PERFORMANCE",
        links: [
          { id: "d-lab", label: "Fiber Lab", href: "#discover-lab" },
          { id: "d-guarantee", label: "Wear Guarantee", href: "#discover-guarantee" },
        ],
      },
      {
        id: "d-premium",
        title: "PREMIUM",
        links: [
          { id: "d-impact", label: "Sustainability", href: "#discover-impact" },
          { id: "d-journal", label: "Studio Journal", href: "#discover-journal" },
        ],
      },
    ],
  },
];

function StrideMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="14" cy="14" r="12" fill="currentColor" />
      <path
        d="M7 9L19 21M19 9L7 21M11 6L22 17M6 11L17 22"
        className="text-background"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Minimal retail storefront header featuring a top utility bar, uppercase
 * category tabs with active underline indicator, expandable search input,
 * and a four-column hairline-divided mega menu.
 */
export function RetailMegaNavbar({
  brandName = "STRIDE CO.",
  brandHref = "#home",
  supportPhone = "1-800-555-0199",
  promoNotice = "FREE SHIPPING OVER $50",
  accountGreeting = "Welcome, Aaron",
  cartCount = 0,
  regions = DEFAULT_REGIONS,
  defaultRegionCode = "US",
  categories = DEFAULT_CATEGORIES,
  defaultOpenCategory = "men",
  searchPlaceholder = "Search socks, collections, and packs...",
  onSelectLink,
  onSearchSubmit,
  onCartClick,
  onAccountClick,
  onRegionChange,
  className,
}: RetailMegaNavbarProps) {
  const [openCategory, setOpenCategory] = useState<string | null>(
    defaultOpenCategory
  );
  const [regionMenuOpen, setRegionMenuOpen] = useState<boolean>(false);
  const [selectedRegion, setSelectedRegion] = useState<RetailRegionOption>(
    regions.find((r) => r.code === defaultRegionCode) ?? regions[0]
  );
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [mobileCategoryId, setMobileCategoryId] = useState<string>(
    defaultOpenCategory ?? categories[0]?.id ?? "men"
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setOpenCategory(defaultOpenCategory);
  }, [defaultOpenCategory]);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenCategory(null);
        setRegionMenuOpen(false);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpenCategory(null);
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

  const activeCategory =
    categories.find((cat) => cat.id === openCategory) ?? null;

  const handleSearchFormSubmit = (event: FormEvent) => {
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
        {/* Top Utility Bar */}
        <div className="w-full border-b border-border/60 bg-background">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1 text-xs leading-normal text-muted-foreground sm:px-6 lg:px-8">
            <div className="relative flex items-center gap-4">
              <button
                type="button"
                aria-expanded={regionMenuOpen}
                aria-label="Select shipping region"
                onClick={() => setRegionMenuOpen((prev) => !prev)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium leading-normal text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <Globe className="h-4 w-4" strokeWidth={2} />
                <span>{selectedRegion.code}</span>
                <ChevronDown className="h-4 w-4" strokeWidth={2} />
              </button>

              {regionMenuOpen && (
                <div
                  role="menu"
                  aria-label="Shipping regions"
                  className="absolute left-0 top-full z-30 mt-1 w-48 rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-md"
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
                        "flex min-h-11 w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs leading-normal transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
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

              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <Smartphone className="h-4 w-4" strokeWidth={2} />
                <span className="tabular-nums">{supportPhone}</span>
              </span>
            </div>

            <p className="order-first w-full text-center text-xs font-semibold uppercase leading-normal tracking-wider text-primary sm:order-none sm:w-auto">
              {promoNotice}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onAccountClick}
                className="hidden min-h-11 items-center gap-1.5 rounded-md px-2 py-2 text-xs leading-normal text-muted-foreground transition-colors hover:text-foreground sm:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <User className="h-4 w-4" strokeWidth={2} />
                <span>{accountGreeting}</span>
              </button>
              <button
                type="button"
                aria-label={`Shopping cart with ${cartCount} items`}
                onClick={onCartClick}
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-semibold leading-normal text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <ShoppingCart className="h-4 w-4" strokeWidth={2} />
                <span className="tabular-nums">{cartCount}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Header Bar */}
        <header className="w-full border-b border-border bg-background">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <a
              href={brandHref}
              className="inline-flex shrink-0 items-center gap-2.5 rounded-lg py-1 pr-1 text-foreground transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <span className="text-lg font-bold tracking-wider uppercase">
                {brandName}
              </span>
              <StrideMark className="h-7 w-7 text-foreground" />
            </a>

            <nav
              aria-label="Store categories"
              className="hidden h-full items-center gap-6 lg:flex"
            >
              {categories.map((category) => {
                const isActive = openCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-expanded={isActive}
                    onClick={() =>
                      setOpenCategory((prev) =>
                        prev === category.id ? null : category.id
                      )
                    }
                    className={cn(
                      "relative flex h-full min-h-11 items-center px-1 text-xs font-semibold uppercase leading-normal tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <span>{category.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="retail-active-tab-bar"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-foreground"
                      />
                    )}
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
                className="hidden h-11 w-11 min-h-11 min-w-11 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted lg:inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {searchOpen ? (
                  <X className="h-5 w-5" strokeWidth={2} />
                ) : (
                  <Search className="h-5 w-5" strokeWidth={2} />
                )}
              </button>

              <button
                type="button"
                aria-label={
                  mobileOpen ? "Close navigation menu" : "Open navigation menu"
                }
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
                key="retail-search-bar"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="hidden overflow-hidden border-t border-border bg-muted/30 lg:block"
              >
                <form
                  onSubmit={handleSearchFormSubmit}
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
                    className="min-h-11 flex-1 rounded-md bg-transparent px-2 text-sm leading-normal text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  />
                  <button
                    type="submit"
                    className="min-h-11 rounded-lg bg-primary px-4 py-2 text-xs font-semibold uppercase leading-normal tracking-wider text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    Search
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Desktop 4-Column Hairline Mega Menu */}
        <AnimatePresence initial={false}>
          {activeCategory && (
            <motion.section
              key={`retail-mega-${activeCategory.id}`}
              aria-label={`${activeCategory.label} mega menu`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="hidden border-b border-border bg-background lg:block"
            >
              <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="grid grid-cols-4 gap-8">
                  {activeCategory.columns.map((column) => (
                    <div
                      key={column.id}
                      className="border-l border-border pl-6"
                    >
                      <h3 className="text-xs font-bold uppercase leading-normal tracking-wider text-foreground">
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
                                  onSelectLink(link, activeCategory);
                                }
                              }}
                              className="inline-flex min-h-11 items-center rounded-sm text-sm font-normal leading-normal text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
            </motion.section>
          )}
        </AnimatePresence>

        {/* Mobile Drawer */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              key="retail-mobile-drawer"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="overflow-hidden border-b border-border bg-card lg:hidden"
            >
              <div className="flex flex-col gap-4 px-4 py-5">
                <form
                  onSubmit={handleSearchFormSubmit}
                  className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-1"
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
                    className="min-h-11 flex-1 rounded-md bg-transparent text-sm leading-normal text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  />
                </form>

                <div className="flex flex-col gap-1">
                  {categories.map((category) => {
                    const expanded = mobileCategoryId === category.id;
                    return (
                      <div
                        key={category.id}
                        className="rounded-xl border border-border/60 bg-background"
                      >
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() =>
                            setMobileCategoryId((prev) =>
                              prev === category.id ? "" : category.id
                            )
                          }
                          className="flex min-h-11 w-full items-center justify-between rounded-xl px-4 py-2 text-xs font-semibold uppercase leading-normal tracking-wider text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                          <span>{category.label}</span>
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 text-muted-foreground transition-transform",
                              expanded && "rotate-180"
                            )}
                            strokeWidth={2}
                          />
                        </button>

                        {expanded && (
                          <div className="grid grid-cols-1 gap-4 border-t border-border/60 px-4 py-4 sm:grid-cols-2">
                            {category.columns.map((col) => (
                              <div key={col.id}>
                                <p className="text-xs font-bold uppercase leading-normal tracking-wider text-foreground">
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
                                            onSelectLink(link, category);
                                          }
                                          setMobileOpen(false);
                                        }}
                                        className="flex min-h-11 items-center rounded-lg px-2 text-sm leading-normal text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs leading-normal text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Smartphone className="h-4 w-4" strokeWidth={2} />
                    <span>{supportPhone}</span>
                  </span>
                  <button
                    type="button"
                    onClick={onAccountClick}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 font-medium leading-normal text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <User className="h-4 w-4" strokeWidth={2} />
                    <span>{accountGreeting}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default RetailMegaNavbar;
