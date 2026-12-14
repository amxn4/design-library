import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe,
  Search,
  SlidersHorizontal,
  Share2,
  Download,
  Calendar,
  Sun,
  Bell,
  ArrowUpRight,
  MessageSquare,
  Percent,
  TrendingUp,
  TrendingDown,
  LayoutGrid,
  Bookmark,
  ShoppingBag,
  Wallet,
  Users,
  Settings,
  Lock,
  RefreshCw,
  PanelLeft,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const DEFAULT_REFERRAL_URL = "#";

export interface TerritoryNode {
  id: string;
  name: string;
  country: string;
  x: number;
  y: number;
  status: "active" | "target" | "pending";
  revenue?: string;
  deals?: number;
  accounts?: number;
  badgeOffsetX?: number;
  badgeOffsetY?: number;
  highlightColor?: string;
}

export interface TerritoryRoute {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  curvature?: number;
  dashed?: boolean;
  color?: string;
}

export interface SellerPerformance {
  totalVisits: number;
  visitsTrend: number;
  closedDeals: number;
  dealsTrend: number;
  totalRevenue: string;
  revenueTrend: number;
  conversionRate: string;
  conversionTrend: number;
}

export interface Seller {
  id: string;
  name: string;
  avatar: string;
  dealsCount: number;
  statusColor: string;
  role: string;
  routes: TerritoryRoute[];
  activeNodeIds: string[];
  performance: SellerPerformance;
}

export interface SalesTerritoryMapProps {
  title?: string;
  platformName?: string;
  dateLabel?: string;
  user?: {
    name: string;
    role: string;
    avatar: string;
  };
  sellers?: Seller[];
  nodes?: TerritoryNode[];
  initialSellerId?: string;
  deviceFrame?: boolean;
  browserUrl?: string;
  referralUrl?: string;
  onExport?: () => void;
  onShare?: () => void;
  onSelectSeller?: (seller: Seller) => void;
  className?: string;
}

// Built-in realistic SVG avatar data URIs
const AVATAR_ALEX =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23ea580c' rx='40'/%3E%3Cpath d='M22 68c0-12 10-18 18-18s18 6 18 18' fill='%23fdba74'/%3E%3Ccircle cx='40' cy='32' r='14' fill='%23fed7aa'/%3E%3Cpath d='M30 26c3-6 10-8 18-4 4 2 6 6 6 6s-4-2-8-1c-5 1-8 4-16 -1z' fill='%239a3412'/%3E%3Ccircle cx='35' cy='32' r='1.5' fill='%23431407'/%3E%3Ccircle cx='45' cy='32' r='1.5' fill='%23431407'/%3E%3Cpath d='M37 38q3 2 6 0' stroke='%23431407' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";

const AVATAR_JAKE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%231e293b' rx='40'/%3E%3Cpath d='M20 72c0-13 11-20 20-20s20 7 20 20' fill='%2338bdf8'/%3E%3Ccircle cx='40' cy='33' r='14' fill='%23fed7aa'/%3E%3Cpath d='M26 28c2-8 10-12 18-10 6 1 10 5 10 5s-6-1-11 0c-6 2-9 4-17 5z' fill='%231e293b'/%3E%3Ccircle cx='35' cy='33' r='1.5' fill='%230f172a'/%3E%3Ccircle cx='45' cy='33' r='1.5' fill='%230f172a'/%3E%3Cpath d='M37 39q3 2 6 0' stroke='%230f172a' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";

const AVATAR_ETHAN =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23334155' rx='40'/%3E%3Cpath d='M19 72c0-13 11-20 21-20s21 7 21 20' fill='%2310b981'/%3E%3Ccircle cx='40' cy='32' r='14' fill='%23fde68a'/%3E%3Cpath d='M28 24c4-7 14-8 22-2 3 3 4 7 4 7s-5-2-10-1c-5 1-9 4-16 -4z' fill='%23451a03'/%3E%3Ccircle cx='35' cy='32' r='1.5' fill='%231f2937'/%3E%3Ccircle cx='45' cy='32' r='1.5' fill='%231f2937'/%3E%3Cpath d='M37 38q3 2 6 0' stroke='%231f2937' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";

const AVATAR_NOAH =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%231e293b' rx='40'/%3E%3Cpath d='M20 72c0-13 11-20 20-20s20 7 20 20' fill='%2364748b'/%3E%3Ccircle cx='40' cy='33' r='14' fill='%23fbcfe8'/%3E%3Cpath d='M27 26c3-7 12-9 20-4 4 2 5 6 5 6s-5-2-9-1c-5 1-8 4-16 -1z' fill='%233b0764'/%3E%3Ccircle cx='35' cy='33' r='1.5' fill='%231f2937'/%3E%3Ccircle cx='45' cy='33' r='1.5' fill='%231f2937'/%3E%3Cpath d='M37 39q3 2 6 0' stroke='%231f2937' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";

const AVATAR_EMILY =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%230369a1' rx='40'/%3E%3Cpath d='M20 72c0-13 11-20 20-20s20 7 20 20' fill='%2338bdf8'/%3E%3Ccircle cx='40' cy='33' r='14' fill='%23fed7aa'/%3E%3Cpath d='M24 28c1-10 9-16 19-15 8 1 12 7 12 7s-4-3-10-2c-6 1-10 4-16 8 0 7-3 10-5 2z' fill='%2378350f'/%3E%3Ccircle cx='35' cy='33' r='1.5' fill='%231f2937'/%3E%3Ccircle cx='45' cy='33' r='1.5' fill='%231f2937'/%3E%3Cpath d='M37 39q3 2 6 0' stroke='%231f2937' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";

const AVATAR_OLIVIA =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23c2410c' rx='40'/%3E%3Cpath d='M20 72c0-13 11-20 20-20s20 7 20 20' fill='%23fb923c'/%3E%3Ccircle cx='40' cy='33' r='14' fill='%23fed7aa'/%3E%3Cpath d='M25 25c3-8 12-10 20-6 5 3 6 8 6 8s-5-3-10-2c-6 1-9 4-16 0z' fill='%23451a03'/%3E%3Ccircle cx='35' cy='33' r='1.5' fill='%231f2937'/%3E%3Ccircle cx='45' cy='33' r='1.5' fill='%231f2937'/%3E%3Cpath d='M37 39q3 2 6 0' stroke='%231f2937' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";

