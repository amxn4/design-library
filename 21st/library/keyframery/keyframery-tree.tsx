"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Tree as TreeRoot, TreeGroup as TreeGroupPart, TreeItemIndicator as TreeItemIndicatorPart, TreeMode, TreeProps, TreeItem as TreeItem2, TreeItemCheckbox as TreeItemCheckbox2, TreeItemLabel as TreeItemLabel2, treeFromPaths, TreeItemData, createTreeController, toggleTreeChecked, treeCheckedStates, visibleTreeRows } from "@ui-sdk/react/tree"

// ---- inlined from registry/components/keyframery/primitives/tree.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesTree<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const ROW = '[data-slot="tree-label"]'
const MARK = "data-kf-tree-hl"

/* Moves the hover mark to `row`, or hides the highlight where it is (so it can glide on from there). */
function mark(root: HTMLElement, row: Element | null) {
  if (!row || row.hasAttribute("data-disabled")) {
    root.setAttribute("data-kf-idle", "")
    return
  }
  for (const old of root.querySelectorAll(`[${MARK}]`)) if (old !== row) old.removeAttribute(MARK)
  row.setAttribute(MARK, "")
  root.removeAttribute("data-kf-idle")
  if (!root.hasAttribute("data-kf-glide")) setTimeout(() => root.setAttribute("data-kf-glide", ""), 40)
}

/* The row under the pointer, or the row of the focused item (focus stays on the item). */
function rowFrom(root: HTMLElement, target: EventTarget | null) {
  if (!(target instanceof Element)) return null
  const row =
    target.closest(ROW) ??
    (target.matches('[data-slot="tree-item"]') ? target.querySelector(`:scope > ${ROW}`) : null)
  return row && root.contains(row) ? row : null
}

function TreePrimitivesTree<Mode extends TreeMode = "single">({
  className,
  onPointerOver,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: TreeProps<Mode>) {
  /* Hold the selection's glide until the rows are laid out, so the key is simply there on load. */
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    const timer = setTimeout(() => setReady(true), 150)
    return () => clearTimeout(timer)
  }, [])
  const hovering = React.useRef(false)

  return (
    <TreeRoot
      data-kf-ready={ready || undefined}
      className={withClassPrimitivesTree(
        cn(
          "relative isolate [anchor-scope:--kf-tree-hl,--kf-tree-sel]",
          /* Which row each highlight rests on. A row can hold both. */
          "[&_[data-kf-tree-hl]]:[anchor-name:--kf-tree-hl]",
          "[&_[data-slot=tree-label]:is([data-selected],[data-current])]:[anchor-name:--kf-tree-sel]",
          "[&_[data-slot=tree-label][data-kf-tree-hl]:is([data-selected],[data-current])]:[anchor-name:--kf-tree-hl,--kf-tree-sel]",
          /* Hover highlight. */
          "before:pointer-events-none before:absolute before:-z-10 before:bg-[color-mix(in_oklch,currentColor_6%,transparent)]",
          "before:[position-anchor:--kf-tree-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:transition-[opacity,scale] before:duration-[calc(200ms*var(--kf-speed,1))] before:ease-house",
          "data-kf-glide:before:[transition:top_calc(360ms*var(--kf-speed,1))_var(--ease-spring),right_calc(360ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(360ms*var(--kf-speed,1))_var(--ease-spring),left_calc(360ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(200ms*var(--kf-speed,1))_var(--ease-house),scale_calc(200ms*var(--kf-speed,1))_var(--ease-house)]",
          "data-kf-idle:before:scale-[0.96] data-kf-idle:before:opacity-0 not-has-[[data-kf-tree-hl]]:before:opacity-0",
          /* Selection key. It hides while its row is inside a closing branch. */
          "after:pointer-events-none after:absolute after:-z-10 after:bg-[color-mix(in_oklch,currentColor_10%,transparent)]",
          "after:[position-anchor:--kf-tree-sel] after:top-[anchor(top)] after:right-[anchor(right)] after:bottom-[anchor(bottom)] after:left-[anchor(left)]",
          "after:transition-[opacity] after:duration-[calc(200ms*var(--kf-speed,1))] after:ease-house",
          "data-kf-ready:after:[transition:top_calc(380ms*var(--kf-speed,1))_var(--ease-spring),right_calc(380ms*var(--kf-speed,1))_var(--ease-spring),bottom_calc(380ms*var(--kf-speed,1))_var(--ease-spring),left_calc(380ms*var(--kf-speed,1))_var(--ease-spring),opacity_calc(200ms*var(--kf-speed,1))_var(--ease-house)]",
          "not-has-[[data-slot=tree-label]:is([data-selected],[data-current])]:after:opacity-0",
          "has-[[data-ending-style]_[data-slot=tree-label]:is([data-selected],[data-current])]:after:opacity-0",
          "motion-reduce:before:[transition:none]! motion-reduce:after:[transition:none]!",
        ),
        className,
      )}
      onPointerOver={(event) => {
        onPointerOver?.(event)
        hovering.current = true
        const row = rowFrom(event.currentTarget, event.target)
        if (row) mark(event.currentTarget, row)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        hovering.current = false
        const root = event.currentTarget
        mark(root, rowFrom(root, root.querySelector(":focus-visible")))
      }}
      onFocus={(event) => {
        onFocus?.(event)
        const target = event.target as Element
        if (!hovering.current && target.matches(":focus-visible")) mark(event.currentTarget, rowFrom(event.currentTarget, target))
      }}
      onBlur={(event) => {
        onBlur?.(event)
        const root = event.currentTarget
        if (!hovering.current && !root.contains(event.relatedTarget as Node | null)) mark(root, null)
      }}
      {...props}
    />
  )
}

