import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  Search,
  Gift,
  Gamepad2,
  Sparkles,
  Trophy,
  Flame,
  Crosshair,
  Send,
  Bell,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ArrowUp,
  Headphones,
  Users,
  Shield,
  Wallet,
  X,
  Zap,
  Crown,
  Package,
  CreditCard,
  Coins,
  CheckCircle2,
} from "lucide-react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/* =========================================================================
   TYPE DEFINITIONS
   ========================================================================= */

export type RarityType =
  | "special"
  | "covert"
  | "classified"
  | "restricted"
  | "milspec";

export interface UserProfile {
  name: string;
  avatarUrl?: string;
  balanceUsd: number;
  balanceBtc: string;
  notificationsCount?: number;
  onlineCount?: number;
}

export interface GameMode {
  id: string;
  label: string;
  iconName: "armory" | "marketplace" | "tournaments" | "loadouts" | "tradeup" | "contracts";
  badge?: string;
  isHot?: boolean;
}

export interface NavLinkItem {
  id: string;
  label: string;
  iconName: "free" | "affiliates" | "vip" | "faq";
  href?: string;
}

export interface LiveSkinDrop {
  id: string;
  weapon: string;
  skinName: string;
  rarity: RarityType;
  wear?: string;
  price: number;
}

export interface PromoCardData {
  id: string;
  title: string;
  subtitle: string;
  theme: "green" | "purple";
  authOptions?: boolean;
  href?: string;
}

export interface CaseItem {
  id: string;
  name: string;
  price: number;
  accentColor: string;
  iconName?: "crosshair" | "flame" | "sparkles" | "trophy" | "zap" | "crown";
  tag?: string;
}

export interface ChatMessage {
  id: string;
  user: string;
  avatarUrl?: string;
  time: string;
  text: string;
  isCurrentUser?: boolean;
}

export interface CSGOGamingShopSteamUIProps {
  brandName?: string;
  user?: UserProfile;
  gameModes?: GameMode[];
  navLinks?: NavLinkItem[];
  liveDrops?: LiveSkinDrop[];
  heroHeadline?: string;
  heroSubtitle?: string;
  heroCtaText?: string;
  heroCtaHref?: string;
  promoCards?: PromoCardData[];
  cases?: CaseItem[];
  initialChatMessages?: ChatMessage[];
  showChatSidebar?: boolean;
  onDepositClick?: () => void;
  onOpenCase?: (caseItem: CaseItem) => void;
  onSelectGameMode?: (modeId: string) => void;
  onSendMessage?: (text: string) => void;
  className?: string;
}

/* =========================================================================
   ICONS & WEAPON VECTORS
   ========================================================================= */

function SteamIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.005.105.005.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.716L.536 15.07C1.942 20.244 6.643 24 12.203 24c6.627 0 12-5.373 12-12S18.605 0 11.979 0zM7.545 18.271l-1.442-.6c.264.573.743 1.026 1.348 1.25.961.356 2.029-.126 2.385-1.087.177-.478.148-.99-.059-1.436-.208-.445-.589-.78-1.066-.957-.492-.183-1.018-.142-1.455.088l1.494.622c.57.237.842.885.604 1.455-.237.57-.885.842-1.455.605l-.409-.17v.24zM16.038 5.766c1.737 0 3.144 1.408 3.144 3.144 0 1.736-1.407 3.144-3.144 3.144-1.735 0-3.143-1.408-3.143-3.144 0-1.736 1.408-3.144 3.143-3.144zm0 1.155c-1.099 0-1.989.89-1.989 1.989s.89 1.989 1.989 1.989 1.989-.89 1.989-1.989-.89-1.989-1.989-1.989z" />
    </svg>
  );
}

function BitcoinBadge({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-xs border border-amber-500/35",
        className
      )}
    >
      ₿
    </div>
  );
}

