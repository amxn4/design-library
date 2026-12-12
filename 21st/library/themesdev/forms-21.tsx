"use client"

import { useState, type ReactNode } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Apple,
  Check,
  ChevronDown,
  CircleAlert,
  Clock,
  ImagePlus,
  Phone,
  ShoppingBasket,
  Truck,
  UserRound,
  X,
  type LucideIcon, type LucideProps,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"

/** Icons by name: icon props take a name, not a component, so the block also works as an island (Astro `client:*`) and in server components. Add a lucide icon here to use it. */
const ICONS = { apple: Apple, "shopping-basket": ShoppingBasket, truck: Truck, "user-round": UserRound } satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS
function NamedIcon({ name, ...props }: Omit<LucideProps, "name"> & { name?: IconName }) {
  const I = name ? ICONS[name] : undefined
  return I ? <I {...props} /> : null
}

export type ImageRef = { src: string; alt: string; width: number; height: number }
export type LinkRef = { label: string; href: string }
export type Category = { id: string; label: string; note: string; icon: IconName; subjects: string[] }

export type FormVeldmarktProps = {
  kicker: string
  title: string
  body: string
  person: { name: string; role: string; photo: ImageRef; initials: string }
  contact: { phone: string; hours: string; reply: string }
  quick: { title: string; links: LinkRef[] }
  categories: Category[]
  stepTitles: [string, string, string]
  /** Step shown open on first render, 1 to 3. */
  initialStep: 1 | 2 | 3
  action: string
  method: "post" | "get"
  submitLabel: string
  privacy: string
  attachment: { name: string; size: string } | null
  /** Field values keyed by field name (category, subject, order, message, name, email, phone). */
  values: Record<string, string>
  /** Error messages keyed by field name. */
  errors: Record<string, string>
}

export const formVeldmarktDefaults: FormVeldmarktProps = {
  kicker: "Customer care",
  title: "Something wrong with your order?",
  body: "Three short steps. The more you tell us now, the fewer questions we ask later.",
  person: {
    name: "Joris Aksoy",
    role: "Customer care lead, Utrecht",
    photo: { src: "https://www.themes.dev/r/ui/media/form/veldmarkt/marit.webp", alt: "Joris Aksoy in a green apron at the Veldmarkt warehouse.", width: 224, height: 224 },
    initials: "JA",
  },
  contact: { phone: "030 555 0188", hours: "Mon to Sat, 08:00 to 20:00", reply: "Most messages are answered within 4 hours" },
  quick: {
    title: "Quick answers",
    links: [
      { label: "Where is my delivery?", href: "#track" },
      { label: "Move or skip a delivery", href: "#skip" },
      { label: "Refunds and credits", href: "#refunds" },
    ],
  },
  categories: [
    {
      id: "delivery",
      label: "Delivery",
      note: "Late, missing or damaged",
      icon: "truck",
      subjects: ["Order arrived late", "Items missing from my order", "Items arrived damaged", "Wrong order delivered"],
    },
    {
      id: "product",
      label: "Product",
      note: "Quality, freshness, allergens",
      icon: "apple",
      subjects: ["Product was not fresh", "Allergen or label question", "Product recall", "Other product question"],
    },
    {
      id: "box",
      label: "Weekly box",
      note: "Skip, pause or change",
      icon: "shopping-basket",
      subjects: ["Skip or move a delivery", "Change box contents", "Pause my subscription", "Cancel my subscription"],
    },
    {
      id: "account",
      label: "Account",
      note: "Login, payment, invoices",
      icon: "user-round",
      subjects: ["I cannot log in", "Payment failed", "Invoice or receipt", "Delete my account"],
    },
  ],
  stepTitles: ["Your request", "Your message", "Your details"],
  initialStep: 2,
  action: "/support",
  method: "post",
  submitLabel: "Send message",
  privacy:
    "We use your details only to answer this message and to fix the problem. If it concerns a supplier we may pass on what is needed to resolve it.",
  attachment: { name: "crate-photo.jpg", size: "1.1 MB" },
  values: {
    category: "delivery",
    subject: "Items missing from my order",
    order: "VM-20834",
    message: "Two crates of oat milk and the sourdough were not in the bag. The driver left it with the neighbours at 18:40 and I counted everything at once.",
    name: "Sanne Vermeulen",
    email: "sanne.vermeulen@example.nl",
    phone: "",
  },
  errors: { order: "We cannot find VM-20834. Order numbers have six digits, like VM-208341." },
}

