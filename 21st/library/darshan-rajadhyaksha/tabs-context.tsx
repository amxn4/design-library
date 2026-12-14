/*
 * Ported to React from the original Solid.js source:
 * https://github.com/darshan-rajadhyaksha/rocksolid/blob/main/src/components/TabsContext/TabsContext.tsx
 * https://github.com/darshan-rajadhyaksha/rocksolid/blob/main/src/components/TabsContext/context.ts
 *
 * Original author: Darshan Rajadhyaksha (RockSolid - rocksolidjs.com)
 *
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
 */
"use client";

import * as React from "react";
import { createContext, useContext, useState, type ReactNode } from "react";

export type TabsContextValue = {
  activeTabValue: () => string;
  handleChange: (event: Event, tabName: string) => void;
  tabId: () => string | undefined;
};

export const Tabs_Context = createContext<TabsContextValue | undefined>(
  undefined,
);

export const useTabsContext = (componentName: string) => {
  const context = useContext(Tabs_Context);
  if (!context) {
    throw new Error(
      `
      ${componentName} must be used inside TabsContext component.
    `.trim(),
    );
  }
  return context;
};

export type TabsContextProps = {
  children?: ReactNode;
  defaultValue?: string;
  onChange?: (event: Event, activeTab: string) => void;
  value?: string;
  tabId?: string;
};

const TabsContext = (props: TabsContextProps) => {
  const isControlled = typeof props.value !== "undefined";

  const [localValue, setLocalValue] = useState(props.defaultValue || "");

  const activeTabValue = () => (isControlled ? props.value! : localValue);

  const handleChange = (event: Event, tab: string) => {
    if (!isControlled) {
      setLocalValue(tab);
    }
    props.onChange?.(event, tab);
  };

  const conextValue: TabsContextValue = {
    activeTabValue,
    handleChange,
    tabId: () => props.tabId,
  };

  return (
    <Tabs_Context.Provider value={conextValue}>
      {props.children}
    </Tabs_Context.Provider>
  );
};

export default TabsContext;
