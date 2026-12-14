"use client"

import { ArrowUpIcon, ChevronRightIcon, Loader2Icon, XIcon } from "lucide-react"
import * as React from "react"
import React, { createContext, createElement, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type Context, type FormEvent, type KeyboardEvent, type MouseEvent, type ReactElement, type ReactNode, type RefObject } from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { createPortal } from "react-dom"
import { Autocomplete as AutocompletePrimitive } from "@base-ui/react/autocomplete"
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area"
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { useDirection } from "@base-ui/react/direction-provider"
import { Drawer as DrawerPrimitive } from "@base-ui/react/drawer"
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"

// ---- inlined from registry/default/ui/spinner.tsx ----
export function Spinner({
  className,
  ...props
}: React.ComponentProps<typeof Loader2Icon>): React.ReactElement {
  return (
    <Loader2Icon
      aria-label="Loading"
      className={cn("animate-spin", className)}
      role="status"
      {...props}
    />
  );
}

// ---- inlined from registry/default/ui/button.tsx ----
export const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border font-medium text-base outline-none transition-shadow before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-64 data-loading:select-none data-loading:text-transparent sm:text-sm [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-9 px-[calc(--spacing(3)-1px)] sm:h-8",
        icon: "size-9 sm:size-8",
        "icon-lg": "size-10 sm:size-9",
        "icon-sm": "size-8 sm:size-7",
        "icon-xl":
          "size-11 sm:size-10 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
        "icon-xs":
          "size-7 rounded-md before:rounded-[calc(var(--radius-md)-1px)] sm:size-6 not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-4 sm:not-in-data-[slot=input-group]:[&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 px-[calc(--spacing(3.5)-1px)] sm:h-9",
        sm: "h-8 gap-1.5 px-[calc(--spacing(2.5)-1px)] sm:h-7",
        xl: "h-11 px-[calc(--spacing(4)-1px)] text-lg sm:h-10 sm:text-base [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
        xs: "h-7 gap-1 rounded-md px-[calc(--spacing(2)-1px)] text-sm before:rounded-[calc(var(--radius-md)-1px)] sm:h-6 sm:text-xs [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5",
      },
      variant: {
        default:
          "not-disabled:inset-shadow-[0_1px_--theme(--color-white/16%)] border-primary bg-primary text-primary-foreground shadow-primary/24 shadow-xs hover:bg-primary/90 data-pressed:bg-primary/90 *:data-[slot=button-loading-indicator]:text-primary-foreground [:active,[data-pressed]]:inset-shadow-[0_1px_--theme(--color-black/8%)] [:disabled,:active,[data-pressed]]:shadow-none",
        destructive:
          "not-disabled:inset-shadow-[0_1px_--theme(--color-white/16%)] border-destructive bg-destructive text-white shadow-destructive/24 shadow-xs hover:bg-destructive/90 data-pressed:bg-destructive/90 *:data-[slot=button-loading-indicator]:text-white [:active,[data-pressed]]:inset-shadow-[0_1px_--theme(--color-black/8%)] [:disabled,:active,[data-pressed]]:shadow-none",
        "destructive-outline":
          "border-input bg-popover not-dark:bg-clip-padding text-destructive-foreground shadow-xs/5 not-disabled:not-active:not-data-pressed:before:shadow-[0_1px_--theme(--color-black/4%)] hover:border-destructive/32 hover:bg-destructive/4 data-pressed:border-destructive/32 data-pressed:bg-destructive/4 *:data-[slot=button-loading-indicator]:text-foreground dark:bg-input/32 dark:not-disabled:before:shadow-[0_-1px_--theme(--color-white/2%)] dark:not-disabled:not-active:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/6%)] [:disabled,:active,[data-pressed]]:shadow-none",
        ghost:
          "border-transparent text-foreground hover:bg-accent data-pressed:bg-accent *:data-[slot=button-loading-indicator]:text-foreground",
        link: "border-transparent text-foreground underline-offset-4 hover:underline data-pressed:underline *:data-[slot=button-loading-indicator]:text-foreground",
        outline:
          "border-input bg-popover not-dark:bg-clip-padding text-foreground shadow-xs/5 not-disabled:not-active:not-data-pressed:before:shadow-[0_1px_--theme(--color-black/4%)] hover:bg-accent/50 data-pressed:bg-accent/50 *:data-[slot=button-loading-indicator]:text-foreground dark:bg-input/32 dark:data-pressed:bg-input/64 dark:hover:bg-input/64 dark:not-disabled:before:shadow-[0_-1px_--theme(--color-white/2%)] dark:not-disabled:not-active:not-data-pressed:before:shadow-[0_-1px_--theme(--color-white/6%)] [:disabled,:active,[data-pressed]]:shadow-none",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/90 data-pressed:bg-secondary/90 *:data-[slot=button-loading-indicator]:text-secondary-foreground [:active,[data-pressed]]:bg-secondary/80",
      },
    },
  },
);

export interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  render,
  children,
  loading = false,
  disabled: disabledProp,
  ...props
}: ButtonProps): React.ReactElement {
  const isDisabled: boolean = Boolean(loading || disabledProp);
  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] =
    render ? undefined : "button";

  const defaultProps = {
    children: (
      <>
        {children}
        {loading && (
          <Spinner
            className="pointer-events-none absolute"
            data-slot="button-loading-indicator"
          />
        )}
      </>
    ),
    className: cn(buttonVariants({ className, size, variant })),
    "aria-disabled": loading || undefined,
    "data-loading": loading ? "" : undefined,
    "data-slot": "button",
    disabled: isDisabled,
    type: typeValue,
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  });
}

