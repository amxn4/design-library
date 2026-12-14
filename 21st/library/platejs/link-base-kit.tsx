import * as React from "react";

import type { TLinkElement } from "platejs";
import type { SlateElementProps } from "platejs/static";

import { BaseLinkPlugin, getLinkAttributes } from "@platejs/link";
import { SlateElement } from "platejs/static";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const inlineSuggestionVariants = cva(
  "in-data-[inline-suggestion=insert]:bg-emerald-100! in-data-[inline-suggestion=remove]:bg-red-100! in-data-[inline-suggestion=insert]:text-emerald-700! in-data-[inline-suggestion=remove]:text-red-700! data-[inline-suggestion=insert]:bg-emerald-100! data-[inline-suggestion=remove]:bg-red-100! data-[inline-suggestion=insert]:text-emerald-700! data-[inline-suggestion=remove]:text-red-700!",
);

export function LinkElementStatic(props: SlateElementProps<TLinkElement>) {
  return (
    <SlateElement
      {...props}
      as="a"
      className={cn(
        "font-medium text-primary underline decoration-primary underline-offset-4",
        inlineSuggestionVariants(),
      )}
      attributes={{
        ...props.attributes,
        ...getLinkAttributes(props.editor, props.element),
      }}
    >
      {props.children}
    </SlateElement>
  );
}

export const BaseLinkKit = [BaseLinkPlugin.withComponent(LinkElementStatic)];

export default BaseLinkKit;
