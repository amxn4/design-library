"use client";

import React, { useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface QuestReward {
  xp?: string | number;
  gold?: string | number;
  item?: string;
}

export interface QuestCardProps extends React.HTMLAttributes<HTMLDivElement> {
  badge?: string;
  badgeVariant?: "default" | "accent" | "purple" | "emerald";
  chapter?: string;
  title: string;
  description: string;
  level?: string | number;
  reward?: QuestReward | string;
  time?: string;
  status?: "available" | "in_progress" | "completed";
  scene?: "mountain" | "dungeon" | "forest";
  art?: React.ReactNode;
  actionText?: string;
  onAction?: (currentStatus: "available" | "in_progress" | "completed") => void;
  showAction?: boolean;
}

export const QuestCard = React.forwardRef<HTMLDivElement, QuestCardProps>(
  (
    {
      badge = "SIDE QUEST",
      badgeVariant = "default",
      chapter = "CHAPTER · 04",
      title = "The Cobalt Spires",
      description = "A weather-worn cartographer charts the northern peaks where the moss meets the cobalt sky.",
      level,
      reward = "320 XP",
      time = "12 MIN READ",
      status: initialStatus = "available",
      scene = "mountain",
      art,
      actionText,
      onAction,
      showAction = true,
      className,
      ...props
    },
    ref
  ) => {
    const [status, setStatus] = useState<"available" | "in_progress" | "completed">(initialStatus);

    const handleActionClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      let nextStatus: "available" | "in_progress" | "completed" = "in_progress";
      if (status === "available") nextStatus = "in_progress";
      else if (status === "in_progress") nextStatus = "completed";
      else nextStatus = "available";

      setStatus(nextStatus);
      onAction?.(nextStatus);
    };

    const getButtonLabel = () => {
      if (actionText) return actionText;
      switch (status) {
        case "available":
          return "ACCEPT QUEST ▸";
        case "in_progress":
          return "COMPLETE QUEST ✓";
        case "completed":
          return "COMPLETED ★";
      }
    };

    const formattedReward =
      typeof reward === "string"
        ? reward
        : reward.xp
        ? `${reward.xp} XP`
        : reward.gold
        ? `${reward.gold} G`
        : reward.item || "REWARD";

    return (
      <div
        ref={ref}
        className={cn(
          "group relative w-80 select-none transition-transform duration-200 hover:-translate-y-1",
          "filter drop-shadow-[6px_6px_0px_#161310] dark:drop-shadow-[6px_6px_0px_rgba(0,0,0,0.85)] dark:hover:drop-shadow-[7px_7px_0px_rgba(255,255,255,0.2)]",
          className
        )}
        {...props}
      >
        <article
          className={cn(
            "relative flex flex-col overflow-hidden border-2 border-[#161310] dark:border-[#383d47]",
            "bg-[#fffaef] dark:bg-[#14161b] text-[#161310] dark:text-[#f8fafc]",
            "[clip-path:polygon(0_0,calc(100%-14px)_0,100%_14px,100%_100%,14px_100%,0_calc(100%-14px))]"
          )}
        >
          <div className="relative h-36 w-full border-b-2 border-[#161310] dark:border-[#383d47] overflow-hidden [image-rendering:pixelated]">
            {art ? (
              art
            ) : scene === "mountain" ? (
              <MountainScene />
            ) : scene === "dungeon" ? (
              <DungeonScene />
            ) : (
              <ForestScene />
            )}

            <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5 z-10">
              <span
                className={cn(
                  "font-mono text-xs font-bold uppercase tracking-wider px-2 py-0.5 border-2",
                  badgeVariant === "default" && "bg-[#161310] text-[#fffaef] border-[#fffaef]",
                  badgeVariant === "accent" && "bg-[#e2522e] text-[#fffaef] border-[#161310]",
                  badgeVariant === "purple" && "bg-[#7928ca] text-white border-white",
                  badgeVariant === "emerald" && "bg-[#2f6e4f] text-[#fffaef] border-[#161310]"
                )}
                style={{ fontFamily: "'VT323', monospace", fontSize: "15px", letterSpacing: "0.08em" }}
              >
                {badge}
              </span>

              {level && (
                <span
                  className="font-mono text-xs font-bold uppercase tracking-wider px-1.5 py-0.5 bg-[#fffaef] text-[#161310] border-2 border-[#161310]"
                  style={{ fontFamily: "'VT323', monospace", fontSize: "14px" }}
                >
                  LVL {level}
                </span>
              )}
            </div>

            {status !== "available" && (
              <div
                className={cn(
                  "absolute top-2.5 right-3 px-2 py-0.5 font-mono text-xs uppercase tracking-wider border-2 z-10",
                  status === "in_progress"
                    ? "bg-[#2e5dd6] text-white border-white animate-pulse"
                    : "bg-[#2f6e4f] text-white border-white"
                )}
                style={{ fontFamily: "'VT323', monospace", fontSize: "14px" }}
              >
                {status === "in_progress" ? "TRACKING" : "DONE"}
              </div>
            )}
          </div>

          <div className="p-4 sm:p-5 flex flex-col flex-1">
            <p
              className="text-xs uppercase font-mono tracking-widest text-[#2e5dd6] dark:text-[#60a5fa] mb-1.5"
              style={{ fontFamily: "'VT323', monospace", fontSize: "16px", letterSpacing: "0.08em" }}
            >
              {chapter}
            </p>

            <h3
              className="font-bold text-2xl leading-none text-[#161310] dark:text-white tracking-tight mb-2"
              style={{ fontFamily: "'Pixelify Sans', 'VT323', monospace" }}
            >
              {title}
            </h3>

            <p className="text-xs sm:text-sm text-[#3a332a] dark:text-[#cbd5e1] leading-relaxed mb-4 line-clamp-3">
              {description}
            </p>

            <div className="mt-auto pt-3 border-t-2 border-dotted border-[#d9cdb3] dark:border-[#2a2f3a] flex items-center justify-between text-xs font-mono">
              <span
                className="text-[#3a332a] dark:text-[#94a3b8] tracking-wider uppercase"
                style={{ fontFamily: "'VT323', monospace", fontSize: "15px" }}
              >
                {time}
              </span>
              <span
                className="font-bold text-[#e2522e] dark:text-[#f87171] tracking-wider uppercase"
                style={{ fontFamily: "'VT323', monospace", fontSize: "15px" }}
              >
                REWARD ▸ {formattedReward}
              </span>
            </div>

            {showAction && (
              <button
                type="button"
                onClick={handleActionClick}
                className={cn(
                  "mt-3.5 w-full py-2 px-3 border-2 font-mono text-sm tracking-wider uppercase transition-[transform,background-color,border-color,box-shadow] duration-100",
                  "active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
                  status === "available" && [
                    "bg-[#2e5dd6] hover:bg-[#254bb0] text-white border-[#161310] dark:border-[#4b5563]",
                    "shadow-[3px_3px_0px_0px_#161310] dark:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.8)]"
                  ],
                  status === "in_progress" && [
                    "bg-[#e2522e] hover:bg-[#c94523] text-white border-[#161310] dark:border-[#4b5563]",
                    "shadow-[3px_3px_0px_0px_#161310] dark:shadow-[3px_3px_0px_0px_rgba(0,0,0,0.8)]"
                  ],
                  status === "completed" && [
                    "bg-[#2f6e4f] text-[#fffaef] border-[#161310] dark:border-[#4b5563] cursor-default",
                    "shadow-[2px_2px_0px_0px_#161310]"
                  ]
                )}
                style={{ fontFamily: "'VT323', monospace", fontSize: "17px", letterSpacing: "0.06em" }}
              >
                {getButtonLabel()}
              </button>
            )}
          </div>
        </article>
      </div>
    );
  }
);

