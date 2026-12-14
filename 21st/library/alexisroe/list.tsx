/*
 * MIT License
 *
 * Copyright (c) 2026 Alexis Roe
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * Source: https://github.com/AlexisRoe/e-ink-ui-lib
 * (src/components/list/list.component.tsx)
 */

import type { HTMLAttributes, LiHTMLAttributes, ReactNode } from "react";

import { cx } from "./list-utils/cx.utils";

import "./list-utils/list.component.css";

/**
 * List style rendered by {@link List}. `"unordered"` renders a `<ul>` with
 * square bullets, `"ordered"` renders an `<ol>` with numbers, and
 * `"detailed"` renders a bordered `<ul>` whose items show a title and
 * description (see {@link ListItemProps}). Defaults to `"unordered"`.
 */
export type ListAs = "unordered" | "ordered" | "detailed";

/** Props accepted by {@link List}. */
export interface ListProps extends HTMLAttributes<
  HTMLUListElement | HTMLOListElement
> {
  /** `"unordered"`, `"ordered"`, or `"detailed"`. Defaults to `"unordered"`. */
  as?: ListAs;
}

/** Props accepted by {@link ListItem}. */
export interface ListItemProps extends Omit<
  LiHTMLAttributes<HTMLLIElement>,
  "title"
> {
  /** Bold title, used by the `"detailed"` {@link List} variant instead of `children`. */
  title?: ReactNode;
  /** Supporting description, used by the `"detailed"` {@link List} variant instead of `children`. */
  description?: ReactNode;
}

/**
 * List component rendering `<ul>` (default), `<ol>`, or a bordered
 * title/description layout via `as`. Unordered items use a small black
 * square marker instead of the browser default. Use with {@link ListItem}
 * for list rows.
 *
 * @example
 * ```tsx
 * <List>
 *   <List.Item>First</List.Item>
 *   <List.Item>Second</List.Item>
 * </List>
 * <List as="ordered">
 *   <List.Item>First</List.Item>
 *   <List.Item>Second</List.Item>
 * </List>
 * <List as="detailed">
 *   <List.Item title="Annual report" description="Finance · 2026" />
 *   <List.Item title="Roadmap" description="Product · 2026" />
 * </List>
 * ```
 */
export function List({
  as = "unordered",
  className,
  children,
  ...rest
}: ListProps) {
  const Tag = as === "ordered" ? "ol" : "ul";

  return (
    <Tag
      className={cx(`eink-list eink-list--${as}`, [
        className ?? "",
        !!className,
      ])}
      {...(rest as HTMLAttributes<HTMLUListElement & HTMLOListElement>)}
    >
      {children}
    </Tag>
  );
}

/** List item, used inside {@link List}. Also available as {@link List.Item}. */
export function ListItem({
  className,
  children,
  title,
  description,
  ...rest
}: ListItemProps) {
  return (
    <li
      className={cx("eink-list__item", [className ?? "", !!className])}
      {...rest}
    >
      {title !== undefined || description !== undefined ? (
        <span className="eink-list__item-content">
          {title !== undefined ? (
            <span className="eink-list__item-title">{title}</span>
          ) : null}
          {description !== undefined ? (
            <span className="eink-list__item-description">{description}</span>
          ) : null}
        </span>
      ) : (
        children
      )}
    </li>
  );
}

List.Item = ListItem;

export default List;