// ---- inlined from registry/default/lib/composer-query.ts ----
export function getComposerQuery(
  text: string,
  caret: number,
  triggers: readonly string[],
): {
  character: string;
  text: string;
  start: number;
  end: number;
  spaceAfter: boolean;
} | null {
  let start = -1;
  let character = "";
  for (const trigger of triggers) {
    if (!trigger || trigger.length > caret) continue;
    const index = text.lastIndexOf(trigger, caret - trigger.length);
    if (index > start) {
      start = index;
      character = trigger;
    }
  }
  if (start < 0 || (start > 0 && !/\s/u.test(text.charAt(start - 1))))
    return null;

  const beforeCaret = text.slice(start + character.length, caret);
  if (/^\s/u.test(beforeCaret)) return null;
  if (!/^[\p{L}\p{M}\p{N}\p{Zs}_.’'+-]*$/u.test(beforeCaret)) return null;

  // Complete the word at the caret without consuming subsequent prose.
  const suffix =
    /^[\p{L}\p{M}\p{N}_.’'+-]*/u.exec(text.slice(caret))?.[0] ?? "";
  return {
    character,
    text: (beforeCaret + suffix).replace(/\p{Zs}+/gu, " ").trim(),
    start,
    end: caret + suffix.length,
    spaceAfter: !suffix && /\p{Zs}$/u.test(beforeCaret),
  };
}

export function continuesPastQuery(label: string, query: string): boolean {
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/\s+/gu, " ")
      .toLocaleLowerCase();
  return ` ${normalize(label)}`.includes(` ${normalize(query)} `);
}

// ---- inlined from registry/default/lib/composer-document.ts ----
type ComposerPart =
  | { type: "text"; text: string }
  | {
      type: "mention" | "action";
      id: string;
      label: string;
      trigger: string;
      kind?: string;
      data?: string;
      text?: string;
    };

type ComposerValue = readonly ComposerPart[];
type ComposerTokenPart = Exclude<ComposerPart, { type: "text" }>;

type ComposerItemValue = {
  id: string;
  label: string;
  disabled?: boolean;
  description?: string;
  icon?: ReactNode;
  type?: "mention" | "action" | "text";
  kind?: string;
  data?: string;
  text?: string;
};

type ComposerTrigger = {
  character: string;
  items: readonly ComposerItemValue[];
  status?: "ready" | "loading" | "error";
  itemsFor?: string;
  queryKey?: string;
  showEmpty?: boolean;
  maxQueryLength?: number;
  filter?: ((item: ComposerItemValue, query: string) => boolean) | null;
};

type ComposerQuery = { character: string; text: string; key: string };

const queryNodeIds = new WeakMap<Text, number>();
let nextQueryNodeId = 0;

type ActiveQuery = ComposerQuery & {
  node: Text;
  start: number;
  end: number;
  spaceAfter: boolean;
};

function pushText(parts: ComposerPart[], text: string): void {
  if (!text) return;
  const previous = parts[parts.length - 1];
  if (previous?.type === "text") previous.text += text;
  else parts.push({ type: "text", text });
}

function readValue(
  root: HTMLElement,
  ignoreTrailingPlaceholder = true,
): ComposerValue {
  if (root instanceof HTMLTextAreaElement) {
    return root.value ? [{ type: "text", text: root.value }] : [];
  }
  const parts: ComposerPart[] = [];
  function children(parent: HTMLElement): void {
    const nodes = Array.from(parent.childNodes);
    for (const [index, node] of nodes.entries()) {
      if (node instanceof Text) {
        pushText(parts, node.data);
        continue;
      }
      if (!(node instanceof HTMLElement)) continue;
      const tokenType = node.dataset.composerToken;
      if (tokenType === "mention" || tokenType === "action") {
        parts.push({
          type: tokenType,
          id: node.dataset.id ?? "",
          label: node.dataset.label ?? "",
          trigger: node.dataset.trigger ?? "@",
          ...(node.dataset.kind ? { kind: node.dataset.kind } : {}),
          ...(node.dataset.data !== undefined
            ? { data: node.dataset.data }
            : {}),
          ...(node.dataset.text !== undefined
            ? { text: node.dataset.text }
            : {}),
        });
      } else if (node.tagName === "BR") {
        if (node.hasAttribute("data-composer-placeholder")) continue;
        // Browsers end empty lines with a placeholder BR, which is not another newline.
        if (!ignoreTrailingPlaceholder || index !== nodes.length - 1)
          pushText(parts, "\n");
      } else {
        const isBlock = node.tagName === "DIV" || node.tagName === "P";
        if (
          isBlock &&
          index > 0 &&
          !(nodes[index - 1] instanceof HTMLBRElement)
        )
          pushText(parts, "\n");
        children(node);
        if (isBlock && index < nodes.length - 1) {
          const next = nodes[index + 1];
          if (
            !(
              next instanceof HTMLElement &&
              (next.tagName === "DIV" || next.tagName === "P")
            )
          )
            pushText(parts, "\n");
        }
      }
    }
  }
  children(root);
  return parts;
}

function normalizeValue(value: ComposerValue): ComposerValue {
  const parts: ComposerPart[] = [];
  for (const part of value) {
    if (part.type === "text") pushText(parts, part.text);
    else parts.push(part);
  }
  return parts;
}

function equalValue(left: ComposerValue, right: ComposerValue): boolean {
  const a = normalizeValue(left);
  const b = normalizeValue(right);
  return (
    a.length === b.length &&
    a.every((part, index) => {
      const other = b[index];
      if (part.type === "text")
        return other?.type === "text" && part.text === other.text;
      return (
        other?.type !== "text" &&
        other?.type === part.type &&
        other.id === part.id &&
        other.label === part.label &&
        other.trigger === part.trigger &&
        other.kind === part.kind &&
        other.data === part.data &&
        other.text === part.text
      );
    })
  );
}

function getComposerText(value: ComposerValue): string {
  return value
    .map((part) =>
      part.type === "text"
        ? part.text
        : (part.text ?? `${part.trigger}${part.label}`),
    )
    .join("");
}

function createToken(part: ComposerTokenPart): HTMLSpanElement {
  const token = document.createElement("span");
  token.dataset.composerToken = part.type;
  token.dataset.id = part.id;
  token.dataset.label = part.label;
  token.dataset.trigger = part.trigger;
  if (part.kind) token.dataset.kind = part.kind;
  if (part.data !== undefined) token.dataset.data = part.data;
  if (part.text !== undefined) token.dataset.text = part.text;
  token.contentEditable = "false";
  const fallback = document.createElement("span");
  fallback.dataset.slot = "composer-token-fallback";
  fallback.textContent = part.text ?? `${part.trigger}${part.label}`;
  const renderer = document.createElement("span");
  renderer.dataset.slot = "composer-token-renderer";
  token.append(fallback, renderer);
  return token;
}

function writeValue(root: HTMLElement, value: ComposerValue): void {
  if (root instanceof HTMLTextAreaElement) {
    root.value = getComposerText(value);
    return;
  }
  const fragment = document.createDocumentFragment();
  for (const part of value) {
    if (part.type !== "text") fragment.append(createToken(part));
    else if (part.text) fragment.append(document.createTextNode(part.text));
  }
  if (getComposerText(value).endsWith("\n")) {
    const placeholder = document.createElement("br");
    placeholder.dataset.composerPlaceholder = "";
    fragment.append(placeholder);
  }
  root.replaceChildren(fragment);
}

function insertPlainText(root: HTMLElement, text: string): void {
  const selection = window.getSelection();
  if (
    !selection?.rangeCount ||
    !root.contains(selection.anchorNode) ||
    !root.contains(selection.focusNode)
  )
    return;
  const range = selection.getRangeAt(0);
  range.deleteContents();
  const node = document.createTextNode(text.replace(/\r\n?/g, "\n"));
  range.insertNode(node);
  range.setStart(node, node.length);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
}

function placeCaretAfterToken(
  root: HTMLElement,
  selection: Selection | null,
): void {
  if (!selection?.rangeCount) return;
  const range = selection.getRangeAt(0);
  if (!range.collapsed) return;
  const anchor = selection.anchorNode;
  const token = (
    anchor instanceof Element ? anchor : anchor?.parentElement
  )?.closest("[data-composer-token]");
  if (token && root.contains(token)) {
    const next = token.nextSibling;
    if (next instanceof Text && /^\s/u.test(next.data)) {
      selection.collapse(next, 1);
    } else if (token.parentNode) {
      selection.collapse(
        token.parentNode,
        Array.from(token.parentNode.childNodes).indexOf(token) + 1,
      );
    }
    return;
  }
  const { startContainer, startOffset } = range;
  if (startContainer instanceof Text) {
    if (/^\s/u.test(startContainer.data.slice(startOffset)))
      selection.collapse(startContainer, startOffset + 1);
  } else {
    const next = startContainer.childNodes[startOffset];
    if (next instanceof Text && /^\s/u.test(next.data))
      selection.collapse(next, 1);
  }
}

function currentQuery(
  root: HTMLElement,
  triggers: readonly ComposerTrigger[],
): ActiveQuery | null {
  const selection = window.getSelection();
  if (!selection?.isCollapsed || !root.contains(selection.anchorNode))
    return null;
  const node = selection.anchorNode;
  if (
    !(node instanceof Text) ||
    node.parentElement?.closest("[data-composer-token]")
  )
    return null;
  let caret = selection.anchorOffset;
  let merged = false;
  // Paste and token deletion can leave one query split across adjacent text nodes.
  while (node.previousSibling instanceof Text) {
    const previous = node.previousSibling;
    caret += previous.length;
    node.insertData(0, previous.data);
    previous.remove();
    merged = true;
  }
  while (node.nextSibling instanceof Text) {
    const next = node.nextSibling;
    node.appendData(next.data);
    next.remove();
    merged = true;
  }
  if (merged) selection.collapse(node, caret);
  const query = getComposerQuery(
    node.data,
    caret,
    triggers.map((trigger) => trigger.character),
  );
  if (
    !query ||
    query.text.length >
      (triggers.find((trigger) => trigger.character === query.character)
        ?.maxQueryLength ?? Number.POSITIVE_INFINITY)
  )
    return null;
  if (
    query.start === 0 &&
    node.previousSibling?.textContent &&
    !/\s$/u.test(node.previousSibling.textContent)
  )
    return null;
  if (!queryNodeIds.has(node)) queryNodeIds.set(node, ++nextQueryNodeId);
  return {
    ...query,
    node,
    key: `${queryNodeIds.get(node)}:${query.character}:${query.start}:${caret}:${query.text}`,
  };
}

function getFilteredItems(
  trigger: ComposerTrigger | undefined,
  query: ActiveQuery | null,
  defaultFilter: (text: string, query: string) => boolean,
): readonly ComposerItemValue[] {
  if (
    !trigger ||
    !query ||
    (trigger.status && trigger.status !== "ready") ||
    (trigger.itemsFor !== undefined && trigger.itemsFor !== query.text) ||
    (trigger.queryKey !== undefined && trigger.queryKey !== query.key)
  )
    return [];
  if (trigger.filter === null) return trigger.items;
  return trigger.items.filter((item) =>
    trigger.filter
      ? trigger.filter(item, query.text)
      : defaultFilter(item.label, query.text),
  );
}

function hasVisibleItems(
  trigger: ComposerTrigger | undefined,
  options: readonly ComposerItemValue[],
): boolean {
  return Boolean(
    trigger &&
      (options.length ||
        trigger.showEmpty ||
        trigger.status === "loading" ||
        trigger.status === "error"),
  );
}

function insertItem(
  input: HTMLDivElement,
  query: ActiveQuery,
  suggestion: ComposerItemValue,
): void {
  const range = document.createRange();
  range.setStart(query.node, query.start);
  range.setEnd(query.node, query.end);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(range);
  input.focus({ preventScroll: true });
  const node =
    suggestion.type === "text"
      ? document.createTextNode(suggestion.text ?? suggestion.label)
      : createToken({
          type: suggestion.type ?? "mention",
          id: suggestion.id,
          label: suggestion.label,
          trigger: query.character,
          ...(suggestion.kind ? { kind: suggestion.kind } : {}),
          ...(suggestion.data !== undefined ? { data: suggestion.data } : {}),
          ...(suggestion.text !== undefined ? { text: suggestion.text } : {}),
        });
  const hasSeparator = /^\s/u.test(query.node.data.slice(query.end));
  const trailingSpace = hasSeparator ? "" : " ";
  range.deleteContents();
  const space = trailingSpace ? document.createTextNode(trailingSpace) : null;
  if (space) range.insertNode(space);
  range.insertNode(node);
  if (space) range.setStart(space, 1);
  else range.setStartAfter(node);
  range.collapse(true);
  selection?.removeAllRanges();
  selection?.addRange(range);
  placeCaretAfterToken(input, selection);
  input.focus({ preventScroll: true });
}

type ComposerSelection = { anchor: number; focus: number };

// Use canonical text offsets so chip labels and their icons do not move the caret.
function readSelection(input: HTMLElement): ComposerSelection | null {
  if (input instanceof HTMLTextAreaElement) {
    return document.activeElement === input
      ? {
          anchor:
            input.selectionDirection === "backward"
              ? input.selectionEnd
              : input.selectionStart,
          focus:
            input.selectionDirection === "backward"
              ? input.selectionStart
              : input.selectionEnd,
        }
      : null;
  }
  const selection = window.getSelection();
  if (
    !selection?.anchorNode ||
    !selection.focusNode ||
    !input.contains(selection.anchorNode) ||
    !input.contains(selection.focusNode)
  )
    return null;
  function offset(node: Node, position: number): number {
    const range = document.createRange();
    range.selectNodeContents(input);
    range.setEnd(node, position);
    const fragment = document.createElement("div");
    fragment.append(range.cloneContents());
    return getComposerText(readValue(fragment, false)).length;
  }
  return {
    anchor: offset(selection.anchorNode, selection.anchorOffset),
    focus: offset(selection.focusNode, selection.focusOffset),
  };
}

function restoreSelection(
  input: HTMLElement,
  selection: ComposerSelection | null,
): void {
  if (!selection) return;
  if (input instanceof HTMLTextAreaElement) {
    input.setSelectionRange(
      Math.min(selection.anchor, selection.focus),
      Math.max(selection.anchor, selection.focus),
      selection.anchor > selection.focus ? "backward" : "forward",
    );
    return;
  }
  function point(offset: number): [Node, number] {
    let remaining = offset;
    for (const [index, node] of Array.from(input.childNodes).entries()) {
      const length =
        node instanceof HTMLElement && node.dataset.composerToken
          ? (
              node.dataset.text ??
              `${node.dataset.trigger ?? ""}${node.dataset.label ?? ""}`
            ).length
          : (node.textContent ?? "").length;
      if (remaining <= length) {
        if (node instanceof Text) return [node, remaining];
        return [input, index + (remaining > 0 ? 1 : 0)];
      }
      remaining -= length;
    }
    return [input, input.childNodes.length];
  }
  const [anchor, anchorOffset] = point(selection.anchor);
  const [focus, focusOffset] = point(selection.focus);
  window
    .getSelection()
    ?.setBaseAndExtent(anchor, anchorOffset, focus, focusOffset);
}

type ComposerSnapshot = {
  value: ComposerValue;
  selection: ComposerSelection | null;
};

export { type ActiveQuery, type ComposerItemValue, type ComposerPart, type ComposerQuery, type ComposerSelection, type ComposerSnapshot, type ComposerTokenPart, type ComposerTrigger, type ComposerValue, currentQuery, equalValue, getComposerText, getFilteredItems, hasVisibleItems, insertItem, insertPlainText, readSelection, readValue, restoreSelection, writeValue };

// ---- inlined from registry/default/lib/composer-clipboard.ts ----
export const COMPOSER_CLIPBOARD_TYPE = "application/x-coss-composer";

export function parseComposerClipboard(raw: string): ComposerValue | null {
  if (!raw || raw.length > 100_000) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value) || value.length > 1_000) return null;
    const parts: ComposerPart[] = [];
    for (const part of value) {
      if (!part || typeof part !== "object") return null;
      if (part.type === "text" && typeof part.text === "string") {
        parts.push({ type: "text", text: part.text });
        continue;
      }
      if (
        (part.type !== "mention" && part.type !== "action") ||
        typeof part.id !== "string" ||
        typeof part.label !== "string" ||
        typeof part.trigger !== "string"
      )
        return null;
      parts.push({
        type: part.type,
        id: part.id,
        label: part.label,
        trigger: part.trigger,
        ...(typeof part.kind === "string" ? { kind: part.kind } : {}),
        ...(typeof part.data === "string" ? { data: part.data } : {}),
        ...(typeof part.text === "string" ? { text: part.text } : {}),
      });
    }
    return parts;
  } catch {
    return null;
  }
}

// ---- inlined from registry/default/hooks/use-composer-editor.ts ----
type ComposerChangeDetails = {
  reason: "input" | "selection" | "history" | "reset";
};
type UseComposerEditorOptions = {
  value: ComposerValue;
  onValueChange: (value: ComposerValue, details: ComposerChangeDetails) => void;
  onSubmit?: (value: ComposerValue) => void;
  onQueryChange?: (query: ComposerQuery | null) => void;
  onAction?: (item: ComposerItemValue, query: ComposerQuery) => void;
  submitOnEmptySuggestions?: boolean;
  triggers?: readonly ComposerTrigger[];
  disabled?: boolean;
  readOnly?: boolean;
  submitDisabled?: boolean;
  allowEmpty?: boolean;
  submitOnEnter?: "desktop" | "always" | "never";
};

