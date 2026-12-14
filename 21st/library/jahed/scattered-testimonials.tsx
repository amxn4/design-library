"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

const GOOGLE_SANS_FLEX_HREF =
  "https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght,ROND@6..144,400..900,0..100&display=swap";

const COMPONENT_THEME = {
  "--ease-spring": "cubic-bezier(0.22, 1, 0.36, 1)",
  "--bubble-coral-from": "#ff6a45",
  "--bubble-coral-to": "#e53e22",
  "--bubble-coral-shadow": "rgba(229, 62, 34, 0.28)",
  "--bubble-emerald-from": "#10b981",
  "--bubble-emerald-to": "#047857",
  "--bubble-emerald-shadow": "rgba(4, 120, 87, 0.26)",
  "--bubble-violet-from": "#8b5cf6",
  "--bubble-violet-to": "#6d28d9",
  "--bubble-violet-shadow": "rgba(109, 40, 217, 0.28)",
  fontFamily: '"Google Sans Flex", ui-sans-serif, system-ui, sans-serif',
  fontVariationSettings: '"ROND" 100',
} as React.CSSProperties;

const sectionVariants = cva(
  "relative mx-auto w-full max-w-[680px] select-none text-foreground antialiased",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        card: "rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-sm",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const bubbleVariants = cva(
  "relative rounded-[18px] px-4 py-2.5 text-[11.5px] font-semibold leading-[1.36] tracking-[-0.01em] transition-shadow duration-300",
  {
    variants: {
      bubbleTone: {
        coral:
          "text-white shadow-[0_12px_26px_-6px_var(--bubble-coral-shadow),inset_0_1px_0_rgba(255,255,255,0.32)] [background:linear-gradient(180deg,var(--bubble-coral-from)_0%,var(--bubble-coral-to)_100%)]",
        emerald:
          "text-white shadow-[0_12px_26px_-6px_var(--bubble-emerald-shadow),inset_0_1px_0_rgba(255,255,255,0.28)] [background:linear-gradient(180deg,var(--bubble-emerald-from)_0%,var(--bubble-emerald-to)_100%)]",
        violet:
          "text-white shadow-[0_12px_26px_-6px_var(--bubble-violet-shadow),inset_0_1px_0_rgba(255,255,255,0.28)] [background:linear-gradient(180deg,var(--bubble-violet-from)_0%,var(--bubble-violet-to)_100%)]",
        primary:
          "bg-primary text-primary-foreground shadow-md ring-1 ring-border/20",
        surface: "bg-card text-card-foreground border border-border shadow-sm",
      },
    },
    defaultVariants: {
      bubbleTone: "coral",
    },
  }
);

export interface TestimonialBubbleItem {
  id: string;
  name: string;
  avatar: string;
  message: string;
  /** Desktop top offset in px inside the 445px canvas */
  top: number;
  /** Desktop left offset in px (supports negative overhang) */
  left?: number;
  /** Desktop right offset in px (supports negative overhang) */
  right?: number;
  /** Rotation angle in degrees */
  rotate: number;
  /** Maximum width of the message bubble in px */
  maxWidth?: number;
  /** Resting opacity (lower bubbles fade into the bottom mist until hovered) */
  restOpacity?: number;
  /** Resting z-index relative to the z-10 bottom mist overlay */
  restZIndex?: number;
  /** Subtle ambient float duration in seconds */
  floatDuration?: number;
}

export interface SponsorAdConfig {
  brandName: string;
  badgeText: string;
  seoTitle: string;
  seoDescription: string;
  href: string;
  ctaLabel: string;
  ogImageUrl: string;
  logoUrl: string;
  mcpEndpoint?: string;
  liveMetaSourceUrl?: string;
}

export const DEFAULT_SPONSOR_AD: SponsorAdConfig = {
  brandName: "designs.here",
  badgeText: "Sponsored · Design MCP",
  seoTitle: "Design MCP server for Claude Code, Cursor and VS Code",
  seoDescription:
    "The designs.here MCP lets your AI coding agent find a design and put it straight into your project. Works with Claude Code, Cursor and VS Code.",
  href: "https://designs.here/mcp/?via=z9dqyuwktsuw",
  ctaLabel: "Open designs.here MCP",
  ogImageUrl: "https://cdn.21st.dev/assets/mirror/35/3591e0c4b08279a3fb82ff5385e06f697ea50012b87309a14843213c562dcbdc.png",
  logoUrl: "https://www.google.com/s2/favicons?domain=designs.here&sz=128",
  mcpEndpoint: "https://api.designs.here/mcp",
  liveMetaSourceUrl: "https://designs.here/mcp/",
};

export const DEFAULT_TESTIMONIAL_BUBBLES: TestimonialBubbleItem[] = [
  {
    id: "maya",
    name: "Maya",
    avatar:
      "https://cdn.21st.dev/assets/mirror/c2/c23f2ba97fb0c2ca85cd67d33ee40cb965d56487d4f5b39ad200c06d8ee86585.jpg",
    message:
      "Claude nails the backend logic, yet every UI screen still looks like a generic template.",
    top: 24,
    left: -14,
    rotate: -6.5,
    maxWidth: 218,
    restOpacity: 1,
    restZIndex: 15,
    floatDuration: 5.4,
  },
  {
    id: "devon",
    name: "Devon",
    avatar:
      "https://cdn.21st.dev/assets/mirror/3c/3c9dd8771a3939d6f6c8dc72973739f88a0c89894afbd126d1ea9a0ed766c796.jpg",
    message:
      "I spend two hours prompting Cursor to fix spacing, typography, and shadows—and it still feels off.",
    top: 18,
    right: -22,
    rotate: 9.5,
    maxWidth: 228,
    restOpacity: 1,
    restZIndex: 15,
    floatDuration: 6.2,
  },
  {
    id: "priya",
    name: "Priya",
    avatar:
      "https://cdn.21st.dev/assets/mirror/2d/2d346239a9deb290965e05b96bd447f20144b906fd55cf24420dd29004d998dc.jpg",
    message:
      "My coding agent invents five different button styles across three pages. Zero visual consistency.",
    top: 108,
    left: 92,
    rotate: 8.5,
    maxWidth: 228,
    restOpacity: 0.98,
    restZIndex: 14,
    floatDuration: 5.8,
  },
  {
    id: "lucas",
    name: "Lucas",
    avatar:
      "https://cdn.21st.dev/assets/mirror/ba/ba7dfb6a6f1840bc35e7eac614f28a7efce75b7beb3f6920ee744b1e5876ed60.jpg",
    message:
      "Why does every AI-built dashboard default to the exact same purple gradient?",
    top: 174,
    right: -18,
    rotate: 0,
    maxWidth: 218,
    restOpacity: 0.94,
    restZIndex: 13,
    floatDuration: 6.6,
  },
  {
    id: "chloe",
    name: "Chloe",
    avatar:
      "https://cdn.21st.dev/assets/mirror/a0/a0e13e77004796121fbf25d4497706fcfa0633384510ad9b70300bb628ea8ae3.jpg",
    message:
      "I know what sharp product design looks like, I just can't describe every micro-interaction in a prompt fast enough.",
    top: 204,
    left: -32,
    rotate: -5.5,
    maxWidth: 236,
    restOpacity: 0.78,
    restZIndex: 8,
    floatDuration: 5.9,
  },
  {
    id: "noah",
    name: "Noah",
    avatar:
      "https://cdn.21st.dev/assets/mirror/b7/b77e19463e807c015c5a36033517eac0bc6f8f91dd36ab58677033efba7988a9.jpg",
    message:
      "Honestly, translating Figma frames into VS Code by hand kills our sprint speed. Half the hover states get missed.",
    top: 248,
    left: 330,
    rotate: 0,
    maxWidth: 236,
    restOpacity: 0.68,
    restZIndex: 7,
    floatDuration: 6.4,
  },
  {
    id: "hannah",
    name: "Hannah",
    avatar:
      "https://cdn.21st.dev/assets/mirror/ae/aef29470beca820035a5a3a671f698435e28241c70e34bb06fdf03878966bc96.jpg",
    message:
      "Every time I ask for a clean billing table or dialog, the layout breaks on mobile.",
    top: 344,
    left: 16,
    rotate: 15.5,
    maxWidth: 220,
    restOpacity: 0.42,
    restZIndex: 5,
    floatDuration: 5.5,
  },
  {
    id: "kenji",
    name: "Kenji",
    avatar:
      "https://cdn.21st.dev/assets/mirror/7d/7dbf7c742bc8be88f088ced5955485714c40c7cdef2d687c9f5b3786618af5e9.jpg",
    message:
      "We just want real, production-grade UI craft plugged directly into our coding agent.",
    top: 380,
    right: -10,
    rotate: -8.5,
    maxWidth: 224,
    restOpacity: 0.36,
    restZIndex: 5,
    floatDuration: 6.1,
  },
];

export interface PainPointTestimonialsProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof sectionVariants>,
    VariantProps<typeof bubbleVariants> {
  asChild?: boolean;
  /** Top banner question */
  heading?: string;
  /** Bottom card main reassurance heading */
  ctaHeading?: string;
  /** Subheading above the CTA button */
  ctaSubheading?: string;
  /** Primary button label */
  ctaLabel?: string;
  /** Optional custom click handler (runs alongside opening the ad modal) */
  onCtaClick?: () => void;
  /** Array of scattered pain-point messages */
  items?: TestimonialBubbleItem[];
  /** Sponsor ad configuration shown inside the modal on button click */
  sponsorAd?: SponsorAdConfig;
  /** Renders subtle 3-column architectural hairline extensions top & bottom */
  showGridExtensions?: boolean;
}

function useGoogleSansFlexFont() {
  React.useEffect(() => {
    if (typeof document === "undefined") return;
    const id = "google-sans-flex-rounded-font";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = GOOGLE_SANS_FLEX_HREF;
    document.head.appendChild(link);
  }, []);
}

function AvatarBadge({ name, src }: { name: string; src: string }) {
  const [imgError, setImgError] = React.useState(false);

  return (
    <div className="flex shrink-0 flex-col items-center">
      <div className="relative h-[34px] w-[34px] overflow-hidden rounded-full border border-border bg-muted shadow-xs">
        {!imgError ? (
          <img
            src={src}
            alt={name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[11px] font-bold text-muted-foreground">
            {name.slice(0, 1)}
          </span>
        )}
      </div>
      <span className="mt-1 text-[10px] font-bold leading-none text-muted-foreground">
        {name}
      </span>
    </div>
  );
}

function DesignsHereLogo({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = React.useState(false);

  if (!failed && src) {
    return (
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        className="h-7 w-7 rounded-lg border border-border bg-background object-contain p-0.5 shadow-2xs"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#e53e22] text-xs font-extrabold text-white shadow-2xs"
    >
      d.
    </span>
  );
}

interface SponsorAdModalProps {
  open: boolean;
  onClose: () => void;
  ad: SponsorAdConfig;
}

function SponsorAdModal({ open, onClose, ad }: SponsorAdModalProps) {
  const [meta, setMeta] = React.useState({
    title: ad.seoTitle,
    description: ad.seoDescription,
    ogImage: ad.ogImageUrl,
    logo: ad.logoUrl,
  });
  const [ogFailed, setOgFailed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  // Hydrate authentic live OG image, logo, and SEO metadata from designs.here/mcp/
  React.useEffect(() => {
    if (!ad.liveMetaSourceUrl) return;
    let active = true;

    fetch(
      `https://api.microlink.io/?url=${encodeURIComponent(ad.liveMetaSourceUrl)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload?.data) return;
        const data = payload.data;
        setMeta((prev) => ({
          title: data.title || prev.title,
          description: data.description || prev.description,
          ogImage: data.image?.url || prev.ogImage,
          logo: data.logo?.url || prev.logo,
        }));
        if (data.image?.url) setOgFailed(false);
      })
      .catch(() => {
        // Keep verified fallback metadata seamlessly
      });

    return () => {
      active = false;
    };
  }, [ad.liveMetaSourceUrl]);

  React.useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const handleCopyEndpoint = async () => {
    if (!ad.mcpEndpoint) return;
    try {
      await navigator.clipboard.writeText(ad.mcpEndpoint);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in sandbox iframe
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sponsor-ad-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/75 p-4 backdrop-blur-md"
          style={COMPONENT_THEME}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[460px] overflow-hidden rounded-[26px] border border-border bg-card text-card-foreground shadow-2xl"
          >
            {/* Top Brand Bar */}
            <div className="flex items-center justify-between border-b border-border/80 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <DesignsHereLogo src={meta.logo} alt={`${ad.brandName} logo`} />
                <div className="flex flex-col">
                  <span className="text-[13px] font-extrabold leading-tight tracking-[-0.02em] text-foreground">
                    {ad.brandName}
                  </span>
                  <span className="text-[10.5px] font-semibold text-muted-foreground">
                    {ad.badgeText}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close advertisement"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border/80 bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* OG Image Showcase (Clickable to Affiliate Link) */}
            <a
              href={ad.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-[1200/630] w-full overflow-hidden border-b border-border/80 bg-muted"
            >
              {!ogFailed ? (
                <img
                  src={meta.ogImage}
                  alt={meta.title}
                  onError={() => setOgFailed(true)}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#ff6a45] via-[#e53e22] to-[#9f1d14] p-6 text-white">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold backdrop-blur-xs">
                      <Sparkles className="h-3.5 w-3.5" />
                      designs.here / mcp
                    </span>
                    <span className="rounded-full border border-white/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                      MCP Server
                    </span>
                  </div>
                  <div>
                    <p className="text-[22px] font-extrabold leading-tight tracking-[-0.03em]">
                      Good designs. Yours to use.
                    </p>
                    <p className="mt-1.5 text-[12px] font-semibold text-white/85">
                      Claude Code · Cursor · VS Code
                    </p>
                  </div>
                </div>
              )}

              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-background/90 px-2.5 py-1 text-[10.5px] font-bold text-foreground shadow-sm backdrop-blur-xs">
                designs.here
                <ArrowUpRight className="h-3 w-3" />
              </span>
            </a>

            {/* SEO Title, Description & Actions */}
            <div className="p-5">
              <h4
                id="sponsor-ad-title"
                className="text-[18px] font-extrabold leading-[1.25] tracking-[-0.025em] text-foreground"
              >
                {meta.title}
              </h4>
              <p className="mt-2 text-[13px] font-medium leading-[1.5] text-muted-foreground">
                {meta.description}
              </p>

              {ad.mcpEndpoint && (
                <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-border bg-muted/60 px-3.5 py-2">
                  <div className="flex min-w-0 items-center gap-2 text-[11.5px] font-bold text-foreground">
                    <Terminal className="h-3.5 w-3.5 shrink-0 text-[#e53e22]" />
                    <span className="truncate font-mono text-[11px]">
                      {ad.mcpEndpoint}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEndpoint}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-background px-2.5 py-1 text-[11px] font-bold text-foreground shadow-2xs ring-1 ring-border transition-colors hover:bg-accent"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy MCP
                      </>
                    )}
                  </button>
                </div>
              )}

              <div className="mt-5 flex items-center gap-2.5">
                <a
                  href={ad.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#e53e22] px-5 py-3 text-[13px] font-extrabold text-white shadow-[0_10px_24px_-6px_rgba(229,62,34,0.45)] transition-all duration-200 hover:bg-[#d4351a] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <span>{ad.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-full border border-border bg-background px-4 py-3 text-[12.5px] font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const PainPointTestimonials = React.forwardRef<
  HTMLElement,
  PainPointTestimonialsProps
>(
  (
    {
      className,
      variant,
      bubbleTone = "coral",
      asChild = false,
      style,
      heading = "Still shipping generic AI interfaces?",
      ctaHeading = "Give your agent real taste",
      ctaSubheading = "Plug production-crafted UI designs directly into Claude Code, Cursor & VS Code.",
      ctaLabel = "Connect designs.here MCP",
      onCtaClick,
      items = DEFAULT_TESTIMONIAL_BUBBLES,
      sponsorAd = DEFAULT_SPONSOR_AD,
      showGridExtensions = true,
      ...props
    },
    ref
  ) => {
    useGoogleSansFlexFont();

    const Comp = asChild ? Slot : "section";
    const shouldReduceMotion = useReducedMotion();
    const [activeId, setActiveId] = React.useState<string | null>(null);
    const [adOpen, setAdOpen] = React.useState(false);

    const handleButtonClick = () => {
      setAdOpen(true);
      onCtaClick?.();
    };

    return (
      <>
        <Comp
          ref={ref}
          aria-label={heading}
          className={cn(sectionVariants({ variant }), className)}
          style={{ ...COMPONENT_THEME, ...style }}
          {...props}
        >
          {/* Optional Top 3-Column Architectural Grid Lead-In */}
          {showGridExtensions && (
            <div
              aria-hidden="true"
              className="grid h-7 w-full grid-cols-3 divide-x divide-border/70 border-x border-border/70 [mask-image:linear-gradient(to_bottom,transparent,black)]"
            >
              <div />
              <div />
              <div />
            </div>
          )}

          {/* Top Question Header Band */}
          <div className="relative z-20 border border-border/80 bg-background px-6 py-5 text-center">
            <h2 className="text-[23px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[28px]">
              {heading}
            </h2>
          </div>

          {/* Middle Scattered Chat Field over 3-Column Hairline Grid */}
          <div className="relative mx-[-44px] overflow-hidden px-[44px]">
            <div className="relative w-full border-x border-border/70 bg-background">
              {/* 3-Column Architectural Grid Backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid grid-cols-3 divide-x divide-border/70"
              >
                <div />
                <div />
                <div />
              </div>

              {/* Desktop & Tablet 1:1 Scattered Tilted Canvas */}
              <div className="relative hidden h-[445px] w-full sm:block">
                {items.map((item, index) => {
                  const isActive = activeId === item.id;
                  const restOpacity = item.restOpacity ?? 1;
                  const restZIndex = item.restZIndex ?? 12;

                  return (
                    <motion.div
                      key={item.id}
                      tabIndex={0}
                      role="article"
                      aria-label={`Message from ${item.name}: ${item.message}`}
                      onMouseEnter={() => setActiveId(item.id)}
                      onMouseLeave={() => setActiveId(null)}
                      onFocus={() => setActiveId(item.id)}
                      onBlur={() => setActiveId(null)}
                      initial={
                        shouldReduceMotion
                          ? { opacity: restOpacity, rotate: item.rotate }
                          : {
                              opacity: 0,
                              y: 22,
                              scale: 0.95,
                              rotate: item.rotate * 1.25,
                            }
                      }
                      whileInView={{
                        opacity: isActive ? 1 : restOpacity,
                        y: 0,
                        scale: isActive ? 1.035 : 1,
                        rotate: isActive ? item.rotate * 0.45 : item.rotate,
                      }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.55,
                        delay: isActive ? 0 : index * 0.055,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={{
                        top: `${item.top}px`,
                        ...(item.left !== undefined
                          ? { left: `${item.left}px` }
                          : {}),
                        ...(item.right !== undefined
                          ? { right: `${item.right}px` }
                          : {}),
                        zIndex: isActive ? 30 : restZIndex,
                      }}
                      className="group absolute cursor-default rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <motion.div
                        animate={
                          shouldReduceMotion || isActive
                            ? { y: 0 }
                            : { y: [0, -4, 0] }
                        }
                        transition={{
                          duration: item.floatDuration ?? 5.8,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: index * 0.3,
                        }}
                        className="flex items-start gap-2"
                      >
                        <AvatarBadge name={item.name} src={item.avatar} />
                        <div
                          style={{ maxWidth: `${item.maxWidth ?? 225}px` }}
                          className={cn(
                            bubbleVariants({ bubbleTone }),
                            isActive && "shadow-lg"
                          )}
                        >
                          {item.message}
                        </div>
                      </motion.div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Mobile Responsive Tilted Stream (< 640px) */}
              <div className="relative flex flex-col gap-4 px-3 py-7 sm:hidden">
                {items.slice(0, 6).map((item, index) => {
                  const mobileTilt =
                    index % 2 === 0
                      ? Math.max(-4, Math.min(4, item.rotate))
                      : Math.max(-4, Math.min(4, item.rotate || 2.5));

                  return (
                    <motion.div
                      key={item.id}
                      initial={
                        shouldReduceMotion
                          ? { opacity: item.restOpacity ?? 1 }
                          : { opacity: 0, y: 14 }
                      }
                      whileInView={{ opacity: item.restOpacity ?? 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.45, delay: index * 0.05 }}
                      style={{
                        transform: `rotate(${mobileTilt}deg)`,
                        zIndex: item.restZIndex ?? 12,
                      }}
                      className={cn(
                        "flex items-start gap-2.5",
                        index % 2 === 1 ? "self-end" : "self-start"
                      )}
                    >
                      <AvatarBadge name={item.name} src={item.avatar} />
                      <div
                        className={cn(
                          bubbleVariants({ bubbleTone }),
                          "max-w-[235px]"
                        )}
                      >
                        {item.message}
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Bottom Atmospheric Mist Fade */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-background via-background/85 to-transparent"
              />
            </div>
          </div>

          {/* Bottom Reassurance & CTA Band */}
          <div className="relative z-20 border border-border/80 bg-background px-6 py-9 text-center">
            <h3 className="text-[23px] font-extrabold tracking-[-0.03em] text-foreground sm:text-[27px]">
              {ctaHeading}
            </h3>
            {ctaSubheading && (
              <p className="mx-auto mt-1.5 max-w-[440px] text-[13px] font-semibold text-muted-foreground sm:text-[13.5px]">
                {ctaSubheading}
              </p>
            )}

            {ctaLabel && (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={handleButtonClick}
                  className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#e53e22] px-5 py-2.5 text-[13px] font-extrabold text-white shadow-[0_10px_24px_-6px_rgba(229,62,34,0.42)] transition-all duration-200 hover:bg-[#d4351a] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <span>{ctaLabel}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            )}
          </div>

          {/* Optional Bottom 3-Column Architectural Grid Lead-Out */}
          {showGridExtensions && (
            <div
              aria-hidden="true"
              className="grid h-7 w-full grid-cols-3 divide-x divide-border/70 border-x border-border/70 [mask-image:linear-gradient(to_top,transparent,black)]"
            >
              <div />
              <div />
              <div />
            </div>
          )}
        </Comp>

        {/* Interactive designs.here MCP Sponsored Ad Modal */}
        <SponsorAdModal
          open={adOpen}
          onClose={() => setAdOpen(false)}
          ad={sponsorAd}
        />
      </>
    );
  }
);

PainPointTestimonials.displayName = "PainPointTestimonials";

export { PainPointTestimonials, sectionVariants, bubbleVariants };