function TreeItemIndicatorPrimitivesTree({ className, ...props }: React.ComponentProps<typeof TreeItemIndicatorPart>) {
  return (
    <TreeItemIndicatorPart
      className={withClassPrimitivesTree(
        cn(
          "[transition:rotate_calc(280ms*var(--kf-speed,1))_var(--ease-pop),color_calc(150ms*var(--kf-speed,1))_var(--ease-house),background-color_calc(150ms*var(--kf-speed,1))_var(--ease-house)] data-expanded:rotate-90",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Opens to its height while its rows cascade in; closes a little faster, all at once. The cascade
   (stagger, rise, blur) scales with --kf-flourish; the height stays. */
function TreeGroupPrimitivesTree({ className, ...props }: React.ComponentProps<typeof TreeGroupPart>) {
  return (
    <TreeGroupPart
      className={withClassPrimitivesTree(
        cn(
          "h-(--tree-group-height,auto) [clip-path:inset(-4px_-100vw)]",
          "transition-[height] duration-[calc(380ms*var(--kf-speed,1))] ease-house",
          "data-starting-style:h-0 data-ending-style:h-0 data-ending-style:duration-[calc(260ms*var(--kf-speed,1))]",
          "*:transition-[opacity,translate,filter] *:duration-[calc(420ms*var(--kf-speed,1))] *:ease-spring",
          "*:[transition-delay:calc(((min(sibling-index(),10)-1)*calc(36ms*var(--kf-speed,1))+calc(30ms*var(--kf-speed,1)))*var(--kf-flourish,1))]",
          "data-starting-style:*:translate-y-[calc(0.5rem*var(--kf-flourish,1))] data-starting-style:*:opacity-0 data-starting-style:*:blur-[calc(4px*var(--kf-flourish,1))] data-starting-style:*:transition-none",
          "data-ending-style:*:opacity-0 data-ending-style:*:blur-[calc(2px*var(--kf-flourish,1))] data-ending-style:*:duration-[calc(200ms*var(--kf-speed,1))] data-ending-style:*:ease-house data-ending-style:*:[transition-delay:0ms]",
          "motion-reduce:transition-none! motion-reduce:*:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { TreePrimitivesTree, TreeGroupPrimitivesTree, TreeItemIndicatorPrimitivesTree }
// ---- inlined from registry/lib/keyframery.tsx ----
/** `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or any multiplier: `0.8` is 20% quicker. */
export type Speed = "fast" | "normal" | "slow" | number

export type SpeedProps = {
  /** How fast the component moves. `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or a multiplier like `0.8`. Popups follow it too. */
  speed?: Speed
}

export type MotionStyleName = "subtle" | "springy" | "calm" | "snappy" | "playful"

const presets = { fast: 0.6, normal: 1, slow: 1.4 } as const

export function speedValue(speed: Speed | undefined): number | undefined {
  if (speed === undefined) return undefined
  return typeof speed === "number" ? speed : presets[speed]
}

const SpeedContext = React.createContext<number | undefined>(undefined)

type SpeedStyle = React.CSSProperties & { "--kf-speed"?: number }

/* Wraps a component's parts. Without `speed` it adds nothing to the page. With it, a
   `display: contents` element carries the variable to the parts in place, and context carries it
   to the parts in a portal. */
export function Speed({ speed, children }: SpeedProps & { children?: React.ReactNode }) {
  const value = speedValue(speed)
  if (value === undefined) return children
  const style: SpeedStyle = { display: "contents", "--kf-speed": value }
  return (
    <SpeedContext value={value}>
      <span data-slot="speed" style={style}>
        {children}
      </span>
    </SpeedContext>
  )
}

/* For parts that render in a portal: adds the speed of the component they belong to. `style` can
   be an object or UI SDK's function of the part's state. */
export function useSpeedStyle<S>(style: S): S {
  return withSpeed(style, React.useContext(SpeedContext))
}

/* Adds a speed to a part's own `style`, for a part that takes `speed` and renders in a portal. */
export function withSpeed<S>(style: S, speed: Speed | undefined): S {
  const value = speedValue(speed)
  if (value === undefined) return style
  if (typeof style === "function")
    return ((state: unknown) => ({ "--kf-speed": value, ...(style as (s: unknown) => React.CSSProperties)(state) })) as S
  return { "--kf-speed": value, ...(style as React.CSSProperties | undefined) } as S
}

/* UI SDK parts take `children` as content or as a function of the part's state. A styled part
   that adds elements of its own (a chevron, a moving key) wraps either form with this, so the
   function form keeps working. */
export function mapChildren<State>(
  children: React.ReactNode | ((state: State) => React.ReactNode),
  wrap: (content: React.ReactNode) => React.ReactNode,
): React.ReactNode | ((state: State) => React.ReactNode) {
  return typeof children === "function" ? (state: State) => wrap(children(state)) : wrap(children)
}

/* Sets speed and motion style for the whole app, popups included. A component's own `speed` prop
   still wins inside that component. Server-rendered pages can put `data-motion` on <html> directly
   to avoid a change after hydration. */
export function KeyframeryProvider({
  speed,
  motion,
  children,
}: SpeedProps & {
  /** The motion style for the whole app: `"subtle"` (the default), `"calm"`, `"springy"`, `"snappy"` or `"playful"`. */
  motion?: MotionStyleName
  children?: React.ReactNode
}) {
  const value = speedValue(speed)
  React.useLayoutEffect(() => {
    const html = document.documentElement
    if (motion) html.setAttribute("data-motion", motion)
    if (value !== undefined) html.style.setProperty("--kf-speed", String(value))
    return () => {
      if (motion) html.removeAttribute("data-motion")
      if (value !== undefined) html.style.removeProperty("--kf-speed")
    }
  }, [motion, value])
  return children
}

/* UI SDK accepts a class name or a function of state; keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const icon = {
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const

/* Lets rows rendered from data know whether the tree has checkboxes. */
const CheckableContext = React.createContext(false)

function Tree<Mode extends TreeMode = "single">({
  speed,
  className,
  children,
  ...props
}: TreeProps<Mode> & SpeedProps) {
  const { items, paths } = props
  const data = React.useMemo(
    () => items ?? (paths ? treeFromPaths(paths) : undefined),
    [items, paths],
  )
  return (
    <Speed speed={speed}>
      <CheckableContext.Provider value={!!props.checkable}>
        <TreePrimitivesTree
          className={withClass(
            cn(
              "flex min-w-0 flex-col text-[13px] outline-none",
              /* The two gliding surfaces: a light one under the pointer, the selected row's key. */
              "before:rounded-[var(--tree-radius,8px)] before:bg-[color-mix(in_oklab,var(--tree-accent,var(--accent))_45%,transparent)] dark:before:bg-[color-mix(in_oklab,var(--tree-accent,var(--accent))_40%,transparent)]",
              "after:rounded-[var(--tree-radius,8px)] after:bg-[var(--tree-accent,var(--accent))] dark:after:bg-[var(--tree-accent,var(--accent))]",
            ),
            className,
          )}
          {...props}
        >
          {children ?? (data ? <TreeItems items={data} /> : null)}
        </TreePrimitivesTree>
      </CheckableContext.Provider>
    </Speed>
  )
}

/* UI SDK calls an item a branch when it finds its own TreeGroup inside. Ours wraps that
   part, so the item looks for either one and says so itself. */
function hasGroup(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some(
    (child) =>
      React.isValidElement<{ children?: React.ReactNode }>(child) &&
      (child.type === TreeGroup ||
        child.type === TreeGroupPrimitivesTree ||
        hasGroup(child.props.children)),
  )
}

function TreeItem({
  className,
  branch,
  children,
  ...props
}: React.ComponentProps<typeof TreeItem2>) {
  return (
    <TreeItem2
      branch={
        branch ?? (typeof children === "function" ? undefined : hasGroup(children) || undefined)
      }
      className={withClass(
        cn(
          "outline-none",
          /* Focus stays on the item, and the ring is drawn on its own row. */
          "[&:focus-visible>[data-slot=tree-label]]:ring-2 [&:focus-visible>[data-slot=tree-label]]:ring-ring",
          "[&:focus-visible>[data-slot=tree-label]]:ring-offset-2 [&:focus-visible>[data-slot=tree-label]]:ring-offset-background",
        ),
        className,
      )}
      {...props}
    >
      {children}
    </TreeItem2>
  )
}

/* The row. A leaf is padded by one chevron so it lines up with the branches beside it. */
function TreeItemLabel({
  className,
  ...props
}: React.ComponentProps<typeof TreeItemLabel2>) {
  return (
    <TreeItemLabel2
      className={withClass(
        cn(
          "relative mt-px flex h-[var(--tree-height,1.75rem)] min-w-0 cursor-pointer items-center gap-2 rounded-[var(--tree-radius,8px)] pr-2 pl-2 not-data-branch:pl-8",
          "text-[13px] leading-[1.35] font-[450] text-[color:var(--tree-ink,var(--foreground))] no-underline select-none",
          "[&_svg]:size-4 [&_svg]:shrink-0",
          "transition-[color] duration-[calc(150ms*var(--kf-speed,1))] motion-reduce:transition-none!",
          "data-selected:text-[color:var(--tree-ink,var(--accent-foreground))] data-current:text-[color:var(--tree-ink,var(--accent-foreground))]",
          "data-disabled:cursor-not-allowed data-disabled:opacity-40 data-pending:cursor-progress",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The chevron. It turns as the branch opens, and gives way to a spinner while children load. */
function TreeItemIndicator({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TreeItemIndicatorPrimitivesTree>) {
  return (
    <TreeItemIndicatorPrimitivesTree
      className={withClass(
        cn(
          "group/indicator -m-0.5 grid size-5 shrink-0 place-items-center rounded-[6px] text-[color:var(--tree-ink,var(--muted-foreground))]",
          "hover:bg-foreground/[0.08] hover:text-[color:var(--tree-ink,var(--foreground))] data-failed:text-destructive",
        ),
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <svg {...icon} className="group-data-loading/indicator:hidden">
            <path d="M6 3.75 10.25 8 6 12.25" />
          </svg>
          <svg
            {...icon}
            className="hidden animate-spin [animation-duration:calc(700ms*var(--kf-speed,1))] group-data-loading/indicator:block motion-reduce:[animation-duration:calc(1600ms*var(--kf-speed,1))]"
          >
            <circle cx="8" cy="8" r="5.75" opacity="0.28" />
            <path d="M8 2.25A5.75 5.75 0 0 1 13.75 8" />
          </svg>
        </>
      )}
    </TreeItemIndicatorPrimitivesTree>
  )
}

/* The check draws itself. A branch with only some of its items checked shows a dash. The draw
   scales with --kf-flourish; at 0 the check and the fill just appear. */
function TreeItemCheckbox({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TreeItemCheckbox2>) {
  return (
    <TreeItemCheckbox2
      className={withClass(
        cn(
          "group/checkbox grid size-4 shrink-0 place-items-center rounded-[5px] bg-background text-primary-foreground *:[grid-area:1/1]",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.14),0_1px_2px_rgb(0_0_0/0.05)]",
          "dark:bg-accent/40 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.14)]",
          "not-data-disabled:data-unchecked:hover:shadow-[0_0_0_1px_rgb(0_0_0/0.24),0_1px_2px_rgb(0_0_0/0.06)]",
          "dark:not-data-disabled:data-unchecked:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.24)]",
          "transition-[background-color,box-shadow] duration-[calc(150ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!",
          "data-checked:bg-[var(--tree-accent,var(--primary))] data-indeterminate:bg-[var(--tree-accent,var(--primary))] dark:data-checked:bg-[var(--tree-accent,var(--primary))] dark:data-indeterminate:bg-[var(--tree-accent,var(--primary))]",
          "data-checked:shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.25)] data-indeterminate:shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.25)]",
          "dark:data-checked:shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_1px_2px_rgb(0_0_0/0.5)] dark:data-indeterminate:shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_1px_2px_rgb(0_0_0/0.5)]",
          "data-disabled:opacity-50",
        ),
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          <svg {...icon} strokeWidth={1.75}>
            <path
              d="M4.25 8.4 6.9 11l4.85-5.75"
              pathLength={1}
              className="transition-[stroke-dashoffset] duration-[calc(200ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-house [stroke-dasharray:1] [stroke-dashoffset:1] group-data-checked/checkbox:[stroke-dashoffset:0] motion-reduce:transition-none!"
            />
          </svg>
          <svg {...icon} strokeWidth={1.75}>
            <path
              d="M4.75 8h6.5"
              pathLength={1}
              className="transition-[stroke-dashoffset] duration-[calc(200ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-house [stroke-dasharray:1] [stroke-dashoffset:1] group-data-indeterminate/checkbox:[stroke-dashoffset:0] motion-reduce:transition-none!"
            />
          </svg>
        </>
      )}
    </TreeItemCheckbox2>
  )
}

/* A branch's children, behind a hairline guide that drops from the chevron above.
   The clip reaches 4px past the box, so a focus ring on a row inside is never cut. */
function TreeGroup({
  className,
  ...props
}: React.ComponentProps<typeof TreeGroupPrimitivesTree>) {
  return (
    <TreeGroupPrimitivesTree
      className={withClass(
        cn(
          "relative ml-[calc(var(--tree-indent,22px)-6.5px)] flex flex-col pl-[6.5px]",
          "before:absolute before:inset-y-1 before:left-0 before:w-px before:bg-[var(--tree-guide,var(--border))]",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Rows from data: what `<Tree items={...} />` renders when it has no children. */
function TreeItems({ items }: { items: TreeItemData[] }) {
  const checkable = React.useContext(CheckableContext)
  return items.map((item) => (
    <TreeItem
      key={item.value}
      value={item.value}
      branch={item.children !== undefined}
      disabled={item.disabled}
    >
      <TreeItemLabel render={item.href ? <a href={item.href} /> : undefined}>
        {item.children && <TreeItemIndicator />}
        {checkable && <TreeItemCheckbox />}
        <span className="truncate">{item.label}</span>
      </TreeItemLabel>
      {item.children && (
        <TreeGroup>
          <TreeItems items={item.children} />
        </TreeGroup>
      )}
    </TreeItem>
  ))
}

export { Tree, TreeGroup, TreeItem, TreeItemCheckbox, TreeItemIndicator, TreeItemLabel, TreeItems }
/* UI SDK's helpers for this component, passed through. */
export { createTreeController, toggleTreeChecked, treeCheckedStates, treeFromPaths, visibleTreeRows }

export default Tree
