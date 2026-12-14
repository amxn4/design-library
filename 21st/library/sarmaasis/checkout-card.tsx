"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Stage = "idle" | "paying" | "paid";

const digits = (s: string) => s.replace(/\D/g, "");
const groupNumber = (s: string) => digits(s).slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
const groupExpiry = (s: string) => {
  const d = digits(s).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

function Brand({ number }: { number: string }) {
  const first = number[0];
  if (first === "4") return <span className="text-xl font-bold italic tracking-tight text-white">VISA</span>;
  if (first === "5" || first === "2")
    return (
      <span className="relative block h-7 w-11" aria-label="Mastercard">
        <span className="absolute left-0 top-0 size-7 rounded-full bg-rose-500/90" />
        <span className="absolute right-0 top-0 size-7 rounded-full bg-amber-400/90 mix-blend-screen" />
      </span>
    );
  return <span className="size-7 rounded-full border border-white/25" aria-hidden="true" />;
}

export function CheckoutCard() {
  const [number, setNumber] = useState("");
  const [name, setName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [flipped, setFlipped] = useState(false);
  const [stage, setStage] = useState<Stage>("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const ready = digits(number).length === 16 && digits(expiry).length === 4 && digits(cvc).length >= 3 && name.trim().length > 1;
  const shownNumber = (groupNumber(number) + " " + "\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022".slice(groupNumber(number).length + (number ? 1 : 0))).trim();

  function pay(e: React.FormEvent) {
    e.preventDefault();
    if (!ready || stage !== "idle") return;
    setFlipped(false);
    setStage("paying");
    timers.current.push(setTimeout(() => setStage("paid"), 1400));
    timers.current.push(
      setTimeout(() => {
        setStage("idle");
        setNumber("");
        setName("");
        setExpiry("");
        setCvc("");
      }, 4200),
    );
  }

  const field =
    "h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-foreground/40 focus:ring-4 focus:ring-foreground/5 disabled:opacity-60 autofill:shadow-[inset_0_0_0_1000px_var(--background)] autofill:[-webkit-text-fill-color:var(--foreground)]";

  return (
    <section className="relative isolate w-full overflow-hidden bg-background px-4 py-14 text-foreground sm:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 left-1/2 -z-10 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl" />
      <div className="mx-auto grid max-w-4xl items-center gap-10 md:grid-cols-2">
        <div>
          <p className="text-sm text-muted-foreground">Checkout</p>
          <h2 className="mt-2 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            A card that <span className="text-muted-foreground">fills in as you type.</span>
          </h2>
          <p className="mt-4 max-w-sm text-pretty text-muted-foreground">
            The preview follows every digit, flips to the back for the security code, and the button only wakes up when the form is complete.
          </p>

          <div className="mt-10" style={{ perspective: 1100 }}>
            <div
              className="relative h-52 w-[22rem] max-w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] motion-reduce:transition-none"
              style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
              aria-hidden="true"
            >
              <div className="absolute inset-0 overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-700 via-zinc-900 to-black p-5 text-white shadow-2xl shadow-black/30 ring-1 ring-white/10 [backface-visibility:hidden]">
                <div className="absolute -right-10 -top-16 size-56 rounded-full bg-white/10 blur-2xl" />
                <div className="relative flex items-start justify-between">
                  <svg viewBox="0 0 40 30" className="h-8 w-11" fill="none">
                    <rect x="1" y="1" width="38" height="28" rx="6" className="fill-amber-300/90" />
                    <path d="M1 10h38M1 20h38M14 1v28M26 1v28" stroke="rgba(0,0,0,.25)" strokeWidth="1" />
                  </svg>
                  <Brand number={digits(number)} />
                </div>
                <p className="relative mt-9 font-mono text-[19px] tracking-[0.12em] tabular-nums">{shownNumber}</p>
                <div className="relative mt-5 flex items-end justify-between text-xs">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-widest text-white/50">Cardholder</p>
                    <p className="mt-0.5 max-w-[12rem] truncate text-sm font-medium uppercase">{name || "Your name"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase tracking-widest text-white/50">Expires</p>
                    <p className="mt-0.5 font-mono text-sm">{expiry || "MM/YY"}</p>
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 overflow-hidden rounded-2xl bg-gradient-to-br from-zinc-800 via-zinc-900 to-black text-white shadow-2xl shadow-black/30 ring-1 ring-white/10 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <div className="mt-7 h-10 bg-black" />
                <div className="mx-5 mt-5 flex items-center gap-3">
                  <div className="h-9 flex-1 rounded bg-[repeating-linear-gradient(45deg,#e4e4e7,#e4e4e7_6px,#d4d4d8_6px,#d4d4d8_12px)]" />
                  <div className="grid h-9 min-w-14 place-items-center rounded bg-white px-2 font-mono text-sm text-black">{cvc || "\u2022\u2022\u2022"}</div>
                </div>
                <p className="mx-5 mt-5 text-[10px] leading-relaxed text-white/50">Authorised signature. Not valid unless signed. This is a demo card and is never sent anywhere.</p>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={pay} className="rounded-2xl border bg-card p-5 shadow-sm sm:p-6" noValidate>
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">Payment details</h3>
            <button
              type="button"
              onClick={() => {
                setNumber("4242 4242 4242 4242");
                setName("Ada Lovelace");
                setExpiry("12/29");
                setCvc("123");
              }}
              className="rounded text-xs font-medium text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              Use test card
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium">Card number</span>
              <input className={cn(field, "font-mono tabular-nums")} inputMode="numeric" autoComplete="off" placeholder="1234 5678 9012 3456" value={groupNumber(number)} onChange={(e) => setNumber(e.target.value)} onFocus={() => setFlipped(false)} disabled={stage !== "idle"} />
            </label>
            <label className="block text-sm">
              <span className="mb-1.5 block font-medium">Name on card</span>
              <input className={field} autoComplete="off" placeholder="Ada Lovelace" value={name} onChange={(e) => setName(e.target.value)} onFocus={() => setFlipped(false)} disabled={stage !== "idle"} />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium">Expiry</span>
                <input className={cn(field, "font-mono tabular-nums")} inputMode="numeric" autoComplete="off" placeholder="MM/YY" value={expiry} onChange={(e) => setExpiry(groupExpiry(e.target.value))} onFocus={() => setFlipped(false)} disabled={stage !== "idle"} />
              </label>
              <label className="block text-sm">
                <span className="mb-1.5 block font-medium">CVC</span>
                <input className={cn(field, "font-mono tabular-nums")} inputMode="numeric" autoComplete="off" placeholder="123" maxLength={4} value={cvc} onChange={(e) => setCvc(digits(e.target.value).slice(0, 4))} onFocus={() => setFlipped(true)} onBlur={() => setFlipped(false)} disabled={stage !== "idle"} />
              </label>
            </div>
          </div>

          <div className="mt-6 space-y-2 border-t pt-5 text-sm">
            <div className="flex justify-between text-muted-foreground"><span>Team plan, yearly</span><span className="tabular-nums">$228.00</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Tax</span><span className="tabular-nums">$0.00</span></div>
            <div className="flex justify-between font-semibold"><span>Total today</span><span className="tabular-nums">$228.00</span></div>
          </div>

          <button
            type="submit"
            disabled={!ready || stage !== "idle"}
            className={cn(
              "relative mt-5 flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-lg text-sm font-medium outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.99] motion-reduce:transition-none",
              stage === "paid" ? "bg-emerald-500 text-white" : "bg-foreground text-background enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40",
            )}
          >
            {stage === "paying" ? (
              <>
                <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
                  <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
                Processing
              </>
            ) : stage === "paid" ? (
              <>
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} strokeDasharray={1} strokeDashoffset={0} />
                </svg>
                Payment complete
              </>
            ) : (
              "Pay $228.00"
            )}
          </button>
          <p role="status" className="sr-only">{stage === "paying" ? "Processing payment" : stage === "paid" ? "Payment complete" : ""}</p>
          <p className="mt-3 text-center text-xs text-muted-foreground">Demo only. Nothing is charged or stored.</p>
        </form>
      </div>
    </section>
  );
}
