// RemixCN Sidebar 09: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '#remixcn/ui/breadcrumb.tsx'
import { Separator } from '#remixcn/ui/separator.tsx'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '#remixcn/ui/sidebar.tsx'

import { AppSidebar } from '#remixcn/components/blocks/sidebar-09/app-sidebar.tsx'

// A mail app's page with two sidebars in one: a column of folder icons, and
// beside it the folder's messages with a search and an unread filter.
// Collapsed, only the icons stay. Page is a client entry, so the sidebar runs
// in the browser: render it in your document's <body>, and give the sidebar's
// links your own URLs.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const wide = '@media (width >= 48rem)'
const placeholder = 'color-mix(in oklab, var(--muted) 50%, transparent)'

const styles = {
  header: css({
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    gap: space(2),
    padding: space(4),
    borderBottom: '1px solid var(--border)',
    position: 'sticky',
    insetBlockStart: 0,
    backgroundColor: 'var(--background)',
  }),
  trigger: css({ marginInlineStart: space(-1) }),
  separator: css({ alignSelf: 'center', height: space(4), marginInlineEnd: space(2) }),
  wideOnly: css({ display: 'none', [wide]: { display: 'inline-flex' } }),
  // The separator's own rule comes after the items', so it takes a rule of its own.
  wideSeparator: css({ display: 'none', [wide]: { display: 'inline-flex', alignItems: 'center' } }),
  body: css({ display: 'flex', flex: '1 1 auto', flexDirection: 'column', gap: space(4), padding: space(4) }),
  row: css({ height: space(12), borderRadius: 'var(--radius-lg)', backgroundColor: placeholder }),
}

const rows = Array.from({ length: 24 }, (_, index) => index)

/** Sidebar 09: collapsible nested sidebars. */
export const Page = clientEntry(import.meta.url, function Page() {
  return () => (
    <SidebarProvider style={{ '--sidebar-width': '21.875rem' }}>
      <AppSidebar />
      <SidebarInset>
        <header mix={styles.header}>
          <SidebarTrigger mix={styles.trigger} />
          <Separator orientation="vertical" mix={styles.separator} />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem mix={styles.wideOnly}>
                <BreadcrumbLink href="#">All Inboxes</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator mix={styles.wideSeparator} />
              <BreadcrumbItem>
                <BreadcrumbPage>Inbox</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div mix={styles.body}>
          {rows.map((index) => (
            <div key={index} mix={styles.row} />
          ))}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
})
