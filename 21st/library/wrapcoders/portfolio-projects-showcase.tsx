"use client";

import { useState, useId } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Sparkles, Check } from "lucide-react";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Portable inline class name combiner adhering to 21st.dev guidelines.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/* ==========================================================================
   TYPES & INTERFACES
   ========================================================================== */

export interface ProjectPreviewContent {
  tagline?: string;
  headline?: string;
  authorName?: string;
  authorRole?: string;
  avatarUrl?: string;
  badgeText?: string;
  ctaText?: string;
  cardTitle1?: string;
  cardDesc1?: string;
  cardTitle2?: string;
  cardDesc2?: string;
  statsValue?: string;
  statsLabel?: string;
  accentColor?: string;
}

export interface ProjectItem {
  id: string | number;
  title: string;
  indexLabel?: string;
  category?: string;
  description?: string;
  tags?: string[];
  link?: string;
  previewImage?: string;
  previewContent?: ProjectPreviewContent;
}

export interface FeaturedProject {
  badge?: string;
  title: string;
  description: string;
  link?: string;
  linkText?: string;
  clockTime?: string;
  clockTemperature?: string;
  previewType?: "clock" | "image" | "custom";
  imageUrl?: string;
}

export interface PortfolioProjectsShowcaseProps {
  eyebrow?: string;
  eyebrowLink?: string;
  title?: string;
  subtitle?: string;
  featuredProject?: FeaturedProject;
  projects?: ProjectItem[];
  defaultActiveIndex?: number;
  referralUrl?: string;
  viewAllText?: string;
  showReferralFooter?: boolean;
  className?: string;
  onProjectClick?: (project: ProjectItem) => void;
  onFeaturedClick?: (featured: FeaturedProject) => void;
}

/* ==========================================================================
   DEFAULT MOCK DATA MATCHING portfolio-component.png 1:1
   ========================================================================== */

