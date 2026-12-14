import React from "react";
import { Search } from "lucide-react";

export interface CommandInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  shortcut?: string;
}

export function CommandInput({
  shortcut = "⌘K",
  placeholder = "Search documentation...",
  className = "",
  ...props
}: CommandInputProps) {
  return (
    <div
      className={`group relative inline-flex w-72 items-center gap-2.5 rounded-xl bg-zinc-100/90 px-3.5 py-2.5 text-sm shadow-sm ring-1 ring-zinc-950/10 transition-all duration-200 hover:ring-zinc-950/20 focus-within:-translate-y-0.5 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/40 dark:bg-zinc-900 dark:ring-white/10 dark:hover:ring-white/20 dark:focus-within:bg-zinc-950 dark:focus-within:ring-blue-400/40 ${className}`}
    >
      <Search className="h-4 w-4 shrink-0 text-zinc-500 transition-all duration-200 group-focus-within:scale-105 group-focus-within:text-blue-500 dark:text-zinc-400 dark:group-focus-within:text-blue-400" />
      <input
        type="text"
        placeholder={placeholder}
        className="w-full bg-transparent text-zinc-900 placeholder-zinc-400 outline-none dark:text-zinc-100 dark:placeholder-zinc-500"
        {...props}
      />
      {shortcut && (
        <kbd className="shrink-0 rounded-md bg-zinc-200/80 px-1.5 py-0.5 text-[11px] font-semibold text-zinc-500 shadow-[inset_0_-1px_0_rgba(0,0,0,0.1)] transition-all duration-200 group-focus-within:scale-90 group-focus-within:opacity-0 dark:bg-zinc-800 dark:text-zinc-400">
          {shortcut}
        </kbd>
      )}
    </div>
  );
}