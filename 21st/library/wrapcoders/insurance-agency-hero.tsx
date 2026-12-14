import { useState, useEffect, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Phone,
  ArrowRight,
  ArrowUpRight,
  Home,
  Car,
  Sailboat,
  Heart,
  Briefcase,
  Bike,
  Waves,
  Umbrella,
  Menu,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface NavItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface InsuranceCategory {
  id: string;
  label: string;
  headlineWord: string;
  provider: string;
  price: number;
  billingPeriod?: string;
  badgeText: string;
  imageUrl: string;
  iconName?: string;
}

export interface BundlePolicy {
  id: string;
  label: string;
  price: number;
  iconName: string;
}

export interface SocialProof {
  countText: string;
  description: string;
  avatars: string[];
}

export interface InsuranceAgencyHeroProps {
  brandName?: string;
  phone?: string;
  headlinePrefix?: string;
  subheadline?: string;
  categories?: InsuranceCategory[];
  activeCategoryId?: string;
  onCategoryChange?: (id: string) => void;
  socialProof?: SocialProof;
  navItems?: NavItem[];
  quoteCtaText?: string;
  bundlePolicies?: BundlePolicy[];
  bundleDiscountTotal?: number;
  bundleSavingsBadgeText?: string;
  bundleSubtitleText?: string;
  initialViewMode?: "category" | "bundle";
  onQuoteClick?: () => void;
  className?: string;
}

const DEFAULT_CATEGORIES: InsuranceCategory[] = [
  {
    id: "home",
    label: "Home",
    headlineWord: "home",
    provider: "Best match · Travelers",
    price: 89,
    billingPeriod: "/mo",
    badgeText: "Dwelling $450K covered",
    imageUrl:
      "https://cdn.21st.dev/assets/mirror/f2/f245eba622d1baa5781a043dd90a828ec8ebdd27d98d241aa077f318c0d4c637.jpg",
    iconName: "Home",
  },
  {
    id: "auto",
    label: "Auto",
    headlineWord: "drive",
    provider: "Best match · Progressive",
    price: 74,
    billingPeriod: "/mo",
    badgeText: "2 cars renews Dec 1",
    imageUrl:
      "https://cdn.21st.dev/assets/mirror/23/230c93f8367e8ac0795f1b61c197da2f8591f7c76ec7ff4012cd04bc15308119.jpg",
    iconName: "Car",
  },
  {
    id: "boat",
    label: "Boat",
    headlineWord: "weekends",
    provider: "Best match · Progressive",
    price: 42,
    billingPeriod: "/mo",
    badgeText: "24' console towing included",
    imageUrl:
      "https://cdn.21st.dev/assets/mirror/59/5961ca80f4cc25022bd3ac725147b78e6dac55c3274dbcf694b37bc2f98232a3.jpg",
    iconName: "Sailboat",
  },
  {
    id: "life",
    label: "Life",
    headlineWord: "family",
    provider: "Best match · Allstate",
    price: 31,
    billingPeriod: "/mo",
    badgeText: "$1M term 20 years",
    imageUrl:
      "https://cdn.21st.dev/assets/mirror/1b/1b515ca90086837f737dd509cc7a66e08bdfc3828834a36d5b679a5d5ba12efd.jpg",
    iconName: "Heart",
  },
];

const DEFAULT_BUNDLE_POLICIES: BundlePolicy[] = [
  { id: "bundle-home", label: "Home", price: 89, iconName: "Home" },
  { id: "bundle-auto", label: "Auto", price: 74, iconName: "Car" },
  { id: "bundle-boat", label: "Boat", price: 42, iconName: "Sailboat" },
  { id: "bundle-business", label: "Business", price: 128, iconName: "Briefcase" },
  { id: "bundle-life", label: "Life", price: 31, iconName: "Heart" },
  { id: "bundle-motorcycle", label: "Motorcycle", price: 26, iconName: "Bike" },
  { id: "bundle-flood", label: "Flood", price: 47, iconName: "Waves" },
  { id: "bundle-umbrella", label: "Umbrella", price: 18, iconName: "Umbrella" },
];

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { label: "Insurance" },
  { label: "Find an agent" },
  { label: "Claims" },
  { label: "About" },
];