type ComposerEditorController = {
  value: ComposerValue;
  inputProps: ComponentProps<"div">;
  formProps: Pick<ComponentProps<"form">, "onSubmit">;
  rootRef: RefObject<HTMLFormElement | null>;
  isEmpty: boolean;
  isTextarea: boolean;
  isComposing: boolean;
  canSubmit: boolean;
  disabled: boolean;
  readOnly: boolean;
  submit: () => void;
  insertTrigger: (character: string) => void;
  reset: (value?: ComposerValue) => void;
  status: "ready" | "loading" | "error";
  tokenHosts: readonly HTMLSpanElement[];
  suggestions: {
    enabled: boolean;
    submitOnEmptySuggestions: boolean;
    items: readonly ComposerItemValue[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onItemSelect: (item: ComposerItemValue) => void;
  };
};

export function useComposerEditor({
  value,
  onValueChange,
  onSubmit,
  onQueryChange,
  onAction,
  submitOnEmptySuggestions = false,
  triggers = [],
  disabled = false,
  readOnly = false,
  submitDisabled = false,
  allowEmpty = false,
  submitOnEnter = "always",
}: UseComposerEditorOptions): ComposerEditorController {
  const inputRef = useRef<HTMLDivElement>(null);
  const [inputElement, setInputElement] = useState<HTMLDivElement | null>(null);
  const setInputRef = useCallback((element: HTMLDivElement | null): void => {
    inputRef.current = element;
    setInputElement(element);
  }, []);
  const isTextarea = inputElement?.tagName === "TEXTAREA";
  const history = useRef<{
    current: ComposerSnapshot;
    past: ComposerSnapshot[];
    future: ComposerSnapshot[];
    inputType: string;
    timestamp: number;
  }>({
    current: { value, selection: null },
    past: [],
    future: [],
    inputType: "",
    timestamp: 0,
  });
  const pendingInput = useRef({
    type: "",
    selection: null as ComposerSelection | null,
  });
  const lastSelection = useRef<ComposerSelection | null>(null);
  const historyAction = useRef<(direction: "undo" | "redo") => void>(() => {});
  const rootRef = useRef<HTMLFormElement>(null);
  const composing = useRef(false);
  const [isComposing, setIsComposing] = useState(false);
  const compositionValue = useRef(value);
  const ignoreCompositionInput = useRef(false);
  const dismissedQuery = useRef<string | null>(null);
  const queryAction = useRef<() => void>(() => {});
  const [query, setQuery] = useState<ActiveQuery | null>(null);
  const [tokenHosts, setTokenHosts] = useState<HTMLSpanElement[]>([]);
  const [, forceReconcile] = useState(0);
  const trigger = triggers.find((item) => item.character === query?.character);
  const { contains } = useComposerFilter();
  const options = getFilteredItems(trigger, query, contains);
  const open =
    !isTextarea &&
    !isComposing &&
    !disabled &&
    !readOnly &&
    Boolean(query) &&
    (query?.spaceAfter
      ? options.some((item) => continuesPastQuery(item.label, query.text))
      : hasVisibleItems(trigger, options));
  const isEmpty = !getComposerText(value);
  const canSubmit =
    !isComposing &&
    !disabled &&
    !readOnly &&
    !submitDisabled &&
    (allowEmpty || Boolean(getComposerText(value).trim()));
  const onQueryChangeRef = useRef(onQueryChange);
  onQueryChangeRef.current = onQueryChange;
  const queryCharacter = query?.character;
  const queryText = query?.text;
  const queryKey = query?.key;

  const syncTokenHosts = useCallback((input: HTMLDivElement): void => {
    const next = Array.from(
      input.querySelectorAll<HTMLSpanElement>(
        '[data-slot="composer-token-renderer"]',
      ),
    );
    setTokenHosts((previous) =>
      previous.length === next.length &&
      previous.every((host, index) => host === next[index])
        ? previous
        : next,
    );
  }, []);

  useEffect(() => {
    onQueryChangeRef.current?.(
      queryCharacter && queryText !== undefined && queryKey
        ? { character: queryCharacter, text: queryText, key: queryKey }
        : null,
    );
  }, [queryCharacter, queryText, queryKey]);

  useEffect(() => {
    if (
      query &&
      (disabled ||
        readOnly ||
        !triggers.some((item) => item.character === query.character))
    )
      setQuery(null);
  }, [disabled, readOnly, query, triggers]);

  useLayoutEffect(() => {
    const input = inputElement;
    if (!input || input instanceof HTMLTextAreaElement || disabled || readOnly)
      return;
    const initializeCaret = (): void => {
      if (composing.current || readValue(input).length > 0) return;
      input.ownerDocument.getSelection()?.setBaseAndExtent(input, 0, input, 0);
    };
    // Initialize before focusin, while the drawer's temporary focus geometry is
    // still applied, so Safari doesn't pan to reveal the empty editor's caret.
    input.addEventListener("focus", initializeCaret);
    return () => input.removeEventListener("focus", initializeCaret);
  }, [inputElement, disabled, readOnly]);

  useEffect(() => {
    const input = inputElement;
    if (!input || input instanceof HTMLTextAreaElement) return;
    const beforeInput = (event: InputEvent) => {
      if (event.defaultPrevented) return;
      if (disabled || readOnly || event.inputType.startsWith("format")) {
        event.preventDefault();
        return;
      }
      if (
        event.inputType === "historyUndo" ||
        event.inputType === "historyRedo"
      ) {
        event.preventDefault();
        historyAction.current(
          event.inputType === "historyUndo" ? "undo" : "redo",
        );
      } else if (!composing.current) {
        pendingInput.current = {
          type: event.inputType,
          selection: readSelection(input),
        };
      }
    };
    input.addEventListener("beforeinput", beforeInput);
    return () => input.removeEventListener("beforeinput", beforeInput);
  }, [inputElement, disabled, readOnly]);

  useEffect(() => {
    const onSelectionChange = () => {
      const input = inputRef.current;
      if (input && document.activeElement === input && !composing.current) {
        lastSelection.current = readSelection(input);
        queryAction.current();
      }
    };
    document.addEventListener("selectionchange", onSelectionChange);
    return () =>
      document.removeEventListener("selectionchange", onSelectionChange);
  }, []);

  // Check each commit, including edits the controlled owner rejects without changing value.
  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input || composing.current) return;
    const expected: ComposerValue =
      input instanceof HTMLTextAreaElement
        ? getComposerText(value)
          ? [{ type: "text", text: getComposerText(value) }]
          : []
        : value;
    if (!equalValue(history.current.current.value, expected)) {
      lastSelection.current = null;
      history.current = {
        current: { value: expected, selection: null },
        past: [],
        future: [],
        inputType: "",
        timestamp: 0,
      };
    }
    if (!equalValue(readValue(input), expected)) {
      const selection = readSelection(input);
      writeValue(input, expected);
      restoreSelection(input, selection);
      setQuery(null);
      dismissedQuery.current = null;
    }
    syncTokenHosts(input);
    if (input instanceof HTMLTextAreaElement) {
      input.disabled = disabled;
      input.readOnly = readOnly;
    }
  });

  const updateQuery = (): void => {
    const input = inputRef.current;
    const next =
      input &&
      !composing.current &&
      document.activeElement === input &&
      triggers.length > 0 &&
      !disabled &&
      !readOnly &&
      !(input instanceof HTMLTextAreaElement)
        ? currentQuery(input, triggers)
        : null;
    if (!next || next.key !== dismissedQuery.current)
      dismissedQuery.current = null;
    const active = next?.key === dismissedQuery.current ? null : next;
    setQuery((previous) =>
      previous?.key === active?.key && previous?.node === active?.node
        ? previous
        : active,
    );
  };

  queryAction.current = updateQuery;

  const dismissSuggestions = (): void => {
    dismissedQuery.current = query?.key ?? null;
    setQuery(null);
  };

  const publish = (reason: ComposerChangeDetails["reason"] = "input"): void => {
    const input = inputRef.current;
    if (!input || composing.current || disabled || readOnly) return;
    const next = readValue(input);
    if (!(input instanceof HTMLTextAreaElement)) {
      const previous = history.current;
      if (!equalValue(previous.current.value, next)) {
        const before = pendingInput.current;
        const now = Date.now();
        const group =
          reason === "input" &&
          /^(insertText|deleteContentBackward|deleteContentForward)$/.test(
            before.type,
          ) &&
          previous.inputType === before.type &&
          now - previous.timestamp < 1000 &&
          before.selection?.anchor === previous.current.selection?.anchor &&
          before.selection?.focus === previous.current.selection?.focus;
        if (!group)
          previous.past.push({
            ...previous.current,
            selection: before.selection,
          });
        if (previous.past.length > 100) previous.past.shift();
        previous.future = [];
        previous.current = { value: next, selection: readSelection(input) };
        previous.inputType = before.type;
        previous.timestamp = now;
      }
      pendingInput.current = { type: "", selection: null };
    }
    if (!equalValue(next, value)) onValueChange(next, { reason });
    forceReconcile((revision) => revision + 1);
    syncTokenHosts(input);
    dismissedQuery.current = null;
    updateQuery();
  };

  const selectItem = (suggestion: ComposerItemValue): void => {
    const input = inputRef.current;
    if (
      disabled ||
      readOnly ||
      composing.current ||
      suggestion.disabled ||
      !query ||
      !input?.contains(query.node)
    )
      return;
    pendingInput.current = {
      type: "selection",
      selection: readSelection(input),
    };
    if (suggestion.type === "action" && onAction) {
      const range = document.createRange();
      range.setStart(query.node, query.start);
      range.setEnd(query.node, query.end);
      range.deleteContents();
      range.collapse(true);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      publish("selection");
      setQuery(null);
      onAction(suggestion, query);
      return;
    }
    insertItem(input, query, suggestion);
    publish("selection");
    setQuery(null);
  };

  const insertTrigger = (character: string): void => {
    const input = inputRef.current;
    if (
      !input ||
      input instanceof HTMLTextAreaElement ||
      disabled ||
      readOnly ||
      composing.current ||
      !triggers.some((trigger) => trigger.character === character)
    )
      return;
    const text = getComposerText(readValue(input));
    const selection = readSelection(input) ??
      lastSelection.current ?? {
        anchor: text.length,
        focus: text.length,
      };
    input.focus({ preventScroll: true });
    restoreSelection(input, selection);
    const start = Math.min(selection.anchor, selection.focus);
    const end = Math.max(selection.anchor, selection.focus);
    const preceding = text.slice(0, start);
    const following = text.slice(end);
    const prefix = preceding && !/\s$/u.test(preceding) ? " " : "";
    const suffix = following && !/^\s/u.test(following) ? " " : "";
    pendingInput.current = { type: "trigger", selection: readSelection(input) };
    insertPlainText(input, `${prefix}${character}${suffix}`);
    if (suffix) {
      const caret = start + prefix.length + character.length;
      restoreSelection(input, { anchor: caret, focus: caret });
    }
    publish();
    lastSelection.current = readSelection(input);
  };

  historyAction.current = (direction) => {
    const input = inputRef.current;
    if (
      !input ||
      input instanceof HTMLTextAreaElement ||
      disabled ||
      readOnly ||
      composing.current
    )
      return;
    const state = history.current;
    const source = direction === "undo" ? state.past : state.future;
    const destination = direction === "undo" ? state.future : state.past;
    const snapshot = source.pop();
    if (!snapshot) return;
    destination.push({
      value: readValue(input),
      selection: readSelection(input),
    });
    state.current = snapshot;
    state.inputType = "";
    writeValue(input, snapshot.value);
    restoreSelection(input, snapshot.selection);
    onValueChange(snapshot.value, { reason: "history" });
    forceReconcile((revision) => revision + 1);
    syncTokenHosts(input);
    dismissSuggestions();
  };

  const performSubmit = (): void => {
    if (!canSubmit || composing.current) return;
    dismissSuggestions();
    onSubmit?.(value);
  };

  const submit = (): void => {
    if (!canSubmit || composing.current) return;
    const root = rootRef.current;
    if (root instanceof HTMLFormElement) root.requestSubmit();
    else performSubmit();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (
      event.defaultPrevented ||
      composing.current ||
      event.nativeEvent.isComposing ||
      event.nativeEvent.keyCode === 229
    )
      return;
    if (
      !(event.currentTarget instanceof HTMLTextAreaElement) &&
      (event.metaKey || event.ctrlKey) &&
      !event.altKey &&
      (event.key.toLowerCase() === "z" ||
        (event.ctrlKey && event.key.toLowerCase() === "y"))
    ) {
      event.preventDefault();
      historyAction.current(
        event.shiftKey || event.key.toLowerCase() === "y" ? "redo" : "undo",
      );
      return;
    }
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      (submitOnEnter === "always" ||
        (submitOnEnter === "desktop" &&
          window.matchMedia("(pointer: fine)").matches))
    ) {
      event.preventDefault();
      submit();
    }
  };

  return {
    value,
    isEmpty,
    isTextarea,
    isComposing,
    canSubmit,
    disabled,
    readOnly,
    tokenHosts,
    submit,
    insertTrigger,
    rootRef,
    reset: (next = []) => {
      lastSelection.current = null;
      history.current = {
        current: { value: next, selection: null },
        past: [],
        future: [],
        inputType: "",
        timestamp: 0,
      };
      dismissSuggestions();
      onValueChange(next, { reason: "reset" });
      forceReconcile((revision) => revision + 1);
    },
    formProps: {
      onSubmit: (event: FormEvent<HTMLFormElement>) => {
        if (event.defaultPrevented || event.target !== event.currentTarget)
          return;
        event.preventDefault();
        performSubmit();
      },
    },
    inputProps: {
      ref: setInputRef,
      contentEditable: isTextarea ? undefined : !disabled && !readOnly,
      role: "textbox",
      tabIndex: disabled ? -1 : 0,
      suppressContentEditableWarning: true,
      "aria-disabled": disabled || undefined,
      "aria-readonly": readOnly || undefined,
      "aria-multiline": true,
      onKeyDown,
      onKeyUp: (event) => {
        if (!event.defaultPrevented && !composing.current) updateQuery();
      },
      onClick: updateQuery,
      onFocus: updateQuery,
      onBlur: (event) => {
        lastSelection.current =
          readSelection(event.currentTarget) ?? lastSelection.current;
        dismissedQuery.current = null;
        setQuery(null);
      },
      onInput: () => {
        if (ignoreCompositionInput.current) return;
        publish();
      },
      onCompositionStart: () => {
        pendingInput.current = {
          type: "composition",
          selection: inputRef.current ? readSelection(inputRef.current) : null,
        };
        composing.current = true;
        setIsComposing(true);
        compositionValue.current = value;
        setQuery(null);
      },
      onCompositionEnd: () => {
        composing.current = false;
        setIsComposing(false);
        ignoreCompositionInput.current = true;
        queueMicrotask(() => {
          ignoreCompositionInput.current = false;
        });
        if (equalValue(compositionValue.current, value)) publish();
        forceReconcile((revision) => revision + 1);
      },
      onCopy: (event) => {
        if (
          event.defaultPrevented ||
          event.currentTarget instanceof HTMLTextAreaElement
        )
          return;
        const selection = window.getSelection();
        if (
          !selection?.rangeCount ||
          selection.isCollapsed ||
          !event.currentTarget.contains(selection.anchorNode) ||
          !event.currentTarget.contains(selection.focusNode)
        )
          return;
        const fragment = document.createElement("div");
        fragment.append(selection.getRangeAt(0).cloneContents());
        const copiedValue = readValue(fragment, false);
        event.clipboardData.setData("text/plain", getComposerText(copiedValue));
        event.clipboardData.setData(
          COMPOSER_CLIPBOARD_TYPE,
          JSON.stringify(copiedValue),
        );
        event.preventDefault();
      },
      onCut: (event) => {
        if (
          event.defaultPrevented ||
          event.currentTarget instanceof HTMLTextAreaElement
        )
          return;
        const selection = window.getSelection();
        if (
          !selection?.rangeCount ||
          selection.isCollapsed ||
          !event.currentTarget.contains(selection.anchorNode) ||
          !event.currentTarget.contains(selection.focusNode)
        )
          return;
        const fragment = document.createElement("div");
        fragment.append(selection.getRangeAt(0).cloneContents());
        const copiedValue = readValue(fragment, false);
        event.clipboardData.setData("text/plain", getComposerText(copiedValue));
        event.clipboardData.setData(
          COMPOSER_CLIPBOARD_TYPE,
          JSON.stringify(copiedValue),
        );
        event.preventDefault();
        if (disabled || readOnly || composing.current) return;
        pendingInput.current = {
          type: "cut",
          selection: readSelection(event.currentTarget),
        };
        selection.getRangeAt(0).deleteContents();
        publish();
      },
      onPaste: (event) => {
        if (
          event.defaultPrevented ||
          event.currentTarget instanceof HTMLTextAreaElement
        )
          return;
        event.preventDefault();
        if (disabled || readOnly || composing.current) return;
        pendingInput.current = {
          type: "paste",
          selection: readSelection(event.currentTarget),
        };
        const pastedValue = parseComposerClipboard(
          event.clipboardData.getData(COMPOSER_CLIPBOARD_TYPE),
        );
        if (pastedValue) {
          const selection = window.getSelection();
          if (
            !selection?.rangeCount ||
            !event.currentTarget.contains(selection.anchorNode) ||
            !event.currentTarget.contains(selection.focusNode)
          )
            return;
          const range = selection.getRangeAt(0);
          range.deleteContents();
          const fragment = document.createElement("div");
          writeValue(fragment, pastedValue);
          const nodes = Array.from(fragment.childNodes).filter(
            (node) =>
              !(
                node instanceof HTMLElement &&
                node.hasAttribute("data-composer-placeholder")
              ),
          );
          const last = nodes.at(-1);
          for (const node of nodes.reverse()) range.insertNode(node);
          if (last) range.setStartAfter(last);
          range.collapse(true);
          selection.removeAllRanges();
          selection.addRange(range);
        } else
          insertPlainText(
            event.currentTarget,
            event.clipboardData.getData("text/plain"),
          );
        publish();
      },
      onDrop: (event) => {
        if (
          event.defaultPrevented ||
          event.currentTarget instanceof HTMLTextAreaElement
        )
          return;
        event.preventDefault();
        if (disabled || readOnly || composing.current) return;
        const text = event.dataTransfer.getData("text/plain");
        if (!text) return;
        const documentWithCaret = document as Document & {
          caretPositionFromPoint?: (
            x: number,
            y: number,
          ) => { offsetNode: Node; offset: number } | null;
          caretRangeFromPoint?: (x: number, y: number) => Range | null;
        };
        const position = documentWithCaret.caretPositionFromPoint?.(
          event.clientX,
          event.clientY,
        );
        const range = documentWithCaret.caretRangeFromPoint?.(
          event.clientX,
          event.clientY,
        );
        const node = position?.offsetNode ?? range?.startContainer;
        const offset = position?.offset ?? range?.startOffset;
        if (
          !node ||
          offset === undefined ||
          !event.currentTarget.contains(node)
        )
          return;
        const token = (
          node instanceof Element ? node : node.parentElement
        )?.closest("[data-composer-token]");
        if (token) {
          const afterToken = document.createRange();
          afterToken.setStartAfter(token);
          afterToken.collapse(true);
          const selection = window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(afterToken);
        } else {
          window.getSelection()?.collapse(node, offset);
        }
        event.currentTarget.focus({ preventScroll: true });
        pendingInput.current = {
          type: "drop",
          selection: readSelection(event.currentTarget),
        };
        insertPlainText(event.currentTarget, text);
        publish();
      },
    },
    status: trigger?.status ?? "ready",
    suggestions: {
      submitOnEmptySuggestions,
      enabled:
        triggers.length > 0 &&
        !isTextarea &&
        !isComposing &&
        !disabled &&
        !readOnly,
      items: options,
      open,
      onOpenChange: (nextOpen) => {
        if (!nextOpen) dismissSuggestions();
      },
      onItemSelect: selectItem,
    },
  };
}

