import { createContext, useContext, useState, type ReactNode } from 'react';
import { DropdownMenu as M } from 'radix-ui';
import { Check, ChevronRight } from 'lucide-react';
import { ThemeRootScope, useThemeRoot } from '../lib/theme-root';
import { cn } from '../lib/utils';

const CloseCtx = createContext<() => void>(() => {});

/** Root of a menu. Compose with MenuTrigger (asChild around a Button) and MenuContent. Controlled with open and onOpenChange, or not. */
export function Menu({ children, open, defaultOpen, onOpenChange, ...rest }: React.ComponentProps<typeof M.Root>) {
  const [inner, setInner] = useState(defaultOpen ?? false);
  const isOpen = open ?? inner;
  const change = (o: boolean) => {
    setInner(o);
    onOpenChange?.(o);
  };
  return (
    <ThemeRootScope>
      <CloseCtx.Provider value={() => change(false)}>
        <M.Root open={isOpen} onOpenChange={change} {...rest}>{children}</M.Root>
      </CloseCtx.Provider>
    </ThemeRootScope>
  );
}
export const MenuTrigger = M.Trigger;

const item = 'flex min-h-11 cursor-pointer select-none items-center gap-3 rounded-kh px-3 text-kh-small outline-none transition-colors duration-(--kh-dur) data-[disabled]:pointer-events-none data-[disabled]:opacity-50';

/** `onCloseAutoFocus`: call `e.preventDefault()` to keep focus where an item moved it instead of back on the trigger. */
export function MenuContent({ children, align = 'start', side = 'bottom', className, onCloseAutoFocus }: { children: ReactNode; align?: 'start' | 'center' | 'end'; side?: 'top' | 'right' | 'bottom' | 'left'; className?: string; onCloseAutoFocus?: (e: Event) => void }) {
  const root = useThemeRoot();
  const close = useContext(CloseCtx);
  return (
    <M.Portal container={root}>
      <M.Content
        // Tab leaves the menu: close it, and focus goes back to the trigger.
        onKeyDown={(e) => e.key === 'Tab' && close()}
        onCloseAutoFocus={onCloseAutoFocus}
        align={align}
        side={side}
        sideOffset={6}
        collisionPadding={12}
        className={cn('z-50 min-w-56 max-w-[calc(100vw-1.5rem)] rounded-kh-lg border border-kh-line bg-kh-surface p-1 text-kh-ink shadow-kh-3', className)}
      >
        {children}
      </M.Content>
    </M.Portal>
  );
}

export function MenuItem({ icon, shortcut, danger, children, onSelect, disabled }: { icon?: ReactNode; shortcut?: string; danger?: boolean; children: ReactNode; onSelect?: () => void; disabled?: boolean }) {
  return (
    <M.Item disabled={disabled} onSelect={onSelect} className={cn(item, danger ? 'text-kh-danger data-[highlighted]:bg-kh-surface-2' : 'text-kh-ink data-[highlighted]:bg-kh-surface-2')}>
      {icon && <span aria-hidden className="flex size-4 items-center justify-center text-kh-muted [&_svg]:size-4">{icon}</span>}
      <span className="flex-1">{children}</span>
      {shortcut && <span className="font-kh-mono text-kh-caption text-kh-muted">{shortcut}</span>}
    </M.Item>
  );
}

export function MenuCheckItem({ checked, onCheckedChange, children }: { checked: boolean; onCheckedChange: (checked: boolean) => void; children: ReactNode }) {
  return (
    <M.CheckboxItem checked={checked} onCheckedChange={onCheckedChange} onSelect={(e) => e.preventDefault()} className={cn(item, 'text-kh-ink data-[highlighted]:bg-kh-surface-2')}>
      <span className="flex-1">{children}</span>
      <M.ItemIndicator>
        <Check aria-hidden className="size-4" />
      </M.ItemIndicator>
    </M.CheckboxItem>
  );
}

/** A choice of one among several. Picking an item keeps the menu open, like MenuCheckItem. */
export function MenuRadioGroup({ value, onValueChange, children }: { value: string; onValueChange: (value: string) => void; children: ReactNode }) {
  return <M.RadioGroup value={value} onValueChange={onValueChange}>{children}</M.RadioGroup>;
}

export function MenuRadioItem({ value, children, description, badge, checkAt = 'end', closes }: {
  value: string; children: ReactNode;
  /** A second, quieter line under the name (what a model is for). */
  description?: ReactNode;
  /** A small tag at the end ("New"). */
  badge?: ReactNode;
  /** Where the check sits: at the end, or at the start in its own column (a picker of models). */
  checkAt?: 'start' | 'end';
  /** Picking closes the menu (a picker), instead of keeping it open. */
  closes?: boolean;
}) {
  const check = <Check aria-hidden className="size-4" />;
  return (
    <M.RadioItem value={value} onSelect={closes ? undefined : (e) => e.preventDefault()} className={cn(item, 'text-kh-ink data-[highlighted]:bg-kh-surface-2', description && 'py-2')}>
      {checkAt === 'start' && <span className="flex size-4 shrink-0 items-center justify-center"><M.ItemIndicator>{check}</M.ItemIndicator></span>}
      <span className="flex min-w-0 flex-1 flex-col">
        <span>{children}</span>
        {description && <span className="text-kh-caption text-kh-muted">{description}</span>}
      </span>
      {badge && <span className="shrink-0 rounded-kh-pill bg-kh-surface-2 px-2 py-0.5 text-kh-caption text-kh-ink-2">{badge}</span>}
      {checkAt === 'end' && <M.ItemIndicator>{check}</M.ItemIndicator>}
    </M.RadioItem>
  );
}

export const MenuSeparator = () => <M.Separator className="-mx-1 my-1 h-px bg-kh-line" />;
export const MenuLabel = ({ children }: { children: ReactNode }) => <M.Label className="px-3 py-1.5 text-kh-caption font-medium text-kh-muted">{children}</M.Label>;

/** An item that opens a submenu (a chevron at the end; Right arrow or a tap opens it, Left or Escape goes back). */
export function MenuSub({ icon, label, children, className }: { icon?: ReactNode; label: ReactNode; children: ReactNode; className?: string }) {
  const root = useThemeRoot();
  return (
    <M.Sub>
      <M.SubTrigger className={cn(item, 'text-kh-ink data-[highlighted]:bg-kh-surface-2 data-[state=open]:bg-kh-surface-2')}>
        {icon && <span aria-hidden className="flex size-4 items-center justify-center text-kh-muted [&_svg]:size-4">{icon}</span>}
        <span className="flex-1">{label}</span>
        <ChevronRight aria-hidden className="size-4 text-kh-muted" />
      </M.SubTrigger>
      <M.Portal container={root}>
        <M.SubContent sideOffset={6} collisionPadding={12} className={cn('z-50 min-w-48 max-w-[calc(100vw-1.5rem)] rounded-kh-lg border border-kh-line bg-kh-surface p-1 text-kh-ink shadow-kh-3', className)}>
          {children}
        </M.SubContent>
      </M.Portal>
    </M.Sub>
  );
}
