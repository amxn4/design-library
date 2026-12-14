import * as React from "react"
import { CheckIcon, KeyRound, Mail, MinusIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"
import { Checkbox as CheckboxPrimitive, Label as LabelPrimitive, Slot } from "radix-ui"

// ---- inlined from registry/ballmac/components/button.tsx ----
// Ballmac UI: Button. https://ui.ballmac.com/components/button
// Based on shadcn/ui's Button (MIT, Copyright (c) 2023 shadcn), restyled and extended.

const buttonVariants = cva(
  "relative inline-flex min-h-[var(--bm-target-min,0px)] min-w-[var(--bm-target-min,0px)] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium outline-none transition-[color,background-color,border-color,box-shadow,transform] duration-150 select-none active:opacity-[var(--bm-press-dim,1)] active:translate-y-[calc(1px*var(--bm-hover,1))] disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:ring-destructive/30 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_0_rgb(255_255_255/0.12),0_1px_2px_0_rgb(0_0_0/0.12)] hover:bg-primary/90",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        outline:
          "border border-border bg-background shadow-xs hover:border-foreground/20 hover:bg-accent hover:text-accent-foreground",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-foreground underline-offset-4 hover:underline",
        destructive: "bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive/60 dark:hover:bg-destructive/50 focus-visible:ring-destructive/40",
      },
      size: {
        sm: "h-[var(--bm-control-h-sm,calc(var(--spacing)*8))] gap-1.5 px-3 text-[13px]",
        default: "h-[var(--bm-control-h,calc(var(--spacing)*9))] px-4",
        lg: "h-[var(--bm-control-h-lg,calc(var(--spacing)*11))] px-6 text-[15px]",
        icon: "size-[var(--bm-control-h,calc(var(--spacing)*9))]",
        "icon-sm": "size-[var(--bm-control-h-sm,calc(var(--spacing)*8))]",
      },
      shape: {
        default: "",
        pill: "rounded-full",
      },
    },
    defaultVariants: { variant: "default", size: "default", shape: "default" },
  }
)

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (for example a link) with button styles. */
    asChild?: boolean
    /** Shows a spinner, sets aria-busy and blocks clicks. */
    loading?: boolean
  }

function Button({
  className,
  variant,
  size,
  shape,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"
  return (
    <Comp
      data-slot="button"
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={asChild ? undefined : disabled || loading}
      className={cn(buttonVariants({ variant, size, shape }), className)}
      {...props}
    >
      {loading && !asChild ? (
        <>
          <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <svg className="size-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>
          {/* opacity, not visibility: the label stays in the accessibility tree, so a busy button still has a name */}
          <span className="inline-flex items-center gap-2 opacity-0">{children}</span>
        </>
      ) : (
        children
      )}
    </Comp>
  )
}

export { Button, buttonVariants, type ButtonProps }

// ---- inlined from registry/ballmac/components/checkbox.tsx ----
// Ballmac UI: Checkbox. https://ui.ballmac.com/components/checkbox
// Based on shadcn/ui's Checkbox (MIT, Copyright (c) 2023 shadcn), restyled with an indeterminate state.
"use client"


type CheckboxProps = React.ComponentProps<typeof CheckboxPrimitive.Root>

function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative size-[var(--bm-check-size,calc(var(--spacing)*4))] shrink-0 rounded-[4px] border border-input bg-background shadow-xs outline-none transition-[color,background-color,border-color,box-shadow] duration-150 dark:bg-input/30",
        "after:absolute after:-inset-2 after:content-['']",
        "hover:border-foreground/30 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
        "data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
        "data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="group/indicator flex items-center justify-center text-current transition-none"
      >
        <CheckIcon className="size-3.5 group-data-[state=indeterminate]/indicator:hidden" strokeWidth={3} aria-hidden="true" />
        <MinusIcon className="hidden size-3.5 group-data-[state=indeterminate]/indicator:block" strokeWidth={3} aria-hidden="true" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox, type CheckboxProps }

// ---- inlined from registry/ballmac/components/input.tsx ----
// Ballmac UI: Input. https://ui.ballmac.com/components/input
// Based on shadcn/ui's Input (MIT, Copyright (c) 2023 shadcn), restyled with sizes and an InputGroup for addons.
"use client"


