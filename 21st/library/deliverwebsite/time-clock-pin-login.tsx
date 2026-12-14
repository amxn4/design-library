"use client"; 

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, type TargetAndTransition } from "motion/react";

export interface PastPunch {
  in: string;
  out: string;
}

export interface ClockPerson {
  id: string;
  name: string;
  role: string;
  history: PastPunch[];
}

export interface TimeClockLoginProps {
  // The maker's name on the clock's body.
  clockBrand: ReactNode;
  title: string;
  description: string;
  people: ClockPerson[];
  // {name} is replaced with the first name and {time} with the stamped time.
  success: { title: string; description: string; action: { label: string; href: string } };
  // Checks the PIN. Resolve true to stamp the card. Without it every PIN works.
  onPunch?: (punch: { personId: string; pin: string }) => Promise<boolean>;
  hint?: string;
  className?: string;
}

type Phase = "rest" | "punching" | "rejected";

const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const PIN_LENGTH = 4;
const PUNCH_MS = 1000;
const REJECT_MS = 500;
// The stamp lands while the card is down inside the clock.
const STAMP_AT = 0.45;
// How far the card drops so today's row sits under the print head.
const DROP = 64;
const DAY_MS = 86_400_000;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const MOVES: Record<Phase, TargetAndTransition> = {
  rest: { y: 0, x: 0 },
  punching: { y: [0, DROP, DROP, 0], transition: { duration: PUNCH_MS / 1000, times: [0, 0.3, 0.55, 1], ease: EASE_OUT } },
  rejected: { y: [0, 20, -12, 0], x: [0, 0, -7, 7, 0], transition: { duration: REJECT_MS / 1000 } },
};

const clockTime = (date: Date) => date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const dayLabel = (date: Date) => date.toLocaleDateString("en-US", { weekday: "short", day: "numeric" });
const initials = (name: string) => name.split(" ").map((part) => part[0]).join("").slice(0, 2);

// The current time, refreshed every second. Null on the server and while hydrating, so the HTML always matches.
function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const update = () => setNow(new Date());
    const first = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, []);
  return now;
}

// A printed time card: earlier days in grey, and today's row, empty until the clock prints on it in blue-black ink,
// a little off the line the way a real imprint lands.
function TimeCard({ person, now, stamp }: { person: ClockPerson; now: Date | null; stamp: string | null }) {
  const row = "grid h-11 grid-cols-3 items-center border-b border-zinc-200 px-5 text-sm tabular-nums";
  return (
    <div className="h-full overflow-hidden rounded-t-lg bg-white text-zinc-950 shadow-2xl">
      <div className="flex h-16 items-center justify-between px-5">
        <p className="leading-tight">
          <span className="block font-semibold">{person.name}</span>
          <span className="block text-xs text-zinc-500">{person.role}</span>
        </p>
        <span className="text-xs font-medium text-zinc-400">Time card</span>
      </div>
      <div className="grid h-7 grid-cols-3 items-center bg-zinc-100 px-5 text-xs font-medium text-zinc-500">
        <span>Day</span>
        <span>In</span>
        <span>Out</span>
      </div>
      {person.history.map((punch, index) => (
        <div key={index} className={cn(row, "text-zinc-500")}>
          <span>{now ? dayLabel(new Date(now.getTime() - (person.history.length - index) * DAY_MS)) : ""}</span>
          <span>{punch.in}</span>
          <span>{punch.out}</span>
        </div>
      ))}
      <div className={cn(row, "font-medium")}>
        <span>{now ? dayLabel(now) : ""}</span>
        {stamp && (
          <span className="col-span-2 translate-y-px -rotate-1 font-mono text-sm tracking-wide whitespace-nowrap text-blue-950 uppercase opacity-90">
            In {stamp}
          </span>
        )}
      </div>
    </div>
  );
}

