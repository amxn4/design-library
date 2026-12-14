import React, { useState, useEffect, useRef, useId, useCallback } from "react";

export type FeedbackVote = "up" | "down" | null;

export interface AiSampleMedia {
  id: string;
  imageUrl: string;
  alt: string;
  caption?: string;
}

export interface AiResponseStreamProps {
  userPrompt?: string;
  thinkingLabel?: string;
  thinkingText?: string;
  thinkingDurationMs?: number;
  defaultThinkingOpen?: boolean;
  introText?: string;
  outroText?: string;
  media?: AiSampleMedia[];
  streamIntervalMs?: number;
  autoPlay?: boolean;
  onVote?: (vote: FeedbackVote, reason?: string) => void;
  onCopy?: (fullText: string) => void;
  onShare?: () => void;
  onRegenerate?: () => void;
  className?: string;
}

const DEFAULT_THINKING = `Breaking down the spatial brief: the user wants a minimalist glass pavilion immersed in nature during twilight.

1. Lighting & atmosphere: Balance cool blue-hour ambient sky tones against warm 2700K interior timber reflections so the glass reads as transparent rather than mirror-opaque.
2. Structural rhythm: Use a cantilevered dark concrete roof plane supported by slender recessed mullions to preserve uninterrupted sightlines toward the water basin.
3. Camera framing: Compose three complementary angles — a wide exterior elevation across the reflecting pool, an interior lounge view looking outward, and a close material transition between board-formed concrete, natural stone, and glazing.
4. Verification: Ensure consistent material palette and twilight exposure across all three generated perspectives.`;

const DEFAULT_MEDIA: AiSampleMedia[] = [
  {
    id: "img-1",
    imageUrl:
      "https://cdn.21st.dev/assets/mirror/89/89ae9d6a1b963aab297470ea90ec199c9c9d15ef659cb8d62bdc16cd8e2bea54.jpg",
    alt: "Minimalist glass and concrete pavilion exterior at twilight",
    caption: "Exterior facade & reflection pool",
  },
  {
    id: "img-2",
    imageUrl:
      "https://cdn.21st.dev/assets/mirror/33/3305fe3b3e365d9680e736745d5c62b5c57a97322a631dc616de0a186dfd4849.jpg",
    alt: "Warm minimalist living interior with timber ceiling and glass walls",
    caption: "Interior living lounge",
  },
  {
    id: "img-3",
    imageUrl:
      "https://cdn.21st.dev/assets/mirror/a8/a813be13bfe462dbe2a9d69ccc858bfb48b912fbb90a7e8b054e307220606587.jpg",
    alt: "Architectural concrete and stone courtyard detail in soft natural light",
    caption: "Courtyard material detail",
  },
];

const DEFAULT_INTRO =
  "Here are three connected perspectives of the minimalist glass pavilion concept — covering the twilight exterior facade, the warm timber interior lounge, and the stone courtyard transition.";

const DEFAULT_OUTRO =
  "Click any frame to inspect it in full screen, or let me know if you want to adjust the lighting or materials.";

const DISLIKE_REASONS = ["Inaccurate", "Visual style", "Too verbose"];

/* Minimalist 1.6px stroke vector icons */
const AssistantMark = () => (
  <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
    <path
      d="M10 2.75 11.65 8.35 17.25 10l-5.6 1.65L10 17.25l-1.65-5.6L2.75 10l5.6-1.65L10 2.75Z"
      fill="currentColor"
    />
  </svg>
);