const inputVariants = cva(
  "flex w-full min-w-0 rounded-md border border-input bg-background text-foreground shadow-xs outline-none transition-[color,border-color,box-shadow] duration-150 selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:bg-input/30",
  {
    variants: {
      size: {
        sm: "h-[var(--bm-control-h-sm,calc(var(--spacing)*8))] px-2.5 text-[13px]",
        default: "h-[var(--bm-control-h,calc(var(--spacing)*9))] px-3 text-sm",
        lg: "h-[var(--bm-control-h-lg,calc(var(--spacing)*11))] px-4 text-[15px]",
      },
    },
    defaultVariants: { size: "default" },
  }
)

type InputProps = Omit<React.ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants> & {
    /** Native `size` attribute (visible character width). `size` is the height variant. */
    htmlSize?: number
  }

function Input({ className, type = "text", size = "default", htmlSize, ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      size={htmlSize}
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  )
}

const inputGroupVariants = cva("", {
  variants: {
    size: {
      sm: "h-[var(--bm-control-h-sm,calc(var(--spacing)*8))] [&>[data-slot=input]]:text-[13px]",
      default: "h-[var(--bm-control-h,calc(var(--spacing)*9))]",
      lg: "h-[var(--bm-control-h-lg,calc(var(--spacing)*11))] [&>[data-slot=input]]:text-[15px]",
    },
  },
  defaultVariants: { size: "default" },
})

type InputGroupProps = React.ComponentProps<"div"> & VariantProps<typeof inputGroupVariants>

/**
 * Wraps an Input with leading or trailing addons (icons, units, domains).
 * The group draws the border, height and focus ring; the inner input goes borderless.
 */
function InputGroup({ className, size = "default", ...props }: InputGroupProps) {
  return (
    <div
      data-slot="input-group"
      role="group"
      className={cn(
        inputGroupVariants({ size }),
        "relative flex w-full min-w-0 items-center rounded-md border border-input bg-background shadow-xs transition-[color,border-color,box-shadow] duration-150 dark:bg-input/30",
        "has-[[data-slot=input]:focus-visible]:border-ring has-[[data-slot=input]:focus-visible]:ring-[3px] has-[[data-slot=input]:focus-visible]:ring-ring/50",
        "has-[[data-slot=input][aria-invalid=true]]:border-destructive has-[[data-slot=input][aria-invalid=true]]:ring-destructive/20",
        "has-[[data-slot=input]:disabled]:opacity-50",
        "[&>[data-slot=input]]:h-full [&>[data-slot=input]]:flex-1 [&>[data-slot=input]]:border-0 [&>[data-slot=input]]:bg-transparent [&>[data-slot=input]]:shadow-none [&>[data-slot=input]]:ring-0 [&>[data-slot=input]]:focus-visible:ring-0 [&>[data-slot=input]]:dark:bg-transparent",
        "has-[>[data-align=start]]:[&>[data-slot=input]]:ps-1.5 has-[>[data-align=end]]:[&>[data-slot=input]]:pe-1.5",
        className
      )}
      {...props}
    />
  )
}

type InputGroupAddonProps = React.ComponentProps<"div"> & {
  /** Which side of the input the addon sits on (visual order; keep markup order the same for screen readers). */
  align?: "start" | "end"
}

function InputGroupAddon({ className, align = "start", onMouseDown, ...props }: InputGroupAddonProps) {
  return (
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(
        "flex h-full shrink-0 select-none items-center gap-1.5 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        align === "start" ? "order-first ps-3" : "order-last pe-3",
        className
      )}
      onMouseDown={(event) => {
        onMouseDown?.(event)
        // Clicking an addon focuses the input, like a label would.
        if (event.defaultPrevented || (event.target as HTMLElement).closest("button, a, input, select, textarea")) return
        const input = event.currentTarget.parentElement?.querySelector<HTMLInputElement>("[data-slot=input]")
        if (input) {
          event.preventDefault()
          input.focus()
        }
      }}
      {...props}
    />
  )
}

export { Input, InputGroup, InputGroupAddon, inputVariants, inputGroupVariants, type InputProps, type InputGroupProps, type InputGroupAddonProps }

// ---- inlined from registry/ballmac/components/label.tsx ----
// Ballmac UI: Label. https://ui.ballmac.com/components/label
// Based on shadcn/ui's Label (MIT, Copyright (c) 2023 shadcn), restyled.
"use client"


type LabelProps = React.ComponentProps<typeof LabelPrimitive.Root>

function Label({ className, ...props }: LabelProps) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex select-none items-center gap-2 text-sm leading-none font-medium text-foreground",
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-50 group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label, type LabelProps }

// ---- inlined from registry/ballmac/lib/use-resource.ts ----
// Ballmac UI: Use Resource. https://ui.ballmac.com/docs/states
// Turns a data fetch into the states every Ballmac block understands: loading, ready, empty and error.

