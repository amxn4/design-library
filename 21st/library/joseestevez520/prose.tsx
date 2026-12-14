"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * An article's type: headings, paragraphs, lists, links, inline code, quotes, tables and images,
 * as a page of notes written in Markdown needs them. Pass the rendered Markdown as `html`, or put
 * the content in children: they keep their look and are spaced like a paragraph. `not-prose` on a
 * block opts it out. The same styles are the `prose` utility.
 *
 * Ported from elastic-ui's Prose.vue (https://github.com/JoseEstevez520/elastic-ui), MIT License,
 * Copyright (c) 2026 Jose Estevez.
 */
export interface ProseProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "dangerouslySetInnerHTML"
> {
  /** Rendered HTML, such as Markdown turned into HTML. Only trusted content. */
  html?: string;
  /** The element (or component) `Prose` renders as. Defaults to `div`. */
  as?: React.ElementType;
  children?: React.ReactNode;
}

export default function Prose({
  html,
  as: as_ = "div",
  className,
  children,
  ...props
}: ProseProps) {
  const Tag = as_ as React.ElementType;

  if (html !== undefined) {
    return (
      <Tag
        className={cn("prose", className)}
        dangerouslySetInnerHTML={{ __html: html }}
        {...props}
      />
    );
  }

  return (
    <Tag className={cn("prose", className)} {...props}>
      {children}
    </Tag>
  );
}
