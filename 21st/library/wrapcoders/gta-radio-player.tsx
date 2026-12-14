import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Radio,
  Heart,
  Share2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Sliders,
  Sparkles,
  Clock,
  Search,
  Headphones,
  Signal,
  Check,
} from "lucide-react";

// ==========================================
// TYPES & INTERFACES
// ==========================================

export type AudioEffectMode = "standard" | "bass-boost" | "tape-saturation" | "lofi-am";

export type StationColorKey = "rose" | "orange" | "emerald" | "violet" | "amber" | "cyan" | "red";

export interface StationThemeStyles {
  bg: string;
  text: string;
  border: string;
  glow: string;
  pill: string;
}

export const STATION_THEMES: Record<StationColorKey, StationThemeStyles> = {
  rose: {
    bg: "bg-rose-500",
    text: "text-rose-500",
    border: "border-rose-500",
    glow: "shadow-rose-500/25",
    pill: "bg-rose-500 text-white",
  },
  orange: {
    bg: "bg-orange-500",
    text: "text-orange-500",
    border: "border-orange-500",
    glow: "shadow-orange-500/25",
    pill: "bg-orange-500 text-white",
  },
  emerald: {
    bg: "bg-emerald-500",
    text: "text-emerald-500",
    border: "border-emerald-500",
    glow: "shadow-emerald-500/25",
    pill: "bg-emerald-500 text-white",
  },
  violet: {
    bg: "bg-violet-500",
    text: "text-violet-500",
    border: "border-violet-500",
    glow: "shadow-violet-500/25",
    pill: "bg-violet-500 text-white",
  },
  amber: {
    bg: "bg-amber-600",
    text: "text-amber-600",
    border: "border-amber-600",
    glow: "shadow-amber-600/25",
    pill: "bg-amber-600 text-white",
  },
  cyan: {
    bg: "bg-cyan-500",
    text: "text-cyan-500",
    border: "border-cyan-500",
    glow: "shadow-cyan-500/25",
    pill: "bg-cyan-500 text-white",
  },
  red: {
    bg: "bg-red-500",
    text: "text-red-500",
    border: "border-red-500",
    glow: "shadow-red-500/25",
    pill: "bg-red-500 text-white",
  },
};

export interface RadioStation {
  id: string;
  name: string;
  frequency: string;
  tagline: string;
  genre: string;
  host: string;
  location: string;
  colorKey: StationColorKey;
  listeners: number;
  currentTrack: {
    title: string;
    artist: string;
    album: string;
    year: string;
    duration: number; // in seconds
  };
  nextTrack: {
    title: string;
    artist: string;
  };
  hostQuote: string;
  badge?: string;
}

export interface OnDemandEpisode {
  id: string;
  title: string;
  show: string;
  stationId: string;
  stationName: string;
  host: string;
  duration: string;
  category: "mix" | "talk" | "scanner" | "interview";
  description: string;
  plays: string;
  date: string;
  colorKey: StationColorKey;
}

export interface GtaRadioPlayerProps {
  initialStationId?: string;
  stations?: RadioStation[];
  episodes?: OnDemandEpisode[];
  referralUrl?: string;
  onStationChange?: (station: RadioStation) => void;
  onPlayStateChange?: (isPlaying: boolean) => void;
  className?: string;
}

// ==========================================
// DEFAULT DATA - GTA VI VICE CITY RADIO
// ==========================================

