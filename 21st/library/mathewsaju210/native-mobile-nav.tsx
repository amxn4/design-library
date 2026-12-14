// component.tsx
"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface MobileBottomNavProps {
  /** id of the currently active tab, e.g. "home" | "saves" | "explore" | "tickets" | "profile" */
  activeTab: string;
  onTabChange: (id: string) => void;
  className?: string;
}

interface NavItemDef {
  id: string;
  icon: string;
  label: string;
}

const leftNavItems: NavItemDef[] = [
  { id: "home", icon: "fas fa-home", label: "Home" },
  { id: "saves", icon: "far fa-heart", label: "Saves" },
];

const rightNavItems: NavItemDef[] = [
  { id: "tickets", icon: "fas fa-ticket-alt", label: "Ticket" },
  { id: "profile", icon: "far fa-user", label: "Profile" },
];

interface NavItemProps {
  item: NavItemDef;
  isActive: boolean;
  onClick: () => void;
}

const NavItem: React.FC<NavItemProps> = ({ item, isActive, onClick }) => {
  return (
    <motion.button
      whileTap={{ scale: 0.8 }}
      onClick={onClick}
      className={cn(
        "flex w-12 flex-col items-center gap-1 transition-colors duration-300",
        isActive
          ? "text-[#560BA7] dark:text-[#d08cff]"
          : "text-[#a0aab2] dark:text-gray-500"
      )}
    >
      <motion.i
        initial={false}
        animate={{ scale: isActive ? 1.1 : 1, y: isActive ? -3 : 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
        className={cn(item.icon, "text-[22px]")}
      />
      <span
        className={cn(
          "text-[10px] font-bold tracking-wide transition-opacity duration-300",
          isActive ? "opacity-100" : "opacity-60"
        )}
      >
        {item.label}
      </span>
    </motion.button>
  );
};

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onTabChange,
  className,
}) => {
  const isExploreActive = activeTab === "explore";
  const [isStuttering, setIsStuttering] = useState(false);

  const handleExploreClick = () => {
    if (isExploreActive) {
      // Trigger the fast keyframe stutter array
      setIsStuttering(true);
      setTimeout(() => setIsStuttering(false), 350); 
    } else {
      onTabChange("explore");
    }
  };

  return (
    <div
      className={cn(
        "pointer-events-none absolute bottom-0 left-0 right-0 z-50",
        className
      )}
    >
      <div className="relative h-[96px] w-full pointer-events-auto">
        <svg
          className="absolute bottom-0 h-full w-full text-black/5 drop-shadow-[0px_-5px_12px_rgba(0,0,0,0.06)] dark:text-white/10 dark:drop-shadow-[0px_-4px_12px_rgba(0,0,0,0.6)]"
          viewBox="0 0 375 96"
          preserveAspectRatio="none"
        >
          <path
            d="M0,38 L125,38 C145,38 155,42 162,58 C170,74 178,78 187.5,78 C197,78 205,74 213,58 C220,42 230,38 250,38 L375,38 L375,96 L0,96 Z"
            className="fill-white transition-colors duration-300 ease-in-out dark:fill-[#1e1e1e]"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>

        <div className="absolute inset-0 top-[40px] flex justify-between px-4 pb-2">
          <div className="flex w-[130px] items-center justify-evenly">
            {leftNavItems.map((item) => (
              <NavItem
                key={item.id}
                item={item}
                isActive={activeTab === item.id}
                onClick={() => onTabChange(item.id)}
              />
            ))}
          </div>
          <div className="flex w-[130px] items-center justify-evenly">
            {rightNavItems.map((item) => (
              <NavItem
                key={item.id}
                item={item}
                isActive={activeTab === item.id}
                onClick={() => onTabChange(item.id)}
              />
            ))}
          </div>
        </div>

        <div className="absolute top-[16px] left-1/2 -translate-x-1/2 transform">
          {/* 
            Wrapper isolates the X-axis shake so it doesn't fight Tailwind's scale or translate 
          */}
          <motion.div
            animate={{
              x: isStuttering ? [0, -0.5, 0.5, -0.2, 0.2, -0.1, 0.1, 0] : 0,
            }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={handleExploreClick}
              className={cn(
                "relative z-50 flex h-[62px] w-[62px] items-center justify-center overflow-hidden rounded-full border-[3px] border-white text-white transition-all duration-300 dark:border-[#1e1e1e]",
                isExploreActive
                  ? "scale-105 bg-[#7A2BC2] shadow-[0_4px_20px_rgba(122,43,194,0.7)] dark:shadow-[0_4px_25px_rgba(122,43,194,0.9)]"
                  : "bg-[#560BA7] shadow-[0_4px_15px_rgba(86,11,167,0.5)] dark:shadow-[0_4px_20px_rgba(122,43,194,0.6)]"
              )}
            >
              <motion.i
                initial={false}
                animate={{
                  scale: isExploreActive ? 1.1 : 1,
                  rotate: isStuttering 
                    ? [360, 320, 400, 340, 380, 350, 370, 360] 
                    : isExploreActive 
                      ? 360 
                      : 0,
                }}
                transition={
                  isStuttering
                    ? { duration: 0.35, ease: "easeInOut" }
                    : { type: "spring", stiffness: 260, damping: 20 }
                }
                className={cn(
                  isExploreActive ? "fas" : "far font-light",
                  "fa-compass text-[20px]"
                )}
              />
            </motion.button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};