"use client";

import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import * as React from "react";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

// lib/utils.ts
function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}


// lib/slot.tsx
type AnyProps = Record<string, unknown>;
function setRef<T>(ref: React.Ref<T> | undefined, value: T | null) {
    if (typeof ref === "function")
        ref(value);
    else if (ref)
        (ref as React.RefObject<T | null>).current = value;
}
function mergeProps(slotProps: AnyProps, childProps: AnyProps): AnyProps {
    const merged: AnyProps = { ...slotProps, ...childProps };
    for (const key of Object.keys(slotProps)) {
        const slotValue = slotProps[key];
        const childValue = childProps[key];
        if (/^on[A-Z]/.test(key)) {
            if (typeof slotValue === "function" && typeof childValue === "function") {
                merged[key] = (...args: unknown[]) => {
                    childValue(...args);
                    slotValue(...args);
                };
            }
            else if (typeof slotValue === "function") {
                merged[key] = slotValue;
            }
        }
        else if (key === "style") {
            merged[key] = { ...(slotValue as object), ...(childValue as object) };
        }
        else if (key === "className") {
            merged[key] = [slotValue, childValue].filter(Boolean).join(" ");
        }
    }
    return merged;
}
/**
 * Renders its only child with the Slot's props merged in (the `asChild` pattern).
 * Handlers are chained (child first), `style` and `className` are combined.
 */
function Slot({ children, ref, ...props }: React.HTMLAttributes<HTMLElement> & {
    children?: React.ReactNode;
    ref?: React.Ref<HTMLElement>;
}) {
    if (!React.isValidElement(children)) {
        return React.Children.count(children) > 1 ? React.Children.only(null) : null;
    }
    const child = children as React.ReactElement<AnyProps> & {
        props: AnyProps & {
            ref?: React.Ref<HTMLElement>;
        };
    };
    const childRef = child.props.ref;
    const merged = mergeProps(props as AnyProps, child.props);
    // Attach a ref only when someone provided one, so Slot also works in Server Components
    if (ref || childRef) {
        merged.ref = (node: HTMLElement | null) => {
            setRef(ref, node);
            setRef(childRef, node);
        };
    }
    return React.cloneElement(child, merged);
}


// registry/gooseui/ui/button.tsx
const buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all cursor-pointer select-none touch-manipulation [-webkit-tap-highlight-color:transparent] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive hover:scale-[1.02] active:scale-[0.98]", {
    variants: {
        variant: {
            default: "bg-primary text-primary-foreground shadow-xs hover:bg-primary/90",
            destructive: "bg-destructive text-white shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
            outline: "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50",
            secondary: "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
            ghost: "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
            link: "text-primary underline-offset-4 hover:underline",
        },
        size: {
            default: "h-9 px-4 py-2 has-[>svg]:px-3",
            sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
            lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
            icon: "size-9",
        },
    },
    defaultVariants: {
        variant: "default",
        size: "default",
    },
});
function Button({ className, variant, size, asChild = false, squircle = false, style, ...props }: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Apply iOS-style squircle corners (Chrome 139+, fallback to rounded) */
    squircle?: boolean;
}) {
    const Comp = asChild ? Slot : "button";
    return (<Comp data-slot="button" className={cn(buttonVariants({ variant, size }), 
        // Squircle: larger radius only where corner-shape is supported,
        // otherwise the regular rounded-2xl stays
        squircle &&
            "rounded-2xl [corner-shape:squircle] supports-[corner-shape:squircle]:rounded-[2rem]", className)} style={style} {...props}/>);
}


// registry/gooseui/ui/checkbox.tsx
const variants = {
    default: "[--checkbox-checked:var(--primary)]",
    destructive: "[--checkbox-checked:var(--destructive)]",
    // No success token in shadcn themes, so this one keeps a fixed green
    success: "[--checkbox-checked:#22c55e]",
} as const;
const sizes = {
    sm: "[--checkbox-size:1rem]",
    default: "[--checkbox-size:1.5rem]",
    lg: "[--checkbox-size:2rem]",
} as const;
interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
    variant?: keyof typeof variants | null;
    size?: keyof typeof sizes | null;
    label?: string;
}
/**
 * Native checkbox with a drawn check mark. The box turns into a tick through
 * an SVG stroke animation on :checked, so it needs no JavaScript.
 */
function Checkbox({ className, variant, size, label, id, ...props }: CheckboxProps) {
    const generatedId = React.useId();
    const inputId = id || generatedId;
    return (<label htmlFor={inputId} className={cn("group inline-flex cursor-pointer select-none items-center gap-2 [--checkbox-unchecked:var(--border)]", "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50", variants[variant ?? "default"], sizes[size ?? "default"], className)}>
      <input id={inputId} type="checkbox" className="peer sr-only" {...props}/>
      <svg aria-hidden="true" className="size-(--checkbox-size) shrink-0 overflow-visible rounded-[22%] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring" viewBox="0 0 64 64">
        <path d="M 0 16 V 56 A 8 8 90 0 0 8 64 H 56 A 8 8 90 0 0 64 56 V 8 A 8 8 90 0 0 56 0 H 8 A 8 8 90 0 0 0 8 V 16 L 32 48 L 64 16 V 8 A 8 8 90 0 0 56 0 H 8 A 8 8 90 0 0 0 8 V 56 A 8 8 90 0 0 8 64 H 56 A 8 8 90 0 0 64 56 V 16" className={cn("fill-none stroke-[6] [stroke-linecap:round] [stroke-linejoin:round]", "transition-[stroke,stroke-dasharray,stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none", "[stroke-dasharray:241_9999999] [stroke-dashoffset:0]", "stroke-(--checkbox-unchecked)", "group-has-[:checked]:stroke-(--checkbox-checked)", "group-has-[:checked]:[stroke-dasharray:70.5096664428711_9999999]", "group-has-[:checked]:[stroke-dashoffset:-262.2723388671875]")}/>
      </svg>
      {label && <span className="text-sm text-foreground">{label}</span>}
    </label>);
}


// registry/gooseui/ui/data-table.client.tsx
type DataTableSortDirection = "asc" | "desc";
type DataTableSorting = {
    columnId: string;
    direction: DataTableSortDirection;
} | null;
type DataTableControllerProps = {
    defaultSorting: DataTableSorting;
    /** 0 turns pagination off */
    pageSize: number;
    rangeTemplate: string;
    /** Number of data rows. A new value re-renders the controller, which re-applies the state */
    rowCount: number;
    onSelectionChange?: (ids: string[]) => void;
    onSortingChange?: (sorting: DataTableSorting) => void;
    onPageChange?: (page: number) => void;
};
const data_table_client_collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base",
});
/**
 * Sorting, search and paging for the server-rendered DataTable. Rows stay
 * server markup: sorting moves the existing <tr> nodes, search and paging set
 * data-filtered-out / data-page-hidden. Row selection is native checkboxes and
 * its highlight is CSS; this only drives "select all" and the callback.
 */