const selectClass =
  "h-11 w-full appearance-none rounded-md border border-input bg-transparent px-3 pr-9 text-[15px] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30"

function Msg({ id, children }: { id: string; children?: string }) {
  if (!children) return null
  return (
    <p id={id} className="flex items-start gap-1.5 text-[13px] leading-[1.25] text-destructive">
      <CircleAlert aria-hidden className="mt-px size-3.5 shrink-0" />
      {children}
    </p>
  )
}

function Field({ id, label, required = true, children }: { id: string; label: string; required?: boolean; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-2">
      <Label htmlFor={id} className="text-sm font-medium">
        {label}
        {required ? (
          <span aria-hidden className="text-destructive">
            *
          </span>
        ) : (
          <span className="font-normal text-muted-foreground">(optional)</span>
        )}
      </Label>
      {children}
    </div>
  )
}

export function FormVeldmarkt(props: FormVeldmarktProps | Partial<Record<keyof FormVeldmarktProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as FormVeldmarktProps) : formVeldmarktDefaults)
  const [step, setStep] = useState<number>(c.initialStep)
  const [done, setDone] = useState<number[]>(Array.from({ length: c.initialStep - 1 }, (_, i) => i + 1))
  const [v, setV] = useState<Record<string, string>>(c.values)
  const [errors, setErrors] = useState<Record<string, string>>(c.errors)
  const [consent, setConsent] = useState(false)
  const [file, setFile] = useState(c.attachment)

  const set = (k: string, val: string) => {
    setV((o) => ({ ...o, [k]: val }))
    setErrors((o) => (o[k] ? { ...o, [k]: "" } : o))
  }
  const cat = c.categories.find((x) => x.id === v.category)

  function check(n: number) {
    const e: Record<string, string> = {}
    if (n === 1) {
      if (!v.category) e.category = "Choose what your request is about."
      if (!v.subject || !cat?.subjects.includes(v.subject)) e.subject = "Pick the closest subject."
    }
    if (n === 2) {
      if (!/^VM-\d{6}$/i.test((v.order ?? "").trim())) e.order = "Order numbers have six digits, like VM-208341."
      if ((v.message ?? "").trim().length < 20) e.message = "Add a few more words so we can sort it out in one go."
    }
    if (n === 3) {
      if (!(v.name ?? "").trim()) e.name = "Tell us your name."
      if (!/^\S+@\S+\.\S+$/.test(v.email ?? "")) e.email = "That email address does not look right."
      if (!consent) e.consent = "Please confirm that you have read this."
    }
    setErrors((o) => ({ ...o, ...Object.fromEntries([...Object.keys(o)].map((k) => [k, ""])), ...e }))
    return Object.keys(e).length === 0
  }

  const next = (n: number) => {
    if (!check(n)) return
    setDone((d) => (d.includes(n) ? d : [...d, n]))
    setStep(n + 1)
  }

  const summaries: Record<number, string> = {
    1: [cat?.label, v.subject].filter(Boolean).join(" · "),
    2: [v.order, file ? "1 photo" : ""].filter(Boolean).join(" · "),
    3: v.email ?? "",
  }

  const stepMeta = (n: number) => {
    const isDone = done.includes(n) && step !== n
    const isOpen = step === n
    const reachable = isDone || isOpen
    return { isDone, isOpen, reachable }
  }

  const head = (n: number) => {
    const { isDone, isOpen, reachable } = stepMeta(n)
    return (
      <h3>
        <button
          type="button"
          id={`vm-h${n}`}
          aria-expanded={isOpen}
          aria-controls={`vm-p${n}`}
          disabled={!reachable}
          onClick={() => setStep(n)}
          className="flex w-full items-center gap-4 rounded-xl px-5 py-4 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-default"
        >
          <span
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-full border text-[14px] font-semibold tabular-nums",
              isDone ? "border-primary bg-primary text-primary-foreground" : isOpen ? "border-foreground" : "border-border text-muted-foreground"
            )}
          >
            {isDone ? <Check aria-hidden className="size-4" strokeWidth={3} /> : n}
          </span>
          <span className="min-w-0 flex-1">
            <span className={cn("block text-[17px] leading-[1.25] font-semibold", !reachable && "text-muted-foreground")}>{c.stepTitles[n - 1]}</span>
            {isDone ? <span className="mt-0.5 block truncate text-[14px] text-muted-foreground">{summaries[n]}</span> : null}
          </span>
          {isDone ? <span className="text-[14px] font-medium underline underline-offset-4">Edit</span> : null}
          <ChevronDown aria-hidden className={cn("size-5 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
        </button>
      </h3>
    )
  }

  const panelClass = (n: number) =>
    cn("rounded-2xl border bg-card transition-colors", step === n ? "border-foreground ring-1 ring-foreground" : "border-border", !stepMeta(n).reachable && "bg-muted/40")

  return (
    <section aria-labelledby="veldmarkt-title" className="bg-background py-16 lg:py-24">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-6 lg:grid-cols-[4fr_7fr] lg:gap-20 lg:px-10">
        <div className="min-w-0 lg:sticky lg:top-8 lg:self-start">
          <p className="text-[13px] font-medium tracking-[0.08em] text-muted-foreground uppercase">{c.kicker}</p>
          <h2 id="veldmarkt-title" className="mt-3 text-[36px] leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[44px] lg:leading-[1.04] lg:tracking-[-0.024em]">
            {c.title}
          </h2>
          <p className="mt-4 max-w-[40ch] text-[17px] leading-[1.5] text-muted-foreground">{c.body}</p>

          <div className="mt-8 rounded-2xl bg-muted/60 p-6">
            <div className="flex items-center gap-4">
              <Avatar className="size-14">
                <AvatarImage src={c.person.photo.src} alt={c.person.photo.alt} width={c.person.photo.width} height={c.person.photo.height} />
                <AvatarFallback>{c.person.initials}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-[17px] leading-[1.25] font-semibold">{c.person.name}</p>
                <p className="mt-0.5 text-[14px] text-muted-foreground">{c.person.role}</p>
              </div>
            </div>
            <ul className="mt-5 grid gap-3 text-[15px]">
              <li className="flex items-start gap-3">
                <Phone aria-hidden className="mt-1 size-4 text-muted-foreground" />
                <span>
                  <a href={`tel:${c.contact.phone.replace(/\s/g, "")}`} className="font-medium hover:underline">
                    {c.contact.phone}
                  </a>
                  <span className="block text-[14px] text-muted-foreground">{c.contact.hours}</span>
                </span>
              </li>
              <li className="flex items-center gap-3 text-muted-foreground">
                <Clock aria-hidden className="size-4" />
                {c.contact.reply}
              </li>
            </ul>
          </div>

          <nav aria-label={c.quick.title} className="mt-8">
            <h3 className="text-[14px] font-semibold">{c.quick.title}</h3>
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {c.quick.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="flex min-h-12 items-center justify-between gap-3 text-[15px] hover:underline">
                    {l.label}
                    <ArrowRight aria-hidden className="size-4 text-muted-foreground" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <form
          action={c.action}
          method={c.method}
          noValidate
          onSubmit={(e) => {
            if (!(check(1) && check(2) && check(3))) {
              e.preventDefault()
              for (const n of [1, 2, 3]) if (!check(n)) return setStep(n)
            }
          }}
          className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3"
        >
          <div className="mb-3 flex items-center gap-4">
            <p className="shrink-0 text-[14px] font-medium tabular-nums">
              Step {step} of 3
            </p>
            <div className="min-w-0 flex-1">
              <Progress value={(step / 3) * 100} aria-label="Form progress" />
            </div>
            <p className="shrink-0 text-[14px] text-muted-foreground">
              <span aria-hidden className="text-destructive">*</span> required
            </p>
          </div>

          <div className={panelClass(1)}>
            {head(1)}
            <div id="vm-p1" role="region" aria-labelledby="vm-h1" hidden={step !== 1} className="px-5 pt-1 pb-6">
              <fieldset>
                <legend className="text-sm font-medium">
                  What is it about?
                  <span aria-hidden className="text-destructive">*</span>
                </legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {c.categories.map((k) => (
                    <label
                      key={k.id}
                      className={cn(
                        "flex min-h-[76px] cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-4 transition-colors hover:bg-muted/50",
                        "has-[:checked]:border-primary has-[:checked]:bg-muted/50 has-[:checked]:ring-1 has-[:checked]:ring-primary",
                        "has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50"
                      )}
                    >
                      <input
                        type="radio"
                        name="category"
                        value={k.id}
                        checked={v.category === k.id}
                        onChange={() => {
                          set("category", k.id)
                          set("subject", "")
                        }}
                        className="sr-only"
                      />
                      <NamedIcon name={k.icon} aria-hidden className="mt-0.5 size-5 shrink-0" />
                      <span>
                        <span className="block text-[15px] leading-[1.25] font-semibold">{k.label}</span>
                        <span className="mt-1 block text-[14px] leading-[1.3] text-muted-foreground">{k.note}</span>
                      </span>
                    </label>
                  ))}
                </div>
                <Msg id="vm-category-msg">{errors.category}</Msg>
              </fieldset>
              <div className="mt-5 grid gap-2">
                <Field id="vm-subject" label="Subject">
                  <div className="relative">
                    <select
                      id="vm-subject"
                      name="subject"
                      value={v.subject ?? ""}
                      onChange={(e) => set("subject", e.target.value)}
                      aria-invalid={errors.subject ? true : undefined}
                      aria-describedby={errors.subject ? "vm-subject-msg" : undefined}
                      className={selectClass}
                    >
                      <option value="">{cat ? "Pick the closest subject" : "Choose a topic first"}</option>
                      {cat?.subjects.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                    <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                </Field>
                <Msg id="vm-subject-msg">{errors.subject}</Msg>
              </div>
              <Button type="button" onClick={() => next(1)} className="mt-6 h-11 px-5 text-[15px]">
                Continue
                <ArrowRight aria-hidden data-icon="inline-end" />
              </Button>
            </div>
          </div>

          <div className={panelClass(2)}>
            {head(2)}
            <div id="vm-p2" role="region" aria-labelledby="vm-h2" hidden={step !== 2} className="px-5 pt-1 pb-6">
              <div className="grid gap-5">
                <div className="grid min-w-0 gap-2">
                  <Field id="vm-order" label="Order number">
                    <Input
                      id="vm-order"
                      name="order"
                      value={v.order ?? ""}
                      onChange={(e) => set("order", e.target.value)}
                      autoComplete="off"
                      aria-invalid={errors.order ? true : undefined}
                      aria-describedby={errors.order ? "vm-order-msg" : "vm-order-help"}
                      className="h-11 text-[15px]"
                    />
                  </Field>
                  {errors.order ? (
                    <Msg id="vm-order-msg">{errors.order}</Msg>
                  ) : (
                    <p id="vm-order-help" className="text-[13px] leading-[1.25] text-muted-foreground">
                      You find it in your confirmation email, starting with VM-.
                    </p>
                  )}
                </div>
                <div className="grid min-w-0 gap-2">
                  <Field id="vm-message" label="What happened?">
                    <Textarea
                      id="vm-message"
                      name="message"
                      value={v.message ?? ""}
                      onChange={(e) => set("message", e.target.value)}
                      aria-invalid={errors.message ? true : undefined}
                      aria-describedby={errors.message ? "vm-message-msg" : undefined}
                      className="min-h-32 text-[15px] leading-[1.5]"
                    />
                  </Field>
                  <Msg id="vm-message-msg">{errors.message}</Msg>
                </div>
                <div className="grid min-w-0 gap-2">
                  <span className="text-sm font-medium">
                    Photo <span className="font-normal text-muted-foreground">(optional)</span>
                  </span>
                  <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-input p-4 hover:bg-muted/50 has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
                      <ImagePlus aria-hidden className="size-5" />
                    </span>
                    <span className="text-[14px] leading-[1.35]">
                      <span className="block font-medium">Add a photo of the problem</span>
                      <span className="text-muted-foreground">JPG or PNG, up to 10 MB</span>
                    </span>
                    <input
                      type="file"
                      name="photo"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) setFile({ name: f.name, size: `${(f.size / 1048576).toFixed(1)} MB` })
                      }}
                    />
                  </label>
                  {file ? (
                    <div className="flex items-center gap-3 rounded-lg bg-muted/60 py-2 pr-2 pl-3 text-[14px]">
                      <Check aria-hidden className="size-4 shrink-0" />
                      <span className="min-w-0 flex-1 truncate font-medium">{file.name}</span>
                      <span className="text-muted-foreground tabular-nums">{file.size}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${file.name}`}
                        onClick={() => setFile(null)}
                        className="flex size-8 items-center justify-center rounded-md hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                      >
                        <X aria-hidden className="size-4" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(1)} className="h-11 px-5 text-[15px]">
                  <ArrowLeft aria-hidden data-icon="inline-start" />
                  Back
                </Button>
                <Button type="button" onClick={() => next(2)} className="h-11 px-5 text-[15px]">
                  Continue
                  <ArrowRight aria-hidden data-icon="inline-end" />
                </Button>
              </div>
            </div>
          </div>

          <div className={panelClass(3)}>
            {head(3)}
            <div id="vm-p3" role="region" aria-labelledby="vm-h3" hidden={step !== 3} className="px-5 pt-1 pb-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="grid min-w-0 gap-2">
                  <Field id="vm-name" label="Your name">
                    <Input id="vm-name" name="name" autoComplete="name" value={v.name ?? ""} onChange={(e) => set("name", e.target.value)} aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? "vm-name-msg" : undefined} className="h-11 text-[15px]" />
                  </Field>
                  <Msg id="vm-name-msg">{errors.name}</Msg>
                </div>
                <div className="grid min-w-0 gap-2">
                  <Field id="vm-email" label="Email">
                    <Input id="vm-email" name="email" type="email" autoComplete="email" value={v.email ?? ""} onChange={(e) => set("email", e.target.value)} aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? "vm-email-msg" : undefined} className="h-11 text-[15px]" />
                  </Field>
                  <Msg id="vm-email-msg">{errors.email}</Msg>
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Field id="vm-phone" label="Phone" required={false}>
                    <Input id="vm-phone" name="phone" type="tel" autoComplete="tel" value={v.phone ?? ""} onChange={(e) => set("phone", e.target.value)} aria-describedby="vm-phone-help" className="h-11 text-[15px]" />
                  </Field>
                  <p id="vm-phone-help" className="text-[13px] leading-[1.25] text-muted-foreground">
                    Only if you would rather be called back.
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-start gap-3">
                <Checkbox id="vm-consent" name="consent" checked={consent} onCheckedChange={(x) => { setConsent(x === true); if (x) setErrors((o) => ({ ...o, consent: "" })) }} aria-invalid={errors.consent ? true : undefined} className="mt-0.5 size-5" />
                <div className="grid gap-1.5">
                  <Label htmlFor="vm-consent" className="text-[14px] leading-[1.45] font-normal text-muted-foreground">
                    {c.privacy}
                  </Label>
                  <Msg id="vm-consent-msg">{errors.consent}</Msg>
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(2)} className="h-11 px-5 text-[15px]">
                  <ArrowLeft aria-hidden data-icon="inline-start" />
                  Back
                </Button>
                <Button type="submit" className="h-11 px-5 text-[15px]">
                  {c.submitLabel}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  )
}
