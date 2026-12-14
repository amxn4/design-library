"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AudioLines, Hand, Headphones, Mic, MicOff, PhoneOff, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface VoiceParticipant {
  id: string;
  name: string;
  avatar: string;
  muted?: boolean;
  role?: string;
}

export interface VoiceChatRoomProps {
  title?: string;
  topic?: string;
  participants?: VoiceParticipant[];
  self?: { name: string; avatar: string };
  onJoin?: () => void;
  onLeave?: () => void;
  className?: string;
}

const DEFAULT_PARTICIPANTS: VoiceParticipant[] = [
  { id: "maya", name: "Maya", avatar: "https://cdn.21st.dev/assets/mirror/93/93a1ee3f10b9da51ac1432f03a0680fa3016b4a2eb6659aef46c25df091ab930.jpg", role: "Host" },
  { id: "jonas", name: "Jonas", avatar: "https://cdn.21st.dev/assets/mirror/51/511e8a28ad384d1692e249771c5da88414ce778aec74ea21451d519db92e0038.jpg" },
  { id: "priya", name: "Priya", avatar: "https://cdn.21st.dev/assets/mirror/c0/c0343948e45281027b004b3ffe9dcff420da60fd519ffc5fb07aa3234748c0af.jpg", muted: true },
  { id: "leo", name: "Leo", avatar: "https://cdn.21st.dev/assets/mirror/6b/6bfe57db510ea4a7faa6b39f90b7ec15658233f079d0bac3ef425859f211b0b2.jpg" },
  { id: "amara", name: "Amara", avatar: "https://cdn.21st.dev/assets/mirror/ff/ff69e06d986306dd387813d2e4f8afda62c6ee5f9fbc7bb83dc69b323b9d3869.jpg" },
  { id: "kenji", name: "Kenji", avatar: "https://cdn.21st.dev/assets/mirror/83/830f976a24975b5bde710b97f173f8172a7ee959e4a778d6af78fa36ed87735f.jpg", muted: true },
  { id: "sofia", name: "Sofia", avatar: "https://cdn.21st.dev/assets/mirror/b7/b75d060316c98cfd2dec3eab22d1eb010a9d8df4b26d5957d03eff7eb10ded12.jpg" },
];

const DEFAULT_SELF = { name: "You", avatar: "https://cdn.21st.dev/assets/mirror/48/4874bcce03c1b0a4cc347e510738baa4369c9955ca262700976332e0b741810e.jpg" };

const SELF_ID = "__self__";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-zinc-500 dark:focus-visible:ring-offset-zinc-900";

function formatTime(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function SpeakingBars() {
  return (
    <span className="flex h-2.5 items-end gap-[2px]" aria-hidden>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-[2px] origin-bottom rounded-full bg-emerald-500 dark:bg-emerald-400"
          style={{ height: "100%" }}
          animate={{ scaleY: [0.35, 1, 0.5, 0.9, 0.35] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}

function Seat({
  name,
  avatar,
  muted,
  speaking,
  role,
  handRaised,
}: {
  name: string;
  avatar: string;
  muted?: boolean;
  speaking: boolean;
  role?: string;
  handRaised?: boolean;
}) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      className="flex min-w-0 flex-col items-center gap-1.5"
    >
      <div className="relative h-12 w-12">
        <AnimatePresence>
          {speaking && (
            <>
              <motion.span
                key="pulse-a"
                className="absolute inset-0 rounded-full bg-emerald-400/40 dark:bg-emerald-400/30"
                initial={{ opacity: 0, scale: 1 }}
                animate={{ opacity: [0.6, 0], scale: [1, 1.45] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.3, repeat: Infinity, ease: "easeOut" }}
              />
              <motion.span
                key="pulse-b"
                className="absolute inset-0 rounded-full bg-emerald-400/30 dark:bg-emerald-400/20"
                initial={{ opacity: 0, scale: 1 }}
                animate={{ opacity: [0.5, 0], scale: [1, 1.3] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.3, repeat: Infinity, ease: "easeOut", delay: 0.45 }}
              />
            </>
          )}
        </AnimatePresence>
        <img
          src={avatar}
          alt={name}
          className={cn(
            "relative h-12 w-12 rounded-full object-cover ring-2 ring-offset-2 transition-[box-shadow,filter] duration-300",
            "ring-offset-zinc-50 dark:ring-offset-zinc-900",
            speaking ? "ring-emerald-400 dark:ring-emerald-400" : "ring-transparent",
            muted && !speaking && "grayscale-[35%]",
          )}
        />
        <AnimatePresence>
          {muted && (
            <motion.span
              key="muted"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 26 }}
              className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-zinc-50 bg-rose-100 text-rose-600 dark:border-zinc-900 dark:bg-rose-500/25 dark:text-rose-300"
              aria-label={`${name} is muted`}
            >
              <MicOff className="h-2.5 w-2.5" strokeWidth={2.5} />
            </motion.span>
          )}
          {handRaised && (
            <motion.span
              key="hand"
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 22 }}
              className="absolute -left-0.5 -top-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-zinc-50 bg-amber-100 text-amber-600 dark:border-zinc-900 dark:bg-amber-500/25 dark:text-amber-300"
              aria-label="Hand raised"
            >
              <Hand className="h-2.5 w-2.5" strokeWidth={2.5} />
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className="flex w-full min-w-0 flex-col items-center">
        <span
          className={cn(
            "flex max-w-full items-center gap-1 truncate text-xs font-medium transition-colors",
            speaking ? "text-zinc-900 dark:text-zinc-50" : "text-zinc-600 dark:text-zinc-300",
          )}
        >
          <span className="truncate">{name}</span>
          {speaking && <SpeakingBars />}
        </span>
        <span className="h-3.5 text-[10px] leading-[14px] text-zinc-400 dark:text-zinc-500">{role ?? ""}</span>
      </div>
    </motion.li>
  );
}