export const useComposerFilter: typeof AutocompletePrimitive.useFilter =
  AutocompletePrimitive.useFilter;
export { type ComposerChangeDetails, type ComposerEditorController, type UseComposerEditorOptions };

// ---- inlined from registry/default/lib/composer-editor.ts ----
type ComposerEditorOptions = Omit<
  UseComposerEditorOptions,
  "value" | "onValueChange"
> & {
  value?: ComposerValue;
  defaultValue?: ComposerValue;
  onValueChange?: UseComposerEditorOptions["onValueChange"];
  name?: string;
  getSuggestionsAnnouncement?: (count: number) => string;
};

type ComposerContextValue = ComposerEditorController & { reset: () => void };
const ComposerEditorContext: Context<ComposerContextValue | null> =
  createContext<ComposerContextValue | null>(null);

function useComposerEditorContext(): ComposerContextValue | null {
  return useContext(ComposerEditorContext);
}

function useComposerContext(): Pick<
  ComposerContextValue,
  | "value"
  | "isEmpty"
  | "canSubmit"
  | "disabled"
  | "readOnly"
  | "status"
  | "submit"
  | "insertTrigger"
  | "reset"
> {
  const context = useComposerEditorContext();
  if (!context)
    throw new Error("useComposerContext must be used within Composer.");
  const {
    value,
    isEmpty,
    canSubmit,
    disabled,
    readOnly,
    status,
    submit,
    insertTrigger,
    reset,
  } = context;
  return {
    value,
    isEmpty,
    canSubmit,
    disabled,
    readOnly,
    status,
    submit,
    insertTrigger,
    reset,
  };
}

function useComposerAnchorContext():
  | RefObject<HTMLFormElement | null>
  | undefined {
  return useComposerEditorContext()?.rootRef;
}

const emptyValue: ComposerValue = [];

function ComposerEditorProvider({
  value: controlledValue,
  defaultValue = emptyValue,
  onValueChange,
  getSuggestionsAnnouncement,
  children,
  ...options
}: ComposerEditorOptions & { children: ReactNode }): ReactElement {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const editor = useComposerEditor({
    ...options,
    value: controlledValue ?? uncontrolledValue,
    onValueChange: (nextValue, details) => {
      if (controlledValue === undefined) setUncontrolledValue(nextValue);
      onValueChange?.(nextValue, details);
    },
  });
  const reset = () => editor.reset(defaultValue);
  const resetRef = useRef(reset);
  resetRef.current = reset;
  useEffect(() => {
    const form = editor.rootRef.current?.closest("form");
    if (!form) return;
    const onReset = (event: Event) => {
      queueMicrotask(() => {
        if (!event.defaultPrevented) resetRef.current();
      });
    };
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  });

  return createElement(
    ComposerEditorContext.Provider,
    { value: { ...editor, reset } },
    createElement(
      ComposerSuggestions,
      { ...editor.suggestions, getSuggestionsAnnouncement },
      children,
    ),
  );
}

type RegisteredItem = { element: HTMLElement; disabled: boolean };
type SuggestionsContextValue = {
  items: readonly ComposerItemValue[];
  listId: string;
  highlightedId: string | undefined;
  inputProps: ComponentProps<"div">;
  registerItem: (id: string, item: RegisteredItem | null) => void;
  registerList: (element: HTMLElement | null) => void;
  highlightItem: (value: ComposerItemValue) => void;
  selectItem: (value: ComposerItemValue) => void;
};
const ComposerSuggestionsContext: Context<SuggestionsContextValue | null> =
  createContext<SuggestionsContextValue | null>(null);
function useComposerSuggestionsContext(): SuggestionsContextValue | null {
  return useContext(ComposerSuggestionsContext);
}

function defaultAnnouncement(count: number): string {
  return `${count} suggestion${count === 1 ? "" : "s"} available. Use the up and down arrow keys to navigate.`;
}

function ComposerSuggestions({
  enabled,
  items,
  open,
  onOpenChange,
  onItemSelect,
  getSuggestionsAnnouncement = defaultAnnouncement,
  submitOnEmptySuggestions,
  children,
}: {
  enabled: boolean;
  submitOnEmptySuggestions: boolean;
  items: readonly ComposerItemValue[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onItemSelect: (item: ComposerItemValue) => void;
  getSuggestionsAnnouncement?: (count: number) => string;
  children?: ReactNode;
}): ReactElement {
  const listId = useId();
  const [highlightedValue, setHighlightedValue] = useState<string>();
  const [registered, setRegistered] = useState<
    ReadonlyMap<string, RegisteredItem>
  >(() => new Map());
  const [listElement, registerList] = useState<HTMLElement | null>(null);
  const registerItem = useCallback(
    (id: string, item: RegisteredItem | null) => {
      setRegistered((previous) => {
        const next = new Map(previous);
        if (item) next.set(id, item);
        else next.delete(id);
        return next;
      });
    },
    [],
  );
  const enabledItems = items.filter(
    (item) =>
      !item.disabled &&
      registered.has(item.id) &&
      !registered.get(item.id)?.disabled,
  );
  const highlightedId =
    enabledItems.find((item) => item.id === highlightedValue)?.id ??
    enabledItems[0]?.id;

  function selectItem(value: ComposerItemValue): void {
    const item = enabledItems.find((item) => item.id === value.id);
    if (!open || !item) return;
    onItemSelect(item);
    onOpenChange(false);
    setHighlightedValue(undefined);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (
      !open ||
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      event.nativeEvent.keyCode === 229
    )
      return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onOpenChange(false);
      setHighlightedValue(undefined);
    } else if (
      event.key === "Tab" ||
      (event.key === "Enter" && event.shiftKey)
    ) {
      onOpenChange(false);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!enabledItems.length) return;
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const index = enabledItems.findIndex((item) => item.id === highlightedId);
      const item =
        enabledItems[
          (index + direction + enabledItems.length) % enabledItems.length
        ];
      if (!item) return;
      setHighlightedValue(item.id);
      registered.get(item.id)?.element.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && !event.shiftKey) {
      if (!enabledItems.length && submitOnEmptySuggestions) return;
      event.preventDefault();
      const item = enabledItems.find((item) => item.id === highlightedId);
      if (item) selectItem(item);
    }
  }

  return createElement(
    ComposerSuggestionsContext.Provider,
    {
      value: {
        items,
        listId,
        highlightedId,
        registerItem,
        registerList,
        inputProps: {
          "aria-autocomplete": enabled ? "list" : undefined,
          "aria-haspopup": enabled ? "listbox" : undefined,
          "aria-controls": open ? listElement?.id || undefined : undefined,
          "aria-activedescendant":
            open && listElement && highlightedId
              ? registered.get(highlightedId)?.element.id || undefined
              : undefined,
          onKeyDown,
        },
        highlightItem: (value) => setHighlightedValue(value.id),
        selectItem,
      },
    },
    createElement(
      PopoverPrimitive.Root,
      {
        open,
        onOpenChange: (nextOpen: boolean) => {
          if (!nextOpen) setHighlightedValue(undefined);
          onOpenChange(nextOpen);
        },
      },
      children,
      createElement(
        "span",
        {
          role: "status",
          "aria-atomic": true,
          style: {
            position: "absolute",
            width: 1,
            height: 1,
            padding: 0,
            margin: -1,
            overflow: "hidden",
            clipPath: "inset(50%)",
            whiteSpace: "nowrap",
          },
        },
        open && listElement && enabledItems.length
          ? getSuggestionsAnnouncement(enabledItems.length)
          : "",
      ),
    ),
  );
}

function useComposerItem(
  value: ComposerItemValue | undefined,
  disabled: boolean,
) {
  const suggestions = useComposerSuggestionsContext();
  const registerItem = suggestions?.registerItem;
  const id = value?.id;
  const ref = useCallback(
    (element: HTMLElement | null) => {
      if (id !== undefined)
        registerItem?.(id, element ? { element, disabled } : null);
    },
    [id, disabled, registerItem],
  );
  const highlighted = id !== undefined && id === suggestions?.highlightedId;
  return {
    ref,
    highlighted,
    props: {
      id:
        id !== undefined && suggestions
          ? `${suggestions.listId}-${encodeURIComponent(id)}`
          : undefined,
      role: suggestions ? "option" : undefined,
      tabIndex: suggestions ? -1 : undefined,
      "aria-selected": suggestions ? highlighted : undefined,
      "aria-disabled": disabled || undefined,
      "data-highlighted": highlighted ? "" : undefined,
      "data-disabled": disabled ? "" : undefined,
      onPointerMove: () => {
        if (!disabled && value) suggestions?.highlightItem(value);
      },
      onClick: () => {
        if (!disabled && value) suggestions?.selectItem(value);
      },
      onMouseDown: (event: MouseEvent<HTMLButtonElement>) => {
        if (suggestions) event.preventDefault();
      },
    },
  };
}

