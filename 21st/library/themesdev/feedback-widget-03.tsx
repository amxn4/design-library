"use client"
// Page rating: five faces from "Very bad" to "Very good" as one radio group, each face with its word under it, so the
// scale reads without guessing what a face means. Picking one opens an optional comment and a send button; sending goes
// through `onSubmit` ("Sending…" until it resolves) and the card turns into a thank-you line with the face that was picked.
import { useId, useState, type FormEvent } from "react"
import { Angry, CircleCheck, Frown, Laugh, Loader2, Meh, Smile, type LucideIcon, type LucideProps } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { InputGroup, InputGroupTextarea } from "@/components/ui/input-group"

/** Icons by name: icon props take a lucide name, not a component, so the card also works as an island. Add a lucide icon here to use it. */
const ICONS = {
  angry: Angry,
  frown: Frown,
  meh: Meh,
  smile: Smile,
  laugh: Laugh,
} satisfies Record<string, LucideIcon>
export type IconName = keyof typeof ICONS
function NamedIcon({ name, ...props }: Omit<LucideProps, "name"> & { name?: IconName }) {
  const I = name ? ICONS[name] : undefined
  return I ? <I {...props} /> : null
}

export type FeedbackPageRatingOption = {
  /** The value sent, 1 (worst) to 5 (best). */
  value: number
  /** The word under the face ("Very bad" … "Very good"). */
  label: string
  /** Lucide icon name for the face. */
  icon: IconName
}

export type FeedbackPageRatingValue = { rating: number; comment: string; page: string }

export type FeedbackPageRatingProps = {
  /** The question, read out as the group's name. */
  title: string
  /** One line under the question. Null or left out: no line. */
  text?: string | null
  /** The five faces, worst first. */
  options: FeedbackPageRatingOption[]
  /** The face picked when the card first draws (e.g. from a saved answer). Null: none. */
  value: number | null
  commentLabel: string
  optionalLabel: string
  placeholder: string
  maxLength: number
  sendLabel: string
  sendingLabel: string
  /** The thank-you line after sending. */
  thanks: string
  /** "{label}" becomes the word of the picked face. */
  thanksDetail: string
  /** Sent along with the answer, e.g. the page's path. */
  page: string
  /** "sent" draws the thank-you state (e.g. after a reload). */
  status: "idle" | "sent"
  /** Called with the answer; return a promise to keep "Sending…" until it is stored. */
  onSubmit?: (value: FeedbackPageRatingValue) => void | Promise<void>
  className?: string
}

export const feedbackPageRatingDefaults: FeedbackPageRatingProps = {
  title: "How would you rate this page?",
  text: "Your answer helps us decide which help pages to rewrite first.",
  options: [
    { value: 1, label: "Very bad", icon: "angry" },
    { value: 2, label: "Bad", icon: "frown" },
    { value: 3, label: "Okay", icon: "meh" },
    { value: 4, label: "Good", icon: "smile" },
    { value: 5, label: "Very good", icon: "laugh" },
  ],
  value: null,
  commentLabel: "Anything you'd like to add?",
  optionalLabel: "Optional",
  placeholder: "What you were looking for, what was unclear …",
  maxLength: 500,
  sendLabel: "Send rating",
  sendingLabel: "Sending…",
  thanks: "Thanks for rating this page.",
  thanksDetail: "You rated it “{label}”. We read every comment.",
  page: "/help/meter-readings",
  status: "idle",
  onSubmit: () => new Promise((done) => setTimeout(done, 1200)),
}

/** Rate a page on five labelled faces, add an optional comment and send it. */
export function FeedbackPageRating(props: Partial<FeedbackPageRatingProps>) {
  const c = { ...feedbackPageRatingDefaults, ...props }
  const uid = useId()
  const [rating, setRating] = useState<number | null>(c.value)
  const [comment, setComment] = useState("")
  const [status, setStatus] = useState<"idle" | "sending" | "sent">(c.status)
  const picked = c.options.find((o) => o.value === rating)
  const sending = status === "sending"

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (rating == null || sending) return
    setStatus("sending")
    try {
      await c.onSubmit?.({ rating, comment: comment.trim(), page: c.page })
      setStatus("sent")
    } catch {
      setStatus("idle")
    }
  }

  if (status === "sent") {
    return (
      <section role="status" className={cn("flex items-start gap-3 rounded-xl border border-border bg-card p-5 text-sm text-card-foreground", c.className)}>
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-success/10 text-success">
          {picked ? <NamedIcon name={picked.icon} className="size-5" /> : <CircleCheck className="size-5" />}
        </span>
        <span className="flex flex-col gap-1">
          <span className="font-medium">{c.thanks}</span>
          {picked ? <span className="leading-5 text-muted-foreground">{c.thanksDetail.replace("{label}", picked.label)}</span> : null}
        </span>
      </section>
    )
  }

  return (
    <form onSubmit={submit} aria-labelledby={`${uid}-q`} className={cn("flex flex-col gap-5 rounded-xl border border-border bg-card p-5 text-sm text-card-foreground", c.className)}>
      <fieldset className="min-w-0" aria-describedby={c.text ? `${uid}-t` : undefined}>
        <legend id={`${uid}-q`} className="text-base leading-6 font-semibold text-balance">
          {c.title}
        </legend>
        {c.text ? (
          <p id={`${uid}-t`} className="mt-1 leading-5 text-muted-foreground">
            {c.text}
          </p>
        ) : null}
        <div className="mt-4 grid grid-cols-5 gap-2">
          {c.options.map((o) => (
            <label
              key={o.value}
              className={cn(
                "flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-lg border border-border px-1 pt-3 pb-2.5 text-center transition-colors select-none hover:bg-muted/40 motion-reduce:transition-none",
                "has-checked:border-foreground has-checked:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              )}
            >
              <input
                type="radio"
                name={`${uid}-rating`}
                value={o.value}
                data-rating={o.value}
                checked={rating === o.value}
                onChange={() => setRating(o.value)}
                disabled={sending}
                className="sr-only"
              />
              <NamedIcon name={o.icon} aria-hidden="true" className="size-7" strokeWidth={1.5} />
              <span className="text-xs leading-4 font-medium text-balance">{o.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {rating != null ? (
        <div className="flex flex-col gap-4 border-t border-border pt-5">
          <Field className="gap-2">
            <FieldLabel htmlFor={`${uid}-c`} className="flex w-full items-baseline justify-between gap-3">
              {c.commentLabel}
              <span className="text-xs font-normal text-muted-foreground">{c.optionalLabel}</span>
            </FieldLabel>
            <InputGroup className="border-muted-foreground/80 has-[[data-slot=input-group-control]:focus-visible]:border-foreground">
              <InputGroupTextarea
                id={`${uid}-c`}
                rows={3}
                maxLength={c.maxLength}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={c.placeholder}
                disabled={sending}
                className="min-h-20"
              />
            </InputGroup>
          </Field>
          <div>
            <Button type="submit" size="lg" aria-disabled={sending || undefined} className="px-4 aria-disabled:cursor-wait aria-disabled:hover:bg-primary">
              {sending ? <Loader2 aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" /> : null}
              {sending ? c.sendingLabel : c.sendLabel}
            </Button>
          </div>
        </div>
      ) : null}
      <p role="status" className="sr-only">
        {sending ? c.sendingLabel : ""}
      </p>
    </form>
  )
}
