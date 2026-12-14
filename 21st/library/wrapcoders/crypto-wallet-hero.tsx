"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Menu,
  X,
  Bell,
  Wifi,
  Battery,
  CreditCard,
  Check,
  ShieldCheck,
} from "lucide-react";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Inline portable utility
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const TWENTY_FIRST_REFERRAL_URL = "#";

// ---------------------------------------------------------------------------
// Type Definitions
// ---------------------------------------------------------------------------

export interface NavLinkItem {
  label: string;
  href: string;
  active?: boolean;
  onClick?: () => void;
}

export interface NavActionItem {
  label: string;
  href?: string;
  variant?: "primary" | "secondary" | "ghost";
  onClick?: () => void;
}

export interface NavigationProps {
  brandName?: string;
  logoHref?: string;
  links?: NavLinkItem[];
  actions?: NavActionItem[];
}

export interface HeroActionProps {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface WalletCardData {
  cardType?: string;
  secondaryCardType?: string;
  balance?: string;
  balanceLabel?: string;
  cardNumberMasked?: string;
  cardHolder?: string;
  expiryDate?: string;
  virtualLimit?: string;
  physicalLimit?: string;
}

export interface QuickTransferUser {
  id: string;
  name: string;
  avatarUrl?: string;
  initials?: string;
  avatarBg?: string;
}

export interface QuickActionItem {
  id: string;
  label: string;
  icon: "send" | "request" | "topup" | "more";
  onClick?: () => void;
}

export interface WalletActivityItem {
  id: string;
  title: string;
  meta: string;
  amount: string;
  positive?: boolean;
}

export interface CryptoWalletHeroProps {
  className?: string;
  navigation?: NavigationProps;
  headline?: string;
  subheadline?: string;
  primaryAction?: HeroActionProps;
  secondaryAction?: HeroActionProps;
  referralUrl?: string;
  walletData?: WalletCardData;
  quickActions?: QuickActionItem[];
  transferUsers?: QuickTransferUser[];
  defaultCardTab?: "my" | "physical";
  cardTab?: "my" | "physical";
  onCardTabChange?: (tab: "my" | "physical") => void;
  defaultActionId?: string;
  actionId?: string;
  showMetrics?: boolean;
  onActionClick?: (actionId: string) => void;
  onUserSelect?: (userId: string) => void;
}

// ---------------------------------------------------------------------------
// Self-Contained Inline SVG Illustrated Portraits (Zero External Requests)
// ---------------------------------------------------------------------------

function encodeSvgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${svg
    .replace(/</g, "%3C")
    .replace(/>/g, "%3E")
    .replace(/"/g, "'")}`;
}

const PORTRAIT_RENDY = encodeSvgDataUri(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'>" +
    "<defs><linearGradient id='bg1' x1='0' y1='0' x2='1' y2='1'>" +
    "<stop offset='0%' stop-color='%23115e59'/><stop offset='100%' stop-color='%230f172a'/>" +
    "</linearGradient></defs>" +
    "<rect width='80' height='80' fill='url(%23bg1)'/>" +
    "<path d='M12 80 C14 60 26 54 40 54 C54 54 66 60 68 80 Z' fill='%2318181b'/>" +
    "<path d='M28 56 L40 68 L52 56' fill='none' stroke='%23a3e635' stroke-width='2.5' stroke-linecap='round'/>" +
    "<rect x='34' y='44' width='12' height='14' rx='6' fill='%23c4865c'/>" +
    "<circle cx='40' cy='35' r='16' fill='%23dba076'/>" +
    "<path d='M23 33 C23 19 32 14 42 15 C51 15 57 22 57 33 C55 26 49 23 40 24 C31 24 26 27 23 33 Z' fill='%231c1917'/>" +
    "<circle cx='34' cy='35' r='2' fill='%231c1917'/>" +
    "<circle cx='46' cy='35' r='2' fill='%231c1917'/>" +
    "<path d='M35 43 Q40 46 45 43' fill='none' stroke='%237c2d12' stroke-width='2' stroke-linecap='round'/>" +
    "</svg>"
);

const PORTRAIT_MITHA = encodeSvgDataUri(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'>" +
    "<defs><linearGradient id='bg2' x1='0' y1='0' x2='1' y2='1'>" +
    "<stop offset='0%' stop-color='%233730a3'/><stop offset='100%' stop-color='%231e1b4b'/>" +
    "</linearGradient></defs>" +
    "<rect width='80' height='80' fill='url(%23bg2)'/>" +
    "<path d='M20 34 C20 17 30 12 40 12 C50 12 60 17 60 34 L62 56 L18 56 Z' fill='%2318181b'/>" +
    "<path d='M12 80 C15 61 27 55 40 55 C53 55 65 61 68 80 Z' fill='%23e2e8f0'/>" +
    "<path d='M32 55 L40 65 L48 55 Z' fill='%230f172a'/>" +
    "<rect x='34' y='45' width='12' height='12' rx='5' fill='%23dfa883'/>" +
    "<circle cx='40' cy='36' r='15' fill='%23f2c4a2'/>" +
    "<path d='M25 32 C28 21 36 18 44 20 C51 21 55 27 55 32 C49 27 33 27 25 32 Z' fill='%2327272a'/>" +
    "<circle cx='34' cy='36' r='1.9' fill='%2318181b'/>" +
    "<circle cx='46' cy='36' r='1.9' fill='%2318181b'/>" +
    "<path d='M35 43 Q40 46 45 43' fill='none' stroke='%239f1239' stroke-width='2' stroke-linecap='round'/>" +
    "</svg>"
);

const PORTRAIT_SAMUEL = encodeSvgDataUri(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'>" +
    "<defs><linearGradient id='bg3' x1='0' y1='0' x2='1' y2='1'>" +
    "<stop offset='0%' stop-color='%2392400e'/><stop offset='100%' stop-color='%23292524'/>" +
    "</linearGradient></defs>" +
    "<rect width='80' height='80' fill='url(%23bg3)'/>" +
    "<path d='M12 80 C14 60 26 54 40 54 C54 54 66 60 68 80 Z' fill='%233f6212'/>" +
    "<rect x='34' y='44' width='12' height='14' rx='6' fill='%236b3e18'/>" +
    "<circle cx='40' cy='35' r='16' fill='%238d5524'/>" +
    "<path d='M24 31 C24 19 32 15 40 15 C48 15 56 19 56 31 C52 24 28 24 24 31 Z' fill='%23171717'/>" +
    "<path d='M27 39 C29 48 34 51 40 51 C46 51 51 48 53 39 C49 44 45 46 40 46 C35 46 31 44 27 39 Z' fill='%23171717'/>" +
    "<circle cx='34' cy='35' r='3.8' fill='none' stroke='%23facc15' stroke-width='1.4'/>" +
    "<circle cx='46' cy='35' r='3.8' fill='none' stroke='%23facc15' stroke-width='1.4'/>" +
    "<line x1='37.8' y1='35' x2='42.2' y2='35' stroke='%23facc15' stroke-width='1.4'/>" +
    "<circle cx='34' cy='35' r='1.7' fill='%23171717'/>" +
    "<circle cx='46' cy='35' r='1.7' fill='%23171717'/>" +
    "<path d='M36 43 Q40 45 44 43' fill='none' stroke='%23fef3c7' stroke-width='1.6' stroke-linecap='round'/>" +
    "</svg>"
);

const PORTRAIT_SELENA = encodeSvgDataUri(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'>" +
    "<defs><linearGradient id='bg4' x1='0' y1='0' x2='1' y2='1'>" +
    "<stop offset='0%' stop-color='%239f1239'/><stop offset='100%' stop-color='%231f2937'/>" +
    "</linearGradient></defs>" +
    "<rect width='80' height='80' fill='url(%23bg4)'/>" +
    "<path d='M18 35 C18 16 29 11 40 11 C51 11 62 16 62 35 L64 62 L16 62 Z' fill='%23451a03'/>" +
    "<path d='M12 80 C15 61 27 55 40 55 C53 55 65 61 68 80 Z' fill='%231c1917'/>" +
    "<rect x='34' y='45' width='12' height='12' rx='5' fill='%23c48c64'/>" +
    "<circle cx='40' cy='36' r='15' fill='%23e0ac84'/>" +
    "<path d='M25 31 C28 20 35 17 44 19 C50 20 55 26 55 31 C47 25 32 25 25 31 Z' fill='%23451a03'/>" +
    "<circle cx='24.5' cy='41' r='2.2' fill='none' stroke='%23fbbf24' stroke-width='1.4'/>" +
    "<circle cx='55.5' cy='41' r='2.2' fill='none' stroke='%23fbbf24' stroke-width='1.4'/>" +
    "<circle cx='34' cy='36' r='1.9' fill='%231c1917'/>" +
    "<circle cx='46' cy='36' r='1.9' fill='%231c1917'/>" +
    "<path d='M35 43 Q40 46 45 43' fill='none' stroke='%239f1239' stroke-width='2' stroke-linecap='round'/>" +
    "</svg>"
);

// ---------------------------------------------------------------------------
// Authentic Nexora Geometric "N" Glyph
// ---------------------------------------------------------------------------

export function NexoraGlyph({
  className,
  size = 32,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={Math.round((size * 80) / 100)}
      viewBox="0 0 100 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("flex-shrink-0 text-lime-400", className)}
      aria-hidden="true"
    >
      <path
        d="M 20 18 C 20 11 25 7 32 7 L 42 7 C 47 7 51 9 55 14 L 79 50 C 82 55 80 61 74 63 L 64 63 C 58 63 53 59 49 53 L 31 28 L 31 52 L 20 66 Z"
        fill="currentColor"
      />
      <path
        d="M 64 45 L 77 63 L 77 12 C 77 8 77 6 77 6 Z"
        fill="currentColor"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Organic Wave Watermark on Wallet Card
// ---------------------------------------------------------------------------

function CardWaves({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        "absolute right-0 top-0 h-full w-3/4 pointer-events-none text-neutral-950",
        className
      )}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M 40 0 C 80 60, 160 30, 280 80"
        stroke="currentColor"
        strokeWidth="1.2"
        className="opacity-20"
        fill="none"
      />
      <path
        d="M 0 50 C 90 90, 180 50, 280 120"
        stroke="currentColor"
        strokeWidth="1.2"
        className="opacity-25"
        fill="none"
      />
      <path
        d="M 20 180 C 120 110, 200 140, 280 60"
        stroke="currentColor"
        strokeWidth="1.5"
        className="opacity-30"
        fill="none"
      />
      <path
        d="M 80 180 C 150 130, 220 160, 280 100"
        stroke="currentColor"
        strokeWidth="1"
        className="opacity-20"
        fill="none"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Quick Action Icons (Guaranteed Dark-Screen Contrast)
// ---------------------------------------------------------------------------

function SendIcon() {
  return (
    <div className="relative flex items-center justify-center">
      <div className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900">
        <span className="text-[10px] font-bold text-neutral-200 font-sans">$</span>
      </div>
      <span className="absolute -top-1 -right-1 text-lime-400 text-[11px] font-bold leading-none">
        ↗
      </span>
    </div>
  );
}

function RequestIcon() {
  return (
    <div className="relative flex items-center justify-center">
      <div className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900">
        <span className="text-[10px] font-bold text-neutral-200 font-sans">$</span>
      </div>
      <span className="absolute -bottom-1 -right-1 text-lime-400 text-[11px] font-bold leading-none">
        ↙
      </span>
    </div>
  );
}

function TopUpIcon() {
  return (
    <div className="relative flex items-center justify-center">
      <CreditCard className="h-5 w-5 text-neutral-200" />
      <span className="absolute -top-1.5 -right-1.5 text-lime-400 text-[12px] font-bold leading-none">
        +
      </span>
    </div>
  );
}

function MoreGridIcon() {
  return (
    <div className="grid grid-cols-2 gap-1 p-0.5">
      <div className="h-2 w-2 rounded-xs border border-neutral-500 bg-neutral-700/60" />
      <div className="h-2 w-2 rounded-xs border border-neutral-500 bg-neutral-700/60" />
      <div className="h-2 w-2 rounded-xs border border-neutral-500 bg-neutral-700/60" />
      <div className="h-2 w-2 rounded-xs bg-lime-400" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Default Data
// ---------------------------------------------------------------------------

const defaultNavLinks: NavLinkItem[] = [
  { label: "Services", href: "#wallet-showcase" },
  { label: "Crypto Cards", href: "#wallet-showcase" },
  { label: "Virtual IBAN", href: "#wallet-showcase" },
  { label: "Staking", href: "#wallet-showcase" },
  { label: "Blog", href: "#networks" },
];

export const defaultTransferUsers: QuickTransferUser[] = [
  {
    id: "u1",
    name: "Rendy",
    avatarUrl: PORTRAIT_RENDY,
    initials: "RN",
    avatarBg: "from-neutral-700 to-neutral-900",
  },
  {
    id: "u2",
    name: "Mitha",
    avatarUrl: PORTRAIT_MITHA,
    initials: "MT",
    avatarBg: "from-neutral-700 to-neutral-900",
  },
  {
    id: "u3",
    name: "Samuel",
    avatarUrl: PORTRAIT_SAMUEL,
    initials: "SM",
    avatarBg: "from-neutral-700 to-neutral-900",
  },
  {
    id: "u4",
    name: "Selena",
    avatarUrl: PORTRAIT_SELENA,
    initials: "SL",
    avatarBg: "from-neutral-700 to-neutral-900",
  },
];

const defaultQuickActions: QuickActionItem[] = [
  { id: "send", label: "Send to", icon: "send" },
  { id: "request", label: "Request", icon: "request" },
  { id: "topup", label: "Top up", icon: "topup" },
  { id: "more", label: "More", icon: "more" },
];

const initialActivities: WalletActivityItem[] = [
  {
    id: "act-1",
    title: "ETH Vault Deposit",
    meta: "Confirmed · Arbitrum",
    amount: "+0.42 ETH",
    positive: true,
  },
  {
    id: "act-2",
    title: "USDC Card Spend",
    meta: "Apple Pay · Instant",
    amount: "-$48.50",
    positive: false,
  },
  {
    id: "act-3",
    title: "SOL Swap",
    meta: "0.1% fee · Base",
    amount: "+$310.00",
    positive: true,
  },
];

const supportedChains = [
  "Ethereum",
  "Solana",
  "Base",
  "Arbitrum",
  "Polygon",
  "Optimism",
];

function isExternalHref(href?: string): boolean {
  return Boolean(href && /^https?:\/\//i.test(href));
}

// ---------------------------------------------------------------------------
// Main Component: CryptoWalletHero
// ---------------------------------------------------------------------------

export function CryptoWalletHero({
  className,
  navigation,
  headline = "Your Crypto. Your Keys. Your Freedom.",
  subheadline = "Buy, swap, stake, and spend across 40+ chains from one non-custodial wallet.",
  primaryAction,
  secondaryAction,
  referralUrl = TWENTY_FIRST_REFERRAL_URL,
  walletData,
  quickActions = defaultQuickActions,
  transferUsers = defaultTransferUsers,
  defaultCardTab = "my",
  cardTab,
  onCardTabChange,
  defaultActionId = "send",
  actionId,
  showMetrics = true,
  onActionClick,
  onUserSelect,
}: CryptoWalletHeroProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [internalCardTab, setInternalCardTab] = useState<"my" | "physical">(defaultCardTab);
  const [selectedUserId, setSelectedUserId] = useState<string>(transferUsers[0]?.id ?? "u1");
  const [internalActionId, setInternalActionId] = useState<string>(defaultActionId);
  const [showAllActivity, setShowAllActivity] = useState(false);
  const [deviceHovered, setDeviceHovered] = useState(false);
  const [activities, setActivities] = useState<WalletActivityItem[]>(initialActivities);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  useEffect(() => {
    setInternalCardTab(defaultCardTab);
  }, [defaultCardTab]);

  useEffect(() => {
    setInternalActionId(defaultActionId);
  }, [defaultActionId]);

  const activeCardTab = cardTab ?? internalCardTab;
  const activeActionId = actionId ?? internalActionId;

  const resolvedReferralUrl = referralUrl || TWENTY_FIRST_REFERRAL_URL;
  const resolvedPrimaryAction: HeroActionProps = {
    label: primaryAction?.label ?? "Open Free Account",
    href: primaryAction?.href ?? resolvedReferralUrl,
    onClick: primaryAction?.onClick,
  };
  const resolvedSecondaryAction: HeroActionProps = {
    label: secondaryAction?.label ?? "Learn more",
    href: secondaryAction?.href ?? "#wallet-showcase",
    onClick: secondaryAction?.onClick,
  };

  const brandName = navigation?.brandName ?? "Nexora";
  const navLinks = navigation?.links ?? defaultNavLinks;
  const navActions: NavActionItem[] = navigation?.actions ?? [
    { label: "Refer & Earn", href: resolvedReferralUrl, variant: "ghost" },
    {
      label: resolvedPrimaryAction.label,
      href: resolvedPrimaryAction.href,
      variant: "primary",
    },
  ];

  const mergedWallet: Required<WalletCardData> = {
    cardType: walletData?.cardType ?? "My Card",
    secondaryCardType: walletData?.secondaryCardType ?? "Physical Card",
    balance: walletData?.balance ?? "$2,430.00",
    balanceLabel: walletData?.balanceLabel ?? "Total balance",
    cardNumberMasked: walletData?.cardNumberMasked ?? "•••• 8492",
    cardHolder: walletData?.cardHolder ?? "NEXORA PREMIER",
    expiryDate: walletData?.expiryDate ?? "09/29",
    virtualLimit: walletData?.virtualLimit ?? "Limit $5,000/d",
    physicalLimit: walletData?.physicalLimit ?? "Limit $25,000/d",
  };

  const selectedUser =
    transferUsers.find((u) => u.id === selectedUserId) ?? transferUsers[0];

  const handleCardTabChange = (nextTab: "my" | "physical") => {
    if (cardTab === undefined) {
      setInternalCardTab(nextTab);
    }
    setStatusFeedback(null);
    onCardTabChange?.(nextTab);
  };

  const handleActionSelect = (nextId: string) => {
    if (actionId === undefined) {
      setInternalActionId(nextId);
    }
    setStatusFeedback(null);
    onActionClick?.(nextId);
  };

  const getActionPreview = () => {
    const recipient = selectedUser?.name ?? "Rendy";
    switch (activeActionId) {
      case "request":
        return {
          status: `Request from ${recipient}`,
          sub: "Instant USDC payment link",
          cta: "Request $85",
          entry: {
            title: `Requested ${recipient}`,
            meta: "Pay link · Active",
            amount: "+$85.00",
            positive: true,
          },
          doneText: `Link sent to ${recipient}`,
        };
      case "topup":
        return {
          status: `Top up ${activeCardTab === "my" ? mergedWallet.cardType : mergedWallet.secondaryCardType}`,
          sub: "Apple Pay or SEPA IBAN",
          cta: "Add $500",
          entry: {
            title: "Card Top Up",
            meta: "Instant · 0% fee",
            amount: "+$500.00",
            positive: true,
          },
          doneText: "+$500.00 added",
        };
      case "more":
        return {
          status: "ETH Staking Vault",
          sub: "4.8% APY · Non-custodial",
          cta: "Stake 0.2 ETH",
          entry: {
            title: "Staked 0.2 ETH",
            meta: "4.8% APY · Validator",
            amount: "0.20 ETH",
            positive: true,
          },
          doneText: "0.2 ETH staked",
        };
      case "send":
      default:
        return {
          status: `Send to ${recipient}`,
          sub: "Zero gas on Base & Arbitrum",
          cta: "Send $120",
          entry: {
            title: `Sent to ${recipient}`,
            meta: "Base · Instant",
            amount: "-$120.00",
            positive: false,
          },
          doneText: `Sent $120 to ${recipient}`,
        };
    }
  };

  const actionPreview = getActionPreview();

  const handlePreviewCommit = () => {
    const newEntry: WalletActivityItem = {
      id: `act-${Date.now()}`,
      ...actionPreview.entry,
    };
    setActivities((prev) => [newEntry, ...prev.slice(0, 3)]);
    setStatusFeedback(actionPreview.doneText);
  };

  const renderActionIcon = (icon: QuickActionItem["icon"]) => {
    switch (icon) {
      case "send":
        return <SendIcon />;
      case "request":
        return <RequestIcon />;
      case "topup":
        return <TopUpIcon />;
      case "more":
        return <MoreGridIcon />;
    }
  };

  const visibleActivities = showAllActivity
    ? activities.slice(0, 3)
    : activities.slice(0, 2);

  return (
    <section
      className={cn(
        "relative w-full min-h-[min(100vh,900px)] flex flex-col justify-between overflow-hidden bg-background text-foreground transition-colors duration-200 select-none",
        className
      )}
    >
      {/* Overhead Studio Spotlight */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-96 w-full max-w-4xl opacity-60 dark:opacity-35 blur-3xl bg-gradient-to-b from-lime-400/20 via-emerald-400/5 to-transparent"
        aria-hidden="true"
      />

      {/* ------------------------------------------------------------------- */}
      {/* Navigation Bar                                                     */}
      {/* ------------------------------------------------------------------- */}
      <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo & Brand */}
          <a
            href={navigation?.logoHref ?? resolvedReferralUrl}
            target={
              isExternalHref(navigation?.logoHref ?? resolvedReferralUrl)
                ? "_blank"
                : undefined
            }
            rel={
              isExternalHref(navigation?.logoHref ?? resolvedReferralUrl)
                ? "noopener noreferrer"
                : undefined
            }
            className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-950 border border-lime-400/35 shadow-sm">
              <NexoraGlyph size={20} className="text-lime-400" />
            </span>
            <span className="font-bold tracking-tight text-lg sm:text-xl text-foreground font-sans uppercase">
              {brandName}
            </span>
          </a>

          {/* Desktop Navigation Links */}
          <nav
            className="hidden md:flex items-center gap-7 lg:gap-8"
            aria-label="Main Navigation"
          >
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  if (link.onClick) {
                    if (!isExternalHref(link.href)) {
                      e.preventDefault();
                    }
                    link.onClick();
                  }
                }}
                target={isExternalHref(link.href) ? "_blank" : undefined}
                rel={
                  isExternalHref(link.href) ? "noopener noreferrer" : undefined
                }
                className={cn(
                  "text-xs lg:text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-md px-1.5 py-1",
                  link.active
                    ? "text-foreground font-semibold underline decoration-lime-500 decoration-2 underline-offset-4"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop Navbar Actions */}
          <div className="hidden md:flex items-center gap-3">
            {navActions.map((act) => {
              const targetHref = act.href ?? resolvedReferralUrl;
              const external = isExternalHref(targetHref);
              const isPrimary = act.variant === "primary";
              return (
                <a
                  key={act.label}
                  href={targetHref}
                  onClick={act.onClick}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full text-xs sm:text-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    isPrimary
                      ? "bg-primary px-4 sm:px-5 py-2 font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 active:scale-95"
                      : "px-3.5 py-2 font-medium text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span>{act.label}</span>
                  {isPrimary && (
                    <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  )}
                </a>
              );
            })}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground hover:bg-muted transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-border bg-background px-4 py-5 shadow-xl transition-opacity duration-200">
            <nav className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    if (link.onClick) {
                      if (!isExternalHref(link.href)) {
                        e.preventDefault();
                      }
                      link.onClick();
                    }
                  }}
                  target={isExternalHref(link.href) ? "_blank" : undefined}
                  rel={
                    isExternalHref(link.href)
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="text-sm font-medium text-foreground hover:text-lime-600 dark:hover:text-lime-400 transition-colors duration-200 px-2 py-1 rounded-md"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-3 flex flex-col gap-2 pt-3 border-t border-border">
                {navActions.map((act) => {
                  const targetHref = act.href ?? resolvedReferralUrl;
                  const external = isExternalHref(targetHref);
                  const isPrimary = act.variant === "primary";
                  return (
                    <a
                      key={act.label}
                      href={targetHref}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener noreferrer" : undefined}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        act.onClick?.();
                      }}
                      className={cn(
                        "w-full inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs transition-colors duration-200",
                        isPrimary
                          ? "bg-primary font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
                          : "font-medium text-foreground hover:bg-muted"
                      )}
                    >
                      <span>{act.label}</span>
                      {isPrimary && <ArrowUpRight className="h-3.5 w-3.5" />}
                    </a>
                  );
                })}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ------------------------------------------------------------------- */}
      {/* Main Split Hero Grid                                               */}
      {/* ------------------------------------------------------------------- */}
      <div
        id="wallet-showcase"
        className="relative flex-1 flex items-center mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
          {/* Left Column: Hero Copy, CTAs, and Trust Metrics */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground mb-5 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-lime-500" />
              <span>Multi-chain non-custodial wallet</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-foreground leading-[1.07]">
              {headline}
            </h1>

            <p className="mt-4 max-w-xl text-sm sm:text-base text-muted-foreground leading-relaxed">
              {subheadline}
            </p>

            {/* Hero CTAs */}
            <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <a
                href={resolvedPrimaryAction.href}
                onClick={resolvedPrimaryAction.onClick}
                target={
                  isExternalHref(resolvedPrimaryAction.href)
                    ? "_blank"
                    : undefined
                }
                rel={
                  isExternalHref(resolvedPrimaryAction.href)
                    ? "noopener noreferrer"
                    : undefined
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-6 py-3 text-xs sm:text-sm font-semibold text-primary-foreground shadow-md transition-colors duration-200 hover:bg-primary/90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span>{resolvedPrimaryAction.label}</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>

              <a
                href={resolvedSecondaryAction.href}
                onClick={(e) => {
                  if (resolvedSecondaryAction.onClick) {
                    if (!isExternalHref(resolvedSecondaryAction.href)) {
                      e.preventDefault();
                    }
                    resolvedSecondaryAction.onClick();
                  } else if (!isExternalHref(resolvedSecondaryAction.href)) {
                    e.preventDefault();
                    handleCardTabChange(
                      activeCardTab === "my" ? "physical" : "my"
                    );
                  }
                }}
                target={
                  isExternalHref(resolvedSecondaryAction.href)
                    ? "_blank"
                    : undefined
                }
                rel={
                  isExternalHref(resolvedSecondaryAction.href)
                    ? "noopener noreferrer"
                    : undefined
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-6 py-3 text-xs sm:text-sm font-medium text-foreground transition-colors duration-200 hover:bg-muted active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span>{resolvedSecondaryAction.label}</span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              </a>
            </div>

            {/* Trust Metrics Row */}
            {showMetrics && (
              <div className="mt-9 pt-6 border-t border-border/70 w-full max-w-md grid grid-cols-3 gap-5 text-left">
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                    40+
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Chains supported
                  </p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                    0.1%
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Swap fee cap
                  </p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
                    24/7
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Instant card spend
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Radial Halo + Brushed Titanium Card + Interactive Smartphone */}
          <div className="lg:col-span-6 relative flex items-center justify-center">
            {/* Luminous Lime-Emerald Halo */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-80 sm:w-[420px] aspect-square rounded-full bg-lime-400/20 dark:bg-lime-400/15 blur-3xl"
              aria-hidden="true"
            />

            <div
              className="relative flex items-center justify-center w-full max-w-lg"
              onMouseEnter={() => setDeviceHovered(true)}
              onMouseLeave={() => setDeviceHovered(false)}
            >
              {/* Background Brushed Titanium Physical Card (Interactive) */}
              <button
                type="button"
                onClick={() => handleCardTabChange("physical")}
                className={cn(
                  "hidden sm:flex absolute -left-2 md:left-0 top-10 w-64 md:w-72 aspect-[1.586/1] rounded-2xl bg-neutral-900 text-white shadow-2xl overflow-hidden flex-col justify-between p-5 text-left transition-transform duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400",
                  activeCardTab === "physical"
                    ? "border-2 border-lime-400/80 -translate-y-2 -rotate-3 scale-[1.02]"
                    : "border border-white/15 -rotate-6",
                  deviceHovered && activeCardTab !== "physical"
                    ? "-translate-y-1 -rotate-3"
                    : ""
                )}
                aria-label="Select Physical Titanium Card"
              >
                <div
                  className="absolute inset-0 pointer-events-none bg-gradient-to-br from-lime-400/15 via-transparent to-emerald-400/10"
                  aria-hidden="true"
                />
                <div className="relative z-10 flex items-center justify-between w-full">
                  <NexoraGlyph size={28} className="text-lime-400" />
                  <span
                    className={cn(
                      "text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full",
                      activeCardTab === "physical"
                        ? "bg-lime-400 text-neutral-950 font-semibold"
                        : "text-neutral-400"
                    )}
                  >
                    {activeCardTab === "physical" ? "Active · Titanium" : "Titanium"}
                  </span>
                </div>
                <div className="relative z-10 flex items-end justify-between w-full">
                  <div>
                    <p className="text-[10px] text-neutral-400 uppercase tracking-wider">
                      Holder
                    </p>
                    <p className="text-xs font-semibold tracking-wide text-white">
                      {mergedWallet.cardHolder}
                    </p>
                  </div>
                  <p className="text-xs font-mono text-neutral-300">
                    {mergedWallet.cardNumberMasked}
                  </p>
                </div>
              </button>

              {/* Foreground Smartphone Mockup */}
              <div
                className={cn(
                  "relative z-20 w-[300px] sm:w-[320px] sm:ml-24 transition-transform duration-300",
                  deviceHovered ? "-translate-y-1" : "translate-y-0"
                )}
              >
                <div className="relative rounded-[40px] p-2.5 bg-neutral-950 border-[3px] border-neutral-800 shadow-2xl">
                  <div className="relative rounded-[32px] bg-neutral-950 border border-neutral-800/70 p-3.5 pt-2.5 flex flex-col gap-2.5 text-white overflow-hidden select-none">
                    {/* 1. iOS Status Bar */}
                    <div className="flex items-center justify-between text-neutral-300 text-xs px-1">
                      <span className="font-semibold text-[11px] tracking-tight">
                        9:41
                      </span>
                      <div className="h-3 w-14 rounded-full bg-black border border-white/10 mx-auto" />
                      <div className="flex items-center gap-1 text-neutral-300">
                        <Wifi className="h-3 w-3" />
                        <Battery className="h-3.5 w-3.5" />
                      </div>
                    </div>

                    {/* 2. Card Switcher Header */}
                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <div
                        className="inline-flex items-center rounded-full bg-neutral-900 border border-neutral-800 p-0.5"
                        role="tablist"
                        aria-label="Wallet card mode"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeCardTab === "my"}
                          onClick={() => handleCardTabChange("my")}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400",
                            activeCardTab === "my"
                              ? "bg-lime-400 text-neutral-950"
                              : "text-neutral-400 hover:text-white"
                          )}
                        >
                          {mergedWallet.cardType}
                        </button>
                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeCardTab === "physical"}
                          onClick={() => handleCardTabChange("physical")}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400",
                            activeCardTab === "physical"
                              ? "bg-lime-400 text-neutral-950"
                              : "text-neutral-400 hover:text-white"
                          )}
                        >
                          {mergedWallet.secondaryCardType}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowAllActivity((prev) => !prev)}
                        className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
                        aria-label="Toggle full activity feed"
                      >
                        <Bell className="h-3.5 w-3.5" />
                        <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-lime-400" />
                      </button>
                    </div>

                    {/* 3. Featured Card (Switches between Lime Virtual Card and Titanium Physical Card) */}
                    {activeCardTab === "my" ? (
                      <div className="relative rounded-2xl p-3.5 bg-lime-400 text-neutral-950 shadow-lg overflow-hidden">
                        <CardWaves className="text-neutral-950" />
                        <div className="relative z-10 flex flex-col justify-between min-h-[82px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-neutral-900/80">
                              {mergedWallet.balanceLabel}
                            </span>
                            <span className="rounded-full bg-neutral-950/15 px-2 py-0.5 text-[9px] font-mono font-semibold uppercase tracking-wider text-neutral-950">
                              Virtual · Apple Pay
                            </span>
                          </div>
                          <p className="mt-1 text-2xl sm:text-[1.75rem] font-bold tracking-tight text-neutral-950 font-sans leading-none tabular-nums">
                            {mergedWallet.balance}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-neutral-900/80">
                            <span>{mergedWallet.cardNumberMasked}</span>
                            <span>{mergedWallet.virtualLimit}</span>
                            <span>{mergedWallet.expiryDate}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="relative rounded-2xl p-3.5 bg-gradient-to-br from-neutral-800 via-neutral-900 to-neutral-950 border border-lime-400/50 text-white shadow-lg overflow-hidden">
                        <CardWaves className="text-lime-400" />
                        <div className="relative z-10 flex flex-col justify-between min-h-[82px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-semibold text-neutral-300">
                              Vault balance
                            </span>
                            <span className="rounded-full bg-lime-400/15 border border-lime-400/40 px-2 py-0.5 text-[9px] font-mono font-semibold uppercase tracking-wider text-lime-400">
                              Titanium · 0% ATM
                            </span>
                          </div>
                          <p className="mt-1 text-2xl sm:text-[1.75rem] font-bold tracking-tight text-white font-sans leading-none tabular-nums">
                            {mergedWallet.balance}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-neutral-300">
                            <span>{mergedWallet.cardNumberMasked}</span>
                            <span className="text-lime-400">
                              {mergedWallet.physicalLimit}
                            </span>
                            <span>{mergedWallet.expiryDate}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 4. Four Quick Action Squircle Buttons */}
                    <div className="grid grid-cols-4 gap-2 pt-0.5 text-center">
                      {quickActions.map((action) => {
                        const isActive = activeActionId === action.id;
                        return (
                          <button
                            key={action.id}
                            type="button"
                            onClick={() => {
                              handleActionSelect(action.id);
                              action.onClick?.();
                            }}
                            className="group flex flex-col items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 rounded-xl p-0.5 cursor-pointer"
                          >
                            <div
                              className={cn(
                                "flex h-11 w-11 items-center justify-center rounded-2xl border transition-colors duration-200 active:scale-95 shadow-md",
                                isActive
                                  ? "bg-lime-400/15 border-lime-400/70"
                                  : "bg-neutral-900 border-neutral-800 group-hover:bg-neutral-800"
                              )}
                            >
                              {renderActionIcon(action.icon)}
                            </div>
                            <span
                              className={cn(
                                "text-[10px] font-medium transition-colors",
                                isActive
                                  ? "text-lime-400 font-semibold"
                                  : "text-neutral-400 group-hover:text-neutral-200"
                              )}
                            >
                              {action.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* 5. Quick Transfer Contact Strip */}
                    <div className="flex flex-col gap-1.5 pt-1.5 border-t border-neutral-800/70">
                      <div className="flex items-center justify-between px-0.5">
                        <span className="text-[11px] font-semibold text-neutral-200">
                          Quick Transfer{" "}
                          {selectedUser ? `· ${selectedUser.name}` : ""}
                        </span>
                        <a
                          href={resolvedReferralUrl}
                          target={
                            isExternalHref(resolvedReferralUrl)
                              ? "_blank"
                              : undefined
                          }
                          rel={
                            isExternalHref(resolvedReferralUrl)
                              ? "noopener noreferrer"
                              : undefined
                          }
                          className="text-[11px] font-medium text-lime-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 rounded"
                        >
                          See All
                        </a>
                      </div>

                      <div className="flex items-center justify-between gap-2 pb-0.5">
                        {transferUsers.map((user) => {
                          const isSelected = selectedUser?.id === user.id;
                          return (
                            <button
                              key={user.id}
                              type="button"
                              onClick={() => {
                                setSelectedUserId(user.id);
                                setStatusFeedback(null);
                                onUserSelect?.(user.id);
                              }}
                              className="flex flex-col items-center gap-1 group flex-shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 rounded-lg"
                              aria-label={`Select ${user.name}`}
                            >
                              <div
                                className={cn(
                                  "relative flex h-9 w-9 items-center justify-center rounded-full overflow-hidden shadow-sm transition-transform duration-200 active:scale-95",
                                  isSelected
                                    ? "ring-2 ring-lime-400 ring-offset-2 ring-offset-neutral-950"
                                    : "ring-1 ring-neutral-700"
                                )}
                              >
                                {user.avatarUrl ? (
                                  <img
                                    src={user.avatarUrl}
                                    alt={user.name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div
                                    className={cn(
                                      "h-full w-full flex items-center justify-center text-[10px] font-bold text-white bg-gradient-to-tr",
                                      user.avatarBg ??
                                        "from-neutral-700 to-neutral-900"
                                    )}
                                  >
                                    {user.initials ??
                                      user.name.slice(0, 2).toUpperCase()}
                                  </div>
                                )}
                              </div>
                              <span
                                className={cn(
                                  "text-[10px] font-medium transition-colors",
                                  isSelected
                                    ? "text-lime-400 font-semibold"
                                    : "text-neutral-400 group-hover:text-neutral-200"
                                )}
                              >
                                {user.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 6. Live Action Preview + Recent Activity Panel */}
                    <div className="rounded-2xl bg-neutral-900/90 border border-neutral-800 p-2.5 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-neutral-800/80">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-lime-400 flex-shrink-0" />
                            <p className="text-[11px] font-semibold text-white truncate">
                              {actionPreview.status}
                            </p>
                          </div>
                          <p className="text-[10px] text-neutral-400 truncate pl-3">
                            {statusFeedback ?? actionPreview.sub}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handlePreviewCommit}
                          className="inline-flex items-center gap-1 rounded-full bg-lime-400 px-2.5 py-1 text-[10px] font-semibold text-neutral-950 hover:bg-lime-300 transition-colors cursor-pointer flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400"
                        >
                          {statusFeedback ? (
                            <>
                              <Check className="h-2.5 w-2.5" />
                              <span>Done</span>
                            </>
                          ) : (
                            <span>{actionPreview.cta}</span>
                          )}
                        </button>
                      </div>

                      <div className="flex items-center justify-between px-0.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                          Recent Activity
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAllActivity((prev) => !prev)}
                          className="text-[10px] font-medium text-lime-400 hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-400 rounded"
                        >
                          {showAllActivity ? "Show less" : "Expand"}
                        </button>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        {visibleActivities.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-2 text-[11px] px-0.5"
                          >
                            <div className="min-w-0">
                              <p className="font-medium text-neutral-200 truncate">
                                {item.title}
                              </p>
                              <p className="text-[9px] text-neutral-400 truncate">
                                {item.meta}
                              </p>
                            </div>
                            <span
                              className={cn(
                                "font-mono text-[11px] font-semibold tabular-nums flex-shrink-0",
                                item.positive
                                  ? "text-lime-400"
                                  : "text-neutral-200"
                              )}
                            >
                              {item.amount}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 7. Bottom Home Indicator */}
                    <div className="mt-0.5 flex justify-center">
                      <div className="h-1 w-20 rounded-full bg-neutral-700" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* Bottom Supported Networks & Referral Bar                           */}
      {/* ------------------------------------------------------------------- */}
      <div
        id="networks"
        className="relative z-10 w-full border-t border-border/60 bg-card/40 backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-lime-600 dark:text-lime-400 flex-shrink-0" />
            <span className="font-medium text-foreground mr-1">
              Supported networks:
            </span>
            {supportedChains.map((chain) => (
              <span
                key={chain}
                className="rounded-full border border-border bg-background/80 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground"
              >
                {chain}
              </span>
            ))}
          </div>

          <a
            href={resolvedReferralUrl}
            target={isExternalHref(resolvedReferralUrl) ? "_blank" : undefined}
            rel={
              isExternalHref(resolvedReferralUrl)
                ? "noopener noreferrer"
                : undefined
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:text-lime-600 dark:hover:text-lime-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            <span>21st.dev Referral Rewards</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}

export default CryptoWalletHero;