export const DEFAULT_STATIONS: RadioStation[] = [
  {
    id: "flash-fm",
    name: "Flash FM",
    frequency: "102.1 FM",
    tagline: "Vice City legendary 80s synth and sunset dance pop",
    genre: "Retro Synth & Pop",
    host: "DJ Toni",
    location: "Ocean Drive • Vice City",
    colorKey: "rose",
    listeners: 342190,
    currentTrack: {
      title: "Out of Touch",
      artist: "Hall & Oates",
      album: "Big Bam Boom",
      year: "1984",
      duration: 252,
    },
    nextTrack: {
      title: "Self Control",
      artist: "Laura Branigan",
    },
    hostQuote: "Roll the convertible top down. Sun is dipping behind Starfish Island.",
    badge: "Most Popular",
  },
  {
    id: "cocoteo-fm",
    name: "Cocoteo FM",
    frequency: "98.4 FM",
    tagline: "El fuego del reggaeton, dembow and Latin trap rhythms",
    genre: "Reggaeton & Latin Trap",
    host: "Mister C & La Flaca",
    location: "Little Haiti • Vice Beach",
    colorKey: "orange",
    listeners: 289450,
    currentTrack: {
      title: "Me Porto Bonito",
      artist: "Bad Bunny & Chencho Corleone",
      album: "Un Verano Sin Ti",
      year: "2022",
      duration: 218,
    },
    nextTrack: {
      title: "Todo De Ti",
      artist: "Rauw Alejandro",
    },
    hostQuote: "Directo de la marquesina pa la calle. Sube el bajo que la fiesta sigue.",
    badge: "Trending",
  },
  {
    id: "dirty-south-classics",
    name: "Dirty South Classics",
    frequency: "105.7 FM",
    tagline: "Heavy trunk rattling 808s, Miami bass and southern trap",
    genre: "Dirty South & Bass",
    host: "Big Kuntry & Trick D",
    location: "Leonida South Strip",
    colorKey: "emerald",
    listeners: 215680,
    currentTrack: {
      title: "Stay Fly",
      artist: "Three 6 Mafia",
      album: "Most Known Unknown",
      year: "2005",
      duration: 236,
    },
    nextTrack: {
      title: "B.O.B.",
      artist: "Outkast",
    },
    hostQuote: "Tuning through the bass capital. Shake every mirror on your lowrider.",
  },
  {
    id: "afro-bank-fm",
    name: "Afro Bank FM",
    frequency: "94.3 FM",
    tagline: "Global heartbeat of Afrobeats, Amapiano and dancehall groove",
    genre: "Afrobeats & Amapiano",
    host: "Uncle Waffles & DJ Spinall",
    location: "Port Leonida Docks",
    colorKey: "violet",
    listeners: 198340,
    currentTrack: {
      title: "City Boys",
      artist: "Burna Boy",
      album: "I Told Them...",
      year: "2023",
      duration: 213,
    },
    nextTrack: {
      title: "Lonely At The Top",
      artist: "Asake",
    },
    hostQuote: "High vibration frequency streaming live across the coastline.",
  },
  {
    id: "back-country-radio",
    name: "Back Country Radio",
    frequency: "91.9 FM",
    tagline: "Outlaw rebel anthems, swamp rock and dirt road southern soul",
    genre: "Outlaw Country & Rock",
    host: "Jesco & Uncle Bo",
    location: "Grasmere Everglades",
    colorKey: "amber",
    listeners: 167820,
    currentTrack: {
      title: "Call to Arms",
      artist: "Sturgill Simpson",
      album: "A Sailor's Guide to Earth",
      year: "2016",
      duration: 330,
    },
    nextTrack: {
      title: "Whitehouse Road",
      artist: "Tyler Childers",
    },
    hostQuote: "If your truck does not have mud up to the windows, turn around.",
  },
  {
    id: "the-chamber",
    name: "The Chamber 106.6",
    frequency: "106.6 FM",
    tagline: "Underground warehouse techno, acid modular and dark minimal",
    genre: "Industrial Techno",
    host: "Marcel & Lena",
    location: "Leonida Port Warehouses",
    colorKey: "cyan",
    listeners: 241900,
    currentTrack: {
      title: "Glue",
      artist: "Bicep",
      album: "Bicep",
      year: "2017",
      duration: 269,
    },
    nextTrack: {
      title: "Singularity",
      artist: "Stephan Bodzin",
    },
    hostQuote: "No breaks, steady rhythm, entering the fourth hour of the set.",
    badge: "Night Owl Pick",
  },
];

export const DEFAULT_EPISODES: OnDemandEpisode[] = [
  {
    id: "ep-1",
    title: "Vice City Nights: 80s Sunset Drive Mix",
    show: "The Sunset Sessions",
    stationId: "flash-fm",
    stationName: "Flash FM",
    host: "DJ Toni",
    duration: "48:12",
    category: "mix",
    description: "Continuous retro synthwave and 80s dance pop mastered with analog tape warmth.",
    plays: "1.2M",
    date: "Yesterday",
    colorKey: "rose",
  },
  {
    id: "ep-2",
    title: "Everglades Highway Chase: Police Scanner Tape 402",
    show: "Leonida Dispatch Archives",
    stationId: "police-scanner",
    stationName: "Emergency Scanner",
    host: "Vice Dispatch 04",
    duration: "31:45",
    category: "scanner",
    description: "Uncut high speed pursuit audio along Highway 41 through the swamp backcountry.",
    plays: "890K",
    date: "2 days ago",
    colorKey: "red",
  },
  {
    id: "ep-3",
    title: "Perreo Hasta El Amanecer (Live Club Set)",
    show: "El Bloque Tropical",
    stationId: "cocoteo-fm",
    stationName: "Cocoteo FM",
    host: "Mister C",
    duration: "64:20",
    category: "mix",
    description: "Heavy dembow, Miami perreo and underground Latin club transitions from Little Haiti.",
    plays: "754K",
    date: "May 18",
    colorKey: "orange",
  },
  {
    id: "ep-4",
    title: "The 808 Chronicles: History of Southern Bass",
    show: "Subwoofer Therapy",
    stationId: "dirty-south-classics",
    stationName: "Dirty South Classics",
    host: "Big Kuntry",
    duration: "52:10",
    category: "talk",
    description: "Deep dive into 1990s car audio culture, Memphis phonk roots and Florida breaks.",
    plays: "512K",
    date: "May 14",
    colorKey: "emerald",
  },
  {
    id: "ep-5",
    title: "Lagos to Vice City: Amapiano Sunset Jam",
    show: "Afro Waves",
    stationId: "afro-bank-fm",
    stationName: "Afro Bank FM",
    host: "DJ Spinall",
    duration: "57:30",
    category: "mix",
    description: "Hypnotic log drums, smooth Rhodes chords and high energy Afrobeats.",
    plays: "420K",
    date: "May 10",
    colorKey: "violet",
  },
  {
    id: "ep-6",
    title: "Swamp Lore and Moonshine Run Tales",
    show: "Backwoods Chronicle",
    stationId: "back-country-radio",
    stationName: "Back Country Radio",
    host: "Uncle Bo",
    duration: "41:15",
    category: "talk",
    description: "Fireside stories of outlaws, airboat rescues and midnight races in Grasmere.",
    plays: "389K",
    date: "May 6",
    colorKey: "amber",
  },
];