function WeaponGraphic({
  weapon,
  className = "w-14 h-8",
}: {
  weapon: string;
  className?: string;
}) {
  const w = weapon.toLowerCase();

  if (w.includes("awp") || w.includes("sniper")) {
    return (
      <svg viewBox="0 0 120 40" fill="currentColor" className={className} aria-hidden="true">
        <path d="M2 18h28l8-4h42l6 4h18v3h-12l-6 5h-24l-4-4H42l-6 12H24l4-8H12v-3H2v-5zm38-7l4-5h22l4 5H40zm68 7h10v2h-10v-2z" />
      </svg>
    );
  }

  if (w.includes("knife") || w.includes("karambit") || w.includes("bayonet")) {
    return (
      <svg viewBox="0 0 100 40" fill="currentColor" className={className} aria-hidden="true">
        <path d="M8 32c12-16 28-24 50-28 6 12 12 24 24 28-14 4-32 0-44-6l-14 12-16-6z M16 24l8-2 2 4-8 2-2-4z" />
      </svg>
    );
  }

  if (w.includes("p90")) {
    return (
      <svg viewBox="0 0 100 45" fill="currentColor" className={className} aria-hidden="true">
        <path d="M5 22h14l8-10h44l4 6h12v4h-6v8h-14l-6 8H35l-4-6h-8l-4 8H8l-3-20zm35-6h16v4H40v-4zm-8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0z" />
      </svg>
    );
  }

  if (w.includes("glock") || w.includes("deagle") || w.includes("desert") || w.includes("pistol")) {
    return (
      <svg viewBox="0 0 80 45" fill="currentColor" className={className} aria-hidden="true">
        <path d="M12 10h48l2 6h8v4h-10v6h-14l-8 16H24l2-14H16l-4-18zm26 6h12v4H38v-4z" />
      </svg>
    );
  }

  if (w.includes("dual")) {
    return (
      <svg viewBox="0 0 90 45" fill="currentColor" className={className} aria-hidden="true">
        <path d="M10 8h32l2 4h6v3H42v5h-8l-6 16H18l2-12h-6l-4-16zm36 4h32l2 4h6v3H78v5h-8l-6 16H54l2-12h-6l-4-16z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 100 45" fill="currentColor" className={className} aria-hidden="true">
      <path d="M6 16h24l6-6h38l4 6h16v4h-10v4h-12l-4 12H50l2-10H34l-4 10H18l3-12H10l-4-8zm38 0h18v3H44v-3z" />
    </svg>
  );
}

function CaseBadgeIcon({ iconName }: { iconName?: CaseItem["iconName"] }) {
  switch (iconName) {
    case "crosshair":
      return <Crosshair className="h-5 w-5 text-purple-500 dark:text-purple-400" />;
    case "flame":
      return <Flame className="h-5 w-5 text-rose-500 dark:text-rose-400" />;
    case "sparkles":
      return <Sparkles className="h-5 w-5 text-sky-500 dark:text-sky-400" />;
    case "trophy":
      return <Trophy className="h-5 w-5 text-amber-500 dark:text-amber-400" />;
    case "zap":
      return <Zap className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />;
    case "crown":
    default:
      return <Crown className="h-5 w-5 text-orange-500 dark:text-orange-400" />;
  }
}

function getRarityBadgeColor(rarity: RarityType) {
  switch (rarity) {
    case "special":
      return "from-amber-500/15 to-yellow-500/5 border-amber-500/40";
    case "covert":
      return "from-rose-500/15 to-orange-500/5 border-rose-500/40";
    case "classified":
      return "from-fuchsia-500/15 to-pink-500/5 border-fuchsia-500/40";
    case "restricted":
      return "from-purple-500/15 to-indigo-500/5 border-purple-500/40";
    case "milspec":
    default:
      return "from-sky-500/15 to-cyan-500/5 border-sky-500/40";
  }
}

/* =========================================================================
   DEFAULT PROPS DATA
   ========================================================================= */

const defaultUser: UserProfile = {
  name: "vino_costa",
  avatarUrl: "https://cdn.21st.dev/assets/mirror/5c/5cba80227d3687287637c614783d0a1e32085a2fc710e3c840eef8b32ea62b0a.jpg",
  balanceUsd: 4970,
  balanceBtc: "0.0847 BTC",
  notificationsCount: 4,
  onlineCount: 128,
};

const defaultGameModes: GameMode[] = [
  { id: "armory", label: "Armory", iconName: "armory" },
  { id: "marketplace", label: "Market", iconName: "marketplace", badge: "Hot", isHot: true },
  { id: "tournaments", label: "Events", iconName: "tournaments" },
  { id: "loadouts", label: "Loadouts", iconName: "loadouts" },
  { id: "tradeup", label: "Trade Up", iconName: "tradeup" },
  { id: "contracts", label: "Crates", iconName: "contracts" },
];

const defaultNavLinks: NavLinkItem[] = [
  { id: "free-crates", label: "Free Crates", iconName: "free", href: "#crates" },
  { id: "creator-codes", label: "Creator Codes", iconName: "affiliates", href: "#creators" },
  { id: "prime-tiers", label: "Prime Tiers", iconName: "vip", href: "#prime" },
  { id: "trade-faq", label: "Trade Safety", iconName: "faq", href: "#faq" },
];

const defaultLiveDrops: LiveSkinDrop[] = [
  { id: "drop-1", weapon: "P90", skinName: "Asiimov", rarity: "covert", wear: "FN", price: 34.5 },
  { id: "drop-2", weapon: "AWP", skinName: "Hyper Beast", rarity: "covert", wear: "MW", price: 98.2 },
  { id: "drop-3", weapon: "Karambit", skinName: "Crimson Web", rarity: "special", wear: "FT", price: 850.0 },
  { id: "drop-4", weapon: "Glock-18", skinName: "Bullet Queen", rarity: "classified", wear: "FN", price: 62.4 },
  { id: "drop-5", weapon: "Dual Berettas", skinName: "Demolition", rarity: "restricted", wear: "MW", price: 18.7 },
  { id: "drop-6", weapon: "MP9", skinName: "Hydra", rarity: "restricted", wear: "FN", price: 12.0 },
  { id: "drop-7", weapon: "Desert Eagle", skinName: "Trigger", rarity: "restricted", wear: "FT", price: 15.5 },
];

const defaultPromoCards: PromoCardData[] = [
  {
    id: "promo-steam",
    title: "LINK YOUR STEAM INVENTORY",
    subtitle: "Sync verified float values and trade skins with instant Steam guard protection",
    theme: "green",
    authOptions: true,
    href: "#steam-link",
  },
  {
    id: "promo-rewards",
    title: "DAILY ARMORY REWARDS",
    subtitle: "Complete match milestones to unlock weekly weapon crates and sticker capsules",
    theme: "purple",
    href: "#rewards",
  },
];

const defaultCases: CaseItem[] = [
  { id: "case-dreams", name: "Dreams & Nightmares", price: 2.35, accentColor: "from-purple-500/20 to-indigo-600/20", iconName: "crosshair", tag: "Popular" },
  { id: "case-revolution", name: "Revolution Case", price: 3.1, accentColor: "from-rose-500/20 to-pink-600/20", iconName: "flame", tag: "Trending" },
  { id: "case-fracture", name: "Fracture Case", price: 1.85, accentColor: "from-sky-500/20 to-cyan-600/20", iconName: "sparkles" },
  { id: "case-recoil", name: "Recoil Case", price: 2.45, accentColor: "from-amber-500/20 to-orange-600/20", iconName: "trophy", tag: "New" },
  { id: "case-snakebite", name: "Snakebite Case", price: 1.6, accentColor: "from-emerald-500/20 to-teal-600/20", iconName: "zap" },
  { id: "case-weapon", name: "CS:GO Weapon Case", price: 78.5, accentColor: "from-yellow-500/20 to-amber-600/20", iconName: "crown", tag: "Vintage" },
];

const defaultChatMessages: ChatMessage[] = [
  {
    id: "chat-1",
    user: "william",
    avatarUrl: "https://cdn.21st.dev/assets/mirror/86/86cef4b2f9c0b45dcdaaad73803dda830fa5c39950c9a1ef810fb7e08735384c.jpg",
    time: "7:55 AM",
    text: "picked up a clean FN Asiimov",
  },
  {
    id: "chat-2",
    user: "shaggy",
    avatarUrl: "https://cdn.21st.dev/assets/mirror/f2/f2189623d4a0318684c8191d30e89ec434f74784e5cf553935d91f839f60253a.jpg",
    time: "8:02 AM",
    text: "low float pricing looks solid today",
  },
  {
    id: "chat-3",
    user: "smashing",
    avatarUrl: "https://cdn.21st.dev/assets/mirror/07/0774d703dedbaa55c373e4ea1359142219e018c3ae00f67981f705d186368e6c.jpg",
    time: "8:15 AM",
    text: "anyone trading a Butterfly Fade?",
  },
  {
    id: "chat-4",
    user: "vino_costa",
    avatarUrl: "https://cdn.21st.dev/assets/mirror/50/501b7f9db124aca412dc0c48b76a014612a6a06a8958ec18c0a11c14b7227b9c.jpg",
    time: "8:24 AM",
    text: "listed mine in the marketplace",
    isCurrentUser: true,
  },
  {
    id: "chat-5",
    user: "dreadzz",
    avatarUrl: "https://cdn.21st.dev/assets/mirror/f1/f15a199e911dfe4147820461ad9247102fbe5250bcf1b2f3d7123a9e95ca9a0d.jpg",
    time: "8:32 AM",
    text: "steam trade offer came through fast",
  },
  {
    id: "chat-6",
    user: "neo_matrix",
    avatarUrl: "https://cdn.21st.dev/assets/mirror/5a/5ac1ed44859d76147ea408453e818629106cde386232b9f0045860ebee0856a4.jpg",
    time: "8:35 AM",
    text: "just unboxed Karambit Crimson Web!",
  },
];

/* =========================================================================
   MAIN COMPONENT
   ========================================================================= */

export function CSGOGamingShopSteamUI({
  brandName = "CSGO SHOP",
  user = defaultUser,
  gameModes = defaultGameModes,
  navLinks = defaultNavLinks,
  liveDrops = defaultLiveDrops,
  heroHeadline = "Instant Steam Trade & Verified Skin Armory",
  heroSubtitle = "Browse low-float finishes, inspect weapon wear, and unbox curated collections",
  heroCtaText = "Explore Marketplace",
  heroCtaHref = "#cases",
  promoCards = defaultPromoCards,
  cases = defaultCases,
  initialChatMessages = defaultChatMessages,
  showChatSidebar = true,
  onDepositClick,
  onOpenCase,
  onSelectGameMode,
  onSendMessage,
  className,
}: CSGOGamingShopSteamUIProps) {
  const [activeMode, setActiveMode] = React.useState<string>("marketplace");
  const [isLeftCollapsed, setIsLeftCollapsed] = React.useState<boolean>(false);
  const [isChatCollapsed, setIsChatCollapsed] = React.useState<boolean>(false);
  const [searchQuery, setSearchQuery] = React.useState<string>("");
  const [selectedLanguage, setSelectedLanguage] = React.useState<string>("ENG");
  const [isLangMenuOpen, setIsLangMenuOpen] = React.useState<boolean>(false);

  const [chatMessages, setChatMessages] = React.useState<ChatMessage[]>(initialChatMessages);
  const [chatInput, setChatInput] = React.useState<string>("");
  const chatBottomRef = React.useRef<HTMLDivElement>(null);

  const [activeModal, setActiveModal] = React.useState<"deposit" | "daily" | null>(null);
  const [openedCaseResult, setOpenedCaseResult] = React.useState<CaseItem | null>(null);
  const [unboxedSkin, setUnboxedSkin] = React.useState<string | null>(null);
  const [claimedDaily, setClaimedDaily] = React.useState<boolean>(false);

  React.useEffect(() => {
    setChatMessages(initialChatMessages);
  }, [initialChatMessages]);

  React.useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const filteredCases = React.useMemo(() => {
    if (!searchQuery.trim()) return cases;
    const q = searchQuery.toLowerCase();
    return cases.filter((c) => c.name.toLowerCase().includes(q));
  }, [cases, searchQuery]);

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;

    const newMessage: ChatMessage = {
      id: `chat-${Date.now()}`,
      user: user.name,
      avatarUrl: user.avatarUrl,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: trimmed,
      isCurrentUser: true,
    };

    setChatMessages((prev) => [...prev, newMessage]);
    setChatInput("");
    if (onSendMessage) onSendMessage(trimmed);
  };

  const handleOpenCase = (c: CaseItem) => {
    setUnboxedSkin(null);
    setOpenedCaseResult(c);
    if (onOpenCase) onOpenCase(c);
  };

  const handleDepositTrigger = () => {
    if (onDepositClick) {
      onDepositClick();
    } else {
      setActiveModal("deposit");
    }
  };

  return (
    <div
      className={cn(
        "relative w-full min-h-[600px] lg:h-[630px] bg-background text-foreground font-sans antialiased border border-border rounded-2xl overflow-hidden shadow-xl selection:bg-primary selection:text-primary-foreground",
        className
      )}
    >
      <div className="flex h-full w-full">
        {/* 1. LEFT SIDEBAR */}
        <aside
          className={cn(
            "relative z-20 flex flex-col justify-between border-r border-border bg-card transition-[width,padding] duration-300 ease-in-out shrink-0",
            isLeftCollapsed ? "w-16 px-2 py-3.5" : "w-56 px-3.5 py-4"
          )}
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-black text-primary-foreground text-xs shadow-sm">
                  CS
                </div>
                {!isLeftCollapsed && (
                  <span className="text-base font-extrabold tracking-wide text-foreground">
                    {brandName}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsLeftCollapsed(!isLeftCollapsed)}
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                title={isLeftCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-label="Toggle sidebar"
              >
                <ChevronLeft
                  className={cn("h-4 w-4 transition-transform duration-300", isLeftCollapsed && "rotate-180")}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveModal("daily")}
              className={cn(
                "group flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 active:scale-[0.98] cursor-pointer",
                isLeftCollapsed && "px-0"
              )}
              title="Daily rewards"
            >
              <Gift className="h-4 w-4 shrink-0" />
              {!isLeftCollapsed && <span className="text-xs font-bold">Daily Rewards</span>}
            </button>

            {/* 6-Grid Game Modes */}
            <div className={cn("grid gap-1.5", isLeftCollapsed ? "grid-cols-1" : "grid-cols-3")}>
              {gameModes.map((mode) => {
                const isActive = activeMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      setActiveMode(mode.id);
                      if (onSelectGameMode) onSelectGameMode(mode.id);
                    }}
                    className={cn(
                      "relative flex flex-col items-center justify-center rounded-xl border p-2 transition-colors cursor-pointer",
                      isActive
                        ? "border-primary/60 bg-primary/10 text-foreground"
                        : "border-transparent bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                      isLeftCollapsed && "h-9 p-0"
                    )}
                    title={mode.label}
                  >
                    {mode.isHot && !isLeftCollapsed && (
                      <span className="absolute -top-1 -right-1 rounded-full bg-rose-500 px-1 py-0.2 text-[8px] font-bold uppercase text-white">
                        Hot
                      </span>
                    )}

                    <div className="flex h-5 w-5 items-center justify-center">
                      {mode.iconName === "armory" && <Gamepad2 className="h-3.5 w-3.5" />}
                      {mode.iconName === "marketplace" && <Sparkles className="h-3.5 w-3.5 text-primary" />}
                      {mode.iconName === "tournaments" && <Trophy className="h-3.5 w-3.5 text-amber-500" />}
                      {mode.iconName === "loadouts" && <Crosshair className="h-3.5 w-3.5 text-sky-500" />}
                      {mode.iconName === "tradeup" && <Send className="h-3.5 w-3.5 -rotate-45 text-emerald-500" />}
                      {mode.iconName === "contracts" && <Flame className="h-3.5 w-3.5 text-rose-500" />}
                    </div>

                    {!isLeftCollapsed && (
                      <span className="mt-1 text-[10px] font-medium leading-tight line-clamp-1">
                        {mode.label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-0.5 pt-1">
              {navLinks.map((item) => (
                <a
                  key={item.id}
                  href={item.href || "#"}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                    isLeftCollapsed && "justify-center px-0"
                  )}
                  title={item.label}
                >
                  <div className="flex h-4 w-4 shrink-0 items-center justify-center">
                    {item.iconName === "free" && <Gift className="h-3.5 w-3.5 text-amber-500" />}
                    {item.iconName === "affiliates" && <Wallet className="h-3.5 w-3.5 text-purple-500" />}
                    {item.iconName === "vip" && <Trophy className="h-3.5 w-3.5 text-orange-500" />}
                    {item.iconName === "faq" && <Shield className="h-3.5 w-3.5 text-emerald-500" />}
                  </div>
                  {!isLeftCollapsed && <span>{item.label}</span>}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-3 border-t border-border">
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg bg-muted px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted/80 transition-colors cursor-pointer",
                  isLeftCollapsed && "justify-center px-0"
                )}
              >
                <span>{isLeftCollapsed ? selectedLanguage : "English"}</span>
                {!isLeftCollapsed && <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
              </button>

              {isLangMenuOpen && !isLeftCollapsed && (
                <div className="absolute bottom-full left-0 mb-1 w-full rounded-xl border border-border bg-popover p-1 shadow-xl">
                  {["English", "Español", "Deutsch"].map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => {
                        setSelectedLanguage(lang.slice(0, 3).toUpperCase());
                        setIsLangMenuOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-1 text-xs text-popover-foreground hover:bg-muted rounded-md transition-colors cursor-pointer"
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveModal("daily")}
              className={cn(
                "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer",
                isLeftCollapsed && "justify-center px-0"
              )}
            >
              <Headphones className="h-3.5 w-3.5" />
              {!isLeftCollapsed && <span>Trade Support</span>}
            </button>
          </div>
        </aside>

        {/* 2. CENTER MAIN MARKETPLACE */}
        <main className="flex-1 flex flex-col h-full min-w-0 overflow-y-auto bg-background">
          <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-card/90 backdrop-blur-md px-5 py-2.5">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skins or cases..."
                className="w-full rounded-lg border border-border bg-muted/60 pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <div className="hidden sm:flex items-center gap-1.5 rounded-lg bg-muted/70 px-2.5 py-1.5 border border-border">
                <BitcoinBadge className="h-4 w-4" />
                <span className="text-xs font-semibold text-foreground tabular-nums">
                  {user.balanceBtc}
                </span>
              </div>

              <button
                type="button"
                onClick={handleDepositTrigger}
                className="flex items-center gap-1 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 active:scale-[0.98] transition-colors cursor-pointer"
              >
                <span>+ Add Funds</span>
              </button>
            </div>
          </header>

          <div className="flex-1 flex flex-col gap-4 p-4 sm:p-5">
            {/* Live Skin Drops Ticker */}
            <section aria-label="Live skin drops" className="w-full">
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {liveDrops.slice(0, 7).map((drop) => (
                  <div
                    key={drop.id}
                    className={cn(
                      "group flex flex-col items-center justify-between rounded-xl border bg-gradient-to-b p-2 transition-colors hover:border-primary/60",
                      getRarityBadgeColor(drop.rarity)
                    )}
                  >
                    <div className="flex h-8 w-full items-center justify-center text-foreground">
                      <WeaponGraphic weapon={drop.weapon} className="h-6 w-12" />
                    </div>
                    <div className="flex w-full flex-col items-center text-center mt-0.5">
                      <span className="text-[10px] font-bold text-foreground line-clamp-1">
                        {drop.weapon}
                      </span>
                      <span className="text-[9px] text-muted-foreground line-clamp-1">
                        {drop.skinName}
                      </span>
                    </div>
                    <div className="mt-1 rounded bg-background/80 px-1.5 py-0.5 text-[10px] font-semibold text-foreground tabular-nums">
                      ${drop.price.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Hero Featured Banner */}
            <section
              aria-label="Featured armory offer"
              className="relative w-full overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm"
            >
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-primary/10 via-transparent to-amber-500/10" />

              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="max-w-lg">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/25 px-2.5 py-0.5 text-[10px] font-semibold text-primary mb-2">
                    <Shield className="h-3 w-3" />
                    <span>Steam Guard Verified Trades</span>
                  </span>
                  <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground leading-tight">
                    {heroHeadline}
                  </h1>
                  <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground">
                    {heroSubtitle}
                  </p>
                </div>

                <a
                  href={heroCtaHref}
                  onClick={(e) => {
                    e.preventDefault();
                    if (cases[0]) handleOpenCase(cases[0]);
                  }}
                  className="inline-flex items-center justify-center shrink-0 rounded-xl bg-primary px-5 py-2.5 text-xs sm:text-sm font-bold text-primary-foreground shadow-md hover:bg-primary/90 active:scale-[0.98] transition-colors"
                >
                  {heroCtaText}
                </a>
              </div>
            </section>

            {/* Two Promo Cards */}
            <section aria-label="Marketplace highlights" className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="relative overflow-hidden rounded-xl border border-emerald-500/25 bg-card p-4 shadow-xs">
                <div className="flex flex-col justify-between h-full gap-3">
                  <div>
                    <h2 className="text-sm font-extrabold tracking-wide text-foreground uppercase">
                      {promoCards[0]?.title}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {promoCards[0]?.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setActiveModal("deposit")}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      <span>Connect Steam</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted text-foreground">
                      <SteamIcon className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-xl border border-purple-500/25 bg-card p-4 shadow-xs">
                <div className="flex flex-col justify-between h-full gap-3">
                  <div>
                    <h2 className="text-sm font-extrabold tracking-wide text-foreground uppercase">
                      {promoCards[1]?.title}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {promoCards[1]?.subtitle}
                    </p>
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setActiveModal("daily")}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
                    >
                      <span>View Crate Streak</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveModal("daily")}
                      className="rounded-lg bg-purple-500/15 border border-purple-500/30 px-2.5 py-1 text-xs font-semibold text-purple-600 dark:text-purple-300 hover:bg-purple-500/25 transition-colors cursor-pointer"
                    >
                      Claim Key
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Cases Catalog ("TOP CASES") */}
            <section id="cases" aria-label="Top cases" className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-foreground">
                  Featured Weapon Cases
                </h2>
                <span className="text-xs font-medium text-muted-foreground">
                  {filteredCases.length} collections
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {filteredCases.slice(0, 6).map((c) => (
                  <div
                    key={c.id}
                    className="group relative flex flex-col justify-between rounded-xl border border-border bg-card p-3 transition-colors hover:border-primary/50 shadow-xs"
                  >
                    {c.tag && (
                      <span className="absolute top-2 right-2 rounded bg-primary/15 border border-primary/30 px-1.5 py-0.5 text-[8px] font-bold uppercase text-primary">
                        {c.tag}
                      </span>
                    )}

                    <div className="relative my-1.5 flex h-16 w-full items-center justify-center">
                      <div
                        className={cn(
                          "absolute inset-1 rounded-lg bg-gradient-to-tr opacity-60",
                          c.accentColor
                        )}
                      />
                      <div className="relative flex flex-col items-center justify-center rounded-lg bg-background/90 border border-border p-2 shadow-xs">
                        <CaseBadgeIcon iconName={c.iconName} />
                      </div>
                    </div>

                    <div className="mt-1 flex flex-col">
                      <span className="text-[11px] font-bold text-foreground line-clamp-1">
                        {c.name}
                      </span>
                      <span className="text-[11px] font-semibold text-primary mt-0.5 tabular-nums">
                        ${c.price.toFixed(2)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenCase(c)}
                      className="mt-2 w-full rounded-lg bg-muted py-1 text-[11px] font-semibold text-foreground hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
                    >
                      Inspect Case
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>

        {/* 3. RIGHT SIDEBAR (Live Trade Feed Chat) */}
        {showChatSidebar && (
          <aside
            className={cn(
              "relative z-20 hidden md:flex flex-col justify-between border-l border-border bg-card transition-[width,padding] duration-300 ease-in-out shrink-0",
              isChatCollapsed ? "w-14 px-2 py-3.5" : "w-72 p-3.5"
            )}
          >
            <div className="flex flex-col gap-3 border-b border-border pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="h-8 w-8 rounded-full object-cover ring-2 ring-primary/60"
                    />
                    <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-card" />
                  </div>

                  {!isChatCollapsed && (
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-foreground line-clamp-1">
                        {user.name}
                      </span>
                      <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
                        Balance: ${user.balanceUsd.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>

                {!isChatCollapsed && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setActiveModal("deposit")}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                      aria-label="Direct messages"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                    </button>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setActiveModal("daily")}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        aria-label="Notifications"
                      >
                        <Bell className="h-3.5 w-3.5" />
                      </button>
                      {user.notificationsCount && user.notificationsCount > 0 ? (
                        <span className="absolute -top-1 -right-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-primary px-1 text-[8px] font-bold text-primary-foreground">
                          {user.notificationsCount}
                        </span>
                      ) : null}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                  <Users className="h-3.5 w-3.5" />
                  {!isChatCollapsed && (
                    <span className="flex items-center gap-1">
                      <span>{user.onlineCount || 128} online</span>
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setIsChatCollapsed(!isChatCollapsed)}
                  className="flex h-6 w-6 items-center justify-center rounded-md bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  title={isChatCollapsed ? "Expand chat" : "Collapse chat"}
                  aria-label="Toggle chat sidebar"
                >
                  <ChevronRight
                    className={cn("h-3.5 w-3.5 transition-transform duration-300", isChatCollapsed && "rotate-180")}
                  />
                </button>
              </div>
            </div>

            {!isChatCollapsed ? (
              <div className="flex-1 overflow-y-auto pr-1 py-2.5 flex flex-col gap-2.5 min-h-0">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className="flex items-start gap-2 text-xs">
                    <img
                      src={
                        msg.avatarUrl ||
                        "https://cdn.21st.dev/assets/mirror/1e/1e0dd8988f0bce71e2cc5e4d46a6304f1561d5fe40f0d1638053ecba2065c283.jpg"
                      }
                      alt={msg.user}
                      className="h-6 w-6 rounded-full object-cover shrink-0 mt-0.5"
                    />
                    <div className="flex flex-col flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={cn(
                            "font-bold text-[11px] truncate",
                            msg.isCurrentUser ? "text-primary" : "text-foreground"
                          )}
                        >
                          {msg.user}
                        </span>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {msg.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground break-words leading-snug">
                        {msg.text}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={chatBottomRef} />
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <span className="rotate-90 text-[10px] font-bold text-muted-foreground tracking-wider whitespace-nowrap">
                  TRADE CHAT
                </span>
              </div>
            )}

            {!isChatCollapsed && (
              <form onSubmit={handleSendMessage} className="mt-2 flex items-center gap-1.5 border-t border-border pt-2.5">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Write a trade message..."
                  className="flex-1 rounded-lg border border-border bg-muted/60 px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim()}
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
                  aria-label="Send message"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </aside>
        )}
      </div>

      {/* MODALS */}
      {activeModal === "deposit" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">Add Marketplace Funds</h3>
                <p className="text-xs text-muted-foreground">Select a funding method for skin trades</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {[
                { name: "Bitcoin (BTC)", icon: Coins, tag: "Instant" },
                { name: "Ethereum (ETH)", icon: Zap, tag: "Zero Fee" },
                { name: "Steam Skins", icon: Package, tag: "Instant Trade" },
                { name: "Card Payment", icon: CreditCard, tag: "Visa / MC" },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => setActiveModal(null)}
                    className="flex flex-col items-start rounded-xl border border-border bg-muted/40 p-3 hover:border-primary/60 transition-colors cursor-pointer text-left"
                  >
                    <div className="flex w-full items-center justify-between">
                      <Icon className="h-4 w-4 text-foreground" />
                      <span className="text-[10px] font-bold text-primary">{m.tag}</span>
                    </div>
                    <span className="mt-2 text-xs font-semibold text-foreground">{m.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeModal === "daily" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl text-center">
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-500/15 text-purple-500">
              <Gift className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-foreground">Daily Armory Streak</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Claim your daily armory drop to unlock sticker capsules and crate keys.
            </p>
            <div className="mt-4 rounded-xl border border-border bg-muted/50 p-3 text-xs font-medium text-foreground">
              {claimedDaily ? "Claimed: 1x Armory Key added to inventory" : "Today: 1x Armory Key + Sticker Capsule"}
            </div>
            <button
              type="button"
              onClick={() => setClaimedDaily(true)}
              className="mt-4 w-full rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors cursor-pointer"
            >
              {claimedDaily ? "Reward Claimed" : "Claim Armory Drop"}
            </button>
          </div>
        </div>
      )}

      {openedCaseResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-sm rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-2xl text-center">
            <button
              type="button"
              onClick={() => setOpenedCaseResult(null)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-foreground">{openedCaseResult.name}</h3>
            <p className="text-xs text-muted-foreground mt-1">Verified odds &amp; float range preview</p>

            <div className="my-5 flex flex-col items-center justify-center rounded-2xl border border-border bg-muted/40 p-6">
              {unboxedSkin ? (
                <>
                  <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                  <span className="mt-2 text-sm font-bold text-foreground">{unboxedSkin}</span>
                  <span className="text-xs text-muted-foreground">Added to Steam inventory</span>
                </>
              ) : (
                <>
                  <CaseBadgeIcon iconName={openedCaseResult.iconName} />
                  <span className="mt-3 text-xs font-semibold text-foreground">
                    Featured Drop: Covert Rifle / Knife Finish
                  </span>
                  <span className="mt-1 text-sm font-bold text-primary tabular-nums">
                    ${openedCaseResult.price.toFixed(2)}
                  </span>
                </>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOpenedCaseResult(null)}
                className="flex-1 rounded-xl bg-muted py-2 text-xs font-semibold text-foreground hover:bg-muted/80 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => setUnboxedSkin("AK-47 | Nightwish (Field-Tested)")}
                className="flex-1 rounded-xl bg-primary py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 cursor-pointer"
              >
                {unboxedSkin ? "Unbox Again" : "Unbox Case"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CSGOGamingShopSteamUI;
