"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { IconPlaceholder } from "@/registry/icons/icon-placeholder";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";

export type CascaderOption = {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** Shown after a leaf, for example how many products it holds. */
  count?: number;
  children?: CascaderOption[];
};

const leaves = (
  prefix: string,
  rows: [label: string, count: number][]
): CascaderOption[] =>
  rows.map(([label, count]) => ({
    id: `${prefix}-${label.toLowerCase().replaceAll(" ", "-")}`,
    label,
    count,
  }));

/** Replace with your own tree. Any depth works; three levels reads best. */
const OPTIONS: CascaderOption[] = [
  {
    id: "electronics",
    label: "Electronics",
    icon: (
      <IconPlaceholder
        lucide="Laptop"
        tabler="IconDeviceLaptop"
        hugeicons="LaptopIcon"
        phosphor="LaptopIcon"
        remixicon="RiMacbookLine"
      />
    ),
    children: [
      {
        id: "audio",
        label: "Audio",
        children: leaves("audio", [
          ["Headphones", 128],
          ["Speakers", 64],
          ["Microphones", 37],
          ["Turntables", 12],
        ]),
      },
      {
        id: "computers",
        label: "Computers",
        children: leaves("computers", [
          ["Laptops", 86],
          ["Monitors", 54],
          ["Keyboards", 71],
        ]),
      },
      {
        id: "cameras",
        label: "Cameras",
        children: leaves("cameras", [
          ["Mirrorless", 29],
          ["Lenses", 93],
          ["Tripods", 18],
        ]),
      },
    ],
  },
  {
    id: "home",
    label: "Home",
    icon: (
      <IconPlaceholder
        lucide="SofaIcon"
        tabler="IconSofa"
        hugeicons="Sofa01Icon"
        phosphor="CouchIcon"
        remixicon="RiSofaLine"
      />
    ),
    children: [
      {
        id: "furniture",
        label: "Furniture",
        children: leaves("furniture", [
          ["Sofas", 42],
          ["Desks", 57],
          ["Shelving", 33],
        ]),
      },
      {
        id: "kitchen",
        label: "Kitchen",
        children: leaves("kitchen", [
          ["Cookware", 76],
          ["Small appliances", 48],
          ["Storage", 25],
        ]),
      },
      {
        id: "lighting",
        label: "Lighting",
        children: leaves("lighting", [
          ["Lamps", 61],
          ["Bulbs", 39],
        ]),
      },
    ],
  },
  {
    id: "clothing",
    label: "Clothing",
    icon: (
      <IconPlaceholder
        lucide="ShirtIcon"
        tabler="IconShirt"
        hugeicons="TShirtIcon"
        phosphor="TShirtIcon"
        remixicon="RiTShirtLine"
      />
    ),
    children: [
      {
        id: "tops",
        label: "Tops",
        children: leaves("tops", [
          ["Shirts", 112],
          ["Knitwear", 58],
          ["T-shirts", 143],
        ]),
      },
      {
        id: "outerwear",
        label: "Outerwear",
        children: leaves("outerwear", [
          ["Jackets", 67],
          ["Coats", 31],
        ]),
      },
    ],
  },
  {
    id: "sports",
    label: "Sports",
    icon: (
      <IconPlaceholder
        lucide="DumbbellIcon"
        tabler="IconBarbell"
        hugeicons="Dumbbell01Icon"
        phosphor="BarbellIcon"
        remixicon="RiBoxingLine"
      />
    ),
    children: [
      {
        id: "fitness",
        label: "Fitness",
        children: leaves("fitness", [
          ["Weights", 44],
          ["Yoga", 52],
          ["Cardio", 19],
        ]),
      },
      {
        id: "outdoor",
        label: "Outdoor",
        children: leaves("outdoor", [
          ["Camping", 88],
          ["Cycling", 73],
          ["Climbing", 26],
        ]),
      },
    ],
  },
];

