"use client";

import { useEffect, useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const motionStagger = { item: 0.06, group: 0.08 } as const;
const motionViewport = { once: true, margin: "-10%" } as const;
const defaultSpring = { type: "spring" as const, stiffness: 380, damping: 28 };

type BlockSpacingMode = "section" | "compact" | "none";
type BlockDividerMode = "none" | "top" | "bottom" | "both";

const shellSpacingClass: Record<BlockSpacingMode, string> = {
  section: "px-4 py-12 md:px-6 md:py-16",
  compact: "px-4 py-8 md:px-6 md:py-12",
  none: "",
};

const sectionDividerClass: Record<BlockDividerMode, string> = {
  none: "",
  top: "border-border border-t",
  bottom: "border-border border-b",
  both: "border-border border-y",
};

function getSectionShellClass({
  spacingMode = "section",
  dividerMode = "none",
  className,
}: {
  spacingMode?: BlockSpacingMode;
  dividerMode?: BlockDividerMode;
  className?: string;
}) {
  return cn(
    shellSpacingClass[spacingMode],
    sectionDividerClass[dividerMode],
    className,
  );
}

function SectionShell({
  children,
  className,
  spacingMode = "section",
  dividerMode = "none",
  ...props
}: {
  children: React.ReactNode;
  className?: string;
  spacingMode?: BlockSpacingMode;
  dividerMode?: BlockDividerMode;
} & React.ComponentProps<"section">) {
  return (
    <section
      className={getSectionShellClass({ spacingMode, dividerMode, className })}
      {...props}
    >
      {children}
    </section>
  );
}

function ContentRail({
  children,
  className,
  maxWidth = "max-w-6xl",
  ...props
}: {
  children: React.ReactNode;
  className?: string;
  maxWidth?: string;
} & React.ComponentProps<"div">) {
  return (
    <div className={cn("mx-auto w-full", maxWidth, className)} {...props}>
      {children}
    </div>
  );
}

const BRAND_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=DM+Sans:wght@600&family=Inter:wght@500;600&family=Nunito+Sans:wght@600&family=Outfit:wght@500;600&family=Sora:wght@600&display=swap";

type BrandTypography = {
  label: string;
  fontFamily: string;
  className: string;
};

const brandTypography: Record<string, BrandTypography> = {
  "stripe.com": {
    label: "stripe",
    fontFamily: '"Sora", system-ui, sans-serif',
    className: "font-semibold tracking-[-0.05em] lowercase",
  },
  "notion.so": {
    label: "Notion",
    fontFamily: '"Inter", system-ui, sans-serif',
    className: "font-medium tracking-[-0.02em]",
  },
  "vercel.com": {
    label: "Vercel",
    fontFamily: '"Inter", system-ui, sans-serif',
    className: "font-semibold tracking-[-0.06em]",
  },
  "linear.app": {
    label: "Linear",
    fontFamily: '"Inter", system-ui, sans-serif',
    className: "font-medium tracking-[-0.04em]",
  },
  "figma.com": {
    label: "Figma",
    fontFamily: '"Outfit", system-ui, sans-serif',
    className: "font-medium tracking-[-0.02em]",
  },
  "slack.com": {
    label: "Slack",
    fontFamily: '"Nunito Sans", system-ui, sans-serif',
    className: "font-semibold tracking-[-0.02em]",
  },
};

function BrandFonts({ id = "logo-cloud-16-brand-fonts" }: { id?: string }) {
  useEffect(() => {
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = BRAND_FONTS_HREF;
    document.head.appendChild(link);
  }, [id]);

  return null;
}

function BrandWordmark({
  domain,
  name,
  className,
}: {
  domain: string;
  name: string;
  className?: string;
}) {
  const typography = brandTypography[domain];

  if (!typography) {
    return (
      <span className={cn("font-medium tracking-tight", className)}>
        {name}
      </span>
    );
  }

  return (
    <span
      className={cn("text-foreground", typography.className, className)}
      style={{ fontFamily: typography.fontFamily }}
    >
      {typography.label}
    </span>
  );
}

type Brand = { name: string; domain: string };

const brands: Brand[] = [
  { name: "Stripe", domain: "stripe.com" },
  { name: "Notion", domain: "notion.so" },
  { name: "Vercel", domain: "vercel.com" },
  { name: "Linear", domain: "linear.app" },
  { name: "Figma", domain: "figma.com" },
  { name: "Slack", domain: "slack.com" },
];

const logoIconClass =
  "size-6 shrink-0 object-contain md:size-[1.375rem] outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10";
const logoWordmarkClass = "text-[0.8125rem] leading-none md:text-[0.875rem]";

function getLogoDevUrl(domain: string) {
  const token = process.env.NEXT_PUBLIC_LOGO_DEV_PUBLISHABLE_KEY;
  if (!token) return null;
  const params = new URLSearchParams({
    token,
    size: "88",
    format: "png",
    retina: "true",
    fallback: "monogram",
  });
  return `https://img.logo.dev/${domain}?${params}`;
}

function FooterLogoMark({ brand }: { brand: Brand }) {
  const src = getLogoDevUrl(brand.domain);

  return (
    <div className="flex h-6 items-center gap-2 md:h-7 md:gap-2.5">
      {src ? (
        <img
          alt=""
          aria-hidden
          className={logoIconClass}
          height={24}
          loading="lazy"
          referrerPolicy="origin"
          src={src}
        />
      ) : (
        <span className="font-medium text-foreground/45 text-xs">
          {brand.name}
        </span>
      )}
      <BrandWordmark
        className={cn(
          logoWordmarkClass,
          "hidden text-foreground/80 md:block",
          !src && "block",
        )}
        domain={brand.domain}
        name={brand.name}
      />
    </div>
  );
}

function LogoCloudFooterStripSection() {
  const reduceMotion = useReducedMotion();
  const rowRef = useRef<HTMLUListElement>(null);
  const inView = useInView(rowRef, motionViewport);

  const itemVariants = reduceMotion
    ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
    : {
        hidden: { opacity: 0, filter: "blur(4px)", y: 4 },
        visible: { opacity: 1, filter: "blur(0px)", y: 0 },
      };

  return (
    <SectionShell spacingMode="compact" dividerMode="top">
      <BrandFonts id="logo-cloud-16-brand-fonts" />
      <ContentRail maxWidth="max-w-4xl">
        <motion.p
          className="mb-4 text-pretty text-center text-muted-foreground text-xs lowercase tracking-wide md:mb-5"
          initial={
            reduceMotion ? false : { opacity: 0, y: 6, filter: "blur(4px)" }
          }
          transition={defaultSpring}
          viewport={motionViewport}
          whileInView={
            reduceMotion ? undefined : { opacity: 1, y: 0, filter: "blur(0px)" }
          }
        >
          Also integrates with
        </motion.p>

        <motion.ul
          animate={inView ? "visible" : "hidden"}
          className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3.5 sm:gap-x-7 md:gap-x-9 md:gap-y-4"
          initial="hidden"
          ref={rowRef}
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: motionStagger.item,
                delayChildren: 0.02,
              },
            },
          }}
        >
          {brands.map((brand) => (
            <motion.li key={brand.domain} variants={itemVariants}>
              <FooterLogoMark brand={brand} />
            </motion.li>
          ))}
        </motion.ul>
      </ContentRail>
    </SectionShell>
  );
}

export default LogoCloudFooterStripSection;