export function VoiceChatRoom({
  title = "Voice Chat",
  topic = "Weekly design crit",
  participants = DEFAULT_PARTICIPANTS,
  self = DEFAULT_SELF,
  onJoin,
  onLeave,
  className,
}: VoiceChatRoomProps) {
  const [joined, setJoined] = useState(false);
  const [selfMuted, setSelfMuted] = useState(true);
  const [handRaised, setHandRaised] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const speakingRef = useRef<string | null>(null);

  const pool = useMemo(() => {
    const ids = participants.filter((p) => !p.muted).map((p) => p.id);
    if (joined && !selfMuted) ids.push(SELF_ID);
    return ids;
  }, [participants, joined, selfMuted]);
  const poolKey = pool.join("|");

  useEffect(() => {
    const ids = poolKey ? poolKey.split("|") : [];
    if (!ids.length) {
      speakingRef.current = null;
      setSpeakingId(null);
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const prev = speakingRef.current;
      const options = ids.length > 1 ? ids.filter((id) => id !== prev) : ids;
      const next = prev !== null && Math.random() < 0.18 ? null : options[Math.floor(Math.random() * options.length)];
      speakingRef.current = next;
      setSpeakingId(next);
      timer = setTimeout(tick, 1400 + Math.random() * 1600);
    };
    tick();
    return () => clearTimeout(timer);
  }, [poolKey]);

  useEffect(() => {
    if (!joined) return;
    setSeconds(0);
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [joined]);

  const join = () => {
    setSelfMuted(true);
    setHandRaised(false);
    setJoined(true);
    onJoin?.();
  };

  const leave = () => {
    setJoined(false);
    setHandRaised(false);
    onLeave?.();
  };

  const speaker =
    speakingId === SELF_ID ? self.name : participants.find((p) => p.id === speakingId)?.name ?? null;
  const count = participants.length + (joined ? 1 : 0);

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800">
            <AudioLines className="h-5 w-5 text-zinc-700 dark:text-zinc-300" />
          </div>
          <div className="min-w-0">
            <h3 className="text-lg font-semibold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50">
              {title}
            </h3>
            <div className="relative h-4 overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  key={speaker ?? "topic"}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="truncate text-xs leading-4 text-zinc-500 dark:text-zinc-400"
                  aria-live="polite"
                >
                  {speaker ? (
                    <>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">{speaker}</span> is speaking
                    </>
                  ) : (
                    <>
                      {topic} · {count} in room
                    </>
                  )}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-medium text-rose-600 dark:bg-rose-500/10 dark:text-rose-400">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-rose-500" />
          </span>
          Live
        </span>
      </div>

      <div className="mt-4 rounded-2xl border border-zinc-200/70 bg-zinc-50 px-3 pb-2 pt-4 dark:border-zinc-800 dark:bg-zinc-800/40">
        <motion.ul layout className="grid grid-cols-4 gap-x-1 gap-y-3">
          {participants.map((p) => (
            <Seat
              key={p.id}
              name={p.name}
              avatar={p.avatar}
              muted={p.muted}
              role={p.role}
              speaking={speakingId === p.id}
            />
          ))}
          <AnimatePresence mode="wait" initial={false}>
            {joined ? (
              <Seat
                key="self"
                name={self.name}
                avatar={self.avatar}
                muted={selfMuted}
                role="Listener"
                handRaised={handRaised}
                speaking={speakingId === SELF_ID}
              />
            ) : (
              <motion.li
                key="empty"
                layout
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                className="flex flex-col items-center gap-1.5"
              >
                <button
                  type="button"
                  onClick={join}
                  aria-label="Take your seat and join"
                  className={cn(
                    "grid h-12 w-12 place-items-center rounded-full border border-dashed border-zinc-300 text-zinc-400 transition-colors hover:border-zinc-400 hover:bg-white hover:text-zinc-600",
                    "dark:border-zinc-600 dark:text-zinc-500 dark:hover:border-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-300",
                    focusRing,
                  )}
                >
                  <UserPlus className="h-4 w-4" />
                </button>
                <div className="flex flex-col items-center">
                  <span className="text-xs font-medium text-zinc-400 dark:text-zinc-500">Your seat</span>
                  <span className="h-3.5" />
                </div>
              </motion.li>
            )}
          </AnimatePresence>
        </motion.ul>
      </div>

      <div className="mt-4">
        <AnimatePresence mode="wait" initial={false}>
          {!joined ? (
            <motion.div
              key="lobby"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <motion.button
                type="button"
                onClick={join}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 text-sm font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.12),0_8px_20px_-8px_rgba(0,0,0,0.45)] transition-colors hover:bg-zinc-800",
                  "dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100",
                  focusRing,
                )}
              >
                <Headphones className="h-4 w-4" />
                Join Now
              </motion.button>
              <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400 dark:text-zinc-500">
                <MicOff className="h-3 w-3" />
                Mic will be muted initially
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="call"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 rounded-full border border-zinc-200 py-1 pl-2 pr-3 dark:border-zinc-700">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  <span className="text-xs tabular-nums text-zinc-700 dark:text-zinc-200" aria-label="Call duration">
                    {formatTime(seconds)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setSelfMuted((m) => !m)}
                    aria-pressed={!selfMuted}
                    aria-label={selfMuted ? "Unmute microphone" : "Mute microphone"}
                    className={cn(
                      "grid h-10 w-10 place-items-center rounded-full border transition-colors",
                      selfMuted
                        ? "border-zinc-200 bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                        : "border-emerald-200 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20",
                      focusRing,
                    )}
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={selfMuted ? "off" : "on"}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.12 }}
                      >
                        {selfMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                      </motion.span>
                    </AnimatePresence>
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => setHandRaised((h) => !h)}
                    aria-pressed={handRaised}
                    aria-label={handRaised ? "Lower hand" : "Raise hand"}
                    className={cn(
                      "grid h-10 w-10 place-items-center rounded-full border transition-colors",
                      handRaised
                        ? "border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20"
                        : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800",
                      focusRing,
                    )}
                  >
                    <Hand className="h-4 w-4" />
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={leave}
                    className={cn(
                      "flex h-10 items-center gap-1.5 rounded-full bg-rose-500 px-4 text-sm font-medium text-white shadow-[0_8px_20px_-8px_rgba(244,63,94,0.6)] transition-colors hover:bg-rose-600",
                      "dark:bg-rose-500 dark:hover:bg-rose-400",
                      focusRing,
                    )}
                  >
                    <PhoneOff className="h-4 w-4" />
                    Leave
                  </motion.button>
                </div>
              </div>
              <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400 dark:text-zinc-500">
                {selfMuted ? (
                  <>
                    <MicOff className="h-3 w-3" /> You're muted. Tap the mic to speak.
                  </>
                ) : (
                  <>
                    <Mic className="h-3 w-3 text-emerald-500" /> You're live. Everyone can hear you.
                  </>
                )}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default VoiceChatRoom;