function focusComposerInput(
  event: MouseEvent<HTMLFormElement>,
  preventDefault: boolean,
): void {
  if (event.defaultPrevented || !(event.target instanceof Element)) return;
  const interactive = event.target.closest(
    "button, a, input, select, textarea, label, summary, [data-slot='composer-input'], [contenteditable], [role='button'], [role='combobox'], [role='menuitem'], [tabindex]:not([tabindex='-1'])",
  );
  if (
    interactive &&
    interactive !== event.currentTarget &&
    event.currentTarget.contains(interactive)
  )
    return;
  const input = event.currentTarget.querySelector<HTMLElement>(
    '[data-slot="composer-input"]',
  );
  if (!input || input.matches(":disabled, [aria-disabled='true']")) return;
  if (preventDefault) event.preventDefault();
  input.focus();
}

function useComposerInputLayout() {
  const editor = useComposerEditorContext();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState<HTMLElement | null>(null);
  const scheduleMeasureRef = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    for (const host of editor?.tokenHosts ?? []) {
      const fallback = host.previousElementSibling;
      if (fallback instanceof HTMLElement) fallback.hidden = true;
    }
  }, [editor?.tokenHosts]);
  useLayoutEffect(() => {
    const scroll = scrollRef.current;
    if (!scroll || !input) return;
    const frame = scroll.closest<HTMLElement>('[data-slot="composer"]');
    const controls = new Set<HTMLElement>();
    let animationFrame: number | null = null;

    function scheduleMeasure(): void {
      if (animationFrame !== null) return;
      animationFrame = requestAnimationFrame(() => {
        animationFrame = null;
        measure();
      });
    }

    const observer = new ResizeObserver(scheduleMeasure);

    function measure(): void {
      if (!scroll || !input) return;
      // Observe the groups themselves: their wrapper has no box in compact mode.
      // Reconcile here so conditional controls don't require a new observer.
      const nextControls = new Set(
        frame?.querySelectorAll<HTMLElement>(
          ':scope > [data-slot="composer-actions"] > [data-slot="composer-action-group"]',
        ),
      );
      for (const control of controls) {
        if (!nextControls.has(control)) {
          observer.unobserve(control);
          controls.delete(control);
        }
      }
      for (const control of nextControls) {
        if (!controls.has(control)) {
          observer.observe(control);
          controls.add(control);
        }
      }
      const style = getComputedStyle(input);
      const lineHeight =
        Number.parseFloat(style.lineHeight) ||
        Number.parseFloat(style.fontSize) * 1.2;
      const padding =
        Number.parseFloat(style.paddingTop) +
        Number.parseFloat(style.paddingBottom);
      for (const [property, value] of [
        ["--composer-line-height", `${lineHeight}px`],
        ["--composer-input-padding", `${padding}px`],
      ] as const) {
        if (scroll.style.getPropertyValue(property) !== value) {
          scroll.style.setProperty(property, value);
        }
      }
      if (!frame || frame.dataset.layout !== "adaptive" || !controls.size) {
        frame?.removeAttribute("data-multiline");
        return;
      }
      const minRows = Number.parseFloat(
        style.getPropertyValue("--composer-min-rows"),
      );
      if (minRows > 1) {
        frame.toggleAttribute("data-multiline", true);
        return;
      }

      // Measure at the narrow, one-line width even after the actions move below.
      // This keeps the layout from oscillating when full-width text fits one line.
      frame.removeAttribute("data-multiline");
      const minHeight = input.style.getPropertyValue("min-height");
      const minHeightPriority = input.style.getPropertyPriority("min-height");
      input.style.setProperty("min-height", "0px", "important");
      const contentHeight = input.scrollHeight;
      if (minHeight) {
        input.style.setProperty("min-height", minHeight, minHeightPriority);
      } else {
        input.style.removeProperty("min-height");
      }
      frame.toggleAttribute(
        "data-multiline",
        contentHeight > lineHeight * 1.5 + padding,
      );
    }
    scheduleMeasureRef.current = scheduleMeasure;
    measure();
    observer.observe(input);
    if (frame) observer.observe(frame);
    input.addEventListener("input", scheduleMeasure);
    window.addEventListener("resize", scheduleMeasure);
    document.fonts.addEventListener("loadingdone", scheduleMeasure);
    return () => {
      scheduleMeasureRef.current = null;
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
      observer.disconnect();
      input.removeEventListener("input", scheduleMeasure);
      window.removeEventListener("resize", scheduleMeasure);
      document.fonts.removeEventListener("loadingdone", scheduleMeasure);
    };
  }, [input]);
  // Controlled drafts, layout props, and conditional actions can change without
  // an input event. Coalesce these commits with input and resize notifications.
  useLayoutEffect(() => {
    scheduleMeasureRef.current?.();
  });
  return { scrollRef, inputRef: setInput };
}

export type { ComposerEditorOptions };
export { ComposerEditorProvider, focusComposerInput, useComposerAnchorContext, useComposerContext, useComposerEditorContext, useComposerInputLayout, useComposerItem, useComposerSuggestionsContext };