const AVATAR_MEGAN =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%230f766e' rx='40'/%3E%3Cpath d='M20 72c0-13 11-20 20-20s20 7 20 20' fill='%232dd4bf'/%3E%3Ccircle cx='40' cy='33' r='14' fill='%23fef3c7'/%3E%3Cpath d='M26 27c3-7 11-9 19-5 4 2 6 6 6 6s-5-2-9-1c-5 1-8 4-16 0z' fill='%23134e4a'/%3E%3Ccircle cx='35' cy='33' r='1.5' fill='%23134e4a'/%3E%3Ccircle cx='45' cy='33' r='1.5' fill='%23134e4a'/%3E%3Cpath d='M37 39q3 2 6 0' stroke='%23134e4a' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";

const AVATAR_AVA =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%234338ca' rx='40'/%3E%3Cpath d='M20 72c0-13 11-20 20-20s20 7 20 20' fill='%23818cf8'/%3E%3Ccircle cx='40' cy='33' r='14' fill='%23fde68a'/%3E%3Cpath d='M25 24c4-7 13-8 21-3 4 2 5 6 5 6s-5-2-9-1c-5 1-9 4-17 -2z' fill='%23312e81'/%3E%3Ccircle cx='35' cy='33' r='1.5' fill='%231e1b4b'/%3E%3Ccircle cx='45' cy='33' r='1.5' fill='%231e1b4b'/%3E%3Cpath d='M37 39q3 2 6 0' stroke='%231e1b4b' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";

const AVATAR_LIAM =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%2315803d' rx='40'/%3E%3Cpath d='M20 72c0-13 11-20 20-20s20 7 20 20' fill='%234ade80'/%3E%3Ccircle cx='40' cy='33' r='14' fill='%23fed7aa'/%3E%3Cpath d='M26 27c3-7 11-9 19-5 4 2 6 6 6 6s-5-2-9-1c-5 1-8 4-16 0z' fill='%2314532d'/%3E%3Ccircle cx='35' cy='33' r='1.5' fill='%2314532d'/%3E%3Ccircle cx='45' cy='33' r='1.5' fill='%2314532d'/%3E%3Cpath d='M37 39q3 2 6 0' stroke='%2314532d' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E";

// Global territory nodes mapped cleanly to prevent badge overlaps and match the reference design
const DEFAULT_NODES: TerritoryNode[] = [
  {
    id: "us-nebraska",
    name: "US, Nebraska",
    country: "United States",
    x: 382,
    y: 224,
    status: "active",
    revenue: "$18.4M",
    deals: 165,
    accounts: 84,
    badgeOffsetX: 0,
    badgeOffsetY: 22,
    highlightColor: "#22c55e",
  },
  {
    id: "france-paris",
    name: "France, Paris",
    country: "France",
    x: 588,
    y: 196,
    status: "active",
    revenue: "$14.2M",
    deals: 142,
    accounts: 68,
    badgeOffsetX: 0,
    badgeOffsetY: 22,
    highlightColor: "#22c55e",
  },
  {
    id: "ukraine-kyiv",
    name: "Ukraine, Kyiv",
    country: "Ukraine",
    x: 692,
    y: 192,
    status: "active",
    revenue: "$8.6M",
    deals: 98,
    accounts: 42,
    badgeOffsetX: 0,
    badgeOffsetY: 22,
    highlightColor: "#22c55e",
  },
  {
    id: "india-mumbai",
    name: "India, Mumbai",
    country: "India",
    x: 808,
    y: 254,
    status: "target",
    revenue: "$11.8M",
    deals: 115,
    accounts: 56,
    badgeOffsetX: 0,
    badgeOffsetY: 22,
    highlightColor: "#f59e0b",
  },
  {
    id: "uk-london",
    name: "UK, London",
    country: "United Kingdom",
    x: 574,
    y: 174,
    status: "active",
    revenue: "$15.9M",
    deals: 138,
    accounts: 74,
    badgeOffsetX: 0,
    badgeOffsetY: -28,
    highlightColor: "#22c55e",
  },
  {
    id: "japan-tokyo",
    name: "Japan, Tokyo",
    country: "Japan",
    x: 946,
    y: 202,
    status: "target",
    revenue: "$16.5M",
    deals: 130,
    accounts: 62,
    badgeOffsetX: 0,
    badgeOffsetY: 22,
    highlightColor: "#38bdf8",
  },
  {
    id: "brazil-saopaulo",
    name: "Brazil, São Paulo",
    country: "Brazil",
    x: 432,
    y: 376,
    status: "target",
    revenue: "$7.2M",
    deals: 64,
    accounts: 30,
    badgeOffsetX: 0,
    badgeOffsetY: 22,
    highlightColor: "#f59e0b",
  },
  {
    id: "australia-sydney",
    name: "Australia, Sydney",
    country: "Australia",
    x: 932,
    y: 396,
    status: "target",
    revenue: "$9.4M",
    deals: 82,
    accounts: 38,
    badgeOffsetX: 0,
    badgeOffsetY: 22,
    highlightColor: "#38bdf8",
  },
];