// Helper to format seconds into mm:ss
function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

// Vector emblem logos for each station
const StationLogoIcon: React.FC<{ stationId: string; className?: string; size?: number }> = ({
  stationId,
  className = "text-primary",
  size = 56,
}) => {
  switch (stationId) {
    case "flash-fm":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={`shrink-0 ${className}`}>
          <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="3" opacity="0.4" />
          <path
            d="M50 15 L35 52 L50 52 L42 85 L70 45 L54 45 Z"
            fill="currentColor"
          />
          <path
            d="M20 74 Q50 68 80 74"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path
            d="M28 82 Q50 78 72 82"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.5"
          />
        </svg>
      );
    case "cocoteo-fm":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={`shrink-0 ${className}`}>
          <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="3" opacity="0.4" />
          <path
            d="M50 20 C42 32 30 44 34 60 C38 76 62 76 66 60 C70 44 58 32 50 20 Z"
            fill="currentColor"
            opacity="0.9"
          />
          <circle cx="50" cy="54" r="10" fill="currentColor" opacity="0.3" />
          <circle cx="50" cy="54" r="5" fill="currentColor" />
          <path
            d="M32 78 C40 84 60 84 68 78"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
    case "dirty-south-classics":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={`shrink-0 ${className}`}>
          <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="3" opacity="0.4" />
          <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="3" strokeDasharray="6 4" />
          <circle cx="50" cy="50" r="14" fill="currentColor" />
          <path d="M50 20 L50 80 M20 50 L80 50" stroke="currentColor" strokeWidth="3" opacity="0.7" />
          <path d="M29 29 L71 71 M29 71 L71 29" stroke="currentColor" strokeWidth="2" opacity="0.4" />
        </svg>
      );
    case "afro-bank-fm":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={`shrink-0 ${className}`}>
          <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="3" opacity="0.4" />
          <polygon
            points="50,22 74,38 74,68 50,84 26,68 26,38"
            stroke="currentColor"
            strokeWidth="3"
            fill="none"
          />
          <circle cx="50" cy="53" r="12" fill="currentColor" opacity="0.8" />
          <circle cx="50" cy="53" r="6" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case "back-country-radio":
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={`shrink-0 ${className}`}>
          <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="3" opacity="0.4" />
          <path
            d="M26 40 C34 32 44 32 50 42 C56 32 66 32 74 40 C70 54 62 66 50 76 C38 66 30 54 26 40 Z"
            fill="currentColor"
            opacity="0.9"
          />
          <circle cx="42" cy="48" r="4" fill="currentColor" opacity="0.3" />
          <circle cx="58" cy="48" r="4" fill="currentColor" opacity="0.3" />
          <path d="M50 54 L50 64" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "the-chamber":
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" fill="none" className={`shrink-0 ${className}`}>
          <circle cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="3" opacity="0.4" />
          <rect
            x="32"
            y="32"
            width="36"
            height="36"
            stroke="currentColor"
            strokeWidth="3.5"
            transform="rotate(45 50 50)"
            fill="none"
          />
          <rect
            x="38"
            y="38"
            width="24"
            height="24"
            fill="currentColor"
            transform="rotate(45 50 50)"
            opacity="0.8"
          />
        </svg>
      );
  }
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export function GtaRadioPlayer({
  initialStationId = "flash-fm",
  stations = DEFAULT_STATIONS,
  episodes = DEFAULT_EPISODES,
  referralUrl = "#",
  onStationChange,
  onPlayStateChange,
  className = "",
}: GtaRadioPlayerProps) {
  // Navigation tabs: "live" | "ondemand"
  const [activeTab, setActiveTab] = useState<"live" | "ondemand">("live");

  // Player view mode: "carousel" (station switcher) vs "hud" (full player)
  const [viewMode, setViewMode] = useState<"carousel" | "hud">("carousel");

  // Station selection
  const [activeIndex, setActiveIndex] = useState<number>(() => {
    const idx = stations.findIndex((s) => s.id === initialStationId);
    return idx >= 0 ? idx : 0;
  });

  const activeStation = stations[activeIndex] || stations[0];
  const activeStyle = STATION_THEMES[activeStation.colorKey] || STATION_THEMES.rose;

  // Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(85);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [elapsedTime, setElapsedTime] = useState<number>(142);
  const [audioEffect, setAudioEffect] = useState<AudioEffectMode>("standard");
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [showShareToast, setShowShareToast] = useState<boolean>(false);

  // Search filter for on-demand
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Keyboard navigation ref for carousel
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle station change
  const selectStation = useCallback(
    (index: number) => {
      const nextIndex = (index + stations.length) % stations.length;
      setActiveIndex(nextIndex);
      setIsLiked(false);
      setElapsedTime(Math.floor(Math.random() * 60) + 30);
      onStationChange?.(stations[nextIndex]);
    },
    [stations, onStationChange]
  );

  const prevStation = useCallback(() => {
    selectStation(activeIndex - 1);
  }, [activeIndex, selectStation]);

  const nextStation = useCallback(() => {
    selectStation(activeIndex + 1);
  }, [activeIndex, selectStation]);

  // Toggle Play / Pause
  const togglePlay = () => {
    setIsPlaying((prev) => {
      const next = !prev;
      onPlayStateChange?.(next);
      return next;
    });
  };

  // Keyboard controls: Arrow keys, L1/R1 (Q/E or [/]), Space for play/pause
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }

      if (e.key === "ArrowLeft" || e.key === "q" || e.key === "Q") {
        e.preventDefault();
        prevStation();
      } else if (e.key === "ArrowRight" || e.key === "e" || e.key === "E") {
        e.preventDefault();
        nextStation();
      } else if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "Enter" && viewMode === "carousel") {
        e.preventDefault();
        setViewMode("hud");
      } else if (e.key === "Escape" && viewMode === "hud") {
        e.preventDefault();
        setViewMode("carousel");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prevStation, nextStation, viewMode]);

  // Simulated live playback timer
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setElapsedTime((prev) => {
        const total = activeStation.currentTrack.duration || 240;
        if (prev >= total) {
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, activeStation]);

  // Share track info
  const handleShare = () => {
    const text = `Tuned into ${activeStation.name} (${activeStation.frequency}) - Playing ${activeStation.currentTrack.title} by ${activeStation.currentTrack.artist} on Leonida Radio Network`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 2600);
    }
  };

  // Filter episodes
  const filteredEpisodes = useMemo(() => {
    return episodes.filter((ep) => {
      const matchesSearch =
        ep.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ep.host.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ep.stationName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        selectedCategory === "all" || ep.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [episodes, searchQuery, selectedCategory]);

  // Quick tune to episode
  const tuneToEpisode = (episode: OnDemandEpisode) => {
    const matchingStationIdx = stations.findIndex(
      (s) => s.id === episode.stationId
    );
    if (matchingStationIdx >= 0) {
      setActiveIndex(matchingStationIdx);
    }
    setViewMode("hud");
    setIsPlaying(true);
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full max-w-6xl mx-auto overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-2xl transition-colors duration-200 ${className}`}
    >
      {/* ==========================================
          TOP NAVIGATION BAR & REFERRAL BADGE
          ========================================== */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-4 border-b border-border bg-card/80 px-6 py-4 backdrop-blur-md">
        {/* Brand / Frequency Display */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20">
            <Radio className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary" />
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-primary">
                Leonida State Network
              </span>
              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
                GTA VI
              </span>
            </div>
            <h1 className="text-base font-bold tracking-tight text-foreground">
              Vice City Radio
            </h1>
          </div>
        </div>

        {/* Tab Navigation (Live Radio vs On Demand) */}
        <div className="flex items-center rounded-xl bg-muted p-1 border border-border">
          <button
            type="button"
            onClick={() => setActiveTab("live")}
            className={`flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors duration-150 ${
              activeTab === "live"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Signal className="h-3.5 w-3.5 text-primary" />
            Live Stations
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ondemand")}
            className={`flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors duration-150 ${
              activeTab === "ondemand"
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Headphones className="h-3.5 w-3.5 text-accent" />
            On Demand
            <span className="rounded-full bg-accent/20 px-1.5 py-0.2 text-[10px] font-mono text-accent">
              {episodes.length}
            </span>
          </button>
        </div>

        {/* 21st.dev Referral Link */}
        <div className="flex items-center gap-3">
          <a
            href={referralUrl}
            target={referralUrl.startsWith("http") ? "_blank" : undefined}
            rel={referralUrl.startsWith("http") ? "noopener noreferrer" : undefined}
            title="Discover more handcrafted React components on 21st.dev"
            className="group flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors duration-150"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary group-hover:text-primary-foreground transition-colors" />
            <span>Built for 21st.dev</span>
            <ExternalLink className="h-3 w-3 opacity-60 group-hover:opacity-100 transition-opacity" />
          </a>
        </div>
      </header>

      {/* ==========================================
          MAIN CONTENT AREA
          ========================================== */}
      <main className="relative min-h-[580px] p-6">
        <AnimatePresence mode="wait">
          {activeTab === "live" ? (
            /* ==========================================
               LIVE RADIO TAB (CAROUSEL OR HUD)
               ========================================== */
            viewMode === "carousel" ? (
              <motion.div
                key="carousel-view"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-6"
              >
                {/* L1 / R1 Gamepad Bumper Header Controls */}
                <div className="flex items-center justify-between border-b border-border/60 pb-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={prevStation}
                      className="group flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground shadow-sm hover:border-primary/50 hover:bg-primary/10 transition-colors duration-150"
                      aria-label="Previous station (L1 or Left Arrow)"
                    >
                      <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground group-hover:text-primary transition-colors">
                        L1
                      </span>
                      <ChevronLeft className="h-4 w-4" />
                      <span className="hidden sm:inline">Prev Station</span>
                    </button>

                    <span className="hidden md:inline-block text-xs text-muted-foreground font-mono">
                      or press [Q] / [←]
                    </span>
                  </div>

                  {/* Active station counter badge */}
                  <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                    <span>STATION</span>
                    <span className="rounded-md bg-muted px-2 py-0.5 font-bold text-foreground">
                      0{activeIndex + 1} / 0{stations.length}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="hidden md:inline-block text-xs text-muted-foreground font-mono">
                      or press [E] / [→]
                    </span>
                    <button
                      type="button"
                      onClick={nextStation}
                      className="group flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground shadow-sm hover:border-primary/50 hover:bg-primary/10 transition-colors duration-150"
                      aria-label="Next station (R1 or Right Arrow)"
                    >
                      <span className="hidden sm:inline">Next Station</span>
                      <ChevronRight className="h-4 w-4" />
                      <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground group-hover:text-primary transition-colors">
                        R1
                      </span>
                    </button>
                  </div>
                </div>

                {/* Interactive Carousel Cards */}
                <div className="relative flex items-center justify-center py-6 min-h-[380px]">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center w-full max-w-5xl">
                    {/* Previous Station (Ghost/Peek) */}
                    {(() => {
                      const prevIdx =
                        (activeIndex - 1 + stations.length) % stations.length;
                      const prevSt = stations[prevIdx];
                      const prevStyle = STATION_THEMES[prevSt.colorKey];
                      return (
                        <div
                          key={`prev-${prevSt.id}`}
                          onClick={prevStation}
                          className="hidden md:flex flex-col items-center justify-center p-6 rounded-2xl border border-border/60 bg-muted/30 opacity-60 cursor-pointer hover:opacity-90 hover:border-border transition-opacity duration-200"
                        >
                          <StationLogoIcon
                            stationId={prevSt.id}
                            className={prevStyle.text}
                            size={64}
                          />
                          <span className="mt-3 font-mono text-xs font-bold text-muted-foreground">
                            {prevSt.frequency}
                          </span>
                          <h3 className="text-base font-bold text-foreground">
                            {prevSt.name}
                          </h3>
                          <span className="text-xs text-muted-foreground">
                            {prevSt.genre}
                          </span>
                        </div>
                      );
                    })()}

                    {/* Active Station (Center Spotlight Hero Card) */}
                    <motion.div
                      key={`active-${activeStation.id}`}
                      layoutId="active-card"
                      className={`relative z-10 flex flex-col justify-between rounded-2xl border-2 p-6 shadow-xl backdrop-blur-md bg-card transition-colors duration-200 ${activeStyle.border} ${activeStyle.glow}`}
                    >
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold font-mono shadow-sm ${activeStyle.pill}`}
                          >
                            <Signal className="h-3 w-3 animate-pulse" />
                            {activeStation.frequency}
                          </span>
                          {activeStation.badge && (
                            <span className="rounded-full bg-muted border border-border px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                              {activeStation.badge}
                            </span>
                          )}
                        </div>

                        <span className="font-mono text-xs text-muted-foreground">
                          {activeStation.listeners.toLocaleString()} tuned in
                        </span>
                      </div>

                      {/* Station Emblem & Graphic Header */}
                      <div className="my-4 flex flex-col items-center text-center">
                        <div className="relative mb-3 flex h-24 w-24 items-center justify-center rounded-2xl bg-muted/60 border border-border shadow-inner">
                          <StationLogoIcon
                            stationId={activeStation.id}
                            className={activeStyle.text}
                            size={72}
                          />
                        </div>
                        <h2 className="text-2xl font-black tracking-tight text-foreground">
                          {activeStation.name}
                        </h2>
                        <p className="mt-1 text-xs font-medium text-muted-foreground max-w-sm">
                          {activeStation.tagline}
                        </p>
                      </div>

                      {/* Current Track Snippet */}
                      <div className="my-4 rounded-xl border border-border bg-muted/50 p-3.5">
                        <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground mb-1">
                          <span>NOW PLAYING</span>
                          <span className="text-primary font-semibold">
                            Host: {activeStation.host}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-foreground truncate">
                          {activeStation.currentTrack.title}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {activeStation.currentTrack.artist} •{" "}
                          {activeStation.currentTrack.album} (
                          {activeStation.currentTrack.year})
                        </div>
                      </div>

                      {/* Primary Tune In Action Button */}
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setIsPlaying(true);
                            setViewMode("hud");
                          }}
                          className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-3 px-4 text-sm font-bold text-white shadow-lg transition-transform hover:brightness-110 active:scale-[0.98] duration-150 cursor-pointer ${activeStyle.bg} ${activeStyle.glow}`}
                        >
                          <Play className="h-4 w-4 fill-white" />
                          <span>TUNE IN</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setIsLiked(!isLiked)}
                          className={`rounded-xl border p-3 transition-colors duration-150 ${
                            isLiked
                              ? "border-rose-500 bg-rose-500/10 text-rose-500"
                              : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-muted-foreground"
                          }`}
                          aria-label="Add to favorites"
                        >
                          <Heart
                            className={`h-4 w-4 ${isLiked ? "fill-rose-500" : ""}`}
                          />
                        </button>
                      </div>
                    </motion.div>

                    {/* Next Station (Ghost/Peek) */}
                    {(() => {
                      const nextIdx = (activeIndex + 1) % stations.length;
                      const nextSt = stations[nextIdx];
                      const nextStyle = STATION_THEMES[nextSt.colorKey];
                      return (
                        <div
                          key={`next-${nextSt.id}`}
                          onClick={nextStation}
                          className="hidden md:flex flex-col items-center justify-center p-6 rounded-2xl border border-border/60 bg-muted/30 opacity-60 cursor-pointer hover:opacity-90 hover:border-border transition-opacity duration-200"
                        >
                          <StationLogoIcon
                            stationId={nextSt.id}
                            className={nextStyle.text}
                            size={64}
                          />
                          <span className="mt-3 font-mono text-xs font-bold text-muted-foreground">
                            {nextSt.frequency}
                          </span>
                          <h3 className="text-base font-bold text-foreground">
                            {nextSt.name}
                          </h3>
                          <span className="text-xs text-muted-foreground">
                            {nextSt.genre}
                          </span>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* Quick Station Picker Pill Bar */}
                <div className="flex items-center justify-center gap-2 flex-wrap pt-2">
                  {stations.map((station, idx) => {
                    const isCurrent = idx === activeIndex;
                    const stStyle = STATION_THEMES[station.colorKey];
                    return (
                      <button
                        key={station.id}
                        type="button"
                        onClick={() => selectStation(idx)}
                        className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium border transition-colors duration-150 ${
                          isCurrent
                            ? "border-primary bg-primary/10 text-primary font-bold shadow-sm"
                            : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-muted-foreground"
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${stStyle.bg}`} />
                        <span>{station.name}</span>
                        <span className="font-mono text-[10px] opacity-70">
                          {station.frequency}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              /* ==========================================
                 FULL PLAYER HUD VIEW
                 ========================================== */
              <motion.div
                key="hud-view"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col gap-6"
              >
                {/* HUD Top Bar: On Air Indicator, Bitrate & Back to Stations Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/60 pb-4">
                  {/* Radio Stations Switcher Button */}
                  <button
                    type="button"
                    onClick={() => setViewMode("carousel")}
                    className="flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-xs font-bold text-foreground hover:border-primary/50 hover:bg-primary/10 transition-colors duration-150 shadow-sm"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>RADIO STATIONS</span>
                  </button>

                  {/* Broadcast Status */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-mono font-bold text-rose-500">
                      <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                      <span>ON AIR</span>
                    </div>

                    <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-muted-foreground">
                      <span>{activeStation.frequency}</span>
                      <span>•</span>
                      <span>320 KBPS HD</span>
                      <span>•</span>
                      <span>{activeStation.location}</span>
                    </div>
                  </div>

                  {/* Audio Effect / Tape Mode Quick Selector */}
                  <div className="flex items-center gap-1 rounded-xl bg-muted p-1 border border-border">
                    <button
                      type="button"
                      onClick={() => setAudioEffect("standard")}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        audioEffect === "standard"
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      title="Direct Digital Master"
                    >
                      Clean
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudioEffect("tape-saturation")}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        audioEffect === "tape-saturation"
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      title="Vice City 80s Cassette Warmth"
                    >
                      Tape Sat
                    </button>
                    <button
                      type="button"
                      onClick={() => setAudioEffect("bass-boost")}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        audioEffect === "bass-boost"
                          ? "bg-card text-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      title="Leonida Lowrider Sub 808"
                    >
                      Bass+
                    </button>
                  </div>
                </div>

                {/* HUD Main Deck: Vinyl / Artwork Centerpiece + Animated Equalizer */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                  {/* Left Column: Rotating Vinyl / Station Emblem */}
                  <div className="lg:col-span-5 flex flex-col items-center justify-center">
                    <div className="relative flex items-center justify-center p-6">
                      {/* Ambient Glow */}
                      <div
                        className={`absolute h-64 w-64 rounded-full blur-3xl opacity-25 pointer-events-none ${activeStyle.bg}`}
                      />

                      {/* Spinning Vinyl Record Disk */}
                      <motion.div
                        animate={{ rotate: isPlaying ? 360 : 0 }}
                        transition={{
                          repeat: Infinity,
                          duration: 8,
                          ease: "linear",
                        }}
                        className="relative flex h-56 w-56 items-center justify-center rounded-full border-4 border-foreground/20 bg-slate-950 shadow-2xl"
                      >
                        {/* Grooves */}
                        <div className="absolute inset-4 rounded-full border border-white/10" />
                        <div className="absolute inset-8 rounded-full border border-white/5" />
                        <div className="absolute inset-12 rounded-full border border-white/10" />
                        <div className="absolute inset-16 rounded-full border border-white/5" />

                        {/* Center Station Art Label */}
                        <div
                          className={`relative flex h-24 w-24 items-center justify-center rounded-full border-2 border-white/40 shadow-md ${activeStyle.bg}`}
                        >
                          <StationLogoIcon
                            stationId={activeStation.id}
                            className="text-white"
                            size={44}
                          />
                          <div className="absolute h-4 w-4 rounded-full bg-slate-950 border border-white/30" />
                        </div>
                      </motion.div>
                    </div>

                    {/* DJ Live Commentary Bubble */}
                    <div className="mt-2 w-full max-w-sm rounded-xl border border-border bg-muted/40 p-3 text-center">
                      <div className="text-[11px] font-mono text-primary font-semibold uppercase tracking-wider mb-0.5">
                        Live Host • {activeStation.host}
                      </div>
                      <p className="text-xs italic text-muted-foreground">
                        "{activeStation.hostQuote}"
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Track Info, Equalizer Spectrum & Scrubber */}
                  <div className="lg:col-span-7 flex flex-col gap-5">
                    {/* Station & Track Meta Header */}
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`h-2.5 w-2.5 rounded-full ${activeStyle.bg}`} />
                        <span className="text-xs font-mono font-bold tracking-wider text-muted-foreground uppercase">
                          {activeStation.name} • {activeStation.genre}
                        </span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                        {activeStation.currentTrack.title}
                      </h2>
                      <p className="text-sm font-medium text-muted-foreground mt-0.5">
                        {activeStation.currentTrack.artist} -{" "}
                        <span className="italic">
                          {activeStation.currentTrack.album}
                        </span>{" "}
                        ({activeStation.currentTrack.year})
                      </p>
                    </div>

                    {/* Real-time Simulated Equalizer Spectrum Bars */}
                    <div className="rounded-xl border border-border bg-muted/30 p-4">
                      <div className="flex items-center justify-between text-[11px] font-mono text-muted-foreground mb-3">
                        <span className="flex items-center gap-1.5">
                          <Sliders className="h-3.5 w-3.5 text-primary" />
                          SPECTRUM ANALYZER
                        </span>
                        <span>
                          AUDIO FX: {audioEffect.toUpperCase().replace("-", " ")}
                        </span>
                      </div>

                      <div className="flex items-end justify-between gap-1.5 h-16 w-full px-1">
                        {[
                          45, 78, 62, 90, 85, 40, 72, 95, 88, 60, 52, 84, 98,
                          70, 48, 65, 82, 58, 42, 75,
                        ].map((baseHeight, idx) => {
                          const randomVariance = isPlaying
                            ? ((idx * 7) % 30) - 15
                            : 0;
                          const heightPct = isPlaying
                            ? Math.max(12, Math.min(100, baseHeight + randomVariance))
                            : 8;

                          return (
                            <motion.div
                              key={idx}
                              className={`w-full rounded-t-sm ${activeStyle.bg}`}
                              style={{
                                opacity: isPlaying ? 0.9 : 0.3,
                              }}
                              animate={{
                                height: `${heightPct}%`,
                              }}
                              transition={{
                                duration: 0.18,
                                repeat: isPlaying ? Infinity : 0,
                                repeatType: "reverse",
                                delay: (idx % 5) * 0.04,
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>

                    {/* Track Progress Scrubber */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
                        <span>{formatTime(elapsedTime)}</span>
                        <span className="text-[11px] uppercase font-bold text-primary">
                          Live Stream
                        </span>
                        <span>
                          {formatTime(activeStation.currentTrack.duration)}
                        </span>
                      </div>

                      <div
                        className="relative h-2 w-full rounded-full bg-muted cursor-pointer overflow-hidden border border-border"
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          const clickPos = (e.clientX - rect.left) / rect.width;
                          setElapsedTime(
                            Math.floor(
                              clickPos * activeStation.currentTrack.duration
                            )
                          );
                        }}
                      >
                        <div
                          className={`h-full rounded-full transition-colors duration-150 ${activeStyle.bg}`}
                          style={{
                            width: `${(elapsedTime / activeStation.currentTrack.duration) * 100}%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* HUD Controls Row: Play/Pause, Skip, Volume, Like, Share */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                      {/* Playback Transport Buttons */}
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={prevStation}
                          className="rounded-xl border border-border bg-card p-2.5 text-muted-foreground hover:text-foreground hover:border-muted-foreground transition-colors duration-150"
                          aria-label="Previous station"
                          title="Previous Station (L1 / Q)"
                        >
                          <SkipBack className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={togglePlay}
                          className={`flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-lg transition-transform hover:brightness-110 active:scale-95 duration-150 ${activeStyle.bg} ${activeStyle.glow}`}
                          aria-label={isPlaying ? "Pause broadcast" : "Play broadcast"}
                        >
                          {isPlaying ? (
                            <Pause className="h-5 w-5 fill-white" />
                          ) : (
                            <Play className="h-5 w-5 fill-white translate-x-0.5" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={nextStation}
                          className="rounded-xl border border-border bg-card p-2.5 text-muted-foreground hover:text-foreground hover:border-muted-foreground transition-colors duration-150"
                          aria-label="Next station"
                          title="Next Station (R1 / E)"
                        >
                          <SkipForward className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Volume Slider & Mute */}
                      <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2">
                        <button
                          type="button"
                          onClick={() => setIsMuted(!isMuted)}
                          className="text-muted-foreground hover:text-foreground transition-colors"
                          aria-label={isMuted ? "Unmute" : "Mute"}
                        >
                          {isMuted || volume === 0 ? (
                            <VolumeX className="h-4 w-4 text-rose-500" />
                          ) : (
                            <Volume2 className="h-4 w-4" />
                          )}
                        </button>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={isMuted ? 0 : volume}
                          onChange={(e) => {
                            setVolume(Number(e.target.value));
                            if (isMuted) setIsMuted(false);
                          }}
                          className="h-1.5 w-20 sm:w-28 accent-primary cursor-pointer"
                          aria-label="Volume"
                        />
                        <span className="font-mono text-[11px] text-muted-foreground w-7 text-right">
                          {isMuted ? "0%" : `${volume}%`}
                        </span>
                      </div>

                      {/* Social & Favorite Actions */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsLiked(!isLiked)}
                          className={`rounded-xl border p-2.5 transition-colors duration-150 ${
                            isLiked
                              ? "border-rose-500 bg-rose-500/10 text-rose-500"
                              : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-muted-foreground"
                          }`}
                          aria-label="Favorite track"
                          title="Add to Favorites"
                        >
                          <Heart
                            className={`h-4 w-4 ${isLiked ? "fill-rose-500" : ""}`}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={handleShare}
                          className="rounded-xl border border-border bg-card p-2.5 text-muted-foreground hover:text-foreground hover:border-muted-foreground transition-colors duration-150"
                          aria-label="Share current broadcast"
                          title="Copy Share Link"
                        >
                          {showShareToast ? (
                            <Check className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <Share2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Up Next Preview */}
                    <div className="rounded-xl border border-border/80 bg-muted/20 px-4 py-2.5 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground font-mono">
                        UP NEXT:
                      </span>
                      <span className="font-semibold text-foreground truncate max-w-xs">
                        {activeStation.nextTrack.title} -{" "}
                        {activeStation.nextTrack.artist}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          ) : (
            /* ==========================================
               ON DEMAND TAB
               ========================================== */
            <motion.div
              key="ondemand-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-6"
            >
              {/* Filter & Search Header */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                {/* Search Bar */}
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search shows, hosts or stations..."
                    className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-2 text-xs font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 transition-colors"
                  />
                </div>

                {/* Category Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  {[
                    { id: "all", label: "All Content" },
                    { id: "mix", label: "DJ Mixes" },
                    { id: "talk", label: "Talk & Shows" },
                    { id: "scanner", label: "Police Scanners" },
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold border transition-colors duration-150 ${
                        selectedCategory === cat.id
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-muted-foreground"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Episodes Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredEpisodes.map((ep) => {
                  const epStyle = STATION_THEMES[ep.colorKey];
                  return (
                    <div
                      key={ep.id}
                      className="group relative flex flex-col justify-between rounded-xl border border-border bg-card p-5 hover:border-primary/50 hover:shadow-md transition-colors duration-150"
                    >
                      <div>
                        {/* Top Meta: Station Badge & Duration */}
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono font-bold ${epStyle.pill}`}
                          >
                            {ep.stationName}
                          </span>
                          <div className="flex items-center gap-1 text-xs font-mono text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>{ep.duration}</span>
                          </div>
                        </div>

                        {/* Episode Title & Show */}
                        <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                          {ep.title}
                        </h3>
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                          {ep.description}
                        </p>
                      </div>

                      {/* Bottom Action Bar */}
                      <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between">
                        <div className="text-[11px] font-mono text-muted-foreground">
                          <span>{ep.host}</span> • <span>{ep.plays} plays</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => tuneToEpisode(ep)}
                          className="flex items-center gap-1.5 rounded-lg border border-border bg-muted/60 px-3 py-1.5 text-xs font-bold text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors duration-150"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          <span>Play</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredEpisodes.length === 0 && (
                <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-border rounded-xl">
                  <Headphones className="h-8 w-8 text-muted-foreground mb-2" />
                  <p className="text-sm font-semibold text-foreground">
                    No on-demand shows found
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Try searching for another keyword or change your category filter.
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* ==========================================
          FOOTER WITH SHORTCUT HINTS & ATTRIBUTION
          ========================================== */}
      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border bg-card/60 px-6 py-3.5 text-xs text-muted-foreground backdrop-blur-sm">
        <div className="flex items-center gap-4 font-mono text-[11px]">
          <span className="hidden sm:inline">CONTROLS:</span>
          <span>[Q / L1] Prev Station</span>
          <span>[E / R1] Next Station</span>
          <span>[Space] Play/Pause</span>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={referralUrl}
            target={referralUrl.startsWith("http") ? "_blank" : undefined}
            rel={referralUrl.startsWith("http") ? "noopener noreferrer" : undefined}
            className="font-medium text-foreground hover:text-primary transition-colors duration-150 flex items-center gap-1"
          >
            <span>Explore 21st.dev</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </footer>
    </div>
  );
}

export default GtaRadioPlayer;
