"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowUpRight, Check, Link2 } from "lucide-react";

/**
 * Default referral URL used on high-intent action links when no custom destination is supplied.
 */
export const TWENTY_FIRST_REFERRAL_URL = "#";

/**
 * Merges conditional Tailwind class names cleanly.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Supported native operating system targets for deep-link routing.
 */
export type DeepLinkOsTarget = "android" | "ios";

/**
 * Individual destination route supported by a platform.
 */
export interface DeepLinkRoute {
  /** Unique identifier for the route within its platform. */
  id: string;
  /** Short chip label displayed inside the route selector. */
  label: string;
  /** Path appended to the platform domain when this route is active. */
  path: string;
}

/**
 * Platform entry positioned along the interactive arc and linked to the route preview card.
 */
export interface DeepLinkPlatform {
  /** Unique platform identifier. */
  id: string;
  /** Display name rendered in the preview header and accessibility labels. */
  name: string;
  /** Base domain shown inside the live URL preview pill. */
  domain: string;
  /** Tailwind background classes applied to the circular platform node. */
  badgeClassName?: string;
  /** Optional custom icon element or component overriding the built-in brand mark. */
  icon?: React.ReactNode | React.ComponentType<{ className?: string }>;
  /** Supported destination routes for this platform. */
  routes: DeepLinkRoute[];
  /** Operating systems supported by this platform deep link. */
  supportedOs?: DeepLinkOsTarget[];
}

/**
 * Props for configuring the DeepLinkRouter showcase component.
 */
export interface DeepLinkRouterProps {
  /** Micro pill label displayed above the headline. */
  badge?: string;
  /** First line of the centered headline in primary foreground ink. */
  titlePrimary?: string;
  /** Second line of the centered headline in muted ink. */
  titleMuted?: string;
  /** Concise supporting sentence rendered below the headline. */
  description?: string;
  /** Text label for the bordered action button below the description. */
  learnMoreLabel?: string;
  /** Destination URL for the bordered action button. */
  learnMoreHref?: string;
  /** Optional click handler for the action button. */
  onLearnMore?: () => void;
  /** Destination URL for the external route preview action button. */
  previewActionHref?: string;
  /** Ordered list of platforms rendered in the arc and route preview card. */
  platforms?: DeepLinkPlatform[];
  /** Initial active platform identifier. */
  defaultPlatformId?: string;
  /** Initial active route identifier for the initial platform. */
  defaultRouteId?: string;
  /** Controlled active platform identifier. */
  activePlatformId?: string;
  /** Controlled active route identifier. */
  activeRouteId?: string;
  /** Toggle visibility of the architectural blueprint frame and trace lines. */
  showBlueprintGrid?: boolean;
  /** Toggle visibility of the soft background glow behind the active arc. */
  showAmbientGlow?: boolean;
  /** Callback invoked when a user selects a platform node. */
  onPlatformChange?: (platform: DeepLinkPlatform) => void;
  /** Callback invoked when a user selects a route chip. */
  onRouteChange?: (platform: DeepLinkPlatform, route: DeepLinkRoute) => void;
  /** Callback invoked after copying the assembled deep-link URL. */
  onCopyUrl?: (url: string) => void;
  /** Optional container class overrides. */
  className?: string;
}

interface ArcSlot {
  leftPercent: number;
  topPercent: number;
  scaleClass: string;
  inactiveOpacityClass: string;
}

const ARC_SLOTS: ArcSlot[] = [
  { leftPercent: 9, topPercent: 34, scaleClass: "scale-95", inactiveOpacityClass: "opacity-80 hover:opacity-100" },
  { leftPercent: 17, topPercent: 54, scaleClass: "scale-100", inactiveOpacityClass: "opacity-95 hover:opacity-100" },
  { leftPercent: 27, topPercent: 71, scaleClass: "scale-100", inactiveOpacityClass: "opacity-95 hover:opacity-100" },
  { leftPercent: 38, topPercent: 83, scaleClass: "scale-100", inactiveOpacityClass: "opacity-95 hover:opacity-100" },
  { leftPercent: 50, topPercent: 88, scaleClass: "scale-105", inactiveOpacityClass: "opacity-100" },
  { leftPercent: 62, topPercent: 83, scaleClass: "scale-100", inactiveOpacityClass: "opacity-95 hover:opacity-100" },
  { leftPercent: 73, topPercent: 71, scaleClass: "scale-100", inactiveOpacityClass: "opacity-95 hover:opacity-100" },
  { leftPercent: 83, topPercent: 54, scaleClass: "scale-100", inactiveOpacityClass: "opacity-95 hover:opacity-100" },
  { leftPercent: 91, topPercent: 34, scaleClass: "scale-95", inactiveOpacityClass: "opacity-80 hover:opacity-100" },
];

function TikTokMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07Z" />
    </svg>
  );
}

function WhatsAppMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 4.4a7.6 7.6 0 0 0-6.56 11.42L4.4 19.6l3.9-1.02A7.6 7.6 0 1 0 12 4.4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9.75 8.85c-.18-.38-.36-.39-.53-.4h-.45c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2 0 1.18.86 2.32.98 2.48.12.16 1.66 2.66 4.1 3.62 2.03.8 2.44.64 2.88.6.44-.04 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.01-.37-1.93-1.19-.71-.63-1.19-1.42-1.33-1.66-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.52-1.29-.73-1.76Z"
        fill="currentColor"
      />
    </svg>
  );
}

function DiscordMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M19.27 5.33A16.3 16.3 0 0 0 15.2 4a.07.07 0 0 0-.07.03c-.18.32-.38.74-.52 1.07a15.1 15.1 0 0 0-5.22 0c-.14-.33-.35-.75-.53-1.07A.07.07 0 0 0 8.8 4c-1.41.25-2.78.68-4.07 1.33l-.03.02C2.1 9.24 1.38 13.04 1.74 16.8c0 .02.01.04.03.05 1.72 1.26 3.38 2.03 5.02 2.54.03.01.06 0 .08-.02.38-.53.73-1.09 1.02-1.67.02-.04 0-.08-.04-.1-.55-.21-1.07-.46-1.57-.74-.04-.02-.04-.08-.01-.11.1-.08.21-.16.31-.24.02-.02.05-.02.07-.01 3.3 1.51 6.86 1.51 10.12 0 .02-.01.05-.01.07.01.1.08.21.16.31.24.04.03.04.09 0 .11-.5.29-1.03.54-1.58.74-.04.02-.05.06-.04.1.3.58.64 1.14 1.02 1.67.02.02.05.03.08.02 1.64-.51 3.31-1.28 5.03-2.54.02-.01.03-.03.03-.05.42-4.35-.7-8.12-2.98-11.45-.01-.01-.02-.02-.04-.02ZM8.85 14.7c-.99 0-1.81-.91-1.81-2.03 0-1.11.8-2.03 1.81-2.03 1.01 0 1.82.92 1.81 2.03 0 1.12-.8 2.03-1.81 2.03Zm6.3 0c-.99 0-1.81-.91-1.81-2.03 0-1.11.8-2.03 1.81-2.03 1.01 0 1.82.92 1.81 2.03 0 1.12-.8 2.03-1.81 2.03Z"
      />
    </svg>
  );
}

function YouTubeMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M20.48 7.82a2.28 2.28 0 0 0-1.61-1.62C17.44 5.82 12 5.82 12 5.82s-5.44 0-6.87.38a2.28 2.28 0 0 0-1.61 1.62A24 24 0 0 0 3.14 12a24 24 0 0 0 .38 4.18 2.28 2.28 0 0 0 1.61 1.62c1.43.38 6.87.38 6.87.38s5.44 0 6.87-.38a2.28 2.28 0 0 0 1.61-1.62 24 24 0 0 0 .38-4.18 24 24 0 0 0-.38-4.18ZM10.2 14.65V9.35L14.85 12l-4.65 2.65Z"
      />
    </svg>
  );
}

function InstagramMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect
        x="4.2"
        y="4.2"
        width="15.6"
        height="15.6"
        rx="4.5"
        stroke="currentColor"
        strokeWidth="1.85"
      />
      <circle cx="12" cy="12" r="3.6" stroke="currentColor" strokeWidth="1.85" />
      <circle cx="16.95" cy="7.05" r="1.15" fill="currentColor" />
    </svg>
  );
}

function FacebookMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M13.55 20.5v-7.55h2.54l.38-2.95h-2.92V8.12c0-.85.24-1.43 1.46-1.43h1.56V4.05c-.27-.04-1.2-.12-2.27-.12-2.25 0-3.79 1.37-3.79 3.89v2.18H8.02v2.95h2.49v7.55h3.04Z" />
    </svg>
  );
}

function PinterestMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12.14 3.5c-4.74 0-7.14 3.17-7.14 6.64 0 1.61.86 3.6 2.25 4.24.21.1.33.05.38-.15.04-.15.22-.88.3-1.22.03-.11.01-.21-.07-.32-.46-.56-.82-1.58-.82-2.53 0-2.44 1.83-4.8 4.97-4.8 2.7 0 4.58 1.84 4.58 4.46 0 2.98-1.51 5.05-3.47 5.05-1.08 0-1.9-.89-1.64-1.99.31-1.31.91-2.72.91-3.66 0-.84-.46-1.55-1.4-1.55-1.11 0-2 1.14-2 2.68 0 .97.33 1.63.33 1.63l-1.33 5.62c-.4 1.68-.06 3.73-.03 3.94.02.12.16.15.24.06.1-.13 1.37-1.7 1.81-3.27.13-.45.71-2.73.71-2.73.36.68 1.39 1.27 2.49 1.27 3.27 0 5.49-2.99 5.49-6.98 0-3.02-2.56-5.82-6.46-5.82Z" />
    </svg>
  );
}

function RedditMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.65 5.2a1.3 1.3 0 1 1-1.08 2.02l-2.37-.52-.54 2.55c1.94.15 3.66.81 4.91 1.79a1.85 1.85 0 1 1 2.08 2.97c.04.22.06.45.06.68 0 3.19-3.45 5.78-7.71 5.78-4.26 0-7.71-2.59-7.71-5.78 0-.23.02-.46.06-.68a1.85 1.85 0 1 1 2.08-2.97c1.25-.98 2.97-1.64 4.91-1.79l.64-3.05a.58.58 0 0 1 .7-.45l2.97.65a1.3 1.3 0 0 1 1-.2ZM9.45 14.3a1.05 1.05 0 1 0 0-2.1 1.05 1.05 0 0 0 0 2.1Zm5.1 0a1.05 1.05 0 1 0 0-2.1 1.05 1.05 0 0 0 0 2.1Zm-5.17 2.15a.55.55 0 0 1 .77-.06c.61.53 1.25.76 1.85.76s1.24-.23 1.85-.76a.55.55 0 1 1 .72.83c-.81.71-1.69 1.03-2.57 1.03s-1.76-.32-2.57-1.03a.55.55 0 0 1-.05-.77Z"
      />
    </svg>
  );
}

function DribbbleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="7.8" stroke="currentColor" strokeWidth="1.65" />
      <path
        d="M5.7 8.4c3.85.22 7.1 1.82 9.75 5.15 1.02 1.3 1.75 2.85 2.15 4.65M4.55 13.1c4.3-.18 8.02-1.35 11.18-3.88 1.25-1 2.25-2.16 2.95-3.47M9.15 4.7c2.05 2.65 3.62 5.92 4.6 9.8.48 1.8.78 3.5.9 5.05"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AndroidMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M15.95 8.15 17.1 6.1a.42.42 0 0 0-.73-.42l-1.18 2.09a7.18 7.18 0 0 0-6.38 0L7.63 5.68a.42.42 0 1 0-.73.42l1.15 2.05A6.25 6.25 0 0 0 5 13.4h14a6.25 6.25 0 0 0-3.05-5.25ZM9.3 11.45a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Zm5.4 0a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"
      />
      <rect x="6" y="14.4" width="12" height="5.2" rx="1.6" />
    </svg>
  );
}

function AppleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.25 12.65c-.02-2.05 1.68-3.04 1.75-3.09-.95-1.39-2.44-1.58-2.96-1.61-1.24-.13-2.46.75-3.1.75-.64 0-1.63-.73-2.68-.71-1.37.02-2.64.81-3.35 2.03-1.44 2.5-.37 6.18 1.02 8.21.68.99 1.49 2.1 2.55 2.06 1.03-.04 1.42-.66 2.66-.66 1.24 0 1.59.66 2.67.64 1.11-.02 1.81-.99 2.48-1.99.8-1.16 1.12-2.29 1.14-2.35-.03-.01-2.17-.83-2.18-3.28ZM14.22 6.62c.56-.69.94-1.64.83-2.6-.81.03-1.8.54-2.38 1.23-.51.6-.97 1.58-.85 2.51.9.07 1.83-.45 2.4-1.14Z" />
    </svg>
  );
}

const BUILTIN_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  tiktok: TikTokMark,
  whatsapp: WhatsAppMark,
  discord: DiscordMark,
  youtube: YouTubeMark,
  instagram: InstagramMark,
  facebook: FacebookMark,
  pinterest: PinterestMark,
  reddit: RedditMark,
  dribbble: DribbbleMark,
};

function renderPlatformIcon(platform: DeepLinkPlatform, iconClassName: string): React.ReactNode {
  if (platform.icon) {
    if (React.isValidElement(platform.icon)) return platform.icon;
    const CustomIcon = platform.icon as React.ComponentType<{ className?: string }>;
    return <CustomIcon className={iconClassName} />;
  }
  const Builtin = BUILTIN_ICON_MAP[platform.id.toLowerCase()];
  if (Builtin) {
    return <Builtin className={iconClassName} />;
  }
  return <Link2 className={iconClassName} aria-hidden="true" />;
}

/**
 * Default nine-platform configuration rendered along the symmetrical U-shaped arc.
 */
export const DEFAULT_DEEP_LINK_PLATFORMS: DeepLinkPlatform[] = [
  {
    id: "tiktok",
    name: "TikTok",
    domain: "tiktok.com",
    badgeClassName: "bg-zinc-600 dark:bg-zinc-700 text-white",
    supportedOs: ["android", "ios"],
    routes: [
      { id: "foryou", label: "For You", path: "/foryou" },
      { id: "following", label: "Following", path: "/following" },
      { id: "profile", label: "Profile", path: "/@creator" },
      { id: "sound", label: "Sound", path: "/music/track" },
      { id: "live", label: "Live", path: "/live" },
    ],
  },
  {
    id: "whatsapp",
    name: "WhatsApp",
    domain: "wa.me",
    badgeClassName: "bg-emerald-500 text-white",
    supportedOs: ["android", "ios"],
    routes: [
      { id: "chat", label: "Chat", path: "/message" },
      { id: "group", label: "Group", path: "/invite" },
      { id: "call", label: "Call", path: "/call" },
      { id: "channel", label: "Channel", path: "/channel" },
      { id: "catalog", label: "Catalog", path: "/catalog" },
    ],
  },
  {
    id: "discord",
    name: "Discord",
    domain: "discord.com",
    badgeClassName: "bg-indigo-500 text-white",
    supportedOs: ["android", "ios"],
    routes: [
      { id: "channel", label: "Channel", path: "/channels/general" },
      { id: "invite", label: "Invite", path: "/invite/community" },
      { id: "voice", label: "Voice", path: "/voice/stage" },
      { id: "dm", label: "Direct message", path: "/users/me" },
      { id: "events", label: "Events", path: "/events" },
    ],
  },
  {
    id: "youtube",
    name: "YouTube",
    domain: "youtube.com",
    badgeClassName: "bg-red-600 text-white",
    supportedOs: ["android", "ios"],
    routes: [
      { id: "watch", label: "Watch", path: "/watch/demo" },
      { id: "shorts", label: "Shorts", path: "/shorts/clip" },
      { id: "channel", label: "Channel", path: "/@studio" },
      { id: "playlist", label: "Playlist", path: "/playlist" },
      { id: "live", label: "Live", path: "/live" },
    ],
  },
  {
    id: "instagram",
    name: "Instagram",
    domain: "instagram.com",
    badgeClassName: "bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 text-white",
    supportedOs: ["android", "ios"],
    routes: [
      { id: "tv", label: "TV", path: "/tv/tv" },
      { id: "home", label: "Home", path: "/home" },
      { id: "tag", label: "Tag", path: "/explore/tags" },
      { id: "camera", label: "Profile camera", path: "/camera" },
      { id: "profile", label: "Profile", path: "/profile" },
    ],
  },
  {
    id: "facebook",
    name: "Facebook",
    domain: "facebook.com",
    badgeClassName: "bg-blue-600 text-white",
    supportedOs: ["android", "ios"],
    routes: [
      { id: "feed", label: "Feed", path: "/feed" },
      { id: "groups", label: "Groups", path: "/groups" },
      { id: "watch", label: "Watch", path: "/watch" },
      { id: "events", label: "Events", path: "/events" },
      { id: "profile", label: "Profile", path: "/profile" },
    ],
  },
  {
    id: "pinterest",
    name: "Pinterest",
    domain: "pinterest.com",
    badgeClassName: "bg-rose-600 text-white",
    supportedOs: ["android", "ios"],
    routes: [
      { id: "pin", label: "Pin", path: "/pin/saved" },
      { id: "board", label: "Board", path: "/board/mood" },
      { id: "ideas", label: "Explore", path: "/ideas" },
      { id: "search", label: "Search", path: "/search" },
      { id: "profile", label: "Profile", path: "/profile" },
    ],
  },
  {
    id: "reddit",
    name: "Reddit",
    domain: "reddit.com",
    badgeClassName: "bg-orange-600 text-white",
    supportedOs: ["android", "ios"],
    routes: [
      { id: "subreddit", label: "Subreddit", path: "/r/design" },
      { id: "post", label: "Post", path: "/comments/top" },
      { id: "popular", label: "Popular", path: "/r/popular" },
      { id: "chat", label: "Chat", path: "/chat" },
      { id: "profile", label: "Profile", path: "/user/me" },
    ],
  },
  {
    id: "dribbble",
    name: "Dribbble",
    domain: "dribbble.com",
    badgeClassName: "bg-pink-400 dark:bg-pink-500 text-white",
    supportedOs: ["android", "ios"],
    routes: [
      { id: "shots", label: "Shots", path: "/shots" },
      { id: "popular", label: "Popular", path: "/shots/popular" },
      { id: "designers", label: "Designers", path: "/designers" },
      { id: "jobs", label: "Jobs", path: "/jobs" },
      { id: "profile", label: "Profile", path: "/profile" },
    ],
  },
];