// Default sellers data
const DEFAULT_SELLERS: Seller[] = [
  {
    id: "jake-thompson",
    name: "Jake Thompson",
    avatar: AVATAR_JAKE,
    dealsCount: 450,
    statusColor: "#f59e0b",
    role: "Senior Territory Lead",
    activeNodeIds: ["us-nebraska", "france-paris", "ukraine-kyiv", "india-mumbai"],
    routes: [
      {
        id: "route-ne-fr",
        fromNodeId: "us-nebraska",
        toNodeId: "france-paris",
        curvature: -85,
        dashed: false,
        color: "#22c55e",
      },
      {
        id: "route-fr-ua",
        fromNodeId: "france-paris",
        toNodeId: "ukraine-kyiv",
        curvature: -30,
        dashed: false,
        color: "#22c55e",
      },
      {
        id: "route-ua-in",
        fromNodeId: "ukraine-kyiv",
        toNodeId: "india-mumbai",
        curvature: 25,
        dashed: true,
        color: "#f59e0b",
      },
    ],
    performance: {
      totalVisits: 546,
      visitsTrend: 8,
      closedDeals: 355,
      dealsTrend: -11,
      totalRevenue: "$45m",
      revenueTrend: 23,
      conversionRate: "56.5%",
      conversionTrend: -5,
    },
  },
  {
    id: "ethan-carter",
    name: "Ethan Carter",
    avatar: AVATAR_ETHAN,
    dealsCount: 520,
    statusColor: "#f59e0b",
    role: "Enterprise Director",
    activeNodeIds: ["us-nebraska", "uk-london", "france-paris", "japan-tokyo"],
    routes: [
      {
        id: "route-ne-uk",
        fromNodeId: "us-nebraska",
        toNodeId: "uk-london",
        curvature: -90,
        dashed: false,
        color: "#22c55e",
      },
      {
        id: "route-uk-jp",
        fromNodeId: "uk-london",
        toNodeId: "japan-tokyo",
        curvature: -110,
        dashed: false,
        color: "#38bdf8",
      },
    ],
    performance: {
      totalVisits: 612,
      visitsTrend: 14,
      closedDeals: 410,
      dealsTrend: 19,
      totalRevenue: "$52m",
      revenueTrend: 31,
      conversionRate: "67.0%",
      conversionTrend: 6,
    },
  },
  {
    id: "noah-smith",
    name: "Noah Smith",
    avatar: AVATAR_NOAH,
    dealsCount: 530,
    statusColor: "#f59e0b",
    role: "Strategic Accounts",
    activeNodeIds: ["france-paris", "ukraine-kyiv", "india-mumbai", "australia-sydney"],
    routes: [
      {
        id: "route-fr-ua-2",
        fromNodeId: "france-paris",
        toNodeId: "ukraine-kyiv",
        curvature: -30,
        dashed: false,
        color: "#22c55e",
      },
      {
        id: "route-in-au",
        fromNodeId: "india-mumbai",
        toNodeId: "australia-sydney",
        curvature: 45,
        dashed: true,
        color: "#38bdf8",
      },
    ],
    performance: {
      totalVisits: 580,
      visitsTrend: 5,
      closedDeals: 390,
      dealsTrend: 7,
      totalRevenue: "$48m",
      revenueTrend: 18,
      conversionRate: "62.5%",
      conversionTrend: 2,
    },
  },
  {
    id: "emily-johnson",
    name: "Emily Johnson",
    avatar: AVATAR_EMILY,
    dealsCount: 600,
    statusColor: "#38bdf8",
    role: "Global Head of Sales",
    activeNodeIds: ["us-nebraska", "brazil-saopaulo", "uk-london", "japan-tokyo"],
    routes: [
      {
        id: "route-ne-br",
        fromNodeId: "us-nebraska",
        toNodeId: "brazil-saopaulo",
        curvature: 45,
        dashed: false,
        color: "#f59e0b",
      },
      {
        id: "route-uk-jp-2",
        fromNodeId: "uk-london",
        toNodeId: "japan-tokyo",
        curvature: -110,
        dashed: false,
        color: "#38bdf8",
      },
    ],
    performance: {
      totalVisits: 720,
      visitsTrend: 22,
      closedDeals: 480,
      dealsTrend: 28,
      totalRevenue: "$61m",
      revenueTrend: 35,
      conversionRate: "66.7%",
      conversionTrend: 9,
    },
  },
  {
    id: "olivia-brown",
    name: "Olivia Brown",
    avatar: AVATAR_OLIVIA,
    dealsCount: 410,
    statusColor: "#f59e0b",
    role: "Regional Account Exec",
    activeNodeIds: ["france-paris", "ukraine-kyiv", "india-mumbai"],
    routes: [
      {
        id: "route-fr-in",
        fromNodeId: "france-paris",
        toNodeId: "india-mumbai",
        curvature: 40,
        dashed: false,
        color: "#22c55e",
      },
    ],
    performance: {
      totalVisits: 490,
      visitsTrend: 2,
      closedDeals: 310,
      dealsTrend: -4,
      totalRevenue: "$38m",
      revenueTrend: 12,
      conversionRate: "54.0%",
      conversionTrend: -1,
    },
  },
  {
    id: "megan-smith",
    name: "Megan Smith",
    avatar: AVATAR_MEGAN,
    dealsCount: 375,
    statusColor: "#f59e0b",
    role: "Territory Specialist",
    activeNodeIds: ["us-nebraska", "brazil-saopaulo"],
    routes: [
      {
        id: "route-ne-br-2",
        fromNodeId: "us-nebraska",
        toNodeId: "brazil-saopaulo",
        curvature: 60,
        dashed: true,
        color: "#f59e0b",
      },
    ],
    performance: {
      totalVisits: 440,
      visitsTrend: 1,
      closedDeals: 280,
      dealsTrend: 3,
      totalRevenue: "$33m",
      revenueTrend: 9,
      conversionRate: "51.2%",
      conversionTrend: 1,
    },
  },
  {
    id: "ava-davis",
    name: "Ava Davis",
    avatar: AVATAR_AVA,
    dealsCount: 480,
    statusColor: "#38bdf8",
    role: "Senior Growth Manager",
    activeNodeIds: ["uk-london", "japan-tokyo", "australia-sydney"],
    routes: [
      {
        id: "route-jp-au",
        fromNodeId: "japan-tokyo",
        toNodeId: "australia-sydney",
        curvature: 30,
        dashed: false,
        color: "#38bdf8",
      },
    ],
    performance: {
      totalVisits: 530,
      visitsTrend: 9,
      closedDeals: 360,
      dealsTrend: 14,
      totalRevenue: "$44m",
      revenueTrend: 21,
      conversionRate: "58.1%",
      conversionTrend: 4,
    },
  },
  {
    id: "liam-johnson",
    name: "Liam Johnson",
    avatar: AVATAR_LIAM,
    dealsCount: 490,
    statusColor: "#22c55e",
    role: "Key Account Director",
    activeNodeIds: ["us-nebraska", "france-paris", "ukraine-kyiv"],
    routes: [
      {
        id: "route-ne-fr-3",
        fromNodeId: "us-nebraska",
        toNodeId: "france-paris",
        curvature: -80,
        dashed: false,
        color: "#22c55e",
      },
    ],
    performance: {
      totalVisits: 560,
      visitsTrend: 11,
      closedDeals: 375,
      dealsTrend: 15,
      totalRevenue: "$46m",
      revenueTrend: 24,
      conversionRate: "59.5%",
      conversionTrend: 3,
    },
  },
];