const ChevronDownGlyph = ({ open }: { open: boolean }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
      open ? "rotate-180" : ""
    }`}
  >
    <path
      d="M4.25 6.25 8 10l3.75-3.75"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CopyGlyph = () => (
  <svg viewBox="0 0 18 18" fill="none" className="h-[15px] w-[15px]" aria-hidden="true">
    <rect x="6" y="6" width="8.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path
      d="M4.25 11.75H4A1.75 1.75 0 0 1 2.25 10V4A1.75 1.75 0 0 1 4 2.25h6A1.75 1.75 0 0 1 11.75 4v.25"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const CheckGlyph = () => (
  <svg viewBox="0 0 18 18" fill="none" className="h-[15px] w-[15px]" aria-hidden="true">
    <path
      d="M3.75 9.3l3.3 3.3 7.2-7.2"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ThumbUpGlyph = ({ active = false }: { active?: boolean }) => (
  <svg viewBox="0 0 18 18" fill="none" className="h-[15px] w-[15px]" aria-hidden="true">
    <path
      d="M5.5 8.25v6.5H3.4a1.15 1.15 0 0 1-1.15-1.15V9.4A1.15 1.15 0 0 1 3.4 8.25h2.1Zm0 0 2.65-5.1a1.25 1.25 0 0 1 2.28.72V6.75h3.55a1.5 1.5 0 0 1 1.47 1.8l-.92 4.75a1.5 1.5 0 0 1-1.47 1.2H5.5"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ThumbDownGlyph = ({ active = false }: { active?: boolean }) => (
  <svg viewBox="0 0 18 18" fill="none" className="h-[15px] w-[15px]" aria-hidden="true">
    <path
      d="M12.5 9.75v-6.5h2.1c.64 0 1.15.51 1.15 1.15v4.2c0 .64-.51 1.15-1.15 1.15h-2.1Zm0 0-2.65 5.1a1.25 1.25 0 0 1-2.28-.72v-2.88H4.02a1.5 1.5 0 0 1-1.47-1.8l.92-4.75a1.5 1.5 0 0 1 1.47-1.2H12.5"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ShareGlyph = () => (
  <svg viewBox="0 0 18 18" fill="none" className="h-[15px] w-[15px]" aria-hidden="true">
    <path
      d="M9 2.75v8.25M9 2.75 5.75 6M9 2.75 12.25 6"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3.5 10.75v3A1.75 1.75 0 0 0 5.25 15.5h7.5a1.75 1.75 0 0 0 1.75-1.75v-3"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const RegenerateGlyph = () => (
  <svg viewBox="0 0 18 18" fill="none" className="h-[15px] w-[15px]" aria-hidden="true">
    <path
      d="M14.5 8.75A5.5 5.5 0 1 1 12.9 4.8l1.65 1.45M14.5 3.25v3h-3"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ChevronLeftGlyph = () => (
  <svg viewBox="0 0 20 20" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
    <path
      d="M12.25 4.75 7 10l5.25 5.25"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const ChevronRightGlyph = () => (
  <svg viewBox="0 0 20 20" fill="none" className="h-[18px] w-[18px]" aria-hidden="true">
    <path
      d="M7.75 4.75 13 10l-5.25 5.25"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CloseGlyph = () => (
  <svg viewBox="0 0 18 18" fill="none" className="h-4 w-4" aria-hidden="true">
    <path
      d="M4.5 4.5l9 9m0-9-9 9"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </svg>
);

/* Individual Split Media Tile with Pure Shimmer Skeleton Loader */
interface SplitMediaTileProps {
  item: AiSampleMedia;
  index: number;
  revealAllowed: boolean;
  uid: string;
  onOpen: (index: number) => void;
  className?: string;
}

function SplitMediaTile({
  item,
  index,
  revealAllowed,
  uid,
  onOpen,
  className = "",
}: SplitMediaTileProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgLoaded(false);
    setImgError(false);
  }, [item.imageUrl]);

  const isVisible = revealAllowed && (imgLoaded || imgError);

  return (
    <button
      type="button"
      onClick={() => onOpen(index)}
      disabled={!isVisible}
      aria-label={`Open image ${index + 1}: ${item.alt}`}
      className={`group relative h-full w-full cursor-pointer overflow-hidden bg-[var(--ai-skeleton-bg)] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ai-accent)] focus-visible:ring-inset disabled:cursor-wait ${className}`}
    >
      {/* Pure Shimmer Skeleton Layer */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-500 ${
          isVisible ? "opacity-0" : "opacity-100"
        }`}
        style={{ backgroundColor: "var(--ai-skeleton-bg)" }}
      >
        <div
          className={`min-ai-shimmer-${uid} absolute inset-0`}
          style={{ background: "var(--ai-skeleton-shimmer)" }}
        />
      </div>

      {/* Actual Image */}
      {!imgError ? (
        <img
          src={item.imageUrl}
          alt={item.alt}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] group-hover:brightness-[0.96] ${
            isVisible ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
          }`}
        />
      ) : (
        <div
          role="img"
          aria-label={item.alt}
          className={`h-full w-full transition-opacity duration-500 ${
            isVisible ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "radial-gradient(circle at 30% 25%, #38BDF8 0%, transparent 55%), radial-gradient(circle at 75% 75%, #FB923C 0%, transparent 58%), linear-gradient(135deg, #18181B 0%, #27272A 100%)",
          }}
        />
      )}
    </button>
  );
}