// The wall clock: a dark metal body with a slot, an amber display with the live time and three mode lights.
// Punching drops the card in and the body jolts as it prints; a rejected card is pushed back out with a shake.
function PunchClock({ phase, now, brand, children }: { phase: Phase; now: Date | null; brand: ReactNode; children: ReactNode }) {
  return (
    <div className="relative mx-auto h-[36rem] w-80 max-w-full shrink-0">
      <motion.div initial={false} animate={MOVES[phase]} className="absolute inset-x-6 top-0 h-[26rem]">
        {children}
      </motion.div>
      <motion.div
        initial={false}
        animate={phase === "punching" ? { y: [0, 0, 4, 0], transition: { duration: 1, times: [0, 0.3, 0.4, 0.55] } } : { y: 0 }}
        className="absolute inset-x-0 bottom-0 flex h-64 flex-col rounded-2xl bg-gradient-to-b from-stone-700 to-stone-800 text-white shadow-2xl ring-1 ring-white/10"
      >
        <span aria-hidden className="mx-4 h-2.5 rounded-b-md bg-black" />
        <div className="mx-5 mt-5 rounded-lg bg-black px-5 py-4 text-center">
          <p className="font-mono text-5xl tracking-tight text-amber-300 tabular-nums">{now ? clockTime(now) : "--:--"}</p>
          <p className="mt-1.5 text-xs text-amber-200/60">
            {now ? now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : ""}
          </p>
        </div>
        <ul aria-hidden className="mx-5 mt-4 grid grid-cols-3 gap-2 text-center text-xs font-medium">
          {["In", "Break", "Out"].map((mode, index) => (
            <li key={mode} className={cn("rounded-md py-1.5", index === 0 ? "bg-amber-300 text-stone-950" : "bg-black/40 text-stone-400")}>
              {mode}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-center justify-between px-5 pb-4 text-sm text-stone-300">
          {brand}
          <span aria-hidden className="flex gap-1.5">
            <span className="size-1.5 rounded-full bg-stone-500" />
            <span className="size-1.5 rounded-full bg-stone-500" />
          </span>
        </div>
      </motion.div>
    </div>
  );
}

const KEY =
  "grid h-14 place-items-center rounded-lg bg-white/10 text-xl font-medium transition-colors hover:bg-white/15 active:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50";

// Large keys for a shared tablet that type into a real password field, so keyboards and screen readers work too.
function PinPad({ value, onChange, isWrong, isDisabled }: { value: string; onChange: (pin: string) => void; isWrong: boolean; isDisabled: boolean }) {
  const press = (digit: string) => value.length < PIN_LENGTH && onChange(value + digit);
  return (
    <div className="flex flex-col gap-3">
      <label htmlFor="clock-pin" className="text-sm font-medium">Your 4-digit PIN</label>
      <input
        id="clock-pin"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        maxLength={PIN_LENGTH}
        value={value}
        disabled={isDisabled}
        aria-invalid={isWrong}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, PIN_LENGTH))}
        className={cn("h-14 w-full rounded-lg bg-white/5 text-center text-3xl tracking-widest ring-1 outline-0 focus-visible:ring-white/70", isWrong ? "ring-red-400" : "ring-white/20")}
      />
      <div className="grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
          <button key={digit} type="button" disabled={isDisabled} onClick={() => press(digit)} className={KEY}>{digit}</button>
        ))}
        <button type="button" disabled={isDisabled} onClick={() => onChange("")} className={cn(KEY, "text-sm")}>Clear</button>
        <button type="button" disabled={isDisabled} onClick={() => press("0")} className={KEY}>0</button>
        <button type="button" disabled={isDisabled} onClick={() => onChange(value.slice(0, -1))} aria-label="Delete last digit" className={KEY}>
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-5">
            <path d="M10 5h11v14H10l-7-7 7-7z" />
            <path d="m18 9-6 6M12 9l6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// A sign-in for shift work, drawn as the time clock by the door. Pick your name and key in your PIN: your card drops
