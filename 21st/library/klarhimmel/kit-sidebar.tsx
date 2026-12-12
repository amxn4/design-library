// The app sidebars as chrome (app-sidebar-grouped, -flat, -rail; KB-426): the Sidebar primitive drawn bare, so a host's SidebarLayout
// places it beside the page, with no demo frame around it (app-shell-sidebar is the framed, foldable demo). Places are written from the
// product's pages by parts/nav.ts, so a swap between them keeps every page.
import { Text } from '../../editing';
import { Avatar } from '../../ui/avatar';
import { safeHref } from '../../ui/button';
import { SidebarFooter, SidebarItem } from '../../ui/sidebar';
import { Icon, useEditing } from './kit';
import type { SidebarItemProps } from './sidebar-schema';
import type { PropPath } from '../../editing';

/** One place: its icon, its name (a tooltip on the rail) and its count; the current page is marked with aria-current. */
export function Place({ it, path, active }: { it: SidebarItemProps; path: PropPath; active: string }) {
  const editing = useEditing();
  if (!it.label && !editing) return null; // an empty label means the link is not drawn
  return (
    <SidebarItem
      href={safeHref(it.href)}
      current={!!it.label && it.label === active}
      tooltip={it.label}
      icon={<Icon name={it.icon} className="size-5 shrink-0" />}
      badge={(it.badge || editing) ? <Text path={[...path, 'badge']} value={it.badge ?? ''} as="span" /> : undefined}
    >
      <Text path={[...path, 'label']} value={it.label} as="span" />
    </SidebarItem>
  );
}

/** The signed-in person at the sidebar's foot; drawn only with a name. */
export function Account({ name }: { name: string }) {
  const editing = useEditing();
  if (!name.trim() && !editing) return null;
  return (
    <SidebarFooter>
      <span className="flex min-w-0 items-center gap-2 px-1">
        <Avatar name={name || ' '} size="sm" decorative />
        <Text path={['account']} value={name} as="span" className="truncate text-kh-small text-kh-ink-2" />
      </span>
    </SidebarFooter>
  );
}
