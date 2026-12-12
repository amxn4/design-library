import { createContext, useContext, type ReactNode } from 'react';
import { Tooltip as T } from 'radix-ui';
import { ThemeRootScope, useThemeRoot } from '../lib/theme-root';
import { Kbd } from './kbd';

const ProviderCtx = createContext(false);

/** Wrap a toolbar or a page once: its tooltips share one open delay, and moving between neighbours shows the next at once. */
export function TooltipProvider({ children, delay = 500 }: { children: ReactNode; delay?: number }) {
  return (
    <ProviderCtx.Provider value>
      <T.Provider delayDuration={delay} skipDelayDuration={300} disableHoverableContent>
        {children}
      </T.Provider>
    </ProviderCtx.Provider>
  );
}

export interface TooltipProps {
  content: ReactNode;
  /** A keyboard shortcut shown after the text. */
  shortcut?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  /** Milliseconds before it opens on hover. Focus opens it at once. */
  delay?: number;
  /** Start open (docs and screenshots). It closes on Escape or when the pointer or focus has been and gone. */
  defaultOpen?: boolean;
  /** The single element that gets the tooltip. It must be focusable. */
  children: ReactNode;
}

function Bubble({ content, shortcut, side }: Pick<TooltipProps, 'content' | 'shortcut' | 'side'>) {
  const root = useThemeRoot();
  return (
    <T.Portal container={root}>
      <T.Content
        side={side}
        sideOffset={8}
        collisionPadding={12}
        className="z-50 flex max-w-64 items-center gap-2 rounded-kh bg-kh-ink px-2.5 py-1 text-kh-caption font-medium text-kh-on-ink shadow-kh-3"
      >
        {content}
        {shortcut && <Kbd className="border-kh-on-ink/30 bg-transparent text-kh-on-ink">{shortcut}</Kbd>}
        <T.Arrow className="fill-kh-ink" />
      </T.Content>
    </T.Portal>
  );
}

/** A short label for a control, shown on hover and on keyboard focus, dismissed with Escape. Never the only home of essential text. */
export function Tooltip({ content, shortcut, side = 'top', delay, defaultOpen, children }: TooltipProps) {
  const shared = useContext(ProviderCtx);
  const tip = (
    <ThemeRootScope>
      <T.Root delayDuration={delay} defaultOpen={defaultOpen}>
        <T.Trigger asChild>{children}</T.Trigger>
        <Bubble content={content} shortcut={shortcut} side={side} />
      </T.Root>
    </ThemeRootScope>
  );
  return shared ? tip : <TooltipProvider>{tip}</TooltipProvider>;
}
