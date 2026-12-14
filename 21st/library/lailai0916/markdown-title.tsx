// Adapted from @lailai0916/ui (MIT License)
// Copyright (c) 2025 lailai0916
// https://github.com/lailai0916/ui/blob/main/src/provider.tsx
'use client';

import {
  createContext,
  useContext,
  useMemo,
  type ComponentType,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  as: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

function NativeHeading({ as: Tag, ...props }: HeadingProps) {
  return <Tag {...props} />;
}

interface LaikitContextValue {
  headingComponent: ComponentType<HeadingProps>;
}

const LaikitContext = createContext<LaikitContextValue>({
  headingComponent: NativeHeading,
});

export interface LaikitProviderProps {
  children: ReactNode;
  headingComponent?: ComponentType<HeadingProps>;
}

/** Connects a host's heading component without adding a layout wrapper. */
export function LaikitProvider({ children, headingComponent }: LaikitProviderProps) {
  const parent = useContext(LaikitContext);
  const value = useMemo(
    () => ({
      headingComponent: headingComponent ?? parent.headingComponent,
    }),
    [parent, headingComponent]
  );

  return <LaikitContext.Provider value={value}>{children}</LaikitContext.Provider>;
}

export function useLaikit() {
  return useContext(LaikitContext);
}

export function Heading(props: HeadingProps) {
  const { headingComponent: Component } = useContext(LaikitContext);
  return <Component {...props} />;
}