function DataTableController({ defaultSorting, pageSize: initialPageSize, rangeTemplate, onSelectionChange, onSortingChange, onPageChange, }: DataTableControllerProps) {
    const ref = React.useRef<HTMLSpanElement>(null);
    const state = React.useRef({
        sorting: defaultSorting,
        page: 0,
        pageSize: initialPageSize,
        query: "",
        /** Last selection reported through onSelectionChange */
        selection: null as string | null,
    });
    const callbacks = React.useRef({
        onSelectionChange,
        onSortingChange,
        onPageChange,
    });
    callbacks.current = { onSelectionChange, onSortingChange, onPageChange };
    const applyRef = React.useRef<() => void>(() => { });
    React.useEffect(() => {
        const root = ref.current?.closest<HTMLElement>("[data-slot=data-table]");
        const table = root?.querySelector<HTMLTableElement>("[data-slot=data-table-table]");
        const tbody = table?.tBodies[0];
        if (!root || !table || !tbody)
            return;
        const s = state.current;
        const one = <E extends Element>(selector: string) => root.querySelector<E>(selector);
        const all = <E extends Element>(selector: string) => [
            ...root.querySelectorAll<E>(selector),
        ];
        const dataRows = () => [...tbody.rows].filter((row) => row.hasAttribute("data-row-id"));
        const cellValue = (row: HTMLTableRowElement, column: string) => [...row.cells].find((cell) => cell.dataset.column === column)?.dataset
            .sortValue ?? "";
        const textOf = (row: HTMLTableRowElement) => (row.textContent ?? "").toLowerCase();
        let visible: HTMLTableRowElement[] = [];
        const syncSelectAll = () => {
            const box = one<HTMLInputElement>("[data-slot=data-table-select-all]");
            if (!box)
                return;
            const boxes = visible.map((row) => row.querySelector<HTMLInputElement>("[data-row-select]"))
                .filter((input): input is HTMLInputElement => input !== null);
            const checked = boxes.filter((input) => input.checked).length;
            box.disabled = boxes.length === 0;
            box.checked = boxes.length > 0 && checked === boxes.length;
            box.indeterminate = checked > 0 && checked < boxes.length;
        };
        const syncSelection = () => {
            syncSelectAll();
            const ids = all<HTMLInputElement>("input[data-row-select]:checked").map((input) => input.closest("tr")?.dataset.rowId ?? input.value);
            for (const counter of all<HTMLElement>("[data-selected-count]")) {
                counter.textContent = `${ids.length}`;
            }
            return ids;
        };
        const emitSelection = () => {
            const ids = syncSelection();
            s.selection = ids.join("\n");
            callbacks.current.onSelectionChange?.(ids);
        };
        const apply = () => {
            if (table.getAttribute("aria-busy") === "true")
                return;
            const rows = dataRows();
            const ordered = [...rows].sort((a, b) => Number(a.dataset.index) - Number(b.dataset.index));
            const sorting = s.sorting;
            if (sorting) {
                const header = all<HTMLElement>("th[data-column]").find((th) => th.dataset.column === sorting.columnId);
                const numeric = header?.dataset.sortType === "number";
                const sign = sorting.direction === "asc" ? 1 : -1;
                ordered.sort((a, b) => {
                    const x = cellValue(a, sorting.columnId);
                    const y = cellValue(b, sorting.columnId);
                    if (x === "" || y === "")
                        return x === y ? 0 : x === "" ? 1 : -1;
                    return (sign * (numeric ? Number(x) - Number(y) : data_table_client_collator.compare(x, y)));
                });
            }
            // Move only the rows that are out of place
            ordered.forEach((row, index) => {
                const anchor = index === 0
                    ? tbody.firstElementChild
                    : ordered[index - 1].nextElementSibling;
                if (anchor !== row)
                    tbody.insertBefore(row, anchor);
            });
            const query = s.query.trim().toLowerCase();
            const matches = query ? ordered.filter((row) => textOf(row).includes(query))
                : ordered;
            const matchSet = new Set(matches);
            const size = s.pageSize > 0 ? s.pageSize : matches.length || 1;
            const pageCount = Math.max(1, Math.ceil(matches.length / size));
            s.page = Math.min(Math.max(s.page, 0), pageCount - 1);
            const from = s.page * size;
            const to = Math.min(matches.length, from + size);
            visible = matches.slice(from, to);
            const visibleSet = new Set(visible);
            for (const row of ordered) {
                row.toggleAttribute("data-filtered-out", !matchSet.has(row));
                row.toggleAttribute("data-page-hidden", matchSet.has(row) && !visibleSet.has(row));
            }
            matches.forEach((row, index) => {
                if (s.pageSize > 0)
                    row.setAttribute("aria-rowindex", `${index + 2}`);
            });
            if (s.pageSize > 0) {
                table.setAttribute("aria-rowcount", `${matches.length + 1}`);
            }
            const noMatch = one<HTMLElement>("[data-slot=data-table-no-match]");
            if (noMatch)
                noMatch.hidden = matches.length > 0 || rows.length === 0;
            for (const th of all<HTMLElement>("th[data-sort-type]")) {
                const direction = sorting && sorting.columnId === th.dataset.column
                    ? sorting.direction
                    : null;
                th.setAttribute("aria-sort", direction === "asc"
                    ? "ascending"
                    : direction === "desc"
                        ? "descending"
                        : "none");
            }
            const range = one<HTMLElement>("[data-slot=data-table-range]");
            if (range) {
                range.textContent = rangeTemplate.replace("{from}", `${matches.length === 0 ? 0 : from + 1}`)
                    .replace("{to}", `${to}`)
                    .replace("{total}", `${matches.length}`);
            }
            for (const button of all<HTMLButtonElement>("[data-page-step]")) {
                button.disabled =
                    button.dataset.pageStep === "-1"
                        ? s.page === 0
                        : s.page >= pageCount - 1;
            }
            // Rows rendered again (e.g. after loading) may carry another selection
            if (syncSelection().join("\n") !== s.selection)
                emitSelection();
        };
        applyRef.current = apply;
        const onClick = (event: MouseEvent) => {
            const target = event.target as Element | null;
            const sortButton = target?.closest<HTMLElement>("[data-sort-column]");
            if (sortButton && root.contains(sortButton)) {
                const columnId = sortButton.dataset.sortColumn ?? "";
                const current = s.sorting;
                s.sorting =
                    !current || current.columnId !== columnId
                        ? { columnId, direction: "asc" }
                        : current.direction === "asc"
                            ? { columnId, direction: "desc" }
                            : null;
                apply();
                callbacks.current.onSortingChange?.(s.sorting);
                return;
            }
            const step = target?.closest<HTMLElement>("[data-page-step]");
            if (step && root.contains(step)) {
                s.page += Number(step.dataset.pageStep);
                apply();
                callbacks.current.onPageChange?.(s.page);
                // Keep focus inside the pager when the pressed button gets disabled
                if ((step as HTMLButtonElement).disabled) {
                    one<HTMLButtonElement>("[data-page-step]:not(:disabled)")?.focus();
                }
                return;
            }
            if (target?.closest("[data-table-clear-selection]")) {
                for (const input of all<HTMLInputElement>("input[data-row-select]")) {
                    input.checked = false;
                }
                emitSelection();
            }
        };
        const onChange = (event: Event) => {
            const target = event.target as HTMLElement;
            if (target.matches("[data-slot=data-table-select-all]")) {
                const checked = (target as HTMLInputElement).checked;
                for (const row of visible) {
                    const input = row.querySelector<HTMLInputElement>("[data-row-select]");
                    if (input)
                        input.checked = checked;
                }
                emitSelection();
            }
            else if (target.matches("input[data-row-select]")) {
                emitSelection();
            }
            else if (target.matches("[data-table-page-size]")) {
                s.pageSize = Number((target as HTMLSelectElement).value);
                s.page = 0;
                apply();
                callbacks.current.onPageChange?.(0);
            }
        };
        const onInput = (event: Event) => {
            const target = event.target as HTMLElement;
            if (!target.matches("[data-table-search]"))
                return;
            s.query = (target as HTMLInputElement).value;
            s.page = 0;
            apply();
        };
        // A reset of the surrounding form clears the checkboxes without change events
        const form = root.closest("form");
        const onReset = () => requestAnimationFrame(emitSelection);
        root.addEventListener("click", onClick);
        root.addEventListener("change", onChange);
        root.addEventListener("input", onInput);
        form?.addEventListener("reset", onReset);
        if (s.selection === null)
            s.selection = syncSelection().join("\n");
        const search = one<HTMLInputElement>("[data-table-search]");
        if (search?.value)
            s.query = search.value;
        apply();
        root.setAttribute("data-dt-ready", "");
        return () => {
            root.removeEventListener("click", onClick);
            root.removeEventListener("change", onChange);
            root.removeEventListener("input", onInput);
            form?.removeEventListener("reset", onReset);
        };
    }, [rangeTemplate]);
    React.useEffect(() => {
        const root = ref.current?.closest<HTMLElement>("[data-slot=data-table]");
        const scroller = root?.querySelector<HTMLElement>("[data-slot=data-table-scroll]");
        if (!root || !scroller)
            return;
        // Overflow and edge state live in root attributes; pinned widths and
        // scrollbar sizes in CSS variables, all written only when they change
        let overflow: boolean | null = null;
        let atStart: boolean | null = null;
        let atEnd: boolean | null = null;
        const vars = new Map<string, string>();
        const setVar = (name: string, value: number) => {
            const text = `${Math.round(value)}px`;
            if (vars.get(name) === text)
                return;
            vars.set(name, text);
            root.style.setProperty(name, text);
        };
        const pinnedWidth = (selector: string) => [...scroller.querySelectorAll<HTMLElement>(selector)].reduce((sum, cell) => sum + cell.offsetWidth, 0);
        const sync = () => {
            const max = scroller.scrollWidth - scroller.clientWidth;
            const left = Math.abs(scroller.scrollLeft);
            const nextOverflow = max > 1;
            const nextStart = left <= 1;
            const nextEnd = left >= max - 1;
            if (nextOverflow !== overflow) {
                overflow = nextOverflow;
                root.toggleAttribute("data-dt-overflow", nextOverflow);
            }
            if (nextStart !== atStart) {
                atStart = nextStart;
                root.toggleAttribute("data-at-start", nextStart);
            }
            if (nextEnd !== atEnd) {
                atEnd = nextEnd;
                root.toggleAttribute("data-at-end", nextEnd);
            }
            if (!nextOverflow)
                return;
            setVar("--dt-pin-left", pinnedWidth('thead [data-pin="select"], thead [data-pin="first"]'));
            setVar("--dt-pin-right", pinnedWidth('thead [data-pin="last"]'));
            setVar("--dt-vbar", scroller.offsetWidth - scroller.clientWidth);
            setVar("--dt-hbar", scroller.offsetHeight - scroller.clientHeight);
        };
        sync();
        const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const scrollBySide = (direction: number, distance: number) => scroller.scrollBy({
            left: direction * distance,
            behavior: reduced() ? "auto" : "smooth",
        });
        const onStep = (event: MouseEvent) => {
            const button = (event.target as Element | null)?.closest<HTMLButtonElement>("[data-scroll-step]");
            if (!button || !root.contains(button))
                return;
            // The pinned columns stay in view, so a step covers 80% of the rest
            const pinned = pinnedWidth("thead [data-pin]");
            const distance = Math.max(80, (scroller.clientWidth - pinned) * 0.8);
            scrollBySide(Number(button.dataset.scrollStep), distance);
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.target !== scroller || event.altKey || event.metaKey)
                return;
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
                return;
            event.preventDefault();
            scrollBySide(event.key === "ArrowLeft" ? -1 : 1, 96);
        };
        scroller.addEventListener("scroll", sync, { passive: true });
        scroller.addEventListener("keydown", onKey);
        root.addEventListener("click", onStep);
        const observer = new ResizeObserver(sync);
        observer.observe(scroller);
        const table = scroller.querySelector("table");
        if (table)
            observer.observe(table);
        return () => {
            scroller.removeEventListener("scroll", sync);
            scroller.removeEventListener("keydown", onKey);
            root.removeEventListener("click", onStep);
            observer.disconnect();
        };
    }, []);
    // Re-apply after every render: a parent or the server may have rendered
    // other rows in their original order and page
    React.useEffect(() => {
        applyRef.current();
    });
    return <span ref={ref} hidden data-slot="data-table-controller"/>;
}