/**
 * What a block is showing. `ready` is the normal view. Forms add `submitting` (the request is in flight) and `success`
 * (it went through); data views add `loading`, `empty` and `error`.
 */
export type BlockState = "ready" | "loading" | "empty" | "error" | "submitting" | "success"

/** The props every form block takes. Leave `state` out and the form runs by itself; pass it and you drive the form. */
export type FormStateProps = {
  /** `submitting` shows the request in flight, `success` the confirmation, `error` the failure. Leave out to let the form decide. */
  state?: BlockState
  /** Copy for the error state. */
  errorState?: { title?: string; description?: string }
}

/**
 * Where a form is in its life. Forms keep this themselves; `formPhase` turns the public `state` prop into it, or returns
 * undefined when the prop is not given so the form's own value is used.
 */
export type FormPhase = "idle" | "sending" | "error" | "done"
export const formPhase = (state: BlockState | undefined): FormPhase | undefined =>
  state === undefined ? undefined : state === "submitting" || state === "loading" ? "sending" : state === "error" ? "error" : state === "success" ? "done" : "idle"

/** Whether something is in flight, so a region can set `aria-busy`. */
export const isBusy = (state: BlockState) => state === "loading" || state === "submitting"

/** Empty arrays, empty objects with no keys, empty strings, null and undefined count as empty. */
export function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === "string") return value.trim() === ""
  if (value instanceof Map || value instanceof Set) return value.size === 0
  if (typeof value === "object") return Object.keys(value as object).length === 0
  return false
}

type QueryLike<T> = {
  data?: T
  /** TanStack Query's `isPending`, or SWR's `isLoading`. */
  isPending?: boolean
  isLoading?: boolean
  isError?: boolean
  error?: unknown
}

/**
 * Maps the result of TanStack Query, SWR or your own fetch onto a block state:
 *
 *   const query = useQuery(...)
 *   <Mail1 state={stateOf(query)} messages={query.data} />
 */
export function stateOf<T>(query: QueryLike<T>, isEmpty: (data: T | undefined) => boolean = isEmptyValue): BlockState {
  if (query.isError || (query.error !== undefined && query.error !== null && query.data === undefined)) return "error"
  if (query.isPending || query.isLoading) return "loading"
  return isEmpty(query.data) ? "empty" : "ready"
}

export type Resource<T> = {
  state: BlockState
  data: T | undefined
  error: unknown
  /** Fetches again, showing the loading state. */
  retry: () => void
  /** Replaces the data you have, for example after an optimistic edit. Keeps `ready` or `empty` in step. */
  setData: (next: T) => void
}

type ResourceOptions<T> = {
  /** What counts as no data. Defaults to empty arrays, objects, strings, null and undefined. */
  isEmpty?: (data: T) => boolean
  /** Pass false to wait, for example until a user id is known. */
  enabled?: boolean
  /** Fetch again when any of these change. */
  deps?: React.DependencyList
}

/**
 * A small fetch state machine: it starts in `loading`, then becomes `ready`, `empty` or `error`, and `retry()` goes round again.
 * A request that is replaced or unmounted is aborted, and a slow older answer can never overwrite a newer one.
 *
 *   const mail = useResource((signal) => fetch("/api/mail", { signal }).then((r) => r.json()))
 *   <Mail1 state={mail.state} messages={mail.data} onRetry={mail.retry} />
 */
export function useResource<T>(fetcher: (signal: AbortSignal) => Promise<T>, options: ResourceOptions<T> = {}): Resource<T> {
  const { isEmpty = isEmptyValue, enabled = true, deps = [] } = options
  const [attempt, setAttempt] = React.useState(0)
  const [result, setResult] = React.useState<{ status: "pending" | "done" | "failed"; data?: T; error?: unknown }>({ status: "pending" })
  // the latest fetcher without making it a dependency, so an inline arrow does not refetch on every render
  const latest = React.useRef(fetcher)
  latest.current = fetcher

  React.useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    setResult((r) => (r.status === "pending" ? r : { status: "pending", data: r.data }))
    latest.current(controller.signal).then(
      (data) => !controller.signal.aborted && setResult({ status: "done", data }),
      (error) => !controller.signal.aborted && setResult({ status: "failed", error })
    )
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, attempt, ...deps])

  const retry = React.useCallback(() => setAttempt((n) => n + 1), [])
  const setData = React.useCallback((next: T) => setResult({ status: "done", data: next }), [])
  const state: BlockState = result.status === "pending" ? "loading" : result.status === "failed" ? "error" : isEmpty(result.data as T) ? "empty" : "ready"
  return { state, data: result.data, error: result.error, retry, setData }
}

