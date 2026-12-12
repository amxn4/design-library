import type { ReactNode } from "react"
import { ArrowUp, ArrowUpRight, BookOpen, Check, FileText, GraduationCap, Paperclip, Send, Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"

export type LinkRef = { label: string; href: string }
export type Product = { title: string; body: string; href: string }

export type FeatureLecternProps = {
  label: string
  title: string
  body: string
  /** Four products, in the order of the previews: campus desk, tutor, grader, ops. */
  products: [Product, Product, Product, Product]
  desk: { question: string; answer: string; source: string }
  tutor: { greeting: string; prompt: string; suggestions: string[] }
  grader: {
    student: string
    essay: string
    criteria: { name: string; score: number; max: number }[]
    comment: string
  }
  ops: { question: string; answer: string; students: { name: string; initials: string; note: string }[]; action: string }
}

export const featureLecternDefaults: FeatureLecternProps = {
  label: "Lectern assistants",
  title: "One assistant for every corner of campus",
  body: "Lectern runs inside the learning platform your university already uses. Answers come from your own handbooks, course pages and rubrics, never from the open web.",
  products: [
    {
      title: "Campus desk",
      body: "Enrolment, deadlines and room bookings answered day and night, in Dutch and English.",
      href: "#campus-desk",
    },
    {
      title: "Course tutor",
      body: "Study help tied to the course materials, with the lecturer's own examples.",
      href: "#course-tutor",
    },
    {
      title: "Feedback and grading",
      body: "Rubric-based feedback drafted in the grading screen; the lecturer edits and signs.",
      href: "#feedback",
    },
    {
      title: "Course operations",
      body: "Ask about submissions, groups and grades across your courses and act on them at once.",
      href: "#operations",
    },
  ],
  desk: {
    question: "When is the re-sit deadline for Statistics 2?",
    answer: "Register for the re-sit by Friday 12 December, 23:59. The exam is on Tuesday 6 January in the Educatorium, hall Gamma.",
    source: "Exam regulations 2025–26, art. 4.3",
  },
  tutor: {
    greeting: "Hi Lotte, ready for week 7 of Cell Biology?",
    prompt: "What would you like to work on?",
    suggestions: ["Explain my last quiz mistakes", "Make a study plan for the exam", "Practise questions on mitosis"],
  },
  grader: {
    student: "Essay · Daan Hoekstra",
    essay:
      "The 1953 flood changed Dutch water policy less through engineering than through the political consensus it created. The Delta Act passed within five years because…",
    criteria: [
      { name: "Argument", score: 7, max: 10 },
      { name: "Use of sources", score: 8, max: 10 },
      { name: "Structure", score: 6, max: 10 },
    ],
    comment: "Strong thesis. Section 3 needs a source for the cost figures.",
  },
  ops: {
    question: "Who hasn't handed in the week 6 essay yet?",
    answer: "3 of 148 students in History of Europe have no submission:",
    students: [
      { name: "Sara El Amrani", initials: "SE", note: "extension to Fri" },
      { name: "Bram de Wit", initials: "BW", note: "no contact" },
      { name: "Yusuf Kaya", initials: "YK", note: "no contact" },
    ],
    action: "Send a reminder to 2",
  },
}

function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative overflow-hidden rounded-2xl bg-muted px-4 py-6 sm:h-[340px] sm:px-10 sm:pt-10 sm:pb-0",
        className
      )}
    >
      {children}
    </div>
  )
}