// registry/gooseui/ui/input-group.tsx
/**
 * Field with a prefix or suffix: icon, text or button. Server component, no
 * JavaScript. The group draws the border and the focus ring (:focus-within),
 * the inner input has none. Order in the DOM is the order on screen.
 *
 *   <InputGroup>
 *     <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
 *     <InputGroupInput placeholder="example.com" />
 *     <InputGroupAddon><InputGroupButton>Copy</InputGroupButton></InputGroupAddon>
 *   </InputGroup>
 */
// The native clear button of type="search" differs in every browser. Replace
// it with a muted X icon (lucide "x" as a mask), so it follows the theme.
const STYLES = `
[data-slot="input-group-control"]::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
  width: 1rem;
  height: 1rem;
  margin-inline-start: 0.5rem;
  background-color: var(--muted-foreground);
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 6 6 18M6 6l12 12'/%3E%3C/svg%3E") center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 6 6 18M6 6l12 12'/%3E%3C/svg%3E") center / contain no-repeat;
  cursor: pointer;
  opacity: 0.7;
  transition: opacity 150ms, background-color 150ms;
}
[data-slot="input-group-control"]::-webkit-search-cancel-button:hover {
  opacity: 1;
  background-color: var(--foreground);
}
/* CSS-only clear feedback: the X pops in, the placeholder fades back in */
@keyframes gooseui-input-group-pop {
  from { opacity: 0; scale: 0.4; }
}
@keyframes gooseui-input-group-placeholder {
  from { opacity: 0; translate: 0.5rem 0; }
}
[data-slot="input-group-control"]::-webkit-search-cancel-button {
  animation: gooseui-input-group-pop 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
[data-slot="input-group-control"]:placeholder-shown::placeholder {
  animation: gooseui-input-group-placeholder 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="input-group-control"]::-webkit-search-cancel-button,
  [data-slot="input-group-control"]:placeholder-shown::placeholder {
    transition: none;
    animation: none;
  }
}
`;
function InputGroup({ className, children, ...props }: React.ComponentProps<"div">) {
    return (<div role="group" data-slot="input-group" className={cn("flex h-9 w-full min-w-0 items-center rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow] dark:bg-input/30", "focus-within:border-ring focus-within:ring-[5px] focus-within:ring-ring/30 focus-within:ring-offset-2 focus-within:ring-offset-background", "has-[:user-invalid]:border-destructive has-[[aria-invalid=true]]:border-destructive has-[:user-invalid]:focus-within:ring-destructive/30 has-[[aria-invalid=true]]:focus-within:ring-destructive/30", "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50", className)} {...props}>
      <style href="gooseui-input-group" precedence="default">
        {STYLES}
      </style>
      {children}
    </div>);
}
function InputGroupAddon({ className, ...props }: React.ComponentProps<"div">) {
    return (<div data-slot="input-group-addon" className={cn("flex shrink-0 items-center gap-2 px-3 text-sm text-muted-foreground select-none has-[>button]:px-1.5 [&>svg:not([class*='size-'])]:size-4", className)} {...props}/>);
}
function InputGroupText({ className, ...props }: React.ComponentProps<"span">) {
    return (<span data-slot="input-group-text" className={cn("flex items-center gap-2 whitespace-nowrap", className)} {...props}/>);
}
function InputGroupInput({ className, type, ...props }: React.ComponentProps<"input">) {
    const inputProps = {
        type,
        "data-slot": "input-group-control",
        className: cn("h-full min-w-0 flex-1 bg-transparent px-3 py-1 text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed", "[[data-slot=input-group-addon]+&]:pl-0 [&:has(+[data-slot=input-group-addon])]:pr-0", className),
        ...props,
    };
    return <input {...inputProps}/>;
}
function InputGroupButton({ className, variant = "ghost", size = "sm", type = "button", ...props }: React.ComponentProps<typeof Button>) {
    return (<Button type={type} variant={variant} size={size} data-slot="input-group-button" className={cn("h-6 px-2 text-xs", className)} {...props}/>);
}


