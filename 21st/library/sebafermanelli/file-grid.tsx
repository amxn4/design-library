"use client";

import * as React from "react";
import { EllipsisIcon, FileIcon, FolderIcon } from "lucide-react";

import type { AccessibleName } from "./file-grid-utils/accessible-name";
import {
  isToggleModifier,
  useSelection,
  type SelectionProps,
} from "./file-grid-utils/selection";
import { cn } from "./file-grid-utils/utils";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuTrigger,
} from "./file-grid-utils/context-menu";

type FileGridItem = {
  id: string;
  name: string;
  kind?: React.ReactNode;
  thumbnail?: React.ReactNode;
  folder?: boolean;
  disabled?: boolean;
};

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

type FileGridPropsBase = Omit<
  React.ComponentProps<"div">,
  "children" | "defaultValue" | "onSelect"
> & {
  items: FileGridItem[];
  onOpen?: (item: FileGridItem) => void;
  menu?: (item: FileGridItem, selected: FileGridItem[]) => React.ReactNode;
};

function openMenuAt(element: HTMLElement, x: number, y: number) {
  element.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: Math.round(x),
      clientY: Math.round(y),
    }),
  );
}

function FileGrid({
  className,
  items,
  selectionMode,
  selected: selectedProp,
  defaultSelected,
  onSelectedChange,
  onOpen,
  menu,
  onKeyDown: onKeyDownProp,
  ...props
}: FileGridProps) {
  const selection = useSelection<FileGridItem>(
    {
      selectionMode,
      selected: selectedProp,
      defaultSelected,
      onSelectedChange,
    } as SelectionProps<FileGridItem>,
    (id) => items.find((item) => item.id === id),
  );
  const [focused, setFocused] = React.useState<string | null>(null);

  React.useEffect(() => {
    const exists = new Set(items.map((item) => item.id));
    selection.prune((id) => exists.has(id));
  });

  const refs = React.useRef(new Map<string, HTMLDivElement>());
  const refCallbacks = React.useRef(
    new Map<string, (element: HTMLDivElement | null) => void>(),
  );
  const refFor = (id: string) => {
    let callback = refCallbacks.current.get(id);
    if (!callback) {
      callback = (element) => {
        if (element) refs.current.set(id, element);
        else {
          refs.current.delete(id);
          refCallbacks.current.delete(id);
        }
      };
      refCallbacks.current.set(id, callback);
    }
    return callback;
  };
  const [target, setTarget] = React.useState<{
    item: FileGridItem;
    index: number;
    selected: FileGridItem[];
  } | null>(null);
  const typed = React.useRef({ text: "", at: 0 });

  const tabStop =
    (focused != null && items.some((item) => item.id === focused) && focused) ||
    items.find((item) => selection.isSelected(item.id))?.id ||
    items[0]?.id;

  const select = (item: FileGridItem) => {
    if (item.disabled) return;
    selection.only(item);
  };

  const moveTo = (item: FileGridItem | undefined, extend = false) => {
    if (!item) return;
    const from = focused ?? item.id;
    setFocused(item.id);
    if (!selection.multiple) select(item);
    else if (extend) selection.extend(item, items, from);
    else selection.anchorAt(item.id);
    refs.current.get(item.id)?.focus();
  };

  const onItemClick = (event: React.MouseEvent, item: FileGridItem) => {
    const from = focused ?? item.id;
    setFocused(item.id);
    if (item.disabled) return;
    if (selection.multiple && event.shiftKey)
      selection.extend(item, items, from);
    else if (selection.multiple && isToggleModifier(event))
      selection.toggle(item, items);
    else selection.only(item);
  };

  const prepareMenu = (item: FileGridItem, choose = true) => {
    const inSelection = selection.multiple && selection.isSelected(item.id);
    if (choose) chooseForMenu(item);
    setTarget({
      item,
      index: items.findIndex((candidate) => candidate.id === item.id),
      selected: inSelection
        ? items.filter((candidate) => selection.isSelected(candidate.id))
        : [item],
    });
  };
  const chooseForMenu = (item: FileGridItem) => {
    setFocused(item.id);
    if (
      !(selection.multiple
        ? selection.isSelected(item.id)
        : selection.ids[0] === item.id)
    )
      selection.only(item);
  };

  const menuReturnFocus = () => {
    if (!target) return true;
    const own = refs.current.get(target.item.id);
    if (own) return own;
    const neighbor = items[Math.min(target.index, items.length - 1)];
    return (
      (neighbor && refs.current.get(neighbor.id)) ||
      (tabStop && refs.current.get(tabStop)) ||
      true
    );
  };

  const rowStep = (index: number, direction: 1 | -1) => {
    const top = (i: number) =>
      refs.current.get(items[i]!.id)?.getBoundingClientRect().top ?? 0;
    const left = (i: number) =>
      refs.current.get(items[i]!.id)?.getBoundingClientRect().left ?? 0;
    const here = { top: top(index), left: left(index) };
    let target: number | undefined;
    for (
      let i = index + direction;
      i >= 0 && i < items.length;
      i += direction
    ) {
      if (top(i) === here.top) continue;
      if (target !== undefined && top(i) !== top(target)) break;
      if (
        target === undefined ||
        Math.abs(left(i) - here.left) < Math.abs(left(target) - here.left)
      )
        target = i;
    }
    return target;
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDownProp?.(event);
    if (event.defaultPrevented) return;
    const index = items.findIndex((item) => item.id === tabStop);
    const item = items[index];
    if (!item) return;
    if (
      menu &&
      (event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey))
    ) {
      event.preventDefault();
      const element = refs.current.get(item.id);
      if (element && !item.disabled) {
        const rect = element.getBoundingClientRect();
        openMenuAt(element, rect.left + 8, rect.top + 8);
      }
      return;
    }
    if (
      selection.multiple &&
      isToggleModifier(event) &&
      event.key.toLowerCase() === "a"
    ) {
      event.preventDefault();
      selection.all(items);
      return;
    }
    let next: number | undefined;
    const forward =
      event.currentTarget.closest("[dir]")?.getAttribute("dir") === "rtl"
        ? -1
        : 1;
    switch (event.key) {
      case "ArrowRight":
        next = index + forward;
        break;
      case "ArrowLeft":
        next = index - forward;
        break;
      case "ArrowDown":
        next = rowStep(index, 1);
        break;
      case "ArrowUp":
        next = rowStep(index, -1);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = items.length - 1;
        break;
      case "Enter":
        if (!item.disabled) onOpen?.(item);
        break;
      case " ":
        if (!item.disabled) selection.toggle(item, items);
        break;
      default: {
        if (
          event.key.length !== 1 ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey
        )
          return;
        const now = Date.now();
        let text =
          (now - typed.current.at > 500 ? "" : typed.current.text) +
          normalize(event.key);
        typed.current = { text, at: now };
        if (text.length > 1 && [...text].every((char) => char === text[0]))
          text = text[0]!;
        const ordered = [
          ...items.slice(index + (text.length === 1 ? 1 : 0)),
          ...items.slice(0, index + 1),
        ];
        const found = ordered.find((candidate) =>
          normalize(candidate.name).startsWith(text),
        );
        if (found) next = items.indexOf(found);
      }
    }
    event.preventDefault();
    if (next !== undefined)
      moveTo(items[next], event.shiftKey && event.key.length > 1);
  };

  const grid = (
    <div
      data-slot="file-grid"
      role="listbox"
      aria-multiselectable={selection.multiple || undefined}
      onKeyDown={onKeyDown}
      onContextMenu={(event) => {
        if (!(event.target as Element).closest("[role=option]"))
          event.stopPropagation();
      }}
      onTouchStart={
        menu
          ? (event) => {
              if (
                !(event.target as Element).closest(
                  "[role=option]:not([aria-disabled])",
                )
              )
                event.stopPropagation();
            }
          : undefined
      }
      className="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-2 gap-y-4 outline-none"
      {...props}
    >
      {items.map((item) => {
        const isSelected = selection.isSelected(item.id);
        return (
          <div
            key={item.id}
            ref={refFor(item.id)}
            role="option"
            aria-selected={isSelected}
            aria-disabled={item.disabled || undefined}
            aria-keyshortcuts={
              menu && !item.disabled ? "Shift+F10 ContextMenu" : undefined
            }
            tabIndex={item.id === tabStop ? 0 : -1}
            data-state={isSelected ? "selected" : undefined}
            onFocus={() => setFocused(item.id)}
            onClick={(event) => onItemClick(event, item)}
            onDoubleClick={() => !item.disabled && onOpen?.(item)}
            onContextMenu={(event) => {
              if (item.disabled) {
                event.preventDefault();
                event.stopPropagation();
              } else if (menu) prepareMenu(item);
            }}
            onTouchStart={
              menu && !item.disabled
                ? () => prepareMenu(item, false)
                : undefined
            }
            className={cn(
              "group/selectable relative flex min-w-0 cursor-default flex-col items-center gap-1 rounded-menu p-1.5 pb-2 outline-none select-none hover:bg-fill-1 focus-visible:focus-ring aria-disabled:opacity-40 aria-disabled:hover:bg-transparent",
              "data-[state=selected]:bg-selection-inactive data-[state=selected]:inset-ring-2 data-[state=selected]:inset-ring-selection-border data-[state=selected]:focus-visible:inset-ring-4",
            )}
          >
            <div
              data-slot="file-grid-thumbnail"
              className={cn(
                "relative flex size-24 items-center justify-center p-2",
                "[&>img]:max-h-full [&>img]:max-w-full [&>img]:rounded-tag [&>img]:object-contain [&>img]:shadow-thumbnail",
              )}
            >
              {item.thumbnail ??
                (item.folder ? (
                  <FolderIcon
                    aria-hidden="true"
                    className="size-14 fill-brand-700/20 text-brand-900"
                    strokeWidth={1.25}
                  />
                ) : (
                  <FileIcon
                    aria-hidden="true"
                    className="size-14 text-label-secondary"
                    strokeWidth={1.25}
                  />
                ))}
            </div>
            {menu && !item.disabled && (
              <span
                data-slot="file-grid-more"
                aria-hidden="true"
                className="absolute end-1.5 top-1.5 opacity-0 transition-opacity group-hover/selectable:opacity-100 group-focus/selectable:opacity-100 motion-reduce:transition-none"
              >
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseDown={(event) => event.preventDefault()}
                  onDoubleClick={(event) => event.stopPropagation()}
                  onClick={(event) => {
                    event.stopPropagation();
                    const rect = event.currentTarget.getBoundingClientRect();
                    openMenuAt(event.currentTarget, rect.left, rect.bottom + 4);
                  }}
                  className="flex size-6 items-center justify-center rounded-full bg-fill-3 text-label transition-control hover:bg-fill-2"
                >
                  <EllipsisIcon className="size-4" />
                </button>
              </span>
            )}
            <span className="line-clamp-2 max-w-full px-1.5 text-center text-callout break-words text-label">
              {item.name}
            </span>
            {item.kind != null && (
              <span className="text-footnote text-label-secondary">
                {item.kind}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );

  if (!menu) {
    return (
      <div data-slot="file-grid-container" className={cn("w-full", className)}>
        {grid}
      </div>
    );
  }
  return (
    <ContextMenu
      onOpenChange={(open) => {
        if (open && target) chooseForMenu(target.item);
      }}
    >
      <ContextMenuTrigger
        data-slot="file-grid-container"
        focusable={false}
        className={cn("w-full rounded-none", className)}
      >
        {grid}
      </ContextMenuTrigger>
      <ContextMenuContent finalFocus={menuReturnFocus}>
        {target && menu(target.item, target.selected)}
      </ContextMenuContent>
    </ContextMenu>
  );
}

type FileGridProps = FileGridPropsBase &
  SelectionProps<FileGridItem> &
  AccessibleName;

export { FileGrid, type FileGridItem, type FileGridProps };
export default FileGrid;
