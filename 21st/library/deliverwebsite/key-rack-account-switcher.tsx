"use client";

import { useState, type FormEvent, type PointerEvent, type ReactNode } from "react";
import { motion, useAnimationControls, useReducedMotion } from "motion/react";

const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

// Brass for the rail, hooks and keys.
const BRASS_LIGHT = "#d9c291";
const BRASS = "#b38b4d";
const BRASS_DEEP = "#7a5a2b";
const SPRING_SNAPPY = { type: "spring", stiffness: 420, damping: 34 } as const;

// How long each key's cord is, so the rack hangs unevenly like a real one.
const CORDS = ["h-6", "h-12", "h-8", "h-14"];
// A push sets the key swinging about its hook: out, back past centre, and settling.
const SWING = [0, 9, -6, 3.5, -1.5, 0];
const SWING_SECONDS = 1.3;
// A brass key on the ring, its teeth toward the tag.
const KEY_PATH =
  "M12 2 a9 9 0 1 0 0.01 0 Z M12 7 a3 3 0 1 0 0.01 0 Z M9 19 H15 V52 L12 56 L9 52 V46 H5 V42 H9 V38 H6 V34 H9 Z";

const BUTTON =
  "inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const PRIMARY = "bg-[#d9c291] text-red-950 hover:bg-white";
const QUIET = "h-11 text-sm font-medium ring-1 ring-white/25 hover:bg-white/10";

export interface RackAccount {
  id: string;
  name: string;
  email: string;
  workspace: string;
  // Optional photo; without one the tag shows the person's initials.
  photo?: string;
}

export interface KeyRackLoginProps {
  title?: string;
  description?: string;
  accounts: RackAccount[];
  // Signs the chosen account in. Resolve false to hang the key back up with an error. Without it every key works.
  onChoose?: (account: RackAccount) => Promise<boolean>;
  // Called with the email typed for an account that is not on the rack.
  onContinue?: (email: string) => void;
  className?: string;
}

const firstName = (account: RackAccount) => account.name.split(" ")[0];
const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

interface HangingKeyProps {
  index: number;
  children: ReactNode;
  isEmpty?: boolean;
  isLifted?: boolean;
  isDimmed?: boolean;
  isDisabled?: boolean;
  onPick: () => void;
}

// One hook on the rack: rail, hook, cord, ring, key and paper tag, all one button. Pointing at it pushes it from
// the side the pointer came in, and it swings on its hook until it settles; picking it lifts it off the rack.
function HangingKey({ index, children, isEmpty = false, isLifted = false, isDimmed = false, isDisabled = false, onPick }: HangingKeyProps) {
  const isReduced = useReducedMotion();
  const swing = useAnimationControls();

  const push = (event: PointerEvent<HTMLButtonElement>) => {
    if (isReduced || isLifted) return;
    const box = event.currentTarget.getBoundingClientRect();
    const side = event.clientX < box.left + box.width / 2 ? 1 : -1;
    swing.start({ rotate: SWING.map((angle) => angle * side), transition: { duration: SWING_SECONDS, ease: "easeOut" } });
  };

  return (
    <div className="flex flex-col items-center">
      <span
        aria-hidden
        className="h-2.5 w-full shadow-lg"
        style={{ background: `linear-gradient(to bottom, ${BRASS_LIGHT}, ${BRASS}, ${BRASS_DEEP})` }}
      />
      <span aria-hidden className="z-10 h-3 w-1.5 rounded-b-full" style={{ background: BRASS_DEEP }} />
      <motion.button
        type="button"
        onClick={onPick}
        onPointerEnter={push}
        disabled={isDisabled}
        animate={swing}
        className={cn(
          "group -mt-1 flex w-full origin-top flex-col items-center px-2 text-left text-zinc-950 transition-opacity duration-200 outline-none sm:px-3",
          isDimmed && "opacity-30",
        )}
      >
        <span aria-hidden className={cn("w-px bg-white/50", CORDS[index % CORDS.length])} />
        <span aria-hidden className="size-6 rounded-full border-2" style={{ borderColor: BRASS_LIGHT }} />
        <motion.span
          animate={{ y: isLifted ? -16 : 0, scale: isLifted ? 1.05 : 1 }}
          transition={SPRING_SNAPPY}
          className="relative isolate -mt-2 block w-full"
        >
          {!isEmpty && (
            <svg
              aria-hidden
              viewBox="0 0 24 58"
              className="absolute -top-4 right-2 z-10 h-16 rotate-12 drop-shadow-md"
              style={{ fill: BRASS_LIGHT, stroke: BRASS_DEEP }}
            >
              <path d={KEY_PATH} fillRule="evenodd" />
            </svg>
          )}
          <span className="block rounded-lg bg-white p-3 pt-5 shadow-xl group-hover:shadow-2xl group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-white">
            <span aria-hidden className="absolute top-2 left-1/2 size-2 -translate-x-1/2 rounded-full bg-red-950" />
            {children}
          </span>
        </motion.span>
      </motion.button>
    </div>
  );
}

// A choose-an-account page drawn as a key rack on an oxblood board. Every account remembered on this device hangs
// from a brass rail as a key with a paper tag. Keys swing when pointed at; picking one lifts it off the rail and
// signs that account in. The last hook is empty, for an account that isn't on the rack yet.
export function KeyRackLogin({
  title = "Pick up where you left off.",
  description = "These accounts have signed in on this device. Take your key off the rack.",
  accounts,
  onChoose,
  onContinue,
  className,
}: KeyRackLoginProps) {
  const [picked, setPicked] = useState<RackAccount | null>(null);
  const [status, setStatus] = useState<"idle" | "busy" | "in" | "failed">("idle");
  const [isAdding, setIsAdding] = useState(false);
  const isBusy = status === "busy" || status === "in";

  const pick = async (account: RackAccount) => {
    setPicked(account);
    setIsAdding(false);
    setStatus("busy");
    const isIn = onChoose ? await onChoose(account) : true;
    setStatus(isIn ? "in" : "failed");
    if (!isIn) setPicked(null);
  };

  const addAccount = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onContinue?.(String(new FormData(event.currentTarget).get("email") ?? ""));
  };

  const heading = status === "in" && picked ? `Welcome back, ${firstName(picked)}.` : title;
  const line =
    status === "in"
      ? "Your key is off the rack and your workspace is open."
      : status === "busy" && picked
        ? `Signing in as ${firstName(picked)}.`
        : description;

  return (
    <div className={cn("flex min-h-svh flex-col bg-red-950 text-orange-50", className)}>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-10 px-5 py-16">
        <div aria-live="polite">
          <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">{heading}</h1>
          <p className="mt-3 max-w-md text-base text-pretty text-orange-100/70">{line}</p>
        </div>
        <div className="rounded-2xl bg-gradient-to-b from-red-900/70 to-red-950 px-4 pt-8 pb-12 shadow-2xl ring-1 ring-white/10 sm:px-8">
          <div className="grid grid-cols-2 gap-y-10 sm:grid-cols-4">
            {accounts.map((account, index) => (
              <HangingKey
                key={account.id}
                index={index}
                isLifted={picked?.id === account.id}
                isDimmed={picked !== null && picked.id !== account.id}
                isDisabled={isBusy}
                onPick={() => pick(account)}
              >
                {account.photo ? (
                  <img src={account.photo} alt="" className="size-12 rounded-full object-cover" />
                ) : (
                  <span aria-hidden className="grid size-12 place-items-center rounded-full bg-red-900 text-sm font-semibold text-orange-50">
                    {initials(account.name)}
                  </span>
                )}
                <span className="mt-2.5 block truncate font-semibold">{account.name}</span>
                <span className="block truncate text-xs text-zinc-500">{account.workspace}</span>
                <span className="mt-1.5 block truncate font-mono text-[10px] text-zinc-500">{account.email}</span>
              </HangingKey>
            ))}
            <HangingKey index={accounts.length} isEmpty isDimmed={picked !== null} isDisabled={isBusy} onPick={() => setIsAdding(true)}>
              <span className="grid size-12 place-items-center rounded-full bg-red-950 text-xl text-white" aria-hidden>
                +
              </span>
              <span className="mt-2.5 block font-semibold">Another account</span>
              <span className="block text-xs text-zinc-500">Add a key</span>
            </HangingKey>
          </div>
        </div>
        {status === "failed" && (
          <p role="alert" className="text-sm text-red-300">
            That session has expired. Sign in again with your email.
          </p>
        )}
        {status === "in" && (
          <a href="#" className={cn(BUTTON, PRIMARY, "w-fit")}>
            Open workspace
          </a>
        )}
        {isAdding && (
          <form onSubmit={addAccount} className="flex max-w-lg flex-col gap-4">
            <h2 className="text-lg font-medium">Sign in with another account</h2>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex flex-1 flex-col gap-1.5">
                <label htmlFor="rack-email" className="text-sm font-medium">
                  Work email
                </label>
                <input
                  id="rack-email"
                  type="email"
                  name="email"
                  autoComplete="username"
                  required
                  autoFocus
                  className="h-12 w-full rounded-md bg-white/10 px-3 text-base text-white ring-1 ring-white/25 outline-0 focus-visible:ring-white/70"
                />
              </div>
              <button type="submit" className={cn(BUTTON, PRIMARY)}>
                Continue
              </button>
            </div>
            <p className="flex flex-wrap gap-3">
              <a href="#" className={cn(BUTTON, QUIET)}>
                Continue with single sign-on
              </a>
              <a href="#" className={cn(BUTTON, QUIET)}>
                Use a passkey
              </a>
            </p>
          </form>
        )}
      </main>
    </div>
  );
}

export default KeyRackLogin;