// registry/gooseui/ui/select.client.tsx
const subscribe = () => () => { };
/**
 * True when the browser renders a customizable select. Always false on the
 * server and during hydration: browsers with the old HTML parser drop
 * <button>, <selectedcontent> and tags inside <option>, so the rich markup
 * can only be added on the client, after hydration.
 */
function useBaseSelect() {
    return React.useSyncExternalStore(subscribe, () => CSS.supports("appearance", "base-select"), () => false);
}
/** Button with <selectedcontent>, so the closed select shows the icon of the picked option */
function SelectTrigger() {
    if (!useBaseSelect())
        return null;
    return (<button type="button" data-slot="select-trigger">
      {React.createElement("selectedcontent")}
    </button>);
}
type SelectOptionContentProps = {
    icon?: React.ReactNode;
    description?: React.ReactNode;
    children?: React.ReactNode;
};
/** Icon, label and description inside an option. Plain label text until the browser can render it */
function SelectOptionContent({ icon, description, children, }: SelectOptionContentProps) {
    if (!useBaseSelect())
        return children;
    return (<>
      {icon && (<span data-slot="select-option-icon" aria-hidden="true" className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground [&>svg]:size-4">
          {icon}
        </span>)}
      <span className="flex min-w-0 flex-col">
        <span data-slot="select-option-label">{children}</span>
        {description && (<span data-slot="select-option-description" className="text-xs font-normal text-muted-foreground">
            {description}
          </span>)}
      </span>
    </>);
}


// registry/gooseui/ui/select.tsx
// A native <select>, rendered on the server. Browsers with customizable select
// (appearance: base-select) get a fully styled picker; everything for it sits
// behind @supports, so other browsers keep the native picker styled like Input.
const select_css = `
[data-slot="select"]:has(> [data-slot="select-placeholder"]:checked) { color: var(--muted-foreground); }
@supports (appearance: base-select) {
  [data-slot="select"], [data-slot="select"]::picker(select) { appearance: base-select; }
  [data-slot="select"] { display: flex; align-items: center; gap: .5rem; padding-inline-end: .625rem; }
  [data-slot="select-wrapper"] > [data-slot="select-chevron"] { display: none; }
  [data-slot="select"] > button { display: flex; flex: 1; min-width: 0; align-items: center; padding: 0; border: 0; background: none; color: inherit; font: inherit; text-align: start; }
  [data-slot="select"] selectedcontent { display: flex; flex: 1; min-width: 0; align-items: center; gap: .5rem; overflow: hidden; white-space: nowrap; }
  [data-slot="select"] selectedcontent [data-slot="select-option-description"] { display: none; }
  [data-slot="select"] selectedcontent [data-slot="select-option-label"] { overflow: hidden; text-overflow: ellipsis; }
  [data-slot="select"]::picker-icon { content: ""; flex: none; width: 1rem; height: 1rem; margin-inline-start: auto; background: currentColor; opacity: .5; transition: rotate .2s;
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") center / contain no-repeat; }
  [data-slot="select"]:open::picker-icon { rotate: 180deg; }
  [data-slot="select"]::picker(select) {
    box-sizing: border-box; min-width: anchor-size(width); max-height: min(20rem, 60dvh); overflow-y: auto;
    margin-block: .25rem; padding: .25rem; border: 1px solid var(--border); border-radius: var(--radius);
    background: var(--popover); color: var(--popover-foreground);
    box-shadow: 0 10px 30px -10px rgb(0 0 0 / .25), 0 2px 6px -2px rgb(0 0 0 / .1);
    position-try-fallbacks: flip-block;
    opacity: 0; translate: 0 -.25rem;
    transition: opacity .15s, translate .15s, display .15s allow-discrete, overlay .15s allow-discrete;
  }
  [data-slot="select"]:open::picker(select) { opacity: 1; translate: 0 0; }
  @starting-style { [data-slot="select"]:open::picker(select) { opacity: 0; translate: 0 -.25rem; } }
  [data-slot="select"] option {
    display: flex; align-items: center; gap: .5rem; min-height: 2rem; padding: .375rem .5rem;
    border-radius: calc(var(--radius) - 2px); background: transparent; color: var(--popover-foreground);
    font-size: .875rem; font-weight: 400; cursor: default; outline: none;
  }
  [data-slot="select"] option:is(:hover, :focus-visible):not(:disabled) { background: var(--accent); color: var(--accent-foreground); }
  [data-slot="select"] option:focus-visible { box-shadow: inset 0 0 0 2px color-mix(in oklab, var(--ring) 60%, transparent); }
  [data-slot="select"] option:disabled { opacity: .5; }
  [data-slot="select"] option:checked { font-weight: 500; }
  [data-slot="select"] option::checkmark { order: 1; margin-inline-start: auto; color: var(--primary); }
  [data-slot="select"] optgroup { padding-block-start: .375rem; font-size: .75rem; font-weight: 500; color: var(--muted-foreground); }
  [data-slot="select"] optgroup + optgroup { margin-block-start: .25rem; border-block-start: 1px solid var(--border); }
  @media (prefers-reduced-motion: reduce) {
    [data-slot="select"]::picker(select), [data-slot="select"]::picker-icon { transition: none; }
  }
}
`;
const select_sizes = {
    sm: "h-8 pl-2.5 pr-8 text-base",
    md: "h-9 pl-3 pr-9 text-base",
    lg: "h-10 pl-4 pr-10 text-base",
} as const;
type SelectProps = Omit<React.ComponentProps<"select">, "value" | "defaultValue" | "size" | "multiple"> & {
    /** Selected option value (controlled, needs onChange or onValueChange) */
    value?: string;
    /** Initial value when uncontrolled */
    defaultValue?: string;
    /** Called with the new value. Works only when Select is rendered from a client component */
    onValueChange?: (value: string) => void;
    /** Text shown while nothing is selected. Adds an empty, hidden option */
    placeholder?: string;
    size?: keyof typeof select_sizes;
    /** Class for the wrapper element (width, margins) */
    wrapperClassName?: string;
};
function Select({ value, defaultValue, onValueChange, onChange, placeholder, size = "md", className, wrapperClassName, children, ...props }: SelectProps) {
    const initial = defaultValue ?? (placeholder !== undefined ? "" : undefined);
    return (<span data-slot="select-wrapper" className={cn("relative inline-flex w-full", wrapperClassName)}>
      <style href="gooseui-select" precedence="default">
        {select_css}
      </style>
      <select {...props} data-slot="select" data-size={size} {...(value !== undefined ? { value } : { defaultValue: initial })} onChange={onChange || onValueChange
            ? (event) => {
                onChange?.(event);
                onValueChange?.(event.target.value);
            }
            : undefined} className={cn("w-full min-w-0 appearance-none truncate rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow] outline-none dark:bg-input/30", "[&_option]:bg-popover [&_option]:text-popover-foreground [&_optgroup]:bg-popover [&_optgroup]:text-muted-foreground", "focus-visible:border-ring focus-visible:ring-[5px] focus-visible:ring-ring/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background", "aria-invalid:border-destructive aria-invalid:ring-destructive/30 aria-invalid:focus-visible:border-destructive", "disabled:cursor-not-allowed disabled:opacity-50", select_sizes[size], className)}>
        <SelectTrigger />
        {placeholder !== undefined && (<option value="" disabled hidden data-slot="select-placeholder">
            {placeholder}
          </option>)}
        {children}
      </select>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-slot="select-chevron" className={cn("pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 opacity-50", size === "sm" ? "right-2.5" : size === "lg" ? "right-3.5" : "right-3")}>
        <path d="m6 9 6 6 6-6"/>
      </svg>
    </span>);
}
type SelectOptionProps = Omit<React.ComponentProps<"option">, "value" | "label"> & {
    value: string;
    /** Leading icon. Shown only in browsers with customizable select */
    icon?: React.ReactNode;
    /** Secondary line under the label. Shown only in the open picker of customizable select */
    description?: React.ReactNode;
};
function SelectOption({ value, icon, description, children, ...props }: SelectOptionProps) {
    return (<option {...props} value={value} data-slot="select-option">
      {icon || description ? (<SelectOptionContent icon={icon} description={description}>
          {children}
        </SelectOptionContent>) : (children)}
    </option>);
}
type SelectGroupProps = Omit<React.ComponentProps<"optgroup">, "label"> & {
    /** Group heading */
    label: string;
};
function SelectGroup(props: SelectGroupProps) {
    return <optgroup data-slot="select-group" {...props}/>;
}


