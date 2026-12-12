"use client"

import { useRef, useState } from "react"
import type { ClipboardEvent, FormEvent, KeyboardEvent } from "react"
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Home, KeyRound, Lock, MessageSquareText, Phone, type LucideProps } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/** Icons by name: icon props take a name, not a component, so the block also works as an island (Astro `client:*`) and in server components. Add a lucide icon here to use it. */
const ICONS = { home: Home } satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS
function NamedIcon({ name, ...props }: Omit<LucideProps, "name"> & { name?: IconName }) {
  const I = name ? ICONS[name] : undefined
  return I ? <I {...props} /> : null
}

export type LinkRef = { label: string; href: string }
export type HazelmereMethod = "password" | "code"

export type AuthHazelmereProps = {
  brand: string
  mark: IconName
  topLinks: LinkRef[]
  /** Heading of the first step (the page's one h1 on every step). */
  emailTitle: string
  emailIntro: string
  /** Heading of the second step; {name} is replaced by `name`. */
  methodTitle: string
  name: string
  newCustomer: { text: string; link: LinkRef }
  action: string
  methods: { value: HazelmereMethod; label: string; line: string }[]
  forgot: LinkRef
  inside: { title: string; items: string[] }
  /** Where the visitor starts: a theme passes the step it reached after a server round trip. */
  start: { step: "email" | "method"; method: HazelmereMethod; email: string; code: string }
  codeNote: { sentTo: string; valid: string; resend: string; resendIn: string }
  trust: { line: string; phone: string; hours: string }
}

