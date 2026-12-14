/**
 * MIT License
 *
 * Copyright (c) 2026 Darshan Rajadhyaksha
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
 * Ported to React from the original SolidJS `CardContent` component in
 * RockSolid (https://github.com/darshan-rajadhyaksha/rocksolid) by
 * Darshan Rajadhyaksha. The SolidJS `class` prop becomes the React
 * `className` prop; the rest of the public API, markup and default
 * styling are preserved as-is.
 */
import * as React from "react";
import { cn } from "tailwind-variants";

export type CardContentProps = {
  className?: string;
} & React.ComponentProps<"div">;

const CardContent = ({ className, children, ...rest }: CardContentProps) => {
  return (
    <div
      {...rest}
      className={cn(
        "px-4 py-2",
        "text-sm font-normal leading-normal tracking-normal",
        "text-neutral-600 dark:text-neutral-300",
        className,
      )}
    >
      {children}
    </div>
  );
};

export default CardContent;