// ---- inlined from registry/default/ui/scroll-area.tsx ----
export function ScrollArea({
  className,
  children,
  scrollFade = false,
  scrollbarGutter = false,
  fill = false,
  clampContentMinWidth = true,
  overscrollContain = false,
  ...props
}: ScrollAreaPrimitive.Root.Props & {
  scrollFade?: boolean;
  scrollbarGutter?: boolean;
  fill?: boolean;
  clampContentMinWidth?: boolean;
  overscrollContain?: boolean;
}): React.ReactElement {
  return (
    <ScrollAreaPrimitive.Root
      className={cn("size-full min-h-0", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        className={cn(
          "h-full rounded-[inherit] outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
          overscrollContain &&
            "data-has-overflow-y:overscroll-y-contain data-has-overflow-x:overscroll-x-contain",
          scrollFade &&
            "mask-t-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-start)))] mask-b-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-y-end)))] mask-l-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-start)))] mask-r-from-[calc(100%-min(var(--fade-size),var(--scroll-area-overflow-x-end)))] [--fade-size:1.5rem]",
          scrollbarGutter &&
            "data-has-overflow-y:pe-2.5 data-has-overflow-x:pb-2.5",
        )}
        data-slot="scroll-area-viewport"
      >
        <ScrollAreaPrimitive.Content
          className={cn(fill && "size-full")}
          data-slot="scroll-area-content"
          style={clampContentMinWidth ? { minWidth: 0 } : undefined}
        >
          {children}
        </ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar orientation="vertical" />
      <ScrollBar orientation="horizontal" />
      <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />
    </ScrollAreaPrimitive.Root>
  );
}

export function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props): React.ReactElement {
  return (
    <ScrollAreaPrimitive.Scrollbar
      className={cn(
        "m-1 flex opacity-0 transition-opacity delay-300 data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5 data-[orientation=horizontal]:flex-col data-hovering:opacity-100 data-scrolling:opacity-100 data-hovering:delay-0 data-scrolling:delay-0 data-hovering:duration-100 data-scrolling:duration-100",
        className,
      )}
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        className="relative flex-1 rounded-full bg-foreground/20"
        data-slot="scroll-area-thumb"
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

export { ScrollAreaPrimitive };

// ---- inlined from registry/default/ui/composer.tsx ----
type ComposerPopupProps = ComponentProps<typeof PopoverPrimitive.Popup> & {
  anchor?: ComponentProps<typeof PopoverPrimitive.Positioner>["anchor"];
  side?: ComponentProps<typeof PopoverPrimitive.Positioner>["side"];
  align?: ComponentProps<typeof PopoverPrimitive.Positioner>["align"];
  sideOffset?: ComponentProps<typeof PopoverPrimitive.Positioner>["sideOffset"];
  alignOffset?: ComponentProps<
    typeof PopoverPrimitive.Positioner
  >["alignOffset"];
  positionerClassName?: string;
  portalProps?: ComponentProps<typeof PopoverPrimitive.Portal>;
};

type ComposerFormProps = useRender.ComponentProps<"form">;
type ComposerLayout = "stacked" | "adaptive";
type ComposerTokenVariant = "default" | "chip";
const composerTokenClassName =
  "wrap-break-word inline cursor-default align-baseline font-normal text-primary data-[variant=default]:font-medium data-[variant=chip]:box-decoration-clone data-[variant=chip]:rounded-md data-[variant=chip]:bg-accent data-[variant=chip]:px-1.5 data-[variant=chip]:py-px data-[variant=chip]:text-accent-foreground [&_[data-slot=composer-token-icon]:empty]:hidden [&_[data-slot=composer-token-icon]>svg]:size-3.5";

function ComposerFrame({
  className,
  layout = "stacked",
  render,
  ref,
  name,
  children,
  ...props
}: ComposerFormProps & { layout?: ComposerLayout }): ReactElement {
  const editor = useComposerEditorContext();
  const anchorRef = useComposerAnchorContext();
  const defaultProps = {
    "data-slot": "composer",
    "data-layout": layout,
    "data-base-ui-swipe-ignore": "",
    onMouseDown: (event: MouseEvent<HTMLFormElement>): void => {
      focusComposerInput(event, true);
    },
    onClick: (event: MouseEvent<HTMLFormElement>): void => {
      focusComposerInput(event, false);
    },
    "data-disabled": editor?.disabled ? "" : undefined,
    "data-readonly": editor?.readOnly ? "" : undefined,
    children: (
      <>
        {children}
        {name && (
          <input
            type="hidden"
            name={name}
            value={getComposerText(editor?.value ?? [])}
            disabled={editor?.disabled}
          />
        )}
      </>
    ),
    className: cn(
      "relative flex min-h-0 min-w-0 cursor-text flex-col data-disabled:cursor-default rounded-(--composer-radius) border border-input bg-background not-dark:bg-clip-padding pb-[calc(var(--composer-padding)-1px)] text-foreground shadow-xs/5 ring-ring/24 transition-shadow [--composer-radius:var(--radius-xl)] [--composer-max-rows:4] [--composer-padding:--spacing(2)] before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--composer-radius)-1px)] not-data-disabled:not-has-[[data-slot=composer-input]:focus-visible]:not-has-aria-invalid:before:shadow-[0_1px_--theme(--color-black/4%)] has-[[data-slot=composer-input]:focus-visible]:has-aria-invalid:border-destructive/64 has-[[data-slot=composer-input]:focus-visible]:has-aria-invalid:ring-destructive/16 has-[[data-slot=composer-input]:focus-visible]:border-ring has-aria-invalid:border-destructive/36 has-[[data-slot=composer-input]:focus-visible]:shadow-none has-aria-invalid:shadow-none has-[[data-slot=composer-input]:focus-visible]:ring-[3px] aria-invalid:border-destructive/36 aria-invalid:shadow-none data-disabled:opacity-64 data-disabled:shadow-none dark:bg-input/32 dark:aria-invalid:ring-destructive/24 dark:has-aria-invalid:ring-destructive/24 dark:not-data-disabled:not-has-[[data-slot=composer-input]:focus-visible]:not-has-aria-invalid:before:shadow-[0_-1px_--theme(--color-white/6%)] md:[--composer-max-rows:8]",
      "data-[layout=adaptive]:data-multiline:grid-rows-[minmax(0,1fr)_auto] data-[layout=adaptive]:grid data-[layout=adaptive]:grid-cols-[auto_minmax(0,1fr)_auto] data-[layout=adaptive]:items-center data-[layout=adaptive]:not-data-multiline:px-[calc(--spacing(2)-1px)] data-[layout=adaptive]:not-data-multiline:pt-[calc(var(--composer-padding)-1px)]",
      className,
    ),
  };
  return useRender({
    defaultTagName: "form",
    render,
    ref: [anchorRef ?? null, ref ?? null],
    props: mergeProps<"form">(defaultProps, editor?.formProps ?? {}, props),
  });
}

export type ComposerProps = Omit<
  ComposerFormProps,
  "defaultValue" | "onSubmit" | "name"
> &
  ComposerEditorOptions & { layout?: ComposerLayout };

export function Composer({
  layout,
  value,
  defaultValue,
  onValueChange,
  onSubmit,
  onQueryChange,
  onAction,
  submitOnEmptySuggestions,
  triggers,
  disabled,
  readOnly,
  submitDisabled,
  allowEmpty,
  submitOnEnter,
  name,
  getSuggestionsAnnouncement,
  ...frameProps
}: ComposerProps): ReactElement {
  return (
    <ComposerEditorProvider
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      onSubmit={onSubmit}
      onQueryChange={onQueryChange}
      onAction={onAction}
      submitOnEmptySuggestions={submitOnEmptySuggestions}
      triggers={triggers}
      disabled={disabled}
      readOnly={readOnly}
      submitDisabled={submitDisabled}
      allowEmpty={allowEmpty}
      submitOnEnter={submitOnEnter}
      getSuggestionsAnnouncement={getSuggestionsAnnouncement}
    >
      <ComposerFrame {...frameProps} layout={layout} name={name} />
    </ComposerEditorProvider>
  );
}

export function ComposerInput({
  className,
  placeholder,
  renderToken,
  render,
  ref,
  ...props
}: useRender.ComponentProps<"div"> & {
  placeholder?: string;
  renderToken?: (token: ComposerTokenPart) => ReactNode;
}): ReactElement {
  const editor = useComposerEditorContext();
  const suggestions = useComposerSuggestionsContext();
  const tokenHosts = editor?.tokenHosts;
  const { scrollRef, inputRef: layoutInputRef } = useComposerInputLayout();
  const textarea = editor?.isTextarea ?? false;
  const { ref: editorRef, ...editorProps } = editor?.inputProps ?? {};
  const defaultProps = {
    "data-slot": "composer-input",
    ...(render === undefined
      ? {
          contentEditable: true,
          role: "textbox" as const,
          "aria-multiline": true as const,
          suppressContentEditableWarning: true,
        }
      : {}),
    "data-empty":
      !textarea && editor?.isEmpty && !editor.isComposing ? "" : undefined,
    ...(textarea ? { placeholder } : {}),
    "data-placeholder": placeholder,
    "aria-placeholder": editor ? placeholder : undefined,
    className: cn(
      "field-sizing-content wrap-anywhere relative block min-h-[calc(var(--composer-min-rows,1)*1lh+--spacing(2))] w-full min-w-0 resize-none whitespace-pre-wrap border-0 bg-transparent in-[[data-layout=adaptive]:not([data-multiline])]:px-1 px-[calc(--spacing(3)-1px)] py-1 outline-none placeholder:text-muted-foreground/72 data-empty:before:pointer-events-none data-empty:before:absolute data-empty:before:text-muted-foreground/72 data-empty:before:content-[attr(data-placeholder)] md:in-data-[layout=adaptive]:min-h-[calc(var(--composer-min-rows,1)*1lh+--spacing(2))] md:min-h-[calc(var(--composer-min-rows,2)*1lh+--spacing(2))]",
      className,
    ),
  };
  const inputBehaviorProps = textarea
    ? {
        contentEditable: undefined,
        disabled: editor?.disabled,
        readOnly: editor?.readOnly,
      }
    : (suggestions?.inputProps ?? {});
  const input = useRender({
    defaultTagName: "div",
    render,
    ref: [editorRef ?? null, layoutInputRef, ref ?? null],
    props: mergeProps<"div">(
      defaultProps,
      editorProps,
      inputBehaviorProps,
      props,
    ),
  });
  return (
    <>
      <ScrollArea
        ref={scrollRef}
        className="in-[[data-layout=adaptive][data-multiline]]:col-span-full in-[[data-layout=adaptive][data-multiline]]:col-start-1 in-data-[layout=adaptive]:col-start-2 in-data-[layout=adaptive]:row-start-1 flex h-auto! min-h-0 min-w-0 flex-col in-[[data-layout=adaptive][data-multiline]]:self-stretch in-[[data-layout=adaptive]:not([data-multiline])]:rounded-none rounded-t-[inherit] text-base [--composer-scroll-padding:var(--composer-padding)] in-[[data-layout=adaptive]:not([data-multiline])]:[--composer-scroll-padding:0px] **:data-[slot=scroll-area-viewport]:h-auto! **:data-[slot=scroll-area-viewport]:max-h-[min(var(--composer-max-height,calc(var(--composer-max-rows,8)*var(--composer-line-height,1lh)+var(--composer-input-padding,--spacing(2))+var(--composer-scroll-padding))),50dvh)] **:data-[slot=scroll-area-viewport]:min-h-0 **:data-[slot=scroll-area-content]:pt-[max(0px,calc(var(--composer-scroll-padding)-1px))] **:data-[slot=scroll-area-viewport]:pb-0! md:text-sm"
        data-slot="composer-scroll-area"
        overscrollContain
        scrollFade
      >
        {input}
      </ScrollArea>
      {tokenHosts?.map((host, index) => {
        const node = host.parentElement;
        if (!node) return null;
        const token: ComposerTokenPart = {
          type: node.dataset.composerToken === "action" ? "action" : "mention",
          id: node.dataset.id ?? "",
          label: node.dataset.label ?? "",
          trigger: node.dataset.trigger ?? "@",
          ...(node.dataset.kind ? { kind: node.dataset.kind } : {}),
          ...(node.dataset.data !== undefined
            ? { data: node.dataset.data }
            : {}),
          ...(node.dataset.text !== undefined
            ? { text: node.dataset.text }
            : {}),
        };
        return createPortal(
          renderToken?.(token) ?? <ComposerToken token={token} />,
          host,
          String(index),
        );
      })}
    </>
  );
}

export function ComposerToken({
  variant = "default",
  token,
  icon,
  children,
  className,
  ...props
}: Omit<ComponentProps<"span">, "contentEditable"> & {
  variant?: ComposerTokenVariant;
  token: ComposerTokenPart;
  icon?: ReactNode;
}): ReactElement {
  return (
    <span
      className={cn(composerTokenClassName, className)}
      contentEditable={false}
      data-kind={token.kind}
      data-slot="composer-token"
      data-type={token.type}
      data-variant={variant}
      {...props}
    >
      {variant === "chip" && icon && (
        <span
          aria-hidden="true"
          className="inline whitespace-nowrap opacity-80 after:content-['\2060\00a0'] [&>svg]:inline-block [&>svg]:align-[-0.125em]"
          data-slot="composer-token-icon"
        >
          {icon}
        </span>
      )}
      <span data-slot="composer-token-label">
        {variant === "default" && token.trigger}
        {children ?? token.label}
      </span>
    </span>
  );
}

export function ComposerPopup({
  className,
  anchor,
  side = "top",
  align = "start",
  sideOffset = 4,
  alignOffset,
  positionerClassName,
  portalProps,
  ...props
}: ComposerPopupProps): ReactElement {
  const anchorRef = useComposerAnchorContext();
  const editor = useComposerEditorContext();
  return (
    <PopoverPrimitive.Portal {...portalProps}>
      <PopoverPrimitive.Positioner
        anchor={anchor ?? anchorRef ?? undefined}
        collisionAvoidance={{ fallbackAxisSide: "none" }}
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className={cn("z-50 w-(--anchor-width)", positionerClassName)}
        data-slot="composer-positioner"
      >
        <PopoverPrimitive.Popup
          className={cn(
            "relative flex max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) flex-col rounded-lg border bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-lg/5 outline-none transition-opacity before:pointer-events-none before:absolute before:inset-0 before:rounded-[calc(var(--radius-lg)-1px)] before:shadow-[0_1px_--theme(--color-black/4%)] data-ending-style:invisible data-starting-style:opacity-0 dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
            className,
          )}
          data-slot="composer-popup"
          role={editor ? "presentation" : undefined}
          initialFocus={editor ? false : undefined}
          finalFocus={editor ? false : undefined}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export function ComposerList({
  className,
  children,
  render,
  ref,
  ...props
}: Omit<useRender.ComponentProps<"div">, "children"> & {
  children?:
    | ReactNode
    | ((item: ComposerItemValue, index: number) => ReactNode);
}): ReactElement {
  const suggestions = useComposerSuggestionsContext();
  const defaultProps = {
    "data-slot": "composer-list",
    id: suggestions?.listId,
    role: suggestions ? "listbox" : undefined,
    "aria-label": suggestions ? "Suggestions" : undefined,
    children:
      typeof children === "function"
        ? (suggestions?.items as readonly ComposerItemValue[] | undefined)?.map(
            children,
          )
        : children,
    className: cn(
      "not-empty:scroll-py-1 not-empty:p-1 in-data-has-overflow-y:pe-3",
      className,
    ),
  };
  const list = useRender({
    defaultTagName: "div",
    render,
    ref: [suggestions?.registerList ?? null, ref ?? null],
    props: mergeProps<"div">(defaultProps, props),
  });
  return (
    <ScrollArea
      className="flex flex-col *:data-[slot=scroll-area-viewport]:max-h-64 *:data-[slot=scroll-area-viewport]:min-h-0"
      overscrollContain
      scrollbarGutter
      scrollFade
    >
      {list}
    </ScrollArea>
  );
}

export function ComposerItem({
  className,
  value,
  disabled: disabledProp,
  render,
  ref,
  ...props
}: Omit<
  useRender.ComponentProps<
    "button",
    { highlighted: boolean; disabled: boolean }
  >,
  "value"
> & {
  value?: ComposerItemValue;
}): ReactElement {
  const disabled = Boolean(disabledProp || value?.disabled);
  const item = useComposerItem(value, disabled);
  const { highlighted } = item;
  const defaultProps = {
    ...item.props,
    type: "button" as const,
    "data-slot": "composer-item",
    disabled,
    className: cn(
      "flex min-h-8 w-full cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-start text-base outline-none data-disabled:pointer-events-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:opacity-64 sm:min-h-7 sm:text-sm",
      className,
    ),
  };
  return useRender({
    defaultTagName: "button",
    render,
    ref: [item.ref, ref ?? null],
    state: { highlighted, disabled },
    props: mergeProps<"button">(defaultProps, props),
  });
}

export function ComposerStatus({
  className,
  render,
  ref,
  ...props
}: useRender.ComponentProps<"div">): ReactElement {
  const defaultProps = {
    role: "status",
    "data-slot": "composer-status",
    className: cn(
      "px-3 py-2 font-medium text-muted-foreground text-xs empty:m-0 empty:p-0",
      className,
    ),
  };
  return useRender({
    defaultTagName: "div",
    render,
    ref,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export function ComposerActions({
  className,
  ...props
}: ComponentProps<"div">): ReactElement {
  return (
    <div
      className={cn(
        "in-data-[layout=adaptive]:col-span-full in-data-[layout=adaptive]:row-start-2 mx-[calc(--spacing(2)-1px)] flex in-[[data-layout=adaptive]:not([data-multiline])]:contents shrink-0 items-center justify-between gap-2",
        className,
      )}
      data-slot="composer-actions"
      {...props}
    />
  );
}

export function ComposerActionGroup({
  className,
  align = "start",
  ...props
}: ComponentProps<"div"> & { align?: "start" | "end" }): ReactElement {
  return (
    <div
      className={cn(
        "in-[[data-layout=adaptive]:not([data-multiline])]:row-start-1 flex min-w-0 flex-wrap items-center gap-1",
        align === "start"
          ? "in-[[data-layout=adaptive]:not([data-multiline])]:col-start-1 in-[[data-layout=adaptive]:not([data-multiline])]:me-2"
          : "in-[[data-layout=adaptive]:not([data-multiline])]:col-start-3 in-[[data-layout=adaptive]:not([data-multiline])]:ms-2 ms-auto justify-end",
        className,
      )}
      data-align={align}
      data-slot="composer-action-group"
      {...props}
    />
  );
}

export function ComposerSubmit({
  disabled,
  className,
  style,
  render,
  ref,
  ...props
}: Omit<ComponentProps<typeof ButtonPrimitive>, "type">): ReactElement {
  const editor = useComposerEditorContext();
  const preserveInputFocus = (event: MouseEvent<HTMLButtonElement>): void => {
    const input = editor?.rootRef.current?.querySelector(
      '[data-slot="composer-input"]',
    );
    if (
      event.button === 0 &&
      input === event.currentTarget.ownerDocument.activeElement
    ) {
      event.preventDefault();
    }
  };
  const defaultProps = {
    "data-slot": "composer-submit",
    type: "button" as const,
    disabled: disabled ?? !editor?.canSubmit,
    onPointerDown: preserveInputFocus,
    onMouseDown: preserveInputFocus,
    onClick: (event: MouseEvent<HTMLButtonElement>): void => {
      if (event.defaultPrevented || disabled) return;
      event.preventDefault();
      editor?.submit();
    },
  };
  return (
    <ButtonPrimitive
      {...mergeProps<"button">(defaultProps, props)}
      className={className}
      style={style}
      render={render}
      ref={ref}
    />
  );
}

export type { ComposerPopupProps, ComposerTokenVariant };

// ---- inlined from registry/default/ui/drawer.tsx ----
type DrawerPosition = "right" | "left" | "top" | "bottom";

const DrawerContext: React.Context<{ position: DrawerPosition }> =
  createContext<{ position: DrawerPosition }>({
    position: "bottom",
  });

const directionMap: Record<
  DrawerPosition,
  DrawerPrimitive.Root.Props["swipeDirection"]
> = {
  bottom: "down",
  left: "left",
  right: "right",
  top: "up",
};

const rtlDirectionMap: typeof directionMap = {
  ...directionMap,
  left: "right",
  right: "left",
};

export const DrawerCreateHandle: typeof DrawerPrimitive.createHandle =
  DrawerPrimitive.createHandle;

export function Drawer({
  swipeDirection,
  position = "bottom",
  ...props
}: DrawerPrimitive.Root.Props & {
  position?: DrawerPosition;
}): React.ReactElement {
  const direction = useDirection();
  const defaultSwipeDirection =
    direction === "rtl" ? rtlDirectionMap[position] : directionMap[position];

  return (
    <DrawerContext.Provider value={{ position }}>
      <DrawerPrimitive.Root
        swipeDirection={swipeDirection ?? defaultSwipeDirection}
        {...props}
      />
    </DrawerContext.Provider>
  );
}

export const DrawerPortal: typeof DrawerPrimitive.Portal =
  DrawerPrimitive.Portal;

export function DrawerTrigger(
  props: DrawerPrimitive.Trigger.Props,
): React.ReactElement {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

export function DrawerClose(
  props: DrawerPrimitive.Close.Props,
): React.ReactElement {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

export function DrawerSwipeArea({
  className,
  position: positionProp,
  ...props
}: DrawerPrimitive.SwipeArea.Props & {
  position?: DrawerPosition;
}): React.ReactElement {
  const { position: contextPosition } = useContext(DrawerContext);
  const position = positionProp ?? contextPosition;

  return (
    <DrawerPrimitive.SwipeArea
      className={cn(
        "fixed z-50 touch-none",
        position === "bottom" && "inset-x-0 bottom-0 h-8",
        position === "top" && "inset-x-0 top-0 h-8",
        position === "left" && "inset-y-0 start-0 w-8",
        position === "right" && "inset-y-0 end-0 w-8",
        className,
      )}
      data-slot="drawer-swipe-area"
      {...props}
    />
  );
}

export function DrawerBackdrop({
  className,
  ...props
}: DrawerPrimitive.Backdrop.Props): React.ReactElement {
  return (
    <DrawerPrimitive.Backdrop
      className={cn(
        "fixed inset-0 z-50 bg-black/32 opacity-[calc(1-var(--drawer-swipe-progress))] backdrop-blur-sm transition-opacity duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] data-swiping:duration-0 supports-[-webkit-touch-callout:none]:absolute",
        className,
      )}
      data-slot="drawer-backdrop"
      {...props}
    />
  );
}

export function DrawerViewport({
  className,
  position,
  variant = "default",
  ...props
}: DrawerPrimitive.Viewport.Props & {
  position?: DrawerPosition;
  variant?: "default" | "straight" | "inset";
}): React.ReactElement {
  return (
    <DrawerPrimitive.Viewport
      className={cn(
        "fixed inset-0 z-50 [--bleed:--spacing(12)] [--inset:0px]",
        "touch-none",
        position === "bottom" &&
          "grid grid-rows-[1fr_auto] pt-[max(--spacing(2),env(safe-area-inset-top,0px))] after:pointer-events-none after:fixed after:inset-x-0 after:bottom-0 after:h-(--bleed) after:bg-popover data-closed:after:opacity-0 has-[[data-swiping]]:after:opacity-0",
        position === "top" && "grid grid-rows-[auto_1fr] pb-12",
        position === "left" && "flex justify-start",
        position === "right" && "flex justify-end",
        variant === "inset" && "px-(--inset) sm:[--inset:--spacing(4)]",
        variant === "inset" && position !== "bottom" && "pt-(--inset)",
        variant === "inset" && position !== "top" && "pb-(--inset)",
        variant === "inset" && position === "bottom" && "sm:after:hidden",
        className,
      )}
      data-slot="drawer-viewport"
      {...props}
    />
  );
}

export function DrawerPopup({
  className,
  children,
  showCloseButton = false,
  position: positionProp,
  variant = "default",
  showBar = false,
  portalProps,
  ...props
}: DrawerPrimitive.Popup.Props & {
  showCloseButton?: boolean;
  position?: DrawerPosition;
  variant?: "default" | "straight" | "inset";
  showBar?: boolean;
  portalProps?: DrawerPrimitive.Portal.Props;
}): React.ReactElement {
  const { position: contextPosition } = useContext(DrawerContext);
  const position = positionProp ?? contextPosition;

  const popup = (
    <DrawerPortal {...portalProps}>
      <DrawerBackdrop />
      <DrawerViewport position={position} variant={variant}>
        <DrawerPrimitive.Popup
          className={cn(
            "relative flex max-h-full min-h-0 w-full min-w-0 flex-col bg-popover not-dark:bg-clip-padding text-popover-foreground shadow-lg/5 outline-none transition-[transform,box-shadow,height,background-color] duration-450 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform [--peek:calc(--spacing(6)-1px)] [--scale-base:calc(max(0,1-(var(--nested-drawers)*var(--stack-step))))] [--scale:clamp(0,calc(var(--scale-base)+(var(--stack-step)*var(--stack-progress))),1)] [--shrink:calc(1-var(--scale))] [--stack-peek-offset:max(0px,calc((var(--nested-drawers)-var(--stack-progress))*var(--peek)))] [--stack-progress:clamp(0,var(--drawer-swipe-progress),1)] [--stack-step:0.05] before:pointer-events-none before:absolute before:inset-0 before:shadow-[0_1px_--theme(--color-black/4%)] after:pointer-events-none after:absolute after:bg-popover data-swiping:select-none data-nested-drawer-open:overflow-hidden data-nested-drawer-open:bg-[color-mix(in_srgb,var(--popover),var(--color-black)_calc(2%*(var(--nested-drawers)-var(--stack-progress))))] data-ending-style:shadow-transparent data-starting-style:shadow-transparent data-ending-style:duration-[calc(var(--drawer-swipe-strength)*400ms)] dark:data-nested-drawer-open:bg-[color-mix(in_srgb,var(--popover),var(--color-black)_calc(6%*(var(--nested-drawers)-var(--stack-progress))))] dark:before:shadow-[0_-1px_--theme(--color-white/6%)]",
            "touch-none",
            position === "bottom" &&
              "z-1 transform-[translateY(calc(var(--keyboard-snap-offset)+var(--drawer-swipe-movement-y)))] data-ending-style:transform-[translateY(calc(100%+env(safe-area-inset-bottom,0px)+var(--inset)))] data-starting-style:transform-[translateY(calc(100%+env(safe-area-inset-bottom,0px)+var(--inset)))] row-start-2 -mb-[max(0px,calc(var(--keyboard-snap-offset)+clamp(0,1,var(--keyboard-snap-offset)/1px)*var(--drawer-swipe-movement-y,0px)))] border-t pb-[max(0px,calc(max(env(safe-area-inset-bottom,0px),var(--drawer-keyboard-inset,0px))+var(--keyboard-snap-offset)+clamp(0,1,var(--keyboard-snap-offset)/1px)*var(--drawer-swipe-movement-y,0px)))] not-data-starting-style:not-data-ending-style:transition-[transform,box-shadow,height,background-color,margin,padding] [--keyboard-snap-offset:max(0px,calc(var(--drawer-snap-point-offset,0px)-var(--drawer-keyboard-inset,0px)))] after:inset-x-0 after:top-full after:h-(--bleed) has-data-[slot=drawer-bar]:pt-2 data-ending-style:mb-0 data-starting-style:mb-0 data-ending-style:pb-0 data-starting-style:pb-0",
            position === "top" &&
              "data-starting-style:transform-[translateY(calc(-100%-var(--inset)))] data-ending-style:transform-[translateY(calc(-100%-var(--inset)))] transform-[translateY(var(--drawer-swipe-movement-y))] border-b after:inset-x-0 after:bottom-full after:h-(--bleed) has-data-[slot=drawer-bar]:pb-2",
            position === "left" &&
              "data-starting-style:transform-[translateX(calc(-100%-var(--inset)))] data-ending-style:transform-[translateX(calc(-100%-var(--inset)))] transform-[translateX(var(--drawer-swipe-movement-x))] rtl:data-starting-style:transform-[translateX(calc(100%+var(--inset)))] rtl:data-ending-style:transform-[translateX(calc(100%+var(--inset)))] w-[calc(100%-(--spacing(12)))] max-w-md border-e after:inset-y-0 after:end-full after:w-(--bleed) has-data-[slot=drawer-bar]:pe-2",
            position === "right" &&
              "transform-[translateX(var(--drawer-swipe-movement-x))] data-ending-style:transform-[translateX(calc(100%+var(--inset)))] data-starting-style:transform-[translateX(calc(100%+var(--inset)))] rtl:data-starting-style:transform-[translateX(calc(-100%-var(--inset)))] rtl:data-ending-style:transform-[translateX(calc(-100%-var(--inset)))] col-start-2 w-[calc(100%-(--spacing(12)))] max-w-md border-s after:inset-y-0 after:start-full after:w-(--bleed) has-data-[slot=drawer-bar]:ps-2",
            variant !== "straight" &&
              cn(
                position === "bottom" && "rounded-t-2xl",
                position === "top" &&
                  "rounded-b-2xl **:data-[slot=drawer-footer]:rounded-b-[calc(var(--radius-2xl)-1px)]",
                position === "left" &&
                  "rounded-e-2xl **:data-[slot=drawer-footer]:rounded-ee-[calc(var(--radius-2xl)-1px)]",
                position === "right" &&
                  "rounded-s-2xl **:data-[slot=drawer-footer]:rounded-es-[calc(var(--radius-2xl)-1px)]",
              ),
            variant === "default" &&
              cn(
                position === "bottom" &&
                  "before:rounded-t-[calc(var(--radius-2xl)-1px)]",
                position === "top" &&
                  "before:rounded-b-[calc(var(--radius-2xl)-1px)]",
                position === "left" &&
                  "before:rounded-e-[calc(var(--radius-2xl)-1px)]",
                position === "right" &&
                  "before:rounded-s-[calc(var(--radius-2xl)-1px)]",
              ),
            variant === "inset" &&
              "before:hidden sm:rounded-2xl sm:border sm:after:bg-transparent sm:before:rounded-[calc(var(--radius-2xl)-1px)] sm:**:data-[slot=drawer-footer]:rounded-b-[calc(var(--radius-2xl)-1px)]",
            variant === "straight" && "[--stack-step:0]",
            (position === "bottom" || position === "top") &&
              "h-(--drawer-height,auto) [--height:max(0px,calc(var(--drawer-frontmost-height,var(--drawer-height))))] data-nested-drawer-open:h-(--height)",
            position === "bottom" &&
              "data-nested-drawer-open:transform-[translateY(calc(var(--drawer-swipe-movement-y)-var(--stack-peek-offset)-(var(--shrink)*var(--height))))_scale(var(--scale))] origin-[50%_calc(100%-var(--inset))]",
            position === "top" &&
              "data-nested-drawer-open:transform-[translateY(calc(var(--drawer-swipe-movement-y)+var(--stack-peek-offset)+(var(--shrink)*var(--height))))_scale(var(--scale))] origin-[50%_var(--inset)]",
            position === "left" &&
              "data-nested-drawer-open:transform-[translateX(calc(var(--drawer-swipe-movement-x)+var(--stack-peek-offset)))_scale(var(--scale))] rtl:data-nested-drawer-open:transform-[translateX(calc(var(--drawer-swipe-movement-x)-var(--stack-peek-offset)))_scale(var(--scale))] origin-right rtl:origin-left",
            position === "right" &&
              "data-nested-drawer-open:transform-[translateX(calc(var(--drawer-swipe-movement-x)-var(--stack-peek-offset)))_scale(var(--scale))] rtl:data-nested-drawer-open:transform-[translateX(calc(var(--drawer-swipe-movement-x)+var(--stack-peek-offset)))_scale(var(--scale))] origin-left rtl:origin-right",
            className,
          )}
          data-slot="drawer-popup"
          {...props}
        >
          {children}
          {showCloseButton && (
            <DrawerPrimitive.Close
              aria-label="Close"
              className="absolute end-2 top-2 z-1"
              render={<Button size="icon" variant="ghost" />}
            >
              <XIcon />
            </DrawerPrimitive.Close>
          )}
          {showBar && <DrawerBar />}
        </DrawerPrimitive.Popup>
      </DrawerViewport>
    </DrawerPortal>
  );

  return position === "bottom" ? (
    <DrawerPrimitive.VirtualKeyboardProvider>
      {popup}
    </DrawerPrimitive.VirtualKeyboardProvider>
  ) : (
    popup
  );
}

export function DrawerHeader({
  className,
  allowSelection = false,
  render,
  ...props
}: useRender.ComponentProps<"div"> & {
  allowSelection?: boolean;
}): React.ReactElement {
  const defaultProps = {
    className: cn(
      "flex flex-col gap-2 p-6 in-[[data-slot=drawer-popup]:has([data-slot=drawer-panel])]:pb-3 max-sm:pb-4",
      !allowSelection && "cursor-default",
      className,
    ),
    "data-slot": "drawer-header",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render: allowSelection ? <DrawerContent render={render} /> : render,
  });
}

export function DrawerFooter({
  className,
  variant = "default",
  allowSelection = true,
  render,
  ...props
}: useRender.ComponentProps<"div"> & {
  variant?: "default" | "bare";
  allowSelection?: boolean;
}): React.ReactElement {
  const defaultProps = {
    className: cn(
      "flex flex-col-reverse gap-2 px-6 pb-(--safe-area-inset-bottom,0px) sm:flex-row sm:justify-end",
      !allowSelection && "cursor-default",
      variant === "default" &&
        "border-t bg-muted/72 pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+--spacing(4))]",
      variant === "bare" &&
        "in-[[data-slot=drawer-popup]:has([data-slot=drawer-panel])]:pt-3 pt-4 pb-[calc(env(safe-area-inset-bottom,0px)+--spacing(6))]",
      className,
    ),
    "data-slot": "drawer-footer",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render: allowSelection ? <DrawerContent render={render} /> : render,
  });
}

export function DrawerTitle({
  className,
  ...props
}: DrawerPrimitive.Title.Props): React.ReactElement {
  return (
    <DrawerPrimitive.Title
      className={cn("font-bold font-heading text-xl leading-none", className)}
      data-slot="drawer-title"
      {...props}
    />
  );
}

export function DrawerDescription({
  className,
  ...props
}: DrawerPrimitive.Description.Props): React.ReactElement {
  return (
    <DrawerPrimitive.Description
      className={cn("text-muted-foreground text-sm", className)}
      data-slot="drawer-description"
      {...props}
    />
  );
}

export function DrawerPanel({
  className,
  scrollFade = true,
  scrollable = true,
  allowSelection = true,
  render,
  ...props
}: useRender.ComponentProps<"div"> & {
  scrollFade?: boolean;
  scrollable?: boolean;
  allowSelection?: boolean;
}): React.ReactElement {
  const defaultProps = {
    className: cn(
      "p-6 in-[[data-slot=drawer-popup]:has([data-slot=drawer-header])]:pt-1 in-[[data-slot=drawer-popup]:has([data-slot=drawer-footer]:not(.border-t))]:pb-1",
      !allowSelection && "cursor-default",
      className,
    ),
    "data-slot": "drawer-panel",
  };

  const content = useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render: allowSelection ? <DrawerContent render={render} /> : render,
  });

  if (scrollable) {
    // The popup reserves keyboard space; extra viewport padding would overflow the panel.
    return (
      <ScrollArea
        className="touch-auto *:data-[slot=scroll-area-viewport]:pb-0!"
        overscrollContain
        scrollFade={scrollFade}
      >
        {content}
      </ScrollArea>
    );
  }

  return content;
}

export function DrawerBar({
  className,
  position: positionProp,
  render,
  ...props
}: useRender.ComponentProps<"div"> & {
  position?: DrawerPosition;
}): React.ReactElement {
  const { position: contextPosition } = useContext(DrawerContext);
  const position = positionProp ?? contextPosition;
  const horizontal = position === "left" || position === "right";
  const defaultProps = {
    "aria-hidden": true as const,
    className: cn(
      "absolute flex touch-none items-center justify-center p-3 before:rounded-full before:bg-input",
      horizontal
        ? "inset-y-0 before:h-12 before:w-1"
        : "inset-x-0 before:h-1 before:w-12",
      position === "top" && "bottom-0",
      position === "bottom" && "top-0",
      position === "left" && "end-0",
      position === "right" && "start-0",
      className,
    ),
    "data-slot": "drawer-bar",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export const DrawerContent: typeof DrawerPrimitive.Content =
  DrawerPrimitive.Content;

export function DrawerMenu({
  className,
  render,
  ...props
}: useRender.ComponentProps<"nav">): React.ReactElement {
  const defaultProps = {
    className: cn("-m-2 flex flex-col", className),
    "data-slot": "drawer-menu",
  };

  return useRender({
    defaultTagName: "nav",
    props: mergeProps<"nav">(defaultProps, props),
    render,
  });
}

export function DrawerMenuItem({
  className,
  variant = "default",
  render,
  disabled,
  ...props
}: useRender.ComponentProps<"button"> & {
  variant?: "default" | "destructive";
}): React.ReactElement {
  const defaultProps = {
    className: cn(
      "flex min-h-9 w-full cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-64 data-[variant=destructive]:text-destructive-foreground sm:min-h-8 sm:text-sm [&>svg:not([class*='opacity-'])]:opacity-80 [&>svg:not([class*='size-'])]:size-4.5 sm:[&>svg:not([class*='size-'])]:size-4 [&>svg]:pointer-events-none [&>svg]:-mx-0.5 [&>svg]:shrink-0",
      className,
    ),
    "data-slot": "drawer-menu-item",
    "data-variant": variant,
    disabled,
    type: "button" as const,
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  });
}

export function DrawerMenuSeparator({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn("mx-2 my-1 h-px bg-border", className),
    "data-slot": "drawer-menu-separator",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function DrawerMenuGroup({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn("flex flex-col", className),
    "data-slot": "drawer-menu-group",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function DrawerMenuGroupLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">): React.ReactElement {
  const defaultProps = {
    className: cn(
      "px-2 py-1.5 font-medium text-muted-foreground text-xs",
      className,
    ),
    "data-slot": "drawer-menu-group-label",
  };

  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(defaultProps, props),
    render,
  });
}

export function DrawerMenuTrigger({
  className,
  children,
  ...props
}: DrawerPrimitive.Trigger.Props): React.ReactElement {
  return (
    <DrawerTrigger
      className={cn(
        "flex min-h-9 w-full cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none hover:bg-accent hover:text-accent-foreground sm:min-h-8 sm:text-sm [&_svg:not(:last-child)]:-mx-0.5 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      data-slot="drawer-menu-trigger"
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto -me-0.5 opacity-80 rtl:rotate-180" />
    </DrawerTrigger>
  );
}

export function DrawerMenuCheckboxItem({
  className,
  children,
  checked,
  defaultChecked,
  onCheckedChange,
  variant = "default",
  disabled,
  render,
  ...props
}: CheckboxPrimitive.Root.Props & {
  variant?: "default" | "switch";
  render?: React.ReactElement;
}): React.ReactElement {
  return (
    <CheckboxPrimitive.Root
      checked={checked}
      className={cn(
        "grid min-h-9 w-full cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none hover:bg-accent hover:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-64 sm:min-h-8 sm:text-sm [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0",
        variant === "switch"
          ? "grid-cols-[minmax(0,1fr)_auto] gap-4 pe-1.5"
          : "grid-cols-[1rem_minmax(0,1fr)] pe-4",
        className,
      )}
      data-slot="drawer-menu-checkbox-item"
      defaultChecked={defaultChecked}
      disabled={disabled}
      onCheckedChange={onCheckedChange}
      render={render}
      {...props}
    >
      {variant === "switch" ? (
        <>
          <span className="wrap-anywhere col-start-1 min-w-0">{children}</span>
          <CheckboxPrimitive.Indicator
            className="inset-shadow-[0_1px_--theme(--color-black/4%)] col-start-2 inline-flex h-[calc(var(--thumb-size)+2px)] w-[calc(var(--thumb-size)*2-2px)] shrink-0 items-center rounded-full p-px outline-none transition-[background-color,box-shadow] duration-200 [--thumb-size:--spacing(4)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-checked:bg-primary data-unchecked:bg-input data-disabled:opacity-64 sm:[--thumb-size:--spacing(3)]"
            keepMounted
          >
            <span className="pointer-events-none block aspect-square h-full in-[[data-slot=drawer-menu-checkbox-item][data-checked]]:origin-[var(--thumb-size)_50%] origin-left in-[[data-slot=drawer-menu-checkbox-item][data-checked]]:translate-x-[calc(var(--thumb-size)-4px)] in-[[data-slot=drawer-menu-checkbox-item]:active]:not-data-disabled:scale-x-110 in-[[data-slot=drawer-menu-checkbox-item]:active]:rounded-[var(--thumb-size)/calc(var(--thumb-size)*1.10)] rounded-(--thumb-size) bg-background shadow-sm/5 will-change-transform [transition:translate_.15s,border-radius_.15s,scale_.1s_.1s,transform-origin_.15s] rtl:in-[[data-slot=drawer-menu-checkbox-item][data-checked]]:origin-left rtl:origin-right rtl:in-[[data-slot=drawer-menu-checkbox-item][data-checked]]:-translate-x-[calc(var(--thumb-size)-4px)]" />
          </CheckboxPrimitive.Indicator>
        </>
      ) : (
        <>
          <CheckboxPrimitive.Indicator className="col-start-1">
            <svg
              fill="none"
              height="24"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              width="24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
            </svg>
          </CheckboxPrimitive.Indicator>
          <span className="wrap-anywhere col-start-2 min-w-0">{children}</span>
        </>
      )}
    </CheckboxPrimitive.Root>
  );
}

export function DrawerMenuRadioGroup({
  className,
  ...props
}: RadioGroupPrimitive.Props): React.ReactElement {
  return (
    <RadioGroupPrimitive
      className={cn("flex flex-col", className)}
      data-slot="drawer-menu-radio-group"
      {...props}
    />
  );
}

export function DrawerMenuRadioItem({
  className,
  children,
  value,
  disabled,
  render,
  ...props
}: RadioPrimitive.Root.Props & {
  value: string;
  render?: React.ReactElement;
}): React.ReactElement {
  return (
    <RadioPrimitive.Root
      className={cn(
        "grid min-h-9 w-full cursor-default select-none items-center gap-2 rounded-sm px-2 py-1 text-base text-foreground outline-none hover:bg-accent hover:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-64 sm:min-h-8 sm:text-sm [&_svg:not([class*='opacity-'])]:opacity-80 [&_svg:not([class*='size-'])]:size-4.5 sm:[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:-mx-0.5 [&_svg]:shrink-0",
        "grid-cols-[1rem_minmax(0,1fr)] items-center pe-4",
        className,
      )}
      data-slot="drawer-menu-radio-item"
      disabled={disabled}
      render={render}
      value={value}
      {...props}
    >
      <RadioPrimitive.Indicator className="col-start-1">
        <svg
          fill="none"
          height="24"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          viewBox="0 0 24 24"
          width="24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
        </svg>
      </RadioPrimitive.Indicator>
      <span className="wrap-anywhere col-start-2 min-w-0">{children}</span>
    </RadioPrimitive.Root>
  );
}

export { DrawerPrimitive };

const blocks = Array.from({ length: 32 }, (_, index) => `block-${index}`);

const people = [
  { id: "alex", label: "Alex Morgan" },
  { id: "sam", label: "Sam Rivera" },
];

const actions = [
  { id: "summarize", label: "Summarize", type: "action" as const },
  { id: "rewrite", label: "Rewrite", type: "action" as const },
];

export default function Particle() {
  const [value, setValue] = useState<ComposerValue>([]);

  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>
        Open composer drawer
      </DrawerTrigger>
      <DrawerPopup className="[--drawer-height:calc(100dvh-3rem)]" showBar>
        <DrawerHeader>
          <DrawerTitle>Chat</DrawerTitle>
        </DrawerHeader>
        <div className="min-h-0 flex-1">
          <DrawerPanel>
            <div aria-hidden="true" className="flex flex-col gap-2">
              {blocks.map((key) => (
                <div className="h-12 shrink-0 rounded-xl bg-muted" key={key} />
              ))}
            </div>
          </DrawerPanel>
        </div>
        <Composer
          className="mx-3 mb-3"
          value={value}
          onValueChange={setValue}
          onSubmit={() => setValue([])}
          triggers={[
            { character: "@", items: people },
            { character: "/", items: actions },
          ]}
        >
          <ComposerInput aria-label="Message" placeholder="Write a message…" />
          <ComposerPopup>
            <ComposerList>
              {(item: ComposerItemValue) => (
                <ComposerItem key={item.id} value={item}>
                  {item.label}
                </ComposerItem>
              )}
            </ComposerList>
          </ComposerPopup>
          <ComposerActions>
            <ComposerActionGroup align="end">
              <ComposerSubmit
                render={
                  <Button aria-label="Send message" size="icon">
                    <ArrowUpIcon aria-hidden="true" />
                  </Button>
                }
              />
            </ComposerActionGroup>
          </ComposerActions>
        </Composer>
      </DrawerPopup>
    </Drawer>
  );
}