const DEFAULT_SOCIAL_PROOF: SocialProof = {
  countText: "2,300+",
  description: "families covered across Texas",
  avatars: [
    "https://cdn.21st.dev/assets/mirror/25/257bcf818acd9e23d260149faed403e73c8b7d785db6bf127246741a288b5d84.jpg",
    "https://cdn.21st.dev/assets/mirror/b8/b8c94092491152f0382fcc8f1e7d89c0bf7bd7668611e2cfddec6f26e30c8e25.jpg",
    "https://cdn.21st.dev/assets/mirror/c1/c1e918401d72a2993ff45a47e8a079282db566f43a6b8e9d16c8e1803c19f893.jpg",
  ],
};

function renderPolicyIcon(name?: string, className: string = "w-4 h-4") {
  switch (name) {
    case "Home":
      return <Home className={className} />;
    case "Car":
      return <Car className={className} />;
    case "Sailboat":
      return <Sailboat className={className} />;
    case "Heart":
      return <Heart className={className} />;
    case "Briefcase":
      return <Briefcase className={className} />;
    case "Bike":
      return <Bike className={className} />;
    case "Waves":
      return <Waves className={className} />;
    case "Umbrella":
      return <Umbrella className={className} />;
    default:
      return <ShieldCheck className={className} />;
  }
}

