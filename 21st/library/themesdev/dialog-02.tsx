import { Check, Info, MapPin, Pencil, Zap } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

/** A photo with `fit: "contain"` shows all of it: no crop, at its own aspect where the slot allows, else on a muted ground. */
function photoFit(img?: { fit?: "cover" | "contain"; width?: number; height?: number } | null) {
  return img?.fit === "contain" ? { objectFit: "contain" as const, aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, backgroundColor: "var(--muted)" } : undefined
}

export type ImageRef = { src: string; alt: string; width: number; height: number; /** "contain": the whole image, no crop (screenshots) */ fit?: "cover" | "contain" }
export type LinkRef = { label: string; href: string }

export type DialogAmpelProps = {
  /** The page behind the dialog: the sign-up flow, step 2 of 4, over a photo. */
  page: { brand: string; steps: string[]; activeStep: number; title: string; body: string; points: string[]; photo: ImageRef }
  title: string
  address: { lines: string[]; note: string }
  edit: LinkRef
  meter: { label: string; value: string }[]
  consent: string
  consentHint: string
  primary: { label: string; action: string }
  info: LinkRef
  closeLabel: string
}

export const dialogAmpelDefaults: DialogAmpelProps = {
  page: {
    brand: "Ampel",
    steps: ["Address", "Your home", "Contract", "Payment"],
    activeStep: 0,
    title: "Green electricity from Groningen",
    body: "Wind and solar from farms in the north, a fixed rate for twelve months and a monthly bill you can read.",
    points: ["Fixed rate until 1 December 2027", "Cancel monthly after the first year", "Average household pays €118 a month"],
    photo: { src: "https://www.themes.dev/r/ui/media/dialog/ampel/house.webp", alt: "A brick terraced house with a blue front door and a bicycle in the front garden.", width: 2048, height: 1152 },
  },
  title: "Is this your address?",
  address: { lines: ["Hoendiepskade 18", "9718 BA Groningen"], note: "Terraced house, built 1996" },
  edit: { label: "Change address", href: "/signup/address" },
  meter: [
    { label: "Smart meter", value: "Found" },
    { label: "Supplier today", value: "Noordwind" },
  ],
  consent: "I'm moving in on 1 December",
  consentHint: "We'll ask your current supplier to end the contract on that date.",
  primary: { label: "Yes, this is the one", action: "/signup/address/confirm" },
  info: { label: "Why do you need my address?", href: "/help/address" },
  closeLabel: "Close",
}

export function DialogAmpel(props: DialogAmpelProps | Partial<Record<keyof DialogAmpelProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as DialogAmpelProps) : dialogAmpelDefaults)
  const p = c.page

  return (
    <section
      aria-labelledby="ampel-dialog-title"
      className="relative isolate flex min-h-[760px] flex-col justify-end overflow-hidden bg-background lg:block lg:h-[920px]"
    >
      <div aria-hidden="true" inert className="absolute inset-0 text-foreground">
        <img src={p.photo.src} style={photoFit(p.photo)} alt="" width={p.photo.width} height={p.photo.height} className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/30 to-black/5" />
        <div className="relative flex h-16 items-center justify-between px-5 text-white lg:px-10">
          <span className="flex items-center gap-2 text-[22px] leading-[1.15] font-semibold tracking-[-0.01em]"><Zap className="size-5" />{p.brand}</span>
          <ol className="hidden items-center gap-6 text-[14px] md:flex">
            {p.steps.map((s, i) => (
              <li key={s} className={i === p.activeStep ? "font-semibold" : "text-white/75"}>{i + 1}. {s}</li>
            ))}
          </ol>
        </div>
        <div className="relative hidden max-w-[440px] px-10 pt-24 text-white lg:block">
          <div className="text-[48px] leading-[1.04] font-semibold tracking-[-0.024em]">{p.title}</div>
          <p className="mt-5 max-w-[36ch] text-[17px] leading-[1.5]">{p.body}</p>
          <ul className="mt-8 grid gap-3 text-[16px]">
            {p.points.map((t) => (
              <li key={t} className="flex items-center gap-2.5"><Check className="size-4" />{t}</li>
            ))}
          </ul>
        </div>
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-black/50" />

      <dialog
        open
        aria-modal="true"
        aria-labelledby="ampel-dialog-title"
        className="relative z-10 mx-0 mt-24 w-full max-w-none overflow-hidden rounded-t-2xl border-0 bg-background p-0 text-foreground shadow-2xl ring-1 ring-border lg:absolute lg:inset-0 lg:m-auto lg:h-fit lg:w-[540px] lg:rounded-2xl"
      >
        <form method="post" action={c.primary.action} className="px-6 pt-7 pb-6 sm:px-11 sm:pt-10 sm:pb-9">
          <div className="grid size-11 place-items-center rounded-full bg-muted"><MapPin className="size-5" aria-hidden /></div>
          <h2 id="ampel-dialog-title" className="mt-5 text-[32px] leading-[1.08] font-semibold tracking-[-0.018em]">{c.title}</h2>

          <div className="mt-5 rounded-xl border border-border p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="leading-[1.3]">
                {c.address.lines.map((l, i) => (
                  <div key={l} className={i === 0 ? "text-[18px] font-semibold" : "text-[18px]"}>{l}</div>
                ))}
                <div className="mt-1.5 text-[13px] text-muted-foreground">{c.address.note}</div>
              </div>
              <a href={c.edit.href} className="flex shrink-0 items-center gap-1.5 text-[14px] font-medium underline underline-offset-4">
                <Pencil className="size-3.5" aria-hidden />{c.edit.label}
              </a>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
              {c.meter.map((m) => (
                <div key={m.label}>
                  <dt className="text-[13px] text-muted-foreground">{m.label}</dt>
                  <dd className="mt-0.5 text-[15px] font-medium">{m.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-5 flex items-start gap-3">
            <Checkbox id="ampel-moving" name="moving" defaultChecked className="mt-0.5" />
            <div className="leading-[1.3]">
              <Label htmlFor="ampel-moving" className="text-[15px] font-medium">{c.consent}</Label>
              <p className="mt-1 text-[13px] text-muted-foreground">{c.consentHint}</p>
            </div>
          </div>

          <Button type="submit" className="mt-6 h-12 w-full rounded-full text-[15px]">{c.primary.label}</Button>
          <a href={c.info.href} className="mt-4 flex items-center justify-center gap-1.5 text-[14px] text-muted-foreground underline underline-offset-4">
            <Info className="size-4" aria-hidden />{c.info.label}
          </a>
        </form>
        <form method="dialog" className="sr-only">
          <Button type="submit">{c.closeLabel}</Button>
        </form>
      </dialog>
    </section>
  )
}