// into the clock, is stamped IN with the real time, and comes back up. A wrong PIN pushes the card back out.
export function TimeClockLogin({ clockBrand, title, description, people, success, onPunch, hint, className }: TimeClockLoginProps) {
  const isReduced = useReducedMotion();
  const now = useNow();
  const clock = useRef<HTMLDivElement>(null);
  const [person, setPerson] = useState(people[0]);
  const [pin, setPin] = useState("");
  const [phase, setPhase] = useState<Phase>("rest");
  const [stamp, setStamp] = useState<string | null>(null);
  const [isWrong, setIsWrong] = useState(false);
  const pause = (ms: number) => (isReduced ? Promise.resolve() : wait(ms));

  const choose = (next: ClockPerson) => {
    setPerson(next);
    setPin("");
    setStamp(null);
    setIsWrong(false);
  };

  const enterPin = async (next: string) => {
    setPin(next);
    setIsWrong(false);
    if (next.length < PIN_LENGTH || phase !== "rest") return;
    const isRight = onPunch ? await onPunch({ personId: person.id, pin: next }) : true;
    // On a phone the clock sits above the keypad, so bring it into view before the card moves.
    clock.current?.scrollIntoView({ block: "nearest", behavior: isReduced ? "auto" : "smooth" });
    setPhase(isRight ? "punching" : "rejected");
    if (isRight) {
      await pause(PUNCH_MS * STAMP_AT);
      setStamp(clockTime(new Date()));
      await pause(PUNCH_MS * (1 - STAMP_AT));
    } else {
      await pause(REJECT_MS);
      setIsWrong(true);
      setPin("");
    }
    setPhase("rest");
  };

  const fill = (text: string) => text.replace("{name}", person.name.split(" ")[0]).replace("{time}", stamp ?? "");
  return (
    <div className={cn("flex min-h-svh flex-col bg-stone-950 text-white", className)}>
      <main className="mx-auto grid w-full max-w-4xl flex-1 content-center items-center gap-10 px-5 py-16 md:grid-cols-2">
        <div ref={clock}>
          <PunchClock phase={phase} now={now} brand={clockBrand}>
            <TimeCard person={person} now={now} stamp={stamp} />
          </PunchClock>
        </div>
        <div className="flex flex-col gap-6">
          <div aria-live="polite">
            <h1 className="text-3xl font-medium tracking-tight sm:text-4xl">{stamp ? fill(success.title) : title}</h1>
            <p className="mt-3 text-base text-pretty text-stone-300">{stamp ? fill(success.description) : description}</p>
          </div>
          {stamp ? (
            <a href={success.action.href} className="inline-flex h-10 w-fit items-center rounded-lg bg-amber-300 px-4 text-sm font-semibold text-stone-950 hover:bg-amber-200">
              {success.action.label}
            </a>
          ) : (
            <>
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-2 text-sm font-medium">Who is clocking in?</legend>
                <div className="grid grid-cols-3 gap-2">
                  {people.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={option.id === person.id}
                      onClick={() => choose(option)}
                      className="flex flex-col items-center gap-1.5 rounded-lg bg-white/5 p-2.5 text-center ring-1 ring-white/10 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white aria-pressed:bg-white/10 aria-pressed:ring-amber-300"
                    >
                      <span aria-hidden className="grid size-11 place-items-center rounded-full bg-amber-300/15 text-sm font-semibold text-amber-200">
                        {initials(option.name)}
                      </span>
                      <span className="w-full truncate text-sm font-medium">{option.name.split(" ")[0]}</span>
                      <span className="w-full truncate text-xs text-stone-400">{option.role}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <PinPad value={pin} onChange={enterPin} isWrong={isWrong} isDisabled={phase !== "rest"} />
              <p role={isWrong ? "alert" : undefined} className={cn("text-sm", isWrong ? "text-red-300" : "text-stone-400")}>
                {isWrong ? "That PIN doesn't match. Try again." : hint}
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