export function InsuranceAgencyHero({
  brandName = "NavSav",
  phone = "1-888-800-1475",
  headlinePrefix = "We cover your",
  subheadline = "One life, every policy. Compared across top carriers by a licensed agent near you.",
  categories = DEFAULT_CATEGORIES,
  activeCategoryId,
  onCategoryChange,
  socialProof = DEFAULT_SOCIAL_PROOF,
  navItems = DEFAULT_NAV_ITEMS,
  quoteCtaText = "Get a quote",
  bundlePolicies = DEFAULT_BUNDLE_POLICIES,
  bundleDiscountTotal = 387,
  bundleSavingsBadgeText = "Save $68/mo",
  bundleSubtitleText = "8 policies, one bundle, 15% off",
  initialViewMode = "category",
  onQuoteClick,
  className,
}: InsuranceAgencyHeroProps) {
  const componentId = useId();
  const [internalActiveId, setInternalActiveId] = useState(
    categories[0]?.id || "home"
  );
  const [viewMode, setViewMode] = useState<"category" | "bundle">(
    initialViewMode
  );
  const [isConsolidated, setIsConsolidated] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quoteRequested, setQuoteRequested] = useState(false);

  useEffect(() => {
    setViewMode(initialViewMode);
  }, [initialViewMode]);

  const currentActiveId = activeCategoryId ?? internalActiveId;
  const activeCategory =
    categories.find((c) => c.id === currentActiveId) || categories[0];

  const handleSelectCategory = (id: string) => {
    setInternalActiveId(id);
    if (onCategoryChange) {
      onCategoryChange(id);
    }
    if (viewMode === "bundle") {
      setViewMode("category");
    }
  };

  const handleQuoteAction = () => {
    if (onQuoteClick) {
      onQuoteClick();
    } else {
      setQuoteRequested(true);
      setTimeout(() => setQuoteRequested(false), 2500);
    }
  };

  const totalRawBundle = bundlePolicies.reduce((acc, curr) => acc + curr.price, 0);

  // Auto-trigger consolidation when entering bundle mode
  useEffect(() => {
    if (viewMode === "bundle") {
      const timer = setTimeout(() => {
        setIsConsolidated(true);
      }, 1500);
      return () => clearTimeout(timer);
    } else {
      setIsConsolidated(false);
    }
  }, [viewMode]);

  return (
    <div
      className={cn(
        "relative w-full max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-3 md:py-4 select-none",
        className
      )}
    >
      {/* Outer Rounded Architectural Showcase Frame */}
      <div className="relative w-full min-h-[600px] lg:h-[680px] rounded-[28px] md:rounded-[36px] overflow-hidden border border-border shadow-2xl bg-card text-card-foreground transition-colors">
        
        {/* TOP NAVIGATION BAR (3-column layout prevents center notch overlap) */}
        <header className="relative z-30 w-full px-4 sm:px-6 md:px-8 pt-4 pb-2.5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          
          {/* Left Nav items with compact pill sizing */}
          <nav className="flex items-center gap-1.5 justify-start min-w-0">
            <div className="hidden lg:flex items-center gap-1.5">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href || "#quote"}
                  onClick={(e) => {
                    if (item.onClick) {
                      e.preventDefault();
                      item.onClick();
                    } else if (!item.href) {
                      e.preventDefault();
                      handleQuoteAction();
                    }
                  }}
                  className="h-9 px-3 rounded-full border border-border bg-secondary/90 dark:bg-zinc-800/80 backdrop-blur-md text-xs font-semibold text-foreground hover:bg-secondary dark:hover:bg-zinc-700/80 transition-colors inline-flex items-center justify-center whitespace-nowrap shrink-0"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden h-10 w-10 rounded-full border border-border bg-secondary/90 dark:bg-zinc-800/80 backdrop-blur-md text-foreground hover:bg-secondary transition-colors flex items-center justify-center"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          </nav>

          {/* Center Signature Inverted Notch with Curved Flanking Wings */}
          <div className="justify-self-center -mt-4 flex items-start pointer-events-auto">
            {/* Left Concave Shoulder Wing */}
            <svg
              className="w-3.5 h-3.5 text-white dark:text-zinc-900 fill-current -mr-px"
              viewBox="0 0 16 16"
              aria-hidden="true"
            >
              <path d="M16 0C7.163 0 0 7.163 0 16H16V0Z" />
            </svg>

            {/* Inverted Notch Center Tab */}
            <div className="relative bg-white dark:bg-zinc-900 px-6 sm:px-8 py-2.5 sm:py-3 rounded-b-2xl shadow-lg border-b border-x border-black/5 dark:border-white/10 flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <span className="text-sm sm:text-base font-bold tracking-tight text-zinc-950 dark:text-white whitespace-nowrap">
                {brandName}
              </span>
            </div>

            {/* Right Concave Shoulder Wing */}
            <svg
              className="w-3.5 h-3.5 text-white dark:text-zinc-900 fill-current -ml-px"
              viewBox="0 0 16 16"
              aria-hidden="true"
            >
              <path d="M0 0C8.837 0 16 7.163 16 16H0V0Z" />
            </svg>
          </div>

          {/* Right Action Items: Phone & High-Intent Quote CTA */}
          <div className="flex items-center justify-end gap-2 sm:gap-2.5">
            <a
              href={`tel:${phone.replace(/[^\d+]/g, "")}`}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 sm:h-10 px-3.5 sm:px-4 rounded-full border border-border bg-secondary/90 dark:bg-zinc-800/80 backdrop-blur-md text-xs sm:text-sm font-semibold text-foreground hover:bg-secondary dark:hover:bg-zinc-700/80 transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-muted-foreground" />
              <span>{phone}</span>
            </a>

            <button
              type="button"
              onClick={handleQuoteAction}
              className="group inline-flex items-center gap-2.5 h-9 sm:h-10 pl-4 sm:pl-5 pr-2 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-950 text-xs sm:text-sm font-bold shadow-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{quoteRequested ? "Quote Requested" : quoteCtaText}</span>
              <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white text-zinc-950 dark:bg-zinc-950 dark:text-white flex items-center justify-center group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shadow-sm">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="lg:hidden absolute top-18 left-4 right-4 z-40 p-4 rounded-3xl bg-zinc-900/95 border border-white/20 shadow-2xl backdrop-blur-xl flex flex-col gap-2"
            >
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href || "#quote"}
                  onClick={(e) => {
                    if (item.onClick) {
                      e.preventDefault();
                      item.onClick();
                    } else if (!item.href) {
                      e.preventDefault();
                      handleQuoteAction();
                    }
                    setMobileMenuOpen(false);
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-white/5 hover:bg-white/10 text-white text-sm font-medium transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setViewMode(viewMode === "category" ? "bundle" : "category");
                  setMobileMenuOpen(false);
                }}
                className="px-4 py-2.5 rounded-2xl bg-amber-500 text-zinc-950 text-sm font-bold flex items-center justify-between"
              >
                <span>{viewMode === "bundle" ? "Show Categories" : "Bundle all 8 & Save"}</span>
                <Sparkles className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MAIN DISPLAY AREA: Switchable between Category Showcase and Radial Bundle View */}
        <div className="relative w-full h-[calc(100%-68px)] flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {viewMode === "category" ? (
              /* CATEGORY SHOWCASE VIEW */
              <motion.div
                key="category-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="relative w-full h-full flex flex-col justify-between p-5 sm:p-7 md:p-8"
              >
                {/* Background Imagery with Smooth Zoom & Cinematic Crossfade */}
                <div className="absolute inset-0 z-0 overflow-hidden bg-zinc-900">
                  <AnimatePresence mode="sync">
                    <motion.div
                      key={activeCategory.id}
                      initial={{ opacity: 0.25, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                      style={{
                        backgroundImage: `url(${activeCategory.imageUrl})`,
                      }}
                    />
                  </AnimatePresence>
                  {/* Persistent Atmospheric Lighting Overlays (always visible even before image load) */}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/75 pointer-events-none" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent pointer-events-none" />
                </div>

                {/* Hero Center Content: Majestic Typography & Floating Context Badge */}
                <div className="relative z-10 w-full max-w-4xl mx-auto pt-4 sm:pt-6 text-center flex flex-col items-center">
                  <h1 className="text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-white drop-shadow-md leading-[1.04]">
                    <span>{headlinePrefix} </span>
                    <span className="inline-block relative">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={activeCategory.headlineWord}
                          initial={{ opacity: 0, y: 22, filter: "blur(6px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          exit={{ opacity: 0, y: -22, filter: "blur(6px)" }}
                          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                          className="font-normal inline-block"
                        >
                          {activeCategory.headlineWord}
                        </motion.span>
                      </AnimatePresence>
                      <span className="text-amber-500 font-bold">.</span>
                    </span>
                  </h1>

                  <p className="mt-3 sm:mt-4 text-sm sm:text-base md:text-lg text-white/90 max-w-2xl font-normal drop-shadow-md leading-relaxed">
                    {subheadline}
                  </p>

                  {/* Floating Context Badge */}
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="mt-6 sm:mt-8 flex justify-center"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeCategory.id + "-badge"}
                        initial={{ opacity: 0, y: 12, scale: 0.94 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -12, scale: 0.94 }}
                        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        onClick={handleQuoteAction}
                        className="group inline-flex items-center gap-3 h-11 px-6 rounded-full bg-white/95 dark:bg-zinc-900/90 text-zinc-950 dark:text-white backdrop-blur-md shadow-2xl border border-white/50 text-sm font-bold cursor-pointer hover:bg-white dark:hover:bg-zinc-900 transition-colors"
                      >
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500 ring-2 ring-black/20" />
                        </span>
                        <span className="tracking-wide">
                          {activeCategory.badgeText}
                        </span>
                        <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:text-amber-500 group-hover:translate-x-1 transition-transform" />
                      </motion.div>
                    </AnimatePresence>
                  </motion.div>
                </div>

                {/* BOTTOM ROW: Texas Social Proof (Left) & Category Dock (Right) */}
                <div className="relative z-10 w-full flex flex-col md:flex-row items-end justify-between gap-4 pt-4">
                  
                  {/* Social Proof */}
                  <div className="flex flex-col items-start bg-black/40 md:bg-transparent backdrop-blur-md md:backdrop-blur-none p-3 md:p-0 rounded-2xl border border-white/10 md:border-transparent shrink-0">
                    <div className="text-3xl sm:text-4xl font-black tracking-tight text-white drop-shadow-md">
                      {socialProof.countText}
                    </div>
                    <div className="text-xs sm:text-sm text-white/85 font-medium leading-snug drop-shadow mt-0.5 max-w-[170px]">
                      {socialProof.description}
                    </div>
                    <div className="flex items-center -space-x-2 mt-2">
                      {socialProof.avatars.map((avatar, idx) => (
                        <img
                          key={idx}
                          src={avatar}
                          alt="Customer family"
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 border-white/80 object-cover shadow-md"
                        />
                      ))}
                    </div>
                  </div>

                  {/* Interactive Category Dock */}
                  <div className="flex items-center gap-2.5 sm:gap-3 max-w-full overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                    {categories.map((cat) => {
                      const isActive = cat.id === currentActiveId;

                      if (isActive) {
                        return (
                          <motion.div
                            key={cat.id}
                            layoutId={`${componentId}-active-dock`}
                            transition={{
                              type: "spring",
                              stiffness: 340,
                              damping: 30,
                            }}
                            className="relative flex items-center gap-3 h-24 sm:h-26 p-3 rounded-2xl bg-black/65 backdrop-blur-2xl border border-white/35 shadow-2xl min-w-[270px] sm:min-w-[310px]"
                          >
                            <img
                              src={cat.imageUrl}
                              alt={cat.label}
                              className="w-16 h-16 sm:w-18 sm:h-18 rounded-xl object-cover border border-white/20 shrink-0"
                            />
                            <div className="flex-1 min-w-0 pr-1">
                              <div className="flex items-center gap-1.5 text-sm sm:text-base font-extrabold text-white">
                                {renderPolicyIcon(cat.iconName, "w-4 h-4 text-amber-400")}
                                <span>{cat.label}</span>
                              </div>
                              <div className="text-xs text-zinc-300 truncate mt-0.5 font-medium">
                                {cat.provider}
                              </div>
                              <div className="flex items-baseline gap-1 mt-0.5">
                                <span className="text-xl sm:text-2xl font-black text-white tracking-tight">
                                  ${cat.price}
                                </span>
                                <span className="text-xs text-zinc-400 font-normal">
                                  {cat.billingPeriod || "/mo"}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={handleQuoteAction}
                              className="w-10 h-10 rounded-full bg-amber-500 hover:bg-amber-400 text-zinc-950 flex items-center justify-center shrink-0 shadow-xl active:scale-95 transition-transform cursor-pointer"
                              aria-label={`Get quote for ${cat.label}`}
                            >
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          </motion.div>
                        );
                      }

                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleSelectCategory(cat.id)}
                          className="relative flex flex-col items-center justify-end w-22 sm:w-26 h-24 sm:h-26 rounded-2xl overflow-hidden border border-white/20 bg-black/45 backdrop-blur-md hover:border-white/50 hover:bg-black/65 hover:-translate-y-0.5 transition-colors p-2.5 text-left group shrink-0 cursor-pointer"
                        >
                          <img
                            src={cat.imageUrl}
                            alt={cat.label}
                            className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-75 transition-opacity duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
                          <div className="relative z-10 flex items-center gap-1.5 text-xs sm:text-sm font-bold text-white/95">
                            {renderPolicyIcon(cat.iconName, "w-4 h-4 text-white/80")}
                            <span>{cat.label}</span>
                          </div>
                        </button>
                      );
                    })}

                    {/* Bundle All 8 Card in Category Dock */}
                    <button
                      type="button"
                      onClick={() => setViewMode("bundle")}
                      className="relative flex flex-col items-center justify-center w-24 sm:w-28 h-24 sm:h-26 rounded-2xl border border-amber-500/40 bg-black/55 backdrop-blur-md hover:border-amber-400 hover:bg-black/75 hover:-translate-y-0.5 transition-colors p-2.5 text-center group shrink-0 cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mb-1.5 transition-colors">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div className="text-xs sm:text-sm font-extrabold text-amber-400 leading-tight">
                        Bundle all 8
                      </div>
                      <div className="text-[10px] sm:text-xs text-zinc-300 font-semibold mt-0.5">
                        Save 15%
                      </div>
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* RADIAL BUNDLE VIEW & CONSOLIDATION (Frames 14s - 22s) */
              <motion.div
                key="bundle-view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.45 }}
                className="relative w-full h-full bg-stone-100 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col items-center justify-center p-5 sm:p-8"
              >
                {/* Bundle Navigation Controls */}
                <div className="absolute bottom-6 right-6 z-30 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsConsolidated(!isConsolidated)}
                    className="inline-flex items-center gap-2 h-11 px-5 py-2.5 rounded-full bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 shadow-md text-sm font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4 text-amber-500" />
                    <span>{isConsolidated ? "Radiating Network" : "Consolidate Bundle"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("category")}
                    className="inline-flex items-center gap-2 h-11 px-5 py-2.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-sm font-bold shadow-md hover:bg-zinc-800 transition-colors"
                  >
                    <span>Back to Hero</span>
                  </button>
                </div>

                {/* Subtitle / Header for Bundle View */}
                <div className="text-center mb-4 z-10">
                  <motion.h2
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-zinc-950 dark:text-white"
                  >
                    {isConsolidated ? (
                      <>
                        Bundle all eight and pay less
                        <span className="text-amber-500 font-bold">.</span>
                      </>
                    ) : (
                      <>
                        Every policy connected through one independent agent
                        <span className="text-amber-500 font-bold">.</span>
                      </>
                    )}
                  </motion.h2>
                </div>

                {/* Interactive Radial Spoke Stage */}
                <div className="relative w-full max-w-xl aspect-square flex items-center justify-center">
                  
                  {/* Spoke SVG Conduit Lines */}
                  <svg
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    viewBox="-220 -220 440 440"
                  >
                    <AnimatePresence>
                      {!isConsolidated &&
                        bundlePolicies.map((policy, idx) => {
                          const angle = (idx * (360 / bundlePolicies.length) - 90) * (Math.PI / 180);
                          const radius = 160;
                          const x = Math.round(Math.cos(angle) * radius);
                          const y = Math.round(Math.sin(angle) * radius);

                          return (
                            <motion.g
                              key={policy.id + "-spoke"}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 0.5 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.4, delay: idx * 0.03 }}
                            >
                              <line
                                x1="0"
                                y1="0"
                                x2={x}
                                y2={y}
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeDasharray="5 5"
                                className="text-zinc-400 dark:text-zinc-600"
                              />
                            </motion.g>
                          );
                        })}
                    </AnimatePresence>
                  </svg>

                  {/* 8 RADIATING SATELLITE NODES */}
                  <AnimatePresence>
                    {!isConsolidated &&
                      bundlePolicies.map((policy, idx) => {
                        const angle =
                          (idx * (360 / bundlePolicies.length) - 90) *
                          (Math.PI / 180);
                        const radius = 160;
                        const x = Math.round(Math.cos(angle) * radius);
                        const y = Math.round(Math.sin(angle) * radius);

                        return (
                          <motion.div
                            key={policy.id}
                            initial={{ scale: 0, opacity: 0, x: 0, y: 0 }}
                            animate={{ scale: 1, opacity: 1, x, y }}
                            exit={{ scale: 0, opacity: 0, x: 0, y: 0 }}
                            transition={{
                              type: "spring",
                              stiffness: 280,
                              damping: 24,
                              delay: idx * 0.03,
                            }}
                            className="absolute z-20 flex flex-col items-center justify-center p-3.5 sm:p-4 rounded-3xl bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xl border border-zinc-200/90 dark:border-zinc-700/80 min-w-[96px] sm:min-w-[110px] cursor-pointer hover:border-amber-500/70 active:scale-95 transition-colors"
                            onClick={() => setIsConsolidated(true)}
                          >
                            <div className="text-zinc-700 dark:text-zinc-300 mb-1">
                              {renderPolicyIcon(policy.iconName, "w-5 h-5 sm:w-6 sm:h-6")}
                            </div>
                            <div className="text-xs sm:text-sm font-bold tracking-tight">
                              {policy.label}
                            </div>
                            <div className="text-xs text-zinc-500 dark:text-zinc-400 font-bold mt-0.5">
                              ${policy.price}/mo
                            </div>
                          </motion.div>
                        );
                      })}
                  </AnimatePresence>

                  {/* CENTER NODE: Morphs between NavSav Shield and Consolidated Discount Card */}
                  <motion.div
                    layout
                    transition={{ type: "spring", stiffness: 240, damping: 26 }}
                    className={cn(
                      "relative z-30 flex flex-col items-center justify-center transition-colors",
                      isConsolidated
                        ? "p-6 sm:p-10 rounded-3xl bg-transparent text-center"
                        : "w-22 h-22 sm:w-24 sm:h-24 rounded-3xl bg-zinc-950 text-white shadow-2xl cursor-pointer active:scale-95 transition-transform"
                    )}
                    onClick={() => {
                      if (!isConsolidated) setIsConsolidated(true);
                    }}
                  >
                    {!isConsolidated ? (
                      <div className="flex flex-col items-center justify-center">
                        <ShieldCheck className="w-10 h-10 text-white" />
                      </div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4 }}
                        className="flex flex-col items-center justify-center"
                      >
                        {/* Shield Icon Top Badge */}
                        <div className="w-14 h-14 rounded-3xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 flex items-center justify-center shadow-lg mb-5">
                          <ShieldCheck className="w-7 h-7" />
                        </div>

                        {/* Strikethrough Original Aggregate Total */}
                        <div className="relative text-2xl sm:text-3xl font-bold text-zinc-400 dark:text-zinc-500">
                          <span>${totalRawBundle}</span>
                          <span className="absolute left-0 right-0 top-1/2 h-0.5 bg-amber-500 -translate-y-1/2 rounded" />
                        </div>

                        {/* Consolidated Discount Price */}
                        <div className="flex items-baseline justify-center gap-1.5 mt-1 text-zinc-950 dark:text-white">
                          <span className="text-4xl sm:text-5xl text-zinc-400 dark:text-zinc-500 font-light">
                            $
                          </span>
                          <span className="text-7xl sm:text-8xl md:text-9xl font-black tracking-tight">
                            {bundleDiscountTotal}
                          </span>
                          <span className="text-lg sm:text-2xl text-zinc-500 dark:text-zinc-400 font-normal">
                            /mo
                          </span>
                        </div>

                        {/* Savings Badge and Subtitle */}
                        <div className="flex flex-col sm:flex-row items-center gap-2.5 mt-5">
                          <span className="px-4 py-1.5 rounded-full bg-amber-400 text-amber-950 font-black text-xs sm:text-sm tracking-tight shadow-md">
                            {bundleSavingsBadgeText}
                          </span>
                          <span className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-semibold">
                            {bundleSubtitleText}
                          </span>
                        </div>

                        {/* High-Intent Bundle CTA Button */}
                        <button
                          type="button"
                          onClick={handleQuoteAction}
                          className="mt-8 h-13 sm:h-14 px-9 sm:px-11 py-3.5 sm:py-4 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white dark:bg-white dark:hover:bg-zinc-200 dark:text-zinc-950 font-extrabold text-base sm:text-lg shadow-2xl flex items-center gap-3 transition-colors cursor-pointer"
                        >
                          <span>Get your bundled quote</span>
                          <ArrowRight className="w-5 h-5" />
                        </button>
                      </motion.div>
                    )}
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default InsuranceAgencyHero;
