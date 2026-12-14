/*
 * Ported from Vue to React for 21st.dev.
 * Original: MillaiStudio/millai-ui — src/lib/components/navigation/MNavigationView.vue
 * https://github.com/MillaiStudio/millai-ui
 *
 * MIT License
 * Copyright (c) 2026 Millai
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
"use client";

import * as React from "react";

export type MNavigationViewProps = {
  /** Content rendered in the side panel slot (shown next to main content on non-compact viewports). */
  sidepanel?: React.ReactNode;
  /** Content rendered in the tab bar slot (shown below main content on compact viewports). */
  tab?: React.ReactNode;
  /** Main content (the default slot in the original). */
  children?: React.ReactNode;
  className?: string;
};

type DeviceSize = "compact" | "medium" | "large";

// Mirrors millai-ui's src/lib/environment/environment.ts classifySize breakpoints.
const classifySize = (size: number): DeviceSize => {
  if (size <= 440) {
    return "compact";
  }

  return size < 800 ? "medium" : "large";
};

export default function MNavigationView({
  sidepanel,
  tab,
  children,
  className,
}: MNavigationViewProps) {
  const [width, setWidth] = React.useState<DeviceSize>(() =>
    typeof window === "undefined" ? "large" : classifySize(window.innerWidth),
  );

  React.useEffect(() => {
    const update = (): void => setWidth(classifySize(window.innerWidth));
    update();
    window.addEventListener("resize", update, { passive: true });
    return (): void => window.removeEventListener("resize", update);
  }, []);

  const sidebarMode = width !== "compact";

  return (
    <div
      className={[
        "m-navigation-view",
        !sidebarMode ? "m-navigation-view--compact" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {sidebarMode ? (
        <>
          {sidepanel}
          <main className="m-navigation-view__content">{children}</main>
        </>
      ) : (
        <>
          <main className="m-navigation-view__content">{children}</main>
          {tab}
        </>
      )}
    </div>
  );
}