export function FeatureLectern(props: FeatureLecternProps | Partial<Record<keyof FeatureLecternProps, never>>) {
  // No props: the demo above. Your props: only yours, a part you leave out or set to null is not drawn.
  const c = (Object.keys(props).length ? (props as FeatureLecternProps) : featureLecternDefaults)
  const [p1, p2, p3, p4] = c.products

  const previews = [
    // Campus desk: a help widget over the student portal
    <Panel key="desk">
      <Card className="mx-auto max-w-[400px] gap-0 py-0 shadow-lg shadow-foreground/5">
        <div className="flex items-center gap-2.5 px-4 py-3">
          <span className="grid size-7 place-items-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap className="size-4" />
          </span>
          <p className="text-[13px] font-semibold">Campus desk</p>
          <Badge variant="secondary" className="ml-auto h-5 gap-1 text-[11px]">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            Online
          </Badge>
        </div>
        <Separator />
        <div className="grid gap-3 px-4 py-4">
          <p className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-[13px] leading-[1.4] text-primary-foreground">
            {c.desk.question}
          </p>
          <div className="max-w-[88%] rounded-2xl rounded-bl-md bg-muted px-3.5 py-2.5 text-[13px] leading-[1.45]">
            {c.desk.answer}
            <span className="mt-2 flex items-center gap-1.5 text-[11px] text-foreground/60">
              <BookOpen className="size-3" />
              {c.desk.source}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 pb-4">
          <div className="h-9 flex-1 rounded-lg border border-border px-3 text-[13px] leading-9 text-muted-foreground">
            Ask about rooms, exams, fees…
          </div>
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Send className="size-4" />
          </span>
        </div>
      </Card>
    </Panel>,

    // Course tutor: greeting, suggestions, composer
    <Panel key="tutor">
      <Card className="mx-auto max-w-[380px] gap-0 px-5 py-5 shadow-lg shadow-foreground/5">
        <p className="text-[15px] font-semibold">{c.tutor.greeting}</p>
        <p className="mt-1 text-[13px] text-muted-foreground">{c.tutor.prompt}</p>
        <div className="mt-4 grid gap-2">
          {c.tutor.suggestions.map((s, i) => (
            <span
              key={s}
              className={cn(
                "flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-[13px]",
                i === 1 && "bg-muted"
              )}
            >
              <Sparkles className="size-3.5 text-muted-foreground" />
              {s}
            </span>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-border py-2 pr-2 pl-3">
          <Paperclip className="size-4 text-muted-foreground" />
          <p className="flex-1 text-[13px] text-muted-foreground">Ask Lectern…</p>
          <span className="grid size-7 place-items-center rounded-full bg-primary text-primary-foreground">
            <ArrowUp className="size-3.5" />
          </span>
        </div>
      </Card>
    </Panel>,

    // Feedback and grading: essay beside the rubric
    <Panel key="grader" className="px-4 sm:px-6">
      <div className="mx-auto grid max-w-[480px] grid-cols-[1fr_1.1fr] overflow-hidden rounded-xl bg-card shadow-lg ring-1 shadow-foreground/5 ring-foreground/10">
        <div className="border-r border-border p-4">
          <p className="flex items-center gap-1.5 text-[12px] font-semibold">
            <FileText className="size-3.5" />
            {c.grader.student}
          </p>
          <p className="mt-3 text-[12px] leading-[1.55] text-muted-foreground">{c.grader.essay}</p>
          <div className="mt-3 grid gap-1.5">
            {[92, 100, 84, 96, 70].map((w) => (
              <span key={w} style={{ width: `${w}%` }} className="h-1.5 rounded-full bg-muted" />
            ))}
          </div>
        </div>
        <div className="p-4">
          <p className="text-[12px] font-semibold">Rubric</p>
          <ul className="mt-3 grid gap-3">
            {c.grader.criteria.map((cr) => (
              <li key={cr.name} className="grid gap-1.5">
                <div className="flex justify-between text-[12px]">
                  <span>{cr.name}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {cr.score}/{cr.max}
                  </span>
                </div>
                <Progress value={(cr.score / cr.max) * 100} className="h-1.5" />
              </li>
            ))}
          </ul>
          <p className="mt-3 rounded-lg bg-muted px-2.5 py-2 text-[12px] leading-[1.4]">{c.grader.comment}</p>
          <span className={cn(buttonVariants({ size: "sm" }), "mt-3 h-7 w-full text-[12px]")}>Post feedback</span>
        </div>
      </div>
    </Panel>,

    // Course operations: question, list of students, one action
    <Panel key="ops">
      <Card className="mx-auto max-w-[400px] gap-0 py-0 shadow-lg shadow-foreground/5">
        <div className="px-4 pt-4">
          <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2 text-[13px] leading-[1.4] text-primary-foreground">
            {c.ops.question}
          </p>
          <p className="mt-3 text-[13px] leading-[1.45]">{c.ops.answer}</p>
        </div>
        <ul className="mt-2 grid px-2">
          {c.ops.students.map((s) => (
            <li key={s.name} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
              <Avatar size="sm" className="size-7">
                <AvatarFallback className="text-foreground/60 text-[10px]">{s.initials}</AvatarFallback>
              </Avatar>
              <span className="text-[13px] font-medium">{s.name}</span>
              <span className="ml-auto text-[12px] text-muted-foreground">{s.note}</span>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2 px-4 pt-2 pb-4">
          <span className={cn(buttonVariants({ size: "sm" }), "h-8 gap-1.5 px-3 text-[12px]")}>
            <Check className="size-3.5" />
            {c.ops.action}
          </span>
          <span className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 px-3 text-[12px]")}>Export list</span>
        </div>
      </Card>
    </Panel>,
  ]

  return (
    <section aria-labelledby="lectern-title" className="bg-muted/40 py-24 lg:py-32">
      <div className="mx-auto max-w-[1200px] px-6 lg:px-10">
        <div className="text-center">
          <Badge variant="outline" className="h-7 rounded-full bg-background px-3 text-[12px] font-medium tracking-[0.08em] uppercase">
            {c.label}
          </Badge>
          <h2
            id="lectern-title"
            className="mx-auto mt-5 max-w-[16ch] text-4xl leading-[1.08] font-semibold tracking-[-0.018em] text-balance lg:text-[54px] lg:leading-[1.04] lg:tracking-[-0.024em]"
          >
            {c.title}
          </h2>
          <p className="mx-auto mt-5 max-w-[56ch] text-lg leading-[1.5] text-pretty text-muted-foreground">{c.body}</p>
        </div>

        <ul className="mt-14 grid gap-5 md:grid-cols-2 lg:mt-16 lg:gap-6">
          {[p1, p2, p3, p4].map((p, i) => (
            <li key={p.title}>
              <Card className="h-full gap-0 rounded-3xl p-3 shadow-none">
                <div className="flex items-start gap-6 px-4 pt-5 pb-7 sm:px-6">
                  <div className="flex-1">
                    <h3 className="text-2xl leading-[1.15] font-semibold tracking-[-0.01em]">{p.title}</h3>
                    <p className="mt-2 max-w-[44ch] text-base leading-[1.5] text-muted-foreground">{p.body}</p>
                  </div>
                  <a
                    href={p.href}
                    aria-label={`About ${p.title}`}
                    className={cn(buttonVariants({ variant: "outline", size: "icon" }), "size-11 shrink-0 rounded-xl")}
                  >
                    <ArrowUpRight className="size-5" aria-hidden />
                  </a>
                </div>
                {previews[i]}
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