QuestCard.displayName = "QuestCard";

function MountainScene() {
  return (
    <div className="absolute inset-0 bg-[#2e5dd6]">
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(to bottom, #2e5dd6 0%, #2e5dd6 64%, #1f47b0 64%, #1f47b0 100%)",
        }}
      />
      <div
        className="absolute top-4 right-7 w-7 h-7 bg-[#fffaef] border-2 border-[#161310]"
        style={{
          boxShadow: "-6px 0 0 #fffaef, 6px 0 0 #fffaef, 0 -6px 0 #fffaef, 0 6px 0 #fffaef",
        }}
      />
      <div className="absolute top-9 left-6 h-2.5 w-9 bg-[#fffaef] border-2 border-[#161310]" />
      <div className="absolute top-14 left-20 h-2.5 w-6 bg-[#fffaef] border-2 border-[#161310]" />
      <div
        className="absolute bottom-8 -left-2 -right-2 h-16 bg-[#2f6e4f] border-t-2 border-[#161310]"
        style={{
          clipPath:
            "polygon(0 100%, 10% 70%, 18% 84%, 28% 36%, 38% 70%, 48% 24%, 58% 60%, 68% 42%, 78% 68%, 88% 36%, 100% 60%, 100% 100%)",
        }}
      />
      <div
        className="absolute bottom-0 inset-x-0 h-9 bg-[#e2522e] border-t-2 border-[#161310]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to right, transparent 0 8px, rgba(22, 19, 16, 0.18) 8px 12px)",
        }}
      />
    </div>
  );
}

