import * as React from "react";
import { tv, cn } from "tailwind-variants";

/**
 * Ported from RockSolid (SolidJS) -> React.
 * Original source: src/components/DialogActions/DialogActions.tsx
 * and src/components/DialogActions/style.ts
 * https://github.com/darshan-rajadhyaksha/rocksolid (MIT License)
 * Copyright (c) 2026 Darshan Rajadhyaksha
 *
 * MIT License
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
 */

// Mirrors src/components/DialogActions/style.ts: tv({ base: [...] })
// theme.divider default value (src/components/styles/theme/utilities.ts):
// "border-neutral-300 dark:border-neutral-700"
const dialogActionsStyles = tv({
  base: [
    "flex items-center justify-end gap-3",
    "border-t py-2.5 px-3",
    "border-neutral-300 dark:border-neutral-700",
  ],
});

export type DialogActionsProps = React.ComponentProps<"div">;

const DialogActions = ({
  className,
  children,
  ...rest
}: DialogActionsProps) => {
  return (
    <div {...rest} className={cn(dialogActionsStyles(), className)}>
      {children}
    </div>
  );
};

export default DialogActions;