// data-table.tsx
export type { DataTableSortDirection as DataTableSortDirection, DataTableSorting as DataTableSorting };
export type DataTableColumn<T> = {
    id: string;
    header: React.ReactNode;
    /** Raw value used for the default cell and for sorting */
    accessor: (row: T) => unknown;
    /** Custom cell content. Default: the accessor value as text */
    cell?: (row: T, value: unknown) => React.ReactNode;
    sortable?: boolean;
    /** Value to sort by when the accessor value does not sort well. Numbers sort numerically, strings with a natural collator */
    sortValue?: (row: T) => string | number | Date | null | undefined;
    /** Default "right" for numeric columns, "left" otherwise */
    align?: "left" | "center" | "right";
    /** Tabular figures; aligns right unless `align` is set */
    numeric?: boolean;
    /** CSS width of the column, e.g. 160 or "12rem" */
    width?: number | string;
};
export type DataTableLabels = {
    /** Accessible name of the scroll region when there is no string caption */
    table: string;
    search: string;
    searchPlaceholder: string;
    selectAll: string;
    selectRow: string;
    rowsPerPage: React.ReactNode;
    /** `{from}`, `{to}` and `{total}` are replaced */
    range: string;
    previousPage: string;
    nextPage: string;
    scrollLeft: string;
    scrollRight: string;
    loading: string;
};
export type DataTableProps<T> = Omit<React.ComponentProps<"div">, "children" | "onChange"> & {
    columns: DataTableColumn<T>[];
    data: T[];
    getRowId: (row: T, index: number) => string;
    /** Accessible name of the table */
    caption?: React.ReactNode;
    /** Show the caption visually (it is always available to screen readers) */
    showCaption?: boolean;
    /** Sorting applied on the server; headers cycle ascending, descending, none */
    defaultSorting?: DataTableSorting;
    /** Add a checkbox column */
    selectable?: boolean;
    defaultSelectedIds?: string[];
    /** Form field name of the row checkboxes: a surrounding form receives the selected ids. Default "selected" */
    selectName?: string;
    /** Show a search field that filters rows by their text */
    searchable?: boolean;
    /**
     * Content next to the search field. Elements with `data-selection-only` show
     * only while rows are selected; the text of `data-selected-count` elements
     * becomes the number of selected rows; a click on `data-table-clear-selection`
     * clears the selection.
     */
    toolbar?: React.ReactNode;
    /** Enables pagination with this many rows per page */
    pageSize?: number;
    /** Shows a "Rows per page" select */
    pageSizeOptions?: number[];
    /** Render skeleton rows instead of data */
    loading?: boolean;
    /** Number of skeleton rows. Default 5, or the page size */
    loadingRows?: number;
    /** Content when `data` is empty */
    emptyState?: React.ReactNode;
    /** Content when the search matches nothing */
    noMatchState?: React.ReactNode;
    /** Keep the first data column (and the checkbox column) pinned while scrolling sideways. Default true */
    stickyFirstColumn?: boolean;
    /** Alternate row backgrounds */
    striped?: boolean;
    /** Pin the last column to the right edge (e.g. row actions) while scrolling sideways. Default false */
    stickyLastColumn?: boolean;
    /** Round arrow buttons on the edges of a table wider than its container; each shows only when there is something to scroll to, and not on touch screens. Default true */
    scrollButtons?: boolean;
    /** Height limit of the scroll area; needed for the sticky header to stick inside the table */
    maxHeight?: number | string;
    tableClassName?: string;
    labels?: Partial<DataTableLabels>;
    /** Client only: called with the selected row ids. In a Server Component use the form field instead */
    onSelectionChange?: (ids: string[]) => void;
    /** Client only: called after a header click */
    onSortingChange?: (sorting: DataTableSorting) => void;
    /** Client only: called with the zero-based page index */
    onPageChange?: (page: number) => void;
};
const defaultLabels: DataTableLabels = {
    table: "Table",
    search: "Search rows",
    searchPlaceholder: "Search…",
    selectAll: "Select all rows on this page",
    selectRow: "Select row",
    rowsPerPage: "Rows per page",
    range: "{from}–{to} of {total}",
    previousPage: "Previous page",
    nextPage: "Next page",
    scrollLeft: "Scroll left",
    scrollRight: "Scroll right",
    loading: "Loading rows…",
};
// The table is rendered on the server; DataTableController (client) only moves
// rows for sorting and flips data attributes for search and pagination.
// Cells carry their own opaque background (sticky cells must cover what scrolls
// under them), driven by --dt-row-bg so zebra, hover and selection apply to the
// sticky cells too. Selection highlight is pure CSS: a row with a checked box.
// Rows past the first page are hidden from the first paint when scripting is
// on, and all stay visible without JavaScript.
// The pinned column shadow fades in with a scroll-driven animation over the
// first 24px of horizontal scroll; elsewhere a static border marks the edge.
const css = `
[data-slot="data-table"] {
  --dt-bg: var(--card);
  --dt-head-bg: color-mix(in oklch, var(--muted) 40%, var(--card));
  --dt-line: color-mix(in oklch, var(--border) 60%, transparent);
  --dt-select-w: 2.75rem;
}
[data-slot="data-table-table"] { border-collapse: separate; border-spacing: 0; }
[data-slot="data-table-table"] th,
[data-slot="data-table-table"] td {
  box-shadow: inset 0 -1px 0 var(--dt-line);
}
[data-slot="data-table-table"] thead th { box-shadow: inset 0 -1px 0 var(--border); }
[data-slot="data-table-table"] tbody tr:last-child > * { box-shadow: none; }
[data-slot="data-table-table"] thead th {
  position: sticky;
  top: 0;
  z-index: 2;
  background: var(--dt-head-bg);
}

/* A thin scrollbar that stays visible (macOS hides overlay ones): WebKit and
   Chrome get a fixed-size ::-webkit-scrollbar, Firefox the standard properties */
/* A page-level scrollbar-color is inherited and makes Chrome ignore ::-webkit-scrollbar
   (macOS then falls back to hidden overlay bars), so reset it on the scroll area */
[data-slot="data-table-scroll"] { scrollbar-color: auto; scrollbar-width: auto; }
[data-slot="data-table-scroll"]::-webkit-scrollbar { width: 10px; height: 10px; }
[data-slot="data-table-scroll"]::-webkit-scrollbar-track,
[data-slot="data-table-scroll"]::-webkit-scrollbar-corner { background: transparent; }
[data-slot="data-table-scroll"]::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 9999px;
  background: color-mix(in oklch, var(--muted-foreground) 45%, transparent) padding-box;
}
[data-slot="data-table-scroll"]::-webkit-scrollbar-thumb:hover {
  background: color-mix(in oklch, var(--muted-foreground) 70%, transparent) padding-box;
}
@supports not selector(::-webkit-scrollbar) {
  [data-slot="data-table-scroll"] {
    scrollbar-width: thin;
    scrollbar-color: color-mix(in oklch, var(--muted-foreground) 45%, transparent) transparent;
  }
}

[data-filtered-out] { display: none; }
[data-dt-ready] [data-page-hidden] { display: none; }
@media (scripting: enabled) {
  [data-page-hidden] { display: none; }
}
@media (scripting: none) {
  [data-slot="data-table-pagination"],
  [data-slot="data-table-search"],
  [data-slot="data-table-select-all"],
  label:has(> [data-slot="data-table-select-all"]) { display: none; }
  [data-sort-column] { pointer-events: none; }
}

[data-slot="data-table-row"] { --dt-row-bg: var(--dt-bg); }
[data-slot="data-table-row"] > :is(td, th) { background: var(--dt-row-bg); transition: background-color 150ms; }
/* Zebra has zero specificity so hover and selection always win. Once the
   controller runs, rows hidden by search or paging are skipped */
:where([data-striped] [data-slot="data-table-row"]:nth-child(even)) {
  --dt-row-bg: color-mix(in oklch, var(--muted) 45%, var(--dt-bg));
}
@supports selector(:nth-child(1 of a)) {
  :where([data-dt-ready] [data-striped] [data-slot="data-table-row"]:nth-child(even)) {
    --dt-row-bg: var(--dt-bg);
  }
  :where([data-dt-ready] [data-striped] [data-slot="data-table-row"]:nth-child(even of [data-slot="data-table-row"]:not([data-filtered-out], [data-page-hidden]))) {
    --dt-row-bg: color-mix(in oklch, var(--muted) 45%, var(--dt-bg));
  }
  [data-dt-ready] [data-slot="data-table-table"] tbody tr:nth-last-child(1 of :not([hidden], [data-filtered-out], [data-page-hidden])) > * {
    box-shadow: none;
  }
}
[data-slot="data-table-row"]:hover {
  --dt-row-bg: color-mix(in oklch, var(--muted) 40%, var(--dt-bg));
}
[data-slot="data-table-row"]:has(input[data-row-select]:checked) {
  --dt-row-bg: var(--muted);
}
[data-slot="data-table-row"]:has(input[data-row-select]:checked):hover {
  --dt-row-bg: color-mix(in oklch, var(--foreground) 4%, var(--muted));
}

[data-slot="data-table"]:not(:has(input[data-row-select]:checked)) [data-selection-only] { display: none; }

/* Edge fades and scroll arrows: invisible until the controller finds the table
   wider than its box; each side shows only while there is more to scroll to.
   The controller writes the pinned widths and scrollbar sizes as variables. */
[data-slot="data-table-fade"],
[data-slot="data-table-arrow"] {
  position: absolute;
  z-index: 10;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 200ms, visibility 0s 200ms;
}
[data-slot="data-table-fade"] {
  top: 0;
  bottom: var(--dt-hbar, 0px);
  width: 3.5rem;
}
[data-slot="data-table-fade"][data-side="start"] {
  left: var(--dt-pin-left, 0px);
  background: linear-gradient(to right, var(--dt-bg), transparent);
}
[data-slot="data-table-fade"][data-side="end"] {
  right: calc(var(--dt-pin-right, 0px) + var(--dt-vbar, 0px));
  background: linear-gradient(to left, var(--dt-bg), transparent);
}
[data-slot="data-table-arrow"] {
  top: calc((100% - var(--dt-hbar, 0px)) / 2);
  translate: 0 -50%;
}
[data-slot="data-table-arrow"][data-side="start"] {
  left: calc(var(--dt-pin-left, 0px) + 0.5rem);
}
[data-slot="data-table-arrow"][data-side="end"] {
  right: calc(var(--dt-pin-right, 0px) + var(--dt-vbar, 0px) + 0.5rem);
}
[data-dt-overflow]:not([data-at-start]) :is([data-slot="data-table-fade"], [data-slot="data-table-arrow"])[data-side="start"],
[data-dt-overflow]:not([data-at-end]) :is([data-slot="data-table-fade"], [data-slot="data-table-arrow"])[data-side="end"] {
  opacity: 1;
  visibility: visible;
  transition: opacity 200ms, visibility 0s;
}
[data-dt-overflow]:not([data-at-start]) [data-slot="data-table-arrow"][data-side="start"],
[data-dt-overflow]:not([data-at-end]) [data-slot="data-table-arrow"][data-side="end"] {
  pointer-events: auto;
}
@media (pointer: coarse) {
  [data-slot="data-table-arrow"] { display: none; }
}

[data-sort-icon] { display: none; }
[aria-sort="none"] [data-sort-icon="none"],
[aria-sort="ascending"] [data-sort-icon="ascending"],
[aria-sort="descending"] [data-sort-icon="descending"] { display: block; }
:is([aria-sort="ascending"], [aria-sort="descending"]) [data-sort-column] { color: var(--foreground); }

[data-pin] { position: sticky; z-index: 1; }
[data-slot="data-table-table"] thead [data-pin] { z-index: 3; }
[data-pin="select"] { left: 0; }
[data-pin="first"] { left: var(--dt-pin-offset, 0px); }
[data-pin="last"] { right: 0; border-left: 1px solid var(--border); }
[data-pin-edge] { border-right: 1px solid var(--border); }

/* Shadow on the pinned last column while columns hide under it */
[data-pin="last"]::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: -10px;
  width: 10px;
  pointer-events: none;
  background: linear-gradient(to left, color-mix(in oklch, var(--foreground) 9%, transparent), transparent);
  opacity: 0;
  transition: opacity 200ms;
}
[data-dt-overflow]:not([data-at-end]) [data-pin="last"]::before { opacity: 1; }

@keyframes gooseui-dt-pin-shadow { to { opacity: 1; } }
@supports (animation-timeline: scroll()) {
  [data-pin-edge] { border-right-color: transparent; }
  [data-pin-edge]::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    right: -10px;
    width: 10px;
    pointer-events: none;
    background: linear-gradient(to right, color-mix(in oklch, var(--foreground) 9%, transparent), transparent);
    opacity: 0;
    animation: gooseui-dt-pin-shadow linear both;
    animation-timeline: scroll(nearest inline);
    animation-range: 0px 24px;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="data-table-row"] > :is(td, th) { transition: none; }
  [data-slot="data-table-fade"], [data-slot="data-table-arrow"], [data-pin="last"]::before { transition: none; }
}
`;
const collator = new Intl.Collator(undefined, {
    numeric: true,
    sensitivity: "base",
});
/** Sort key written to data-sort-value: numbers stay numbers, empty is null */
function sortKey(value: unknown): string | number | null {
    if (value === null || value === undefined || value === "")
        return null;
    if (value instanceof Date)
        return value.getTime();
    if (typeof value === "number")
        return Number.isNaN(value) ? null : value;
    if (typeof value === "boolean")
        return Number(value);
    return String(value);
}
function compareKeys(a: string | number | null, b: string | number | null) {
    if (a === null && b === null)
        return 0;
    if (a === null)
        return 1;
    if (b === null)
        return -1;
    if (typeof a === "number" && typeof b === "number")
        return a - b;
    return collator.compare(String(a), String(b));
}
function toText(value: unknown): string {
    if (value === null || value === undefined)
        return "";
    if (value instanceof Date)
        return value.toISOString().slice(0, 10);
    return String(value);
}
function fill(template: string, values: Record<string, number>) {
    return template.replace(/\{(\w+)\}/g, (match, key: string) => key in values ? String(values[key]) : match);
}
const ALIGN = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
} as const;
const SKELETON_WIDTHS = [72, 56, 84, 64, 48];
const svg = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
} as const;
function SortIcons() {
    return (<>
      <svg {...svg} data-sort-icon="none" className="size-3.5 shrink-0 text-muted-foreground/60">
        <path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>
      </svg>
      <svg {...svg} data-sort-icon="ascending" className="size-3.5 shrink-0">
        <path d="m5 12 7-7 7 7M12 19V5"/>
      </svg>
      <svg {...svg} data-sort-icon="descending" className="size-3.5 shrink-0">
        <path d="M12 5v14M19 12l-7 7-7-7"/>
      </svg>
    </>);
}
const pageButtonClass = "inline-flex size-8 cursor-pointer items-center justify-center rounded-md border bg-background text-foreground shadow-xs outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 dark:border-input dark:bg-input/30 dark:hover:bg-input/50 [&_svg]:size-4";
/**
 * Data table on a real `<table>`, rendered on the server: sortable headers,
 * sticky header and first column, checkbox row selection (highlighted by
 * CSS, submitted with a form), search, pagination, loading and empty states.
 * A small client controller adds sorting, search and paging on top.
 */