export const authHazelmereDefaults: AuthHazelmereProps = {
  brand: "Hazelmere",
  mark: "home",
  topLinks: [
    { label: "Rates", href: "/rates" },
    { label: "Mortgage calculator", href: "/calculator" },
    { label: "Contact", href: "/contact" },
  ],
  emailTitle: "Sign in to My Hazelmere",
  emailIntro: "Start with the email address on your mortgage. Then pick how you want to prove it is you.",
  methodTitle: "Welcome back, {name}",
  name: "Sanne",
  newCustomer: { text: "Not a customer yet?", link: { label: "Check what you can borrow", href: "/calculator" } },
  action: "/auth/sign-in",
  methods: [
    { value: "password", label: "Password", line: "The one you set when you opened your account" },
    { value: "code", label: "One-time code", line: "Six digits by text, valid for ten minutes" },
  ],
  forgot: { label: "Forgot your password?", href: "/auth/reset" },
  inside: { title: "Inside My Hazelmere", items: ["Your balance, rate and fixed-rate end date", "Extra repayments of up to 10% a year, free of charge", "Annual statements and tax overviews, ready to download"] },
  start: { step: "method", method: "code", email: "sanne.mulder@postbox.example", code: "482" },
  codeNote: { sentTo: "We texted a code to the number ending 0417.", valid: "It stays valid for ten minutes.", resend: "Send a new code", resendIn: "You can ask for another in 0:42." },
  trust: {
    line: "Hazelmere Mortgages B.V. is a licensed mortgage lender (register no. 74 120 335).",
    phone: "030 555 0142",
    hours: "Weekdays 8:00 to 20:00",
  },
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/


export function AuthHazelmere(props: AuthHazelmereProps | Partial<Record<keyof AuthHazelmereProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as AuthHazelmereProps) : authHazelmereDefaults)
  const [step, setStep] = useState(c.start.step)
  const [method, setMethod] = useState<HazelmereMethod>(c.start.method)
  const [email, setEmail] = useState(c.start.email)
  const [password, setPassword] = useState("")
  const [show, setShow] = useState(false)
  const [digits, setDigits] = useState<string[]>(() => Array.from({ length: 6 }, (_, i) => c.start.code[i] ?? ""))
  const [errors, setErrors] = useState<{ email?: string; password?: string; code?: string }>({})
  const [announce, setAnnounce] = useState("")
  const boxes = useRef<(HTMLInputElement | null)[]>([])
  const emailRef = useRef<HTMLInputElement>(null)
  const passRef = useRef<HTMLInputElement>(null)

  const code = digits.join("")
  const title = step === "email" ? c.emailTitle : c.methodTitle.replace("{name}", c.name)

  function setDigit(i: number, v: string) {
    const d = v.replace(/\D/g, "")
    setErrors((e) => ({ ...e, code: undefined }))
    if (!d) return setDigits((p) => p.map((x, k) => (k === i ? "" : x)))
    setDigits((p) => {
      const n = [...p]
      d.slice(0, 6 - i).split("").forEach((ch, k) => (n[i + k] = ch))
      return n
    })
    boxes.current[Math.min(5, i + d.length)]?.focus()
  }
  function onKey(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) boxes.current[i - 1]?.focus()
    if (e.key === "ArrowLeft" && i > 0) boxes.current[i - 1]?.focus()
    if (e.key === "ArrowRight" && i < 5) boxes.current[i + 1]?.focus()
  }
  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    const t = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    if (!t) return
    e.preventDefault()
    setDigits(Array.from({ length: 6 }, (_, i) => t[i] ?? ""))
    setErrors((x) => ({ ...x, code: undefined }))
    boxes.current[Math.min(5, t.length)]?.focus()
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    if (step === "email") {
      e.preventDefault()
      if (!EMAIL_RE.test(email.trim())) {
        setErrors({ email: "Enter the email address on your mortgage, like name@example.com." })
        emailRef.current?.focus()
        return
      }
      setErrors({})
      setStep("method")
      setAnnounce("Step 2 of 2: choose how to sign in")
      return
    }
    if (method === "password" && password.length < 8) {
      e.preventDefault()
      setErrors({ password: password ? "Your password has at least 8 characters." : "Enter your password." })
      passRef.current?.focus()
    } else if (method === "code" && code.length < 6) {
      e.preventDefault()
      setErrors({ code: "Enter all six digits of the code." })
      boxes.current[code.length]?.focus()
    }
  }

  const MethodIcon: Record<HazelmereMethod, LucideIcon> = { password: KeyRound, code: MessageSquareText }

  return (
    <section aria-labelledby="hazelmere-auth-title" className="flex min-h-[920px] flex-col bg-muted/40 text-foreground">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-6 lg:px-10">
          <p className="flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.01em]">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <NamedIcon name={c.mark} className="size-[18px]" aria-hidden />
            </span>
            {c.brand}
          </p>
          <nav aria-label="Lender" className="hidden items-center gap-7 text-[15px] text-muted-foreground sm:flex">
            {c.topLinks.map((l) => (
              <a key={l.href} href={l.href} className="hover:text-foreground">
                {l.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-[500px] rounded-2xl border border-border bg-background p-7 shadow-sm sm:p-10">
          <div className="flex items-center gap-3" aria-hidden="true">
            <span className="text-[13px] font-medium text-muted-foreground">Step {step === "email" ? 1 : 2} of 2</span>
            <span className="flex flex-1 gap-1.5">
              <span className="h-1 flex-1 rounded-full bg-foreground/80" />
              <span className={cn("h-1 flex-1 rounded-full", step === "method" ? "bg-foreground/80" : "bg-muted")} />
            </span>
          </div>
          <p className="sr-only" role="status" aria-live="polite">
            {announce}
          </p>

          <h1 id="hazelmere-auth-title" className="mt-6 text-[34px] leading-[1.08] font-semibold tracking-[-0.018em]">
            {title}
          </h1>

          <form action={c.action} method="post" noValidate onSubmit={submit} className="mt-6 grid grid-cols-1 gap-6">
            <input type="hidden" name="method" value={step === "email" ? "" : method} />

            {step === "email" ? (
              <>
                <p className="-mt-2 text-[16px] leading-[1.5] text-muted-foreground">{c.emailIntro}</p>
                <div className="grid gap-2">
                  <Label htmlFor="hazelmere-email" className="text-[14px]">
                    Email address
                  </Label>
                  <Input
                    ref={emailRef}
                    id="hazelmere-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? "hazelmere-email-err" : undefined}
                    className="h-11 text-[15px] md:text-[15px]"
                  />
                  {errors.email && (
                    <p id="hazelmere-email-err" className="text-[14px] text-destructive">
                      {errors.email}
                    </p>
                  )}
                </div>
                <div className="rounded-xl bg-muted/60 p-4">
                  <p className="text-[14px] font-medium">{c.inside.title}</p>
                  <ul className="mt-3 grid gap-2.5">
                    {c.inside.items.map((t) => (
                      <li key={t} className="flex items-start gap-2.5 text-[14px] leading-[1.4] text-muted-foreground">
                        <Check className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <Button type="submit" className="h-11 w-full text-[15px]">
                  Continue
                  <ArrowRight aria-hidden />
                </Button>
              </>
            ) : (
              <>
                <input type="hidden" name="email" value={email} />
                <div className="-mt-2 flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-background text-[14px] font-semibold ring-1 ring-border">
                      {c.name.slice(0, 1)}
                    </span>
                    <span className="truncate text-[15px]">{email}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("email")
                      setErrors({})
                      setAnnounce("Step 1 of 2: your email address")
                    }}
                    className="flex shrink-0 items-center gap-1 rounded-sm text-[14px] font-medium underline underline-offset-4 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <ArrowLeft className="size-3.5" aria-hidden />
                    Change
                  </button>
                </div>

                <fieldset className="grid min-w-0 gap-3">
                  <legend className="mb-3 text-[14px] font-medium">How do you want to sign in?</legend>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {c.methods.map((m) => {
                      const Icon = MethodIcon[m.value]
                      return (
                        <label
                          key={m.value}
                          className="flex cursor-pointer flex-col gap-2 rounded-xl border border-input p-4 has-[:checked]:border-primary has-[:checked]:bg-muted/50 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50"
                        >
                          <input
                            type="radio"
                            name="method-choice"
                            value={m.value}
                            checked={method === m.value}
                            onChange={() => {
                              setMethod(m.value)
                              setErrors({})
                            }}
                            className="sr-only"
                          />
                          <span className="flex items-center gap-2 text-[15px] font-medium">
                            <Icon className="size-[18px]" aria-hidden />
                            {m.label}
                          </span>
                          <span className="text-[14px] leading-[1.4] text-muted-foreground">{m.line}</span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>

                <div className="min-h-[150px]">
                  {method === "password" ? (
                    <div className="grid gap-4">
                      <div className="grid gap-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="hazelmere-password" className="text-[14px]">
                            Password
                          </Label>
                          <a href={c.forgot.href} className="text-[14px] font-medium underline underline-offset-4">
                            {c.forgot.label}
                          </a>
                        </div>
                        <div className="relative">
                          <Input
                            ref={passRef}
                            id="hazelmere-password"
                            name="password"
                            type={show ? "text" : "password"}
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value)
                              setErrors({})
                            }}
                            aria-invalid={errors.password ? true : undefined}
                            aria-describedby={errors.password ? "hazelmere-pass-err" : undefined}
                            className="h-11 pr-12 text-[15px] md:text-[15px]"
                          />
                          <button
                            type="button"
                            onClick={() => setShow((s) => !s)}
                            aria-label={show ? "Hide password" : "Show password"}
                            aria-pressed={show}
                            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-md text-muted-foreground hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                          >
                            {show ? <EyeOff className="size-[18px]" aria-hidden /> : <Eye className="size-[18px]" aria-hidden />}
                          </button>
                        </div>
                        {errors.password && (
                          <p id="hazelmere-pass-err" className="text-[14px] text-destructive">
                            {errors.password}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <Checkbox id="hazelmere-remember" name="remember" />
                        <Label htmlFor="hazelmere-remember" className="text-[14px] font-normal">
                          Keep me signed in on this device for 30 days
                        </Label>
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <Label htmlFor="hazelmere-code-0" className="text-[14px]">
                          Six-digit code
                        </Label>
                        <button type="button" className="rounded-sm text-[14px] font-medium underline underline-offset-4 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none">
                          {c.codeNote.resend}
                        </button>
                      </div>
                      <input type="hidden" name="code" value={code} />
                      <div className="flex gap-2 sm:gap-2.5" role="group" aria-label="Six-digit code" aria-describedby="hazelmere-code-note">
                        {digits.map((d, i) => (
                          <Input
                            key={i}
                            ref={(el) => {
                              boxes.current[i] = el
                            }}
                            id={`hazelmere-code-${i}`}
                            aria-label={`Digit ${i + 1}`}
                            inputMode="numeric"
                            autoComplete={i === 0 ? "one-time-code" : "off"}
                            maxLength={6}
                            value={d}
                            onChange={(e) => setDigit(i, e.target.value)}
                            onKeyDown={(e) => onKey(i, e)}
                            onPaste={onPaste}
                            aria-invalid={errors.code ? true : undefined}
                            className="h-14 min-w-0 flex-1 px-0 text-center text-[22px] font-semibold tabular-nums md:text-[22px]"
                          />
                        ))}
                      </div>
                      {errors.code && (
                        <p className="text-[14px] text-destructive" role="alert">
                          {errors.code}
                        </p>
                      )}
                      <p id="hazelmere-code-note" className="text-[14px] leading-[1.5] text-muted-foreground">
                        {c.codeNote.sentTo} {c.codeNote.valid} {c.codeNote.resendIn}
                      </p>
                    </div>
                  )}
                </div>

                <Button type="submit" className="h-11 w-full text-[15px]">
                  {method === "password" ? "Sign in" : "Verify code and sign in"}
                </Button>
              </>
            )}
          </form>

          <p className="mt-7 border-t border-border pt-6 text-center text-[15px] text-muted-foreground">
            {c.newCustomer.text}{" "}
            <a href={c.newCustomer.link.href} className="font-medium text-foreground underline underline-offset-4">
              {c.newCustomer.link.label}
            </a>
          </p>
        </div>

        <div className="mt-8 flex max-w-[560px] flex-col items-center gap-2 text-center text-[13px] leading-[1.5] text-muted-foreground">
          <p className="flex items-center gap-2">
            <Lock className="size-3.5 shrink-0" aria-hidden />
            {c.trust.line}
          </p>
          <p className="flex items-center gap-2">
            <Phone className="size-3.5 shrink-0" aria-hidden />
            Helpline {c.trust.phone} · {c.trust.hours}
          </p>
        </div>
      </div>
    </section>
  )
}