function DungeonScene() {
  return (
    <div className="absolute inset-0 bg-[#3b1238]">
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(to bottom, #2b0e29 0%, #4a154b 60%, #1f0b24 100%)",
        }}
      />
      <div
        className="absolute top-4 right-7 w-7 h-7 bg-[#ff4d6d] border-2 border-[#161310]"
        style={{
          boxShadow: "-4px 0 0 #ff758f, 4px 0 0 #ff758f, 0 -4px 0 #ff758f, 0 4px 0 #ff758f",
        }}
      />
      <div
        className="absolute bottom-8 -left-2 -right-2 h-20 bg-[#160c1d] border-t-2 border-[#161310]"
        style={{
          clipPath:
            "polygon(0 100%, 15% 40%, 25% 100%, 35% 20%, 45% 100%, 65% 15%, 80% 90%, 90% 30%, 100% 100%)",
        }}
      />
      <div
        className="absolute bottom-0 inset-x-0 h-9 bg-[#4a4e69] border-t-2 border-[#161310]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to right, transparent 0 10px, rgba(15, 12, 20, 0.35) 10px 14px)",
        }}
      />
    </div>
  );
}

function ForestScene() {
  return (
    <div className="absolute inset-0 bg-[#0c2a1a]">
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(to bottom, #092015 0%, #14452f 70%, #0d281a 100%)",
        }}
      />
      <div
        className="absolute top-4 right-7 w-6 h-6 bg-[#a7f3d0] border-2 border-[#161310]"
        style={{
          boxShadow: "-3px 0 0 #6ee7b7, 3px 0 0 #6ee7b7, 0 -3px 0 #6ee7b7, 0 3px 0 #6ee7b7",
        }}
      />
      <div
        className="absolute bottom-8 -left-2 -right-2 h-16 bg-[#064e3b] border-t-2 border-[#161310]"
        style={{
          clipPath:
            "polygon(0 100%, 12% 50%, 22% 80%, 34% 30%, 45% 70%, 56% 25%, 70% 65%, 82% 40%, 94% 75%, 100% 100%)",
        }}
      />
      <div
        className="absolute bottom-0 inset-x-0 h-9 bg-[#1b4332] border-t-2 border-[#161310]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(to right, transparent 0 8px, rgba(8, 28, 21, 0.4) 8px 12px)",
        }}
      />
    </div>
  );
}

export default QuestCard;