export const DEFAULT_FEATURED_PROJECT: FeaturedProject = {
  badge: "Featured",
  title: "Figma Clock",
  description:
    "A modern and user-friendly Medicare app UI designed for seamless healthcare managemen.",
  clockTime: "7:08",
  clockTemperature: "02°",
  link: "#",
  linkText: "View project on 21st.dev",
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: "01",
    title: "Framer Portfolio",
    indexLabel: "(01)",
    category: "Web Design & Development",
    description: "Crafting pixel-perfect experiences for modern digital artisans.",
    tags: ["Framer", "React", "Portfolio"],
    link: "#",
    previewContent: {
      tagline: "Crafting Pixel-Perfect Experiences",
      headline: "Meet the Expert Web Designer",
      authorName: "Alex Vance",
      authorRole: "Creative Director",
      avatarUrl: "https://cdn.21st.dev/assets/mirror/cb/cbfa113079743f0fdc7e59923f73376615a223a2eeec479012867588b4ecb46c.jpg",
      badgeText: "Available for Q1",
      ctaText: "• Get In Touch",
      cardTitle1: "UI/UX Design",
      cardDesc1: "User experience & high-fidelity interface systems.",
      cardTitle2: "Ecommerce Store",
      cardDesc2: "High-converting headless digital storefronts.",
      accentColor: "#10B981",
    },
  },
  {
    id: "02",
    title: "Sales & Consulting",
    indexLabel: "(02)",
    category: "Enterprise Strategy",
    description: "Intelligence engine driving enterprise growth and revenue acceleration.",
    tags: ["B2B SaaS", "Analytics", "CRM"],
    link: "#",
    previewContent: {
      tagline: "Accelerate Enterprise Revenue",
      headline: "Sales Intelligence Platform",
      authorName: "Marcus Sterling",
      authorRole: "VP of Growth",
      badgeText: "+284% ARR Growth",
      ctaText: "• Book Demo",
      statsValue: "$18.4M",
      statsLabel: "Pipeline Generated",
      cardTitle1: "Deal Velocity",
      cardDesc1: "42% faster close cycle across enterprise accounts.",
      cardTitle2: "Lead Scoring",
      cardDesc2: "AI-driven real-time intent prioritization.",
      accentColor: "#3B82F6",
    },
  },
  {
    id: "03",
    title: "Recruitment Agency",
    indexLabel: "(03)",
    category: "Talent Platform",
    description: "Connecting top 1% technology leaders with transformative teams.",
    tags: ["HR Tech", "Ecosystem", "Talent"],
    link: "#",
    previewContent: {
      tagline: "Top 1% Global Tech Talent",
      headline: "Modern Hiring Ecosystem",
      authorName: "Elena Rostova",
      authorRole: "Head of Talent",
      badgeText: "98% Match Rate",
      ctaText: "• Hire Talent",
      statsValue: "5,400+",
      statsLabel: "Vetted Engineers",
      cardTitle1: "48h Placement",
      cardDesc1: "Rapid screening and direct technical interviews.",
      cardTitle2: "Global Payroll",
      cardDesc2: "Compliant onboarding across 120+ countries.",
      accentColor: "#8B5CF6",
    },
  },
  {
    id: "04",
    title: "Framer Digital Store",
    indexLabel: "(04)",
    category: "E-Commerce",
    description: "Curated collection of award-winning digital design assets and templates.",
    tags: ["Storefront", "Digital Goods", "Stripe"],
    link: "#",
    previewContent: {
      tagline: "Next-Gen Design System & Assets",
      headline: "Framer Marketplace UI Kit",
      authorName: "Soren Kjaer",
      authorRole: "Design Systems Lead",
      badgeText: "Version 4.2 Out",
      ctaText: "• Explore Kits",
      statsValue: "120+ Components",
      statsLabel: "Production Ready",
      cardTitle1: "Instant Copy",
      cardDesc1: "One-click paste straight into Framer or Figma.",
      cardTitle2: "Lifetime Updates",
      cardDesc2: "Includes dark theme and responsive auto-layout.",
      accentColor: "#EC4899",
    },
  },
  {
    id: "05",
    title: "Advertising Agency",
    indexLabel: "(05)",
    category: "Creative Production",
    description: "Global brand campaigns engineered to captivate and convert at scale.",
    tags: ["Brand Film", "Motion 3D", "Campaign"],
    link: "#",
    previewContent: {
      tagline: "Award-Winning Creative Direction",
      headline: "Global Brand Campaigns",
      authorName: "Devon Chen",
      authorRole: "Executive Producer",
      badgeText: "Cannes Lion 2025",
      ctaText: "• Watch Reel",
      statsValue: "2.4B+",
      statsLabel: "Global Impressions",
      cardTitle1: "Cinematic 3D",
      cardDesc1: "Photo-real CGI and interactive web experiences.",
      cardTitle2: "Viral Strategy",
      cardDesc2: "Cross-platform storytelling that drives conversation.",
      accentColor: "#F59E0B",
    },
  },
];

/* ==========================================================================
   SUB-COMPONENTS
   ========================================================================== */

/**
 * Hand-drawn ribbon loop SVG flourish matching portfolio-component.png
 */
export function RibbonLoopIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("w-6 h-6 inline-block text-foreground shrink-0", className)}
      aria-hidden="true"
    >
      <path
        d="M3.2 16.8C4.2 10.2 8.8 4.6 14.2 4.5C19.2 4.4 22.8 7.4 21.8 12.8C20.8 17.2 16.5 17.8 13.6 15.2C10.8 12.6 12.6 6.8 17.4 5.8C21.2 5.0 24.2 7.6 24.6 11.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.8 12.0L24.6 12.4L25.2 10.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Photorealistic 3D Digital Clock with Orange Matte Top & Metallic Rotary Dial Knob.
 * Fills 75-80% of container area with tight bounding box and refined isometric geometry.
 */