/** Every option on the way to `ids`, or an empty list when the path is broken. */
function trail(options: CascaderOption[], ids: string[]): CascaderOption[] {
  const found: CascaderOption[] = [];
  let level = options;
  for (const id of ids) {
    const option = level.find((item) => item.id === id);
    if (!option) return [];
    found.push(option);
    level = option.children ?? [];
  }
  return found;
}

/** Every leaf with the options that lead to it. */
function allLeaves(
  options: CascaderOption[],
  above: CascaderOption[] = []
): CascaderOption[][] {
  return options.flatMap((option) =>
    option.children?.length
      ? allLeaves(option.children, [...above, option])
      : [[...above, option]]
  );
}

/** How many levels the deepest branch has. */
const depthOf = (options: CascaderOption[]): number =>
  options.length
    ? 1 + Math.max(...options.map((option) => depthOf(option.children ?? [])))
    : 0;

function Path({ options }: { options: CascaderOption[] }) {
  return (
    <span className="flex min-w-0 items-center gap-1">
      {options.map((option, index) => (
        <React.Fragment key={option.id}>
          {index ? (
            <IconPlaceholder
              lucide="ChevronRight"
              tabler="IconChevronRight"
              hugeicons="ArrowRight01Icon"
              phosphor="CaretRightIcon"
              remixicon="RiArrowRightSLine"
              className="size-3.5 shrink-0 text-muted-foreground rtl:-scale-x-100 max-sm:hidden"
            />
          ) : null}
          <span
            className={cn(
              "truncate",
              index < options.length - 1 && "text-muted-foreground max-sm:hidden"
            )}
          >
            {option.label}
          </span>
        </React.Fragment>
      ))}
    </span>
  );
}

type CascaderProps = {
  id?: string;
  options: CascaderOption[];
  /** The chosen leaf as the ids that lead to it. */
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  /** Leaves offered as shortcuts under the search box, as id paths. */
  recent?: string[][];
  invalid?: boolean;
  defaultOpen?: boolean;
  "aria-describedby"?: string;
};

/**
 * Columns that drill from one level to the next. Arrow keys move within a
 * column, Right opens the next one, Left goes back and Enter picks. Typing in
 * the search box lists matching leaves from every level instead.
 */