export function AiResponseStream({
  userPrompt = "Design a minimalist glass pavilion surrounded by nature at twilight.",
  thinkingLabel = "Thinking",
  thinkingText = DEFAULT_THINKING,
  thinkingDurationMs = 2800,
  defaultThinkingOpen = false,
  introText = DEFAULT_INTRO,
  outroText = DEFAULT_OUTRO,
  media = DEFAULT_MEDIA,
  streamIntervalMs = 16,
  autoPlay = true,
  onVote,
  onCopy,
  onShare,
  onRegenerate,
  className = "",
}: AiResponseStreamProps) {
  const uid = useId().replace(/:/g, "");
  const items = media.slice(0, 3);
  const hasThinking = Boolean(thinkingText && thinkingText.trim().length > 0);

  const [phase, setPhase] = useState<
    "thinking" | "intro" | "media" | "outro" | "done"
  >(autoPlay && hasThinking ? "thinking" : autoPlay ? "intro" : "done");

  const [thinkingOpen, setThinkingOpen] = useState<boolean>(defaultThinkingOpen);
  const [thinkingChars, setThinkingChars] = useState<number>(
    autoPlay ? 0 : thinkingText.length
  );
  const [elapsedMs, setElapsedMs] = useState<number>(
    autoPlay ? 0 : thinkingDurationMs
  );

  const [introChars, setIntroChars] = useState<number>(autoPlay ? 0 : introText.length);
  const [outroChars, setOutroChars] = useState<number>(autoPlay ? 0 : outroText.length);
  const [revealCount, setRevealCount] = useState<number>(autoPlay ? 0 : items.length);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Action bar states
  const [vote, setVote] = useState<FeedbackVote>(null);
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [shared, setShared] = useState<boolean>(false);
  const [replayCount, setReplayCount] = useState<number>(0);

  const reducedMotionRef = useRef<boolean>(false);
  const thinkingScrollRef = useRef<HTMLDivElement>(null);
  const userScrolledThinkingRef = useRef<boolean>(false);
  const modalSwipeStartXRef = useRef<number | null>(null);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  /* Auto-scroll bounded thinking container while reasoning streams */
  useEffect(() => {
    if (phase !== "thinking" || !thinkingOpen || userScrolledThinkingRef.current) return;
    const el = thinkingScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [phase, thinkingChars, thinkingOpen]);

  /* Master timeline: Extended Thinking -> Intro Stream -> 3-Image Split Grid -> Outro Stream -> Done */
  useEffect(() => {
    if ((!autoPlay && replayCount === 0) || reducedMotionRef.current) {
      setThinkingChars(thinkingText.length);
      setElapsedMs(thinkingDurationMs);
      setIntroChars(introText.length);
      setOutroChars(outroText.length);
      setRevealCount(items.length);
      setPhase("done");
      return;
    }

    userScrolledThinkingRef.current = false;
    setThinkingChars(0);
    setElapsedMs(0);
    setIntroChars(0);
    setOutroChars(0);
    setRevealCount(0);

    let streamIntervalId: number | null = null;
    let thinkingTimerId: number | null = null;
    const timers: number[] = [];

    const beginMainResponse = () => {
      setPhase("intro");
      let cursor = 0;

      streamIntervalId = window.setInterval(() => {
        cursor = Math.min(introText.length, cursor + 3);
        setIntroChars(cursor);

        if (cursor >= introText.length) {
          if (streamIntervalId) window.clearInterval(streamIntervalId);
          setPhase("media");

          const count = Math.max(1, items.length);
          for (let idx = 0; idx < count; idx++) {
            const tImg = window.setTimeout(() => {
              setRevealCount(idx + 1);
            }, 460 + idx * 220);
            timers.push(tImg);
          }

          const totalMediaDelay = 460 + count * 220 + 180;
          const finishMedia = window.setTimeout(() => {
            if (!outroText) {
              setPhase("done");
              return;
            }

            setPhase("outro");
            let outroCursor = 0;
            streamIntervalId = window.setInterval(() => {
              outroCursor = Math.min(outroText.length, outroCursor + 3);
              setOutroChars(outroCursor);

              if (outroCursor >= outroText.length) {
                if (streamIntervalId) window.clearInterval(streamIntervalId);
                setPhase("done");
              }
            }, streamIntervalMs);
          }, totalMediaDelay);

          timers.push(finishMedia);
        }
      }, streamIntervalMs);
    };

    if (hasThinking && thinkingDurationMs > 0) {
      setPhase("thinking");
      const startedAt = performance.now();

      thinkingTimerId = window.setInterval(() => {
        const elapsed = performance.now() - startedAt;
        const clamped = Math.min(thinkingDurationMs, elapsed);
        setElapsedMs(clamped);

        const progress = Math.min(1, elapsed / (thinkingDurationMs * 0.92));
        setThinkingChars(Math.floor(thinkingText.length * progress));

        if (elapsed >= thinkingDurationMs) {
          if (thinkingTimerId) window.clearInterval(thinkingTimerId);
          setThinkingChars(thinkingText.length);
          setElapsedMs(thinkingDurationMs);
          beginMainResponse();
        }
      }, 45);
    } else {
      const quickStart = window.setTimeout(beginMainResponse, 280);
      timers.push(quickStart);
    }

    return () => {
      if (streamIntervalId) window.clearInterval(streamIntervalId);
      if (thinkingTimerId) window.clearInterval(thinkingTimerId);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [
    autoPlay,
    hasThinking,
    introText,
    items.length,
    outroText,
    replayCount,
    streamIntervalMs,
    thinkingDurationMs,
    thinkingText,
  ]);

  /* Lightbox keyboard navigation & body scroll lock */
  const stepLightbox = useCallback(
    (delta: number) => {
      if (lightboxIndex === null || items.length === 0) return;
      setLightboxIndex((prev) => {
        if (prev === null) return null;
        return (prev + delta + items.length) % items.length;
      });
    },
    [items.length, lightboxIndex]
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      else if (e.key === "ArrowRight") stepLightbox(1);
      else if (e.key === "ArrowLeft") stepLightbox(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, stepLightbox]);

  const handleCopy = useCallback(async () => {
    const text = [introText, outroText].filter(Boolean).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    onCopy?.(text);
    window.setTimeout(() => setCopied(false), 1800);
  }, [introText, outroText, onCopy]);

  const handleVote = (target: "up" | "down") => {
    const next: FeedbackVote = vote === target ? null : target;
    setVote(next);
    if (next !== "down") setSelectedReason(null);
    onVote?.(next);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: items[0]?.alt ?? "AI Response", text: introText });
      } else {
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch {
      // ignore user cancel
    }
    setShared(true);
    onShare?.();
    window.setTimeout(() => setShared(false), 1800);
  };

  const handleRegenerate = () => {
    setVote(null);
    setSelectedReason(null);
    setCopied(false);
    setShared(false);
    setLightboxIndex(null);
    setThinkingOpen(defaultThinkingOpen);
    setReplayCount((n) => n + 1);
    onRegenerate?.();
  };

  const showMediaGrid =
    items.length > 0 && (phase === "media" || phase === "outro" || phase === "done");
  const activeModalItem = lightboxIndex !== null ? items[lightboxIndex] : null;

  const isThinkingPhase = phase === "thinking";
  const formattedLiveSeconds = (elapsedMs / 1000).toFixed(1);
  const formattedFinalSeconds = Math.max(1, Math.round(elapsedMs / 1000));

  return (
    <div className={`min-ai-${uid} w-full max-w-[660px] antialiased ${className}`}>
      <style>{`
        .min-ai-${uid} {
          --ai-text: #09090B;
          --ai-text-2: #18181B;
          --ai-text-3: #52525B;
          --ai-prompt-bg: #F4F4F5;
          --ai-prompt-border: #E4E4E7;
          --ai-thinking-bg: #FAFAFA;
          --ai-skeleton-bg: #E4E4E7;
          --ai-skeleton-shimmer: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.72) 50%, transparent 100%);
          --ai-grid-gap-bg: #FFFFFF;
          --ai-hover: #F4F4F5;
          --ai-border: #E4E4E7;
          --ai-avatar-bg: #09090B;
          --ai-avatar-fg: #FFFFFF;
          --ai-accent: #2563EB;
          --ai-positive: #15803D;
          --ai-positive-bg: rgba(22, 163, 74, 0.12);
          --ai-negative: #DC2626;
          --ai-negative-bg: rgba(220, 38, 38, 0.10);
          --ai-scroll-thumb: rgba(9, 9, 11, 0.18);
        }

        .dark .min-ai-${uid},
        [data-theme="dark"] .min-ai-${uid} {
          --ai-text: #FAFAFA;
          --ai-text-2: #E4E4E7;
          --ai-text-3: #A1A1AA;
          --ai-prompt-bg: #18181B;
          --ai-prompt-border: rgba(255, 255, 255, 0.08);
          --ai-thinking-bg: #111113;
          --ai-skeleton-bg: #18181B;
          --ai-skeleton-shimmer: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.08) 50%, transparent 100%);
          --ai-grid-gap-bg: #09090B;
          --ai-hover: rgba(255, 255, 255, 0.08);
          --ai-border: rgba(255, 255, 255, 0.10);
          --ai-avatar-bg: #FAFAFA;
          --ai-avatar-fg: #09090B;
          --ai-accent: #38BDF8;
          --ai-positive: #4ADE80;
          --ai-positive-bg: rgba(34, 197, 94, 0.16);
          --ai-negative: #F87171;
          --ai-negative-bg: rgba(248, 113, 113, 0.16);
          --ai-scroll-thumb: rgba(255, 255, 255, 0.18);
        }

        .min-ai-scroll-${uid} {
          scrollbar-width: thin;
          scrollbar-color: var(--ai-scroll-thumb) transparent;
        }
        .min-ai-scroll-${uid}::-webkit-scrollbar {
          width: 5px;
        }
        .min-ai-scroll-${uid}::-webkit-scrollbar-track {
          background: transparent;
        }
        .min-ai-scroll-${uid}::-webkit-scrollbar-thumb {
          background-color: var(--ai-scroll-thumb);
          border-radius: 9999px;
        }

        @keyframes min-ai-shimmer-${uid} {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        @keyframes min-ai-text-sweep-${uid} {
          0% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes min-ai-caret-${uid} {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.2; }
        }

        @keyframes min-ai-modal-fade-${uid} {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes min-ai-modal-scale-${uid} {
          from { opacity: 0; transform: scale(0.97); }
          to { opacity: 1; transform: scale(1); }
        }

        .min-ai-shimmer-${uid} {
          animation: min-ai-shimmer-${uid} 1.3s cubic-bezier(0.16, 1, 0.3, 1) infinite;
        }

        .min-ai-thinking-label-${uid} {
          background: linear-gradient(
            90deg,
            var(--ai-text-3) 0%,
            var(--ai-text-3) 35%,
            var(--ai-text) 50%,
            var(--ai-text-3) 65%,
            var(--ai-text-3) 100%
          );
          background-size: 240% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: min-ai-text-sweep-${uid} 1.45s linear infinite;
        }

        .min-ai-caret-${uid} {
          animation: min-ai-caret-${uid} 750ms ease-in-out infinite;
        }

        .min-ai-modal-backdrop-${uid} {
          animation: min-ai-modal-fade-${uid} 200ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        .min-ai-modal-frame-${uid} {
          animation: min-ai-modal-scale-${uid} 240ms cubic-bezier(0.16, 1, 0.3, 1);
        }

        @media (prefers-reduced-motion: reduce) {
          .min-ai-shimmer-${uid},
          .min-ai-thinking-label-${uid},
          .min-ai-caret-${uid},
          .min-ai-modal-backdrop-${uid},
          .min-ai-modal-frame-${uid} {
            animation: none !important;
          }
          .min-ai-thinking-label-${uid} {
            background: none;
            color: var(--ai-text-3);
          }
        }
      `}</style>

      {/* User Prompt Pill */}
      {userPrompt && (
        <div className="mb-7 flex justify-end">
          <p className="max-w-[82%] rounded-2xl border border-[var(--ai-prompt-border)] bg-[var(--ai-prompt-bg)] px-4 py-2.5 text-[14.5px] leading-relaxed font-medium text-[var(--ai-text)]">
            {userPrompt}
          </p>
        </div>
      )}

      {/* Assistant Stream Row */}
      <div className="flex items-start gap-3.5" aria-live="polite">
        {/* Monochrome Minimalist AI Emblem */}
        <div
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
          style={{
            backgroundColor: "var(--ai-avatar-bg)",
            color: "var(--ai-avatar-fg)",
          }}
        >
          <AssistantMark />
        </div>

        <div className="min-w-0 flex-1">
          {/* Interactive Collapsible Reasoning Block */}
          {hasThinking && (
            <div className={isThinkingPhase ? "" : "mb-3"}>
              <button
                type="button"
                aria-expanded={thinkingOpen}
                aria-controls={`thinking-panel-${uid}`}
                onClick={() => setThinkingOpen((open) => !open)}
                className="-ml-2 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium text-[var(--ai-text-3)] transition hover:bg-[var(--ai-hover)] hover:text-[var(--ai-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ai-accent)]"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {isThinkingPhase ? (
                  <>
                    <span
                      className={`min-ai-thinking-label-${uid} tracking-[-0.01em]`}
                    >
                      {thinkingLabel}
                    </span>
                    <span className="font-mono text-[11.5px] text-[var(--ai-text-3)]">
                      {formattedLiveSeconds}s
                    </span>
                  </>
                ) : (
                  <span className="tracking-[-0.01em]">
                    Thought for {formattedFinalSeconds}s
                  </span>
                )}
                <ChevronDownGlyph open={thinkingOpen} />
              </button>

              {/* Bounded-Height Scrollable Reasoning Container */}
              <div
                id={`thinking-panel-${uid}`}
                className="grid transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{
                  gridTemplateRows: thinkingOpen ? "1fr" : "0fr",
                  opacity: thinkingOpen ? 1 : 0,
                  marginTop: thinkingOpen ? "6px" : "0px",
                }}
              >
                <div className="overflow-hidden">
                  <div
                    ref={thinkingScrollRef}
                    onScroll={(e) => {
                      const el = e.currentTarget;
                      const nearBottom =
                        el.scrollHeight - el.scrollTop - el.clientHeight < 18;
                      userScrolledThinkingRef.current = !nearBottom;
                    }}
                    className={`min-ai-scroll-${uid} max-h-[156px] overflow-y-auto overscroll-contain rounded-xl border border-[var(--ai-border)] bg-[var(--ai-thinking-bg)] px-3.5 py-2.5`}
                  >
                    <p className="whitespace-pre-line text-[13px] leading-[1.65] text-[var(--ai-text-3)]">
                      {thinkingText.slice(0, thinkingChars)}
                      {isThinkingPhase && (
                        <span
                          aria-hidden="true"
                          className={`min-ai-caret-${uid} ml-0.5 inline-block h-[1em] w-[1.5px] translate-y-[2px] rounded-full bg-[var(--ai-text-3)]`}
                        />
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Intro Streaming Text */}
          {!isThinkingPhase && (
            <p className="text-[15px] leading-[1.7] tracking-[-0.006em] text-[var(--ai-text-2)]">
              {introText.slice(0, introChars)}
              {phase === "intro" && (
                <span
                  aria-hidden="true"
                  className={`min-ai-caret-${uid} ml-0.5 inline-block h-[1.05em] w-[1.5px] translate-y-[2.5px] rounded-full bg-[var(--ai-text)]`}
                />
              )}
            </p>
          )}

          {/* 3-Image Split Bento Grid with Pure Shimmer Skeleton Loaders */}
          <div
            className="grid transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              gridTemplateRows: showMediaGrid ? "1fr" : "0fr",
              opacity: showMediaGrid ? 1 : 0,
              marginTop: showMediaGrid ? "16px" : "0px",
            }}
          >
            <div className="overflow-hidden">
              {items.length >= 3 ? (
                <div
                  className="grid aspect-[16/10] w-full grid-cols-12 grid-rows-2 gap-1.5 overflow-hidden rounded-2xl p-0"
                  style={{ boxShadow: "0 0 0 1px var(--ai-border)" }}
                >
                  {/* Primary Left Frame (spans 2 rows) */}
                  <div className="col-span-7 row-span-2 overflow-hidden">
                    <SplitMediaTile
                      item={items[0]}
                      index={0}
                      revealAllowed={revealCount >= 1}
                      uid={uid}
                      onOpen={setLightboxIndex}
                    />
                  </div>

                  {/* Top-Right Split Frame */}
                  <div className="col-span-5 row-span-1 overflow-hidden">
                    <SplitMediaTile
                      item={items[1]}
                      index={1}
                      revealAllowed={revealCount >= 2}
                      uid={uid}
                      onOpen={setLightboxIndex}
                    />
                  </div>

                  {/* Bottom-Right Split Frame */}
                  <div className="col-span-5 row-span-1 overflow-hidden">
                    <SplitMediaTile
                      item={items[2]}
                      index={2}
                      revealAllowed={revealCount >= 3}
                      uid={uid}
                      onOpen={setLightboxIndex}
                    />
                  </div>
                </div>
              ) : items.length === 2 ? (
                <div
                  className="grid aspect-[16/9] w-full grid-cols-2 gap-1.5 overflow-hidden rounded-2xl"
                  style={{ boxShadow: "0 0 0 1px var(--ai-border)" }}
                >
                  {items.map((item, idx) => (
                    <SplitMediaTile
                      key={item.id}
                      item={item}
                      index={idx}
                      revealAllowed={revealCount >= idx + 1}
                      uid={uid}
                      onOpen={setLightboxIndex}
                    />
                  ))}
                </div>
              ) : items.length === 1 ? (
                <div
                  className="aspect-[16/10] w-full overflow-hidden rounded-2xl"
                  style={{ boxShadow: "0 0 0 1px var(--ai-border)" }}
                >
                  <SplitMediaTile
                    item={items[0]}
                    index={0}
                    revealAllowed={revealCount >= 1}
                    uid={uid}
                    onOpen={setLightboxIndex}
                  />
                </div>
              ) : null}
            </div>
          </div>

          {/* Outro Streaming Text */}
          {outroText && (phase === "outro" || phase === "done") && (
            <p className="mt-4 text-[15px] leading-[1.7] tracking-[-0.006em] text-[var(--ai-text-2)]">
              {outroText.slice(0, outroChars)}
              {phase === "outro" && (
                <span
                  aria-hidden="true"
                  className={`min-ai-caret-${uid} ml-0.5 inline-block h-[1.05em] w-[1.5px] translate-y-[2.5px] rounded-full bg-[var(--ai-text)]`}
                />
              )}
            </p>
          )}

          {/* Borderless Minimalist Action Toolbar */}
          <div
            className={`mt-3 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              phase === "done"
                ? "translate-y-0 opacity-100"
                : "pointer-events-none translate-y-1 opacity-0"
            }`}
          >
            <div className="-ml-1.5 flex items-center gap-0.5">
              {/* Copy */}
              <button
                type="button"
                onClick={handleCopy}
                title={copied ? "Copied" : "Copy"}
                aria-label="Copy response"
                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition active:scale-95 ${
                  copied
                    ? "text-[var(--ai-positive)]"
                    : "text-[var(--ai-text-3)] hover:bg-[var(--ai-hover)] hover:text-[var(--ai-text)]"
                }`}
              >
                {copied ? <CheckGlyph /> : <CopyGlyph />}
              </button>

              {/* Like */}
              <button
                type="button"
                onClick={() => handleVote("up")}
                title="Good response"
                aria-label="Like response"
                aria-pressed={vote === "up"}
                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition active:scale-95 ${
                  vote === "up"
                    ? "bg-[var(--ai-positive-bg)] text-[var(--ai-positive)]"
                    : "text-[var(--ai-text-3)] hover:bg-[var(--ai-hover)] hover:text-[var(--ai-text)]"
                }`}
              >
                <ThumbUpGlyph active={vote === "up"} />
              </button>

              {/* Dislike */}
              <button
                type="button"
                onClick={() => handleVote("down")}
                title="Bad response"
                aria-label="Dislike response"
                aria-pressed={vote === "down"}
                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition active:scale-95 ${
                  vote === "down"
                    ? "bg-[var(--ai-negative-bg)] text-[var(--ai-negative)]"
                    : "text-[var(--ai-text-3)] hover:bg-[var(--ai-hover)] hover:text-[var(--ai-text)]"
                }`}
              >
                <ThumbDownGlyph active={vote === "down"} />
              </button>

              {/* Share */}
              <button
                type="button"
                onClick={handleShare}
                title={shared ? "Link copied" : "Share"}
                aria-label="Share response"
                className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition active:scale-95 ${
                  shared
                    ? "text-[var(--ai-positive)]"
                    : "text-[var(--ai-text-3)] hover:bg-[var(--ai-hover)] hover:text-[var(--ai-text)]"
                }`}
              >
                {shared ? <CheckGlyph /> : <ShareGlyph />}
              </button>

              {/* Regenerate */}
              <button
                type="button"
                onClick={handleRegenerate}
                title="Regenerate"
                aria-label="Regenerate response"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--ai-text-3)] transition hover:bg-[var(--ai-hover)] hover:text-[var(--ai-text)] active:scale-95"
              >
                <RegenerateGlyph />
              </button>
            </div>

            {/* Subtle Inline Feedback Pills when Disliked */}
            {vote === "down" && (
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {DISLIKE_REASONS.map((reason) => {
                  const active = selectedReason === reason;
                  return (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => {
                        setSelectedReason(reason);
                        onVote?.("down", reason);
                      }}
                      className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                        active
                          ? "bg-[var(--ai-text)] text-[var(--ai-grid-gap-bg)]"
                          : "border border-[var(--ai-border)] text-[var(--ai-text-3)] hover:text-[var(--ai-text)]"
                      }`}
                    >
                      {reason}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modern Minimalist Lightbox Modal with Strictly Bounded Image Proportion */}
      {activeModalItem && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeModalItem.alt}
          onClick={() => setLightboxIndex(null)}
          className={`min-ai-modal-backdrop-${uid} fixed inset-0 z-50 flex h-dvh w-screen flex-col justify-between bg-zinc-950/85 p-4 backdrop-blur-xl sm:p-6`}
        >
          {/* Floating Minimalist Top Bar (no solid box chrome) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex w-full max-w-[920px] items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[11px] font-medium text-zinc-300 backdrop-blur-md"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {lightboxIndex + 1} / {items.length}
              </span>
              {activeModalItem.caption && (
                <span className="truncate text-xs font-medium text-zinc-300">
                  {activeModalItem.caption}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close image preview"
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-zinc-200 backdrop-blur-md transition hover:scale-105 hover:bg-white/20 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.16)" }}
            >
              <CloseGlyph />
            </button>
          </div>

          {/* Bounded Image Stage — hugs natural image aspect ratio within 68dvh x 860px */}
          <div
            onTouchStart={(e) => {
              modalSwipeStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = modalSwipeStartXRef.current;
              const endX = e.changedTouches[0]?.clientX;
              modalSwipeStartXRef.current = null;
              if (startX !== null && endX !== undefined && Math.abs(endX - startX) > 48) {
                stepLightbox(endX < startX ? 1 : -1);
              }
            }}
            className="relative my-auto flex min-h-0 flex-1 items-center justify-center py-3"
          >
            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(-1);
                }}
                aria-label="Previous image"
                className="absolute left-0 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/20 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:left-3"
                style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.16)" }}
              >
                <ChevronLeftGlyph />
              </button>
            )}

            {/* Fitted Proportion Frame (never overflows viewport height or width) */}
            <div
              key={activeModalItem.id}
              onClick={(e) => e.stopPropagation()}
              className={`min-ai-modal-frame-${uid} relative flex max-h-[68dvh] max-w-[min(86vw,860px)] items-center justify-center overflow-hidden rounded-2xl bg-zinc-900/60`}
              style={{
                boxShadow:
                  "0 24px 64px -12px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.12)",
              }}
            >
              <img
                src={activeModalItem.imageUrl}
                alt={activeModalItem.alt}
                className="block h-auto max-h-[68dvh] w-auto max-w-[min(86vw,860px)] object-contain select-none"
              />
            </div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepLightbox(1);
                }}
                aria-label="Next image"
                className="absolute right-0 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/20 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 sm:right-3"
                style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.16)" }}
              >
                <ChevronRightGlyph />
              </button>
            )}
          </div>

          {/* Minimalist Floating Thumbnail Dock */}
          {items.length > 1 ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mx-auto flex items-center justify-center gap-2 rounded-2xl bg-white/[0.07] p-1.5 backdrop-blur-md"
              style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12)" }}
            >
              {items.map((thumb, idx) => {
                const isCurrent = idx === lightboxIndex;
                return (
                  <button
                    key={thumb.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`View image ${idx + 1}`}
                    aria-current={isCurrent}
                    className={`h-9 w-13 cursor-pointer overflow-hidden rounded-xl transition-all duration-200 ${
                      isCurrent
                        ? "scale-105 opacity-100 ring-1 ring-white/85"
                        : "opacity-45 hover:opacity-80"
                    }`}
                  >
                    <img
                      src={thumb.imageUrl}
                      alt={thumb.alt}
                      className="h-full w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="h-2" />
          )}
        </div>
      )}
    </div>
  );
}

export const Component = AiResponseStream;
export default AiResponseStream;