export function FigmaClock3D({
  time = "7:08",
  temperature = "02°",
  className,
}: {
  time?: string;
  temperature?: string;
  className?: string;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const id = useId();

  return (
    <div
      className={cn(
        "relative w-full aspect-[4/3] flex items-center justify-center select-none cursor-pointer",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      role="img"
      aria-label={`3D Figma Clock showing time ${time} and ${temperature}`}
    >
      <motion.div
        className="w-full h-full flex items-center justify-center"
        animate={{
          y: isHovered ? -5 : 0,
          rotateX: isHovered ? 2 : 0,
          rotateY: isHovered ? -3 : 0,
        }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        style={{ perspective: 1200 }}
      >
        <svg
          viewBox="60 40 370 295"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full overflow-visible drop-shadow-xl"
        >
          <defs>
            {/* Ground shadow radial gradients */}
            <radialGradient
              id={`${id}-ground-shadow`}
              cx="45%"
              cy="50%"
              r="55%"
              fx="38%"
              fy="45%"
            >
              <stop offset="0%" stopColor="#0F172A" stopOpacity="0.48" />
              <stop offset="50%" stopColor="#1E293B" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#475569" stopOpacity="0" />
            </radialGradient>

            {/* Top vibrant matte orange gradient */}
            <linearGradient
              id={`${id}-top-orange`}
              x1="90"
              y1="45"
              x2="280"
              y2="155"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FF7024" />
              <stop offset="50%" stopColor="#FF6014" />
              <stop offset="100%" stopColor="#E64805" />
            </linearGradient>

            {/* Top orange bevel specular highlights */}
            <linearGradient
              id={`${id}-top-bevel`}
              x1="70"
              y1="90"
              x2="280"
              y2="90"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFA670" />
              <stop offset="100%" stopColor="#D9480B" />
            </linearGradient>

            {/* Silver metallic front casing */}
            <linearGradient
              id={`${id}-silver-front`}
              x1="65"
              y1="120"
              x2="175"
              y2="285"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F1F4F8" />
              <stop offset="40%" stopColor="#DEE4EC" />
              <stop offset="100%" stopColor="#B4BDCA" />
            </linearGradient>

            {/* Silver metallic right side casing */}
            <linearGradient
              id={`${id}-silver-right`}
              x1="175"
              y1="160"
              x2="295"
              y2="285"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#C0C9D5" />
              <stop offset="50%" stopColor="#A2ACB9" />
              <stop offset="100%" stopColor="#838D9B" />
            </linearGradient>

            {/* Dark LED screen glass */}
            <linearGradient
              id={`${id}-screen-bg`}
              x1="78"
              y1="130"
              x2="162"
              y2="265"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#080B10" />
              <stop offset="100%" stopColor="#121620" />
            </linearGradient>

            {/* Glass specular diagonal reflection sheen */}
            <linearGradient
              id={`${id}-screen-sheen`}
              x1="78"
              y1="130"
              x2="162"
              y2="210"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
              <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>

            {/* Rotary knob brushed steel cylinder */}
            <linearGradient
              id={`${id}-knob-side`}
              x1="240"
              y1="170"
              x2="290"
              y2="225"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#E4E9EF" />
              <stop offset="25%" stopColor="#909BA9" />
              <stop offset="55%" stopColor="#F5F8FC" />
              <stop offset="85%" stopColor="#76818E" />
              <stop offset="100%" stopColor="#CBD2DB" />
            </linearGradient>

            {/* Rotary knob outer circular face */}
            <radialGradient
              id={`${id}-knob-face`}
              cx="45%"
              cy="40%"
              r="60%"
              fx="40%"
              fy="35%"
            >
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="30%" stopColor="#DDE3EB" />
              <stop offset="70%" stopColor="#A4AEBC" />
              <stop offset="100%" stopColor="#6D7785" />
            </radialGradient>

            {/* Shadow filters */}
            <filter id={`${id}-ground-blur`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="16" />
            </filter>
            <filter id={`${id}-contact-blur`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="8" />
            </filter>
            <filter id={`${id}-knob-shadow-blur`} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="5" />
            </filter>
          </defs>

          {/* 1. Ground Drop Shadow (cast towards bottom right) */}
          <path
            d="M 115 285 C 175 325 260 345 350 328 C 430 310 460 265 450 230 C 440 205 355 195 280 210 C 210 224 125 265 115 285 Z"
            fill={`url(#${id}-ground-shadow)`}
            filter={`url(#${id}-ground-blur)`}
            opacity="0.9"
          />

          {/* Contact ambient shadow at base */}
          <path
            d="M 85 235 L 175 285 L 295 230 L 205 180 Z"
            fill="#0F172A"
            opacity="0.38"
            filter={`url(#${id}-contact-blur)`}
          />

          {/* 2. Clock Metallic Front Face */}
          <path
            d="M 85 132 
               L 175 180 
               L 175 276 
               Q 175 284 167 279 
               L 93 238 
               Q 85 233 85 225 
               Z"
            fill={`url(#${id}-silver-front)`}
          />

          {/* 3. Clock Metallic Right Face */}
          <path
            d="M 175 180 
               L 295 125 
               L 295 220 
               Q 295 228 287 232 
               L 183 281 
               Q 175 284 175 276 
               Z"
            fill={`url(#${id}-silver-right)`}
          />

          {/* Corner bevel highlight line */}
          <path
            d="M 175 180 L 175 278"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeOpacity="0.55"
          />

          {/* 4. Orange Top Cap Structure */}
          {/* Front orange band */}
          <path
            d="M 85 105 
               L 175 154 
               L 175 180 
               L 85 132 
               Z"
            fill="#FF6014"
          />

          {/* Right orange band */}
          <path
            d="M 175 154 
               L 295 100 
               L 295 125 
               L 175 180 
               Z"
            fill="#D94C10"
          />

          {/* Top isometric orange plate with chamfered corners */}
          <path
            d="M 205 52 
               Q 210 49 216 52 
               L 292 95 
               Q 297 98 293 102 
               L 179 152 
               Q 175 154 171 152 
               L 89 107 
               Q 84 104 88 100 
               Z"
            fill={`url(#${id}-top-orange)`}
          />

          {/* Top plate specular perimeter highlight */}
          <path
            d="M 88 102 L 206 52 L 293 96"
            stroke="#FFA875"
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* 5. Front Face Dark LED Display Screen */}
          <g>
            {/* Screen outer dark bezel */}
            <path
              d="M 94 142 
                 L 166 182 
                 L 166 268 
                 L 94 228 
                 Z"
              fill="#06080D"
              rx="8"
            />

            {/* Screen inner obsidian glass */}
            <path
              d="M 96 144 
                 L 164 180 
                 L 164 265 
                 L 96 226 
                 Z"
              fill={`url(#${id}-screen-bg)`}
            />

            {/* Glass specular diagonal reflection sheen */}
            <path
              d="M 96 144 
                 L 164 180 
                 L 164 216 
                 L 96 176 
                 Z"
              fill={`url(#${id}-screen-sheen)`}
            />

            {/* Digital LED Clock Time "7:08" */}
            <g
              transform="matrix(0.92 0.52 -0.02 0.88 28 20)"
              className="text-white fill-white select-none"
            >
              {/* Digit 7 */}
              <text
                x="94"
                y="172"
                fontFamily="'Geist Mono', 'SF Mono', 'Courier New', monospace"
                fontSize="44"
                fontWeight="700"
                letterSpacing="1"
                fill="#FFFFFF"
                style={{
                  filter: "drop-shadow(0px 0px 4px rgba(255,255,255,0.9))",
                }}
              >
                7
              </text>

              {/* Pulsing Colon : */}
              <motion.text
                x="120"
                y="170"
                fontFamily="'Geist Mono', 'SF Mono', 'Courier New', monospace"
                fontSize="42"
                fontWeight="700"
                fill="#FFFFFF"
                animate={{ opacity: [1, 0.35, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                style={{
                  filter: "drop-shadow(0px 0px 4px rgba(255,255,255,0.9))",
                }}
              >
                :
              </motion.text>

              {/* Digits 08 */}
              <text
                x="134"
                y="172"
                fontFamily="'Geist Mono', 'SF Mono', 'Courier New', monospace"
                fontSize="44"
                fontWeight="700"
                letterSpacing="1"
                fill="#FFFFFF"
                style={{
                  filter: "drop-shadow(0px 0px 4px rgba(255,255,255,0.9))",
                }}
              >
                08
              </text>

              {/* Battery level indicator icon */}
              <g transform="translate(122, 190)" opacity="0.9">
                <rect
                  x="0"
                  y="0"
                  width="13"
                  height="6.5"
                  rx="1"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="0.9"
                />
                <rect x="13.5" y="1.8" width="1.2" height="3" rx="0.5" fill="#FFFFFF" />
                <rect x="1.8" y="1.5" width="4" height="3.5" rx="0.5" fill="#10B981" />
                <rect x="6.8" y="1.5" width="4" height="3.5" rx="0.5" fill="#10B981" />
              </g>

              {/* Temperature / Indicator Text "02°" */}
              <text
                x="142"
                y="196"
                fontFamily="'Geist Mono', 'SF Mono', monospace"
                fontSize="12"
                fontWeight="600"
                fill="#FFFFFF"
                opacity="0.9"
              >
                {temperature}
              </text>
            </g>
          </g>

          {/* 6. Metallic Rotary Dial Knob (projecting from right side) */}
          <g>
            {/* Knob cast shadow on right metallic wall */}
            <ellipse
              cx="250"
              cy="215"
              rx="24"
              ry="30"
              transform="rotate(18 250 215)"
              fill="#1F2630"
              opacity="0.55"
              filter={`url(#${id}-knob-shadow-blur)`}
            />

            {/* Cylinder body projecting outwards */}
            <path
              d="M 242 178 
                 L 280 196 
                 L 280 248 
                 L 242 230 
                 Z"
              fill={`url(#${id}-knob-side)`}
            />

            {/* Cylinder edge bevels */}
            <path
              d="M 242 178 L 280 196"
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeOpacity="0.65"
            />
            <path
              d="M 242 230 L 280 248"
              stroke="#343C48"
              strokeWidth="1"
            />

            {/* Knob Outer Face (Machined Aluminum Dial Cap) */}
            <motion.g
              animate={{ rotate: isHovered ? 28 : 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
              style={{ transformOrigin: "280px 222px" }}
            >
              {/* Outer dial rim ellipse */}
              <ellipse
                cx="280"
                cy="222"
                rx="19"
                ry="26"
                transform="rotate(-15 280 222)"
                fill={`url(#${id}-knob-face)`}
                stroke="#687280"
                strokeWidth="1.5"
              />

              {/* Inner concentric ring highlight */}
              <ellipse
                cx="280"
                cy="222"
                rx="14"
                ry="20"
                transform="rotate(-15 280 222)"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="0.9"
                strokeOpacity="0.55"
              />

              {/* Rotary position indicator notch */}
              <line
                x1="277"
                y1="204"
                x2="283"
                y2="213"
                stroke="#1E293B"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </motion.g>
          </g>
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * High-End Floating Device Mockup:
 * Titanium / Silver Aluminum Bezel (`bg-gradient-to-tr from-[#9BA4B2] via-[#E2E6EC] to-[#8892A0]`),
 * rounded-[22px], layered drop shadow, dark OLED screen UI matching portfolio-component.png 1:1.
 */
export function FloatingDeviceMockup({
  project,
  referralUrl = "#",
  className,
}: {
  project: ProjectItem;
  referralUrl?: string;
  className?: string;
}) {
  const content = project.previewContent;
  const accent = content?.accentColor || "#10B981";

  return (
    <div
      className={cn(
        "w-[310px] sm:w-[335px] lg:w-[355px] aspect-[16/11.5]",
        "rounded-[22px] p-[6px] sm:p-[7px]",
        "bg-gradient-to-tr from-[#9BA4B2] via-[#E2E6EC] to-[#8892A0]",
        "shadow-[0_30px_70px_-10px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.7)]",
        "select-none overflow-hidden",
        className
      )}
    >
      {/* Inner Screen Display with camera pinhole */}
      <div className="w-full h-full rounded-[16px] bg-[#090C12] text-white p-3 sm:p-3.5 overflow-hidden relative flex flex-col justify-between border border-neutral-800/90 shadow-inner">
        {project.previewImage ? (
          <img
            src={project.previewImage}
            alt={project.title}
            className="w-full h-full object-cover rounded-lg"
          />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={project.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="w-full h-full flex flex-col justify-between"
            >
              {/* Screen Top Navigation Bar */}
              <div className="flex items-center justify-between border-b border-neutral-800/70 pb-2">
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full inline-block"
                    style={{ backgroundColor: accent }}
                  />
                  <span className="text-[10.5px] font-semibold tracking-tight text-neutral-200">
                    {project.title.split(" ")[0]}
                  </span>
                </div>

                <div className="hidden sm:flex items-center gap-2 text-[8.5px] text-neutral-400">
                  <span className="hover:text-white transition-colors duration-150">About</span>
                  <span className="hover:text-white transition-colors duration-150">Work</span>
                  <span className="hover:text-white transition-colors duration-150">Services</span>
                </div>

                {/* Mint green pill CTA button */}
                <a
                  href={project.link || referralUrl}
                  target={(project.link || referralUrl).startsWith("http") ? "_blank" : undefined}
                  rel={(project.link || referralUrl).startsWith("http") ? "noopener noreferrer" : undefined}
                  className="px-2 py-0.5 rounded-full text-[8.5px] font-medium border flex items-center gap-1 shadow-sm hover:brightness-110 transition-transform duration-150 active:scale-95 pointer-events-auto"
                  style={{
                    backgroundColor: `${accent}20`,
                    color: accent,
                    borderColor: `${accent}50`,
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: accent }} />
                  <span>{content?.ctaText || "• Get In Touch"}</span>
                  <ArrowUpRight className="w-2.5 h-2.5" />
                </a>
              </div>

              {/* Screen Hero Section with Avatar, Headline, & Glowing Neon Emblem */}
              <div className="py-1.5">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-neutral-900 border border-neutral-800 text-[8.5px] text-neutral-300 mb-1">
                  <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                  <span>{content?.headline || "Meet the Expert Web Designer"}</span>
                </div>

                <div className="flex items-center justify-between gap-2.5 mt-0.5">
                  <div>
                    <h4 className="text-[11.5px] sm:text-xs font-bold tracking-tight text-white leading-tight">
                      {content?.tagline || project.description}
                    </h4>
                    <p className="text-[9.5px] text-neutral-400 mt-0.5">
                      {content?.authorName ? `${content.authorName} — ${content.authorRole}` : project.category}
                    </p>
                  </div>

                  {/* Circular Avatar + Neon Crest Badge Container */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Designer Avatar */}
                    <div className="relative">
                      <div
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 overflow-hidden bg-neutral-800 flex items-center justify-center text-xs font-semibold text-white shadow-lg"
                        style={{ borderColor: accent }}
                      >
                        {content?.avatarUrl ? (
                          <img
                            src={content.avatarUrl}
                            alt={content.authorName || "Avatar"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-tr from-neutral-800 to-neutral-700 flex items-center justify-center">
                            <span className="text-[11px] font-bold text-neutral-200">
                              {project.title.substring(0, 2).toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>
                      <div
                        className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-neutral-950 flex items-center justify-center border border-neutral-700"
                      >
                        <Check className="w-2 h-2 text-emerald-400" />
                      </div>
                    </div>

                    {/* Glowing Crest / Emblem Badge matching reference image */}
                    <div
                      className="hidden sm:flex w-8 h-8 rounded-full items-center justify-center border p-1 shrink-0 relative"
                      style={{
                        borderColor: `${accent}60`,
                        backgroundColor: `${accent}15`,
                      }}
                    >
                      <svg viewBox="0 0 32 32" fill="none" className="w-full h-full" style={{ color: accent }}>
                        <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" opacity="0.7" />
                        <path d="M16 6L20 13L27 16L20 19L16 26L12 19L5 16L12 13Z" fill="currentColor" opacity="0.85" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Screen Bottom Two Feature Cards */}
              <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-neutral-800/70">
                <div className="p-1.5 rounded-lg bg-neutral-900/90 border border-neutral-800/90 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[9.5px] font-semibold text-neutral-200">
                    <span className="truncate">{content?.cardTitle1 || "UI/UX Design"}</span>
                    <ArrowUpRight className="w-2.5 h-2.5 text-emerald-400" />
                  </div>
                  <p className="text-[8px] text-neutral-400 leading-tight mt-0.5 line-clamp-2">
                    {content?.cardDesc1 || "User experience & high-fidelity systems."}
                  </p>
                </div>

                <div className="p-1.5 rounded-lg bg-neutral-900/90 border border-neutral-800/90 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-[9.5px] font-semibold text-neutral-200">
                    <span className="truncate">{content?.cardTitle2 || "Ecommerce Store"}</span>
                    <ArrowUpRight className="w-2.5 h-2.5 text-emerald-400" />
                  </div>
                  <p className="text-[8px] text-neutral-400 leading-tight mt-0.5 line-clamp-2">
                    {content?.cardDesc2 || "High-converting headless digital storefronts."}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

/* ==========================================================================
   MAIN COMPONENT: PortfolioProjectsShowcase
   ========================================================================== */

export function PortfolioProjectsShowcase({
  eyebrow = "Portfolio",
  eyebrowLink,
  title = "Take A Look At Our Recent Projects",
  subtitle = "Your career is our priority. We take the time to understand your goals and match you with the perfect role.",
  featuredProject = DEFAULT_FEATURED_PROJECT,
  projects = DEFAULT_PROJECTS,
  defaultActiveIndex = 0,
  referralUrl = "#",
  viewAllText = "Discover 100+ components on 21st.dev",
  showReferralFooter = true,
  className,
  onProjectClick,
  onFeaturedClick,
}: PortfolioProjectsShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState<number>(defaultActiveIndex);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Active item is hovered item if hovering, otherwise currently selected active index
  const currentPreviewIndex = hoveredIndex !== null ? hoveredIndex : activeIndex;
  const currentPreviewProject = projects[currentPreviewIndex] || projects[0];

  return (
    <section
      className={cn(
        "w-full py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-background text-foreground transition-colors duration-200",
        className
      )}
    >
      {/* ----------------- SECTION HEADER ----------------- */}
      <header className="mb-12 lg:mb-16">
        {/* Eyebrow with custom ribbon SVG flourish & referral link */}
        <a
          href={eyebrowLink || referralUrl}
          target={(eyebrowLink || referralUrl).startsWith("http") ? "_blank" : undefined}
          rel={(eyebrowLink || referralUrl).startsWith("http") ? "noopener noreferrer" : undefined}
          className="inline-flex items-center gap-1.5 mb-3 group/eyebrow hover:opacity-80 transition-opacity duration-150"
        >
          <span className="text-base sm:text-lg font-medium tracking-tight text-foreground">
            {eyebrow}
          </span>
          <RibbonLoopIcon className="text-foreground group-hover/eyebrow:rotate-12 transition-transform duration-200" />
        </a>

        {/* Headline */}
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-foreground leading-[1.15] mb-4">
          {title}
        </h2>

        {/* Balanced Subtitle */}
        {subtitle && (
          <p className="text-muted-foreground text-sm sm:text-base lg:text-lg max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </header>

      {/* ----------------- MAIN SHOWCASE GRID ----------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* LEFT COLUMN: Featured Project with Dominant 3D Clock Container */}
        <div className="lg:col-span-5 flex flex-col">
          <div
            onClick={() => onFeaturedClick?.(featuredProject)}
            className="group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-[22px]"
            tabIndex={0}
            role="button"
            aria-label={`View featured project: ${featuredProject.title}`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onFeaturedClick?.(featuredProject);
              }
            }}
          >
            {/* 3D Clock Preview Box (Container background: #C9D1DC light / #1E2530 dark, rounded-[22px]) */}
            <div
              className={cn(
                "w-full rounded-[22px] p-4 sm:p-6 flex items-center justify-center relative overflow-hidden",
                "bg-[#C9D1DC] dark:bg-[#1E2530] border border-border/50",
                "shadow-sm transition-shadow transition-colors duration-200 group-hover:shadow-md group-hover:border-border active:scale-[0.99]"
              )}
            >
              <FigmaClock3D
                time={featuredProject.clockTime || "7:08"}
                temperature={featuredProject.clockTemperature || "02°"}
                className="w-full max-w-[380px] sm:max-w-[420px]"
              />
            </div>

            {/* Featured Project Metadata */}
            <div className="mt-4 sm:mt-5 flex flex-col items-start">
              {featuredProject.badge && (
                <span className="inline-flex items-center px-3.5 py-1 rounded-full text-xs font-semibold bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 tracking-wide mb-2.5">
                  {featuredProject.badge}
                </span>
              )}

              <h3 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight group-hover:text-primary transition-colors duration-200">
                {featuredProject.title}
              </h3>

              <p className="text-sm sm:text-base text-muted-foreground leading-relaxed mt-1.5 max-w-md">
                {featuredProject.description}
              </p>

              {(featuredProject.link || referralUrl) && (
                <a
                  href={featuredProject.link || referralUrl}
                  target={(featuredProject.link || referralUrl).startsWith("http") ? "_blank" : undefined}
                  rel={(featuredProject.link || referralUrl).startsWith("http") ? "noopener noreferrer" : undefined}
                  className="mt-3.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground hover:text-primary hover:underline transition-colors duration-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span>{featuredProject.linkText || "View project on 21st.dev"}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Project List + Floating Device Mockup */}
        <div className="lg:col-span-7 relative">
          {/* Top Divider */}
          <div className="border-t border-border" />

          {/* Project List Items with Continuous Hairline Divider Lines & Generous Spacing */}
          <nav aria-label="Recent Projects List" className="divide-y divide-border">
            {projects.map((project, idx) => {
              const isCurrent = currentPreviewIndex === idx;
              const formattedIndex = project.indexLabel || `(0${idx + 1})`;

              return (
                <div
                  key={project.id || idx}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => {
                    setActiveIndex(idx);
                    onProjectClick?.(project);
                  }}
                  onFocus={() => setHoveredIndex(idx)}
                  onBlur={() => setHoveredIndex(null)}
                  tabIndex={0}
                  role="button"
                  aria-pressed={isCurrent}
                  className={cn(
                    "group py-7 sm:py-8 flex items-center justify-between cursor-pointer relative",
                    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring rounded-lg px-2 -mx-2"
                  )}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveIndex(idx);
                      onProjectClick?.(project);
                    }
                  }}
                >
                  {/* Left: Project Title & Superscript Index (100% visible on left half, not covered) */}
                  <div className="flex items-baseline gap-2 sm:gap-3 pr-4 z-10 relative">
                    <span
                      className={cn(
                        "text-2xl sm:text-3xl lg:text-[34px] tracking-tight transition-transform duration-200 inline-block",
                        isCurrent
                          ? "font-bold text-foreground translate-x-1.5"
                          : "font-medium text-neutral-400 dark:text-neutral-500 group-hover:text-foreground group-hover:translate-x-1.5"
                      )}
                    >
                      {project.title}
                    </span>

                    {/* Superscript index e.g. (01) */}
                    <span
                      className={cn(
                        "text-xs sm:text-sm font-normal text-muted-foreground tracking-normal align-top transition-colors duration-200 shrink-0",
                        isCurrent && "text-foreground font-semibold"
                      )}
                    >
                      {formattedIndex}
                    </span>
                  </div>

                  {/* Right: Subtle Interactive Indicator Arrow with Direct Link */}
                  <a
                    href={project.link || referralUrl}
                    target={(project.link || referralUrl).startsWith("http") ? "_blank" : undefined}
                    rel={(project.link || referralUrl).startsWith("http") ? "noopener noreferrer" : undefined}
                    className="shrink-0 flex items-center p-1 rounded hover:bg-muted/50 transition-colors duration-150"
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Open ${project.title} on 21st.dev`}
                  >
                    <ArrowUpRight
                      className={cn(
                        "w-5 h-5 text-muted-foreground transition-transform duration-200",
                        isCurrent
                          ? "opacity-100 text-foreground translate-x-0.5 -translate-y-0.5"
                          : "opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      )}
                      aria-hidden="true"
                    />
                  </a>
                </div>
              );
            })}
          </nav>

          {/* Bottom Callout / Referral Action Bar */}
          {showReferralFooter && (
            <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-border mt-1">
              <span className="text-xs sm:text-sm text-muted-foreground">
                Looking for more curated, production-ready components?
              </span>
              <a
                href={referralUrl}
                target={referralUrl.startsWith("http") ? "_blank" : undefined}
                rel={referralUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-foreground hover:text-primary hover:underline transition-colors duration-200"
              >
                <span>{viewAllText}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* DESKTOP FLOATING DEVICE MOCKUP (Docked top-right with subtle tilt and spring physics) */}
          {currentPreviewProject && (
            <motion.div
              className="hidden lg:block absolute right-0 pointer-events-none z-20"
              initial={false}
              animate={{
                top: `${Math.min(currentPreviewIndex * 75 + 10, (projects.length - 1) * 75 - 30)}px`,
                rotate: -2,
              }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 28,
              }}
            >
              <FloatingDeviceMockup project={currentPreviewProject} referralUrl={referralUrl} />
            </motion.div>
          )}

          {/* MOBILE / TABLET INLINE PREVIEW DRAWER */}
          {currentPreviewProject && (
            <div className="block lg:hidden mt-8 pt-6 border-t border-border">
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                  Active Preview
                </span>
                <span className="text-xs font-medium text-foreground">
                  {currentPreviewProject.title} {currentPreviewProject.indexLabel}
                </span>
              </div>
              <FloatingDeviceMockup project={currentPreviewProject} referralUrl={referralUrl} className="w-full max-w-full" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default PortfolioProjectsShowcase;
