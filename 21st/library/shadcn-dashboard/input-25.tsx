"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type MorphSearchProps = {
  items?: string[];
  placeholder?: string;
  onSelect?: (item: string) => void;
};

const defaultItems = [
  "Button",
  "Slider",
  "Switch",
  "Input OTP",
  "Tabs",
  "Card",
  "Rating",
  "Button Group",
];

const spring = { type: "spring", stiffness: 380, damping: 26 } as const;

export default function MorphSearch({
  items = defaultItems,
  placeholder = "Search components",
  onSelect,
}: MorphSearchProps) {
  const reduce = useReducedMotion() ?? false;
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState("");
  const [hovered, setHovered] = useState("");

  const hits = query
    ? items
        .filter((item) => item.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 4)
    : [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        e.key !== "/" ||
        open ||
        target.closest("input, textarea, [contenteditable]")
      )
        return;
      e.preventDefault();
      setOpen(true);
      setTimeout(() => inputRef.current?.focus(), reduce ? 0 : 180);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, reduce]);

  const expand = () => {
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), reduce ? 0 : 180);
  };

  const collapse = () => {
    setOpen(false);
    setQuery("");
  };

  const choose = (item: string) => {
    setPicked(item);
    onSelect?.(item);
    collapse();
  };

  return (
    <div className="relative flex h-60 w-full max-w-xs flex-col items-center justify-center">
      <motion.div
        layout="position"
        initial={false}
        animate={{ width: open ? 260 : 116 }}
        transition={reduce ? { duration: 0 } : spring}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget) && !query) collapse();
        }}
        className="relative h-11 rounded-full border border-border bg-background"
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Open search"
          aria-expanded={open}
          onClick={open ? () => inputRef.current?.focus() : expand}
          className={cn(
            "absolute top-0.5 left-0.5 h-9.5 rounded-full text-muted-foreground hover:cursor-pointer hover:bg-transparent hover:text-foreground aria-expanded:bg-transparent dark:hover:bg-transparent",
            open ? "w-9.5" : "right-0.5 w-auto justify-start gap-2 px-3",
          )}
        >
          <motion.svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            className="size-4.5"
            aria-hidden="true"
            initial={false}
            animate={{ rotate: open ? 90 : 0, scale: open ? 0.9 : 1 }}
            transition={reduce ? { duration: 0 } : spring}
          >
            <circle cx="11" cy="11" r="7" />
            <line x1="16.5" y1="16.5" x2="21" y2="21" />
          </motion.svg>
          {!open && <span className="text-sm font-medium">Search</span>}
        </Button>

        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") collapse();
            if (e.key === "Enter" && hits[0]) choose(hits[0]);
          }}
          placeholder={placeholder}
          aria-label="Search"
          aria-controls={listId}
          aria-expanded={hits.length > 0}
          tabIndex={open ? 0 : -1}
          className={cn(
            "h-full rounded-full border-0 bg-transparent pr-10 pl-10 shadow-none transition-opacity duration-200 focus-visible:ring-0 dark:bg-transparent",
            open ? "opacity-100 delay-150" : "pointer-events-none opacity-0",
          )}
        />

        <AnimatePresence>
          {open && (
            <motion.span
              initial={reduce ? false : { opacity: 0, rotate: -90, scale: 0.5 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -90, scale: 0.5 }}
              transition={reduce ? { duration: 0 } : { ...spring, delay: 0.1 }}
              className="absolute top-1.5 right-1.5"
            >
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Close search"
                onClick={collapse}
                className="size-7 rounded-full text-muted-foreground hover:cursor-pointer hover:text-foreground"
              >
                <X />
              </Button>
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {hits.length > 0 && (
          <motion.ul
            id={listId}
            layout
            initial={reduce ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={reduce ? { duration: 0 } : { duration: 0.22 }}
            onMouseLeave={() => setHovered("")}
            className="mt-2 flex w-65 flex-col gap-0.5 overflow-hidden rounded-2xl border border-border bg-background p-1"
          >
            {hits.map((item, index) => {
              const at = item.toLowerCase().indexOf(query.toLowerCase());
              return (
                <motion.li
                  key={item}
                  className="relative"
                  initial={reduce ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: reduce ? 0 : 0.05 + index * 0.04 }}
                  onMouseEnter={() => setHovered(item)}
                >
                  {hovered === item && (
                    <motion.span
                      layoutId={`${listId}-hover`}
                      transition={reduce ? { duration: 0 } : spring}
                      className="absolute inset-0 rounded-xl bg-muted"
                    />
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    onMouseDown={(e) => e.preventDefault()}
                    onFocus={() => setHovered(item)}
                    onClick={() => choose(item)}
                    className="relative h-8 w-full justify-start rounded-xl px-2.5 font-normal hover:cursor-pointer hover:bg-transparent dark:hover:bg-transparent"
                  >
                    <span>
                      {item.slice(0, at)}
                      <span className="font-semibold">
                        {item.slice(at, at + query.length)}
                      </span>
                      {item.slice(at + query.length)}
                    </span>
                  </Button>
                </motion.li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>

      {!open && (
        <p aria-live="polite" className="mt-2.5 text-xs text-muted-foreground">
          {picked ? (
            `Opened ${picked}`
          ) : (
            <>
              Press{" "}
              <kbd className="rounded border border-border px-1 font-sans">
                /
              </kbd>{" "}
              to search
            </>
          )}
        </p>
      )}
    </div>
  );
}
