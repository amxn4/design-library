import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { cn } from '../lib/utils';
import { Menu, MenuContent, MenuTrigger } from './menu';

export interface ContextMenuProps {
  /** Required: names the area. It is a tab stop, so keyboard users can reach the menu too. */
  'aria-label': string;
  /** What the area shows. */
  children: ReactNode;
  /** The menu: MenuItem, MenuLabel, MenuSeparator... from Menu. */
  menu: ReactNode;
  className?: string;
}

/**
 * The menu that opens where you right-click, and from the keyboard with the Menu key or Shift+F10 (at the focused element). It uses the
 * same Menu as a button's menu, so arrows, Home and End, type-ahead, Escape and focus return are the same. Focus goes back to the area
 * when it closes. A touch screen has no right-click: always offer the same actions another way (a visible button).
 */
export function ContextMenu({ children, menu, className, ...aria }: ContextMenuProps) {
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const was = useRef(false);
  useEffect(() => {
    if (at) was.current = true;
    else if (was.current) {
      was.current = false;
      area.current?.focus();
    }
  }, [at]);
  const onContext = (e: MouseEvent) => {
    e.preventDefault();
    setAt({ x: e.clientX, y: e.clientY });
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
      e.preventDefault();
      const r = (e.target as HTMLElement).getBoundingClientRect();
      setAt({ x: r.left, y: r.bottom });
    }
  };
  return (
    <div ref={area} role="group" tabIndex={0} onContextMenu={onContext} onKeyDown={onKey} className={cn('rounded-kh focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)', className)} {...aria}>
      {children}
      <Menu open={at !== null} onOpenChange={(o) => !o && setAt(null)}>
        {at && (
          <MenuTrigger asChild>
            {/* A one-pixel anchor at the pointer. It exists only while the menu is open, so the server-rendered HTML has no style. */}
            <span aria-hidden tabIndex={-1} className="pointer-events-none fixed size-px" style={{ left: at.x, top: at.y }} />
          </MenuTrigger>
        )}
        <MenuContent align="start">{menu}</MenuContent>
      </Menu>
    </div>
  );
}