function splitPathHighlight(path: string): { prefix: string; leaf: string } {
  const lastSlash = path.lastIndexOf("/");
  if (lastSlash <= 0) {
    return { prefix: "", leaf: path };
  }
  return {
    prefix: path.slice(0, lastSlash + 1),
    leaf: path.slice(lastSlash + 1),
  };
}

/**
 * Interactive deep-link router showcase featuring a nine-platform U-arc selector
 * and a live route preview card with copyable destination URLs.
 */
export function DeepLinkRouter({
  badge = "DEEP LINK",
  titlePrimary = "Drive users to the",
  titleMuted = "right place, every time",
  description = "Deep links route every tap to the right native screen across iOS, Android, and desktop.",
  learnMoreLabel = "Learn more",
  learnMoreHref = TWENTY_FIRST_REFERRAL_URL,
  onLearnMore,
  previewActionHref = TWENTY_FIRST_REFERRAL_URL,
  platforms = DEFAULT_DEEP_LINK_PLATFORMS,
  defaultPlatformId = "instagram",
  defaultRouteId,
  activePlatformId,
  activeRouteId,
  showBlueprintGrid = true,
  showAmbientGlow = true,
  onPlatformChange,
  onRouteChange,
  onCopyUrl,
  className,
}: DeepLinkRouterProps) {
  const safePlatforms = platforms.length > 0 ? platforms : DEFAULT_DEEP_LINK_PLATFORMS;

  const [internalPlatformId, setInternalPlatformId] = React.useState<string>(() => {
    const found = safePlatforms.find((item) => item.id === defaultPlatformId);
    return found ? found.id : safePlatforms[0].id;
  });

  React.useEffect(() => {
    if (safePlatforms.some((item) => item.id === defaultPlatformId)) {
      setInternalPlatformId(defaultPlatformId);
    }
  }, [defaultPlatformId, safePlatforms]);

  const currentPlatformId = activePlatformId ?? internalPlatformId;
  const activePlatform =
    safePlatforms.find((item) => item.id === currentPlatformId) ?? safePlatforms[0];

  const [internalRouteId, setInternalRouteId] = React.useState<string>(() => {
    if (defaultRouteId && activePlatform.routes.some((r) => r.id === defaultRouteId)) {
      return defaultRouteId;
    }
    return activePlatform.routes[0]?.id ?? "";
  });

  React.useEffect(() => {
    if (defaultRouteId && activePlatform.routes.some((r) => r.id === defaultRouteId)) {
      setInternalRouteId(defaultRouteId);
      return;
    }
    setInternalRouteId(activePlatform.routes[0]?.id ?? "");
  }, [activePlatform.id, defaultRouteId, activePlatform.routes]);

  const currentRouteId = activeRouteId ?? internalRouteId;
  const activeRoute =
    activePlatform.routes.find((r) => r.id === currentRouteId) ??
    activePlatform.routes[0] ?? {
      id: "default",
      label: "Home",
      path: "/",
    };

  const [copiedUrl, setCopiedUrl] = React.useState<string | null>(null);
  const copyTimerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const displayUrl = `${activePlatform.domain}${activeRoute.path}`;
  const fullUrl = `https://${displayUrl}`;
  const isCopied = copiedUrl === fullUrl;
  const { prefix, leaf } = splitPathHighlight(activeRoute.path);
  const supportedOs = activePlatform.supportedOs ?? ["android", "ios"];

  const handleSelectPlatform = (platform: DeepLinkPlatform) => {
    if (!activePlatformId) {
      setInternalPlatformId(platform.id);
    }
    const nextRoute = platform.routes[0];
    if (!activeRouteId && nextRoute) {
      setInternalRouteId(nextRoute.id);
    }
    setCopiedUrl(null);
    onPlatformChange?.(platform);
  };

  const handleSelectRoute = (route: DeepLinkRoute) => {
    if (!activeRouteId) {
      setInternalRouteId(route.id);
    }
    setCopiedUrl(null);
    onRouteChange?.(activePlatform, route);
  };

  const handlePlatformKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (index + delta + safePlatforms.length) % safePlatforms.length;
    handleSelectPlatform(safePlatforms[nextIndex]);
  };

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullUrl);
      }
    } catch {
      // Clipboard write may be unavailable in restricted frames.
    }
    setCopiedUrl(fullUrl);
    onCopyUrl?.(fullUrl);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedUrl(null);
    }, 1800);
  };

  const learnMoreIsExternal = learnMoreHref.startsWith("http");
  const previewIsExternal = previewActionHref.startsWith("http");

  return (
    <section
      aria-label="Deep link router showcase"
      className={cn(
        "relative mx-auto w-full max-w-5xl overflow-hidden bg-background py-14 sm:py-16 px-4 sm:px-8",
        className
      )}
    >
      {/* Architectural blueprint frame */}
      {showBlueprintGrid && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute inset-x-0 top-6 border-t border-dashed border-border/70" />
          <div className="absolute inset-x-0 bottom-6 border-t border-dashed border-border/70" />
          <div className="absolute inset-y-0 left-5 sm:left-12 border-l border-border/60" />
          <div className="absolute inset-y-0 right-5 sm:right-12 border-l border-border/60" />

          <span className="absolute top-6 left-5 sm:left-12 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-background" />
          <span className="absolute top-6 right-5 sm:right-12 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-background" />
          <span className="absolute bottom-6 left-5 sm:left-12 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-background" />
          <span className="absolute bottom-6 right-5 sm:right-12 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-background" />
        </div>
      )}

      {/* Ambient radial wash behind lower arc and route card */}
      {showAmbientGlow && (
        <div
          className="pointer-events-none absolute inset-x-16 bottom-10 top-1/2 rounded-full bg-primary/[0.04] dark:bg-primary/[0.08] blur-3xl"
          aria-hidden="true"
        />
      )}

      <MotionConfig reducedMotion="user">
        <div className="relative z-10 flex flex-col items-center">
          {/* Desktop and tablet: hero header nested cleanly inside the U-shaped platform arc */}
          <div className="relative mx-auto w-full max-w-2xl sm:h-80 flex flex-col items-center">
            <div className="relative z-10 flex max-w-md flex-col items-center text-center pt-1 sm:pt-3">
              {badge && (
                <span className="inline-flex items-center rounded-full border border-border bg-card/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground shadow-sm">
                  {badge}
                </span>
              )}

              <h2 className="mt-4 text-2xl sm:text-[32px] font-bold tracking-tight leading-[1.18] text-foreground">
                <span className="block">{titlePrimary}</span>
                {titleMuted && (
                  <span className="block text-muted-foreground font-semibold">
                    {titleMuted}
                  </span>
                )}
              </h2>

              {description && (
                <p className="mt-3 max-w-[330px] text-xs sm:text-[13px] leading-relaxed text-muted-foreground">
                  {description}
                </p>
              )}

              {learnMoreLabel && (
                <a
                  href={learnMoreHref}
                  target={learnMoreIsExternal ? "_blank" : undefined}
                  rel={learnMoreIsExternal ? "noopener noreferrer" : undefined}
                  onClick={(event) => {
                    if (onLearnMore) {
                      event.preventDefault();
                      onLearnMore();
                    }
                  }}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-1.5 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span>{learnMoreLabel}</span>
                </a>
              )}
            </div>

            {/* Symmetrical U-arc nodes on sm+ screens */}
            <div
              className="hidden sm:block absolute inset-0 pointer-events-none"
              role="group"
              aria-label="Supported deep-link platforms"
            >
              {safePlatforms.slice(0, ARC_SLOTS.length).map((platform, idx) => {
                const slot = ARC_SLOTS[idx];
                const isActive = platform.id === activePlatform.id;

                return (
                  <div
                    key={platform.id}
                    style={{
                      left: `${slot.leftPercent}%`,
                      top: `${slot.topPercent}%`,
                    }}
                    className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    <button
                      type="button"
                      aria-pressed={isActive}
                      aria-label={platform.name}
                      title={platform.name}
                      onClick={() => handleSelectPlatform(platform)}
                      onKeyDown={(event) => handlePlatformKeyDown(event, idx)}
                      className={cn(
                        "group relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-background shadow-md transition-transform duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer",
                        isActive
                          ? "scale-110 opacity-100 z-20"
                          : cn(
                              slot.scaleClass,
                              slot.inactiveOpacityClass,
                              "hover:ring-2 hover:ring-border hover:ring-offset-2 hover:ring-offset-background z-10"
                            ),
                        platform.badgeClassName ?? "bg-primary text-primary-foreground"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="deeplink-active-halo"
                          transition={{ type: "spring", stiffness: 360, damping: 28 }}
                          className="pointer-events-none absolute -inset-2 rounded-full border border-primary/25 bg-primary/10 shadow-sm"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10 flex items-center justify-center">
                        {renderPlatformIcon(platform, "h-5 w-5")}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Compact mobile platform dock on narrow screens */}
            <div
              className="mt-6 flex sm:hidden flex-wrap items-center justify-center gap-2.5 max-w-xs"
              role="group"
              aria-label="Supported deep-link platforms"
            >
              {safePlatforms.map((platform, idx) => {
                const isActive = platform.id === activePlatform.id;
                return (
                  <button
                    key={platform.id}
                    type="button"
                    aria-pressed={isActive}
                    aria-label={platform.name}
                    onClick={() => handleSelectPlatform(platform)}
                    onKeyDown={(event) => handlePlatformKeyDown(event, idx)}
                    className={cn(
                      "relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-background shadow-sm transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                      isActive ? "scale-110 ring-2 ring-primary/30" : "opacity-90 hover:opacity-100",
                      platform.badgeClassName ?? "bg-primary text-primary-foreground"
                    )}
                  >
                    {renderPlatformIcon(platform, "h-4 w-4")}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Route preview card with horizontal blueprint trace extensions */}
          <div className="relative mt-7 sm:mt-8 w-full flex items-center justify-center">
            {showBlueprintGrid && (
              <div
                className="pointer-events-none hidden md:block absolute inset-x-4 top-1/2 -translate-y-1/2 h-10"
                aria-hidden="true"
              >
                <svg
                  className="h-full w-full overflow-visible text-border/80"
                  viewBox="0 0 928 40"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0 20 H126 L146 10 H464 M0 20 H126 L146 30 H464"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <path
                    d="M928 20 H802 L782 10 H464 M928 20 H802 L782 30 H464"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <circle cx="0" cy="20" r="2.75" className="fill-background stroke-border" strokeWidth="1.25" />
                  <circle cx="928" cy="20" r="2.75" className="fill-background stroke-border" strokeWidth="1.25" />
                </svg>
              </div>
            )}

            <div className="relative z-10 w-full max-w-[440px] rounded-2xl border border-border/80 bg-muted/50 dark:bg-card/60 p-2 shadow-sm backdrop-blur-sm">
              {/* Outer shell top strip */}
              <div className="flex items-center justify-between gap-3 px-2.5 pt-1 pb-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full shadow-xs",
                      activePlatform.badgeClassName ?? "bg-primary text-primary-foreground"
                    )}
                    aria-hidden="true"
                  >
                    {renderPlatformIcon(activePlatform, "h-3.5 w-3.5")}
                  </span>
                  <span className="truncate text-sm font-medium text-foreground">
                    {activePlatform.name}
                  </span>
                </div>

                <span className="shrink-0 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-primary">
                  {badge}
                </span>
              </div>

              {/* Inner route configuration card */}
              <div className="rounded-xl border border-border bg-card p-3.5 sm:p-4 shadow-sm">
                <p className="text-xs font-medium text-foreground">
                  Supported by {activePlatform.name}
                </p>

                <div
                  className="mt-2.5 flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label={`${activePlatform.name} supported routes`}
                >
                  {activePlatform.routes.map((route) => {
                    const isSelected = route.id === activeRoute.id;
                    return (
                      <button
                        key={route.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectRoute(route)}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground shadow-xs"
                            : "border-border/80 bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        {route.label}
                      </button>
                    );
                  })}
                </div>

                {/* Live URL preview and OS indicators */}
                <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <button
                      type="button"
                      onClick={handleCopy}
                      aria-label={isCopied ? "Copied deep link URL" : `Copy ${displayUrl}`}
                      className="group inline-flex min-w-0 items-center gap-2 rounded-lg border border-border bg-muted/40 px-2.5 py-1.5 font-mono text-[11px] sm:text-xs text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                    >
                      {isCopied ? (
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                      ) : (
                        <Link2
                          className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-foreground transition-colors"
                          aria-hidden="true"
                        />
                      )}
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={displayUrl}
                          initial={{ opacity: 0, y: 2 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -2 }}
                          transition={{ duration: 0.14 }}
                          className="truncate"
                        >
                          <span className="text-foreground">{activePlatform.domain}</span>
                          <span className="text-muted-foreground">{prefix}</span>
                          <span className="font-medium text-primary">{leaf}</span>
                        </motion.span>
                      </AnimatePresence>
                      {isCopied && (
                        <span className="ml-1 shrink-0 font-sans text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                          Copied
                        </span>
                      )}
                    </button>

                    {previewActionHref && (
                      <a
                        href={previewActionHref}
                        target={previewIsExternal ? "_blank" : undefined}
                        rel={previewIsExternal ? "noopener noreferrer" : undefined}
                        aria-label={`Open deep link guide for ${activePlatform.name}`}
                        title="Open deep link guide"
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <div
                    className="flex shrink-0 items-center gap-1.5 text-muted-foreground"
                    aria-label="Supported mobile platforms"
                  >
                    {supportedOs.includes("android") && (
                      <span title="Android App Links supported" className="inline-flex">
                        <AndroidMark className="h-4 w-4" />
                      </span>
                    )}
                    {supportedOs.includes("ios") && (
                      <span title="iOS Universal Links supported" className="inline-flex">
                        <AppleMark className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <span className="sr-only" aria-live="polite">
            {isCopied ? `Copied ${fullUrl} to clipboard` : ""}
          </span>
        </div>
      </MotionConfig>
    </section>
  );
}

export default DeepLinkRouter;