// Ballmac UI: Login 1. https://ui.ballmac.com/blocks/login-1
"use client"


type Login1Props = Omit<React.ComponentProps<"section">, "onSubmit"> & FormStateProps & {
  /** The email to start with. */
  defaultEmail?: string
  /** Brand name or logo above the form. */
  brand?: React.ReactNode
  /** Heading. */
  title?: string
  /** Called with the form values. Show errors by passing `error`. */
  onSubmit?: (values: { email: string; password: string; remember: boolean }) => void | Promise<void>
  /** Called when "Continue with SSO" is pressed. Pass null to hide the button. */
  onSso?: (() => void) | null
  /** Called when "Email me a sign-in link" is pressed. Pass null to hide the button. */
  onMagicLink?: (() => void) | null
  /** Error message shown above the form. With `state="error"` it is the message too, unless `errorState.description` is given. */
  error?: string
  /** Where the "Forgot password?" link goes. */
  forgotHref?: string
  /** Where the "Create an account" link goes. */
  signupHref?: string
}

function Login1({
  brand = "Acme",
  title = "Sign in to your account",
  onSubmit,
  onSso = () => {},
  onMagicLink = () => {},
  error,
  forgotHref = "#",
  signupHref = "#",
  defaultEmail,
  state: stateProp,
  errorState,
  className,
  ...props
}: Login1Props) {
  const id = React.useId()
  const [pendingInternal, setPending] = React.useState(false)
  // a `state` prop drives the form; without it the form runs by itself. This form has no confirmation screen, so success looks like ready.
  const phase = formPhase(stateProp)
  const pending = phase === "sending" || pendingInternal
  const message = phase === "error" ? (errorState?.description ?? error ?? "The email or password is not right. Check them and try again.") : phase === undefined ? error : undefined
  return (
    <section data-slot="login-1" className={cn("flex min-h-[640px] items-center justify-center px-4 py-16", className)} {...props}>
      <div className="w-full max-w-sm">
        <div className="text-center">
          <div className="text-lg font-semibold tracking-tight">{brand}</div>
          <h1 className="mt-6 text-2xl font-semibold tracking-tight">{title}</h1>
        </div>
        <div className="mt-8 rounded-2xl border bg-card p-6 shadow-[0_20px_60px_-40px_rgb(0_0_0/0.35)]">
          <div className="grid gap-2">
            {onSso && (
              <Button variant="outline" onClick={onSso}>
                <KeyRound /> Continue with SSO
              </Button>
            )}
            {onMagicLink && (
              <Button variant="outline" onClick={onMagicLink}>
                <Mail /> Email me a sign-in link
              </Button>
            )}
          </div>
          <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground" aria-hidden="true">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>
          <form
            className="grid gap-4"
            aria-busy={pending || undefined}
            onSubmit={async (e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              setPending(true)
              try {
                await onSubmit?.({ email: String(data.get("email")), password: String(data.get("password")), remember: data.get("remember") === "on" })
              } finally {
                setPending(false)
              }
            }}
          >
            {/* while the request is in flight nothing in the form can be changed or sent twice */}
            <fieldset disabled={pending} className="contents">
            {message && (
              <p role="alert" className="rounded-md border border-destructive/40 px-3 py-2 text-sm text-destructive">
                {message}
              </p>
            )}
            <div className="grid gap-2">
              <Label htmlFor={`${id}-email`}>Email</Label>
              <Input id={`${id}-email`} name="email" type="email" autoComplete="email" defaultValue={defaultEmail} required aria-invalid={message ? true : undefined} />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor={`${id}-password`}>Password</Label>
                <a href={forgotHref} className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                  Forgot password?
                </a>
              </div>
              <Input id={`${id}-password`} name="password" type="password" autoComplete="current-password" required aria-invalid={message ? true : undefined} />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox id={`${id}-remember`} name="remember" />
              <Label htmlFor={`${id}-remember`} className="font-normal">
                Keep me signed in
              </Label>
            </div>
            <Button type="submit" loading={pending} className="mt-2 w-full">
              Sign in
            </Button>
            </fieldset>
          </form>
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          New here?{" "}
          <a href={signupHref} className="text-foreground underline underline-offset-4">
            Create an account
          </a>
        </p>
      </div>
    </section>
  )
}

export { Login1, type Login1Props }

export default Login1