export function SalesTerritoryMap({
  title = "Sales territory map",
  platformName = "GeoSales platform",
  dateLabel = "21 Oct",
  user = {
    name: "Alex Fox",
    role: "CEO, admin",
    avatar: AVATAR_ALEX,
  },
  sellers = DEFAULT_SELLERS,
  nodes = DEFAULT_NODES,
  initialSellerId = "jake-thompson",
  deviceFrame = true,
  browserUrl = "Qurtubiks.com",
  referralUrl = DEFAULT_REFERRAL_URL,
  onExport,
  onShare,
  onSelectSeller,
  className,
}: SalesTerritoryMapProps) {
  const [selectedSellerId, setSelectedSellerId] = React.useState<string>(initialSellerId);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isRegionCollapsed, setIsRegionCollapsed] = React.useState(false);
  const [hoveredNodeId, setHoveredNodeId] = React.useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<"Overview" | "Monitoring" | "Predictive AI">(
    "Overview"
  );
  const [activeDockIcon, setActiveDockIcon] = React.useState<string>("globe");

  const currentSeller =
    sellers.find((s) => s.id === selectedSellerId) || sellers[0] || DEFAULT_SELLERS[0];

  const filteredSellers = React.useMemo(() => {
    if (!searchQuery.trim()) return sellers;
    const q = searchQuery.toLowerCase();
    return sellers.filter((s) => s.name.toLowerCase().includes(q) || s.role.toLowerCase().includes(q));
  }, [sellers, searchQuery]);

  const handleSelectSeller = (seller: Seller) => {
    setSelectedSellerId(seller.id);
    if (onSelectSeller) {
      onSelectSeller(seller);
    }
  };

  const handleExport = () => {
    if (onExport) {
      onExport();
    } else {
      window.open(referralUrl, "_blank");
    }
  };

  const isExternalReferral = /^https?:\/\//i.test(referralUrl);

  const handleShare = () => {
    if (onShare) {
      onShare();
    } else if (isExternalReferral) {
      window.open(referralUrl, "_blank", "noopener,noreferrer");
    }
  };

  // World map coordinates & flight arc calculation
  const getArcPath = (fromNode: TerritoryNode, toNode: TerritoryNode, curvature = -60) => {
    const midX = (fromNode.x + toNode.x) / 2;
    const midY = (fromNode.y + toNode.y) / 2 + curvature;
    return `M ${fromNode.x} ${fromNode.y} Q ${midX} ${midY}, ${toNode.x} ${toNode.y}`;
  };

  // Main UI inner dashboard content
  const dashboardContent = (
    <div className="relative flex flex-col w-full bg-[#0d0f12] text-neutral-100 font-sans selection:bg-emerald-500 selection:text-black overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
      {/* Top Main Navigation Bar */}
      <header className="flex items-center justify-between px-5 sm:px-6 py-3 border-b border-white/5 bg-[#101217]/90 backdrop-blur-md z-20">
        <div className="flex items-center gap-7">
          <a
            href={referralUrl}
            target={isExternalReferral ? "_blank" : undefined}
            rel={isExternalReferral ? "noopener noreferrer" : undefined}
            className="flex items-center gap-2.5 text-white/95 font-medium text-xs sm:text-sm tracking-tight transition hover:text-white"
          >
            <div className="w-5 h-5 rounded-md bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center text-[10px] font-bold text-neutral-950 shadow-sm shadow-amber-500/30">
              S
            </div>
            <span>{platformName}</span>
          </a>

          <nav className="hidden md:flex items-center gap-6">
            {(["Overview", "Monitoring", "Predictive AI"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "text-xs tracking-wide transition-colors py-1 relative",
                  activeTab === tab
                    ? "text-white font-medium"
                    : "text-neutral-400 hover:text-neutral-200"
                )}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-emerald-500 rounded-full"
                  />
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3.5">
          <div className="flex items-center gap-1 text-neutral-400">
            <button
              type="button"
              className="p-1.5 rounded-lg hover:text-white hover:bg-white/5 transition"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="p-1.5 rounded-lg hover:text-white hover:bg-white/5 transition"
              aria-label="Toggle theme"
            >
              <Sun className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="p-1.5 rounded-lg hover:text-white hover:bg-white/5 transition relative"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </button>
          </div>

          <div className="h-4 w-px bg-white/10 hidden sm:block" />

          <a
            href={referralUrl}
            target={isExternalReferral ? "_blank" : undefined}
            rel={isExternalReferral ? "noopener noreferrer" : undefined}
            className="flex items-center gap-2.5 group transition"
          >
            <img
              src={user.avatar}
              alt={user.name}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full ring-1 ring-white/20 group-hover:ring-emerald-500/50 transition object-cover"
            />
            <div className="text-left hidden sm:block">
              <div className="text-xs font-semibold text-white group-hover:text-emerald-400 transition leading-tight">
                {user.name}
              </div>
              <div className="text-[10px] text-neutral-400 leading-tight">{user.role}</div>
            </div>
          </a>
        </div>
      </header>

      {/* Main Workspace with Left Dock and Map Stage */}
      <div className="flex flex-1 min-h-[560px] sm:min-h-[600px] relative overflow-hidden">
        {/* Left Vertical Icon Dock */}
        <aside className="w-13 sm:w-14 border-r border-white/5 bg-[#0e1015] flex flex-col items-center justify-between py-3.5 z-20 shrink-0">
          <div className="flex flex-col items-center gap-4 w-full">
            <button
              type="button"
              onClick={() => setActiveDockIcon("grid")}
              className={cn(
                "p-2.5 rounded-xl transition relative group",
                activeDockIcon === "grid"
                  ? "text-emerald-400 bg-emerald-500/10"
                  : "text-neutral-400 hover:text-neutral-200 hover:bg-white/5"
              )}
              title="Dashboard"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveDockIcon("bookmark")}
              className={cn(
                "p-2.5 rounded-xl transition relative group",
                activeDockIcon === "bookmark"
                  ? "text-emerald-400 bg-emerald-500/10"
                  : "text-neutral-400 hover:text-neutral-200 hover:bg-white/5"
              )}
              title="Bookmarks"
            >
              <Bookmark className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveDockIcon("globe")}
              className={cn(
                "p-2.5 rounded-xl transition relative group",
                activeDockIcon === "globe"
                  ? "text-emerald-400 bg-emerald-500/10 shadow-sm shadow-emerald-500/20"
                  : "text-neutral-400 hover:text-neutral-200 hover:bg-white/5"
              )}
              title="Territory Map"
            >
              <Globe className="w-4 h-4" />
              {activeDockIcon === "globe" && (
                <span className="absolute -left-1 top-2.5 bottom-2.5 w-1 bg-emerald-500 rounded-r-full" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveDockIcon("percent")}
              className={cn(
                "p-2.5 rounded-xl transition relative group",
                activeDockIcon === "percent"
                  ? "text-emerald-400 bg-emerald-500/10"
                  : "text-neutral-400 hover:text-neutral-200 hover:bg-white/5"
              )}
              title="Deals"
            >
              <Percent className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveDockIcon("cart")}
              className={cn(
                "p-2.5 rounded-xl transition relative group",
                activeDockIcon === "cart"
                  ? "text-emerald-400 bg-emerald-500/10"
                  : "text-neutral-400 hover:text-neutral-200 hover:bg-white/5"
              )}
              title="Orders"
            >
              <ShoppingBag className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveDockIcon("wallet")}
              className={cn(
                "p-2.5 rounded-xl transition relative group",
                activeDockIcon === "wallet"
                  ? "text-emerald-400 bg-emerald-500/10"
                  : "text-neutral-400 hover:text-neutral-200 hover:bg-white/5"
              )}
              title="Finance"
            >
              <Wallet className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveDockIcon("team")}
              className={cn(
                "p-2.5 rounded-xl transition relative group",
                activeDockIcon === "team"
                  ? "text-emerald-400 bg-emerald-500/10"
                  : "text-neutral-400 hover:text-neutral-200 hover:bg-white/5"
              )}
              title="Sales Team"
            >
              <Users className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col items-center gap-2.5 w-full">
            <button
              type="button"
              className="p-2.5 rounded-xl text-neutral-400 hover:text-neutral-200 hover:bg-white/5 transition"
              title="Chat"
            >
              <MessageSquare className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="p-2.5 rounded-xl text-neutral-400 hover:text-neutral-200 hover:bg-white/5 transition"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </aside>

        {/* Center Canvas / Territory Stage */}
        <div className="flex-1 flex flex-col relative bg-[#0b0d10] overflow-hidden">
          {/* Subheader / Page Title & Actions */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-6 pt-4 pb-2 z-10">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">{title}</h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#171a21] border border-white/10 text-xs font-medium text-neutral-300 hover:text-white hover:border-white/20 transition shadow-sm"
              >
                <span>{dateLabel}</span>
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#171a21] border border-white/10 text-xs font-medium text-neutral-300 hover:text-white hover:border-white/20 transition shadow-sm"
              >
                <span>Share report</span>
                <Share2 className="w-3.5 h-3.5 text-neutral-400" />
              </button>

              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-semibold text-white transition shadow-sm hover:shadow-emerald-500/10"
              >
                <span>Export map</span>
                <Download className="w-3.5 h-3.5 text-emerald-400" />
              </button>
            </div>
          </div>

          {/* Interactive World Map Area */}
          <div className="flex-1 relative w-full h-full min-h-[460px]">
            {/* World Map Vector Projection */}
            <svg
              viewBox="0 0 1000 480"
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-full object-cover pointer-events-none select-none"
              style={{ filter: "drop-shadow(0 0 20px rgba(0,0,0,0.5))" }}
            >
              <defs>
                <radialGradient id="gridGlow" cx="60%" cy="45%" r="65%">
                  <stop offset="0%" stopColor="#18202c" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#0b0d10" stopOpacity="0" />
                </radialGradient>

                <linearGradient id="arcGreenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#86efac" stopOpacity="1" />
                  <stop offset="100%" stopColor="#22c55e" stopOpacity="0.9" />
                </linearGradient>

                <linearGradient id="arcOrangeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.95" />
                </linearGradient>

                <filter id="glowGreen" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Background ambient lighting */}
              <rect x="0" y="0" width="1000" height="480" fill="url(#gridGlow)" />

              {/* Subtle Grid Coordinates */}
              <g stroke="rgba(255,255,255,0.03)" strokeWidth="1" strokeDasharray="3 3">
                <line x1="0" y1="120" x2="1000" y2="120" />
                <line x1="0" y1="240" x2="1000" y2="240" />
                <line x1="0" y1="360" x2="1000" y2="360" />
                <line x1="200" y1="0" x2="200" y2="480" />
                <line x1="400" y1="0" x2="400" y2="480" />
                <line x1="600" y1="0" x2="600" y2="480" />
                <line x1="800" y1="0" x2="800" y2="480" />
              </g>

              {/* World Continents Geographic SVG Paths */}
              <g fill="#171b23" stroke="#222834" strokeWidth="0.8" className="transition-colors duration-500">
                {/* North America */}
                <path d="M 220 100 Q 260 80, 340 85 Q 390 70, 430 100 Q 450 140, 420 160 Q 460 180, 440 220 Q 420 250, 415 280 Q 395 290, 380 270 Q 350 270, 330 240 Q 290 240, 280 200 Q 240 190, 230 150 Z" />
                {/* Alaska */}
                <path d="M 210 110 Q 240 100, 260 120 Q 230 140, 210 110 Z" />
                {/* Greenland */}
                <path d="M 450 50 Q 500 50, 510 80 Q 480 110, 450 80 Z" />
                {/* Mexico & Central America */}
                <path d="M 330 250 Q 360 260, 370 290 Q 390 300, 385 320 Q 365 310, 340 280 Z" />
                {/* South America */}
                <path d="M 380 320 Q 440 310, 480 340 Q 495 380, 470 430 Q 430 470, 405 475 Q 395 440, 390 390 Q 370 350, 380 320 Z" />
                {/* Europe */}
                <path d="M 550 130 Q 610 120, 650 140 Q 670 165, 650 205 Q 610 215, 570 210 Q 555 180, 550 130 Z" />
                {/* Scandinavia */}
                <path d="M 590 90 Q 625 80, 630 120 Q 605 135, 590 90 Z" />
                {/* United Kingdom & Ireland */}
                <path d="M 550 145 Q 570 140, 570 165 Q 550 170, 550 145 Z" />
                {/* Africa */}
                <path d="M 550 220 Q 640 220, 670 270 Q 670 330, 630 390 Q 600 420, 575 400 Q 550 360, 540 310 Q 520 270, 550 220 Z" />
                {/* Madagascar */}
                <path d="M 680 360 Q 695 360, 690 395 Q 675 395, 680 360 Z" />
                {/* Asia / Eurasia */}
                <path d="M 650 130 Q 760 110, 880 120 Q 960 140, 960 200 Q 920 240, 890 280 Q 830 290, 780 300 Q 750 290, 740 260 Q 690 240, 670 190 Z" />
                {/* India Peninsula */}
                <path d="M 760 240 Q 820 240, 830 280 Q 800 320, 780 325 Q 765 290, 760 240 Z" />
                {/* Japan */}
                <path d="M 930 180 Q 950 190, 940 220 Q 925 210, 930 180 Z" />
                {/* Southeast Asia Islands / Indonesia */}
                <path d="M 850 320 Q 910 320, 920 350 Q 860 360, 850 320 Z" />
                {/* Australia */}
                <path d="M 860 360 Q 940 350, 965 390 Q 945 440, 885 445 Q 850 415, 860 360 Z" />
              </g>

              {/* Territory Highlights on Landmass (Translucent Green & Amber Overlays) */}
              <g className="transition-opacity duration-300">
                {/* Highlight Central US (Nebraska) */}
                <path
                  d="M 365 210 Q 402 210, 402 238 Q 370 242, 365 210 Z"
                  fill="#22c55e"
                  fillOpacity="0.25"
                  stroke="#22c55e"
                  strokeWidth="1.2"
                />
                {/* Highlight France (Paris) */}
                <path
                  d="M 574 184 Q 602 182, 602 208 Q 578 210, 574 184 Z"
                  fill="#22c55e"
                  fillOpacity="0.3"
                  stroke="#22c55e"
                  strokeWidth="1.2"
                />
                {/* Highlight Ukraine (Kyiv) */}
                <path
                  d="M 678 180 Q 708 180, 708 206 Q 680 208, 678 180 Z"
                  fill="#22c55e"
                  fillOpacity="0.3"
                  stroke="#22c55e"
                  strokeWidth="1.2"
                />
                {/* Highlight India (Mumbai) */}
                <path
                  d="M 788 238 Q 828 238, 830 272 Q 800 296, 788 238 Z"
                  fill="#f59e0b"
                  fillOpacity="0.25"
                  stroke="#f59e0b"
                  strokeWidth="1.2"
                />
              </g>

              {/* Flight Arcs / Route Connections */}
              <g>
                {currentSeller.routes.map((route) => {
                  const fromNode = nodes.find((n) => n.id === route.fromNodeId);
                  const toNode = nodes.find((n) => n.id === route.toNodeId);
                  if (!fromNode || !toNode) return null;

                  const pathD = getArcPath(fromNode, toNode, route.curvature ?? -60);
                  const isDashed = route.dashed;
                  const isAmber = route.color?.includes("f59e0b");

                  return (
                    <g key={route.id} className="transition-opacity duration-500">
                      {/* Arc subtle background glow stroke */}
                      <path
                        d={pathD}
                        fill="none"
                        stroke={isAmber ? "#f59e0b" : "#22c55e"}
                        strokeWidth="4"
                        strokeOpacity="0.2"
                        strokeLinecap="round"
                        filter="url(#glowGreen)"
                      />

                      {/* Main Arc Line */}
                      <path
                        d={pathD}
                        fill="none"
                        stroke={isAmber ? "url(#arcOrangeGrad)" : "url(#arcGreenGrad)"}
                        strokeWidth={isDashed ? "1.6" : "2"}
                        strokeDasharray={isDashed ? "4 4" : undefined}
                        strokeLinecap="round"
                        className="transition-opacity duration-300"
                      />
                    </g>
                  );
                })}
              </g>

              {/* Active Territory Node Indicators & Target Rings */}
              {nodes.map((node) => {
                const isConnected = currentSeller.activeNodeIds.includes(node.id);
                if (!isConnected) return null;

                const isTarget = node.status === "target" || node.highlightColor === "#f59e0b";
                const dotColor = isTarget ? "#f59e0b" : "#22c55e";

                return (
                  <g key={`marker-${node.id}`} className="transition-transform duration-300">
                    {/* Elliptical radar ring matching reference screenshot */}
                    <ellipse
                      cx={node.x}
                      cy={node.y}
                      rx="14"
                      ry="8"
                      fill="none"
                      stroke={dotColor}
                      strokeWidth="1"
                      strokeOpacity="0.5"
                    />

                    {/* Outer ring */}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="4.5"
                      fill="#0d0f12"
                      stroke={dotColor}
                      strokeWidth="1.5"
                    />

                    {/* Center bright dot */}
                    <circle cx={node.x} cy={node.y} r="2.2" fill={dotColor} />
                  </g>
                );
              })}
            </svg>

            {/* Interactive Floating Node Badges */}
            <div className="absolute inset-0 pointer-events-none">
              {nodes.map((node) => {
                const isConnected = currentSeller.activeNodeIds.includes(node.id);
                if (!isConnected) return null;

                const isHovered = hoveredNodeId === node.id;
                const isSelected = selectedNodeId === node.id;
                const isTarget = node.status === "target" || node.highlightColor === "#f59e0b";

                // Percent coordinates based on 1000 x 480 viewBox
                const leftPercent = (node.x / 1000) * 100;
                const topPercent = (node.y / 480) * 100;

                return (
                  <div
                    key={`badge-${node.id}`}
                    style={{
                      left: `${leftPercent}%`,
                      top: `${topPercent}%`,
                      transform: `translate(-50%, ${node.badgeOffsetY ?? 22}px)`,
                    }}
                    className="absolute pointer-events-auto z-10"
                    onMouseEnter={() => setHoveredNodeId(node.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    onClick={() => setSelectedNodeId(node.id === selectedNodeId ? null : node.id)}
                  >
                    <div
                      className={cn(
                        "group cursor-pointer select-none px-2 py-0.5 rounded-md text-[10px] font-medium tracking-tight backdrop-blur-md transition-colors transition-transform duration-200 shadow-lg border",
                        isHovered || isSelected
                          ? "bg-[#181c24] text-white border-white/30 scale-105"
                          : "bg-[#14171e]/95 text-neutral-200 border-white/10 hover:border-white/20"
                      )}
                    >
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <span
                          className={cn(
                            "w-1.5 h-1.5 rounded-full shrink-0",
                            isTarget ? "bg-amber-400" : "bg-emerald-400"
                          )}
                        />
                        <span>{node.name}</span>
                      </div>

                      {/* Expandable Details Tooltip on Hover / Click */}
                      <AnimatePresence>
                        {(isHovered || isSelected) && (
                          <motion.div
                            initial={{ opacity: 0, y: 4, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 4, scale: 0.95 }}
                            transition={{ duration: 0.15 }}
                            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-44 p-2.5 rounded-xl bg-[#141820] border border-white/15 shadow-2xl text-[10px] z-30"
                          >
                            <div className="font-semibold text-white mb-1.5 flex items-center justify-between">
                              <span>{node.country}</span>
                              <span
                                className={cn(
                                  "text-[9px] uppercase px-1 py-0.5 rounded",
                                  isTarget ? "bg-amber-500/20 text-amber-300" : "bg-emerald-500/20 text-emerald-300"
                                )}
                              >
                                {node.status}
                              </span>
                            </div>
                            <div className="space-y-1 text-neutral-300">
                              <div className="flex justify-between">
                                <span className="text-neutral-400">Territory Revenue:</span>
                                <span className="font-medium text-white">{node.revenue}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-neutral-400">Total Deals:</span>
                                <span className="font-medium text-white">{node.deals}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-neutral-400">Active Rep:</span>
                                <span className="font-medium text-emerald-400">{currentSeller.name}</span>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Left Collapsible Region Panel */}
            <div className="absolute top-4 left-4 z-10 w-68 max-w-[calc(100%-2rem)]">
              <div className="rounded-2xl border border-white/10 bg-[#12141a]/95 backdrop-blur-xl shadow-2xl p-3 text-neutral-200">
                {/* Region Header */}
                <div className="flex items-center justify-between px-1.5 py-1 mb-2">
                  <span className="text-xs font-semibold text-white tracking-wide">Region</span>
                  <button
                    type="button"
                    onClick={() => setIsRegionCollapsed(!isRegionCollapsed)}
                    className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-white/5 transition"
                    aria-label="Toggle region panel"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {!isRegionCollapsed && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Search & Filter Bar */}
                    <div className="flex items-center gap-2 mb-2.5">
                      <div className="relative flex-1">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search seller"
                          className="w-full bg-[#181b22] border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-neutral-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500/50 focus-visible:border-emerald-500/50 transition-colors"
                        />
                      </div>
                      <button
                        type="button"
                        className="p-2 rounded-xl bg-[#181b22] border border-white/10 text-neutral-400 hover:text-white hover:border-white/20 transition"
                        aria-label="Filter"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Sellers Scrollable List */}
                    <div className="space-y-1 max-h-68 overflow-y-auto pr-1 select-none custom-scrollbar">
                      {filteredSellers.map((seller) => {
                        const isSelected = seller.id === selectedSellerId;

                        return (
                          <div
                            key={seller.id}
                            onClick={() => handleSelectSeller(seller)}
                            className={cn(
                              "flex items-center justify-between p-2 rounded-xl cursor-pointer transition-colors duration-150 border",
                              isSelected
                                ? "bg-[#181c24] border-emerald-500/30 text-white shadow-sm shadow-emerald-500/5"
                                : "bg-[#14171d]/60 border-transparent hover:bg-[#181b22] text-neutral-300"
                            )}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="relative shrink-0">
                                <img
                                  src={seller.avatar}
                                  alt={seller.name}
                                  className="w-7.5 h-7.5 rounded-full object-cover ring-1 ring-white/10"
                                />
                                <span
                                  className="absolute bottom-0 right-0 w-2 h-2 rounded-full border border-[#12141a]"
                                  style={{ backgroundColor: seller.statusColor }}
                                />
                              </div>

                              <div className="min-w-0">
                                <div className="text-xs font-medium text-white truncate">
                                  {seller.name}
                                </div>
                                <div className="text-[10px] text-neutral-400 truncate">
                                  {seller.dealsCount} deals
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0 text-neutral-400">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(referralUrl, "_blank");
                                }}
                                className="p-1 rounded-lg hover:text-white hover:bg-white/5 transition"
                                title="Message seller"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(referralUrl, "_blank");
                                }}
                                className="p-1 rounded-lg hover:text-emerald-400 hover:bg-white/5 transition"
                                title="Deals breakdown"
                              >
                                <Percent className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Bottom Right Performance Metrics Card */}
            <div className="absolute bottom-4 right-4 z-10 w-full max-w-sm sm:max-w-md">
              <div className="rounded-2xl border border-white/10 bg-[#12141a]/95 backdrop-blur-xl shadow-2xl p-3.5 text-neutral-200">
                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white tracking-wide">
                      {currentSeller.name} Performance
                    </span>
                  </div>
                  <a
                    href={referralUrl}
                    target={isExternalReferral ? "_blank" : undefined}
                    rel={isExternalReferral ? "noopener noreferrer" : undefined}
                    className="p-1 text-neutral-400 hover:text-white hover:bg-white/5 rounded-md transition"
                    title="View performance report"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                  {/* Total Visits */}
                  <div>
                    <div className="text-[10px] text-neutral-400 mb-0.5">Total Visits</div>
                    <div className="text-base sm:text-lg font-bold text-white tracking-tight">
                      {currentSeller.performance.totalVisits}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-emerald-400 mt-0.5">
                      <TrendingUp className="w-3 h-3" />
                      <span>{Math.abs(currentSeller.performance.visitsTrend)}%</span>
                    </div>
                  </div>

                  {/* Closed Deals */}
                  <div>
                    <div className="text-[10px] text-neutral-400 mb-0.5">Closed Deals</div>
                    <div className="text-base sm:text-lg font-bold text-white tracking-tight">
                      {currentSeller.performance.closedDeals}
                    </div>
                    <div
                      className={cn(
                        "flex items-center gap-1 text-[10px] mt-0.5",
                        currentSeller.performance.dealsTrend >= 0
                          ? "text-emerald-400"
                          : "text-rose-400"
                      )}
                    >
                      {currentSeller.performance.dealsTrend >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingDown className="w-3 h-3" />
                      )}
                      <span>{Math.abs(currentSeller.performance.dealsTrend)}%</span>
                    </div>
                  </div>

                  {/* Total Revenue */}
                  <div>
                    <div className="text-[10px] text-neutral-400 mb-0.5">Total Revenue</div>
                    <div className="text-base sm:text-lg font-bold text-white tracking-tight">
                      {currentSeller.performance.totalRevenue}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-emerald-400 mt-0.5">
                      <TrendingUp className="w-3 h-3" />
                      <span>{Math.abs(currentSeller.performance.revenueTrend)}%</span>
                    </div>
                  </div>

                  {/* Conversion Rate */}
                  <div>
                    <div className="text-[10px] text-neutral-400 mb-0.5">Conversion Rate</div>
                    <div className="text-base sm:text-lg font-bold text-white tracking-tight">
                      {currentSeller.performance.conversionRate}
                    </div>
                    <div
                      className={cn(
                        "flex items-center gap-1 text-[10px] mt-0.5",
                        currentSeller.performance.conversionTrend >= 0
                          ? "text-emerald-400"
                          : "text-rose-400"
                      )}
                    >
                      {currentSeller.performance.conversionTrend >= 0 ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingDown className="w-3 h-3" />
                      )}
                      <span>{Math.abs(currentSeller.performance.conversionTrend)}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // If deviceFrame is false, render direct dashboard
  if (!deviceFrame) {
    return <div className={cn("w-full", className)}>{dashboardContent}</div>;
  }

  // Tablet Device Mockup Wrapper (matching reference image)
  return (
    <div className={cn("w-full max-w-5xl mx-auto flex flex-col items-center", className)}>
      {/* Sleek Tablet Enclosure */}
      <div className="w-full rounded-[24px] p-2.5 sm:p-3 bg-[#1a1c21] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative">
        {/* Device Camera Pinhole */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#0a0a0c] border border-white/10" />

        {/* Browser Top Chrome */}
        <div className="flex items-center justify-between px-3 py-1.5 mb-2 rounded-t-xl bg-[#14161a] border-b border-white/5 text-neutral-400 text-xs">
          <div className="flex items-center gap-3">
            <PanelLeft className="w-3.5 h-3.5 hover:text-white cursor-pointer" />
            <div className="flex items-center gap-1.5 text-neutral-500">
              <ChevronLeft className="w-3.5 h-3.5 hover:text-white cursor-pointer" />
              <ChevronRight className="w-3.5 h-3.5 hover:text-white cursor-pointer" />
            </div>
          </div>

          {/* URL Address Bar */}
          <div className="flex items-center justify-between w-64 sm:w-80 px-3 py-1 rounded-lg bg-[#0e1014] border border-white/5 text-[11px] text-neutral-300">
            <div className="flex items-center gap-1.5">
              <Lock className="w-3 h-3 text-neutral-500" />
              <span className="tracking-tight text-neutral-200">{browserUrl}</span>
            </div>
            <RefreshCw className="w-3 h-3 text-neutral-500 hover:text-white cursor-pointer" />
          </div>

          <div className="flex items-center gap-3">
            <Download className="w-3.5 h-3.5 hover:text-white cursor-pointer" />
            <Share2 className="w-3.5 h-3.5 hover:text-white cursor-pointer" />
            <span className="text-sm leading-none hover:text-white cursor-pointer">+</span>
            <LayoutGrid className="w-3.5 h-3.5 hover:text-white cursor-pointer" />
          </div>
        </div>

        {/* Dashboard Screen Content */}
        {dashboardContent}
      </div>

      {/* Presentation Category Badges (matching design bottom row) */}
      <div className="w-full flex items-center justify-between mt-3 px-2 text-xs text-neutral-400">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-medium">
            GeoSales
          </span>
          <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-neutral-300 font-medium">
            SaaS
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-neutral-300 font-medium">
            Web App
          </span>
          <a
            href={referralUrl}
            target={isExternalReferral ? "_blank" : undefined}
            rel={isExternalReferral ? "noopener noreferrer" : undefined}
            className="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 font-medium transition"
          >
            UX/UI design
          </a>
        </div>
      </div>
    </div>
  );
}

export default SalesTerritoryMap;