function Cascader({
  id,
  options,
  value,
  onChange,
  placeholder = "Choose",
  recent = [],
  invalid,
  defaultOpen = false,
  "aria-describedby": describedBy,
}: CascaderProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const [path, setPath] = React.useState<string[]>(value.slice(0, -1));
  const [query, setQuery] = React.useState("");
  const panel = React.useRef<HTMLDivElement>(null);
  const search = React.useRef<HTMLInputElement>(null);
  /** Where to put focus once a newly opened column has rendered. */
  const pendingFocus = React.useRef<{ level: number; index: number } | null>(null);

  const chosen = trail(options, value);
  const opened = trail(options, path);
  const columns = [options, ...opened.map((option) => option.children ?? [])].filter(
    (column) => column.length
  );
  const depth = depthOf(options);
  const shortcuts = recent
    .map((ids) => trail(options, ids))
    .filter((route) => route.length);
  const words = query.trim().toLowerCase();
  const matches = words
    ? allLeaves(options).filter((route) =>
        route.some((option) => option.label.toLowerCase().includes(words))
      )
    : [];

  /** The item buttons of one column, in order; the phone back row is not one. */
  const itemsAt = (level: number) =>
    panel.current?.querySelectorAll<HTMLElement>(
      `[data-column="${level}"] [data-cascader-item]`
    );

  /** Move focus between rows of a column that is already on screen. */
  const focusItem = (level: number, index: number) => {
    itemsAt(level)?.[index]?.focus();
  };

  React.useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    pendingFocus.current = null;
    const items = itemsAt(pending.level);
    if (!items?.length) return;
    items[Math.min(pending.index, items.length - 1)]?.focus();
  });

  const pick = (ids: string[]) => {
    onChange(ids);
    setPath(ids.slice(0, -1));
    setQuery("");
    setOpen(false);
  };

  const enter = (level: number, option: CascaderOption, moveFocus: boolean) => {
    if (!option.children?.length) {
      pick([...path.slice(0, level), option.id]);
      return;
    }
    setPath([...path.slice(0, level), option.id]);
    if (moveFocus) pendingFocus.current = { level: level + 1, index: 0 };
  };

  /** Closes the column at `level` and focuses the row that opened it. */
  const back = (level: number) => {
    const parent = columns[level - 1] ?? [];
    setPath(path.slice(0, level - 1));
    pendingFocus.current = {
      level: level - 1,
      index: Math.max(
        parent.findIndex((item) => item.id === path[level - 1]),
        0
      ),
    };
  };

  /** Results in the search list are one flat list, not columns. */
  const searchKeys = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = panel.current?.querySelectorAll<HTMLElement>(
      "[data-cascader-search-item]"
    );
    if (!items?.length) return;
    const index = Array.from(items).indexOf(event.currentTarget as HTMLElement);
    const next = event.key === "ArrowDown" ? index + 1 : index - 1;
    if (next < 0) search.current?.focus();
    else if (next < items.length) items[next]?.focus();
  };

  /**
   * WAI-ARIA menu keys: Up and Down walk a column, Right opens the child column
   * and moves into it, Left closes it and returns to the row that opened it,
   * Home and End jump to the ends.
   */
  const keys = (level: number, index: number) => (event: React.KeyboardEvent) => {
    const column = columns[level];
    const option = column?.[index];
    if (!option) return;

    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const openKey = rtl ? "ArrowLeft" : "ArrowRight";
    const backKey = rtl ? "ArrowRight" : "ArrowLeft";

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (index < column.length - 1) focusItem(level, index + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (index > 0) focusItem(level, index - 1);
      else if (level === 0) search.current?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      focusItem(level, 0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusItem(level, column.length - 1);
    } else if (event.key === openKey && option.children?.length) {
      event.preventDefault();
      enter(level, option, true);
    } else if (event.key === backKey && level > 0) {
      event.preventDefault();
      back(level);
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setPath(value.slice(0, -1));
        else setQuery("");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className="w-full justify-between font-normal aria-invalid:border-destructive [&_svg]:text-muted-foreground"
        >
          {chosen.length ? (
            <span className="flex min-w-0 items-center gap-2">
              {chosen[0].icon}
              <Path options={chosen} />
            </span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          <IconPlaceholder
            lucide="ChevronsUpDown"
            tabler="IconSelector"
            hugeicons="UnfoldMoreIcon"
            phosphor="CaretUpDownIcon"
            remixicon="RiExpandUpDownLine"
            className="text-muted-foreground"
          />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) min-w-72 gap-0 overflow-hidden p-0 sm:min-w-144"
      >
        <InputGroup className="rounded-none border-0 border-b shadow-none has-[[data-slot=input-group-control]:focus-visible]:ring-0">
          <InputGroupAddon>
            <IconPlaceholder
              lucide="Search"
              tabler="IconSearch"
              hugeicons="Search01Icon"
              phosphor="MagnifyingGlassIcon"
              remixicon="RiSearchLine"
            />
          </InputGroupAddon>
          <InputGroupInput
            ref={search}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
              event.preventDefault();
              // A search lists flat results, so the keys enter that list.
              if (words) {
                const results = panel.current?.querySelectorAll<HTMLElement>(
                  "[data-cascader-search-item]"
                );
                if (!results?.length) return;
                const last = event.key === "ArrowUp";
                results[last ? results.length - 1 : 0]?.focus();
                return;
              }
              // Phones show one column at a time, so the ends are the visible one.
              const wide = window.matchMedia("(min-width: 40rem)").matches;
              const level = wide ? 0 : columns.length - 1;
              const column = columns[level] ?? [];
              if (!column.length) return;
              focusItem(level, event.key === "ArrowDown" ? 0 : column.length - 1);
            }}
            placeholder="Search categories"
            aria-label="Search categories"
          />
        </InputGroup>

        {shortcuts.length && !words ? (
          <div className="flex [scrollbar-width:none] items-center gap-1.5 overflow-x-auto border-b px-3 py-2">
            <span className="shrink-0 text-xs text-muted-foreground">Recent</span>
            {shortcuts.map((route) => (
              <button
                key={route.map((option) => option.id).join("/")}
                type="button"
                onClick={() => pick(route.map((option) => option.id))}
                className="h-6 shrink-0 rounded-full border px-2 text-xs font-medium outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {route.at(-1)?.label}
              </button>
            ))}
          </div>
        ) : null}

        <div ref={panel} className="h-60">
          {words ? (
            matches.length ? (
              <ul
                role="menu"
                aria-label="Matching categories"
                className="h-full overflow-y-auto p-1"
              >
                {matches.map((route) => (
                  <li key={route.map((option) => option.id).join("/")} role="none">
                    <button
                      type="button"
                      role="menuitem"
                      data-cascader-search-item
                      onClick={() => pick(route.map((option) => option.id))}
                      onKeyDown={searchKeys}
                      className="flex h-9 w-full items-center gap-2 rounded-lg px-2 text-start text-sm outline-none hover:bg-accent focus-visible:bg-accent"
                    >
                      <Path options={route} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
                <p>No category matches “{query.trim()}”</p>
                <Button variant="outline" size="sm" onClick={() => setQuery("")}>
                  Clear search
                </Button>
              </div>
            )
          ) : (
            <div
              className="grid h-full divide-x sm:grid-cols-(--columns) rtl:divide-x-reverse"
              style={
                { "--columns": `repeat(${depth}, minmax(0, 1fr))` } as React.CSSProperties
              }
            >
              {Array.from({ length: depth }, (_, level) => {
                const column = columns[level] ?? [];
                const last = level === columns.length - 1;

                return (
                  <div
                    key={level === 0 ? "root" : (path[level - 1] ?? `empty-${level}`)}
                    data-column={level}
                    className={cn(
                      "flex h-full min-h-0 min-w-0 flex-col",
                      !last && "max-sm:hidden"
                    )}
                  >
                    {level > 0 ? (
                      <button
                        type="button"
                        onClick={() => back(level)}
                        className="flex h-9 shrink-0 items-center gap-1.5 border-b px-3 text-sm font-medium outline-none hover:bg-muted/60 focus-visible:bg-muted/60 sm:hidden"
                      >
                        <IconPlaceholder
                          lucide="ChevronLeft"
                          tabler="IconChevronLeft"
                          hugeicons="ArrowLeft01Icon"
                          phosphor="CaretLeftIcon"
                          remixicon="RiArrowLeftSLine"
                          className="size-4 rtl:-scale-x-100"
                        />
                        {opened[level - 1]?.label}
                      </button>
                    ) : null}
                    <ul
                      role="menu"
                      aria-label={
                        level === 0
                          ? "Categories"
                          : (opened[level - 1]?.label ?? "Categories")
                      }
                      className="min-h-0 flex-1 overflow-y-auto p-1"
                    >
                      {column.map((option, index) => {
                        const expanded = path[level] === option.id;
                        const selected =
                          value[level] === option.id && value.length === level + 1;
                        // One tab stop per column, on the open or chosen row.
                        const tabbable = Math.max(
                          column.findIndex(
                            (item) =>
                              item.id === path[level] ||
                              (value[level] === item.id && value.length === level + 1)
                          ),
                          0
                        );

                        return (
                          <li key={option.id} role="none">
                            <button
                              type="button"
                              role="menuitem"
                              data-cascader-item
                              data-current={expanded || selected}
                              tabIndex={index === tabbable ? 0 : -1}
                              aria-haspopup={option.children?.length ? "menu" : undefined}
                              aria-expanded={
                                option.children?.length ? expanded : undefined
                              }
                              onClick={() => enter(level, option, true)}
                              onPointerEnter={(event) => {
                                // Hovering opens the next column where there is room to show it.
                                if (
                                  event.pointerType === "mouse" &&
                                  option.children?.length &&
                                  window.matchMedia("(min-width: 40rem)").matches
                                ) {
                                  enter(level, option, false);
                                }
                              }}
                              onKeyDown={keys(level, index)}
                              className={cn(
                                "flex h-9 w-full items-center gap-2 rounded-lg px-2 text-start text-sm outline-none hover:bg-accent focus-visible:bg-accent [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground",
                                (expanded || selected) && "bg-accent font-medium"
                              )}
                            >
                              {option.icon}
                              <span className="min-w-0 flex-1 truncate">
                                {option.label}
                              </span>
                              {option.children?.length ? (
                                <IconPlaceholder
                                  lucide="ChevronRight"
                                  tabler="IconChevronRight"
                                  hugeicons="ArrowRight01Icon"
                                  phosphor="CaretRightIcon"
                                  remixicon="RiArrowRightSLine"
                                  className={cn(
                                    "rtl:-scale-x-100",
                                    !expanded && "opacity-50"
                                  )}
                                />
                              ) : selected ? (
                                <IconPlaceholder
                                  lucide="Check"
                                  tabler="IconCheck"
                                  hugeicons="Tick02Icon"
                                  phosphor="CheckIcon"
                                  remixicon="RiCheckLine"
                                  className="text-foreground!"
                                />
                              ) : option.count === undefined ? null : (
                                <span className="text-xs text-muted-foreground tabular-nums">
                                  {option.count}
                                </span>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex h-9 items-center gap-4 border-t bg-muted/40 px-3 text-xs text-muted-foreground max-sm:hidden">
          <span className="flex items-center gap-1.5">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
            Move
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>→</Kbd>
            Open
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>↵</Kbd>
            Select
          </span>
          {chosen.length ? (
            <button
              type="button"
              onClick={() => {
                onChange([]);
                setPath([]);
              }}
              className="ms-auto rounded-sm font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              Clear
            </button>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}

const schema = z.object({
  name: z.string().trim().min(1, "Enter a product name"),
  category: z.array(z.string()).min(1, "Choose a category"),
  price: z
    .string()
    .trim()
    .min(1, "Enter a price")
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a price such as 48.00"),
  stock: z.string().trim().regex(/^\d+$/, "Enter a whole number"),
});

export type ProductValues = z.infer<typeof schema>;

export type Cascader1Props = {
  heading?: string;
  imageSrc?: string;
  options?: CascaderOption[];
  /** Leaves offered as shortcuts in the category menu, as id paths. */
  recent?: string[][];
  defaultValues?: Partial<ProductValues>;
  /** Opens the category menu at once. */
  defaultOpen?: boolean;
  /** Your save request; the submit button is busy until it settles. */
  onSubmit?: (values: ProductValues) => void | Promise<void>;
  /** Called with the file chosen as the product photo. Omitted, no Replace photo. */
  onPhotoChange?: (file: File) => void;
  /** Your draft request; the button is busy until it settles. Omitted, no Save draft. */
  onSaveDraft?: (values: ProductValues) => void | Promise<void>;
};

/**
 * A cascader inside the kind of form it belongs to. `Cascader` above is the
 * input: give it your tree as `options` and the chosen leaf as an id path.
 */
export function Cascader1({
  heading = "New product",
  imageSrc = "https://assets.shadcncraft.com/registry/pro-ecommerce/product-details/1.webp",
  options = OPTIONS,
  recent = [
    ["clothing", "tops", "tops-knitwear"],
    ["clothing", "outerwear", "outerwear-jackets"],
    ["sports", "fitness", "fitness-yoga"],
  ],
  defaultValues,
  defaultOpen,
  onSubmit,
  onPhotoChange,
  onSaveDraft,
}: Cascader1Props = {}) {
  const form = useForm<ProductValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      category: [],
      price: "",
      stock: "",
      ...defaultValues,
    },
  });

  const id = React.useId();
  const photo = React.useRef<HTMLInputElement>(null);
  const [saving, setSaving] = React.useState(false);
  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit?.(values);
    } catch {
      toast.error("Couldn't add the product. Try again.");
      return;
    }
    const place = trail(options, values.category).at(-1)?.label ?? "the catalogue";
    toast(`${values.name} added to ${place}`);
  });

  const saveDraft = async () => {
    const values = form.getValues();
    setSaving(true);
    try {
      await onSaveDraft?.(values);
      toast(`${values.name || "Product"} saved as a draft`);
    } catch {
      toast.error("Couldn't save the draft. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl font-medium">{heading}</CardTitle>
      </CardHeader>
      <form onSubmit={submit} noValidate className="contents">
        <CardContent>
          <FieldGroup>
            <div className="flex items-start gap-4">
              <img
                src={imageSrc}
                alt=""
                className="size-20 shrink-0 rounded-xl border object-cover"
              />
              <div className="flex flex-col items-start gap-2">
                {onPhotoChange ? (
                  <>
                    <input
                      ref={photo}
                      type="file"
                      accept="image/*"
                      aria-hidden="true"
                      tabIndex={-1}
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) onPhotoChange(file);
                        event.target.value = "";
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => photo.current?.click()}
                    >
                      <IconPlaceholder
                        lucide="Upload"
                        tabler="IconUpload"
                        hugeicons="Upload04Icon"
                        phosphor="UploadSimpleIcon"
                        remixicon="RiUpload2Line"
                        data-icon="inline-start"
                      />
                      Replace photo
                    </Button>
                  </>
                ) : null}
                <p className="text-xs text-muted-foreground">
                  JPG or PNG, 1200 px or wider
                </p>
              </div>
            </div>
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid || undefined}>
                  <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
                  <Input
                    {...field}
                    id={`${id}-name`}
                    autoComplete="off"
                    aria-invalid={fieldState.invalid || undefined}
                    aria-describedby={fieldState.error ? `${id}-name-error` : undefined}
                  />
                  <FieldError id={`${id}-name-error`} errors={[fieldState.error]} />
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="category"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid || undefined}>
                  <FieldLabel htmlFor={`${id}-category`}>Category</FieldLabel>
                  <Cascader
                    id={`${id}-category`}
                    aria-describedby={
                      fieldState.error ? `${id}-category-error` : undefined
                    }
                    options={options}
                    recent={recent}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Choose a category"
                    invalid={fieldState.invalid}
                    defaultOpen={defaultOpen}
                  />
                  <FieldError id={`${id}-category-error`} errors={[fieldState.error]} />
                </Field>
              )}
            />
            <div className="grid grid-cols-2 items-start gap-4">
              <Controller
                control={form.control}
                name="price"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid || undefined}>
                    <FieldLabel htmlFor={`${id}-price`}>Price</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon>
                        <InputGroupText>$</InputGroupText>
                      </InputGroupAddon>
                      <InputGroupInput
                        {...field}
                        id={`${id}-price`}
                        dir="ltr"
                        inputMode="decimal"
                        autoComplete="off"
                        aria-invalid={fieldState.invalid || undefined}
                        aria-describedby={
                          fieldState.error ? `${id}-price-error` : undefined
                        }
                      />
                    </InputGroup>
                    <FieldError id={`${id}-price-error`} errors={[fieldState.error]} />
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="stock"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid || undefined}>
                    <FieldLabel htmlFor={`${id}-stock`}>In stock</FieldLabel>
                    <Input
                      {...field}
                      id={`${id}-stock`}
                      dir="ltr"
                      inputMode="numeric"
                      autoComplete="off"
                      aria-invalid={fieldState.invalid || undefined}
                      aria-describedby={
                        fieldState.error ? `${id}-stock-error` : undefined
                      }
                    />
                    <FieldError id={`${id}-stock-error`} errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </div>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          {onSaveDraft ? (
            <Button
              type="button"
              variant="outline"
              aria-busy={saving}
              onClick={() => void saveDraft()}
            >
              {saving ? <Spinner aria-hidden /> : null}
              {saving ? "Saving" : "Save draft"}
            </Button>
          ) : null}
          <Button type="submit" aria-busy={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? <Spinner aria-hidden /> : null}
            {form.formState.isSubmitting ? "Adding" : "Add product"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