function DataTable<T>({ columns, data, getRowId, caption, showCaption = false, defaultSorting = null, selectable = false, defaultSelectedIds, selectName = "selected", searchable = false, toolbar, pageSize, pageSizeOptions, loading = false, loadingRows, emptyState = "No results.", noMatchState = "No matching rows.", stickyFirstColumn = true, striped = false, stickyLastColumn = false, scrollButtons = true, maxHeight, tableClassName, labels: labelsProp, onSelectionChange, onSortingChange, onPageChange, className, style, ...props }: DataTableProps<T>) {
    const labels = { ...defaultLabels, ...labelsProp };
    const searchId = React.useId();
    const selected = new Set(defaultSelectedIds);
    const rows = data.map((row, index) => ({
        row,
        index,
        id: getRowId(row, index),
        keys: Object.fromEntries(columns.filter((column) => column.sortable)
            .map((column) => [
            column.id,
            sortKey(column.sortValue ? column.sortValue(row) : column.accessor(row)),
        ])) as Record<string, string | number | null>,
    }));
    const numericSort = new Set(columns.filter((column) => column.sortable)
        .filter((column) => rows.every((r) => r.keys[column.id] === null || typeof r.keys[column.id] === "number"))
        .map((column) => column.id));
    const sortColumn = defaultSorting ? columns.find((c) => c.id === defaultSorting.columnId && c.sortable)
        : undefined;
    if (sortColumn && defaultSorting) {
        const sign = defaultSorting.direction === "asc" ? 1 : -1;
        rows.sort((a, b) => sign * compareKeys(a.keys[sortColumn.id], b.keys[sortColumn.id]) ||
            a.index - b.index);
    }
    const paginated = pageSize !== undefined && pageSize > 0;
    const perPage = paginated ? pageSize : rows.length;
    const columnCount = columns.length + (selectable ? 1 : 0);
    const skeletonCount = loadingRows ?? (paginated ? pageSize : 5);
    const pinFirst = stickyFirstColumn && columns.length > 0;
    const total = loading ? 0 : rows.length;
    const alignOf = (column: DataTableColumn<T>) => column.align ?? (column.numeric ? "right" : "left");
    const widthStyle = (column: DataTableColumn<T>) => column.width !== undefined
        ? { width: column.width, minWidth: column.width }
        : undefined;
    const pinLast = stickyLastColumn && columns.length > 1;
    const pinProps = (index: number) => pinFirst && index === 0
        ? { "data-pin": "first", "data-pin-edge": "" }
        : pinLast && index === columns.length - 1
            ? { "data-pin": "last" }
            : undefined;
    const rangeText = fill(labels.range, {
        from: total === 0 ? 0 : 1,
        to: Math.min(total, perPage),
        total,
    });
    return (<div data-slot="data-table" className={cn("space-y-3", className)} style={{
            "--dt-pin-offset": selectable && pinFirst ? "var(--dt-select-w)" : "0px",
            ...style,
        } as React.CSSProperties} {...props}>
      <style href="gooseui-data-table" precedence="default">
        {css}
      </style>
      <DataTableController defaultSorting={sortColumn ? defaultSorting : null} pageSize={paginated ? pageSize : 0} rangeTemplate={labels.range} rowCount={total} onSelectionChange={onSelectionChange} onSortingChange={onSortingChange} onPageChange={onPageChange}/>
      {searchable || toolbar ? (<div data-slot="data-table-toolbar" className="flex flex-wrap items-center gap-2">
          {searchable ? (<div data-slot="data-table-search" className="w-full max-w-xs">
              <label htmlFor={searchId} className="sr-only">
                {labels.search}
              </label>
              <InputGroup className="h-8">
                <InputGroupAddon className="pr-0">
                  <svg {...svg} className="size-4">
                    <circle cx="11" cy="11" r="7"/>
                    <path d="m20 20-3.5-3.5"/>
                  </svg>
                </InputGroupAddon>
                <InputGroupInput id={searchId} type="search" data-table-search="" placeholder={labels.searchPlaceholder} autoComplete="off" disabled={loading} className="pl-2 text-base"/>
              </InputGroup>
            </div>) : null}
          {toolbar}
        </div>) : null}
      <div className="overflow-hidden rounded-xl border bg-card text-card-foreground">
        <div data-slot="data-table-viewport" className="relative">
          <div data-slot="data-table-scroll" tabIndex={0} role="region" aria-label={typeof caption === "string" ? caption : labels.table} className="relative overflow-auto outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset" style={{ maxHeight }}>
            <table data-slot="data-table-table" data-striped={striped ? "" : undefined} aria-busy={loading || undefined} aria-rowcount={paginated && !loading ? total + 1 : undefined} className={cn("w-full caption-bottom text-sm", tableClassName)}>
              {caption ? (<caption className={cn(showCaption ? "px-4 py-3 text-left text-sm text-muted-foreground"
                : "sr-only")}>
                  {caption}
                </caption>) : null}
              <thead>
                <tr>
                  {selectable ? (<th scope="col" data-pin={pinFirst ? "select" : undefined} className="w-(--dt-select-w) min-w-(--dt-select-w) px-3 py-2 text-left">
                      <Checkbox size="sm" data-slot="data-table-select-all" aria-label={labels.selectAll} disabled={loading || total === 0} className="align-middle"/>
                    </th>) : null}
                  {columns.map((column, index) => {
            const direction = sortColumn?.id === column.id
                ? defaultSorting?.direction
                : undefined;
            const align = alignOf(column);
            return (<th key={column.id} scope="col" data-column={column.id} data-sort-type={column.sortable
                    ? numericSort.has(column.id)
                        ? "number"
                        : "text"
                    : undefined} aria-sort={column.sortable
                    ? direction === "asc"
                        ? "ascending"
                        : direction === "desc"
                            ? "descending"
                            : "none"
                    : undefined} className={cn("h-10 whitespace-nowrap px-3 text-xs font-medium text-muted-foreground", ALIGN[align], column.sortable && "px-2")} style={widthStyle(column)} {...pinProps(index)}>
                        {column.sortable ? (<button type="button" data-sort-column={column.id} className={cn("inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 outline-none transition-colors hover:bg-foreground/5 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50", align === "right" && "flex-row-reverse")}>
                            {column.header}
                            <SortIcons />
                          </button>) : (column.header)}
                      </th>);
        })}
                </tr>
              </thead>
              <tbody>
                {loading ? (Array.from({ length: skeletonCount }, (_, rowIndex) => (<tr key={rowIndex} data-slot="data-table-row" aria-hidden="true">
                      {selectable ? (<td data-pin={pinFirst ? "select" : undefined} className="px-3 py-3">
                          <span className="block size-4 animate-pulse rounded-[22%] bg-muted motion-reduce:animate-none"/>
                        </td>) : null}
                      {columns.map((column, index) => (<td key={column.id} className="px-3 py-3" {...pinProps(index)}>
                          <span className={cn("block h-4 animate-pulse rounded bg-muted motion-reduce:animate-none", alignOf(column) === "right" && "ml-auto", alignOf(column) === "center" && "mx-auto")} style={{
                    width: `${SKELETON_WIDTHS[(rowIndex + index) % SKELETON_WIDTHS.length]}%`,
                }}/>
                        </td>))}
                    </tr>))) : rows.length === 0 ? (<tr data-slot="data-table-empty">
                    <td colSpan={columnCount} className="px-4 py-12 text-center text-sm text-muted-foreground">
                      {emptyState}
                    </td>
                  </tr>) : (<>
                    {rows.map(({ row, id, index: dataIndex, keys }, rowIndex) => (<tr key={id} data-slot="data-table-row" data-row-id={id} data-index={dataIndex} data-page-hidden={paginated && rowIndex >= perPage ? "" : undefined} aria-rowindex={paginated ? rowIndex + 2 : undefined}>
                          {selectable ? (<td data-pin={pinFirst ? "select" : undefined} className="px-3 py-3">
                              <Checkbox size="sm" name={selectName} value={id} data-row-select="" defaultChecked={selected.has(id)} aria-label={labels.selectRow} className="align-middle"/>
                            </td>) : null}
                          {columns.map((column, index) => {
                    const value = column.accessor(row);
                    const content = column.cell
                        ? column.cell(row, value)
                        : toText(value);
                    const key = column.sortable
                        ? keys[column.id]
                        : undefined;
                    const cellProps = {
                        "data-column": column.id,
                        "data-sort-value": key === undefined ? undefined : (key ?? ""),
                        className: cn("px-3 py-3 whitespace-nowrap", ALIGN[alignOf(column)], column.numeric && "tabular-nums", index === 0 && "font-medium"),
                        ...pinProps(index),
                    };
                    return index === 0 ? (<th key={column.id} scope="row" {...cellProps}>
                                {content}
                              </th>) : (<td key={column.id} {...cellProps}>
                                {content}
                              </td>);
                })}
                        </tr>))}
                    <tr data-slot="data-table-no-match" hidden>
                      <td colSpan={columnCount} className="px-4 py-12 text-center text-sm text-muted-foreground">
                        {noMatchState}
                      </td>
                    </tr>
                  </>)}
              </tbody>
            </table>
          </div>
          <span data-slot="data-table-fade" data-side="start" aria-hidden="true"/>
          <span data-slot="data-table-fade" data-side="end" aria-hidden="true"/>
          {scrollButtons ? (<>
              {(["start", "end"] as const).map((side) => (<Button key={side} type="button" variant="outline" size="icon" data-slot="data-table-arrow" data-side={side} data-scroll-step={side === "start" ? "-1" : "1"} aria-label={side === "start" ? labels.scrollLeft : labels.scrollRight} className="size-9 rounded-full bg-background/90 shadow-md backdrop-blur-sm">
                  <svg {...svg}>
                    <path d={side === "start" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"}/>
                  </svg>
                </Button>))}
            </>) : null}
        </div>
        {loading ? (<span role="status" className="sr-only">
            {labels.loading}
          </span>) : null}
        {paginated ? (<div data-slot="data-table-pagination" className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-2.5 text-sm text-muted-foreground">
            {pageSizeOptions && pageSizeOptions.length > 0 ? (<label className="flex items-center gap-2">
                {labels.rowsPerPage}
                <Select data-table-page-size="" size="sm" defaultValue={String(pageSize)} disabled={loading} wrapperClassName="w-auto" className="min-w-16 cursor-pointer text-foreground">
                  {pageSizeOptions.map((option) => (<SelectOption key={option} value={String(option)}>
                      {option}
                    </SelectOption>))}
                </Select>
              </label>) : (<span />)}
            <div className="flex items-center gap-2">
              <span data-slot="data-table-range" aria-live="polite" className="tabular-nums">
                {rangeText}
              </span>
              <button type="button" data-page-step="-1" disabled aria-label={labels.previousPage} className={pageButtonClass}>
                <svg {...svg}>
                  <path d="m15 18-6-6 6-6"/>
                </svg>
              </button>
              <button type="button" data-page-step="1" disabled={loading || total <= perPage} aria-label={labels.nextPage} className={pageButtonClass}>
                <svg {...svg}>
                  <path d="m9 18 6-6-6-6"/>
                </svg>
              </button>
            </div>
          </div>) : null}
      </div>
    </div>);
}
export { DataTable as DataTable };

