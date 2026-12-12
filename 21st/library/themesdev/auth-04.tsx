import { Check, KeyRound, Mic, X, type LucideProps, Hammer } from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

/** Icons by name: icon props take a name, not a component, so the block also works as an island (Astro `client:*`) and in server components. Add a lucide icon here to use it. */
const ICONS = { hammer: Hammer, mic: Mic } satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS
function NamedIcon({ name, ...props }: Omit<LucideProps, "name"> & { name?: IconName }) {
  const I = name ? ICONS[name] : undefined
  return I ? <I {...props} /> : null
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }

export type AuthLowbandProps = {
  brand: string
  /** The wordmark's icon (a lucide icon). */
  mark: IconName
  title: string
  intro: string
  intro2: LinkRef
  background: ImageRef
  email: { label: string; value: string }
  password: { label: string; value: string; rulesTitle: string }
  /** `met` is the live state of each rule for the password typed above. */
  rules: { text: string; met: boolean }[]
  strength: { filled: number; of: number; label: string }
  terms: { before: string; terms: LinkRef; and: string; privacy: LinkRef }
  submit: string
  sso: LinkRef
  action: string
  proof: string
}

export const authLowbandDefaults: AuthLowbandProps = {
  brand: "Lowband",
  mark: "mic",
  title: "Start your free trial",
  intro: "Fourteen days of hosting, no card needed. Already have an account?",
  intro2: { label: "Sign in", href: "/auth/sign-in" },
  background: { src: "https://www.themes.dev/r/ui/media/auth/lowband/studio.webp", alt: "A podcast recording corner with a microphone, headphones and acoustic panels", width: 2048, height: 1152 },
  email: { label: "Email", value: "tessa@studiovolk.fm" },
  password: { label: "Password", value: "tapedeck-2026", rulesTitle: "Your password must have" },
  rules: [
    { text: "12 to 128 characters", met: true },
    { text: "A lowercase letter (a–z)", met: true },
    { text: "An uppercase letter (A–Z)", met: false },
    { text: "A number (0–9)", met: true },
    { text: "A symbol such as - or !", met: true },
  ],
  strength: { filled: 3, of: 4, label: "Almost strong" },
  terms: { before: "I accept the", terms: { label: "Terms of service", href: "/terms" }, and: "and", privacy: { label: "Privacy policy", href: "/privacy" } },
  submit: "Create account",
  sso: { label: "Sign up with single sign-on", href: "/auth/sso" },
  action: "/auth/sign-up",
  proof: "Hosting 14,200 shows from Bristol",
}

export function AuthLowband(props: AuthLowbandProps | Partial<Record<keyof AuthLowbandProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as AuthLowbandProps) : authLowbandDefaults)
  const unmet = c.rules.filter((r) => !r.met).length

  return (
    <section
      aria-labelledby="lowband-auth-title"
      className="relative flex min-h-[940px] items-center justify-center overflow-hidden bg-muted px-4 py-14 text-foreground sm:px-6"
    >
      <img
        src={c.background.src}
        style={photoFit(c.background)}
        alt={c.background.alt}
        width={c.background.width}
        height={c.background.height}
        className="absolute inset-0 size-full object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-black/10" />

      <div className="relative w-full max-w-[480px] rounded-3xl bg-background p-7 shadow-2xl ring-1 ring-foreground/10 sm:p-10">
        <p className="flex items-center justify-center gap-2.5 text-[18px] font-semibold tracking-[-0.01em]">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <NamedIcon name={c.mark} className="size-[18px]" aria-hidden />
          </span>
          {c.brand}
        </p>
        <h1 id="lowband-auth-title" className="mt-6 text-center text-[40px] leading-[1.04] font-semibold tracking-[-0.024em]">
          {c.title}
        </h1>
        <p className="mt-3 text-center text-[16px] leading-[1.5] text-muted-foreground">
          {c.intro}{" "}
          <a href={c.intro2.href} className="font-medium text-foreground underline underline-offset-4">
            {c.intro2.label}
          </a>
        </p>

        <form action={c.action} method="post" className="mt-8 grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="lowband-email" className="text-[14px]">
              {c.email.label}
            </Label>
            <Input
              id="lowband-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              defaultValue={c.email.value}
              className="h-11 text-[15px] md:text-[15px]"
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="lowband-password" className="text-[14px]">
              {c.password.label}
            </Label>
            <Input
              id="lowband-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={12}
              maxLength={128}
              defaultValue={c.password.value}
              aria-describedby="lowband-rules"
              className="h-11 text-[15px] md:text-[15px]"
            />
            <div className="mt-1 flex items-center gap-3">
              <div className="flex flex-1 gap-1.5" aria-hidden="true">
                {Array.from({ length: c.strength.of }).map((_, i) => (
                  <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < c.strength.filled ? "bg-foreground" : "bg-muted")} />
                ))}
              </div>
              <span className="text-[13px] text-muted-foreground">{c.strength.label}</span>
            </div>
          </div>

          <div id="lowband-rules" className="rounded-xl bg-muted/70 p-4">
            <p className="text-[14px] font-medium">
              {c.password.rulesTitle}
              <span className="sr-only">: {unmet} of {c.rules.length} rules not met yet</span>
            </p>
            <ul className="mt-3 grid gap-2">
              {c.rules.map((r) => (
                <li key={r.text} className={cn("flex items-center gap-2.5 text-[14px]", r.met ? "text-foreground" : "font-medium text-foreground")}>
                  <span
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-full",
                      r.met ? "bg-primary text-primary-foreground" : "border border-foreground/40 text-foreground"
                    )}
                  >
                    {r.met ? <Check className="size-3" strokeWidth={3} aria-hidden /> : <X className="size-3" strokeWidth={3} aria-hidden />}
                  </span>
                  <span className={cn(r.met && "text-foreground/60")}>{r.text}</span>
                  <span className="sr-only">{r.met ? "met" : "not met"}</span>
                </li>
              ))}
            </ul>
          </div>

          <label className="flex items-start gap-3 text-[14px] leading-[1.4]">
            <Checkbox name="terms" defaultChecked required className="mt-0.5" />
            <span>
              {c.terms.before}{" "}
              <a href={c.terms.terms.href} className="font-medium underline underline-offset-4">
                {c.terms.terms.label}
              </a>{" "}
              {c.terms.and}{" "}
              <a href={c.terms.privacy.href} className="font-medium underline underline-offset-4">
                {c.terms.privacy.label}
              </a>
              .
            </span>
          </label>

          <div className="grid gap-3">
            <Button type="submit" className="h-11 w-full text-[15px]">
              {c.submit}
            </Button>
            <a href={c.sso.href} className={cn(buttonVariants({ variant: "outline" }), "h-11 w-full text-[15px]")}>
              <KeyRound className="size-[18px]" aria-hidden />
              {c.sso.label}
            </a>
          </div>
        </form>

        <p className="mt-6 border-t border-border pt-5 text-center text-[13px] text-muted-foreground">{c.proof}</p>
      </div>
    </section>
  )
}
